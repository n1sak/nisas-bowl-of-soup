/* ==========================================================================
   CORE — shared helpers: the stage, cut-out pieces, small maths, storage.
   ========================================================================== */

window.Soup = (function () {
  const D = window.SOUP_DRAWINGS;
  const C = window.SOUP_CONTENT;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const tallQuery = window.matchMedia("(max-aspect-ratio: 11/10)");
  const touchQuery = window.matchMedia("(hover: none)");

  /* ---- maths ----------------------------------------------------------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const window01 = (p, a, b) => clamp((p - a) / (b - a));
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeOutBack = (t) => {
    const c1 = 1.5, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };
  const lerpPose = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t) });

  // A tiny seeded random so "imperfect" placements stay the same every visit.
  function seeded(seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  /* ---- storage (never required for the site to work) ------------------- */
  const store = {
    get(key) { try { return JSON.parse(sessionStorage.getItem("soup:" + key)); } catch (e) { return null; } },
    set(key, v) { try { sessionStorage.setItem("soup:" + key, JSON.stringify(v)); } catch (e) { /* fine */ } }
  };

  /* ---- layout ---------------------------------------------------------- */
  function layoutKey() { return tallQuery.matches ? "tall" : "wide"; }
  function layout() { const k = layoutKey(); return Object.assign({ key: k }, D.layouts[k]); }

  // Stage geometry in CSS pixels, read from the live element.
  function stageBox() {
    const el = document.getElementById("stage");
    const r = el.getBoundingClientRect();
    const L = layout();
    // u: css px per stage unit as seen on screen; ul: before the stage's
    // own scaling (for moving things inside the stage)
    return { left: r.left, top: r.top, width: r.width, height: r.height, u: r.width / L.w, ul: el.offsetWidth / L.w };
  }
  // Convert a viewport pixel point to stage units.
  function toStage(px, py) {
    const b = stageBox();
    return { x: (px - b.left) / b.u, y: (py - b.top) / b.u };
  }

  /* ---- pieces -----------------------------------------------------------
     A piece is a window onto one original drawing. The image itself is
     never altered: it's positioned so only the chosen part shows through.
     ---------------------------------------------------------------------- */
  function piece(id, opts = {}) {
    const p = D.pieces[id];
    const f = D.files[p.file];
    const [x0, y0, x1, y1] = p.rect;
    const root = document.createElement(opts.tag || "div");
    root.className = "piece " + (opts.className || "");
    root.dataset.piece = id;
    root.style.setProperty("--x", x0);
    root.style.setProperty("--y", y0);
    root.style.setProperty("--w", x1 - x0);
    root.style.setProperty("--h", y1 - y0);
    if (root.tagName === "BUTTON") root.type = "button";

    if (p.poly) {
      const pts = p.poly.map(([x, y]) => `calc(var(--k) * ${x - x0}) calc(var(--k) * ${y - y0})`);
      root.style.clipPath = `polygon(${pts.join(", ")})`;
    }
    if (p.pivot) {
      root.style.transformOrigin = `${((p.pivot[0] - x0) / (x1 - x0)) * 100}% ${((p.pivot[1] - y0) / (y1 - y0)) * 100}%`;
    }

    // Optional nested wrappers (for layered animation), then the image.
    let host = root;
    (opts.wrappers || []).forEach((cls) => {
      const w = document.createElement("span");
      w.className = "piece-layer " + cls;
      host.appendChild(w);
      host = w;
    });
    const img = document.createElement("img");
    img.src = f.src;
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    img.style.setProperty("--fw", f.w);
    img.style.setProperty("--fh", f.h);
    // Optional stencil, the same size as the drawing: hides parts of it
    // without touching its pixels.
    if (p.mask) {
      img.style.maskImage = img.style.webkitMaskImage = `url("${p.mask}")`;
      img.style.maskSize = img.style.webkitMaskSize = "100% 100%";
      img.style.maskRepeat = img.style.webkitMaskRepeat = "no-repeat";
    }
    host.appendChild(img);
    root._img = img;
    root._def = p;
    return root;
  }

  // A positioned group of pieces from the same drawing at one scale.
  function group(name, className) {
    const g = document.createElement("div");
    g.className = "grp " + (className || "");
    g.dataset.group = name;
    return g;
  }
  // Place a group at its layout pose; `pose` may differ (it is applied as a
  // transform so that scrubbing and moving stay smooth and crisp).
  function placeGroup(g, layoutPose, pose, opacity) {
    g.style.setProperty("--gx", layoutPose.x);
    g.style.setProperty("--gy", layoutPose.y);
    g.style.setProperty("--s", layoutPose.s);
    setGroupPose(g, layoutPose, pose || layoutPose);
    if (opacity !== undefined) g.style.opacity = opacity;
  }
  function setGroupPose(g, layoutPose, pose) {
    g.style.setProperty("--tx", (pose.x - layoutPose.x).toFixed(3));
    g.style.setProperty("--ty", (pose.y - layoutPose.y).toFixed(3));
    g.style.setProperty("--ts", (pose.s / layoutPose.s).toFixed(5));
  }

  // Centre and size of a piece in stage units, given its group's pose.
  function pieceBoxInStage(id, pose) {
    const [x0, y0, x1, y1] = D.pieces[id].rect;
    return {
      x: pose.x + x0 * pose.s, y: pose.y + y0 * pose.s,
      w: (x1 - x0) * pose.s, h: (y1 - y0) * pose.s
    };
  }

  /* ---- a loose copy of a piece that can fly around the viewport -------- */
  function flyCopy(el) {
    const r = el.getBoundingClientRect();
    const def = el._def;
    const f = D.files[def.file];
    const kpx = r.width / (def.rect[2] - def.rect[0]);
    const box = document.createElement("div");
    box.className = "fly";
    Object.assign(box.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    const img = document.createElement("img");
    img.src = f.src; img.alt = "";
    Object.assign(img.style, {
      position: "absolute", left: -def.rect[0] * kpx + "px", top: -def.rect[1] * kpx + "px",
      width: f.w * kpx + "px", height: f.h * kpx + "px", maxWidth: "none"
    });
    box.appendChild(img);
    document.body.appendChild(box);
    return box;
  }

  /* ---- placeholders ---------------------------------------------------- */
  const PH = "[placeholder]";
  function isPlaceholder(s) { return typeof s === "string" && s.trim().startsWith(PH); }
  // Fill an element with text; placeholder text gets a visible marker style.
  function text(el, s) {
    if (s == null) return el;
    if (isPlaceholder(s)) {
      el.classList.add("is-placeholder");
      el.textContent = s.replace(PH, "").trim();
      el.title = "placeholder: replace in js/content.js";
    } else {
      el.textContent = s;
    }
    return el;
  }
  function el(tag, cls, s) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (s != null) text(e, s);
    return e;
  }

  // Nisa's handwriting in place of typed words: her drawing shows, and the
  // words stay underneath for screen readers.
  function handwriting(target, pieceId, words) {
    target.textContent = "";
    target.classList.add("has-hand");
    const p = piece(pieceId, { tag: "span", className: "hand hand-" + pieceId });
    p.setAttribute("aria-hidden", "true");
    target.append(p, el("span", "sr-only", words));
    return target;
  }

  function isTouch() { return touchQuery.matches; }

  return {
    D, C, reducedMotion, tallQuery,
    clamp, lerp, window01, easeInOut, easeOut, easeOutBack, lerpPose, seeded,
    store, layoutKey, layout, stageBox, toStage,
    piece, group, placeGroup, setGroupPose, pieceBoxInStage, flyCopy,
    isPlaceholder, text, el, handwriting, isTouch,
    sections: {},
    state: { mode: "loading", room: null }
  };
})();

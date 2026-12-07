/* ==========================================================================
   SPLASH — what goes into the soup, and how it disappears into it.

   Used at the table (picking a condiment) and in the secret kitchen's soup
   maker:
     - sriracha: a thin squirt
     - soy sauce: a few drops
     - limes: one cut lime half (cut out of Nisa's drawing) is squeezed,
       drips, then drops in
     - chilies: one whole chili (cut out of her chili bowl) goes in diced
   Everything that falls in is shown through a "chute": a window that ends
   at the soup's surface, so whatever passes it is gone, into the soup.
   The drops and the squirt are drawn in her style (kitchen-art.js), at her
   request; the lime half and the chili are her own drawings.
   All positions are viewport pixels.
   ========================================================================== */

(function (S) {
  const fx = {};
  S.splash = fx;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  fx.wait = wait;

  function chute(x0, x1, top, surface) {
    const c = document.createElement("div");
    c.className = "chute";
    Object.assign(c.style, { left: x0 + "px", top: top + "px", width: x1 - x0 + "px", height: Math.max(1, surface - top) + "px" });
    document.body.appendChild(c);
    return c;
  }
  function pic(id, size) {
    const i = new Image();
    i.src = S.kitchenArt(id); i.alt = ""; i.className = "fx-pic";
    i.style.width = i.style.height = size + "px";
    return i;
  }

  // Drops falling from (x, y) into the soup.
  fx.drops = function (x, y, surface, o = {}) {
    const n = o.n || 4, gap = o.gap || 170, size = o.size || 14, spread = o.spread || 5;
    const c = chute(x - 60, x + 60, y - size, surface);
    const fall = surface - y + size * 2;
    for (let i = 0; i < n; i++) {
      const d = pic("drop", size * (0.85 + Math.random() * 0.3));
      d.style.left = 60 - size / 2 + (Math.random() * 2 - 1) * spread + "px";
      d.style.top = "0px";
      c.appendChild(d);
      d.animate([
        { translate: "0 0", scale: ".3", opacity: 0 },
        { translate: "0 3px", scale: "1", opacity: 1, offset: 0.3 },
        { translate: `0 ${fall}px`, scale: ".9 1.15", opacity: 1 }
      ], { duration: 380 + fall * 1.2, delay: i * gap, easing: "cubic-bezier(.55,0,.9,.55)", fill: "both" });
    }
    const total = (n - 1) * gap + 380 + fall * 1.2;
    setTimeout(() => c.remove(), total + 100);
    return total;
  };

  // A squirt from (x, y) down into the soup: it shoots down, then the
  // last of it falls in after.
  fx.squirt = function (x, y, surface, ms = 900) {
    const H = surface - y + 24;
    const c = chute(x - H / 2, x + H / 2, y, surface);
    const s = pic("squirt", H);
    s.style.left = "0px"; s.style.top = "0px";
    c.appendChild(s);
    s.animate([
      { clipPath: "inset(0 0 100% 0)", translate: "0 0" },
      { clipPath: "inset(0 0 0% 0)", translate: "0 0", offset: 0.35 },
      { clipPath: "inset(0 0 0% 0)", translate: "0 0", offset: 0.62 },
      { clipPath: "inset(0 0 0% 0)", translate: `0 ${H}px` }
    ], { duration: ms, easing: "ease-in", fill: "both" });
    setTimeout(() => c.remove(), ms + 60);
    return ms;
  };

  // A loose copy of part of a drawing (a piece from drawings.js), lifted
  // off `fromEl` (a piece showing the same drawing) right where it is.
  fx.part = function (id, fromEl) {
    const r = fromEl.getBoundingClientRect();
    const od = fromEl._def, d = S.D.pieces[id], f = S.D.files[d.file];
    const k = r.width / (od.rect[2] - od.rect[0]);
    const box = document.createElement("div");
    box.className = "fly fx-part";
    Object.assign(box.style, {
      left: r.left + (d.rect[0] - od.rect[0]) * k + "px", top: r.top + (d.rect[1] - od.rect[1]) * k + "px",
      width: (d.rect[2] - d.rect[0]) * k + "px", height: (d.rect[3] - d.rect[1]) * k + "px"
    });
    if (d.poly) box.style.clipPath = `polygon(${d.poly.map(([x, y]) => `${((x - d.rect[0]) * k).toFixed(1)}px ${((y - d.rect[1]) * k).toFixed(1)}px`).join(", ")})`;
    const im = new Image();
    im.src = f.src; im.alt = "";
    Object.assign(im.style, {
      position: "absolute", left: -d.rect[0] * k + "px", top: -d.rect[1] * k + "px",
      width: f.w * k + "px", height: f.h * k + "px", maxWidth: "none"
    });
    box.appendChild(im);
    document.body.appendChild(box);
    return box;
  };

  // While a part is away, leave a gap where it was in the drawing it came
  // from (the picture behind it is hidden, not changed), and fill it back
  // in afterwards.
  fx.hollow = function (el, id) {
    const d = S.D.pieces[id], f = S.D.files[d.file], img = el._img;
    const pc = ([x, y]) => `${((x / f.w) * 100).toFixed(3)}% ${((y / f.h) * 100).toFixed(3)}%`;
    const hole = d.poly.concat([d.poly[0]]).map(pc).join(", ");
    img.style.clipPath = `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${hole}, 0% 0%)`;
  };
  fx.fill = (el) => { el._img.style.clipPath = ""; };

  const num = (v) => parseFloat(v) || 0;
  function pose(box) {
    const [tx, ty] = (box.style.translate || "0px 0px").split(" ").map(num);
    return { l: num(box.style.left), t: num(box.style.top), w: num(box.style.width), h: num(box.style.height), tx, ty: ty || 0, rot: num(box.style.rotate) };
  }

  // Carry it, in a little arc, so its middle ends up at (x, y).
  fx.flyTo = (box, x, y, o = {}) => new Promise((done) => {
    const p = pose(box);
    const dx = x - (p.l + p.w / 2), dy = y - (p.t + p.h / 2), rot = o.rotate || 0, lift = o.lift == null ? 70 : o.lift;
    const ms = o.ms || 900;
    box.animate(S.motion.keys([
      { t: 0 },
      { t: 0.5, x: dx * 0.5, y: Math.min(dy, 0) - lift, r: rot * 0.5 - 8 },
      { t: 1, x: dx, y: dy, r: rot }
    ], ms), { duration: ms }).onfinish = () => {
      box.style.translate = `${dx}px ${dy}px`; box.style.rotate = rot + "deg";
      done();
    };
  });

  // Squeeze it (squash and stretch) while it drips.
  fx.squeeze = (box, surface, ms = 1000) => new Promise((done) => {
    const p = pose(box);
    const x = p.l + p.tx + p.w / 2, y = p.t + p.ty + p.h * 0.86;
    box.animate(S.motion.keys([
      { t: 0, x: p.tx, y: p.ty, r: p.rot }, { t: 0.2, x: p.tx, y: p.ty, r: p.rot, sx: 1.12, sy: 0.8 },
      { t: 0.4, x: p.tx, y: p.ty, r: p.rot, sx: 0.96, sy: 1.05 }, { t: 0.6, x: p.tx, y: p.ty, r: p.rot, sx: 1.14, sy: 0.78 },
      { t: 0.8, x: p.tx, y: p.ty, r: p.rot, sx: 0.97, sy: 1.04 }, { t: 1, x: p.tx, y: p.ty, r: p.rot }
    ], ms), { duration: ms }).onfinish = done;
    setTimeout(() => fx.drops(x, y, surface, { n: 4, gap: ms / 5, size: Math.max(9, p.w * 0.07) }), ms * 0.15);
  });

  // Let it fall into the soup and disappear.
  fx.sink = (box, surface, o = {}) => new Promise((done) => {
    const p = pose(box);
    const L = p.l + p.tx, T = p.t + p.ty, pad = Math.max(p.w, p.h);
    const c = chute(L - pad, L + p.w + pad, T - pad, surface);
    Object.assign(box.style, { position: "absolute", left: L - (L - pad) + "px", top: T - (T - pad) + "px", translate: "0px 0px" });
    c.appendChild(box);
    const fall = surface - T + 6;
    box.animate([
      { translate: "0 0", rotate: p.rot + "deg" },
      { translate: `0 ${-12}px`, rotate: p.rot - 4 + "deg", offset: 0.2 },
      { translate: `0 ${fall}px`, rotate: p.rot + (o.spin || 18) + "deg" }
    ], { duration: o.ms || 650, easing: "cubic-bezier(.5,0,.9,.5)", fill: "forwards" }).onfinish = () => { c.remove(); done(); };
  });

  // Chop it into `n` pieces across its length; they part a little, then
  // fall into the soup one after another.
  fx.dice = (box, surface, n = 5) => new Promise((done) => {
    const p = pose(box);
    const L = p.l + p.tx, T = p.t + p.ty, pad = Math.max(p.w, p.h);
    const c = chute(L - pad, L + p.w + pad, T - pad, surface);
    const th = (p.rot * Math.PI) / 180, ax = -Math.sin(th), ay = Math.cos(th);   // its length, on screen
    const fall = surface - T + 10;
    let left = n;
    for (let i = 0; i < n; i++) {
      const slice = document.createElement("div");
      slice.className = "fx-slice";
      Object.assign(slice.style, {
        left: pad + "px", top: pad + "px", width: p.w + "px", height: p.h + "px",
        rotate: p.rot + "deg", transformOrigin: "50% 50%",
        clipPath: `inset(${((i / n) * 100).toFixed(2)}% 0 ${(((n - 1 - i) / n) * 100).toFixed(2)}% 0)`
      });
      const inner = box.cloneNode(true);
      Object.assign(inner.style, { position: "absolute", left: "0px", top: "0px", translate: "0px 0px", rotate: "0deg" });
      slice.appendChild(inner);
      c.appendChild(slice);
      const sp = (i - (n - 1) / 2) * Math.max(6, p.h * 0.06);
      const jx = (Math.random() * 2 - 1) * p.w * 0.25;
      slice.animate([
        { translate: "0 0", rotate: p.rot + "deg" },
        { translate: `${ax * sp}px ${ay * sp}px`, rotate: p.rot + "deg", offset: 0.25 },
        { translate: `${ax * sp}px ${ay * sp}px`, rotate: p.rot + "deg", offset: 0.25 + i * 0.07 },
        { translate: `${ax * sp + jx}px ${fall}px`, rotate: p.rot + (Math.random() * 80 - 40) + "deg" }
      ], { duration: 1100 + i * 60, easing: "ease-in", fill: "forwards" }).onfinish = () => { if (--left === 0) { c.remove(); done(); } };
    }
    box.remove();
  });
})(window.Soup);

/* ==========================================================================
   THE SPOON — about Nisa.
   The spoon really stirs: grab it and go round in circles, and the handle
   swings round and dips in and out with your hand while the soup sloshes
   and steams. Two full circles (or "click me to stir for a surprise", or
   the little bowl above it) opens the photo album. The lime next to the
   little bowl pops up the soup tier list. A plain click on the bowl or the
   spoon on the table goes back to the table.
   ========================================================================== */

(function (S) {
  const C = S.C.about;
  let stirBtn, littleBowl, stirring = null;

  function build(pane) {
    pane.appendChild(S.handwriting(S.el("h2", "room-title"), "titleAbout", "pho starters (about me)"));
    C.intro.forEach((p) => {
      if (!Array.isArray(p)) { pane.appendChild(S.el("p", "lede", p)); return; }
      // A paragraph with a link in it: plain words and { text, href } parts.
      const para = S.el("p", "lede");
      p.forEach((part) => {
        if (typeof part === "string") { para.append(part); return; }
        if (part.tier) {
          // words that open the soup tier list, with a very faint underline
          const b = S.el("button", "faint-link", part.text);
          b.type = "button";
          b.addEventListener("click", () => openTier(b));
          if (part.around) {
            // e.g. ( and ): kept on the same line as the words they hold
            const keep = S.el("span", "keep-together");
            keep.append(part.around[0], b, part.around[1]);
            para.appendChild(keep);
          } else para.appendChild(b);
          return;
        }
        const a = S.el("a", "ink-link", part.text);
        a.href = part.href; a.target = "_blank"; a.rel = "noopener";
        para.appendChild(a);
      });
      pane.appendChild(para);
    });

    if (C.now) buildNow(pane);

    // "click me to stir for a surprise", then to its right a little bowl
    // (it stirs too, with its own spoon) and a lime (the tier list).
    const row = S.el("div", "about-bowls");
    stirBtn = S.el("button", "ink-btn stir-btn");
    stirBtn.type = "button";
    S.text(stirBtn, C.stirPrompt);
    stirBtn.addEventListener("click", stir);

    littleBowl = S.el("button", "pic-btn about-bowl");
    littleBowl.type = "button";
    littleBowl.setAttribute("aria-label", "stir the soup for a surprise");
    // Her bowl, and her spoon from the same canvas: the spoon stays hidden
    // until a stir, then dips in and goes round with the big one.
    littleBowl.appendChild(mini(["bowlBase", "bowlUnderSpoon",
      { id: "spoon", className: "mini-spoon", wrappers: ["spoon-lift"] }], [140, 805, 1315, 1735], 104));
    littleBowl.addEventListener("click", stir);
    const lime = S.el("button", "pic-btn about-lime");
    lime.type = "button";
    lime.setAttribute("aria-label", "the lime: " + C.tierTitle);
    lime.appendChild(mini(["limeHalf"], S.D.pieces.limeHalf.rect, 50));
    lime.addEventListener("click", () => openTier(lime));
    // An arrow from the words to the little bowl (kept with the bowl, so
    // they wrap onto a new line together), and a smaller one pointing back
    // at the lime from "(another surprise?!)".
    const toBowl = S.el("span", "about-pair");
    toBowl.append(hintArrow("stir-arrow"), littleBowl);
    const toLime = S.el("span", "about-pair");
    toLime.appendChild(lime);
    if (C.limeNote) {
      const note = S.el("span", "lime-note");
      note.setAttribute("aria-hidden", "true");   // (the lime button says it)
      note.append(hintArrow("lime-arrow"), S.el("span", "lime-note-words", C.limeNote));
      note.addEventListener("click", () => openTier(lime));
      toLime.appendChild(note);
    }
    row.append(stirBtn, toBowl, toLime);
    pane.appendChild(row);

    buildTier();
  }

  // Plain words and { text, href } links, into `into`.
  function words(into, parts) {
    (Array.isArray(parts) ? parts : [parts]).forEach((part) => {
      if (typeof part === "string") { into.append(part); return; }
      const a = S.el("a", "ink-link", part.text);
      a.href = part.href; a.target = "_blank"; a.rel = "noopener";
      into.appendChild(a);
    });
  }
  // One "~ ..." line (the ~ hangs out to the left of the words).
  function tildeLine(parts) {
    const li = S.el("li");
    const body = S.el("span", "tilde-words");
    words(body, parts);
    li.append(S.el("span", "tilde", "~"), body);
    return li;
  }

  /* ---- "currently:" and the positions under it ------------------------
     The positions open while you hover over the line (or anywhere on the
     list once it's open), and a click or tap keeps them open until the
     next one. */
  let positions = null;
  function buildNow(pane) {
    const box = S.el("div", "about-now");
    box.appendChild(S.el("p", "lede now-title", C.nowTitle));
    const list = S.el("ul", "tilde-list now-list");
    C.now.forEach((line) => list.appendChild(tildeLine(line)));
    box.appendChild(list);

    if (C.positions && C.positions.length) {
      const wrap = S.el("div", "positions");
      const btn = S.el("button", "ink-btn positions-btn", S.isTouch() ? C.positionsHintTouch : C.positionsHint);
      btn.type = "button";
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-controls", "about-positions");
      const drawer = S.el("div", "positions-drawer");
      drawer.id = "about-positions";
      const inner = S.el("ul", "tilde-list positions-list");
      C.positions.forEach((p) => inner.appendChild(tildeLine(p)));
      drawer.appendChild(inner);
      wrap.append(btn, drawer);
      box.appendChild(wrap);

      let pinned = false, hovering = false, leaveT = 0;
      const show = () => {
        const open = pinned || hovering;
        wrap.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
        drawer.inert = !open;
      };
      // Over the line (or the open list; it can't be hovered while it's
      // hidden). Only a real mouse or pen hovers: a tap is the click below.
      [btn, drawer].forEach((el) => {
        el.addEventListener("pointerenter", (e) => {
          if (e.pointerType === "touch") return;
          clearTimeout(leaveT); hovering = true; show();
        });
        el.addEventListener("pointerleave", (e) => {
          if (e.pointerType === "touch") return;
          clearTimeout(leaveT);
          leaveT = setTimeout(() => { hovering = false; show(); }, 220);
        });
      });
      // (open from hovering, a click keeps it open after the mouse leaves)
      btn.addEventListener("click", () => { pinned = !pinned; show(); });
      positions = { close() { clearTimeout(leaveT); pinned = hovering = false; show(); } };
      show();
    }
    pane.appendChild(box);
  }

  // The little curved arrow from "click me" at the table (the one drawn in
  // her style, js/sections/kitchen-art.js), sized and turned in the css.
  function hintArrow(className) {
    const img = new Image();
    img.className = "hint-arrow " + className;
    img.alt = "";
    img.setAttribute("aria-hidden", "true");
    img.src = S.kitchenArt("arrow");
    return img;
  }

  // A few pieces of one drawing, shown together `width` css px wide.
  function mini(ids, region, width) {
    const [x0, y0, x1, y1] = region;
    const box = S.el("span", "mini");
    box.style.setProperty("--ox", x0);
    box.style.setProperty("--oy", y0);
    box.style.setProperty("--mw", x1 - x0);
    box.style.setProperty("--mh", y1 - y0);
    box.style.setProperty("--k", (width / (x1 - x0)).toFixed(4) + "px");
    box.setAttribute("aria-hidden", "true");
    ids.forEach((id) => {
      const spec = typeof id === "string" ? { id } : id;
      box.appendChild(S.piece(spec.id, { tag: "span", className: spec.className || "", wrappers: spec.wrappers }));
    });
    return box;
  }

  /* ---- the soup tier list (behind the lime) ---------------------------- */
  let tier, tierFrom = null;
  function buildTier() {
    tier = S.el("div", "lightbox tier-pop");
    tier.hidden = true;
    tier.setAttribute("role", "dialog");
    tier.setAttribute("aria-modal", "true");
    tier.setAttribute("aria-label", C.tierTitle);
    // the card holds the wavy frame; only its inside scrolls (on a phone)
    const card = S.el("div", "tier-card");
    const body = S.el("div", "tier-body");
    card.appendChild(body);
    body.appendChild(S.el("h3", "tier-title", C.tierTitle));
    if (C.tierBest) body.appendChild(S.el("p", "tier-best", C.tierBest));
    // One row: the number is written out (not a list marker) so it's in her
    // letters too, then "soup - restaurant".
    const row = (num, t) => {
      const li = S.el("li");
      const words = S.el("span", "tier-words");
      words.append(S.el("span", "tier-soup", t.soup), S.el("span", "tier-place", " - " + t.place));
      li.append(S.el("span", "tier-num", num + "."), words);
      return li;
    };
    if (C.tierKey) {
      const key = S.el("ul", "tier-list tier-key");
      key.appendChild(row(0, C.tierKey));
      body.appendChild(key);
    }
    const list = S.el("ol", "tier-list");
    C.tier.forEach((t, i) => list.appendChild(row(i + 1, t)));
    body.appendChild(list);
    const close = S.el("button", "ink-btn tier-close", "close");
    close.type = "button";
    close.addEventListener("click", closeTier);
    tier.append(card, close);
    tier.addEventListener("click", (e) => { if (e.target === tier) closeTier(); });
    document.getElementById("room").appendChild(tier);
    // Esc belongs to the list while it's open (not to the page behind it).
    window.addEventListener("keydown", (e) => {
      if (tier.hidden || e.key !== "Escape") return;
      closeTier();
      e.preventDefault(); e.stopImmediatePropagation();
    }, true);
  }
  function openTier(from) {
    if (stirring) return;
    tierFrom = from || null;
    S.scene.poke(S.scene.objects.limes, "squeeze");
    tier.hidden = false;
    tier.querySelector(".tier-body").scrollTop = 0;
    requestAnimationFrame(() => tier.classList.add("is-open"));
    tier.querySelector(".tier-close").focus({ preventScroll: true });
  }
  function closeTier() {
    if (!tier || tier.hidden) return;
    tier.classList.remove("is-open");
    tier.hidden = true;
    if (tierFrom && tierFrom.isConnected) tierFrom.focus({ preventScroll: true });
  }

  /* ---- the spoon's stirring pose -------------------------------------
     `phase` goes round the bowl. The spoon turns about its scoop (in the
     soup), so its handle swings side to side, and slides along its own
     handle, deeper and shallower: together the handle draws a circle. */
  const spoon = () => S.scene.objects.spoon;
  const liftOf = () => spoon().querySelector(".spoon-lift");
  function pose(phase, amp) {
    const d = Math.cos(phase) * 55 * amp;
    spoon().classList.add("is-stirring");
    spoon().style.rotate = (Math.sin(phase) * 11 * amp).toFixed(2) + "deg";
    liftOf().style.translate = `calc(var(--k) * ${(-0.333 * d).toFixed(1)}) calc(var(--k) * ${(-0.943 * d).toFixed(1)})`;
  }
  function rest() {
    spoon().classList.remove("is-stirring");
    spoon().style.rotate = "";
    liftOf().style.translate = "";
  }
  // Let go: the spoon settles back to where it was.
  let settleRaf = 0;
  function settle(phase, amp) {
    cancelAnimationFrame(settleRaf);
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 350);
      pose(phase, amp * (1 - k));
      if (k < 1) settleRaf = requestAnimationFrame(step); else rest();
    };
    settleRaf = requestAnimationFrame(step);
  }
  function splash() {
    const sc = S.scene;
    sc.els.bowlSteams.forEach((st) => sc.poke(st, "puff"));
    sc.poke(sc.groups.bowl, "slosh");
  }
  function surprise(delay) {
    stirring = setTimeout(() => {
      stirring = null;
      if (S.state.room === "about") S.rooms.open("photos");
    }, delay);
  }

  // The button: two and a half turns round the bowl, then the surprise.
  // The whole stir is worked out first and handed to the browser to play,
  // so it runs smoothly however busy the page is. The soup rocks with the
  // spoon, a beat behind it, the way liquid follows a stir.
  let stirRaf = 0, stirAnims = [];
  const STIR_MS = 2600;
  function stir() {
    if (stirring || drag) return;
    if (S.reducedMotion.matches) { surprise(400); return; }
    stirring = true;
    const sc = S.scene, sp = spoon(), lift = liftOf();
    const k = sp.offsetHeight / (sp._def.rect[3] - sp._def.rect[1]);
    // How far into the stir: eases in, glides round, eases out.
    const amp = (t) => Math.pow(Math.sin(Math.PI * Math.min(1, t)), 0.8);
    const phaseAt = (t) => Math.PI * 5 * (t - Math.sin(PI2 * t) / (PI2 * 1.6));
    const n = Math.round(STIR_MS / 16);
    const spoonF = [], liftF = [], bowlF = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, ph = phaseAt(t), a = amp(t);
      const d = Math.cos(ph) * 55 * a;
      spoonF.push({ rotate: (Math.sin(ph) * 11 * a).toFixed(3) + "deg" });
      liftF.push({ translate: `${(-0.333 * d * k).toFixed(2)}px ${(-0.943 * d * k).toFixed(2)}px` });
    }
    sp.classList.add("is-stirring");
    stirAnims = [
      sp.animate(spoonF, { duration: STIR_MS }),
      lift.animate(liftF, { duration: STIR_MS })
    ];
    // the soup rocks along with it
    const bowl = sc.groups.bowl;
    const m = new DOMMatrix(getComputedStyle(bowl).transform === "none" ? undefined : getComputedStyle(bowl).transform);
    const pv = m.transformPoint(new DOMPoint(bowl.offsetWidth * 0.46, bowl.offsetHeight * 0.8));
    stirAnims.push(bowl.animate(S.motion.sample((t) => ({ r: 1.1 * amp(t) * Math.sin(phaseAt(t) - 1.1) }), STIR_MS, pv),
      { duration: STIR_MS, composite: "add" }));
    // ...and so does the little bowl on the page: its spoon appears, dips in
    // and goes round in step with the big one, and its soup rocks too.
    const lb = littleBowl && littleBowl.firstChild;
    const ms = lb && lb.querySelector(".mini-spoon");
    if (ms) {
      const km = ms.offsetHeight / (ms._def.rect[3] - ms._def.rect[1]);
      const mLift = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, d = Math.cos(phaseAt(t)) * 55 * amp(t);
        mLift.push({ translate: `${(-0.333 * d * km).toFixed(2)}px ${(-0.943 * d * km).toFixed(2)}px` });
      }
      lb.classList.add("has-spoon");
      stirAnims.push(
        ms.animate(spoonF, { duration: STIR_MS }),
        ms.querySelector(".spoon-lift").animate(mLift, { duration: STIR_MS }),
        // (it turns about its own transform-origin, low in the bowl; see the css)
        lb.animate(S.motion.sample((t) => ({ r: 1.4 * amp(t) * Math.sin(phaseAt(t) - 1.1) }), STIR_MS),
          { duration: STIR_MS })
      );
    }
    sc.els.bowlSteams.forEach((st) => sc.poke(st, "puff"));
    setTimeout(() => { if (stirring) sc.els.bowlSteams.forEach((st) => sc.poke(st, "puff")); }, STIR_MS * 0.5);
    stirAnims[0].onfinish = () => { stirAnims = []; rest(); if (lb) lb.classList.remove("has-spoon"); surprise(350); };
  }
  const PI2 = Math.PI * 2;

  /* ---- stirring by hand ---------------------------------------------- */
  let drag = null, justStirred = false;
  function soupCentre() {
    const r = S.scene.els.base.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height * 0.22 };
  }
  function wireSpoon() {
    const sp = spoon();
    sp.addEventListener("pointerdown", (e) => {
      if (S.state.room !== "about" || stirring) return;
      const c = soupCentre();
      cancelAnimationFrame(settleRaf);
      drag = { c, last: Math.atan2(e.clientY - c.y, e.clientX - c.x), phase: 0, turned: 0, moved: 0,
               x: e.clientX, y: e.clientY, nextSplash: Math.PI };
      try { sp.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
    });
    sp.addEventListener("pointermove", (e) => {
      if (!drag) return;
      drag.moved += Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
      drag.x = e.clientX; drag.y = e.clientY;
      const a = Math.atan2(e.clientY - drag.c.y, e.clientX - drag.c.x);
      let da = a - drag.last;
      if (da > Math.PI) da -= 2 * Math.PI;
      if (da < -Math.PI) da += 2 * Math.PI;
      drag.last = a;
      if (drag.moved < 10) return;
      drag.phase += da;
      drag.turned += Math.abs(da);
      pose(drag.phase, Math.min(1, drag.moved / 120));
      if (drag.turned > drag.nextSplash) { drag.nextSplash += Math.PI; splash(); }
      // Two full circles: the surprise.
      if (drag.turned >= Math.PI * 4) {
        const { phase } = drag;
        drag = null; justStirred = true;
        settle(phase, 1);
        splash();
        surprise(850);
      }
    });
    const end = () => {
      if (drag) {
        if (drag.moved >= 10) { justStirred = true; settle(drag.phase, Math.min(1, drag.moved / 120)); }
        drag = null;
      }
      // (the click that follows this pointerup is the only one ignored)
      if (justStirred) setTimeout(() => { justStirred = false; }, 0);
    };
    sp.addEventListener("pointerup", end);
    sp.addEventListener("pointercancel", end);
  }

  S.sections.about = {
    build(pane) { build(pane); wireSpoon(); },
    open() {},
    close() {
      closeTier();
      if (positions) positions.close();
      clearTimeout(stirring); stirring = null; drag = null; justStirred = false;
      cancelAnimationFrame(stirRaf); cancelAnimationFrame(settleRaf);
      stirAnims.forEach((a) => a.cancel()); stirAnims = [];
      rest();
    },
    // A plain click on the spoon (or the bowl) while it's up goes back to
    // the table; the click that ends a stir doesn't count.
    onObject() {
      if (justStirred) { justStirred = false; return; }
      if (!stirring) S.rooms.close();
    }
  };
})(window.Soup);

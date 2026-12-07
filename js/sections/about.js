/* ==========================================================================
   THE SPOON — about Nisa.
   The spoon really stirs: grab it and go round in circles, and the handle
   swings round and dips in and out with your hand while the soup sloshes
   and steams. Two full circles (or "click me to stir for a surprise")
   opens the photo album. A plain click on the bowl or the spoon goes back
   to the table.
   ========================================================================== */

(function (S) {
  const C = S.C.about;
  let stirBtn, stirring = null;

  function build(pane) {
    pane.appendChild(S.handwriting(S.el("h2", "room-title"), "titleAbout", "pho starters (about me)"));
    C.intro.forEach((p) => {
      if (!Array.isArray(p)) { pane.appendChild(S.el("p", "lede", p)); return; }
      // A paragraph with a link in it: plain words and { text, href } parts.
      const para = S.el("p", "lede");
      p.forEach((part) => {
        if (typeof part === "string") { para.append(part); return; }
        const a = S.el("a", "ink-link", part.text);
        a.href = part.href; a.target = "_blank"; a.rel = "noopener";
        para.appendChild(a);
      });
      pane.appendChild(para);
    });

    stirBtn = S.el("button", "ink-btn stir-btn");
    stirBtn.type = "button";
    S.text(stirBtn, C.stirPrompt);
    stirBtn.addEventListener("click", stir);
    pane.appendChild(stirBtn);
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
    sc.els.bowlSteams.forEach((st) => sc.poke(st, "puff"));
    setTimeout(() => { if (stirring) sc.els.bowlSteams.forEach((st) => sc.poke(st, "puff")); }, STIR_MS * 0.5);
    stirAnims[0].onfinish = () => { stirAnims = []; rest(); surprise(350); };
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

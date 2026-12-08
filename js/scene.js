/* ==========================================================================
   SCENE — builds the table out of Nisa's drawings and keeps it alive:
   steam, idle wiggles, and a few small surprises.
   ========================================================================== */

(function (S) {
  const { D, C } = S;

  const OBJECTS = [
    { id: "spoon",    section: "about",    label: "the spoon: about Nisa" },
    { id: "sriracha", section: "photos",   label: "the sriracha bottle: Nisa's photo album" },
    { id: "soy",      section: "thoughts", label: "the soy sauce: Nisa's thoughts and writing" },
    { id: "chilies",  section: "projects", label: "the bowl of chilies: Nisa's projects" },
    { id: "limes",    section: "contact",  label: "the limes: how to reach Nisa" }
  ];

  const scene = { objects: {}, groups: {}, els: {} };
  S.scene = scene;
  S.OBJECTS = OBJECTS;

  /* ---- build ----------------------------------------------------------- */
  // "click me" in Nisa's letters, curved like a smile turned over, with a
  // little curved arrow down to the spoon. Shown only at the table.
  function spoonHint() {
    const h = document.createElement("div");
    h.className = "spoon-hint";
    h.setAttribute("aria-hidden", "true");
    // The arrow, in bowl-drawing units: its point lands just above the
    // top of the spoon.
    const AS = 470, AX = -17, AY = 196;
    const { A, C, E } = S.kitchenArt.arrowCurve, U = AS / S.kitchenArt.SIZE;
    const arrow = new Image();
    arrow.className = "spoon-hint-arrow";
    arrow.alt = "";
    arrow.src = S.kitchenArt("arrow");
    arrow.style.setProperty("--ax", AX); arrow.style.setProperty("--ay", AY); arrow.style.setProperty("--as", AS);
    const at = (t) => { const u = 1 - t; return [AX + U * (u * u * A[0] + 2 * u * t * C[0] + t * t * E[0]), AY + U * (u * u * A[1] + 2 * u * t * C[1] + t * t * E[1])]; };
    // measure the curve so letters can be spaced along it
    const N = 400, len = [0];
    for (let i = 1; i <= N; i++) { const [x0, y0] = at((i - 1) / N), [x1, y1] = at(i / N); len.push(len[i - 1] + Math.hypot(x1 - x0, y1 - y0)); }
    const tAt = (s) => { let i = 1; while (i < N && len[i] < s) i++; return (i - 1 + (s - len[i - 1]) / (len[i] - len[i - 1] || 1)) / N; };

    // "click me", in her letters, sitting on top of the curve
    const words = S.hand.spell(S.C.spoonHint || "click me");
    words.classList.add("spoon-hint-words");
    const glyphs = [];
    words.querySelectorAll(".hw-ink > *").forEach((w, wi) => {
      w.querySelectorAll(".g").forEach((g, gi) => glyphs.push({ g, w: parseFloat(g.style.getPropertyValue("--w")), gap: wi && !gi ? 46 : 0 }));
    });
    const total = glyphs.reduce((a, q) => a + q.w + q.gap, 0);
    // letter size (bowl units per em) so the words take up the first part
    // of the arrow, then glyph units -> bowl units
    const F = Math.min(72, (len[N] * 0.68) / (total * 1.2 / 144));
    const hk = (1.2 * F) / 144, lift = 10;
    words.style.setProperty("--hf", F.toFixed(1));
    let s = len[N] * 0.04;
    glyphs.forEach(({ g, w, gap }) => {
      s += gap * hk;
      const mid = s + (w * hk) / 2;
      const t = tAt(mid), [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.004));
      const th = Math.atan2(y2 - y, x2 - x);
      const nx = Math.sin(th), ny = -Math.cos(th);            // "up" from the curve
      const bx = x + nx * lift, by = y + ny * lift;            // where the baseline sits
      const above = 112 * hk;                                  // glyph box top to baseline
      Object.assign(g.style, {
        left: `calc(${(bx - (w * hk) / 2).toFixed(1)} * var(--k))`,
        top: `calc(${(by - above).toFixed(1)} * var(--k))`,
        transformOrigin: `50% ${((112 / 144) * 100).toFixed(1)}%`,
        rotate: th.toFixed(3) + "rad"
      });
      s += w * hk;
    });
    h.append(words, arrow);
    return h;
  }

  // "cs + math @ yale · linkedin" in her letters, under the bowl: under the
  // plain bowl on the opening, and it rides down with it to sit under
  // Nisa's soup at the table (stage units, see layouts in drawings.js).
  function taglineEl() {
    const T = S.C.tagline;
    if (!T) return null;
    const t = document.createElement("div");
    t.className = "tagline";
    t.appendChild(document.createTextNode(T.text));
    if (T.link) {
      t.appendChild(document.createTextNode(" · "));
      const a = document.createElement("a");
      a.className = "faint-link tagline-link";
      a.href = T.link.href;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = T.link.label;
      // a click here shouldn't also start the opening film
      a.addEventListener("click", (ev) => ev.stopPropagation());
      t.appendChild(a);
    }
    S.hand.writeIn(t);
    return t;
  }

  function build() {
    const stage = document.getElementById("stage");
    scene.stage = stage;

    // Logo: Nisa's handwritten welcome, row by row.
    const logo = S.group("logo", "grp-logo");
    logo.style.setProperty("--fw", 1545); logo.style.setProperty("--fh", 2000);
    const rows = ["welcomeTo", "nisas", "bowlOfSoup"].map((id) => S.piece(id, { className: "write" }));
    rows.forEach((r) => logo.appendChild(r));
    const heart = S.piece("heart", { tag: "button", className: "heart" });
    heart.setAttribute("aria-label", "a little heart");
    const replay = document.createElement("button");
    replay.type = "button";
    replay.className = "piece logo-hit";
    replay.setAttribute("aria-label", "welcome to Nisa's bowl of soup: play the opening again");
    Object.entries({ "--x": 105, "--y": 110, "--w": 1185, "--h": 1090 }).forEach(([k, v]) => replay.style.setProperty(k, v));
    logo.appendChild(replay);
    logo.appendChild(heart);
    scene.els.rows = rows; scene.els.heart = heart; scene.els.replay = replay;

    // The plain bowl from the opening film.
    const plain = S.group("plain", "grp-plain");
    plain.style.setProperty("--fw", 1230); plain.style.setProperty("--fh", 1760);
    plain.appendChild(S.piece("plainBase", { className: "plain-base write" }));
    plain.appendChild(S.piece("plainSteamA", { className: "plain-steam write", wrappers: ["boil"] })).dataset.frame = "a";
    plain.appendChild(S.piece("plainSteamB", { className: "plain-steam write", wrappers: ["boil"] })).dataset.frame = "b";

    // Nisa's soup.
    const bowl = S.group("bowl", "grp-bowl");
    bowl.style.setProperty("--fw", 1545); bowl.style.setProperty("--fh", 2000);
    const base = S.piece("bowlBase", { className: "bowl-base" });
    bowl.appendChild(base);
    const underSpoon = S.piece("bowlUnderSpoon", { className: "bowl-under-spoon" });
    bowl.appendChild(underSpoon);
    scene.els.underSpoon = underSpoon;
    const steamIds = Object.keys(D.pieces).filter((k) => /^bowlSteam\d*$/.test(k));
    scene.els.bowlSteams = steamIds.map((id, i) => {
      const st = S.piece(id, { className: "bowl-steam", wrappers: ["steam-blow", "steam-sway"] });
      st.dataset.frame = String(i);
      bowl.appendChild(st);
      return st;
    });
    const spoon = S.piece("spoon", { tag: "button", className: "obj spoon", wrappers: ["spoon-lift"] });
    bowl.appendChild(spoon);
    scene.els.base = base;
    bowl.appendChild(spoonHint());

    // The two shelves of condiments.
    const shelfLeft = S.group("shelfLeft", "grp-shelf");
    const shelfRight = S.group("shelfRight", "grp-shelf");
    [shelfLeft, shelfRight].forEach((g) => { g.style.setProperty("--fw", 1545); g.style.setProperty("--fh", 2000); });
    const tableL = S.piece("shelfLeftTable", { className: "table-line table-left" });
    const tableR = S.piece("shelfRightTable", { className: "table-line table-right" });
    shelfLeft.appendChild(tableL);
    shelfRight.appendChild(tableR);
    scene.els.tables = [tableL, tableR];

    const objEls = { spoon };
    ["sriracha", "soy"].forEach((id) => shelfLeft.appendChild((objEls[id] = S.piece(id, { tag: "button", className: "obj condiment" }))));
    ["chilies", "limes"].forEach((id) => shelfRight.appendChild((objEls[id] = S.piece(id, { tag: "button", className: "obj condiment" }))));

    OBJECTS.forEach((o) => {
      const b = objEls[o.id];
      b.setAttribute("aria-label", o.label);
      b.dataset.object = o.id;
      b.dataset.section = o.section;
      scene.objects[o.id] = b;
    });

    [plain, bowl, shelfLeft, shelfRight, logo].forEach((g) => stage.appendChild(g));
    const tagline = taglineEl();
    if (tagline) stage.appendChild(tagline);
    scene.els.tagline = tagline;

    Object.assign(scene.groups, { logo, plain, bowl, shelfLeft, shelfRight });

    wire();
  }

  /* ---- layout for a given film progress p (0 = opening, 1 = table) ----- */
  function render(p) {
    const L = S.layout();
    const I = L.intro, T = L.table;
    const g = scene.groups;
    scene.stage.classList.toggle("is-split", !!L.split);

    // Logo shrinks from centre stage to the corner.
    const lp = S.easeInOut(S.window01(p, 0, 0.7));
    S.placeGroup(g.logo, I.logo, S.lerpPose(I.logo, T.logo, lp));
    // On the way, her three rows of lettering spread apart and swing, then
    // gather again, and the heart hops along on top of the i.
    const bump = Math.sin(Math.PI * lp);
    const ROWS = [[-50, -3], [24, 2.5], [70, -2.5]]; // lift (drawing px), tilt (deg)
    scene.els.rows.forEach((r, i) => {
      r.style.translate = bump > 0.001 ? `0 calc(var(--k) * ${(bump * ROWS[i][0]).toFixed(1)})` : "";
      r.style.rotate = bump > 0.001 ? (bump * ROWS[i][1]).toFixed(2) + "deg" : "";
    });
    const hop = Math.abs(Math.sin(2 * Math.PI * lp));
    const heart = scene.els.heart;
    heart.style.translate = bump > 0.001 ? `0 calc(var(--k) * ${(bump * ROWS[1][0] - hop * 110).toFixed(1)})` : "";
    heart.style.rotate = bump > 0.001 ? (Math.sin(2 * Math.PI * lp) * 14).toFixed(2) + "deg" : "";

    // Plain bowl travels to the middle of the table and fades as the
    // real bowl fills in.
    // (its steam is gone before the soup's own steam starts to rise)
    const pp = S.easeInOut(S.window01(p, 0, 0.62));
    S.placeGroup(g.plain, T.plain, S.lerpPose(I.plain, T.plain, pp), 1 - S.window01(p, 0.46, 0.68));
    // ...with a little hop, like it's being carried to the table.
    const carry = Math.sin(Math.PI * pp) * 70 + Math.abs(Math.sin(3 * Math.PI * pp)) * 18 * (1 - pp);
    g.plain.style.translate = carry > 0.01 ? `0 calc(var(--u) * ${(-carry).toFixed(2)})` : "";
    g.plain.style.visibility = p >= 0.68 ? "hidden" : "";

    // The tagline rides along under the bowl.
    const tg = scene.els.tagline;
    if (tg && I.tagline && T.tagline) {
      tg.style.setProperty("--tx", S.lerp(I.tagline.x, T.tagline.x, pp).toFixed(1));
      tg.style.setProperty("--ty", S.lerp(I.tagline.y, T.tagline.y, pp).toFixed(1));
      tg.style.setProperty("--tf", S.lerp(I.tagline.f, T.tagline.f, pp).toFixed(2));
    }

    // Nisa's soup fills from the bottom up to the top of the spoon...
    S.placeGroup(g.bowl, T.bowl);
    const fill = S.easeOut(S.window01(p, 0.42, 0.7));
    if (fill >= 1) g.bowl.style.maskImage = g.bowl.style.webkitMaskImage = "";
    else {
      const a = ((2000 - S.lerp(1760, 790, fill)) / 2000) * 100;
      g.bowl.style.maskImage = g.bowl.style.webkitMaskImage =
        `linear-gradient(to top, #000 ${a.toFixed(2)}%, transparent ${(a + 3).toFixed(2)}%)`;
    }
    g.bowl.style.visibility = fill <= 0 ? "hidden" : "";

    // ...the spoon slides down its handle into the soup...
    const dip = S.window01(p, 0.68, 0.86);
    const spoon = scene.objects.spoon;
    spoon.style.setProperty("--lift", ((1 - S.easeInOut(dip)) * 380).toFixed(1));
    spoon.style.opacity = S.clamp(dip * 3);
    scene.els.underSpoon.style.opacity = dip >= 0.9 ? 0 : 1;
    // ...plop! The soup sloshes.
    if (dip >= 1 && !scene._plopped && scene.filmPlaying) { scene._plopped = true; poke(g.bowl, "slosh"); }
    if (dip < 1) scene._plopped = false;

    // ...then the steam rises out of it.
    const rise = S.easeOut(S.window01(p, 0.8, 0.98));
    scene.els.bowlSteams.forEach((st) => {
      if (rise >= 1) { st.style.maskImage = st.style.webkitMaskImage = ""; return; }
      const b = S.lerp(-14, 100, rise);
      st.style.maskImage = st.style.webkitMaskImage =
        `linear-gradient(to top, #000 ${b.toFixed(1)}%, transparent ${(b + 14).toFixed(1)}%)`;
    });

    // Shelves: the table line draws itself, then the condiments are set down.
    S.placeGroup(g.shelfLeft, T.shelfLeft);
    S.placeGroup(g.shelfRight, T.shelfRight);
    const [tl, tr] = scene.els.tables;
    if (L.split) {
      tableMask(tl, S.window01(p, 0.5, 0.82), "to right", 85);
      tableMask(tr, S.window01(p, 0.5, 0.82), "to left", 85);
    } else {
      tableMask(tl, S.window01(p, 0.5, 0.68), "to right", 100);
      tableMask(tr, S.window01(p, 0.66, 0.84), "to right", 100);
    }
    // The condiments are set down one at a time with a small drop and a
    // little tilt; the limes roll in a short way.
    Object.entries(ENTER).forEach(([id, e]) => {
      const t = S.window01(p, e.at[0], e.at[1]);
      const o = scene.objects[id];
      const fall = 1 - S.easeOutBack(t), roll = 1 - S.easeOut(t);
      o.style.setProperty("--drop", (e.y * fall).toFixed(2));
      o.style.setProperty("--slide", (e.x * roll).toFixed(2));
      o.style.rotate = t > 0 && t < 1 ? (e.r * roll).toFixed(1) + "deg" : "";
      o.style.transformOrigin = t > 0 && t < 1 ? "50% 50%" : "";
      o.style.opacity = S.clamp(t * 3);
      if (t >= 1 && !o._landed && scene.filmPlaying) { o._landed = true; poke(o, "landed"); }
      if (t < 1) o._landed = false;
    });

    scene.p = p;
  }

  // Where each condiment comes from (stage units) and how much it turns:
  // a short, gentle drop with a little tilt; the limes roll a short way.
  const ENTER = {
    sriracha: { at: [0.54, 0.76], x: 0,   y: -110, r: -14 },
    soy:      { at: [0.62, 0.84], x: 0,   y: -110, r: 12 },
    chilies:  { at: [0.7, 0.92],  x: 0,   y: -90,  r: -8 },
    limes:    { at: [0.77, 1],    x: 140, y: 0,    r: 110 }
  };
  function tableMask(pc, t, dir, end) {
    const a = S.lerp(-16, end, t);
    if (t >= 1 && end >= 100) { pc.style.maskImage = pc.style.webkitMaskImage = ""; return; }
    const m = `linear-gradient(${dir}, #000 ${a.toFixed(1)}%, transparent ${(a + 15).toFixed(1)}%)`;
    pc.style.maskImage = pc.style.webkitMaskImage = m;
  }

  /* ---- little one-shot animations ------------------------------------- */
  function poke(elm, cls) {
    if (S.reducedMotion.matches) return;
    // The drawings on the table move along smooth curves (js/motion.js).
    if (S.motion.poke(elm, cls)) return;
    elm.classList.remove(cls);
    void elm.offsetWidth; // restart the animation
    elm.classList.add(cls);
    elm.addEventListener("animationend", function done(ev) {
      if (ev.target !== elm) return;
      elm.classList.remove(cls);
      elm.removeEventListener("animationend", done);
    });
  }
  scene.poke = poke;

  /* ---- steam ------------------------------------------------------------
     The plain bowl swaps between Nisa's two steam drawings. Each time a
     frame comes back it's nudged a hair, so the loop never looks mechanical.
     ---------------------------------------------------------------------- */
  const BOIL = [
    { f: "a", x: 0, y: 0 }, { f: "b", x: 0, y: 0 },
    { f: "a", x: 2, y: -2 }, { f: "b", x: -2, y: 1 },
    { f: "a", x: -1, y: 1 }, { f: "b", x: 1, y: -2 }
  ];
  let boilI = 0, lastBoil = 0, boilOn = false;

  function boilTick(now) {
    if (!boilOn) return;
    // ~6 drawings a second, with a little irregularity, like hand-timed animation.
    if (now - lastBoil > 150 + ((boilI * 37) % 50)) {
      lastBoil = now;
      boilI = (boilI + 1) % BOIL.length;
      const fr = BOIL[boilI];
      const plain = scene.groups.plain;
      plain.dataset.frame = fr.f;
      plain.style.setProperty("--jx", fr.x);
      plain.style.setProperty("--jy", fr.y);
      // If Nisa adds more steam frames for her bowl, they boil too.
      const st = scene.els.bowlSteams;
      if (st.length > 1) scene.groups.bowl.dataset.frame = String(boilI % st.length);
    }
    requestAnimationFrame(boilTick);
  }
  function startBoil() {
    if (boilOn || S.reducedMotion.matches) return;
    boilOn = true;
    requestAnimationFrame(boilTick);
  }
  function stopBoil() { boilOn = false; }

  /* ---- blowing on the steam ------------------------------------------- */
  let blow = 0, blowTarget = 0, blowRunning = false, lastMove = null;
  function blowLoop() {
    blowTarget *= 0.86;
    blow += (blowTarget - blow) * 0.18;
    scene.els.bowlSteams.forEach((s) => s.style.setProperty("--blow", blow.toFixed(3)));
    if (Math.abs(blow) > 0.02 || Math.abs(blowTarget) > 0.02) requestAnimationFrame(blowLoop);
    else { blowRunning = false; scene.els.bowlSteams.forEach((s) => s.style.setProperty("--blow", 0)); }
  }
  function onMove(ev) {
    if (S.reducedMotion.matches || ev.pointerType === "touch") return;
    if (!(S.state.mode === "table" || S.state.room === "about")) return;
    const now = performance.now();
    if (lastMove) {
      const dt = Math.max(8, now - lastMove.t);
      const vx = (ev.clientX - lastMove.x) / dt;
      const r = scene.els.bowlSteams[0].getBoundingClientRect();
      const pad = r.width * 0.25;
      const inside = ev.clientX > r.left - pad && ev.clientX < r.right + pad && ev.clientY > r.top && ev.clientY < r.bottom;
      if (inside && Math.abs(vx) > 0.35) {
        blowTarget = S.clamp(blowTarget + vx * 3, -14, 14);
        if (!blowRunning) { blowRunning = true; requestAnimationFrame(blowLoop); }
        idle.touch();
      }
    }
    lastMove = { x: ev.clientX, y: ev.clientY, t: now };
  }

  /* ---- idle life: now and then something hops -------------------------- */
  const idle = {
    last: performance.now(),
    timer: null,
    touch() { this.last = performance.now(); },
    start() {
      clearInterval(this.timer);
      this.timer = setInterval(() => this.tick(), 1000);
      this.nextHop = performance.now() + 5000;
    },
    tick() {
      if (S.state.mode !== "table" || S.state.room || scene.pouring || document.hidden) return;
      const now = performance.now();
      if (!S.reducedMotion.matches && now > this.nextHop) {
        const ids = ["sriracha", "soy", "chilies", "limes", "spoon"];
        const o = scene.objects[ids[Math.floor(Math.random() * ids.length)]];
        if (!o.matches(":hover")) poke(o, "hop");
        this.nextHop = now + 6000 + Math.random() * 5000;
      }
    }
  };
  scene.idle = idle;

  /* ---- the heart falls into the soup ---------------------------------- */
  function dropHeart() {
    const heart = scene.els.heart;
    if (heart.classList.contains("is-gone")) return;
    if (S.reducedMotion.matches || !Element.prototype.animate) { poke(heart, "landed"); return; }
    const fly = S.flyCopy(heart);
    heart.classList.add("is-gone");
    const from = heart.getBoundingClientRect();
    const target = scene.els.base.getBoundingClientRect();
    const tx = target.left + target.width * 0.5 - (from.left + from.width / 2);
    const ty = target.top + target.height * 0.42 - (from.top + from.height / 2);
    fly.animate([
      { transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 1 },
      { transform: `translate(${tx * 0.45}px, ${ty * 0.2 - 80}px) rotate(-25deg) scale(1.1)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${tx}px, ${ty}px) rotate(15deg) scale(0.55)`, opacity: 1, offset: 0.9 },
      { transform: `translate(${tx}px, ${ty + 20}px) rotate(15deg) scale(0.4)`, opacity: 0 }
    ], { duration: 1400, easing: "cubic-bezier(.45,.05,.55,.95)" }).onfinish = () => {
      fly.remove();
      scene.els.bowlSteams.forEach((s) => poke(s, "puff"));
      setTimeout(() => { heart.classList.remove("is-gone"); poke(heart, "heart-return"); }, 1600);
    };
  }

  // Nisa's three handwritten "slurp"s float up from the bowl, one after another.
  // Placed from where the bowl really is on screen, so it also works while
  // the bowl is picked up in "about me".
  let slurpGroup = null;
  function slurp() {
    if (slurpGroup) slurpGroup.remove();
    const r = scene.els.base.getBoundingClientRect();
    const u = S.stageBox().u;
    const [bx0, , bx1] = S.D.pieces.bowlBase.rect;
    const s = (r.width / (bx1 - bx0) / u) * 0.8; // a little smaller than the bowl's own pencil
    const at = S.toStage(r.left + r.width * 0.8, r.top + r.height * 0.02);
    const [sx, sy] = S.D.pieces.slurp1.rect;
    const g = S.group("slurp", "grp-slurp");
    g.setAttribute("aria-hidden", "true");
    S.placeGroup(g, { x: at.x - sx * s, y: at.y - sy * s, s });
    ["slurp1", "slurp2", "slurp3"].forEach((id, i) => {
      const pc = S.piece(id, { className: "slurp" });
      pc.style.setProperty("--delay", i * 230 + "ms");
      g.appendChild(pc);
    });
    scene.stage.appendChild(g);
    slurpGroup = g;
    setTimeout(() => { if (slurpGroup === g) slurpGroup = null; g.remove(); }, 2000);
  }

  // Pressing Nisa's soup at the table: slurp slurp slurp, then the bowl comes
  // forward into "about me". The last slurp fades as the bowl moves.
  let slurpOpen = null;
  function slurpThenOpen() {
    if (slurpOpen) return;
    slurp();
    slurpOpen = setTimeout(() => {
      slurpOpen = null;
      if (!S.rooms.tableShowing()) return;
      if (slurpGroup) slurpGroup.classList.add("is-leaving");
      S.rooms.open("about");
    }, S.reducedMotion.matches ? 700 : 1250);
  }

  /* ---- pour it in, stir, then open --------------------------------------
     Picking a condiment off the table: it hops over the soup, tips its
     contents in (the limes get squeezed), the soup sloshes and steams, the
     spoon stirs, and then its page opens.
     ---------------------------------------------------------------------- */
  // The bottles are carried over and tipped (sriracha squirts, soy sauce
  // drips). From the limes, only one cut half goes: it's squeezed, drips,
  // and drops in. From the chili bowl, one whole chili goes in, diced.
  const POUR = {
    sriracha: { tilt: -128, shakes: 3, ms: 2900, pour: "squirt" },
    soy:      { tilt: -112, shakes: 2, ms: 2800, pour: "drops" },
    chilies:  { part: "oneChili" },
    limes:    { part: "limeHalf" }
  };
  scene.pouring = false;

  // Where the soup is, in viewport px: the middle of it, the rim, and the
  // surface (where things disappear).
  function soupSpot() {
    const sb = S.stageBox(), P = S.layout().table.bowl;
    const X = (x) => sb.left + x * sb.u, Y = (y) => sb.top + y * sb.u;
    return { x: X(P.x + 760 * P.s), rim: Y(P.y + 905 * P.s), surface: Y(P.y + 965 * P.s) };
  }
  const stirAndOpen = (sec) => {
    const puff = () => { scene.els.bowlSteams.forEach((st) => poke(st, "puff")); poke(scene.groups.bowl, "slosh"); };
    puff();
    setTimeout(() => poke(scene.objects.spoon, "stir"), 250);
    setTimeout(() => {
      scene.pouring = false;
      if (S.rooms.tableShowing()) S.rooms.open(sec);
    }, 800);
  };

  // One piece of it is lifted off, goes over the soup and falls in.
  async function partThenOpen(objId, how, sec) {
    const fx = S.splash, o = scene.objects[objId];
    poke(o, "wiggle");
    const box = fx.part(how.part, o);
    fx.hollow(o, how.part);
    const at = soupSpot();
    const h = parseFloat(box.style.height);
    await fx.flyTo(box, at.x, at.rim - h * 0.75, { ms: 1000 });
    if (objId === "limes") {
      await fx.squeeze(box, at.surface, 1100);
      await fx.sink(box, at.surface);
    } else {
      await fx.wait(220);
      await fx.dice(box, at.surface, 5);
    }
    stirAndOpen(sec);
    setTimeout(() => fx.fill(o), 900);   // (a fresh one, for its page)
  }

  function pourThenOpen(objId) {
    const sec = scene.objects[objId].dataset.section;
    const how = POUR[objId];
    if (scene.pouring) return;
    if (!how || S.reducedMotion.matches || !Element.prototype.animate) { S.rooms.open(sec); return; }
    scene.pouring = true;
    if (how.part) { partThenOpen(objId, how, sec); return; }
    const o = scene.objects[objId];
    const L = S.layout();
    const shelf = ["sriracha", "soy"].includes(objId) ? L.table.shelfLeft : L.table.shelfRight;
    const B = S.pieceBoxInStage(objId, shelf);
    const P = L.table.bowl;
    const bowlX = P.x + 760 * P.s, rimY = P.y + 905 * P.s;

    // Where the object's centre goes so its open end sits over the soup.
    const th = ((how.tilt || 0) * Math.PI) / 180;
    const vx = (B.h / 2) * Math.sin(th), vy = (-B.h / 2) * Math.cos(th);
    const cx = how.squeeze ? bowlX : bowlX - vx;
    const cy = Math.min(rimY - 10 - vy, rimY - B.h * 0.5);
    const dx = cx - (B.x + B.w / 2), dy = cy - (B.y + B.h / 2);
    const u = S.stageBox().ul;

    ["wiggle", "hop", "landed"].forEach((c) => o.classList.remove(c));
    S.motion.stop(o);
    o.classList.add("is-pouring");
    const T = how.tilt || 0;
    // Key poses (stage units, degrees); the bottle glides through them on
    // one smooth curve instead of stopping at each.
    const X = dx * u, Y = dy * u;
    const keys = [
      { t: 0 },
      { t: 0.2,  x: dx * 0.45 * u, y: (dy - B.h * 0.35) * u, r: T ? -10 : 6 },
      { t: 0.34, x: X, y: Y }
    ];
    if (how.squeeze) {
      keys.push(
        { t: 0.46, x: X, y: Y, sx: 1.1,  sy: 0.82 },
        { t: 0.56, x: X, y: Y, sx: 0.95, sy: 1.06 },
        { t: 0.66, x: X, y: Y, sx: 1.12, sy: 0.8 },
        { t: 0.76, x: X, y: Y, sx: 0.97, sy: 1.04 }
      );
    } else {
      keys.push({ t: 0.48, x: X, y: Y, r: T });
      const n = how.shakes;
      for (let i = 0; i < n; i++) {
        keys.push({ t: 0.53 + (i * 0.24) / n, x: X, y: (dy + (i % 2 ? 0 : -8)) * u, r: T + (i % 2 ? -8 : 10) });
      }
      keys.push({ t: 0.8, x: X, y: Y, r: T });
    }
    keys.push({ t: 1, x: X, y: Y });
    const anim = o.animate(S.motion.keys(keys, how.ms), { duration: how.ms, fill: "forwards" });

    const puff = () => { scene.els.bowlSteams.forEach((st) => poke(st, "puff")); poke(scene.groups.bowl, "slosh"); };
    // the sauce itself: from the bottle's open end into the soup
    setTimeout(() => {
      const sb = S.stageBox(), at = soupSpot();
      const nx = sb.left + bowlX * sb.u, ny = sb.top + (cy + vy) * sb.u;
      if (how.pour === "squirt") { S.splash.squirt(nx, ny, at.surface, how.ms * 0.2); setTimeout(() => S.splash.squirt(nx, ny, at.surface, how.ms * 0.14), how.ms * 0.23); }
      else S.splash.drops(nx, ny, at.surface, { n: 5, gap: how.ms * 0.05, size: 12 });
    }, how.ms * 0.49);
    setTimeout(puff, how.ms * 0.56);
    setTimeout(puff, how.ms * 0.74);
    setTimeout(() => poke(scene.objects.spoon, "stir"), how.ms * 0.8);

    // Hand over to the room without a jump: pin the object where the pour
    // left it, then let it glide to its place beside the page.
    anim.onfinish = () => setTimeout(() => {
      scene.stage.classList.add("no-ease");
      o.style.setProperty("--fx", dx.toFixed(2));
      o.style.setProperty("--fy", dy.toFixed(2));
      anim.cancel();
      o.classList.remove("is-pouring");
      void o.offsetWidth;
      scene.stage.classList.remove("no-ease");
      scene.pouring = false;
      // it glides back to its place on the table as the page opens
      ["--fx", "--fy"].forEach((k) => o.style.removeProperty(k));
      if (S.rooms.tableShowing()) S.rooms.open(sec);
    }, 550);
  }

  /* ---- events ---------------------------------------------------------- */
  function wire() {
    window.addEventListener("pointermove", onMove, { passive: true });
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach((t) =>
      window.addEventListener(t, () => idle.touch(), { passive: true }));

    scene.els.heart.addEventListener("click", (ev) => { ev.stopPropagation(); if (S.state.mode === "table") dropHeart(); });
    scene.els.base.addEventListener("click", () => {
      if (S.state.room === "about" && S.sections.about) S.sections.about.onObject();
      else if (S.rooms.tableShowing() && !scene.pouring) slurpThenOpen();
    });
    scene.els.replay.addEventListener("click", () => { if (S.state.mode === "table" && S.intro) S.intro.replay(); });

    Object.values(scene.objects).forEach((o) => {
      o.addEventListener("pointerenter", () => { if (S.rooms.tableShowing() && !scene.pouring && S.state.room !== o.dataset.section) poke(o, "wiggle"); });
      // Keyboard focus: the object wiggles.
      o.addEventListener("focus", () => {
        if (!S.rooms.tableShowing() || !o.matches(":focus-visible")) return;
        poke(o, "wiggle");
      });
    });
  }

  Object.assign(scene, { build, render, startBoil, stopBoil, slurp, slurpThenOpen, pourThenOpen });
})(window.Soup);

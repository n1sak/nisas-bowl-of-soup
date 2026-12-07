/* ==========================================================================
   THE SECRET KITCHEN — behind "try this chili for a surprise" (projects).
   Three things, all made from Nisa's own drawings and letters:
     1. make your own soup: click a condiment and it's poured into her bowl;
        name the soup, watch the spice level, then slurp it up.
     2. her favorite soup.
     3. catch the toppings: a little game. Move her bowl to catch the
        condiments as they fall; a heart gives a life back.
   Words live in js/content.js (secret).
   ========================================================================== */

(function (S) {
  const C = S.C.secret;
  // Nisa's condiments are poured in; the other toppings (drawn for the soup
  // maker only, see kitchen-art.js) drop in and float in the soup.
  // (her chili bowl has "nisa's projects" written on it, so the chilies
  // here are drawn ones, in kitchen-art.js)
  const SAUCES = ["sriracha", "soy", "limes"];
  const ADDS = S.kitchenArt.ids;
  const TOPPINGS = SAUCES.concat(ADDS);

  /* ---- drawings outside the table ----------------------------------------
     A "mini" is a few pieces of one drawing, shown together at a size of
     our choosing: `region` is the part of the drawing it shows, and `width`
     its width in css px. */
  function mini(ids, region, width, opts = {}) {
    const [x0, y0, x1, y1] = region;
    const box = S.el("div", "mini " + (opts.className || ""));
    box.style.setProperty("--ox", x0);
    box.style.setProperty("--oy", y0);
    box.style.setProperty("--mw", x1 - x0);
    box.style.setProperty("--mh", y1 - y0);
    box.style.setProperty("--k", (width / (x1 - x0)).toFixed(4) + "px");
    box.setAttribute("aria-hidden", "true");
    const parts = {};
    ids.forEach((id) => {
      const spec = typeof id === "string" ? { id } : id;
      parts[spec.id] = S.piece(spec.id, { className: spec.className || "", wrappers: spec.wrappers });
      box.appendChild(parts[spec.id]);
    });
    box._parts = parts;
    return box;
  }
  // One piece on its own, fitted inside a `size` px square.
  function solo(id, size, tag) {
    const [x0, y0, x1, y1] = S.D.pieces[id].rect;
    const p = S.piece(id, { tag: tag || "span", className: "solo" });
    p.style.setProperty("--k", (size / Math.max(x1 - x0, y1 - y0)).toFixed(4) + "px");
    return p;
  }

  /* ======================================================================
     1. make your own soup
     ====================================================================== */
  let bowl, steam, floaters, recipeList, recipeTitle, spiceLine, nameInput, slurpBtn, counts = {}, pouring = 0;
  // Where things float in the soup: across the surface, -1..1 each way.
  const SLOTS = [[-0.5, 0.05], [0.45, 0.1], [0, -0.35], [-0.1, 0.55], [0.8, -0.2], [-0.85, 0.3],
                 [0.35, 0.6], [-0.4, -0.45], [0.2, 0.1], [0.65, -0.55], [-0.6, 0.65], [0.85, 0.45]];
  let placed = [], slotN = 0;

  function buildMake(pane) {
    const M = C.make;
    const sec = S.el("section", "kitchen kitchen-make");
    sec.appendChild(S.el("h3", "kitchen-heading", M.heading));
    const row = S.el("div", "make-row");

    // Nisa's soup, small, with its steam and spoon.
    const bowlWrap = S.el("div", "make-bowl");
    bowl = mini([
      { id: "bowlSteam", className: "bowl-steam", wrappers: ["steam-sway"] },
      "bowlBase", "bowlUnderSpoon",
      { id: "spoon", wrappers: ["spoon-lift"] }
    ], [140, 40, 1315, 1735], 260, { className: "mini-soup" });
    steam = bowl._parts.bowlSteam;
    // The soup's surface: toppings float here (it hides anything that would
    // poke out in front of the rim).
    floaters = S.el("div", "soup-floaters");
    bowl.insertBefore(floaters, bowl._parts.spoon);
    bowlWrap.appendChild(bowl);
    row.appendChild(bowlWrap);

    const side = S.el("div", "make-side");
    side.appendChild(S.el("p", "aside", M.pick));
    const shelf = S.el("div", "toppings");
    SAUCES.forEach((id) => {
      const b = S.el("button", "topping");
      b.type = "button";
      b.setAttribute("aria-label", "add " + M.toppings[id].replace(/^an? /, ""));
      const pic = solo(id, 58);
      b.appendChild(pic);
      b.addEventListener("click", () => addTopping(id, pic));
      shelf.appendChild(b);
    });
    // (one neat grid: her condiments first, then the drawn toppings)
    const shelf2 = shelf;
    ADDS.forEach((id) => {
      const b = S.el("button", "topping");
      b.type = "button";
      b.setAttribute("aria-label", "add " + M.toppings[id].replace(/^an? /, ""));
      const pic = document.createElement("img");
      pic.className = "drawn";
      pic.alt = "";
      b.appendChild(pic);
      b.addEventListener("click", () => { if (!pic.src) pic.src = S.kitchenArt(id); dropIn(id, pic); });
      shelf2.appendChild(b);
    });
    // The drawings take a moment each, so they're drawn one at a time,
    // a frame apart, instead of all at once (which would freeze the page).
    const pics = [...shelf.querySelectorAll(".drawn")];
    (function next(i) {
      if (i >= pics.length) return;
      if (!pics[i].src) pics[i].src = S.kitchenArt(ADDS[i]);
      setTimeout(() => next(i + 1), 16);
    })(0);
    side.appendChild(shelf);

    const label = S.el("label", "soup-name");
    label.appendChild(S.el("span", null, M.nameLabel));
    nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.maxLength = 22;
    nameInput.placeholder = M.namePlaceholder;
    nameInput.autocomplete = "off";
    nameInput.addEventListener("input", renderRecipe);
    label.appendChild(nameInput);
    side.appendChild(label);

    const card = S.el("div", "recipe");
    card.setAttribute("aria-live", "polite");
    recipeTitle = S.el("p", "recipe-title");
    recipeList = S.el("ul", "recipe-list");
    spiceLine = S.el("p", "recipe-spice");
    card.append(recipeTitle, recipeList, spiceLine);
    side.appendChild(card);

    slurpBtn = S.el("button", "ink-btn slurp-btn", M.slurp);
    slurpBtn.type = "button";
    slurpBtn.addEventListener("click", slurpItUp);
    side.appendChild(slurpBtn);

    row.appendChild(side);
    sec.appendChild(row);
    pane.appendChild(sec);
    renderRecipe();
  }

  function setText(el, s) { if (el.textContent !== s) el.textContent = s; }

  function renderRecipe(note) {
    const M = C.make;
    const name = nameInput.value.trim();
    setText(recipeTitle, name ? name + "'s soup" : M.yourSoup);
    recipeList.textContent = "";
    const used = TOPPINGS.filter((id) => counts[id]);
    if (!used.length) recipeList.appendChild(S.el("li", "recipe-empty", typeof note === "string" ? note : M.empty));
    const heat = (counts.sriracha || 0) + 2 * (counts.chilies || 0);
    setText(spiceLine, M.spice[heat === 0 ? 0 : heat <= 2 ? 1 : heat <= 5 ? 2 : 3]);
    slurpBtn.disabled = !used.length;
  }

  // The condiment flies over the bowl, tips in (the lime is squeezed), and
  // the soup sloshes and steams.
  function addTopping(id, pic) {
    const add = () => { counts[id] = (counts[id] || 0) + 1; renderRecipe(); };
    if (S.reducedMotion.matches || !Element.prototype.animate) { add(); return; }
    const b = bowl._parts.bowlBase.getBoundingClientRect();
    const surface = b.top + b.height * 0.14;
    // The limes: one cut half is squeezed over the soup, drips, and drops in.
    if (id === "limes") {
      const fx = S.splash, half = fx.part("limeHalf", pic);
      fx.hollow(pic, "limeHalf");
      pouring++;
      fx.flyTo(half, b.left + b.width * 0.52, b.top - parseFloat(half.style.height) * 0.6, { ms: 800, lift: 50 })
        .then(() => fx.squeeze(half, surface, 900))
        .then(() => fx.sink(half, surface))
        .then(() => { fx.fill(pic); pouring--; S.scene.poke(steam, "puff"); S.scene.poke(bowl, "slosh"); add(); });
      return;
    }
    const fly = S.flyCopy(pic);
    const from = pic.getBoundingClientRect();
    const tilt = { sriracha: -125, soy: -110, chilies: -70, limes: 0 }[id];
    // aim the tipped-over top at the middle of the soup
    const th = (tilt * Math.PI) / 180;
    const vx = (from.height / 2) * Math.sin(th);
    const tx = b.left + b.width * 0.52 - (from.left + from.width / 2) - (tilt ? vx : 0);
    const ty = b.top - from.height * 0.45 - (from.top + from.height / 2);
    const at = (x, y) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    const frames = tilt ? [
      { transform: at(0, 0) + " rotate(0deg)", opacity: 1 },
      { transform: at(tx * 0.5, ty - 50) + " rotate(-8deg)", opacity: 1, offset: 0.3 },
      { transform: at(tx, ty) + ` rotate(${tilt}deg)`, opacity: 1, offset: 0.55 },
      { transform: at(tx, ty - 6) + ` rotate(${tilt + 10}deg)`, opacity: 1, offset: 0.68 },
      { transform: at(tx, ty) + ` rotate(${tilt - 6}deg)`, opacity: 1, offset: 0.8 },
      { transform: at(tx, ty - 10) + " rotate(0deg)", opacity: 0 }
    ] : [
      { transform: at(0, 0) + " scale(1)", opacity: 1 },
      { transform: at(tx * 0.5, ty - 50) + " scale(1)", opacity: 1, offset: 0.3 },
      { transform: at(tx, ty) + " scale(1)", opacity: 1, offset: 0.5 },
      { transform: at(tx, ty) + " scale(1.15, .8)", opacity: 1, offset: 0.62 },
      { transform: at(tx, ty) + " scale(.95, 1.05)", opacity: 1, offset: 0.74 },
      { transform: at(tx, ty - 10) + " scale(1)", opacity: 0 }
    ];
    pouring++;
    pic.style.opacity = ".25";
    fly.animate(frames, { duration: 1700, easing: "ease-in-out" }).onfinish = () => {
      fly.remove(); pic.style.opacity = ""; pouring--;
    };
    // the sauce itself, from the bottle's open end: a squirt, or drops
    const nx = b.left + b.width * 0.52, ny = b.top - from.height * 0.45 - (from.height / 2) * Math.cos(th);
    setTimeout(() => {
      if (id === "sriracha") S.splash.squirt(nx, ny, surface, 420);
      else S.splash.drops(nx, ny, surface, { n: 4, gap: 110, size: 10 });
    }, 900);
    setTimeout(() => { S.scene.poke(steam, "puff"); S.scene.poke(bowl, "slosh"); add(); }, 1250);
  }

  // A topping drops into the soup and stays floating there.
  function dropIn(id, pic) {
    counts[id] = (counts[id] || 0) + 1;
    // (the spot is taken at the click, so quick clicks spread out)
    const slot = SLOTS[slotN++ % SLOTS.length];
    const f = document.createElement("img");
    f.className = "floater";
    f.src = pic.src; f.alt = "";
    f.style.left = (50 + slot[0] * 36).toFixed(1) + "%";
    f.style.top = (70 + slot[1] * 20).toFixed(1) + "%";
    f.style.setProperty("--r", (Math.random() * 40 - 20).toFixed(1) + "deg");
    const land = () => {
      if (placed.length >= SLOTS.length) placed.shift().remove();
      floaters.appendChild(f);
      placed.push(f);
      S.scene.poke(steam, "puff");
      S.scene.poke(bowl, "slosh");
      renderRecipe();
    };
    if (S.reducedMotion.matches || !Element.prototype.animate) { land(); return; }
    // fly from the shelf to the spot in the soup
    const from = pic.getBoundingClientRect();
    const fl = floaters.getBoundingClientRect();
    const toX = fl.left + fl.width * (0.5 + slot[0] * 0.36), toY = fl.top + fl.height * (0.7 + slot[1] * 0.2);
    const fly = document.createElement("img");
    fly.src = pic.src; fly.alt = ""; fly.className = "fly";
    Object.assign(fly.style, { left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px" });
    document.body.appendChild(fly);
    const dx = toX - (from.left + from.width / 2), dy = toY - (from.top + from.height / 2);
    const sc = (fl.width * 0.3) / from.width;
    pouring++;
    fly.animate([
      { transform: "translate(0,0) rotate(0deg) scale(1)" },
      { transform: `translate(${dx * 0.5}px, ${dy - 90}px) rotate(-14deg) scale(${(1 + sc) / 2})`, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) rotate(8deg) scale(${sc})` }
    ], { duration: 1100, easing: "cubic-bezier(.45,.05,.55,.95)" }).onfinish = () => { fly.remove(); pouring--; land(); };
  }

  // slurp slurp slurp (her drawing), and the bowl is empty again.
  function slurpItUp() {
    if (!TOPPINGS.some((id) => counts[id])) return;
    const words = mini(["slurp1", "slurp2", "slurp3"], [225, 515, 540, 978], 120, { className: "mini-slurp grp-slurp" });
    ["slurp1", "slurp2", "slurp3"].forEach((id, i) => {
      words._parts[id].classList.add("slurp");
      words._parts[id].style.setProperty("--delay", i * 230 + "ms");
    });
    bowl.parentNode.appendChild(words);
    setTimeout(() => words.remove(), 2000);
    S.scene.poke(steam, "puff");
    counts = {};
    const gone = placed; placed = []; slotN = 0;
    gone.forEach((f, i) => setTimeout(() => f.classList.add("is-gone"), 300 + i * 90));
    setTimeout(() => gone.forEach((f) => f.remove()), 1500 + gone.length * 90);
    setTimeout(() => renderRecipe(C.make.allGone), S.reducedMotion.matches ? 0 : 1200);
    slurpBtn.disabled = true;
  }

  /* ---- the toppings shout ----------------------------------------------
     Three random toppings call out in turn ("pick me!", "choose me!",
     "love me!"). Once the last one has had its say, all three go quiet
     together, and three new ones start again. Runs only while the secret
     kitchen is open. */
  const shout = { timers: [], on: false };
  function shoutRound() {
    if (!shout.on) return;
    const lines = C.make.shouts || [];
    const btns = [...document.querySelectorAll(".pane-secret .toppings .topping")];
    if (!lines.length || btns.length < lines.length) return;
    // three different toppings, not right next to each other
    const picks = [];
    let tries = 0;
    while (picks.length < lines.length && tries++ < 200) {
      const i = Math.floor(Math.random() * btns.length);
      if (picks.every((j) => Math.abs(j - i) > 1)) picks.push(i);
    }
    const bubbles = [];
    const later = (ms, fn) => shout.timers.push(setTimeout(fn, ms));
    picks.forEach((i, n) => later(n * 1300, () => {
      const b = S.el("span", "shout", lines[n]);
      b.setAttribute("aria-hidden", "true");
      b.style.setProperty("--tilt", (Math.random() * 14 - 7).toFixed(1) + "deg");
      btns[i].appendChild(b);
      bubbles.push(b);
      S.scene.poke(btns[i], "shouting");
    }));
    const end = lines.length * 1300 + 1300;
    later(end, () => bubbles.forEach((b) => b.classList.add("is-gone")));
    later(end + 600, () => { bubbles.forEach((b) => b.remove()); });
    later(end + 1500, shoutRound);
  }
  function startShouts() { if (shout.on) return; shout.on = true; shoutRound(); }
  function stopShouts() {
    shout.on = false;
    shout.timers.forEach(clearTimeout); shout.timers = [];
    document.querySelectorAll(".pane-secret .shout").forEach((b) => b.remove());
  }

  /* ======================================================================
     2. her favorite soup
     ====================================================================== */
  function buildFavorite(pane) {
    const sec = S.el("section", "kitchen kitchen-favorite");
    sec.appendChild(S.el("h3", "kitchen-heading", C.favorite.heading));
    sec.appendChild(S.el("p", "lede", C.favorite.text));
    pane.appendChild(sec);
  }

  /* ======================================================================
     3. catch the toppings
     ====================================================================== */
  const G = { on: false, raf: 0, items: [], score: 0, lives: 3, x: 0.5, target: 0.5, keys: 0, spawnIn: 0, t: 0, last: 0 };
  let field, player, overlay, overMsg, startBtn, scoreEl, bestEl, livesEl, hearts = [];
  const FALLERS = ["sriracha", "soy", "chilies", "limes", "sriracha", "soy", "chilies", "limes", "heart"];

  function buildGame(pane) {
    const T = C.game;
    const sec = S.el("section", "kitchen kitchen-game");
    sec.appendChild(S.el("h3", "kitchen-heading", T.heading));

    const hud = S.el("div", "game-hud");
    scoreEl = S.el("span", "game-score", T.score + ": 0");
    livesEl = S.el("span", "game-lives");
    livesEl.setAttribute("aria-label", "3 lives");
    hearts = [0, 1, 2].map(() => livesEl.appendChild(solo("heart", 30)));
    bestEl = S.el("span", "game-best", T.best + ": " + (S.store.get("bestCatch") || 0));
    hud.append(scoreEl, livesEl, bestEl);
    sec.appendChild(hud);

    field = S.el("div", "game-field");
    field.tabIndex = 0;
    field.setAttribute("role", "application");
    field.setAttribute("aria-label", "catch the toppings: use the left and right arrow keys to move the bowl");
    player = mini(["bowlBase", "bowlUnderSpoon"], [140, 805, 1315, 1735], 120, { className: "game-bowl" });
    field.appendChild(player);

    overlay = S.el("div", "game-overlay");
    overMsg = S.el("p", "game-msg", T.howTo);
    startBtn = S.el("button", "ink-btn game-start", T.start);
    startBtn.type = "button";
    startBtn.addEventListener("click", start);
    overlay.append(overMsg, startBtn);
    field.appendChild(overlay);
    sec.appendChild(field);
    pane.appendChild(sec);

    // Steering: the mouse or a finger over the field, or the arrow keys.
    field.addEventListener("pointermove", (e) => {
      if (!G.on) return;
      const r = field.getBoundingClientRect();
      G.target = S.clamp((e.clientX - r.left) / r.width, 0.06, 0.94);
    });
    field.addEventListener("pointerdown", (e) => {
      if (!G.on) return;
      const r = field.getBoundingClientRect();
      G.target = S.clamp((e.clientX - r.left) / r.width, 0.06, 0.94);
    });
    field.addEventListener("keydown", (e) => {
      if (!G.on) return;
      if (e.key === "ArrowLeft") { G.keys = -1; e.preventDefault(); }
      if (e.key === "ArrowRight") { G.keys = 1; e.preventDefault(); }
    });
    field.addEventListener("keyup", (e) => { if (["ArrowLeft", "ArrowRight"].includes(e.key)) G.keys = 0; });
    placePlayer();
  }

  function placePlayer() { player.style.left = (G.x * 100).toFixed(2) + "%"; }

  function setLives(n) {
    G.lives = n;
    hearts.forEach((h, i) => h.classList.toggle("is-lost", i >= n));
    livesEl.setAttribute("aria-label", n + (n === 1 ? " life" : " lives"));
  }

  function start() {
    stop();
    G.items.forEach((it) => it.el.remove());
    Object.assign(G, { on: true, items: [], score: 0, spawnIn: 400, t: 0, last: performance.now(), x: 0.5, target: 0.5, keys: 0 });
    setLives(3);
    setText(scoreEl, C.game.score + ": 0");
    overlay.hidden = true;
    field.classList.add("is-playing");
    field.focus({ preventScroll: true });
    G.raf = requestAnimationFrame(tick);
  }
  function stop() { G.on = false; cancelAnimationFrame(G.raf); field && field.classList.remove("is-playing"); }

  function spawn(w) {
    const id = FALLERS[Math.floor(Math.random() * FALLERS.length)];
    // hearts only when a life has been lost
    const kind = id === "heart" && G.lives >= 3 ? "limes" : id;
    const el = solo(kind, kind === "heart" ? 40 : 62);
    el.classList.add("faller");
    field.appendChild(el);
    const size = el.getBoundingClientRect();
    G.items.push({
      el, kind, w: size.width, h: size.height,
      x: 0.08 + Math.random() * 0.84, y: -size.height,
      vy: 120 + Math.min(220, G.t * 6) + Math.random() * 40, // px/s, faster as you go
      spin: (Math.random() - 0.5) * 90, r: (Math.random() - 0.5) * 30
    });
  }

  function tick(now) {
    if (!G.on) return;
    const dt = Math.min(0.05, (now - G.last) / 1000);
    G.last = now;
    G.t += dt;
    const W = field.clientWidth, H = field.clientHeight;

    if (G.keys) G.target = S.clamp(G.target + G.keys * dt * 0.9, 0.06, 0.94);
    G.x += (G.target - G.x) * Math.min(1, dt * 14);
    placePlayer();
    const bw = player.offsetWidth, bh = player.offsetHeight;
    const bx = G.x * W, rimY = H - bh * 0.92;

    G.spawnIn -= dt * 1000;
    if (G.spawnIn <= 0) { spawn(W); G.spawnIn = Math.max(420, 1150 - G.t * 18); }

    for (let i = G.items.length - 1; i >= 0; i--) {
      const it = G.items[i];
      it.y += it.vy * dt;
      it.r += it.spin * dt;
      const cx = it.x * W, bottom = it.y + it.h;
      it.el.style.transform = `translate(${(cx - it.w / 2).toFixed(1)}px, ${it.y.toFixed(1)}px) rotate(${it.r.toFixed(1)}deg)`;
      // into the bowl?
      if (bottom >= rimY && bottom <= rimY + bh * 0.5 && Math.abs(cx - bx) < bw * 0.42) {
        G.items.splice(i, 1);
        caught(it);
        continue;
      }
      // fell off the bottom
      if (it.y > H) {
        G.items.splice(i, 1);
        it.el.remove();
        if (it.kind !== "heart") { setLives(G.lives - 1); S.scene.poke(field, "game-bump"); }
        if (G.lives <= 0) { over(); return; }
      }
    }
    G.raf = requestAnimationFrame(tick);
  }

  function caught(it) {
    if (it.kind === "heart") setLives(Math.min(3, G.lives + 1));
    else { G.score++; setText(scoreEl, C.game.score + ": " + G.score); }
    S.scene.poke(player, "slosh");
    it.el.classList.add("is-caught");
    setTimeout(() => it.el.remove(), 300);
  }

  function over() {
    stop();
    G.items.forEach((it) => it.el.remove());
    G.items = [];
    const best = Math.max(G.score, S.store.get("bestCatch") || 0);
    S.store.set("bestCatch", best);
    setText(bestEl, C.game.best + ": " + best);
    setText(overMsg, `${C.game.over} ${G.score}!`);
    setText(startBtn, C.game.again);
    overlay.hidden = false;
    startBtn.focus({ preventScroll: true });
  }

  /* ---- the page ----------------------------------------------------------- */
  function build(pane) {
    const h = S.el("h2", "room-title kitchen-title", C.title);
    pane.appendChild(h);
    pane.appendChild(S.el("p", "lede", C.note));
    buildGame(pane);
    buildMake(pane);
    buildFavorite(pane);
  }

  S.sections.secret = {
    build,
    open() { startShouts(); },
    close() {
      stopShouts();
      if (G.on) {
        stop();
        G.items.forEach((it) => it.el.remove());
        G.items = [];
        setText(overMsg, C.game.howTo);
        setText(startBtn, C.game.start);
        overlay.hidden = false;
      }
    }
  };
})(window.Soup);

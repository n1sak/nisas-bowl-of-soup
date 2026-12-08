/* ==========================================================================
   INTRO — the little opening film.

   1. "welcome to" is written in, then "Nisa's", then the heart drops onto
      the i, then "bowl of soup".
   2. The plain bowl appears and starts to steam.
   3. "scroll down!" appears under the bowl. A scroll (or a tap) plays the
      scene forward on its own, in about five seconds: the lettering tucks into
      the corner, the bowl slides to the middle of the table and fills into
      Nisa's soup, the table line draws itself and the condiments are set down
      one by one (dropped, spun and rolled in), and the soup goes slurp.
   ========================================================================== */

(function (S) {
  const intro = {};
  S.intro = intro;

  let target = 0, current = 0, auto = false, running = false, last = 0, timers = [];
  let hint = null;
  // A little scroll down sets the whole film going; it takes this long
  // (ms), however hard you scroll, so every drawing gets its moment.
  const FILM_MS = 5000;

  // "scroll down!" in Nisa's letters, under the plain bowl.
  function placeHint() {
    if (!hint) {
      hint = document.createElement("div");
      hint.className = "scroll-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.appendChild(S.hand.spell("scroll down!"));
      S.scene.stage.appendChild(hint);
    }
    const P = S.layout().intro.plain;
    // Inside the bowl (in Nisa's drawing the bowl is centred near x 600;
    // its body runs from about y 1200 to 1750).
    hint.style.setProperty("--hx", (P.x + 620 * P.s).toFixed(1));
    hint.style.setProperty("--hy", (P.y + 1220 * P.s).toFixed(1));
    hint.style.setProperty("--hs", S.layoutKey() === "tall" ? 58 : 40);
  }
  window.addEventListener("resize", () => { if (hint) placeHint(); });
  let touchY = null;

  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function write(elm, delay, dur) {
    later(delay, () => {
      elm.style.setProperty("--dur", dur + "ms");
      elm.classList.add("is-writing");
      later(dur + 50, () => { elm.classList.remove("is-writing"); elm.classList.add("is-written"); });
    });
  }

  function resetDrawing() {
    const sc = S.scene;
    sc.els.rows.forEach((r) => r.classList.remove("is-writing", "is-written"));
    sc.els.heart.classList.remove("is-in");
    if (sc.els.tagline) sc.els.tagline.classList.remove("is-in");
    sc.groups.plain.classList.remove("is-in");
    sc.groups.plain.querySelectorAll(".write").forEach((p) => p.classList.remove("is-writing", "is-written"));
  }
  function drawAllNow() {
    const sc = S.scene;
    sc.els.rows.forEach((r) => { r.classList.remove("is-writing"); r.classList.add("is-written"); });
    sc.els.heart.classList.add("is-in");
    if (sc.els.tagline) sc.els.tagline.classList.add("is-in");
    sc.groups.plain.classList.add("is-in");
    sc.groups.plain.querySelectorAll(".write").forEach((p) => p.classList.add("is-written"));
  }

  intro.play = function () {
    const sc = S.scene;
    clearTimers();
    resetDrawing();
    S.state.mode = "intro";
    document.body.dataset.mode = "intro";
    sc.stage.classList.add("scrubbing");
    sc.filmPlaying = true;
    target = current = 0; auto = false;
    lockObjects(true);
    sc.render(0);

    const [welcomeTo, nisas, bowlOfSoup] = sc.els.rows;
    write(welcomeTo, 350, 1150);
    write(nisas, 1450, 1500);
    later(3000, () => { sc.els.heart.classList.add("is-in"); sc.poke(sc.els.heart, "heart-in"); });
    write(bowlOfSoup, 3350, 1200);
    later(4900, () => { if (sc.els.tagline) sc.els.tagline.classList.add("is-in"); });   // once the bowl is up
    placeHint();
    hint.classList.remove("is-in");
    later(5200, () => { if (S.state.mode === "intro" && current < 0.01) hint.classList.add("is-in"); });
    later(4350, () => {
      sc.groups.plain.classList.add("is-in");
      sc.groups.plain.querySelectorAll(".write").forEach((p) => write(p, 0, 1000));
      sc.startBoil();
    });

    if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
  };

  // Jump straight to the table (reduced motion, deep links, skip link).
  intro.skip = function () {
    const sc = S.scene;
    clearTimers();
    drawAllNow();
    target = current = 1;
    sc.filmPlaying = false;   // skipped, not watched: no slurp
    finish();
    sc.render(1);
  };

  intro.replay = function () {
    const sc = S.scene;
    if (S.reducedMotion.matches) return;
    sc.stage.classList.add("is-fading");
    setTimeout(() => { sc.stage.classList.remove("is-fading"); intro.play(); }, 450);
  };

  function lockObjects(locked) {
    Object.values(S.scene.objects).forEach((o) => { o.tabIndex = locked ? -1 : 0; });
    S.scene.els.replay.tabIndex = locked ? -1 : 0;
    S.scene.els.heart.tabIndex = locked ? -1 : 0;
  }

  function finish() {
    const sc = S.scene;
    const played = sc.filmPlaying && running;
    if (hint) hint.classList.remove("is-in");
    running = false;
    sc.filmPlaying = false;
    S.state.mode = "table";
    document.body.dataset.mode = "table";
    sc.stage.classList.remove("scrubbing");
    lockObjects(false);
    sc.startBoil();
    sc.idle.start();
    sc.idle.touch();
    document.dispatchEvent(new CustomEvent("soup:table"));
    // The soup is served: slurp slurp slurp.
    if (played && !S.reducedMotion.matches) setTimeout(() => { if (S.state.mode === "table" && !S.state.room) sc.slurp(); }, 350);
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(64, now - last);
    last = now;
    if (auto) target = 1;
    if (hint && current > 0.005) hint.classList.remove("is-in");
    const max = dt / FILM_MS;
    current += S.clamp((target - current) * 0.09, -max * 1.6, max);
    if (Math.abs(target - current) < 0.0005) current = target;
    S.scene.render(current);
    if (current >= 1 && target >= 1) { finish(); return; }
    requestAnimationFrame(loop);
  }

  /* ---- input ----------------------------------------------------------- */
  function push(delta) {
    if (S.state.mode !== "intro") return;
    // Scrolling down plays the film the rest of the way by itself;
    // scrolling up pulls it back.
    if (delta > 0) auto = true;
    else { auto = false; target = S.clamp(target + delta, 0, 1); }
  }
  function go() { if (S.state.mode === "intro") auto = true; }

  window.addEventListener("wheel", (e) => {
    if (S.state.mode !== "intro") return;
    // Normalise line/page-based wheels, then take ~2 screens of scrolling.
    const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
    push(S.clamp(dy, -120, 120) / (window.innerHeight * 2.2));
  }, { passive: true });
  window.addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener("touchmove", (e) => {
    if (touchY == null || S.state.mode !== "intro") return;
    const y = e.touches[0].clientY;
    push((touchY - y) / (window.innerHeight * 1.1));
    touchY = y;
  }, { passive: true });
  window.addEventListener("touchend", () => { touchY = null; });
  window.addEventListener("keydown", (e) => {
    if (S.state.mode !== "intro") return;
    if (e.target.closest && e.target.closest("a, button")) return; // let links and buttons work
    if (["ArrowDown", "PageDown", " ", "Enter", "End"].includes(e.key)) { e.preventDefault(); go(); }
  });
  document.addEventListener("click", (e) => {
    if (S.state.mode !== "intro") return;
    if (e.target.closest(".skip")) return;
    go();
  });
})(window.Soup);

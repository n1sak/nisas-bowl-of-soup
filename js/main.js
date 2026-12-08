/* ==========================================================================
   MAIN — waits for the drawings, then sets the table.
   ========================================================================== */

(function (S) {
  function loadDrawings() {
    const masks = Object.values(S.D.pieces).map((p) => p.mask).filter(Boolean);
    const files = Object.values(S.D.files);
    const srcs = [...new Set([...files.filter((f) => !f.later).map((f) => f.src), ...masks])];
    return Promise.all(srcs.map((src) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(resolve);
      img.onerror = resolve; // never get stuck on a blank page
      img.src = src;
    }))).then(() => {
      // Drawings only needed inside a section load quietly afterwards.
      files.filter((f) => f.later).forEach((f) => { new Image().src = f.src; });
    });
  }

  function boot() {
    S.scene.build();
    S.rooms.init();
    // Every word inside the sections (and the skip link) in Nisa's letters.
    S.hand.watch(document.getElementById("room"));
    S.hand.writeIn(document.querySelector(".skip"));

    const skip = document.querySelector(".skip");
    skip.addEventListener("click", (e) => {
      e.preventDefault();
      if (S.state.mode === "intro") S.intro.skip();
      const first = S.scene.objects.spoon;
      setTimeout(() => first.focus(), 50);
    });

    const rerender = () => {
      if (S.state.mode === "loading") return;
      S.scene.render(S.state.mode === "intro" ? S.scene.p || 0 : 1);
      S.rooms.refeature();
    };
    window.addEventListener("resize", rerender);
    S.tallQuery.addEventListener("change", rerender);

    loadDrawings().then(() => {
      document.body.classList.remove("is-loading");
      const hash = location.hash.replace("#", "");
      if (S.reducedMotion.matches || (hash && S.sections[hash])) {
        S.intro.skip();
        if (hash && S.sections[hash]) {
          history.replaceState(null, "", location.pathname + location.search);
          // (a page of its own opens at once, so the table never shows first)
          if (S.rooms.isOwnPage(hash)) S.rooms.open(hash);
          else setTimeout(() => S.rooms.open(hash), 250);
        }
      } else {
        S.intro.play();
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(window.Soup);

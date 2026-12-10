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

  // A little L and M in her letters in the bottom-right corner, there the
  // whole time: her linkedin and her email. M copies her email and says
  // "email copied!" just above the letters.
  function cornerLinks() {
    if (!S.C.corner) return;
    const nav = S.el("nav", "corner-links");
    nav.setAttribute("aria-label", "linkedin and email");
    const note = S.el("span", "corner-note");
    note.setAttribute("role", "status");
    let noteT;
    const say = (text) => {
      note.replaceChildren(S.hand.spell(text));
      note.classList.add("is-shown");
      clearTimeout(noteT);
      noteT = setTimeout(() => note.classList.remove("is-shown"), 1800);
    };
    S.C.corner.forEach((c) => {
      const a = S.el("a", "corner-link", c.letter);
      a.href = c.href;
      a.title = c.label;
      a.setAttribute("aria-label", c.label);
      if (/^https?:/.test(c.href)) { a.target = "_blank"; a.rel = "noopener"; }
      a.addEventListener("click", (ev) => {
        // a click here shouldn't also start the opening film
        ev.stopPropagation();
        if (!c.copy) return;
        ev.preventDefault();
        S.visits.event("copied-email", "copied email");
        copyText(c.copy).then(() => say(c.copied), () => { location.href = c.href; });
      });
      nav.appendChild(a);
    });
    S.hand.writeIn(nav);
    nav.appendChild(note);
    document.body.appendChild(nav);
  }
  S.copyText = copyText;
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    // (older browsers)
    return new Promise((resolve, reject) => {
      const t = Object.assign(document.createElement("textarea"), { value: text });
      t.setAttribute("readonly", "");
      t.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(t);
      t.select();
      const ok = document.execCommand && document.execCommand("copy");
      t.remove();
      ok ? resolve() : reject();
    });
  }

  function boot() {
    S.visits.load();
    S.scene.build();
    S.rooms.init();
    // Every word inside the sections (and the skip link) in Nisa's letters.
    S.hand.watch(document.getElementById("room"));
    S.hand.writeIn(document.querySelector(".skip"));
    cornerLinks();
    S.visits.counter();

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

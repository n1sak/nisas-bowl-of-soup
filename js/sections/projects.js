/* ==========================================================================
   THE CHILIES — things Nisa has built.
   A plain list of project names. Hover one (or tap it, or tab to it) and
   its details open underneath. Only one is open at a time: it stays open
   while the mouse is on it or its details, the next name you reach takes
   its place, and everything folds away when you leave the list.
   Add projects in js/content.js (projects.items).
   ========================================================================== */

(function (S) {
  const C = S.C.projects;
  let list, hint, items = [];

  function build(pane) {
    pane.appendChild(S.handwriting(S.el("h2", "room-title"), "titleProjects", "port-pho-lio (projects)"));
    pane.appendChild(S.el("p", "lede", C.note));

    list = S.el("div", "projects");
    C.items.forEach((p, i) => {
      const item = S.el("div", "project");
      const head = S.el("div", "project-head");
      const name = S.el("button", "project-name", p.title);
      name.type = "button";
      name.setAttribute("aria-expanded", "false");
      name.setAttribute("aria-controls", "project-" + i);
      head.appendChild(name);

      // A small note beside the first name, until someone opens one.
      if (i === 0) {
        hint = S.el("span", "project-hint", S.isTouch() ? C.hintTouch : C.hint);
        hint.setAttribute("aria-hidden", "true");
        head.appendChild(hint);
      }
      item.appendChild(head);

      const details = S.el("div", "project-details");
      details.id = "project-" + i;
      details.hidden = true;
      details.appendChild(S.el("p", "project-what", p.what));
      if (p.link) {
        const a = S.el("a", "ink-link", p.linkLabel || "see it");
        a.href = p.link; a.target = "_blank"; a.rel = "noopener";
        details.appendChild(a);
      }
      item.appendChild(details);

      item.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") open(i); });
      name.addEventListener("focus", () => { if (name.matches(":focus-visible")) open(i); });
      name.addEventListener("click", () => toggle(i));
      items.push({ name, details });
      list.appendChild(item);
    });

    // Leaving the list (with the mouse or the keyboard) folds everything away.
    list.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") closeAll(); });
    list.addEventListener("focusout", (e) => { if (!list.contains(e.relatedTarget)) closeAll(); });
    pane.appendChild(list);

    // "i dare you to eat this chili (for a surprise)", with a little chili
    // beside it (drawn in the style of Nisa's pictures, at her request; see
    // kitchen-art.js). Only the word "chili" gets her wavy underline.
    // The chili hops, and the secret kitchen opens.
    const wrap = S.el("div", "chili-surprise");
    const btn = S.el("button", "ink-btn surprise-btn");
    btn.type = "button";
    const [before, word, after] = C.surprisePrompt;
    btn.append(document.createTextNode(before), S.el("span", "squig", word), document.createTextNode(after));
    const chili = S.el("button", "little-chili");
    chili.type = "button";
    const pic = S.el("img");
    pic.src = S.kitchenArt("chili"); pic.alt = "";
    chili.appendChild(pic);
    chili.setAttribute("aria-hidden", "true");
    chili.tabIndex = -1;
    wrap.append(btn, chili);
    [btn, chili].forEach((b) => b.addEventListener("click", () => surprise(chili)));
    pane.appendChild(wrap);
  }

  let leaving = null;
  function surprise(chili) {
    if (leaving) return;
    S.scene.poke(chili.firstChild, "chili-hop");
    S.scene.poke(S.scene.objects.chilies, "tumble");
    leaving = setTimeout(() => {
      leaving = null;
      if (S.state.room === "projects") S.rooms.open("secret");
    }, S.reducedMotion.matches ? 300 : 1300);
  }

  function open(i) {
    const it = items[i];
    if (!it.details.hidden) return;
    // Only one open at a time.
    items.forEach((_, k) => { if (k !== i) close(k); });
    it.details.hidden = false;
    it.name.setAttribute("aria-expanded", "true");
    it.name.classList.add("is-on");
    if (hint) { hint.classList.add("is-gone"); }
  }
  function close(i) {
    const it = items[i];
    it.details.hidden = true;
    it.name.setAttribute("aria-expanded", "false");
    it.name.classList.remove("is-on");
  }
  function toggle(i) { if (items[i].details.hidden) open(i); else if (S.isTouch()) close(i); }
  function closeAll() { items.forEach((_, i) => close(i)); }

  S.sections.projects = {
    build,
    open() { S.scene.poke(S.scene.objects.chilies, "tumble"); },
    close() { if (items.length) closeAll(); clearTimeout(leaving); leaving = null; },
    onObject() { S.scene.poke(S.scene.objects.chilies, "tumble"); }
  };
})(window.Soup);

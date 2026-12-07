/* ==========================================================================
   THE SOY SAUCE — Nisa's thoughts, writing and reflections.
   Works like the projects list: a plain list of titles. Hover one (or tap
   it, or tab to it) and its date, a line about it, and "click to read"
   open underneath. Only one is open at a time, and everything folds away
   when you leave the list.
   Add entries in js/content.js (thoughts.entries).
   ========================================================================== */

(function (S) {
  const C = S.C.thoughts;
  let list, hint, items = [];

  function build(pane) {
    pane.appendChild(S.handwriting(S.el("h2", "room-title"), "titleThoughts", "food pho thought"));
    pane.appendChild(S.el("p", "lede", C.note));

    list = S.el("ol", "thoughts");
    C.entries.forEach((t, i) => {
      const li = S.el("li", "project thought");
      const head = S.el("div", "project-head");
      const name = S.el("button", "project-name thought-name", t.title);
      name.type = "button";
      name.setAttribute("aria-expanded", "false");
      name.setAttribute("aria-controls", "thought-" + i);
      head.appendChild(name);
      if (i === 0 && C.hint) {
        hint = S.el("span", "project-hint", S.isTouch() ? C.hintTouch : C.hint);
        hint.setAttribute("aria-hidden", "true");
        head.appendChild(hint);
      }
      li.appendChild(head);

      const details = S.el("div", "project-details thought-details");
      details.id = "thought-" + i;
      details.hidden = true;
      if (t.date) details.appendChild(S.el("span", "thought-date", t.date));
      if (t.excerpt) details.appendChild(S.el("span", "thought-excerpt", t.excerpt));
      if (t.link) {
        const a = S.el("a", "thought-away", "click to read");
        a.href = t.link; a.target = "_blank"; a.rel = "noopener";
        details.appendChild(a);
      } else if (t.body) {
        // the whole piece, here on the page
        const body = S.el("div", "thought-body");
        body.hidden = true;
        t.body.forEach((p) => body.appendChild(S.el("p", null, p)));
        const more = S.el("button", "thought-more ink-btn", "click to read");
        more.type = "button";
        more.addEventListener("click", () => {
          body.hidden = !body.hidden;
          more.textContent = body.hidden ? "click to read" : "fold it away";
          if (!body.hidden) S.scene.poke(S.scene.objects.soy, "drip");
        });
        details.append(more, body);
      }
      li.appendChild(details);

      li.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") open(i); });
      name.addEventListener("focus", () => { if (name.matches(":focus-visible")) open(i); });
      name.addEventListener("click", () => toggle(i));
      items.push({ name, details });
      list.appendChild(li);
    });

    list.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") closeAll(); });
    list.addEventListener("focusout", (e) => { if (!list.contains(e.relatedTarget)) closeAll(); });
    pane.appendChild(list);
  }

  function open(i) {
    const it = items[i];
    if (!it.details.hidden) return;
    items.forEach((_, k) => { if (k !== i) close(k); });
    it.details.hidden = false;
    it.name.setAttribute("aria-expanded", "true");
    it.name.classList.add("is-on");
    if (hint) hint.classList.add("is-gone");
  }
  function close(i) {
    const it = items[i];
    it.details.hidden = true;
    it.name.setAttribute("aria-expanded", "false");
    it.name.classList.remove("is-on");
  }
  function toggle(i) { if (items[i].details.hidden) open(i); else if (S.isTouch()) close(i); }
  function closeAll() { items.forEach((_, i) => close(i)); }

  S.sections.thoughts = {
    build,
    open() { S.scene.poke(S.scene.objects.soy, "pour"); },
    close() { if (items.length) closeAll(); },
    onObject() { S.scene.poke(S.scene.objects.soy, "pour"); }
  };
})(window.Soup);

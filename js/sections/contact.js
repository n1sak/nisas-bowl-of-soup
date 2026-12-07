/* ==========================================================================
   THE LIMES — how to reach Nisa.
   Hold (or click) the lime to squeeze it, and the links drip out one by one.
   Add links in js/content.js (contact.links).
   ========================================================================== */

(function (S) {
  const C = S.C.contact;
  let list, btn, squeezed = false, holdTimer = null, autoTimer = null;

  function build(pane) {
    pane.appendChild(S.handwriting(S.el("h2", "room-title"), "titleContact", "contact in-pho"));
    pane.appendChild(S.el("p", "lede", C.note));

    btn = S.el("button", "ink-btn squeeze-btn", C.squeezePrompt);
    btn.type = "button";
    btn.addEventListener("click", squeeze);
    pane.appendChild(btn);

    list = S.el("ul", "drops");
    list.setAttribute("aria-live", "polite");
    pane.appendChild(list);

    const limes = S.scene.objects.limes;
    limes.addEventListener("pointerdown", () => {
      if (S.state.room !== "contact" || squeezed) return;
      limes.classList.add("is-squeezing");
      holdTimer = setTimeout(squeeze, 650);
    });
    const release = () => { clearTimeout(holdTimer); limes.classList.remove("is-squeezing"); };
    limes.addEventListener("pointerup", release);
    limes.addEventListener("pointerleave", release);
  }

  function squeeze() {
    clearTimeout(autoTimer);
    const limes = S.scene.objects.limes;
    limes.classList.remove("is-squeezing");
    S.scene.poke(limes, "squeeze");
    if (squeezed) return;
    squeezed = true;
    const hadFocus = document.activeElement === btn;
    btn.hidden = true;
    if (hadFocus) setTimeout(() => { const first = list.querySelector("a, span"); if (first) { first.tabIndex = first.tabIndex < 0 ? -1 : first.tabIndex; first.focus(); } }, 300);
    C.links.forEach((l, i) => {
      const li = S.el("li", "drop");
      li.style.setProperty("--delay", (i * 180) + "ms");
      // the name (underlined), then ": " and the address itself, all one link
      let a;
      if (l.href) {
        a = S.el("a", "contact-link");
        a.href = l.href;
        if (!/^mailto:/.test(l.href)) { a.target = "_blank"; a.rel = "noopener"; }
      } else {
        a = S.el("span", "contact-link");
      }
      a.appendChild(S.el("span", "ink-link", l.label));
      if (l.shown) a.appendChild(S.el("span", "link-shown", ": " + l.shown));
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  S.sections.contact = {
    build,
    // If nobody squeezes, the lime gives in on its own after a moment.
    open() { if (!squeezed) autoTimer = setTimeout(squeeze, 5000); },
    close() { clearTimeout(autoTimer); },
    onObject() { if (squeezed) S.scene.poke(S.scene.objects.limes, "squeeze"); }
  };
})(window.Soup);

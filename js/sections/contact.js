/* ==========================================================================
   THE LIMES — how to reach Nisa.
   The links are there straight away. Underneath, "squeeze me": hold (or
   click) the lime and a little note drips out.
   Add links in js/content.js (contact.links).
   ========================================================================== */

(function (S) {
  const C = S.C.contact;
  let btn, note, squeezed = false, holdTimer = null, autoTimer = null;

  function build(pane) {
    pane.appendChild(S.handwriting(S.el("h2", "room-title"), "titleContact", "contact in-pho"));
    pane.appendChild(S.el("p", "lede", C.note));

    const list = S.el("ul", "drops");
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
    pane.appendChild(list);

    btn = S.el("button", "ink-btn squeeze-btn", C.squeezePrompt);
    btn.type = "button";
    btn.addEventListener("click", squeeze);
    pane.appendChild(btn);

    note = S.el("div", "squeeze-note");
    note.setAttribute("aria-live", "polite");
    pane.appendChild(note);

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
    btn.hidden = true;
    const drop = S.el("p", "drop", C.squeezeNote);
    drop.style.setProperty("--delay", "0ms");
    if (C.phone && C.phone.number) drop.appendChild(phoneButton(C.phone));
    note.appendChild(drop);
  }

  // The little drawn phone after the note: copies her number and says so.
  function phoneButton(p) {
    const b = S.el("button", "phone-btn");
    b.type = "button";
    b.title = p.label;
    b.setAttribute("aria-label", p.label);
    const img = S.el("img");
    img.src = "assets/drawings/phone.png";
    img.alt = "";
    const tip = S.el("span", "phone-note");
    tip.setAttribute("role", "status");
    b.append(img, tip);
    let t;
    b.addEventListener("click", () => {
      const number = digits(p.number);
      S.visits.event("copied-number", "copied number");
      S.copyText(number).then(() => {
        tip.replaceChildren(S.hand.spell(p.copied));
        tip.classList.add("is-shown");
        clearTimeout(t);
        t = setTimeout(() => tip.classList.remove("is-shown"), 1800);
      }, () => { location.href = "tel:" + number; });
    });
    return b;
  }

  // "four zero eight ..." -> "408..." (the number is kept in words in content.js)
  const WORD_DIGITS = { zero: 0, oh: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
  function digits(words) {
    return words.toLowerCase().split(/[^a-z0-9]+/).map((w) => (w in WORD_DIGITS ? WORD_DIGITS[w] : w)).join("");
  }

  S.sections.contact = {
    build,
    // If nobody squeezes, the lime gives in on its own after a moment.
    open() { if (!squeezed) autoTimer = setTimeout(squeeze, 5000); },
    close() { clearTimeout(autoTimer); },
    onObject() { if (squeezed) S.scene.poke(S.scene.objects.limes, "squeeze"); }
  };
})(window.Soup);

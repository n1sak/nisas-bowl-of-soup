/* ==========================================================================
   HANDWRITING — every word on the site, spelled out in Nisa's own letters.

   Each character is a window onto her alphabet sheet (cut once into
   assets/drawings/handwriting.png). Text is never retyped: any text that
   appears inside a watched area is swapped for her letters, and the real
   words stay underneath for screen readers, search and copy.
   A character she hasn't drawn falls back to the typed font.
   ========================================================================== */

(function (S) {
  const H = window.SOUP_HANDWRITING;
  // The strip's width comes from the data file, so a re-cut sheet just works.
  document.documentElement.style.setProperty("--strip-w", H.w);

  // Characters she didn't draw, written with ones she did.
  const SAME = {
    "’": "'", "‘": "'", "“": '"', "”": '"', "`": "'",
    "—": "-", "–": "-", "·": "•", "×": "x", " ": " "
  };
  const SKIP = ".hw, .sr-only, .has-hand, script, style, noscript";

  function glyph(ch) {
    const g = H.glyphs[ch];
    if (!g) return null;
    const s = document.createElement("span");
    // her apostrophe and dash came out darker than her other letters, so
    // they're marked to be shown a little lighter (see .g-light in the css)
    s.className = ch === "'" || ch === "-" ? "g g-light" : "g";
    s.style.setProperty("--o", g[0]);
    s.style.setProperty("--w", g[1]);
    return s;
  }

  // Turn one piece of text into Nisa's letters (with the words kept for readers).
  function spell(text) {
    const wrap = document.createElement("span");
    wrap.className = "hw";
    const words = document.createElement("span");
    words.className = "sr-only";
    words.textContent = text;
    const ink = document.createElement("span");
    ink.className = "hw-ink";
    ink.setAttribute("aria-hidden", "true");

    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { ink.appendChild(document.createTextNode(" ")); return; }
      const word = document.createElement("span");
      word.className = "hw-word";
      for (const raw of part.replace("…", "...")) {
        const ch = SAME[raw] || raw;
        word.appendChild(glyph(ch) || Object.assign(document.createElement("span"), { className: "hw-typed", textContent: raw }));
      }
      ink.appendChild(word);
    });
    wrap.append(words, ink);
    return wrap;
  }

  function writeIn(root) {
    if (root.nodeType === 3) { swap(root); return; }
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (!n.nodeValue.trim() || n.parentElement.closest(SKIP)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(swap);
  }
  function swap(n) {
    if (!n.parentNode || !n.nodeValue.trim() || n.parentElement.closest(SKIP)) return;
    const v = n.nodeValue, out = document.createDocumentFragment();
    if (/^\s/.test(v)) out.append(" ");   // keep the gaps between pieces of text
    out.append(spell(v.trim()));
    if (/\s$/.test(v)) out.append(" ");
    n.parentNode.replaceChild(out, n);
  }

  // Keep an area in Nisa's handwriting, including text that changes later
  // (new facts, page numbers, "stir again"...).
  function watch(root) {
    writeIn(root);
    new MutationObserver((list) => {
      list.forEach((m) => {
        if (m.type === "characterData") swap(m.target);
        else m.addedNodes.forEach(writeIn);
      });
    }).observe(root, { childList: true, characterData: true, subtree: true });
  }

  S.hand = { spell, writeIn, watch };
})(window.Soup);

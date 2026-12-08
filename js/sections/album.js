/* ==========================================================================
   THE SRIRACHA — Nisa's photo album.
   A scrapbook, not a gallery: photos sit a little crooked, captions are
   handwritten, and the pages turn. Photos are shown exactly as provided.
   Add photos in js/content.js (album.groups). Click a photo to see it big.
   ========================================================================== */

(function (S) {
  const C = S.C.album;

  const TITLE_H = 58;        // room for the group's title at the top of its first page
  // caption size, in css px (matches .snap-cap; a little smaller on a phone)
  const capFont = () => (single() ? 15 : 18);
  // On a phone each page holds about this many photos (a big one counts as
  // 3), so a group runs over a few pages and its photos stay a good size.
  const PHONE_LOAD = 5;
  // how far a caption's label sits up over its photo's bottom edge (less on
  // a phone, where the photos are small); set on the book as --cap-over
  const capOver = () => (single() ? 7 : 14);
  const CAP_PAD = 8;         // the label's padding, top and bottom together (matches .snap-cap)

  let pages = [], book, leftSlot, rightSlot, counter, prevBtn, nextBtn, prevArrow, nextArrow, spread = 0, busy = false;
  let pageW = 450, pageHpx = 440;   // one page, in css px
  let flat = [];                    // every photo in album order (for the big view)

  function single() { return S.layoutKey() === "tall"; }

  const aspectOf = (ph) => (ph.w && ph.h ? ph.w / ph.h : 4 / 3);

  // A page sets its photos out in neat rows, each with the same amount of
  // space (so tall and wide ones look about as big as each other), whole and
  // not touching, a little tilted as if stuck in by hand. The number of rows
  // that makes the photos biggest wins. A photo marked big: true gets a wide
  // row of its own.
  function layoutPage(photos, top, seed) {
    const n = photos.length;
    if (!n) return [];
    const M = Math.max(10, pageW * 0.045);
    const Wa = pageW - 2 * M, Ha = pageHpx - 2 * M - top;
    const rnd = S.seeded(seed);
    // How many lines a caption takes in a column this wide (her letters are
    // a little over half as wide as they are tall), and the room that needs
    // under the photo: its label sits partly up over the photo's bottom edge.
    const capRoom = (ph, cw) => {
      if (!ph.caption) return 0;
      const f = capFont();
      const lines = Math.ceil((ph.caption.length * f * 0.6) / (cw * 0.95 - 16));
      return Math.max(0, lines * f * 1.12 + CAP_PAD - capOver()) + 8;
    };
    const slotOf = (cx, cy, w, h, cw) => ({
      x: ((cx - w / 2) / pageW) * 100, y: ((cy - h / 2) / pageHpx) * 100,
      w: (w / pageW) * 100, h: (h / pageHpx) * 100, z: 1,
      cw: ((cw * 0.95) / pageW) * 100     // how wide its caption may be (a little less than its column, so two tilted labels side by side never touch)
    });

    // Some photos in even rows, inside a band of the page.
    function block(list, y0, H) {
      const m = list.length, a = list.map(aspectOf);
      if (!m) return [];
      const rowsOf = (r) => {
        const counts = [];
        for (let k = 0, left = m; k < r; k++) { const c = Math.round(left / (r - k)); counts.push(c); left -= c; }
        return counts;
      };
      let best = null;
      for (let r = 1; r <= m; r++) {
        const per = Math.ceil(m / r);
        if (per * (r - 1) >= m) continue;             // (that many rows would leave one empty)
        const counts = rowsOf(r), cw = Wa / per;
        // each row keeps room under it for its longest caption
        const caps = [];
        let i0 = 0;
        counts.forEach((c) => { caps.push(Math.max(0, ...list.slice(i0, i0 + c).map((ph) => capRoom(ph, cw)))); i0 += c; });
        const ch = (H - caps.reduce((t, v) => t + v, 0)) / r;
        if (ch < 30) continue;
        const roomW = cw * 0.95, roomH = ch * 0.95;
        const target = roomW * roomH * 0.95;          // each photo's area
        const sizes = a.map((ai) => {
          const w = Math.sqrt(target * ai), h = w / ai;
          const k = Math.min(1.35, roomW / w, roomH / h);
          return { w: w * k, h: h * k };
        });
        const areas = sizes.map((z) => z.w * z.h);
        const even = Math.min(...areas) / Math.max(...areas);
        // (a photo left on its own in a row, under fuller rows, looks stranded)
        const lonely = per > 1 ? counts.filter((c) => c === 1).length : 0;
        const score = areas.reduce((t, v) => t + Math.log(v), 0) + m * Math.log(even) * 0.5 - lonely * 1.5;
        if (!best || score > best.score) best = { score, counts, caps, cw, ch, sizes };
      }
      if (!best) return list.map(() => ({ x: 0, y: 0, w: 10, h: 10, cw: 20, z: 1 }));
      const { counts, caps, cw, ch, sizes } = best;
      const out = [];
      let i = 0, rowTop = y0;
      const per = Math.max(...counts);
      counts.forEach((c, k) => {
        // A row with fewer photos than the others spreads them across the
        // whole width and lets them grow a little into the room that leaves
        // (as far as the row's height allows).
        const rcw = c < per ? Wa / c : cw;
        const x0 = M + (Wa - c * rcw) / 2;
        // A photo marked size: 1.2 (say) gets a wider column, made from room
        // its neighbours aren't using (a tall photo beside it is narrower than
        // its column); the neighbours keep their size.
        const row = list.slice(i, i + c);
        let cols = row.map(() => rcw);
        if (row.some((ph) => ph.size > 1)) {
          cols = row.map((ph, j) => ph.size > 1 ? rcw * ph.size : Math.min(rcw, sizes[i + j].w / 0.95 + 4));
          const spare = c * rcw - cols.reduce((t, v) => t + v, 0);
          if (spare >= 0) cols = cols.map((v) => v + spare / c);
          else {
            let over = -spare;
            cols = cols.map((v, j) => {
              if (!(row[j].size > 1) || over <= 0) return v;
              const cut = Math.min(over, v - rcw); over -= cut; return v - cut;
            });
          }
        }
        let cx = x0;
        for (let j = 0; j < c; j++, i++) {
          let { w, h } = sizes[i];
          const col = cols[j], ph = list[i];
          const most = ph.size > 1 ? ph.size : 1.3;
          if (col > cw || ph.size > 1) {
            const g = Math.max(1, Math.min(most, (col * 0.95) / w, (ch * 0.95) / h));
            w *= g; h *= g;
          }
          out.push(slotOf(
            cx + col / 2 + (rnd() - 0.5) * col * 0.03,
            rowTop + ch / 2 + (rnd() - 0.5) * ch * 0.03, w, h, col));
          cx += col;
        }
        rowTop += ch + caps[k];
      });
      return out;
    }

    const b = photos.findIndex((ph) => ph.big);
    if (b < 0) return block(photos, M + top, Ha);
    // The big one: about three quarters of the page's width, up to a little
    // over a third of its height.
    const ab = aspectOf(photos[b]);
    const capB = capRoom(photos[b], Wa);
    let wb = Wa * 0.76, hb = wb / ab;
    if (hb > Ha * 0.4 - capB) { hb = Math.max(40, Ha * 0.4 - capB); wb = hb * ab; }
    const bandB = hb + capB + 12;
    const before = photos.slice(0, b), after = photos.slice(b + 1);
    const rest = Ha - bandB;
    const hBefore = rest * (before.length / Math.max(1, before.length + after.length));
    const hAfter = rest - hBefore;
    let y = M + top;
    const out = block(before, y, hBefore);
    y += hBefore;
    out.push(slotOf(M + Wa / 2 + (rnd() - 0.5) * Wa * 0.02, y + 6 + hb / 2, wb, hb, Wa));
    y += bandB;
    return out.concat(block(after, y, hAfter));
  }

  // Each group is a spread: its first half (under the title) on the left
  // page, the rest on the right. On a phone (one page at a time) a group
  // runs over as many pages as it needs for about PHONE_LOAD photos each.
  function makePages() {
    const out = [];
    let first = 0;
    flat = [];
    (C.groups || []).forEach((g, gi) => {
      // split so the pages carry about the same load; a big photo takes the room of ~3
      const wt = g.photos.map(ph => ph.big ? 3 : 1), total = wt.reduce((a, b) => a + b, 0);
      const n = g.photos.length;
      const parts = single() ? Math.max(1, Math.min(n, Math.ceil(total / PHONE_LOAD))) : 2;
      // cut where the running load is closest to each even share
      const cuts = [0];
      for (let p = 1; p < parts; p++) {
        const want = (total * p) / parts;
        let k = cuts[p - 1] + 1, best = Infinity, left = 0;
        for (let i = 0; i <= n; i++) {
          const d = Math.abs(left - want);
          if (i > cuts[p - 1] && i <= n - (parts - p) && d < best) { best = d; k = i; }
          left += wt[i] || 0;
        }
        cuts.push(k);
      }
      cuts.push(n);
      const halves = cuts.slice(0, -1).map((c, i) => g.photos.slice(c, cuts[i + 1]));
      halves.forEach((photos, hi) => {
        out.push({
          title: hi === 0 ? g.title : null,
          photos, first, seed: 11 + gi * 2 + hi,
          slots: layoutPage(photos, hi === 0 && g.title ? TITLE_H : 0, 11 + gi * 2 + hi)
        });
        first += photos.length;
        flat.push(...photos);
      });
    });
    return out;
  }

  function renderPage(page) {
    const div = document.createElement("div");
    div.className = "album-page";
    if (!page) return div;
    const rnd = S.seeded(page.seed);
    if (page.title) div.appendChild(S.el("h3", "album-page-title", page.title));
    page.photos.forEach((ph, i) => {
      const slot = page.slots[i];
      const fig = document.createElement("figure");
      fig.className = "snap";
      fig.dataset.at = page.first + i;
      // a little crooked, like they were stuck in by hand
      fig.style.setProperty("--sx", slot.x.toFixed(2) + "%");
      fig.style.setProperty("--sy", slot.y.toFixed(2) + "%");
      fig.style.setProperty("--sw", slot.w.toFixed(2) + "%");
      fig.style.setProperty("--sr", (rnd() * 3 - 1.5).toFixed(2) + "deg");
      fig.style.zIndex = slot.z;
      fig.style.setProperty("--ar", aspectOf(ph).toFixed(4));
      fig.appendChild(media(ph, false));
      if (ph.caption) {
        // written on the page just under the photo (screen readers get it
        // from the photo's label)
        const cap = S.el("div", "snap-cap", ph.caption);
        cap.setAttribute("aria-hidden", "true");
        cap.style.left = (slot.x + slot.w / 2).toFixed(2) + "%";
        cap.style.top = (slot.y + slot.h).toFixed(2) + "%";
        cap.style.maxWidth = slot.cw.toFixed(2) + "%";
        cap.style.setProperty("--cr", (rnd() * 3 - 1.5).toFixed(2) + "deg");
        div.appendChild(cap);
      }
      if (C.numbered) {
        // (on a layer above all the photos, so overlaps never hide one)
        const num = S.el("span", "snap-num", String(page.first + i + 1));
        num.style.left = slot.x.toFixed(2) + "%";
        num.style.top = slot.y.toFixed(2) + "%";
        div.appendChild(num);
      }
      fig.setAttribute("role", "button");
      fig.tabIndex = 0;
      fig.setAttribute("aria-label", "see it big" + (ph.caption ? ": " + ph.caption : ""));
      div.appendChild(fig);
    });
    return div;
  }

  // A photo or video. On the page, videos play silently on a loop (or sit
  // still if motion is turned down); in the big view they have controls.
  function media(ph, big) {
    if (ph.video) {
      const v = document.createElement("video");
      v.loop = true; v.playsInline = true; v.setAttribute("playsinline", "");
      if (big) {
        v.controls = true; v.autoplay = true; v.preload = "auto"; v.src = ph.src;
      } else {
        v.muted = true; v.setAttribute("muted", "");
        v.preload = "metadata";
        if (!S.reducedMotion.matches) v.autoplay = true;
        v.src = ph.src + (S.reducedMotion.matches ? "#t=0.5" : "");
      }
      if (ph.alt) v.setAttribute("aria-label", ph.alt); else if (!big) v.setAttribute("aria-hidden", "true");
      return v;
    }
    const img = document.createElement("img");
    img.src = ph.src;
    img.alt = ph.alt || "";
    if (!big) img.loading = "lazy";
    img.decoding = "async";
    return img;
  }

  /* ---- the big view: click a photo to see it large ----------------------- */
  let lb, lbMedia, lbCap, lbAt = -1, lbFrom = null;
  function buildLightbox() {
    lb = S.el("div", "lightbox");
    lb.hidden = true;
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "photo");
    const fig = S.el("figure", "lb-fig");
    lbMedia = S.el("div", "lb-media");
    lbCap = S.el("figcaption", "lb-cap");
    fig.append(lbMedia, lbCap);
    const close = S.el("button", "ink-btn lb-close", "close"); close.type = "button";
    const prev = S.el("button", "ink-btn lb-prev", "back"); prev.type = "button";
    const next = S.el("button", "ink-btn lb-next", "next"); next.type = "button";
    close.addEventListener("click", closeBig);
    prev.addEventListener("click", (e) => { e.stopPropagation(); step(-1); });
    next.addEventListener("click", (e) => { e.stopPropagation(); step(1); });
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target === fig || e.target === lbMedia) closeBig(); });
    lb.append(fig, prev, next, close);
    document.getElementById("room").appendChild(lb);
    // Esc and the arrow keys belong to the big view while it's open.
    window.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") closeBig();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else return;
      e.preventDefault(); e.stopImmediatePropagation();
    }, true);
  }
  function showBig(at) {
    const ph = flat[at];
    if (!ph) return;
    lbAt = at;
    lbMedia.innerHTML = "";
    lbMedia.appendChild(media(ph, true));
    lbMedia.style.setProperty("--ar", aspectOf(ph).toFixed(4));
    lbCap.textContent = ph.caption || "";
    lbCap.hidden = !ph.caption;
  }
  function openBig(at, from) {
    lbFrom = from || null;
    showBig(at);
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add("is-open"));
    lb.querySelector(".lb-close").focus({ preventScroll: true });
  }
  function closeBig() {
    if (!lb || lb.hidden) return;
    lb.classList.remove("is-open");
    lb.hidden = true;
    lbMedia.innerHTML = "";          // (stops a video)
    if (lbFrom && lbFrom.isConnected) lbFrom.focus({ preventScroll: true });
  }
  function step(d) { showBig((lbAt + d + flat.length) % flat.length); }

  const perSpread = () => (single() ? 1 : 2);
  const spreadCount = () => Math.max(1, Math.ceil(pages.length / perSpread()));
  const pageAt = (i) => pages[i] || null;

  function fill(slot, page) { slot.innerHTML = ""; slot.appendChild(renderPage(page)); fitCaps(slot); }

  // A word too long for its label (e.g. "transportation" on a phone) would
  // spill out of it: write that label a little smaller until it fits. Done
  // in the next frame, once her letters are in.
  function fitCaps(root) {
    requestAnimationFrame(() => root.querySelectorAll(".snap-cap").forEach((c) => {
      let f = capFont();
      c.style.fontSize = "";
      while (c.scrollWidth > c.clientWidth + 1 && f > 11) { f -= 0.5; c.style.fontSize = f + "px"; }
    }));
  }

  // The book is a book: two pages, each 3 wide by 4 tall, side by side
  // (one at a time on a phone). It's made as big as the screen allows; its
  // top shows under the table, and a little scroll brings all of it in.
  const PAGE_SHAPE = 4 / 3;
  function fit() {
    const scroller = book.closest(".room-scroll");
    if (!scroller || book.offsetParent === null) return;
    const col = book.parentElement.clientWidth;
    const top = book.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    const navH = book.nextElementSibling ? book.nextElementSibling.offsetHeight : 40;
    const vh = window.innerHeight;
    const under = vh - top - navH - vh * 0.04 - 10;            // the space under the title
    const most = vh - navH - vh * 0.06;                          // a whole screen, less the buttons
    const ah = Math.max(under, Math.min(most, vh * 0.8));
    let w, h;
    if (single()) {
      w = col; h = Math.min(w * 1.55, Math.max(w * 1.15, most));   // (a phone page is a little taller, for the captions)
    } else {
      const cw = Math.max(col, Math.min(window.innerWidth * 0.92, 1500));
      h = Math.min(ah, cw / (2 / PAGE_SHAPE)); w = h * (2 / PAGE_SHAPE);
    }
    w = Math.floor(w); h = Math.floor(h);
    book.style.width = w + "px";
    book.style.height = h + "px";
    book.style.marginLeft = Math.round((col - w) / 2) + "px";
    // the arrows sit in the space either side of the book (less on a phone)
    const pad = (window.innerWidth - w) / 2;
    book.style.setProperty("--side", Math.round(Math.max(18, Math.min(64, pad - 6))) + "px");
    book.style.setProperty("--cap-over", capOver() + "px");
    const pw = single() ? w : w / 2;
    if (Math.abs(pw - pageW) > 2 || Math.abs(h - pageHpx) > 2 || !pages.length) {
      pageW = pw; pageHpx = h; pages = makePages();
    }
  }

  function show() {
    book.classList.toggle("is-single", single());
    fit();
    const n = perSpread();
    if (single()) {
      fill(rightSlot, pageAt(spread));
      leftSlot.innerHTML = "";
    } else {
      fill(leftSlot, pageAt(spread * n));
      fill(rightSlot, pageAt(spread * n + 1));
    }
    updateControls();
  }

  function updateControls() {
    updateControlsPending(spread);
  }

  // Turn a page: a leaf carrying the current page on its front and the next
  // page on its back swings over the spine.
  function turn(dir) {
    if (busy) return;
    const to = spread + dir;
    if (to < 0 || to >= spreadCount()) return;
    const n = perSpread();
    if (S.reducedMotion.matches || !Element.prototype.animate) { spread = to; show(); return; }
    busy = true;

    const leaf = document.createElement("div");
    leaf.className = "leaf " + (dir > 0 ? "leaf-fwd" : "leaf-back");
    const front = document.createElement("div"); front.className = "leaf-face leaf-front";
    const back = document.createElement("div"); back.className = "leaf-face leaf-back-face";
    leaf.append(front, back);

    let frames;
    if (single()) {
      // One page at a time: the page lifts away to the left (or comes back).
      leaf.classList.add("leaf-single");
      if (dir > 0) {
        front.appendChild(renderPage(pageAt(spread)));
        fill(rightSlot, pageAt(to));
        frames = [0, -100, -180];
      } else {
        front.appendChild(renderPage(pageAt(to)));
        frames = [-180, -80, 0];
      }
    } else if (dir > 0) {
      front.appendChild(renderPage(pageAt(spread * n + 1)));
      back.appendChild(renderPage(pageAt(to * n)));
      fill(rightSlot, pageAt(to * n + 1));
      frames = [0, -95, -180];
    } else {
      front.appendChild(renderPage(pageAt(spread * n)));
      back.appendChild(renderPage(pageAt(to * n + 1)));
      fill(leftSlot, pageAt(to * n));
      frames = [0, 95, 180];
    }
    book.appendChild(leaf);
    fitCaps(leaf);
    leaf.animate([
      { transform: `rotateY(${frames[0]}deg)` },
      { transform: `rotateY(${frames[1]}deg)`, offset: 0.55 },
      { transform: `rotateY(${frames[2]}deg)` }
    ], { duration: 900, easing: "cubic-bezier(.4,.1,.3,1)", fill: "forwards" }).onfinish = () => {
      spread = to;
      show();
      leaf.remove();
      busy = false;
    };
    updateControlsPending(to);
  }
  function updateControlsPending(to) {
    prevBtn.disabled = prevArrow.disabled = to <= 0;
    nextBtn.disabled = nextArrow.disabled = to >= spreadCount() - 1;
    counter.textContent = `${to + 1} / ${spreadCount()}`;
  }

  function build(pane) {
    const head = S.el("div", "album-head");
    head.appendChild(S.handwriting(S.el("h2", "room-title"), "titlePhotos", "pho-to album"));
    head.appendChild(S.el("p", "lede", C.note));
    pane.appendChild(head);

    book = document.createElement("div");
    book.className = "book";
    book.setAttribute("role", "region");
    book.setAttribute("aria-label", "photo album pages");
    leftSlot = document.createElement("div"); leftSlot.className = "slot slot-left";
    rightSlot = document.createElement("div"); rightSlot.className = "slot slot-right";
    book.append(leftSlot, rightSlot);
    // little arrows either side of the book (her handwritten < and >)
    prevArrow = S.el("button", "page-arrow page-arrow-prev", "<");
    nextArrow = S.el("button", "page-arrow page-arrow-next", ">");
    [[prevArrow, C.prevLabel, -1], [nextArrow, C.nextLabel, 1]].forEach(([b, label, dir]) => {
      b.type = "button";
      b.setAttribute("aria-label", label);
      b.addEventListener("pointerdown", (e) => e.stopPropagation());   // not the start of a swipe
      b.addEventListener("click", () => turn(dir));
    });
    book.append(prevArrow, nextArrow);
    pane.appendChild(book);

    const nav = S.el("div", "album-nav");
    prevBtn = S.el("button", "ink-btn", C.prevLabel); prevBtn.type = "button";
    nextBtn = S.el("button", "ink-btn", C.nextLabel); nextBtn.type = "button";
    counter = S.el("span", "page-count");
    counter.setAttribute("aria-live", "polite");
    prevBtn.addEventListener("click", () => turn(-1));
    nextBtn.addEventListener("click", () => turn(1));
    nav.append(prevBtn, counter, nextBtn);
    pane.appendChild(nav);

    // Swipe or drag across the book to turn; a plain click on a photo shows
    // it big.
    let sx = null, dragged = false;
    book.addEventListener("pointerdown", (e) => { sx = e.clientX; dragged = false; });
    book.addEventListener("pointerup", (e) => {
      if (sx == null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { dragged = true; turn(dx < 0 ? 1 : -1); }
    });
    book.addEventListener("click", (e) => {
      const fig = e.target.closest(".snap");
      if (!fig || dragged || busy || fig.closest(".leaf")) return;
      openBig(+fig.dataset.at, fig);
    });
    book.addEventListener("keydown", (e) => {
      const fig = e.target.closest && e.target.closest(".snap");
      if (fig && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openBig(+fig.dataset.at, fig); }
    });
    buildLightbox();
    window.addEventListener("keydown", (e) => {
      if (S.state.room !== "photos") return;
      if (e.key === "ArrowRight") turn(1);
      if (e.key === "ArrowLeft") turn(-1);
    });
    S.tallQuery.addEventListener("change", () => {
      spread = 0;
      if (S.state.room === "photos") show();
    });
    let rt;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => { if (S.state.room === "photos" && !busy) show(); }, 120);
    });
    show();
  }

  S.sections.photos = {
    build,
    close() { closeBig(); },
    open() {
      show();
      S.scene.poke(S.scene.objects.sriracha, "squeeze");
    },
    // Squeeze the bottle again to turn the page.
    onObject() {
      S.scene.poke(S.scene.objects.sriracha, "squeeze");
      if (spread < spreadCount() - 1) turn(1); else { spread = 0; show(); }
    }
  };
})(window.Soup);

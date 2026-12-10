/* ==========================================================================
   ROOMS — what happens when you pick something up off the table.

   The whole table glides up (a little smaller) and the section opens
   underneath it, so it all stays one page: the table is always there, and
   pressing another thing on it swaps what's underneath. Only the secret
   kitchen is a page of its own. The address bar gets a #name so the back
   button and links work.
   ========================================================================== */

(function (S) {
  const rooms = {};
  S.rooms = rooms;

  const SECTION_FOR = {};   // section id -> object id
  // Where the table is, top to bottom, in stage units (from the steam's
  // tip to the table line), so it can be lifted to the top of the screen.
  const BAND = { wide: [140, 778], tall: [300, 1772] };
  const OWN_PAGE = { secret: true };
  let roomEl, scrollEl, bodyEl, backEl, panes = {}, lastFocus = null;

  function init() {
    S.OBJECTS.forEach((o) => { SECTION_FOR[o.section] = o.id; });
    roomEl = document.getElementById("room");
    bodyEl = roomEl.querySelector(".room-body");
    backEl = roomEl.querySelector(".back");
    const backEnd = roomEl.querySelector(".back-end");
    // At the top: just her little table, tucked in the corner. At the
    // bottom: the whole "back to the table".
    S.handwriting(backEl, "backTable", S.C.backLabel);
    backEl.classList.add("back-icon");
    backEl.title = S.C.backLabel;
    S.handwriting(backEnd, "backLabel", S.C.backLabel);
    backEl.addEventListener("click", () => rooms.close());
    backEnd.addEventListener("click", () => rooms.close());

    Object.values(S.scene.objects).forEach((obj) => {
      obj.addEventListener("click", () => {
        if (!rooms.tableShowing() || S.scene.pouring) return;
        const sec = obj.dataset.section;
        if (S.state.room === sec) {
          const h = S.sections[sec];
          if (h && h.onObject) h.onObject(); else rooms.close();
          return;
        }
        // The spoon slurps first; everything else is poured into the soup.
        if (obj.dataset.object === "spoon") S.scene.slurpThenOpen(); else S.scene.pourThenOpen(obj.dataset.object);
      });
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && S.state.room) { e.preventDefault(); rooms.close(); }
    });
    window.addEventListener("popstate", syncToHash);
    window.addEventListener("resize", () => { if (S.state.room) lift(S.state.room, true); });

    // The page and the little table above it scroll as one.
    scrollEl = roomEl.querySelector(".room-scroll");
    scrollEl.addEventListener("scroll", () => {
      S.scene.stage.style.setProperty("--scroll", scrollEl.scrollTop.toFixed(1) + "px");
    }, { passive: true });
    // The scroller lets clicks through to the table, so a wheel turned over
    // the table (or the empty paper beside the words) scrolls the page too.
    window.addEventListener("wheel", (e) => {
      if (!S.state.room || e.ctrlKey || scrollEl.contains(e.target) || (e.target.closest && e.target.closest(".lightbox"))) return;
      scrollEl.scrollTop += e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
    }, { passive: true });
    // On a touch screen the scroller takes the finger (so the page scrolls
    // wherever it's dragged); a tap on its bare paper goes on to whatever of
    // the little table is under it.
    scrollEl.addEventListener("click", (e) => {
      if (e.target !== scrollEl) return;
      scrollEl.style.pointerEvents = "none";
      const under = document.elementFromPoint(e.clientX, e.clientY);
      scrollEl.style.pointerEvents = "";
      if (under && !roomEl.contains(under)) {
        under.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY }));
      }
    });
  }

  // Put the page back to its top; the table glides back down with it.
  function resetScroll() {
    const st = S.scene.stage;
    if (scrollEl.scrollTop > 0) {
      st.classList.add("scroll-ease");
      clearTimeout(resetScroll.t);
      resetScroll.t = setTimeout(() => st.classList.remove("scroll-ease"), 1150);
    }
    scrollEl.scrollTop = 0;
    st.style.removeProperty("--scroll");
  }

  function syncToHash() {
    const id = location.hash.replace("#", "");
    if (id && S.sections[id]) { if (S.state.room !== id) rooms.open(id, { fromHistory: true }); }
    else if (S.state.room) rooms.close({ fromHistory: true });
  }
  rooms.syncToHash = syncToHash;

  /* ---- the table goes up, the page comes in underneath ----------------
     The stage is moved up and scaled down (as a whole, so nothing inside
     it changes) until the table fits in the top part of the screen. */
  function lift(sectionId, instant) {
    const st = S.scene.stage;
    if (OWN_PAGE[sectionId]) { unlift(); return; }
    const L = S.layout(), key = S.layoutKey(), vh = window.innerHeight;
    const u = st.offsetWidth / L.w;                 // css px per stage unit, before scaling
    const [top, bot] = BAND[key];
    const m = vh * 0.02;                              // gap above the steam
    const room = vh * (key === "tall" ? 0.2 : 0.25);  // how much of the screen the table gets
    const s = Math.min(1, (room - m) / ((bot - top) * u));
    const ly = m - vh / 2 - (top - L.h / 2) * u * s;
    if (instant) st.classList.add("no-ease");
    st.style.setProperty("--ly", ly.toFixed(1) + "px");
    st.style.setProperty("--ls", s.toFixed(4));
    document.documentElement.style.setProperty("--panel-top", (m + (bot - top) * u * s).toFixed(1) + "px");
    st.classList.add("room-below");
    if (instant) requestAnimationFrame(() => st.classList.remove("no-ease"));
  }
  function unlift() {
    const st = S.scene.stage;
    st.style.removeProperty("--ly");
    st.style.removeProperty("--ls");
    st.classList.remove("room-below");
  }
  // Is the table on screen (at its place, or lifted above a section)?
  rooms.tableShowing = () => S.state.mode === "table" && !OWN_PAGE[S.state.room];
  rooms.isOwnPage = (sectionId) => !!OWN_PAGE[sectionId];

  /* ---- open / close ---------------------------------------------------- */
  rooms.open = function (sectionId, opts = {}) {
    const handler = S.sections[sectionId];
    if (!handler) return;
    if (S.state.mode === "intro") S.intro.skip();
    if (S.state.room === sectionId) return;
    // Going straight from one room to another (stir -> photo album) swaps
    // the history entry, so "back to the table" really goes to the table.
    const fromRoom = !!S.state.room;
    if (fromRoom) closeNow({ keepLift: !OWN_PAGE[sectionId] && !OWN_PAGE[S.state.room] });

    const sc = S.scene;
    const objId = SECTION_FOR[sectionId];
    lastFocus = sc.objects[objId];
    S.state.room = sectionId;
    document.body.dataset.room = sectionId;
    if (S.visits) S.visits.event("open-" + sectionId, "opened " + sectionId);

    if (OWN_PAGE[sectionId]) {
      // A page of its own: the table steps out of the way.
      sc.stage.classList.add("room-open");
      sc.stage.setAttribute("aria-hidden", "true");
      Object.values(sc.objects).forEach((o) => { o.tabIndex = -1; });
      sc.els.heart.tabIndex = -1; sc.els.replay.tabIndex = -1;
    }
    roomEl.setAttribute("aria-modal", OWN_PAGE[sectionId] ? "true" : "false");
    Object.values(sc.objects).forEach((o) => o.classList.toggle("is-featured", o.dataset.object === objId));
    // (in "about me" the spoon lifts a little out of the soup, to stir)
    sc.groups.bowl.classList.toggle("is-featured", objId === "spoon");
    lift(sectionId);

    // Build the section once, then reuse it.
    if (!panes[sectionId]) {
      const pane = document.createElement("div");
      pane.className = "pane pane-" + sectionId;
      pane.dataset.section = sectionId;
      bodyEl.appendChild(pane);
      handler.build(pane);
      panes[sectionId] = pane;
    }
    Object.entries(panes).forEach(([id, p]) => { p.hidden = id !== sectionId; });
    const title = panes[sectionId].querySelector("h2");
    if (title) { title.id = "room-title"; title.tabIndex = -1; }

    roomEl.hidden = false;
    roomEl.scrollTop = 0;
    resetScroll();
    requestAnimationFrame(() => requestAnimationFrame(() => roomEl.classList.add("is-open")));
    setTimeout(() => (title || backEl).focus({ preventScroll: true }), 420);
    if (handler.open) handler.open();

    const opened = S.store.get("opened") || [];
    if (!opened.includes(sectionId)) { opened.push(sectionId); S.store.set("opened", opened); }

    if (!opts.fromHistory) {
      if (fromRoom && history.state && history.state.soupRoom) history.replaceState({ soupRoom: sectionId }, "", "#" + sectionId);
      else history.pushState({ soupRoom: sectionId }, "", "#" + sectionId);
    }
  };

  function closeNow(o = {}) {
    const sc = S.scene;
    const id = S.state.room;
    if (!id) return;
    const handler = S.sections[id];
    if (handler && handler.close) handler.close();
    S.state.room = null;
    delete document.body.dataset.room;
    roomEl.classList.remove("is-open");
    setTimeout(() => { if (!S.state.room) roomEl.hidden = true; }, 650);
    sc.stage.classList.remove("room-open");
    sc.stage.removeAttribute("aria-hidden");
    sc.groups.bowl.classList.remove("is-featured");
    Object.values(sc.objects).forEach((o) => { o.tabIndex = 0; o.classList.remove("is-featured"); });
    sc.els.heart.tabIndex = 0; sc.els.replay.tabIndex = 0;
    if (!o.keepLift) unlift();
    resetScroll();
    sc.idle.touch();
  }

  rooms.close = function (opts = {}) {
    if (!S.state.room) return;
    // If we opened this room ourselves, step back through history so the
    // browser's back button and ours always agree.
    if (!opts.fromHistory && history.state && history.state.soupRoom) { history.back(); return; }
    const focusBack = lastFocus;
    closeNow();
    if (!opts.fromHistory && location.hash) history.replaceState(null, "", location.pathname + location.search);
    if (focusBack) setTimeout(() => focusBack.focus({ preventScroll: true }), 60);
  };

  rooms.init = init;
  // After the table is re-laid out (e.g. a phone turned sideways), put the
  // chosen object back where it belongs.
  rooms.refeature = () => { if (S.state.room) lift(S.state.room, true); };
  rooms.objectFor = (sectionId) => S.scene.objects[SECTION_FOR[sectionId]];
})(window.Soup);

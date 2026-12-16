/* ==========================================================================
   VISITS — counting who comes by, with GoatCounter (goatcounter.com).
   Anonymous totals only: no cookies, nothing that identifies a person.
   Nisa sees it all on her private GoatCounter dashboard: visits and unique
   visitors per day, where people came from, country and region, phone or
   laptop and browser, and what they did here (events below).
   A little "visitor #N" in her letters sits in the bottom-left corner.
   Set `visits.goatcounter` in js/content.js to the site's code; while it's
   null nothing is counted or shown. (GoatCounter doesn't count visits from
   localhost, so testing on the laptop doesn't add to the numbers.)
   ========================================================================== */

(function (S) {
  const V = S.C.visits || {};
  const code = V.goatcounter;
  const queue = [];

  function event(name, title) {
    if (!code) return;
    const e = { path: name, title: title || name, event: true };
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count(e);
    else queue.push(e);
  }

  function load() {
    if (!code) return;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    s.dataset.goatcounter = "https://" + code + ".goatcounter.com/count";
    s.addEventListener("load", () => {
      // events from before the counter had loaded
      const flush = () => {
        if (!window.goatcounter || !window.goatcounter.count) return setTimeout(flush, 300);
        queue.splice(0).forEach((e) => window.goatcounter.count(e));
      };
      flush();
    });
    document.head.appendChild(s);
  }

  // "unique visitor #1,234" in the bottom-left corner. The number is
  // GoatCounter's unique visitors plus visits.startFrom (200 from last site).
  function counter() {
    if (!code || !V.counter) return;
    const url = "https://" + code + ".goatcounter.com/counter/" + encodeURIComponent("/") + ".json";
    fetch(url, { mode: "cors" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        let n = parseInt(String(d.count_unique).replace(/\D/g, ""), 10);
        if (!n) return;
        n += V.startFrom || 0;
        show(V.counter.replace("{n}", n.toLocaleString("en-US")));
      })
      .catch(() => {});   // no count, no counter
  }
  function show(text) {
    const el = S.el("div", "visit-count");
    el.setAttribute("aria-label", text);
    el.appendChild(S.hand.spell(text));
    document.body.appendChild(el);
  }

  S.visits = { event, load, counter, show };
})(window.Soup);

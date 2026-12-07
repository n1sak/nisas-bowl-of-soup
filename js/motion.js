/* ==========================================================================
   MOTION — smooth movement for Nisa's drawings.

   A few key poses joined by straight lines (or eased one by one) make a
   drawing stop dead, or jerk, at every pose. Instead, each move here is a
   smooth curve sampled finely and handed to the browser to play, so it
   runs on its own off the main thread and never stutters:
     - motion.keys(): a smooth path through key poses (pours, carrying)
     - motion.poke(): little one-shot moves (wiggle, hop, slosh...) that
       ring out and settle like a real thing would, added on top of
       wherever the drawing already is.
   ========================================================================== */

(function (S) {
  const motion = {};
  S.motion = motion;
  const PI2 = Math.PI * 2;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const smooth = (v) => { v = clamp01(v); return v * v * v * (v * (v * 6 - 15) + 10); };

  // A swing that starts gently, rings `cycles` times and dies away.
  const ring = (t, cycles, damp = 1.5) =>
    Math.sin(PI2 * cycles * t) * Math.pow(1 - t, damp) * (1 - Math.pow(1 - clamp01(t / 0.14), 2));
  // Up and down like something thrown: a parabola over [a, b].
  const arc = (t, a, b) => { const s = (t - a) / (b - a); return s <= 0 || s >= 1 ? 0 : 4 * s * (1 - s); };
  // Up to 1, held, back to 0.
  const plateau = (t, a, b) => smooth(t / a) * (1 - smooth((t - b) / (1 - b)));

  /* ---- a smooth path through key poses ---------------------------------
     keys: [{ t, x, y, r, sx, sy }] with t from 0 to 1 (x, y in px, r in
     degrees). Each channel follows a monotone cubic through the keys:
     no stops in between, no overshoot, still at the start and the end. */
  const CH = ["x", "y", "r", "sx", "sy"];
  const DEF = { x: 0, y: 0, r: 0, sx: 1, sy: 1 };
  function path(keys) {
    const ks = keys.map((k) => { const o = { t: k.t }; CH.forEach((c) => { o[c] = k[c] == null ? DEF[c] : k[c]; }); return o; });
    const n = ks.length, tan = {};
    CH.forEach((c) => {
      const m = new Array(n).fill(0);
      for (let i = 1; i < n - 1; i++) {
        const d0 = (ks[i][c] - ks[i - 1][c]) / (ks[i].t - ks[i - 1].t || 1e-6);
        const d1 = (ks[i + 1][c] - ks[i][c]) / (ks[i + 1].t - ks[i].t || 1e-6);
        m[i] = d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1);   // harmonic mean: no overshoot
      }
      tan[c] = m;
    });
    return (t) => {
      let i = 0;
      while (i < n - 2 && t > ks[i + 1].t) i++;
      const a = ks[i], b = ks[i + 1], h = b.t - a.t || 1e-6, s = clamp01((t - a.t) / h);
      const s2 = s * s, s3 = s2 * s;
      const out = {};
      CH.forEach((c) => {
        out[c] = (2 * s3 - 3 * s2 + 1) * a[c] + (s3 - 2 * s2 + s) * h * tan[c][i] +
                 (-2 * s3 + 3 * s2) * b[c] + (s3 - s2) * h * tan[c][i + 1];
      });
      return out;
    };
  }

  const frame = (p, pivot) => {
    let x = p.x || 0, y = p.y || 0;
    const r = p.r || 0;
    // Turning about a point that isn't the element's own origin.
    if (pivot && r) {
      const a = (r * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
      x += pivot.x - (pivot.x * c - pivot.y * s);
      y += pivot.y - (pivot.x * s + pivot.y * c);
    }
    return {
      translate: `${x.toFixed(2)}px ${y.toFixed(2)}px`,
      rotate: `${r.toFixed(3)}deg`,
      scale: `${(p.sx == null ? 1 : p.sx).toFixed(4)} ${(p.sy == null ? 1 : p.sy).toFixed(4)}`
    };
  };
  // Sample a pose function f(t) into keyframes, finely enough to look smooth.
  function sample(f, ms, pivot) {
    const n = Math.max(12, Math.round(ms / 20));
    const out = [];
    for (let i = 0; i <= n; i++) out.push(frame(f(i / n), pivot));
    return out;
  }

  motion.path = path;
  motion.sample = sample;
  // Keyframes along a smooth path through key poses.
  motion.keys = (keys, ms) => sample(path(keys), ms);

  /* ---- little one-shot moves -------------------------------------------
     Each gives the extra pose at time t (0..1) in its own units: `u` is
     css px per stage unit, `k` css px per drawing px. */
  const MOVES = {
    wiggle: { ms: 950,  f: (t) => ({ r: -4.2 * ring(t, 1.7, 1.6) }) },
    hop:    { ms: 950,  f: (t, u) => {
      const land = arc(t, 0.56, 0.86);
      return { y: -13 * u * (arc(t, 0, 0.6) + 0.12 * arc(t, 0.6, 0.78)), r: -2 * ring(t, 1, 1.4),
               sx: 1 + 0.03 * land, sy: 1 - 0.045 * land };
    } },
    landed: { ms: 800,  f: (t) => { const q = ring(t, 1.2, 1.6); return { sx: 1 + 0.035 * q, sy: 1 - 0.055 * q, r: 1.5 * ring(t, 1, 1.8) }; } },
    squeeze:{ ms: 760,  f: (t) => { const q = ring(t, 1.15, 1.4); return { sx: 1 + 0.065 * q, sy: 1 - 0.1 * q }; } },
    pour:   { ms: 2100, f: (t, u) => {
      const p = plateau(t, 0.3, 0.66);
      return { r: -36 * p - 2.5 * Math.sin(PI2 * 2.5 * t) * p, y: -6 * u * p };
    } },
    drip:   { ms: 900,  f: (t) => ({ r: -14 * Math.pow(Math.sin(Math.PI * Math.min(1, t / 0.8)), 2) + 1.6 * ring(clamp01((t - 0.62) / 0.38), 1, 1.5) }) },
    tumble: { ms: 1200, f: (t, u) => ({ y: -10 * u * arc(t, 0, 0.42), r: 6 * ring(t, 1.6, 1.3) }) },
    stir:   { ms: 1250, f: (t) => ({ r: 7 * ring(t, 2, 1.2) }) },
    slosh:  { ms: 1100, f: (t) => ({ r: 1.6 * ring(t, 1.5, 1.5) }), pivot: [0.46, 0.8] },
    puff:   { ms: 1400, f: (t, u, k) => { const e = Math.sin(Math.PI * Math.pow(t, 0.65)); return { y: -26 * k * e, sy: 1 + 0.08 * e }; } }
  };
  motion.MOVES = MOVES;

  // Where the element turns about, in the coordinates its `rotate` uses.
  function pivotOf(el, at) {
    const m = new DOMMatrix(getComputedStyle(el).transform === "none" ? undefined : getComputedStyle(el).transform);
    const p = m.transformPoint(new DOMPoint(el.offsetWidth * at[0], el.offsetHeight * at[1]));
    return { x: p.x, y: p.y };
  }

  // Only for the drawings on the stage; anything else keeps its CSS move.
  const handles = (el, name) =>
    MOVES[name] && el.animate &&
    (name === "slosh" ? el.matches(".grp") : name === "puff" ? el.matches(".bowl-steam") : el.matches(".obj"));

  motion.poke = function (el, name) {
    if (!handles(el, name)) return false;
    const mv = MOVES[name];
    const u = S.stageBox().ul;
    const def = el._def;
    const k = def ? el.offsetHeight / (def.rect[3] - def.rect[1]) : u;
    const pivot = mv.pivot ? pivotOf(el, mv.pivot) : null;
    el._moves = el._moves || {};
    if (el._moves[name]) el._moves[name].cancel();
    const a = el.animate(sample((t) => mv.f(t, u, k), mv.ms, pivot), { duration: mv.ms, composite: "add" });
    el._moves[name] = a;
    a.onfinish = () => { if (el._moves[name] === a) delete el._moves[name]; };
    return true;
  };

  // Stop any little moves on an element (before it's carried somewhere).
  motion.stop = (el) => {
    if (!el._moves) return;
    Object.values(el._moves).forEach((a) => a.cancel());
    el._moves = {};
  };
})(window.Soup);

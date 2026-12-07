/* ==========================================================================
   KITCHEN ART — extra drawings in the style of Nisa's, made in code.

   Everywhere else on the site, every picture is one of Nisa's own drawings.
   Nisa said it was fine to make new drawings in the style of hers for
   exactly two things:
     - the soup toppings in "make your own soup" (secret kitchen), and
     - the little chili beside "i dare you to eat this chili" (projects).
   These are drawn here with a pencil-like brush: grainy graphite dots along
   slightly wobbly lines, in her soft grey, on transparent paper. Each is
   drawn the same way every visit (seeded), so they behave like fixed
   drawings.

   Do not use these anywhere else.
   ========================================================================== */

(function (S) {
  const SIZE = 240;   // drawing units (each canvas is drawn at 2x)
  const art = {};
  const TAU = Math.PI * 2;
  // How dark the pencil is (1 = as drawn; lower is lighter).
  const INK = 0.72;

  function pencilKit(seed) {
    const rnd = S.seeded(seed);
    const R = (a, b) => a + (b - a) * rnd();

    // A hand-drawn line through `pts`: graphite grains scattered along it,
    // with the pressure rising and falling a little.
    function line(ctx, pts, w = 7, a = 0.34) {
      const ph = R(0, 6);
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const len = Math.hypot(x1 - x0, y1 - y0);
        const steps = Math.max(1, Math.ceil(len / 1.1));
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
          const press = 0.7 + 0.3 * Math.sin((i + t) * 0.35 + ph);
          for (let k = 0; k < 4; k++) {
            const ang = R(0, TAU), rad = R(0, (w / 2) * press);
            const d = R(1.2, 3);
            ctx.fillStyle = `rgba(84,84,84,${(INK * a * 0.7 * press * R(0.25, 1)).toFixed(3)})`;
            ctx.fillRect(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad, d, d);
          }
        }
      }
    }
    // Sample a curve f(t) -> [x, y], with a gentle hand wobble.
    function curve(f, n = 60, wob = 2.2) {
      const p1 = R(0, 6), p2 = R(0, 6), f1 = R(5, 9), f2 = R(11, 17);
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const [x, y] = f(t);
        pts.push([x + Math.sin(t * f1 + p1) * wob, y + Math.sin(t * f2 + p2) * wob * 0.8]);
      }
      return pts;
    }
    const ellipse = (cx, cy, rx, ry, rot = 0, from = 0, to = 1) => curve((t) => {
      const a = (from + (to - from) * t) * TAU;
      const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)];
    }, 90);
    // A closed outline through corner points.
    const loop = (pts, wob = 1) => curve((t) => {
      const n = pts.length, f = t * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
      const a = pts[i], b = pts[(i + 1) % n];
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    }, 80, wob);
    // Light pencil shading: slanted strokes, kept inside a shape.
    // (tilt < 0 slants the other way, for cross-hatching)
    function shade(ctx, clip, gap = 7, a = 0.16, tilt = 90) {
      ctx.save();
      ctx.beginPath(); clip(ctx); ctx.clip();
      for (let c = -SIZE; c < SIZE * 2; c += gap + R(-1.5, 1.5)) {
        line(ctx, curve((t) => [c + t * tilt, 0 + t * SIZE * 1.1], 20, 1.2), 3.5, a);
      }
      ctx.restore();
    }
    // Rub out whatever is under a shape (so things in front hide what's
    // behind them, the way they would on paper).
    function erase(ctx, path) {
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath(); path(ctx); ctx.fill();
      ctx.restore();
    }
    // Something long with some thickness (a noodle, a stem): a point on
    // its edge at t, s = -1..1 across it.
    function along(f, half) {
      const hw = (t) => (typeof half === "function" ? half(t) : half);
      return (t, s) => {
        const [x, y] = f(t);
        const [x2, y2] = f(Math.min(1, t + 0.01)), [x1, y1] = f(Math.max(0, t - 0.01));
        let dx = x2 - x1, dy = y2 - y1; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
        const h = hw(t) * s;
        return [x - dy * h, y + dx * h, dx, dy, hw(t)];
      };
    }
    // ...and drawn: both edges, the ends closed off, and (if `rub`)
    // whatever was underneath rubbed out first.
    function band(ctx, f, half, w = 5.5, a = 0.32, opts = {}) {
      const at = along(f, half);
      if (opts.rub) erase(ctx, (c) => {
        for (let i = 0; i <= 40; i++) { const [x, y] = at(i / 40, 1); i ? c.lineTo(x, y) : c.moveTo(x, y); }
        for (let i = 40; i >= 0; i--) { const [x, y] = at(i / 40, -1); c.lineTo(x, y); }
        c.closePath();
      });
      line(ctx, curve((t) => at(t, 1), 70, 0.8), w, a);
      line(ctx, curve((t) => at(t, -1), 70, 0.8), w, a);
      [0, 1].forEach((e) => {
        if (opts.caps === false || (opts.caps === "start" && e) || (opts.caps === "end" && !e)) return;
        const out = e ? 1 : -1;
        line(ctx, curve((t) => {
          const s = 1 - 2 * t, [x, y, dx, dy, h] = at(e, s);
          const b = Math.sqrt(Math.max(0, 1 - s * s)) * h * 0.6 * out;
          return [x + dx * b, y + dy * b];
        }, 16, 0.4), w, a);
      });
      return at;
    }
    // Soft smudgy pencil tone, the way Nisa shades: lots of fine grains.
    // `at()` returns a random spot [x, y, weight 0..1] inside the shape.
    function tone(ctx, at, n, a = 0.2) {
      for (let i = 0; i < n; i++) {
        const [x, y, w] = at();
        if (w <= 0 || rnd() > w) continue;
        const d = R(0.7, 1.6);
        ctx.fillStyle = `rgba(84,84,84,${(INK * a * R(0.3, 1)).toFixed(3)})`;
        ctx.fillRect(x, y, d, d);
      }
    }
    // A local frame: (u, v) around (x, y), turned by rot.
    const frame = (x, y, rot) => (u, v) => [x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)];
    const pathOf = (pts) => (c) => { pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
    return { R, line, curve, ellipse, loop, shade, tone, erase, along, band, frame, pathOf };
  }

  // One chili in Nisa's style: a plump pod with a rounded shoulder and a
  // curling point, a short bent stem, a little collar where they meet, and
  // soft smudgy shading (darker down one side, with a shine left clear).
  // Drawn along a pod `len` long, placed at (x, y), turned by rot, scaled by k.
  function pepper(ctx, P, x, y, rot, k, curl = 1) {
    const L = 170;
    const T = (u, v) => [x + k * (u * Math.cos(rot) - v * Math.sin(rot)), y + k * (u * Math.sin(rot) + v * Math.cos(rot))];
    const f = (t) => T(t * L, curl * (26 * Math.sin(t * Math.PI * 0.9) + (t > 0.6 ? Math.pow(t - 0.6, 2) * 300 : 0)));
    const half = (t) => k * (1.6 + 27 * Math.pow(1 - Math.pow(t, 1.25), 0.85) * Math.min(1, 0.62 + t * 5));
    const at = P.along(f, half);
    const lw = Math.max(0.75, k);
    // rub out what's behind it
    P.erase(ctx, (c) => {
      for (let i = 0; i <= 40; i++) { const [px, py] = at(i / 40, 1.05); i ? c.lineTo(px, py) : c.moveTo(px, py); }
      for (let i = 40; i >= 0; i--) { const [px, py] = at(i / 40, -1.05); c.lineTo(px, py); }
      c.closePath();
    });
    // shading: soft, heavier on the far side and toward the point
    P.tone(ctx, () => {
      const t = P.R(0.02, 0.98), sd = P.R(-0.95, 0.95), [px, py] = at(t, sd);
      const shine = (sd > -0.7 && sd < -0.3 && t > 0.12 && t < 0.7) ? 0 : 1;
      return [px, py, shine * (0.12 + 0.7 * Math.pow(Math.max(0, sd), 1.4) + 0.15 * t)];
    }, Math.round(9000 * k * k), 0.34);
    // a few darker marks down the shaded side
    for (let i = 0; i < 5; i++) {
      const t0 = P.R(0.15, 0.75), sd = P.R(0.55, 0.8);
      P.line(ctx, P.curve((t) => at(t0 + t * 0.07, sd), 8, 0.3), 3.2 * lw, 0.22);
    }
    // the outline, rounded at the shoulder
    P.band(ctx, f, half, 6 * lw, 0.36, { caps: "start" });
    // the collar where the stem joins
    P.line(ctx, P.curve((t) => { const sd = -0.9 + t * 1.8; return at(0.075 + 0.02 * Math.abs(Math.sin(t * Math.PI * 3)), sd); }, 30, 0.4), 4.5 * lw, 0.3);
    // the stem: short, thick, bent up and back
    const [sx, sy, dx, dy, h] = at(0, 0);
    const top = [sx - dx * h * 0.45, sy - dy * h * 0.45];
    const up = -curl;
    P.band(ctx, (t) => {
      const u = -t * 30, v = up * Math.pow(t, 1.5) * 20;
      return [top[0] + k * (u * Math.cos(rot) - v * Math.sin(rot)), top[1] + k * (u * Math.sin(rot) + v * Math.cos(rot))];
    }, (t) => k * (6.2 - t * 1.6), 5 * lw, 0.36, { rub: true, caps: "end" });
  }

  // The arrow's curve (start, pull, point), in its 240-unit square: kept
  // here so the "click me" letters can be set along it.
  const ARROW = { A: [10, 150], C: [165, -30], E: [222, 222] };
  const NO_TRIM = { arrow: true };

  const DRAW = {
    // a few chilies, tumbled together
    chilies(ctx, P) {
      pepper(ctx, P, 60, 30, 0.95, 0.78, -1);
      pepper(ctx, P, 30, 80, 0.32, 0.8, 1);
      pepper(ctx, P, 40, 160, -0.18, 0.74, 1);
    },
    // enoki mushrooms: a loose bunch of long thin stems, each with a
    // small round cap
    enoki(ctx, P) {
      for (let i = 0; i < 7; i++) {
        const bx = 100 + i * 6 + P.R(-3, 3), by = 214;
        const tx = 48 + i * 24 + P.R(-5, 5), ty = 50 + Math.abs(i - 3) * 10 + P.R(-6, 6);
        const bend = P.R(-14, 14);
        const f = (t) => [bx + (tx - bx) * t + Math.sin(t * Math.PI) * bend, by + (ty - by) * t];
        P.line(ctx, P.curve(f, 50, 1), 4.5, 0.27);
        P.line(ctx, P.curve((t) => { const [x, y] = f(t); return [x + 4, y + 1]; }, 50, 1), 3.5, 0.18);
        // the cap: a little dome sitting on the stem
        const lean = (tx - 120) / 300;
        P.line(ctx, P.ellipse(tx + 2, ty, 11, 9, lean, 0.5, 1.0), 5.5, 0.32);
        P.line(ctx, P.curve((t) => [tx - 9 + t * 22, ty + Math.sin(t * Math.PI) * 2.5], 16, 0.6), 4.5, 0.26);
        P.shade(ctx, (c) => c.ellipse(tx + 2, ty, 10, 8, lean, Math.PI, Math.PI * 2), 4, 0.12);
      }
      // the bunch, tied near the bottom
      P.line(ctx, P.curve((t) => [96 + t * 50, 196 + Math.sin(t * Math.PI) * 3]), 5.5, 0.26);
      P.line(ctx, P.curve((t) => [98 + t * 46, 204 + Math.sin(t * Math.PI) * 3]), 5.5, 0.26);
    },
    // a nest of thin rice noodles
    noodles(ctx, P) {
      for (let i = 0; i < 7; i++) {
        const y = 78 + i * 13 + P.R(-5, 5), amp = P.R(7, 15), fr = P.R(2.2, 3.6), ph = P.R(0, 6);
        const x0 = 28 + P.R(0, 18), x1 = 212 - P.R(0, 18);
        P.line(ctx, P.curve((t) => [x0 + (x1 - x0) * t, y + Math.sin(t * fr * Math.PI + ph) * amp - Math.sin(t * Math.PI) * 18], 80, 1), 5.5, 0.3);
      }
    },
    // a block of curly ramen
    ramen(ctx, P) {
      for (let i = 0; i < 11; i++) {
        const y = 64 + i * 11.5 + P.R(-2, 2), k = (y - 122) / 66;
        const half = 92 * Math.sqrt(Math.max(0.06, 1 - k * k)), fr = Math.round(half / 6.5), ph = P.R(0, 6);
        P.line(ctx, P.curve((t) => [122 - half + 2 * half * t, y + Math.sin(t * fr * Math.PI + ph) * 5.5], 180, 0.5), 4.2, 0.3);
      }
      // a couple of curls come loose
      P.line(ctx, P.curve((t) => [44 + t * 60 + Math.sin(t * 14) * 6, 178 + t * 26 + Math.cos(t * 14) * 6], 90, 0.5), 4, 0.27);
      P.line(ctx, P.curve((t) => [188 - t * 44 + Math.sin(t * 12) * 6, 60 - t * 30 + Math.cos(t * 12) * 6], 90, 0.5), 4, 0.27);
    },
    // fat udon noodles, lying over each other
    udon(ctx, P) {
      [[26, 74, 214, 98, 22], [30, 132, 214, 112, -20], [34, 182, 206, 166, 16], [62, 40, 186, 210, 26], [150, 30, 120, 212, -24]].forEach(([x0, y0, x1, y1, bend]) => {
        const len = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
        const f = (t) => { const n = Math.sin(t * Math.PI * 1.6) * bend; return [x0 + (x1 - x0) * t + nx * n, y0 + (y1 - y0) * t + ny * n]; };
        P.band(ctx, f, 8, 5, 0.32, { rub: true });
      });
    },
    // half a soft-boiled egg
    egg(ctx, P) {
      P.line(ctx, P.ellipse(120, 122, 82, 58, -0.12), 7, 0.36);
      P.line(ctx, P.ellipse(124, 124, 38, 32, 0.2), 6.5, 0.38);
      P.shade(ctx, (c) => c.ellipse(124, 124, 36, 30, 0.2, 0, Math.PI * 2), 4.5, 0.2);
    },
    // cubes of tofu
    tofu(ctx, P) {
      [[78, 96, 46], [152, 112, 40], [108, 168, 42]].forEach(([x, y, s]) => {
        const top = [[x, y], [x + s, y - s * 0.32], [x + s * 1.55, y], [x + s * 0.55, y + s * 0.32]];
        P.line(ctx, P.loop(top), 5.5, 0.34);
        const d = s * 0.7;
        P.line(ctx, P.loop([[x, y], [x + s * 0.55, y + s * 0.32], [x + s * 0.55, y + s * 0.32 + d], [x, y + d]]), 5.5, 0.32);
        P.line(ctx, P.loop([[x + s * 0.55, y + s * 0.32], [x + s * 1.55, y], [x + s * 1.55, y + d], [x + s * 0.55, y + s * 0.32 + d]]), 5.5, 0.32);
        P.shade(ctx, (c) => { c.moveTo(x + s * 0.55, y + s * 0.32); c.lineTo(x + s * 1.55, y); c.lineTo(x + s * 1.55, y + d); c.lineTo(x + s * 0.55, y + s * 0.32 + d); c.closePath(); }, 5, 0.16);
      });
    },
    // baby bok choy: pale stalks fanning out into darker, veined leaves
    bokchoy(ctx, P) {
      [[-0.52, 0.84], [0.52, 0.84], [0, 1]].forEach(([rot, s]) => {
        const pt = P.frame(120, 218, rot);
        const sh = 80 * s, lc = -(sh + 42 * s), rx = 33 * s, ry = 50 * s;
        const sw = (t) => 6 * s + 11 * s * Math.pow(t, 0.7);
        const leaf = (a) => { const k = 1 + 0.035 * Math.sin(a * 9); return pt(Math.cos(a) * rx * k, lc + Math.sin(a) * ry * k); };
        const leafPts = Array.from({ length: 61 }, (_, i) => leaf((i / 60) * TAU));
        const stalkPts = [];
        for (let i = 0; i <= 20; i++) stalkPts.push(pt(-sw(i / 20), -(i / 20) * sh));
        for (let i = 20; i >= 0; i--) stalkPts.push(pt(sw(i / 20), -(i / 20) * sh));
        P.erase(ctx, P.pathOf(leafPts));
        P.erase(ctx, P.pathOf(stalkPts));
        P.shade(ctx, P.pathOf(leafPts), 5, 0.13);
        P.line(ctx, P.curve((t) => leaf(t * TAU), 120, 0.8), 6, 0.34);
        // the stalk, its two sides
        P.line(ctx, P.curve((t) => pt(-sw(t), -t * sh), 40, 0.6), 5.5, 0.32);
        P.line(ctx, P.curve((t) => pt(sw(t), -t * sh), 40, 0.6), 5.5, 0.32);
        P.line(ctx, P.curve((t) => pt(-sw(0) + t * 2 * sw(0), Math.sin(t * Math.PI) * 3), 12, 0.3), 5, 0.3);
        // the midrib and veins
        P.line(ctx, P.curve((t) => pt(Math.sin(t * 3) * 1.5, -sh * 0.6 - t * (ry * 1.6 + 14 * s)), 40, 0.6), 4, 0.24);
        for (let k = 0; k < 4; k++) {
          const v = -sh - 8 * s - k * 19 * s;
          [-1, 1].forEach((side) => P.line(ctx, P.curve((t) => pt(side * t * rx * 0.78, v - t * 18 * s), 14, 0.4), 2.6, 0.2));
        }
      });
    },
    // sliced green onion: little rings
    onion(ctx, P) {
      [[70, 90], [130, 72], [178, 112], [96, 150], [156, 168], [62, 186], [120, 120]].forEach(([x, y]) => {
        const r = P.R(13, 18), rot = P.R(0, 3);
        P.line(ctx, P.ellipse(x, y, r, r * 0.8, rot), 5, 0.32);
        P.line(ctx, P.ellipse(x + P.R(-1.5, 1.5), y, r * 0.5, r * 0.4, rot), 3, 0.15);
      });
    },
    // basil leaves, with a midrib and veins
    basil(ctx, P) {
      [[84, 140, -0.5, 1], [150, 104, 0.6, 0.9], [124, 178, 0.05, 0.75]].forEach(([cx, cy, rot, s]) => {
        const L = 74 * s, W = 30 * s;
        const pt = (u, v) => [cx + u * Math.cos(rot) - v * Math.sin(rot), cy + u * Math.sin(rot) + v * Math.cos(rot)];
        P.line(ctx, P.curve((t) => pt(-L + t * 2 * L, -Math.sin(t * Math.PI) * W), 60, 1.2), 6, 0.34);
        P.line(ctx, P.curve((t) => pt(-L + t * 2 * L, Math.sin(t * Math.PI) * W * 0.95), 60, 1.2), 6, 0.34);
        P.line(ctx, P.curve((t) => pt(-L - 12 + t * (2 * L + 6), Math.sin(t * Math.PI) * 3), 40, 0.8), 4, 0.26);
        for (let k = 1; k < 5; k++) {
          const u = -L + (k / 5) * 2 * L;
          P.line(ctx, P.curve((t) => pt(u + t * 14, -t * W * 0.6 * Math.sin((k / 5) * Math.PI)), 10, 0.4), 2.5, 0.2);
          P.line(ctx, P.curve((t) => pt(u + t * 14, t * W * 0.6 * Math.sin((k / 5) * Math.PI)), 10, 0.4), 2.5, 0.2);
        }
      });
    },
    // bean sprouts: a little pile, each a pale curved stem with its bean
    // at one end and a wisp of root at the other
    sprouts(ctx, P) {
      [[40, 74, 0.45, 140, 10], [58, 160, -0.22, 145, -9], [150, 42, 1.85, 135, 12], [196, 88, 2.55, 125, -10], [100, 200, -0.62, 115, 8]].forEach(([x, y, ang, len, bend]) => {
        const dx = Math.cos(ang), dy = Math.sin(ang);
        const f = (t) => [x + dx * len * t - dy * Math.sin(t * Math.PI) * bend, y + dy * len * t + dx * Math.sin(t * Math.PI) * bend];
        P.band(ctx, (t) => f(0.07 + t * 0.93), (t) => 3.4 - t * 1.6, 4, 0.27, { rub: true, caps: "end" });
        // the bean, split down the middle
        const hx = x - dx * 3, hy = y - dy * 3;
        P.erase(ctx, (c) => c.ellipse(hx, hy, 12, 8, ang, 0, TAU));
        P.line(ctx, P.ellipse(hx, hy, 11, 7, ang), 5, 0.34);
        P.line(ctx, P.curve((t) => { const u = -8 + 15 * t, b = Math.sin(t * Math.PI) * 1.8; return [hx + dx * u - dy * b, hy + dy * u + dx * b]; }, 14, 0.3), 2.8, 0.24);
        P.shade(ctx, (c) => c.ellipse(hx, hy, 10, 6, ang, 0, Math.PI), 3.5, 0.14);
        // the root
        const [ex, ey] = f(1);
        P.line(ctx, P.curve((t) => [ex + dx * 24 * t - dy * Math.sin(t * 5) * 3, ey + dy * 24 * t + dx * Math.sin(t * 5) * 3], 18, 0.3), 2.2, 0.22);
      });
    },
    // slices of tomato, with their seedy little chambers
    tomato(ctx, P) {
      [[80, 92, 46, 0.3], [160, 150, 44, 1.2]].forEach(([cx, cy, r, rot]) => {
        P.line(ctx, P.ellipse(cx, cy, r, r * 0.94, rot), 6.5, 0.36);
        P.line(ctx, P.ellipse(cx, cy, r - 7, r * 0.94 - 7, rot), 3.5, 0.2);
        P.line(ctx, P.ellipse(cx, cy, 8, 6, rot), 4, 0.24);
        for (let k = 0; k < 4; k++) {
          const a = rot + k * Math.PI / 2 + 0.4, mx = cx + Math.cos(a) * r * 0.48, my = cy + Math.sin(a) * r * 0.48;
          P.line(ctx, P.ellipse(mx, my, r * 0.3, r * 0.19, a + Math.PI / 2), 4.5, 0.28);
          P.shade(ctx, (c) => c.ellipse(mx, my, r * 0.28, r * 0.17, a + Math.PI / 2, 0, TAU), 5, 0.1);
          const tx = -Math.sin(a), ty = Math.cos(a);
          [-7, 0, 7].forEach((u) => {
            const j = P.R(-2, 2);
            P.line(ctx, P.ellipse(mx + tx * u + Math.cos(a) * j, my + ty * u + Math.sin(a) * j, 2.8, 1.7, a), 2.6, 0.3);
          });
        }
      });
    },
    // king oyster mushrooms: thick stems, small domed caps
    kingoyster(ctx, P) {
      [[92, 214, 152, -0.12, 1], [168, 210, 124, 0.22, 0.85]].forEach(([bx, by, h, rot, s]) => {
        const pt = P.frame(bx, by, rot);
        const w0 = 22 * s, w1 = 16 * s, vt = -(h - 16 * s);
        const half = (t) => w0 + (w1 - w0) * t + Math.sin(t * Math.PI) * 3;
        P.line(ctx, P.curve((t) => pt(-half(t), vt * t), 50, 0.8), 6, 0.33);
        P.line(ctx, P.curve((t) => pt(half(t), vt * t), 50, 0.8), 6, 0.33);
        P.line(ctx, P.curve((t) => pt(-w0 + 2 * w0 * t, Math.sin(t * Math.PI) * 7 * s), 24, 0.6), 6, 0.33);
        // fibres down the stem
        [-0.45, 0.1, 0.5].forEach((f) => P.line(ctx, P.curve((t) => pt(f * half(t), vt * 0.9 * t + 6), 30, 0.6), 2.4, 0.14));
        // the cap
        const cr = 31 * s, ry = 24 * s;
        const dome = Array.from({ length: 41 }, (_, i) => { const a = Math.PI + (i / 40) * Math.PI; return pt(Math.cos(a) * cr, vt + Math.sin(a) * ry); });
        P.erase(ctx, P.pathOf(dome));
        P.shade(ctx, P.pathOf(dome), 4.5, 0.15);
        P.line(ctx, P.curve((t) => { const a = Math.PI + t * Math.PI; return pt(Math.cos(a) * cr, vt + Math.sin(a) * ry); }, 60, 0.8), 6, 0.35);
        P.line(ctx, P.curve((t) => pt(-cr + 2 * cr * t, vt + Math.sin(t * Math.PI) * 7 * s), 30, 0.6), 5, 0.3);
        // gills, running down into the stem
        for (let k = 1; k < 7; k++) {
          const u = -cr + (k / 7) * 2 * cr;
          P.line(ctx, P.curve((t) => pt(u + (u * 0.45 - u) * t, vt + Math.sin((k / 7) * Math.PI) * 7 * s + t * 12 * s), 8, 0.3), 2.4, 0.2);
        }
      });
    },
    // baby corn: a little rounded cob, bumpy along its sides, with rows of
    // tiny kernels
    babycorn(ctx, P) {
      [[44, 200, -1.0, 150], [104, 214, -0.55, 128]].forEach(([bx, by, ang, L]) => {
        const pt = P.frame(bx, by, ang);
        const W = (u) => { const q = Math.min(1, u / L); return 15.5 * Math.sqrt(Math.max(0, 1 - Math.pow(q, 3))) * (1 - 0.42 * q); };
        const Wb = (u) => W(u) + (u < L - 6 ? 0.9 * Math.abs(Math.sin(u * 0.6)) : 0);
        const edge = (t) => (t < 0.5 ? pt(t * 2 * L, -Wb(t * 2 * L)) : pt((2 - t * 2) * L, Wb((2 - t * 2) * L)));
        const outline = Array.from({ length: 81 }, (_, i) => edge(i / 80));
        P.erase(ctx, P.pathOf(outline));
        P.tone(ctx, () => { const u = P.R(0, L), v = P.R(-1, 1) * W(u), [x, y] = pt(u, v); return [x, y, 0.1 + 0.6 * Math.max(0, v / 16)]; }, 3000, 0.3);
        P.line(ctx, P.curve(edge, 140, 0.5), 5.5, 0.34);
        // the cut end
        P.line(ctx, P.curve((t) => { const a = t * TAU; return pt(Math.cos(a) * 4, Math.sin(a) * W(0)); }, 40, 0.4), 4.5, 0.3);
        // kernels: little bumps, row after row, each row tucked between the last
        let row = 0;
        for (let u = 9; u < L - 9; u += 8.5, row++) {
          const w = W(u) - 1.5, n = Math.max(2, Math.round((2 * w) / 7.5));
          for (let j = 0; j < n; j++) {
            const v = -w + ((j + 0.5 + (row % 2) * 0.5) * 2 * w) / n;
            if (Math.abs(v) > w - 1.5) continue;
            const r = Math.min(3.4, w / n);
            P.line(ctx, P.curve((t) => { const a = -Math.PI / 2 + t * Math.PI; return pt(u + Math.cos(a) * 3.4, v + Math.sin(a) * r); }, 8, 0.2), 2.2, 0.22);
          }
        }
      });
    },
    // chewy rice cake slices: ovals, with their thickness showing
    ricecake(ctx, P) {
      [[70, 80, 0.3], [150, 66, -0.4], [112, 128, 0.1], [182, 148, 0.5], [62, 172, -0.2], [132, 196, 0.25]].forEach(([x, y, rot]) => {
        const rx = 27, ry = 15, d = 8;
        const at = (a) => { const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; return [x + ex * Math.cos(rot) - ey * Math.sin(rot), y + ex * Math.sin(rot) + ey * Math.cos(rot)]; };
        // the lower half of the rim (where the side shows)
        let a0 = Math.atan2(-ry * Math.sin(rot), rx * Math.cos(rot));
        if (at(a0 + Math.PI / 2)[1] < y) a0 += Math.PI;
        const low = Array.from({ length: 31 }, (_, i) => at(a0 + (i / 30) * Math.PI));
        const side = low.map(([px, py]) => [px, py + d]).reverse();
        P.shade(ctx, P.pathOf(low.concat(side)), 3.5, 0.15);
        P.line(ctx, P.ellipse(x, y, rx, ry, rot), 5.5, 0.34);
        P.line(ctx, P.curve((t) => { const [px, py] = at(a0 + t * Math.PI); return [px, py + d]; }, 40, 0.6), 5, 0.3);
        [low[0], low[30]].forEach(([px, py]) => P.line(ctx, P.curve((t) => [px, py + t * d], 6, 0.2), 4.5, 0.3));
      });
    },
    // fish balls
    fishball(ctx, P) {
      [[118, 90, 33], [80, 140, 34], [152, 158, 32]].forEach(([x, y, r]) => {
        P.erase(ctx, (c) => c.ellipse(x, y, r + 2, r * 0.95 + 2, 0, 0, TAU));
        P.shade(ctx, (c) => c.ellipse(x + r * 0.18, y + r * 0.2, r * 0.78, r * 0.72, 0, 0, TAU), 5, 0.12);
        P.line(ctx, P.ellipse(x, y, r, r * 0.95, P.R(0, 3)), 6, 0.35);
        P.line(ctx, P.ellipse(x - r * 0.3, y - r * 0.34, r * 0.32, r * 0.2, -0.6, 0.55, 0.95), 3, 0.2);
      });
    },
    // a slice of naruto fish cake: frilly edge, swirl in the middle
    naruto(ctx, P) {
      [[92, 98, 52, 0], [166, 166, 44, 1]].forEach(([x, y, r, ph]) => {
        P.erase(ctx, (c) => c.ellipse(x, y, r + 2, r * 0.92 + 2, 0, 0, TAU));
        P.line(ctx, P.curve((t) => {
          const a = t * TAU, tooth = Math.abs(((t * 26) % 1) * 2 - 1), rr = r - 5 * tooth;
          return [x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.92];
        }, 300, 0.4), 5, 0.34);
        P.line(ctx, P.ellipse(x, y, r - 11, (r - 11) * 0.92), 3, 0.16);
        const sp = (off) => (t) => { const a = t * 2.3 * TAU + ph, rr = 3 + t * r * 0.6 + off; return [x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.92]; };
        P.line(ctx, P.curve(sp(0), 220, 0.5), 6, 0.34);
        P.line(ctx, P.curve(sp(5), 220, 0.5), 4, 0.2);
      });
    },
    // paper-thin slices of beef (hotpot!), with streaks of fat
    beef(ctx, P) {
      [[116, 84, 0.18, 96, 32], [124, 160, -0.12, 100, 34]].forEach(([x, y, rot, rx, ry]) => {
        const pt = P.frame(x, y, rot), ph = P.R(0, 6);
        const edge = (a) => { const k = 1 + 0.05 * Math.sin(3 * a + ph) + 0.03 * Math.sin(9 * a); return pt(Math.cos(a) * rx * k, Math.sin(a) * ry * k); };
        const outline = Array.from({ length: 81 }, (_, i) => edge((i / 80) * TAU));
        P.erase(ctx, P.pathOf(outline));
        P.shade(ctx, P.pathOf(outline), 4.5, 0.15);
        [-0.38, 0.05, 0.42].forEach((v0, i) => {
          const p2 = P.R(0, 6), span = 0.62 - Math.abs(v0) * 0.3;
          P.band(ctx, (t) => pt(-rx * span + 2 * rx * span * t, ry * v0 + Math.sin(t * TAU + p2) * 5), (t) => 1.5 + Math.sin(t * Math.PI) * 2, 2.6, 0.2, { rub: true });
        });
        P.line(ctx, P.curve((t) => edge(t * TAU), 120, 0.8), 6, 0.35);
      });
    },
    // a curled-up shrimp
    shrimp(ctx, P) {
      const cx = 118, cy = 116, R0 = 56, a0 = -2.5, a1 = 1.55;
      const f = (t) => { const a = a0 + (a1 - a0) * t; return [cx + Math.cos(a) * R0, cy + Math.sin(a) * R0]; };
      const half = (t) => 7 + 19 * Math.pow(1 - t, 0.8);
      // the tail fan
      const [tx, ty] = f(1), ta = a1 + Math.PI / 2;
      [-0.5, 0, 0.5].forEach((d) => {
        const a = ta + d, mx = tx + Math.cos(a) * 16, my = ty + Math.sin(a) * 16;
        P.line(ctx, P.ellipse(mx, my, 16, 7, a), 4.5, 0.3);
      });
      const at = P.band(ctx, f, half, 6, 0.35, { rub: true, caps: "start" });
      // shell segments
      for (let t = 0.3; t < 0.95; t += 0.1) {
        P.line(ctx, P.curve((u) => { const s = -1 + 2 * u, [x, y, dx, dy, h] = at(t, s); const b = Math.sqrt(1 - s * s) * h * 0.25; return [x + dx * b, y + dy * b]; }, 16, 0.4), 3.5, 0.24);
      }
      // the head: an eye, and long feelers
      const [ex, ey] = at(0.08, -0.35);
      P.line(ctx, P.ellipse(ex, ey, 3.5, 3.5), 4.5, 0.42);
      const [hx, hy] = at(0, 0);
      P.line(ctx, P.curve((t) => [hx - t * 50, hy - t * 40 - Math.sin(t * Math.PI) * 18], 30, 0.6), 2.6, 0.24);
      P.line(ctx, P.curve((t) => [hx - t * 16, hy - t * 64 + Math.sin(t * Math.PI) * 10], 30, 0.6), 2.6, 0.24);
      // little legs, on the inside of the curl
      for (let t = 0.16; t < 0.62; t += 0.09) {
        const [x, y] = at(t, 1);
        P.line(ctx, P.curve((u) => [x + (cx - x) * 0.18 * u, y + (cy - y) * 0.18 * u + u * 3], 8, 0.3), 2.6, 0.24);
      }
    },
    // lotus root slices, with their ring of holes
    lotus(ctx, P) {
      [[94, 98, 58], [170, 170, 42]].forEach(([x, y, r]) => {
        const holes = [[0, 0, r * 0.16]];
        for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + P.R(-0.1, 0.1); holes.push([Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, r * P.R(0.15, 0.19)]); }
        P.shade(ctx, (c) => {
          c.ellipse(x, y, r * 0.95, r * 0.88, 0, 0, TAU);
          holes.forEach(([hx, hy, hr]) => { c.moveTo(x + hx + hr, y + hy); c.ellipse(x + hx, y + hy, hr, hr * 0.85, 0, 0, TAU, true); });
        }, 6, 0.1);
        P.line(ctx, P.curve((t) => { const a = t * TAU, rr = r * (1 + 0.03 * Math.sin(a * 7)); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.92]; }, 120, 0.8), 6, 0.35);
        P.line(ctx, P.ellipse(x, y, r * 0.86, r * 0.8), 3, 0.15);
        holes.forEach(([hx, hy, hr]) => P.line(ctx, P.ellipse(x + hx, y + hy, hr, hr * 0.85, P.R(0, 3)), 5, 0.34));
      });
    },
    // sheets of nori, dark and papery
    nori(ctx, P) {
      [[98, 100, 108, 138, -0.2], [150, 142, 98, 128, 0.25]].forEach(([x, y, w, h, rot]) => {
        const pt = P.frame(x, y, rot);
        const corners = [pt(-w / 2, -h / 2), pt(w / 2, -h / 2), pt(w / 2, h / 2), pt(-w / 2, h / 2)];
        P.erase(ctx, P.pathOf(corners));
        P.shade(ctx, P.pathOf(corners), 4, 0.2);
        P.shade(ctx, P.pathOf(corners), 6, 0.12, -90);
        P.line(ctx, P.loop(corners, 1.2), 6, 0.36);
      });
    }
  };

  // Not a topping: the chili that sits beside "i dare you to eat this chili".
  const EXTRA = {
    chili(ctx, P) {
      pepper(ctx, P, 52, 52, 0.95, 1.05, -1);
    },
    // A drop (soy sauce, lime juice) falling into the soup: point up,
    // round below, a soft shadow on one side and a little shine.
    drop(ctx, P) {
      const pt = (th) => { const x = 62 * Math.sin(th) * Math.pow(Math.sin(th / 2), 1.3), y = -96 * Math.cos(th); return [120 + x, 140 + y * 0.82]; };
      const outline = Array.from({ length: 61 }, (_, i) => pt((i / 60) * TAU));
      ctx.save(); ctx.beginPath(); P.pathOf(outline)(ctx); ctx.clip();
      P.tone(ctx, () => { const x = P.R(55, 185), y = P.R(40, 230); return [x, y, 0.3 + 0.6 * Math.max(0, (x - 110) / 70)]; }, 9000, 0.42);
      ctx.restore();
      P.line(ctx, P.curve((t) => pt(t * TAU), 90, 0.8), 9, 0.42);
      P.line(ctx, P.ellipse(98, 168, 14, 22, 0.25, 0.55, 0.85), 5, 0.24);
    },
    // A little curved arrow (for "click me" at the table), its point
    // at the bottom right.
    arrow(ctx, P) {
      const { A, C, E } = ARROW;
      const f = (t) => { const u = 1 - t; return [u * u * A[0] + 2 * u * t * C[0] + t * t * E[0], u * u * A[1] + 2 * u * t * C[1] + t * t * E[1]]; };
      P.line(ctx, P.curve(f, 80, 1), 12, 0.48);
      let dx = E[0] - C[0], dy = E[1] - C[1]; const d = Math.hypot(dx, dy); dx /= d; dy /= d;
      [0.5, -0.5].forEach((a) => {
        const bx = -(dx * Math.cos(a) - dy * Math.sin(a)), by = -(dx * Math.sin(a) + dy * Math.cos(a));
        P.line(ctx, P.curve((t) => [E[0] + bx * 34 * t, E[1] + by * 34 * t], 14, 0.6), 12, 0.48);
      });
    },
    // A thin squirt of sriracha: a wavering stream, rounded at the ends.
    squirt(ctx, P) {
      const f = (t) => [120 + Math.sin(t * 9 + 1) * 3 + Math.sin(t * 23) * 1.2, 4 + t * 232];
      const half = (t) => 6.5 - t * 1.8;
      const at = P.along(f, half);
      P.tone(ctx, () => { const t = P.R(0, 1), s = P.R(-1, 1), [x, y] = at(t, s); return [x, y, 0.35 + 0.6 * Math.max(0, s)]; }, 5000, 0.5);
      P.band(ctx, f, half, 4.5, 0.4);
    }
  };

  function draw(id, fn) {
    if (art[id]) return art[id];
    const c = document.createElement("canvas");
    c.width = c.height = SIZE * 2;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);
    let seed = 0;
    for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    fn(ctx, pencilKit(seed + 7));
    if (NO_TRIM[id]) { art[id] = c.toDataURL("image/png"); return art[id]; }
    // Trim to the pencil marks and centre them in a square, so every
    // drawing fills its spot on the shelf the same way.
    const px = ctx.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      if (px[(y * c.width + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    const side = Math.max(x1 - x0, y1 - y0) + 24;
    const out = document.createElement("canvas");
    out.width = out.height = side;
    out.getContext("2d").drawImage(c, x0, y0, x1 - x0 + 1, y1 - y0 + 1, (side - (x1 - x0)) / 2, (side - (y1 - y0)) / 2, x1 - x0 + 1, y1 - y0 + 1);
    art[id] = out.toDataURL("image/png");
    return art[id];
  }

  // Draw one topping (once) and hand back its picture.
  S.kitchenArt = (id) => draw(id, DRAW[id] || EXTRA[id]);
  S.kitchenArt.ids = Object.keys(DRAW);
  S.kitchenArt.arrowCurve = ARROW;
  S.kitchenArt.SIZE = SIZE;
})(window.Soup);

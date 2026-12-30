// Runs the 2D film's own code (film/arc2.js) against a sheet that records marks instead of painting them,
// and writes choreography.json: what every drawing of the film does, in mm on the 240x135 sheet.
// The 3D film takes its cuts, lettering, rain, snow, bee, tentacles ... from here, so the two stay in step.
import { createRequire } from 'module';
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url), here = path.dirname(fileURLToPath(import.meta.url));
const DK = globalThis.DrawKit = require(path.join(here, '../engine/drawkit.js'));
const piece = require(path.join(here, '../film/arc2.js'));
const KEEP_CACHED = new Set(['moon', 'igloo', 'pebble']);     // worlds whose still marks (stars, the vein) are reused
const r2 = (v) => Math.round(v * 1000) / 1000;

function recorder(seed, keepCached) {
  const ops = []; let cached = false, reveal = null, marks = 0, counting = false;
  const push = (op) => {
    if (cached && !keepCached) return;
    const i = marks++; if (counting) return;
    if (reveal) {
      const rel = i - reveal.base; if (rel > reveal.count) return;
      if (rel === reveal.count) { if (!op.pts || reveal.frac <= 0) return; op.pts = cut(op.pts, reveal.frac); if (op.pts.length < 2) return; }
    }
    if (cached) op.cached = 1; op.pts = op.pts.map((p) => p.map(r2)); ops.push(op);
  };
  const cut = (pts, f) => {
    const L = DK.geom.length(pts) * f; let a = 0; const o = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (a + d >= L) { const k = d ? (L - a) / d : 0; o.push([0, 1].map((j) => pts[i - 1][j] + (pts[i][j] - pts[i - 1][j]) * k)); break; }
      a += d; o.push(pts[i]);
    }
    return o;
  };
  const tool = (kind, o = {}) => {
    const base = { kind, color: o.color, w: o.width ?? o.nib, ...(o.boil === .35 ? { text: 1 } : {}) };
    const T = { S,
      stroke: (pts, q = {}) => push({ ...base, m: 'stroke', pts, p: q.pressure }),
      line: (a, b, q = {}) => push({ ...base, m: 'stroke', pts: [a, b], p: q.pressure }),
      loop: (pts) => push({ ...base, m: 'loop', pts }), fill: (pts) => push({ ...base, m: 'fill', pts }),
      dot: (p, q = {}) => push({ ...base, m: 'dot', pts: [p], size: q.size }),
      ellipse: (c, rx, ry) => push({ ...base, m: 'ellipse', pts: [c], r: [rx, ry] }),
    };
    return new Proxy(T, { get: (t, k) => t[k] || (() => {}) });
  };
  const S = {
    w: 240, h: 135, boilKey: 0, rng: (...k) => DK.rng(seed, 'design', ...k), tool,
    cached: (k, fn) => { cached = true; try { fn(S); } finally { cached = false; } },
    drawOn: (k, p, fn) => {
      const m0 = marks; counting = true; fn(S); counting = false; const total = marks - m0; marks = m0;
      const pos = Math.max(0, Math.min(1, p)) * total;
      if (p < 1) reveal = { base: marks, count: Math.floor(pos), frac: pos - Math.floor(pos) };
      fn(S); reveal = null;
    },
  };
  return { S, ops };
}

const fps = piece.fps, frames = [], drawings = []; let f0 = 0, last = '';
piece.shots.forEach((s, shot) => {
  const n = Math.round(s.dur * fps), key = s.key.replace(/\d+$/, '');
  for (let i = 0; i < n; i++) {
    // the end is timed on ones, everything else on twos, as in the 2D film
    const step = Math.floor(i / 2), id = key === 'end' ? `${shot}:${i}` : `${shot}:${step}`;
    if (id !== last) {
      const R = recorder(piece.sheet.seed + ':' + s.key, KEEP_CACHED.has(key));
      s.draw(R.S, { t: step * 2 / fps, step, raw: i / fps, fps, boilKey: step % 3 });
      const ops = JSON.stringify(R.ops), prev = drawings.at(-1);
      if (key === 'end' && prev?.key === key && JSON.stringify(prev.ops) === ops) { /* a hold: reuse the drawing */ }
      else drawings.push({ shot, key, step, t: r2(key === 'end' ? i / fps : step * 2 / fps), frame: f0 + i, ops: R.ops });
      last = id;
    }
    frames.push(drawings.length - 1);
  }
  f0 += n;
});
fs.writeFileSync(path.join(here, 'choreography.json'), JSON.stringify({ fps, frames, drawings, BOX: DK.BOX, PAPERS: Object.fromEntries(Object.entries(DK.PAPERS).map(([k, v]) => [k, v.base])), papers: piece.shots.map((s) => s.paper) }));
console.log(frames.length, 'frames,', drawings.length, 'drawings');

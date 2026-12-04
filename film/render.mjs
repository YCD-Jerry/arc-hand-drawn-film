// Multi-shot renderer: each shot gets its own sheet (its own paper), frames piped to ffmpeg.
//   node render.mjs arc2.js [--ppm n] [--times a,b,c] [--out dir]
import { createRequire } from 'module';
import path from 'path'; import fs from 'fs'; import os from 'os';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const ENG = path.join(here, '..', 'engine', 'drawkit.js');
const DK = require(ENG); globalThis.DrawKit = DK;
const argv = process.argv.slice(2);
const file = argv.find((a) => /\.c?js$/.test(a));
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const piece = require(path.resolve(file));
const name = path.basename(file).replace(/\.c?js$/, '');
const out = path.resolve(arg('out', path.join(path.dirname(path.resolve(file)), 'out')));
fs.mkdirSync(out, { recursive: true });
const ppm = +arg('ppm', piece.sheet.ppm), fps = piece.fps;
let acc = 0; const shots = piece.shots.map((s) => { const o = { ...s, start: acc }; acc += s.dur; return o; });
const duration = acc;
const films = new Map();
function filmFor(i) {
  if (!films.has(i)) {
    for (const k of [...films.keys()]) if (k !== i) films.delete(k);
    const s = shots[i];
    films.set(i, DK.film({ ...piece.sheet, ppm, paper: s.paper, seed: piece.sheet.seed + ':' + s.key, fps, duration: s.dur, boil: s.boil ?? piece.boil ?? 0.6 }));
  }
  return films.get(i);
}
function frame(t) {
  let i = shots.findIndex((s) => t < s.start + s.dur - 1e-9); if (i < 0) i = shots.length - 1;
  const s = shots[i], F = filmFor(i);
  return { S: F.draw(t - s.start, (S, f) => s.draw(S, { ...f, DK, global: t })), step: i * 100000 + F.step(t - s.start) };
}
function toRGB(S) { const n = S.W * S.H * 3, b = Buffer.allocUnsafe(n), rgb = S.rgb; for (let i = 0; i < n; i++) { const v = rgb[i]; b[i] = v <= 0 ? 0 : v >= 255 ? 255 : (v + 0.5) | 0; } return b; }
console.log('duration', duration.toFixed(3), 's;', shots.map((s) => s.key + '@' + s.start.toFixed(2)).join(' '));
const times = arg('times');
if (times) {
  const ts = times.split(',').flatMap((x) => x === 'shots' ? shots.map((s) => s.start + s.dur * 0.6).concat([16.3, 17.8, 19.5, 20.0]) : [Number(x)]), files = [];
  for (const t of ts) { const t0 = Date.now(), { S } = frame(t), f = path.join(out, `${name}-t${t.toFixed(2)}.png`); S.save(f); files.push(f); console.log(f, ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
  if (files.length > 1) {
    const cols = Math.min(+(arg('cols', 4)), files.length), W0 = 480, H0 = 270;
    const lay = files.map((_, i) => `${(i % cols) * W0}_${Math.floor(i / cols) * H0}`).join('|');
    const sc = files.map((_, i) => `[${i}:v]scale=${W0}:${H0}[s${i}]`).join(';');
    spawnSync('ffmpeg', ['-loglevel', 'error', '-y', ...files.flatMap((f) => ['-i', f]), '-filter_complex', `${sc};${files.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${files.length}:layout=${lay}:fill=0x222222`, '-frames:v', '1', path.join(out, name + '-sheet.png')], { stdio: 'inherit' });
    console.log(path.join(out, name + '-sheet.png'));
  }
} else {
  const n = Math.round(duration * fps), f = path.join(out, name + '.mp4'), t0 = Date.now();
  const S0 = frame(0).S;
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${S0.W}x${S0.H}`, '-r', String(fps), '-i', '-',
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'slow', '-movflags', '+faststart', f], { stdio: ['pipe', 'inherit', 'inherit'] });
  let last = -1, buf = null;
  for (let i = 0; i < n; i++) {
    const t = i / fps, r = frame(t);
    if (r.step !== last) { buf = toRGB(r.S); last = r.step; }
    if (!ff.stdin.write(buf)) await new Promise((res) => ff.stdin.once('drain', res));
    if (i % fps === 0) process.stdout.write(`\r${t.toFixed(1)} / ${duration.toFixed(1)} s  ${((Date.now() - t0) / 1000).toFixed(0)}s   `);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  console.log('\n' + f, n, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's');
}

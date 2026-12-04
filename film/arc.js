// ── film: arc (an original hand-drawn launch short for Claude Opus 5.5) ─────────────────────────────────────────
// BRIEF
//   GOAL      : the viewer feels "there is always more past this edge", calm, then a quiet arrival on the name.
//   OUTPUT    : drawn-in-code multi-shot film, 1920x1080 (240x135 mm at ppm 8), 24 fps on twos, MP4.
//   TIME      : 14.22 s = 341 frames; no loop; silent.
//   FIXED     : one arc, always the same circle (centre 120,224 mm, r 150 mm, crown at y 74) = the top edge
//               of every subject. VARIED: the world, the tool and the paper change on every cut.
//   SHOTS     : cut lengths accelerate (1.50 1.00 .83 .67 .58 .50 .50 .42 .42 .33 .33 .33 s), hard cuts,
//               then the name is written by hand and held ~3.8 s.
//               1 graphite line, hotpress  2 hill + lone tree, charcoal on toned paper  3 moon limb, pastel on navy
//               4 egg, graphite on cartridge  5 dandelion clock, fineliner on ivory  6 whale's back, pastel on teal
//               7 stone arch, marker + ballpoint on newsprint  8 umbrella in rain, crayon + gel on sky-blue
//               9 observatory dome elevation, colerase + graphite on graph  10 tortoise shell, oil pastel on kraft
//               11 a child's hill, wax crayon on cartridge  12 a tangerine, oil pastel + ballpoint on cream
//               13 the arc again in graphite on cream, "Claude" in pencil, "Opus 5.5" in ink, hold.
//   COLOUR    : cold to warm. SAVED accent = tangerine, only in shot 12 and the dot of "5.5".
//   KEEP      : arc geometry; text never moves while read; nothing resembles Anthropic's marks.
//   BANNED    : spark/asterisk marks, logos, gradients/blur/filters, typeset fonts, dissolves, made-up taglines.
const CX = 120, CY = 224, RR = 150;
const arcY = (x) => CY - Math.sqrt(Math.max(0, RR * RR - (x - CX) * (x - CX)));
const arcPts = (x0 = -6, x1 = 246, step = 3, off = 0) => { const o = []; for (let x = x0; x <= x1 + 1e-6; x += step) { const a = Math.atan2(arcY(x) - CY, x - CX); o.push([CX + (RR + off) * Math.cos(a), CY + (RR + off) * Math.sin(a)]); } return o; };
const below = (off = 0, bottom = 141) => { const p = arcPts(-8, 248, 3, off); return [...p, [248, bottom], [-8, bottom]]; };
const above = (off = 0) => { const p = arcPts(-8, 248, 3, off); return [[-8, -6], [248, -6], ...p.reverse()]; };
const shadeSide = (xTop, xBot, bow) => { const o = arcPts(xTop, 248, 3); o.push([248, 141]); const y0 = arcY(xTop); for (let i = 0; i <= 16; i++) { const s = i / 16; o.push([xBot + (xTop - xBot) * s + bow * Math.sin(Math.PI * s), 141 - (141 - y0) * s]); } return o; };
const polar = (ang, r) => [CX + r * Math.cos(ang), CY + r * Math.sin(ang)];
const A0 = -Math.PI / 2 - 0.98, A1 = -Math.PI / 2 + 0.98;           // angles where the arc leaves the frame

// ── hand lettering: single-stroke glyphs in em units (cap height 1, baseline 0, y down negative = up) ──────────
const GL = {
  O: { w: .86, s: [[[.47, -1], [.2, -.92], [.05, -.62], [.07, -.28], [.25, -.03], [.5, 0], [.74, -.14], [.84, -.46], [.76, -.8], [.56, -.98], [.36, -.99]]] },
  p: { w: .64, s: [[[.02, -.6], [.1, -.66], [.11, -.3], [.11, .34]], [[.04, .34], [.2, .34]], [[.11, -.48], [.26, -.65], [.46, -.62], [.57, -.38], [.5, -.1], [.32, 0], [.12, -.08]]] },
  u: { w: .64, s: [[[.0, -.6], [.07, -.66], [.07, -.2], [.16, -.03], [.32, 0], [.47, -.12]], [[.5, -.66], [.5, -.12], [.53, -.01], [.61, -.04]]] },
  s: { w: .5, s: [[[.42, -.6], [.27, -.67], [.1, -.62], [.07, -.47], [.2, -.37], [.37, -.29], [.44, -.15], [.33, -.02], [.14, -.01], [.03, -.1]]] },
  5: { w: .6, s: [[[.15, -1], [.5, -1.01]], [[.15, -1], [.11, -.56]], [[.11, -.56], [.3, -.63], [.49, -.54], [.55, -.3], [.44, -.07], [.25, .0], [.05, -.08]]] },
  '.': { w: .26, dot: [.1, -.05] },
  C: { w: .8, s: [[[.73, -.84], [.55, -.99], [.3, -.96], [.1, -.78], [.04, -.48], [.13, -.18], [.36, -.01], [.58, -.02], [.74, -.15]]] },
  l: { w: .26, s: [[[.0, -.98], [.08, -1.04], [.08, -.12], [.12, -.01], [.2, -.03]]] },
  a: { w: .62, s: [[[.45, -.53], [.3, -.66], [.12, -.58], [.04, -.32], [.12, -.06], [.28, -.01], [.45, -.17]], [[.47, -.66], [.47, -.12], [.5, -.01], [.59, -.04]]] },
  d: { w: .62, s: [[[.45, -.53], [.3, -.66], [.12, -.58], [.04, -.32], [.12, -.06], [.28, -.01], [.45, -.17]], [[.39, -.98], [.47, -1.04], [.47, -.12], [.5, -.01], [.59, -.04]]] },
  e: { w: .56, s: [[[.07, -.33], [.47, -.38], [.42, -.57], [.27, -.66], [.1, -.56], [.04, -.3], [.14, -.06], [.32, -.01], [.49, -.13]]] },
  ' ': { w: .34 },
};
const measure = (str, k = .1) => [...str].reduce((a, c) => a + GL[c].w + k, -k);
// returns a function that writes str: strokes in order; downstrokes doubled for a pen-held-at-an-angle contrast
function lettering(S, str, x, base, size, o) {
  const G = DrawKit.geom; let cx = x;
  const out = [];
  for (const c of str) {
    const g = GL[c];
    if (g.s) for (const st of g.s) out.push({ pts: G.spline(st.map(([u, v]) => [cx + u * size, base + v * size]), size * .03) });
    if (g.dot) out.push({ dot: [cx + g.dot[0] * size, base + g.dot[1] * size], i: !!g.idot });
    cx += (g.w + (o.track ?? .1)) * size;
  }
  return () => {
    const pen = o.pen, fat = o.fat;
    for (const s of out) {
      if (s.dot) { (s.i ? o.idot : o.dot)(s.dot); continue; }
      pen.stroke(s.pts, { pressure: o.pressure ?? .8, profile: 'swell', smooth: .35 });
      if (!fat) continue;
      // thicken the parts that travel downward (and a little to the left), like a broad nib
      let run = [];
      const flush = () => { if (run.length > 3) fat.stroke(run.map(([px, py]) => [px + o.fatDx, py]), { pressure: o.fatP ?? .7, profile: 'swell' }); run = []; };
      for (let i = 1; i < s.pts.length; i++) {
        const [x0, y0] = s.pts[i - 1], [x1, y1] = s.pts[i], dy = y1 - y0, dx = x1 - x0;
        if (dy > Math.abs(dx) * .55) { if (!run.length) run.push(s.pts[i - 1]); run.push(s.pts[i]); } else flush();
      }
      flush();
    }
  };
}

const T12 = (n) => n / 12;
module.exports = {
  title: 'arc',
  caption: 'there is always a little more past the edge',
  kind: 'film', fps: 24, boil: .55,
  sheet: { w: 240, h: 135, ppm: 8, seed: 'arc-opus' },
  shots: [
    // 1 ─ the line: graphite on hotpress, drawn on in one breath ─────────────────────────────────────────────
    { key: 'line', dur: T12(18), paper: 'hotpress', draw(S, f) {
      const { seg, ease } = DrawKit, lt = f.t;
      const g = S.tool('graphite', { grade: '2B' }), g2 = S.tool('graphite', { grade: '4B' });
      const P = arcPts(-6, 246, 2);
      S.drawOn('line', .04 + .96 * seg(lt, 0, 1.05, ease.inOut), () => {
        g.stroke(P.slice(0, 60), { pressure: .75, profile: 'taper', smooth: .5 });
        g2.stroke(P.slice(54), { pressure: .78, profile: 'taper', smooth: .5 });
      });
      // the hand goes over the crown once more, lightly
      S.drawOn('restate', seg(lt, .95, 1.35, ease.out), () => g.stroke(arcPts(92, 160, 2, -.35), { pressure: .3, profile: 'taper' }));
    } },

    // 2 ─ a hill at dusk with one tree: charcoal and soft pastel on toned paper ───────────────────────────────
    { key: 'hill', dur: T12(12), paper: 'toned-warm', draw(S) {
      const { kit, BOX, geom: G } = DrawKit;
      S.cached('hill', () => {
        kit.bands(S, -6, 246, [{ y0: -4, y1: 30, color: BOX.stone, p: .35, w: 7 }, { y0: 30, y1: 62, color: BOX.blush, p: .32, w: 7 }, { y0: 58, y1: 82, color: BOX.ivory, p: .45, w: 7 }], { kind: 'pastel' });
        const ch = S.tool('charcoal', { side: true, sideWidth: 9 });
        ch.fill(below(0), { angle: 8, pressure: .62 });
        S.tool('charcoal', { side: true, sideWidth: 7 }).fill(below(0), { angle: -16, pressure: .42 });
        S.tool('charcoal', { width: 1.6 }).stroke(arcPts(-6, 246, 2), { pressure: .8, smooth: .5 });
        kit.bands(S, -6, 246, [{ y0: 112, y1: 140, color: BOX.charcoal, p: .5, w: 8 }], { kind: 'charcoal' });
        // the tree, just right of the crown, standing on the line
        const tx = 141, ty = arcY(141) + .4, cw = S.tool('charcoal', { width: 1.4 });
        cw.stroke([[tx, ty], [tx + .2, ty - 5], [tx - .4, ty - 9]], { pressure: .9 });
        cw.stroke([[tx + .1, ty - 4.5], [tx + 2.6, ty - 7.5]], { pressure: .7 });
        S.tool('charcoal', { width: 1.3 }).scumble(G.blob([tx - .2, ty - 12], 6.5, 4.6, S.rng('tree'), { wob: .22 }), { pitch: 1, pressure: .75 });
        S.tool('charcoal', { width: 1 }).scumble(G.blob([tx + 1.2, ty - 11], 4, 3, S.rng('tree2')), { pitch: .8, pressure: .85 });
        // a lit edge along the hill, pastel, from the low sun on the left
        S.tool('pastel', { color: BOX.peach, width: 1.2 }).contour(arcPts(30, 120, 2, .4), { run: 16, gap: 6, pressure: .45 });
      });
    } },

    // 3 ─ the moon's limb: soft pastel and white gel on navy ──────────────────────────────────────────────────
    { key: 'moon', dur: T12(10), paper: 'navy', draw(S) {
      const { kit, BOX, geom: G } = DrawKit;
      S.cached('moon', () => {
                const body = below(0);
        kit.coat(S, body, BOX.stone, { width: 5, pressure: .8 });
        kit.lay(S, body, [BOX.mist, BOX.ivory, BOX.white], { kind: 'pastel', angle: 12, width: 6, ps: [.6, .45, .3] });
        // terminator: the lower right falls into shade
        S.tool('pastel', { color: BOX.slate, width: 6 }).fill(shadeSide(168, 120, 26), { angle: -30, pressure: .5 });
        S.tool('pastel', { color: BOX.ink, width: 6 }).fill(shadeSide(196, 168, 14), { angle: 40, pressure: .55 });
        S.tool('pastel', { color: BOX.white, width: 2 }).stroke(arcPts(30, 200, 2, -1), { pressure: .75, smooth: .5 });
        // craters, flattened as they near the limb
        const R = S.rng('craters');
        for (let i = 0; i < 17; i++) {
          const x = R.range(4, 236), ytop = arcY(x), y = R.range(ytop + 6, 134); if (y > 136) continue;
          const depth = (y - ytop) / 50, r = R.range(2, 7) * (.6 + depth * .5), sq = Math.min(1, .22 + depth * .6);
          S.tool('pastel', { color: BOX.ash, width: 1.6 }).fill(G.ellipse([x, y], r, r * sq), { angle: 0, pressure: .45 });
          S.tool('pastelpencil', { color: BOX.ivory }).stroke(G.arc([x, y], r, .2, Math.PI * .95, 12, r * sq), { pressure: .55 });
        }
        const gel = S.tool('gel', { color: '#ffffff', nib: .45 });
        kit.stars(gel, above(-3).map(([x, y]) => [x, Math.min(y, 70)]), 46, { size: 1.1 });
      });
    } },

    // 4 ─ an egg: graphite only, on cartridge, light from the upper left ──────────────────────────────────────
    { key: 'egg', dur: T12(8), paper: 'cartridge', draw(S) {
      const { BOX, geom: G } = DrawKit;
      S.cached('egg', () => {
        S.tool('graphite', { grade: '4B' }).tone(above(.6), { value: .5, angle: 35 });
        S.tool('graphite', { grade: '2H' }).tone(below(0), { value: .12, angle: -20 });
        S.tool('graphite', { grade: 'HB' }).tone(shadeSide(150, 104, 30), { value: .22, angle: 60 });
        S.tool('graphite', { grade: 'B' }).tone(shadeSide(178, 140, 22), { value: .3, angle: -10 });
        S.tool('graphite', { grade: 'HB' }).tone(arcPts(-6, 246, 3).concat(arcPts(-6, 246, 3, -2.2).reverse()), { value: .25, angle: 80 });
        S.tool('graphite', { grade: 'HB' }).stipple(below(-2), { density: .25, size: .5, pressure: .4 });
        S.tool('graphite', { grade: 'B' }).contour(arcPts(-6, 246, 2), { run: 40, gap: 3, pressure: .55 });
      });
    } },

    // 5 ─ a dandelion clock: fineliner seeds, colour pencil sky, on ivory ─────────────────────────────────────
    { key: 'dandelion', dur: T12(7), paper: 'ivory', draw(S) {
      const { BOX, geom: G } = DrawKit;
      S.cached('dandelion', () => {
        S.tool('pencil', { color: BOX.sage }).fill(above(-2), { angle: 25, pressure: .3 });
        S.tool('pencil', { color: BOX.mist }).fill(above(-2), { angle: -40, pressure: .3 });
        S.tool('pastel', { color: BOX.ivory, width: 5 }).fill(below(-1).map(([x, y]) => [x, y]), { angle: 10, pressure: .5 });
        const fl = S.tool('fineliner', { nib: .16, color: '#4a4640' }), R = S.rng('seeds');
        for (let i = 0; i < 120; i++) {
          const a = A0 - .05 + (A1 - A0 + .1) * (i + R() * .8) / 120, rTip = RR - 8.5 + R.gauss(0, .7);
          const tip = polar(a, rTip), stem = polar(a, rTip - R.range(14, 22));
          fl.stroke([stem, tip], { pressure: .3 });
          const hair = S.tool('pencil', { color: '#8b857c' });
          for (let k = 0; k < 10; k++) {                                          // the pappus: a little fan of hairs
            const b = a + (k - 4.5) * .26 + R.gauss(0, .06), len = R.range(7, 9), bend = R.gauss(0, .25);
            hair.stroke([tip, [tip[0] + Math.cos(b) * len * .55 + bend, tip[1] + Math.sin(b) * len * .55], [tip[0] + Math.cos(b) * len, tip[1] + Math.sin(b) * len]], { pressure: .17, profile: 'taper' });
          }
          S.tool('pencil', { color: BOX.umber }).stroke([stem, polar(a, rTip - R.range(19, 24))], { pressure: .55, wmul: 1.6 });
        }
        S.tool('pencil', { color: BOX.stone }).stipple(below(-26), { density: .8, size: .6, pressure: .4 });
        S.tool('pencil', { color: BOX.sand }).fill(below(-30), { angle: 70, pressure: .3 });
      });
    } },

    // 6 ─ a whale's back breaking the sea: pastel and gel on teal ─────────────────────────────────────────────
    { key: 'whale', dur: T12(6), paper: 'teal', draw(S, f) {
      const { kit, BOX, geom: G } = DrawKit;
      S.cached('whale', () => {
        kit.bands(S, -6, 246, [{ y0: -4, y1: 44, color: BOX.mist, p: .1, w: 8 }, { y0: 44, y1: 104, color: BOX.lagoon, p: .13, w: 8 }], { kind: 'pastel' });
        const back = below(0, 108);
        kit.lay(S, back, [BOX.charcoal, BOX.slate, BOX.ink], { kind: 'pastel', angle: 6, width: 6, ps: [.85, .4, .5] });
        S.tool('pastel', { color: BOX.mist, width: 2.2 }).stroke(arcPts(40, 190, 2, -1.2), { pressure: .65, smooth: .5 });
        S.tool('pastelpencil', { color: BOX.stone }).stipple(G.rect(60, 92, 60, 12), { density: .5, size: .9, pressure: .6 });
        // the sea in front
        kit.bands(S, -6, 246, [{ y0: 103, y1: 116, color: BOX.lagoon, p: .7, w: 6 }, { y0: 116, y1: 140, color: BOX.navy, p: .7, w: 7 }], { kind: 'pastel' });
        const gl = S.tool('pastel', { color: BOX.mist, width: 1.4 }), R = S.rng('glints');
        for (let i = 0; i < 40; i++) { const x = R.range(-4, 240), y = R.range(106, 136); gl.stroke([[x, y], [x + R.range(4, 12), y + R.gauss(0, .2)]], { pressure: .5 }); }
        S.tool('gel', { color: '#ffffff', nib: .7 }).contour([[20, 104.5], [90, 103.4], [160, 104], [230, 103.2]], { run: 14, gap: 7, pressure: .7 });
      });
      // water running off the back, falling a little each drawing
      const gel = S.tool('gel', { color: '#ffffff', nib: .5 }), R = S.rng('drips');
      for (let i = 0; i < 14; i++) { const x = R.range(30, 210), y0 = arcY(x) + 2 + (R() * 20 + f.t * 30) % 26; gel.stroke([[x, y0], [x + .2, y0 + 2.2]], { pressure: .6 }); }
    } },

    // 7 ─ under a stone arch: grey marker and black ballpoint on newsprint ────────────────────────────────────
    { key: 'bridge', dur: T12(6), paper: 'newsprint', draw(S) {
      const { kit, BOX, geom: G } = DrawKit;
      S.cached('bridge', () => {
        // through the arch: far bank, water
        S.tool('marker', { color: BOX.sage, width: 6 }).fillWith(G.rect(-6, 96, 252, 14), { angle: 0, pressure: .4 });
        S.tool('marker', { color: BOX.mist, width: 6 }).fillWith(G.rect(-6, 110, 252, 30), { angle: 0, pressure: .4 });
        const pen = S.tool('ballpoint', { color: 'black' });
        for (let y = 112; y < 136; y += 3.2) pen.contour([[-4, y], [244, y + .3]], { run: 10, gap: 9, pressure: .3 });
        // the stone face above the intrados
        const face = above(0);
        S.tool('marker', { color: BOX.stone, width: 7 }).fillWith(face, { angle: 0, pressure: .55 });
        S.tool('marker', { color: BOX.ash, width: 5 }).fillWith(G.rect(-6, -6, 252, 18), { angle: 0, pressure: .4 });
        // voussoirs radiating from the arch, coursed stone above
        for (let a = A0 - .02, i = 0; a < A1 + .02; a += .052, i++) pen.line(polar(a, RR + .2), polar(a, RR + 9 + (i % 2) * 2), { pressure: .55 });
        pen.stroke(arcPts(-6, 246, 2, 9.5), { pressure: .35 });
        const R = S.rng('courses');
        for (let y = 14; y < 68; y += 6) {
          pen.contour([[-4, y], [244, y]], { run: 30, gap: 4, pressure: .35 });
          for (let x = (y / 6 % 2) * 7 - 4; x < 244; x += 14 + R.gauss(0, 1)) if (y + 6 < arcY(x) - 9) pen.line([x, y], [x + .2, y + 6], { pressure: .4 });
        }
        pen.hatch(arcPts(-6, 246, 3, 0).concat(arcPts(-6, 246, 3, 4).reverse()), { angle: 60, pitch: .9, pressure: .45 });
        pen.stroke(arcPts(-6, 246, 2), { pressure: .75 });
      });
    } },

    // 8 ─ an umbrella in the rain: wax crayon, blue ballpoint and white gel on sky-blue ───────────────────────
    { key: 'umbrella', dur: T12(5), paper: 'sky-blue', draw(S, f) {
      const { kit, BOX, geom: G } = DrawKit;
      const N = 8, aL = -Math.PI / 2 - .74, aR = -Math.PI / 2 + .74, rimR = RR - 34, rim = [], tipsA = [];
      for (let k = 0; k <= N; k++) { const a = aL + (aR - aL) * k / N; tipsA.push(a); rim.push(polar(a, rimR)); if (k < N) rim.push(polar(a + (aR - aL) / N / 2, rimR + 4.5)); }
      const ys = 141, xs = (k) => polar(tipsA[k], rimR)[0];
      S.cached('umbrella', () => {
        kit.bands(S, -6, 246, [{ y0: -4, y1: 140, color: BOX.mist, p: .35, w: 8 }], { kind: 'crayon' });
        const top = []; for (let k = 0; k <= 40; k++) top.push(polar(aL + (aR - aL) * k / 40, RR));
        S.tool('crayon', { color: BOX.ink, width: 2.2 }).stroke([[CX + .4, 100], [CX + .6, 130], [CX - 1.5, 136], [CX - 6, 134.5]], { pressure: .95 });
        const can = [...top, ...rim.slice().reverse()];
        kit.lay(S, can, [BOX.navy, BOX.dusk, BOX.ink], { angle: 70, width: 4, ps: [.85, .5, .4] });
        const pen = S.tool('ballpoint', { color: 'blue' });
        for (let k = 0; k <= N; k++) { const pts = []; for (let s = 0; s <= 1.0001; s += .1) pts.push(polar(-Math.PI / 2 + (tipsA[k] + Math.PI / 2) * Math.sin(s * Math.PI / 2), RR - (RR - rimR) * s * s)); pen.stroke(pts, { pressure: .5 }); }
        S.tool('crayon', { color: BOX.sky, width: 2 }).stroke(top.slice(4, 22).map(([x, y]) => [x, y + 1.6]), { pressure: .55 });
        pen.stroke(top, { pressure: .6 }); pen.stroke(rim, { pressure: .6 });
        S.tool('crayon', { color: BOX.ink, width: 1.8 }).stroke([[CX, arcY(CX) - 4.5], [CX, arcY(CX) + .5]], { pressure: 1 });
      });
      // rain: short gel strokes falling on the diagonal; a few beads sitting on the cloth
      const gel = S.tool('gel', { color: '#ffffff', nib: .4 }), R = S.rng('rain');
      for (let i = 0; i < 70; i++) {
        const x = R.range(-10, 250), y = (R() * 160 + f.t * 140) % 160 - 10, sl = .3;
        if (y + 6 > arcY(x + 1) && G.inside([x, y + 3], [...rim, ...arcPts(-6, 246, 4).reverse()])) continue;
        gel.stroke([[x, y], [x - 6 * sl, y + 6]], { pressure: .45, profile: 'taper' });
      }
      const B = S.rng('beads'); for (let i = 0; i < 22; i++) { const a = B.range(aL + .05, aR - .05); gel.dot(polar(a, B.range(rimR + 6, RR - 3)), { size: .7 }); }
    } },

    // 9 ─ an observatory dome, an elevation drawing: colerase blue, graphite, red pencil on graph paper ───────
    { key: 'dome', dur: T12(5), paper: 'graph', draw(S) {
      const { BOX, geom: G } = DrawKit;
      S.cached('dome', () => {
        const blue = S.tool('colerase', { color: '#4f86c6' }), gr = S.tool('graphite', { grade: 'HB' }), red = S.tool('pencil', { color: BOX.scarlet });
        blue.ruled([CX, 6], [CX, 134], { pressure: .5 });
        blue.ruled([-4, 118], [244, 118], { pressure: .5 });
        for (const a of [-1.4, -1.0, -.6]) { blue.ruled(polar(-Math.PI / 2 + a * .55, 40), polar(-Math.PI / 2 + a * .55, 175), { pressure: .3 }); blue.ruled(polar(-Math.PI / 2 - a * .55, 40), polar(-Math.PI / 2 - a * .55, 175), { pressure: .3 }); }
        const dome = [...arcPts(-6, 246, 3), [246, 118], [-6, 118]];
        gr.tone(dome, { value: .14, angle: 30 });
        gr.tone([[160, 118], [246, 118], ...arcPts(150, 246, 3).reverse()], { value: .22, angle: -30 });
        // meridians of the dome seen in elevation: half-ellipses from the crown to the base
        { const th0 = Math.asin((CY - 118) / RR); for (const ph of [-1.25, -.85, -.5, -.22, .22, .5, .85, 1.25]) { const pts = []; for (let k = 0; k <= 24; k++) { const th = th0 + (Math.PI / 2 - th0) * k / 24; pts.push([CX + RR * Math.cos(th) * Math.sin(ph), CY - RR * Math.sin(th)]); } gr.stroke(pts, { pressure: .38 }); } }
        // the slit, shut, hatched
        gr.cross([[CX - 8, arcY(CX - 8)], [CX + 8, arcY(CX + 8)], [CX + 8, 118], [CX - 8, 118]], { angle: 80, pitch: 1.1, pressure: .45 });
        gr.stroke(arcPts(-6, 246, 2), { pressure: .75 });
        gr.ruled([-6, 118], [246, 118], { pressure: .7 });
        gr.tone(G.rect(-6, 118, 252, 22), { value: .4, angle: 10 });
        // red pencil: a radius arrow and the crown mark (no lettering)
        red.ruled([CX, 132], polar(-Math.PI / 2 - .5, RR), { pressure: .55 });
        const tip = polar(-Math.PI / 2 - .5, RR), back = polar(-Math.PI / 2 - .5, RR - 5);
        red.line(tip, [back[0] - 1.6, back[1] + .6], { pressure: .6 }); red.line(tip, [back[0] + 1.4, back[1] - 1.4], { pressure: .6 });
        red.circle([CX, arcY(CX)], 1.6, { pressure: .6 });
      });
    } },

    // 10 ─ a tortoise's shell: oil pastel and black marker on kraft ────────────────────────────────────────────
    { key: 'tortoise', dur: T12(4), paper: 'kraft', draw(S) {
      const { kit, BOX, geom: G } = DrawKit;
      S.cached('tortoise', () => {
        S.tool('pastel', { color: BOX.sand, width: 6 }).fill(above(2), { angle: 10, pressure: .35 });
        const shell = below(0, 141);
        kit.lay(S, shell, [BOX.umber, BOX.ochre, BOX.moss], { kind: 'oilpastel', angle: 15, width: 5, ps: [.8, .55, .3] });
        const mk = S.tool('marker', { color: '#2a2320', tip: 'bullet', width: 1.1 });
        // scute seams: rings of plates following the dome (radial rows), drawn as broken heavy lines
        const rows = [RR - 22, RR - 50, RR - 80];
        for (const r of rows) mk.stroke(G.arc([CX, CY], r, A0 - .2, A1 + .2, 40), { pressure: .7 });
        const R = S.rng('scutes');
        for (let j = 0; j < 4; j++) {
          const r0 = j === 0 ? RR : rows[j - 1], r1 = rows[j] ?? 40, n = [7, 6, 5, 3][j];
          for (let i = 0; i <= n; i++) { const a = A0 + (A1 - A0) * (i + (j % 2) * .5) / n + R.gauss(0, .015); if (a > A1 + .1) continue; mk.line(polar(a, r0), polar(a + R.gauss(0, .02), r1), { pressure: .7 }); }
        }
        // growth rings inside the top plates, a lighter pastel
        const ring = S.tool('oilpastel', { color: BOX.sand, width: 1.1 });
        for (let i = 0; i < 7; i++) { const a = A0 + (A1 - A0) * (i + .5) / 7; for (const d of [5, 9]) ring.stroke(G.arc([CX, CY], RR - d, a - .055, a + .055, 6), { pressure: .55 }); }
        S.tool('oilpastel', { color: BOX.ivory, width: 1.4 }).contour(arcPts(40, 130, 2, -1), { run: 12, gap: 5, pressure: .6 });
        mk.stroke(arcPts(-6, 246, 2), { pressure: .8 });
      });
    } },

    // 11 ─ a child's hill: heavy wax crayon on cartridge ──────────────────────────────────────────────────────
    { key: 'kid', dur: T12(4), paper: 'cartridge', draw(S) {
      const { BOX, geom: G } = DrawKit;
      S.cached('kid', () => {
        S.tool('crayon', { color: BOX.cornflower, width: 3.4 }).scribble(G.rect(-6, -6, 252, 24), { pitch: 2.2, angle: 4, pressure: .8 });
        S.tool('crayon', { color: BOX.leaf, width: 3.6 }).scribble(below(0), { pitch: 2.4, angle: -8, pressure: .85 });
        S.tool('crayon', { color: BOX.fern, width: 3 }).stroke(arcPts(-6, 246, 3), { pressure: 1 });
        const sun = S.tool('crayon', { color: BOX.marigold, width: 3 });
        sun.scribble(G.circle([30, 32], 9, 20), { pitch: 1.6, pressure: .9 });
        for (let i = 0; i < 9; i++) { const a = i * .7 + .2; sun.line([30 + Math.cos(a) * 12, 32 + Math.sin(a) * 12], [30 + Math.cos(a) * 18, 32 + Math.sin(a) * 18], { pressure: .9 }); }
        // a tiny house sitting on the crown, a curl of smoke
        const hx = 112, hy = arcY(112) + 1.5, house = [[hx, hy], [hx + 15, hy + .5], [hx + 15, hy - 11], [hx, hy - 11]];
        S.tool('crayon', { color: BOX.sand, width: 2.6 }).scribble(house, { pitch: 1.4, angle: 80, pressure: .8 });
        S.tool('crayon', { color: BOX.umber, width: 2.6 }).scribble([[hx - 2, hy - 11], [hx + 7.5, hy - 19], [hx + 17, hy - 11]], { pitch: 1.4, angle: 20, pressure: .9 });
        const blk = S.tool('crayon', { color: BOX.black, width: 1.6 });
        blk.loop(house, { pressure: .8 }); blk.stroke([[hx - 2, hy - 11], [hx + 7.5, hy - 19], [hx + 17, hy - 11]], { pressure: .8 });
        blk.loop([[hx + 9, hy], [hx + 13, hy], [hx + 13, hy - 6], [hx + 9, hy - 6]], { pressure: .7 });
        S.tool('crayon', { color: BOX.ash, width: 1.6 }).stroke(G.spline([[hx + 4, hy - 20], [hx + 7, hy - 24], [hx + 3, hy - 28], [hx + 8, hy - 32], [hx + 5, hy - 37], [hx + 11, hy - 41]], 1), { pressure: .6 });
        S.tool('crayon', { color: BOX.bark, width: 2 }).scribble(G.rect(hx + 3, hy - 22, 3, 6), { pitch: .9, pressure: .9 });
        const fl = [[44, 120], [70, 112], [176, 110], [205, 121]];
        for (const [x, y] of fl) { S.tool('crayon', { color: BOX.rose, width: 2 }).scribble(G.circle([x, y], 2.2, 10), { pitch: 1, pressure: .9 }); S.tool('crayon', { color: BOX.fern, width: 1.4 }).line([x, y + 2], [x, y + 8], { pressure: .9 }); }
      });
    } },

    // 12 ─ a tangerine, close: oil pastel, wax crayon and blue ballpoint on cream (the saved colour) ──────────
    { key: 'tangerine', dur: T12(4), paper: 'cream', draw(S) {
      const { kit, BOX, geom: G } = DrawKit;
      S.cached('tangerine', () => {
        S.tool('crayon', { color: BOX.butter, width: 5 }).fill(above(3), { angle: 12, pressure: .35 });
        S.tool('crayon', { color: BOX.sand, width: 5 }).fill(above(3), { angle: -30, pressure: .25 });
        const peel = below(0);
        kit.coat(S, below(-.8), BOX.marigold, { width: 3 });
        S.tool('oilpastel', { color: BOX.tangerine, width: 4 }).fill(peel, { angle: 70, pressure: .85, inset: -.3 });
        S.tool('crayon', { color: BOX.vermilion, width: 4 }).fill(shadeSide(160, 118, 22).map(([x, y]) => [x, Math.max(y, arcY(x) + .8)]), { angle: 20, pressure: .4 });
        S.tool('crayon', { color: BOX.scarlet, width: 3 }).fill(shadeSide(200, 176, 12).map(([x, y]) => [x, Math.max(y, arcY(x) + .8)]), { angle: -25, pressure: .4 });
        S.tool('crayon', { color: BOX.butter, width: 3 }).fill([...arcPts(52, 108, 2, -3.5), ...arcPts(60, 100, 2, -12).reverse()], { angle: 8, pressure: .45 });
        // the pores of the peel
        S.tool('crayon', { color: BOX.clay, width: 1 }).stipple(below(-2.5), { density: .4, size: .6, pressure: .35 });
        // the calyx sitting on the crown
        const c = [CX + 4, arcY(CX + 4) + 1.5], leaf = S.tool('crayon', { color: BOX.fern, width: 1.8 });
        for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .75; leaf.stroke([c, [c[0] + Math.cos(a) * 9, c[1] + Math.sin(a) * 3.4 + 4]], { pressure: .95, profile: 'taper', wmul: 1.4 }); }
        const pen = S.tool('ballpoint', { color: 'blue' });
        S.tool('pencil', { color: BOX.pine }).circle(c, 1.1, { pressure: .8 });
        pen.contour(arcPts(-6, 246, 2, -.3), { run: 50, gap: 6, pressure: .45 });
        pen.hatch(shadeSide(206, 190, 10).map(([x, y]) => [x, Math.max(y, arcY(x) + 1)]), { angle: 64, pitch: 1.1, pressure: .34 });
      });
    } },

    // 13 ─ the name: the arc in graphite, "Claude" in pencil, "Opus 5.5" in ink, on cream; then stillness ─────
    { key: 'name', dur: 6.8, paper: 'cream', boil: .35, draw(S, f) {
      const { seg, ease, BOX } = DrawKit, lt = f.t;
      const g = S.tool('graphite', { grade: 'HB', boil: .6 });
      S.drawOn('arc', .18 + .82 * seg(lt, 0, .7, ease.out), () => g.stroke(arcPts(-6, 246, 2), { pressure: .45, profile: 'taper', smooth: .5 }));
      // "Claude", small, in soft pencil
      const sC = 6.2, wC = measure('Claude', .12) * sC;
      const pencil = S.tool('graphite', { grade: '2B', boil: .5 });
      S.drawOn('claude', seg(lt, .55, 1.35, ease.inOut), lettering(S, 'Claude', CX - wC / 2, 36, sC, { pen: pencil, track: .12, pressure: .75 }));
      // "Opus 5.5", larger, in ink with a broad-nib feel; the dot is the saved colour, in crayon
      const sO = 16, wO = measure('Opus 5.5') * sO;
      const ink = S.tool('ballpoint', { color: '#1c1a24', nib: .8, boil: .5 }), fat = S.tool('ballpoint', { color: '#1c1a24', nib: .8, boil: .5 });
      const dot = (p) => { S.tool('oilpastel', { color: BOX.tangerine, width: 2.2 }).scribble(DrawKit.geom.circle([p[0] + .3, p[1] - .5], 1.05, 12), { pitch: .45, pressure: 1 }); };
      S.drawOn('opus', seg(lt, 1.3, 3.0, ease.inOut), lettering(S, 'Opus 5.5', CX - wO / 2, 62, sO, { pen: ink, fat, fatDx: .45, pressure: .85, fatP: .75, dot }));
    } },
  ],
};

module.exports.lib = { CX, CY, RR, arcY, arcPts, below, above, shadeSide, polar, A0, A1, GL, measure, lettering };

// ── film: arc II — an original hand-drawn short on the fixed cut timing (37 cuts, 25 fps) ─────────────────────────
// TIMING  : 25 fps, 501 frames (20.04 s). 37 cuts at fixed frames, 38 segments, hard cuts only.
//           text enters on cuts (frames 218 / 267 / 312), end: title 399, sign 430, lift 464-473, arc rises 480-499,
//           bookend back to the opening line at 499.
// IMAGES  : 37 original worlds, every subject's top edge on the same arc (centre 120,224 mm, r 150).
// TEXT    : the user's line, three groups, single-stroke hand lettering growing on each cut: look / a little / closer
// END     : title "arc" in ink, then a small tangerine arc mark + "Jerry" + "@ycdjry", lifted off, the arc rises home.
const base = require('./arc.js'), L = base.lib, BASE = Object.fromEntries(base.shots.map((s) => [s.key, s]));
const { CX, CY, RR, arcY, arcPts, below, above, shadeSide, polar, A0, A1, GL, measure, lettering } = L;
const DK = () => DrawKit;

// extra glyphs (em units, cap height 1)
Object.assign(GL, {
  o: { w: .56, s: [[[.3, -.66], [.1, -.58], [.03, -.33], [.12, -.07], [.3, 0], [.47, -.1], [.54, -.35], [.45, -.6], [.25, -.67]]] },
  k: { w: .56, s: [[[.0, -.98], [.08, -1.04], [.08, -.04]], [[.46, -.64], [.09, -.27]], [[.2, -.37], [.47, -.02], [.56, -.04]]] },
  i: { w: .28, s: [[[.02, -.6], [.09, -.66], [.09, -.1], [.13, -.01], [.21, -.04]]], dot: [.09, -.88], idot: true },
  t: { w: .42, s: [[[.12, -.9], [.12, -.12], [.18, -.01], [.3, 0], [.38, -.06]], [[.0, -.62], [.34, -.64]]] },
  c: { w: .52, s: [[[.48, -.55], [.32, -.66], [.12, -.58], [.03, -.33], [.12, -.07], [.3, 0], [.48, -.12]]] },
  r: { w: .46, s: [[[.0, -.6], [.08, -.66], [.08, -.02]], [[.08, -.4], [.2, -.6], [.35, -.67], [.45, -.6]]] },
  J: { w: .6, s: [[[.24, -1], [.6, -1.01]], [[.45, -1], [.45, -.22], [.36, -.04], [.2, .0], [.04, -.1]]] },
  y: { w: .58, s: [[[.0, -.66], [.26, -.03]], [[.54, -.66], [.26, .02], [.14, .26], [.02, .32], [-.06, .26]]] },
  j: { w: .26, s: [[[.08, -.6], [.15, -.66], [.15, .18], [.08, .3], [-.06, .3]]], dot: [.15, -.88], idot: true },
  '@': { w: .86, s: [[[.55, -.58], [.42, -.68], [.3, -.6], [.27, -.44], [.36, -.32], [.5, -.37], [.56, -.55]], [[.57, -.68], [.56, -.42], [.62, -.34], [.72, -.38], [.79, -.56], [.72, -.79], [.52, -.9], [.28, -.86], [.1, -.66], [.07, -.38], [.21, -.13], [.46, -.06], [.68, -.14]]] },
});

// ── the worlds ───────────────────────────────────────────────────────────────────────────────────────────────────
const strip = (r0, r1, a0 = A0 - .2, a1 = A1 + .2, n = 60) => [...DrawKit.geom.arc([CX, CY], r0, a0, a1, n), ...DrawKit.geom.arc([CX, CY], r1, a1, a0, n)];
// a point on the dome seen side-on: longitude ph (0 = facing us), latitude th (pi/2 = the crown)
const sph = (ph, th) => [CX + RR * Math.cos(th) * Math.sin(ph), CY - RR * Math.sin(th)];
const TH0 = Math.asin((CY - 141) / RR);
const meridian = (ph, n = 24, th0 = TH0) => { const o = []; for (let k = 0; k <= n; k++) o.push(sph(ph, th0 + (Math.PI / 2 - th0) * k / n)); return o; };
const gore = (p0, p1, n = 24) => [...meridian(p0, n), ...meridian(p1, n).reverse()];

const W = {
  igloo: { paper: 'night', dark: true, draw(S, f) {
    const { kit, BOX, geom: G } = DrawKit;
    S.cached('igloo', () => {
      kit.stars(S.tool('gel', { color: '#ffffff', nib: .4 }), G.rect(0, 0, 240, 60), 40, { size: 1 });
      const body = below(0);
      kit.coat(S, body, BOX.mist, { kind: 'pastel', width: 6, pressure: .7 });
      kit.lay(S, body, [BOX.white, BOX.ivory, BOX.mist], { kind: 'pastel', angle: 8, width: 6, ps: [.6, .45, .3] });
      S.tool('pastel', { color: BOX.dusk, width: 6 }).fill(shadeSide(170, 126, 22), { angle: -25, pressure: .55 });
      const pp = S.tool('pastelpencil', { color: BOX.slate }), R = S.rng('blocks');
      for (let k = 1; k * 9 < 70; k++) {
        const r = RR - k * 9; pp.stroke(G.arc([CX, CY], r, A0 - .2, A1 + .2, 50), { pressure: .55 });
        const step = 16 / r; for (let a = A0 - .2 + (k % 2) * step / 2; a < A1 + .2; a += step) pp.line(polar(a, r), polar(a + R.gauss(0, .004), r + 9), { pressure: .5 });
      }
      kit.glow(S, [120, 141], [{ r: 6, color: BOX.butter }, { r: 14, color: BOX.marigold, p: .5 }], { a0: Math.PI, a1: 2 * Math.PI, kind: 'pastel' });
      S.tool('pastel', { color: BOX.white, width: 2 }).stroke(arcPts(20, 150, 2, -1), { pressure: .8 });
    });
    const gel = S.tool('gel', { color: '#ffffff', nib: .5 }), R = S.rng('snow');
    for (let i = 0; i < 40; i++) { const x = (R.range(-10, 250) - f.t * 6) , y = (R() * 150 + f.t * 22) % 150 - 5; gel.dot([x, y], { size: R.range(.5, 1.1) }); }
  } },

  hedgehog: { paper: 'cream', draw(S) {
    const { kit, BOX } = DrawKit;
    S.cached('hedgehog', () => {
      S.tool('crayon', { color: BOX.sage, width: 5 }).fill(above(2), { angle: 14, pressure: .35 });
      S.tool('crayon', { color: BOX.lime, width: 5 }).fill(above(2), { angle: -30, pressure: .2 });
      kit.lay(S, below(-2), [BOX.umber, BOX.clay, BOX.bark], { angle: 70, width: 4, ps: [.7, .45, .35] });
      const R = S.rng('spines'), pen = S.tool('crayon', { color: BOX.cocoa, width: 1.2 }), tip = S.tool('crayon', { color: BOX.ivory, width: 1.1 });
      for (let i = 0; i < 900; i++) {
        const a = A0 - .08 + (A1 - A0 + .16) * R(), r1 = RR - R() ** 1.5 * 70, len = R.range(10, 16), b = a + R.gauss(0, .1);
        const p0 = polar(a, r1 - len), p1 = [p0[0] + Math.cos(b) * len, p0[1] + Math.sin(b) * len];
        if (Math.hypot(p1[0] - CX, p1[1] - CY) > RR) continue;
        pen.stroke([p0, p1], { pressure: .5, profile: 'taper' });
        tip.stroke([[p0[0] + (p1[0] - p0[0]) * .6, p0[1] + (p1[1] - p0[1]) * .6], p1], { pressure: .9 });
      }
      S.tool('ballpoint', { color: '#2a2018' }).hatch(shadeSide(180, 150, 18), { angle: 70, pitch: 1.1, pressure: .3 });
    });
  } },

  balloon: { paper: 'butter', draw(S, f) {
    const { BOX, geom: G, kit } = DrawKit;
    S.cached('balloon', () => {
      S.tool('crayon', { color: BOX.mist, width: 6 }).fill(above(2), { angle: 8, pressure: .45 });
      const cols = [BOX.cornflower, BOX.ivory, BOX.lemon, BOX.ivory, BOX.sage, BOX.ivory];
      const ps = [-1.3, -1.0, -.72, -.46, -.22, 0, .22, .46, .72, 1.0, 1.3];
      for (let i = 0; i < ps.length - 1; i++) S.tool('crayon', { color: cols[(i + 2) % cols.length], width: 4 }).fill(gore(ps[i], ps[i + 1]), { angle: 80, pressure: .8 });
      S.tool('crayon', { color: BOX.dusk, width: 4 }).fill(shadeSide(176, 140, 20), { angle: 20, pressure: .3 });
      const pen = S.tool('ballpoint', { color: 'blue' });
      for (const p of ps) pen.stroke(meridian(p), { pressure: .5 });
      pen.stroke(arcPts(-6, 246, 2), { pressure: .6 });
      S.tool('oilpastel', { color: BOX.white, width: 2 }).stroke(meridian(-.6).slice(10, 22), { pressure: .6 });
    });
    const x = 230 - f.t * 22; kit.cloud(S, [x, 26], 9, { color: 'white', line: 'blue', n: 4, p: .6 });
  } },

  jellyfish: { paper: 'black', dark: true, draw(S, f) {
    const { BOX, geom: G, kit } = DrawKit, t = f.t;
    S.cached('jelly', () => {
      kit.bands(S, -6, 246, [{ y0: -4, y1: 141, color: BOX.ink, p: .25, w: 8 }], { kind: 'pastel' });
      const bell = below(0, 120);
      S.tool('pastel', { color: BOX.lilac, width: 6 }).fill(bell, { angle: 10, pressure: .45 });
      S.tool('pastel', { color: BOX.blush, width: 5 }).fill(strip(RR, RR - 9), { angle: -20, pressure: .5 });
      const pp = S.tool('pastelpencil', { color: BOX.white });
      for (let a = A0; a <= A1; a += .09) pp.stroke([polar(a, RR - 2), polar(a, RR - 46)], { pressure: .4 });
      S.tool('pastel', { color: BOX.white, width: 1.6 }).stroke(arcPts(-6, 246, 2, -.6), { pressure: .8 });
      S.tool('pastel', { color: BOX.rose, width: 2 }).stroke([[-6, 120], [60, 119], [120, 121], [180, 119.5], [246, 120.5]], { pressure: .7 });
    });
    const tn = S.tool('pastelpencil', { color: BOX.blush });
    for (let i = 0; i < 18; i++) { const x0 = -2 + i * 14, pts = []; for (let k = 0; k <= 8; k++) pts.push([x0 + Math.sin(t * 2.2 + i * .7 + k * .6) * (k * .5), 120 + k * 3]); tn.stroke(pts, { pressure: .55 }); }
    const gel = S.tool('gel', { color: '#ffffff', nib: .4 }), R = S.rng('plankton');
    for (let i = 0; i < 26; i++) gel.dot([R.range(0, 240), (R() * 140 - t * 8 + 140) % 140], { size: R.range(.4, .8) });
  } },

  tent: { paper: 'sage', draw(S) {
    const { BOX, geom: G, kit } = DrawKit;
    S.cached('tent', () => {
      S.tool('crayon', { color: BOX.mint, width: 5 }).fill(above(2), { angle: 6, pressure: .3 });
      kit.lay(S, below(0), [BOX.ochre, BOX.sand, BOX.marigold], { angle: 75, width: 5, ps: [.75, .5, .25] });
      S.tool('crayon', { color: BOX.clay, width: 5 }).fill(shadeSide(165, 132, 18), { angle: 15, pressure: .45 });
      const pole = S.tool('crayon', { color: BOX.bark, width: 2.2 }), pen = S.tool('ballpoint', { color: 'blue' });
      for (const p of [-1.05, -.45, .45, 1.05]) { pole.stroke(meridian(p), { pressure: .9 }); pen.contour(meridian(p).map(([x, y]) => [x + 1.6, y + .5]), { run: 2, gap: 1.6, pressure: .45 }); }
      for (const p of [-.75, 0, .75]) pen.hatch(gore(p - .06, p + .06, 16), { angle: 80, pitch: 1.3, pressure: .25 });
      pen.stroke(arcPts(-6, 246, 2), { pressure: .55 });
      kit.grass(S, [[-6, 137], [246, 137]], { colors: ['leaf', 'fern'], h: 5, density: .9 });
    });
  } },

  haystack: { paper: 'pink', draw(S) {
    const { BOX, kit } = DrawKit;
    S.cached('hay', () => {
      kit.bands(S, -6, 246, [{ y0: -4, y1: 34, color: BOX.lilac, p: .3, w: 7 }, { y0: 30, y1: 80, color: BOX.peach, p: .45, w: 7 }]);
      kit.lay(S, below(0), [BOX.ochre, BOX.marigold, BOX.sand], { angle: 60, turn: 50, width: 4, ps: [.8, .55, .4] });
      S.tool('crayon', { color: BOX.umber, width: 4 }).fill(shadeSide(170, 140, 18), { angle: -40, pressure: .45 });
      const R = S.rng('straw'), cs = [S.tool('crayon', { color: BOX.butter, width: 1 }), S.tool('crayon', { color: BOX.umber, width: .9 }), S.tool('crayon', { color: BOX.ochre, width: 1 })];
      for (let i = 0; i < 700; i++) {
        const a = A0 + (A1 - A0) * R(), r = RR - R() ** 1.6 * 70, b = R() * Math.PI, len = R.range(4, 10);
        const p = polar(a, r), q = [p[0] + Math.cos(b) * len, p[1] - Math.sin(b) * len * .4];
        cs[i % 3].stroke([p, q], { pressure: .7 });
      }
      for (let i = 0; i < 60; i++) { const a = A0 + (A1 - A0) * R(), p = polar(a, RR - 1), b = a + R.gauss(0, .5); cs[i % 3].stroke([p, [p[0] + Math.cos(b) * 4, p[1] + Math.sin(b) * 4]], { pressure: .8 }); }
    });
  } },

  bubble: { paper: 'cartridge', draw(S, f) {
    const { BOX, geom: G } = DrawKit, t = f.t;
    S.cached('bubble', () => {
      S.tool('pencil', { color: BOX.sky }).fill(G.rect(-6, -6, 252, 150), { angle: 20, pressure: .3 });
      S.tool('pencil', { color: BOX.sage }).fill(G.rect(-6, 100, 252, 45), { angle: -10, pressure: .35 });
    });
    const cols = [BOX.lilac, BOX.mint, BOX.lemon, BOX.rose, BOX.sky, BOX.lilac, BOX.mint];
    for (let i = 0; i < cols.length; i++) {
      const off = -1 - i * 1.6 - Math.sin(t * 3 + i) * .8;
      S.tool('pencil', { color: cols[i] }).stroke(arcPts(-6, 246, 3, off), { pressure: .95, wmul: 3 });
    }
    const sw = S.tool('pencil', { color: BOX.lilac });
    for (let k = 0; k < 3; k++) { const pts = []; for (let x = -6; x <= 246; x += 6) pts.push([x, arcY(x) + 14 + k * 9 + Math.sin(x * .05 + t * 2 + k) * 3]); sw.stroke(pts.filter(([x, y]) => y < 141), { pressure: .6, wmul: 2 }); }
    S.tool('pencil', { color: '#7f8a96' }).contour(arcPts(-6, 246, 2), { run: 30, gap: 5, pressure: .55 });
    const hl = [...arcPts(70, 104, 2, -5), ...arcPts(74, 100, 2, -13).reverse()];
    S.tool('colerase', { color: '#9fb6cf' }).loop(hl, { pressure: .3 });
  } },

  lantern: { paper: 'ember', dark: true, draw(S, f) {
    const { BOX, kit } = DrawKit, fl = f.step % 3;
    S.cached('lantern' + fl, () => {
      const op = (c, poly, ang, p) => S.tool('oilpastel', { color: c, width: 4 }).fill(poly, { angle: ang, pressure: p });
      op(BOX.ochre, below(0), 10, .8); op(BOX.marigold, below(-10), -20, .75); op(BOX.butter, below(-30), 30, .7 + fl * .04);
      op(BOX.lemon, DrawKit.geom.ellipse([120, 141], 70, 30), 0, .6 + fl * .05);
      S.tool('crayon', { color: BOX.ivory, width: 3 }).fill(DrawKit.geom.ellipse([120, 141], 34, 12), { angle: 0, pressure: .55 });
      const rib = S.tool('crayon', { color: BOX.umber, width: 1.8 });
      for (let k = 1; k < 9; k++) rib.stroke(arcPts(-6, 246, 3, -k * 8), { pressure: .7 });
      S.tool('crayon', { color: BOX.clay, width: 3 }).fill(shadeSide(185, 162, 12), { angle: 20, pressure: .4 });
            S.tool('oilpastel', { color: BOX.bark, width: 2.2 }).stroke(arcPts(-6, 246, 2), { pressure: .9 });
    });
  } },

  skep: { paper: 'kraft', draw(S, f) {
    const { BOX, geom: G } = DrawKit, t = f.t;
    S.cached('skep', () => {
      S.tool('pastel', { color: BOX.sky, width: 6 }).fill(above(1), { angle: 8, pressure: .3 });
      for (let k = 0; k < 16; k++) {
        const band = strip(RR - k * 6, RR - k * 6 - 5.4);
        S.tool('crayon', { color: k % 2 ? BOX.ochre : BOX.marigold, width: 3 }).fill(band, { angle: 0, pressure: .8, rows: 2 });
        S.tool('crayon', { color: BOX.butter, width: 1 }).stroke(G.arc([CX, CY], RR - k * 6 - 1.2, A0 - .2, A1 + .2, 50), { pressure: .6 });
        const st = S.tool('crayon', { color: BOX.bark, width: 1.1 }), r = RR - k * 6 - 2.7;
        for (let a = A0 - .2 + (k % 2) * .03; a < A1 + .2; a += .06) st.line(polar(a - .006, r + 2.2), polar(a + .006, r - 2.2), { pressure: .8 });
      }
      S.tool('crayon', { color: BOX.bark, width: 5 }).fill(shadeSide(178, 150, 14), { angle: 20, pressure: .35 });
    });
    const bx = 60 + t * 60, by = 52 + Math.sin(t * 9) * 3, ink = S.tool('ballpoint', { color: '#1e1a16' });
    S.tool('crayon', { color: BOX.marigold, width: 1.6 }).fill(G.ellipse([bx, by], 2.4, 1.5), { angle: 0, pressure: 1 });
    ink.ellipse([bx, by], 2.4, 1.5, 0, { pressure: .7 }); ink.line([bx - .5, by - 1.4], [bx - .5, by + 1.4], { pressure: .7 });
    S.tool('gel', { color: '#ffffff', nib: .4 }).ellipse([bx - .4, by - 2.6], 1.6, 1, -.4, { pressure: .6 });
  } },

  canopy: { paper: 'cream', draw(S, f) {
    const { BOX, geom: G, kit } = DrawKit;
    S.cached('canopy', () => {
      kit.bands(S, -6, 246, [{ y0: -4, y1: 80, color: BOX.sky, p: .4, w: 7 }]);
      const crown = below(0);
      kit.coat(S, below(-1), BOX.leaf, { width: 4 });
      S.tool('crayon', { color: BOX.fern, width: 1.6 }).scumble(crown, { pitch: 1.6, pressure: .75 });
      S.tool('crayon', { color: BOX.lime, width: 1.3 }).scumble([...arcPts(-6, 110, 3, -1), [70, 141], [-6, 141]], { pitch: 2.2, pressure: .6 });
      S.tool('crayon', { color: BOX.pine, width: 1.5 }).scumble(shadeSide(160, 120, 20), { pitch: 1.4, pressure: .8 });
      const R = S.rng('leafy');
      for (let a = A0; a < A1; a += .035) { const c = polar(a + R.gauss(0, .004), RR - 3.5), col = a < -1.75 ? BOX.lime : a > -1.2 ? BOX.pine : BOX.leaf; S.tool('crayon', { color: col, width: 1.3 }).scumble(G.circle(c, R.range(2.6, 3.6), 14), { pitch: .9, pressure: .85 }); }
      for (let i = 0; i < 260; i++) { const a = A0 + (A1 - A0) * R(), r = RR - 6 - R() * 60, c = polar(a, r); S.tool('crayon', { color: R() < .5 ? BOX.fern : BOX.pine, width: 1.2 }).scumble(G.circle(c, R.range(1.6, 3), 10), { pitch: .9, pressure: .6 }); }
      S.tool('ballpoint', { color: 'blue' }).contour(arcPts(-6, 246, 2), { run: 10, gap: 4, pressure: .4 });
    });
    const t = f.t, x = 40 + t * 70, y = 40 - t * 6, pen = S.tool('ballpoint', { color: '#1d1a2e' }), fl = Math.sin(t * 14) * 2;
    pen.stroke([[x - 4, y - fl], [x - 1.5, y + .4], [x, y], [x + 1.5, y + .4], [x + 4, y - fl]], { pressure: .7 });
  } },

  globe: { paper: 'hotpress', draw(S, f) {
    const { BOX, geom: G } = DrawKit, rot = f.t * .5;
    S.cached('globe', () => {
      S.tool('graphite', { grade: 'HB' }).tone(above(.4), { value: .12, angle: 30 });
      S.tool('pencil', { color: BOX.sky }).fill(below(0), { angle: 15, pressure: .55 });
      S.tool('pencil', { color: BOX.cornflower }).fill(shadeSide(160, 110, 26), { angle: -30, pressure: .45 });
    });
    const land = S.rng('land'), pc = [S.tool('pencil', { color: BOX.sage }), S.tool('pencil', { color: BOX.sand })];
    for (let i = 0; i < 7; i++) {
      const ph0 = land.range(-3, 3), th0 = land.range(TH0 + .05, 1.45), rr = land.range(.08, .2), n = 14, pts = [];
      for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI, w = 1 + land.gauss(0, .18); let ph = ph0 + rot + Math.cos(a) * rr * w * 1.6, th = th0 + Math.sin(a) * rr * w; ph = ((ph + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; if (Math.abs(ph) > 1.5) { pts.length = 0; break; } pts.push(sph(ph, Math.min(th, 1.56))); }
      if (pts.length) { pc[i % 2].fill(pts, { angle: 40, pressure: .8 }); S.tool('fineliner', { nib: .25 }).loop(pts, { pressure: .5 }); }
    }
    const fl = S.tool('fineliner', { nib: .22, color: '#3b3a40' });
    for (let k = -5; k <= 5; k++) { const ph = ((k * .3 + rot % .3)); if (Math.abs(ph) < 1.55) fl.stroke(meridian(ph), { pressure: .35 }); }
    for (const th of [.75, .95, 1.15, 1.35]) { if (th < TH0) continue; const pts = []; for (let ph = -1.57; ph <= 1.57; ph += .1) pts.push(sph(ph, th)); fl.stroke(pts, { pressure: .35 }); }
    fl.stroke(arcPts(-6, 246, 2), { pressure: .6 });
  } },

  scallop: { paper: 'pink', draw(S) {
    const { BOX, geom: G } = DrawKit;
    S.cached('scallop', () => {
      S.tool('crayon', { color: BOX.sand, width: 6 }).fill(above(1), { angle: 10, pressure: .4 });
      const n = 26, pen = S.tool('ballpoint', { color: '#5a3a3a' });
      for (let i = 0; i < n; i++) {
        const a0 = A0 - .02 + (A1 - A0 + .04) * i / n, a1 = A0 - .02 + (A1 - A0 + .04) * (i + 1) / n;
        const rib = [polar(a0, 30), polar(a0, RR - .6), polar((a0 + a1) / 2, RR + .1), polar(a1, RR - .6), polar(a1, 30)];
        S.tool('crayon', { color: i % 2 ? BOX.blush : BOX.rose, width: 3 }).fill(rib, { angle: 0, pressure: .75 });
        pen.stroke([polar(a0, 60), polar(a0, RR - .6)], { pressure: .4 });
      }
      const ring = S.tool('crayon', { color: BOX.ivory, width: 1.2 });
      for (let k = 1; k < 9; k++) ring.stroke(G.arc([CX, CY], RR - k * 7.5, A0 - .1, A1 + .1, 50), { pressure: .5 });
      S.tool('crayon', { color: BOX.plum, width: 4 }).fill(shadeSide(185, 160, 12), { angle: 30, pressure: .3 });
      pen.stroke(arcPts(-6, 246, 2), { pressure: .55 });
    });
  } },

  yarn: { paper: 'sage', draw(S, f) {
    const { BOX, geom: G } = DrawKit;
    S.cached('yarn', () => {
      S.tool('crayon', { color: BOX.ivory, width: 6 }).fill(above(1), { angle: 4, pressure: .35 });
      kit2(S).coat(S, below(-.5), BOX.dusk, { width: 4, kind: 'crayon' });
      const R = S.rng('yarn'), cs = [S.tool('crayon', { color: BOX.cornflower, width: 1.4 }), S.tool('crayon', { color: BOX.navy, width: 1.2 }), S.tool('crayon', { color: BOX.mist, width: 1.1 })];
      for (let g = 0; g < 9; g++) {
        const tilt = R.range(-1.2, 1.2), off = R.range(-.9, .9);
        for (let s = 0; s < 9; s++) {
          const pts = [];
          for (let u = -1.6; u <= 1.6; u += .08) { const th = Math.PI / 2 - Math.abs(Math.cos(u * .9 + off)) * (Math.PI / 2 - TH0) * (.98 - s * .002), ph = u * .95 + tilt * (1 - th / 1.6) + s * .012; pts.push(sph(Math.max(-1.55, Math.min(1.55, ph)), Math.max(TH0, th - s * .006))); }
          cs[(g + s) % 3].stroke(pts, { pressure: .6 });
        }
      }
      S.tool('crayon', { color: BOX.ink, width: 3 }).fill(shadeSide(182, 150, 16), { angle: 30, pressure: .35 });
    });
    const tl = S.tool('crayon', { color: BOX.cornflower, width: 1.4 }), t = f.t, p = arcY(150);
    tl.stroke([[150, p + 1], [156, p - 8], [151 + Math.sin(t * 3) * 2, p - 20], [160, p - 34], [172 + Math.sin(t * 2) * 3, p - 46]], { pressure: .7 });
  } },

  cat: { paper: 'grey', dark: true, draw(S) {
    const { BOX, kit } = DrawKit;
    S.cached('cat', () => {
      S.tool('pastel', { color: BOX.stone, width: 6 }).fill(above(1), { angle: 8, pressure: .35 });
      kit.coat(S, below(-.5), BOX.sand, { width: 4, kind: 'pastel' });
      const R = S.rng('fur'), cs = [S.tool('pastel', { color: BOX.ochre, width: 1.2 }), S.tool('pastel', { color: BOX.ivory, width: 1 }), S.tool('charcoal', { width: .8 })];
      for (let i = 0; i < 1600; i++) {
        const a = A0 + (A1 - A0) * R(), r = RR - .5 - R() ** 1.3 * 70, p = polar(a, r), da = R.range(.012, .03);
        cs[i % 7 === 0 ? 2 : i % 2].stroke([p, polar(a + da, r + R.gauss(0, .5))], { pressure: .6 });
      }
      const st = S.tool('pastel', { color: BOX.umber, width: 4 });
      for (let a = A0 + .1; a < A1; a += .16) st.stroke([polar(a, RR - 1.5), polar(a + .02, RR - 14), polar(a - .01, RR - 30)], { pressure: .4, profile: 'taper' });
      S.tool('pastel', { color: BOX.ash, width: 5 }).fill(shadeSide(176, 150, 14), { angle: 20, pressure: .45 });
      S.tool('pastel', { color: BOX.white, width: 1.4 }).contour(arcPts(30, 140, 2, -1), { run: 14, gap: 4, pressure: .6 });
    });
  } },

  yurt: { paper: 'kraft', draw(S) {
    const { BOX, geom: G, kit } = DrawKit;
    S.cached('yurt', () => {
      S.tool('pastel', { color: BOX.sky, width: 6 }).fill(above(1), { angle: 4, pressure: .45 });
      kit.coat(S, below(-.4), BOX.ivory, { width: 5 });
      S.tool('crayon', { color: BOX.stone, width: 4 }).fill(shadeSide(170, 130, 20), { angle: 20, pressure: .4 });
      const band = strip(RR - 12, RR - 22);
      S.tool('marker', { color: BOX.umber, width: 4 }).fillWith(band, { angle: 0, pressure: .7 });
      const mk = S.tool('marker', { color: BOX.ochre, tip: 'bullet', width: 1.3 });
      for (let a = A0 - .2; a < A1 + .2; a += .05) mk.stroke([polar(a, RR - 14), polar(a + .025, RR - 20), polar(a + .05, RR - 14)], { pressure: .8 });
      const rope = S.tool('marker', { color: BOX.bark, tip: 'bullet', width: .9 });
      for (const k of [0, 1]) rope.stroke(G.arc([CX, CY], RR - 30 - k * 2, A0 - .2, A1 + .2, 60), { pressure: .7 });
      S.tool('ballpoint', { color: 'black' }).stroke(arcPts(-6, 246, 2), { pressure: .55 });
    });
  } },

  cloud: { paper: 'sky-blue', draw(S, f) {
    const { BOX, geom: G } = DrawKit;
    S.cached('cloud', () => {
      S.tool('pastel', { color: BOX.cornflower, width: 6 }).fill(above(-2), { angle: 10, pressure: .4 });
      S.tool('pastel', { color: BOX.mist, width: 6 }).fill(below(0), { angle: 0, pressure: .5 });
      const R = S.rng('puffs');
      // billows: overlapping rounded heaps, lit from the upper left; the top ones sit on the arc
      const heaps = [];
      for (let a = A0 - .05; a < A1 + .05; a += .07) heaps.push([polar(a + R.gauss(0, .01), RR - R.range(6, 9)), R.range(6, 10)]);
      for (let i = 0; i < 70; i++) { const a = A0 + (A1 - A0) * R(), r = RR - R.range(14, 70); heaps.push([polar(a, r), R.range(7, 13)]); }
      heaps.sort((p, q) => p[0][1] - q[0][1]);
      for (const [c, r] of heaps) {
        if (c[1] - r > 141) continue;
        const shade = (c[0] - 40) / 200;
        S.tool('pastel', { color: shade > .7 ? BOX.dusk : BOX.mist, width: 5 }).fill(G.circle([c[0] + r * .2, c[1] + r * .25], r, 20), { angle: -20, pressure: .55 });
        S.tool('pastel', { color: BOX.white, width: 5 }).fill(G.circle([c[0] - r * .18, c[1] - r * .2], r * .78, 20), { angle: 20, pressure: shade > .7 ? .35 : .8 });
        S.tool('pastel', { color: BOX.ivory, width: 2 }).stroke(G.arc([c[0] - r * .18, c[1] - r * .2], r * .74, Math.PI * 1.05, Math.PI * 1.6, 10), { pressure: .7 });
      }
      // the crown is the arc: a clean lit edge
      S.tool('pastel', { color: BOX.white, width: 2.4 }).stroke(arcPts(-6, 246, 2, -1), { pressure: .9 });
    });
  } },

  kabocha: { paper: 'toned-warm', draw(S) {
    const { BOX, kit } = DrawKit;
    S.cached('kabocha', () => {
      S.tool('crayon', { color: BOX.sand, width: 6 }).fill(above(1), { angle: 10, pressure: .35 });
      kit.lay(S, below(0), [BOX.pine, BOX.fern, BOX.moss], { angle: 80, width: 4, ps: [.85, .55, .35] });
      const ps = [-1.35, -1.05, -.78, -.52, -.26, 0, .26, .52, .78, 1.05, 1.35];
      for (const p of ps) { S.tool('crayon', { color: BOX.cocoa, width: 2 }).stroke(meridian(p), { pressure: .85 }); S.tool('crayon', { color: BOX.lime, width: 1.6 }).stroke(meridian(p + .1).slice(4), { pressure: .45 }); }
      S.tool('crayon', { color: BOX.lime, width: 1 }).stipple(below(-3), { density: .35, size: .9, pressure: .7 });
      S.tool('crayon', { color: BOX.ink, width: 4 }).fill(shadeSide(176, 146, 16), { angle: 20, pressure: .35 });
      const c = [CX + 1, arcY(CX + 1)];
      S.tool('crayon', { color: BOX.umber, width: 2.4 }).fill([[c[0] - 3, c[1] + 1], [c[0] + 3, c[1] + 1], [c[0] + 2.4, c[1] - .2], [c[0] - 2.4, c[1] - .2]], { angle: 80, pressure: 1 });
      S.tool('ballpoint', { color: 'blue' }).contour(arcPts(-6, 246, 2), { run: 30, gap: 5, pressure: .45 });
    });
  } },

  urchin: { paper: 'forest', dark: true, draw(S, f) {
    const { BOX } = DrawKit, t = f.t;
    S.cached('urchin', () => {
      S.tool('pastel', { color: BOX.lagoon, width: 6 }).fill(above(0), { angle: 6, pressure: .2 });
      const body = below(-12);
      S.tool('pastel', { color: BOX.plum, width: 6 }).fill(body, { angle: 20, pressure: .75 });
      S.tool('pastel', { color: BOX.lilac, width: 4 }).stipple(body, { density: .5, size: 1.3, pressure: .6 });
    });
    const R = S.rng('spines'), sp = [S.tool('pastelpencil', { color: BOX.lilac }), S.tool('pastelpencil', { color: BOX.plum })];
    for (let i = 0; i < 380; i++) {
      const a = A0 - .1 + (A1 - A0 + .2) * R(), r0 = RR - 12 - R() * 50, b = a + R.gauss(0, .1) + Math.sin(t * 2 + i) * .02;
      const len = Math.min(RR - r0, 30) * R.range(.85, 1), p0 = polar(a, r0), p1 = [p0[0] + Math.cos(b) * len, p0[1] + Math.sin(b) * len];
      if (Math.hypot(p1[0] - CX, p1[1] - CY) > RR) continue;
      sp[i % 2].stroke([p0, p1], { pressure: .65, profile: 'taper' });
    }
  } },

  bulb: { paper: 'black', dark: true, draw(S, f) {
    const { BOX, kit, geom: G } = DrawKit, fl = f.step % 3;
    S.cached('bulb' + fl, () => {
      S.tool('pastel', { color: BOX.slate, width: 6 }).fill(below(0), { angle: 15, pressure: .18 });
      kit.glow(S, [120, 128], [{ r: 4, color: BOX.white }, { r: 12, color: BOX.lemon }, { r: 28, color: BOX.butter, p: .45 }, { r: 44, color: BOX.marigold, p: .2 + fl * .04 }], { a0: Math.PI, a1: 2 * Math.PI, kind: 'pastel' });
      const g = S.tool('gel', { color: '#fff6d8', nib: .55 });
      const fil = []; for (let k = 0; k <= 14; k++) fil.push([104 + k * 32 / 14, 126 + (k % 2 ? -2.2 : 2.2)]); g.stroke(fil, { pressure: .9 });
      g.stroke([[104, 126], [100, 141]], { pressure: .6 }); g.stroke([[136, 126], [140, 141]], { pressure: .6 });
      S.tool('pastel', { color: BOX.mist, width: 1.6 }).stroke(arcPts(-6, 246, 2, -.8), { pressure: .55 });
      S.tool('gel', { color: '#ffffff', nib: .8 }).stroke(arcPts(48, 92, 2, -6), { pressure: .8, profile: 'taper' });
    });
  } },

  bell: { paper: 'ivory', draw(S) {
    const { BOX, kit } = DrawKit;
    S.cached('bell', () => {
      S.tool('crayon', { color: BOX.sand, width: 6 }).fill(above(1), { angle: 10, pressure: .3 });
      kit.coat(S, below(-.4), BOX.ochre, { width: 4 });
      kit.lay(S, below(-.4), [BOX.ochre, BOX.clay, BOX.marigold], { angle: 75, width: 4, ps: [.6, .4, .3] });
      S.tool('crayon', { color: BOX.umber, width: 4 }).fill(shadeSide(165, 128, 22), { angle: 20, pressure: .55 });
      S.tool('crayon', { color: BOX.bark, width: 4 }).fill(shadeSide(196, 176, 12), { angle: -30, pressure: .5 });
      S.tool('oilpastel', { color: BOX.butter, width: 3 }).fill([...arcPts(44, 84, 2, -4), ...arcPts(44, 84, 2, -60).reverse()].map(([x, y]) => [x, Math.min(y, 141)]), { angle: 80, pressure: .55 });
      const pen = S.tool('ballpoint', { color: '#3a2a1a' });
      for (const o of [-14, -16.5, -38, -40]) pen.stroke(arcPts(-6, 246, 3, o), { pressure: .5 });
      for (let a = A0; a < A1; a += .045) pen.dot(polar(a, RR - 27), { size: .9 });
      pen.stroke(arcPts(-6, 246, 2), { pressure: .6 });
    });
  } },

  pebble: { paper: 'cartridge', draw(S) {
    const { BOX } = DrawKit;
    S.cached('pebble', () => {
      S.tool('pencil', { color: BOX.mist }).fill(above(1), { angle: 20, pressure: .5 });
      S.tool('graphite', { grade: 'HB' }).tone(below(0), { value: .3, angle: 25 });
      S.tool('graphite', { grade: '2B' }).tone(shadeSide(160, 118, 24), { value: .35, angle: -20 });
      S.tool('graphite', { grade: '4B' }).stipple(below(-1), { density: .8, size: .7, pressure: .6 });
      S.tool('gel', { color: '#ffffff', nib: 1.2 }).stroke([[-6, 118], [40, 104], [90, 99], [130, 106], [170, 96], [246, 88]].map(([x, y]) => [x, Math.max(y, arcY(x) + 3)]), { pressure: .9 });
      S.tool('graphite', { grade: '2B' }).stroke(arcPts(-6, 246, 2), { pressure: .55 });
    });
  } },

  beetle: { paper: 'cream', draw(S) {
    const { BOX, kit } = DrawKit;
    S.cached('beetle', () => {
      S.tool('crayon', { color: BOX.sage, width: 6 }).fill(above(1), { angle: 12, pressure: .35 });
      kit.lay(S, below(0), [BOX.pine, BOX.teal, BOX.fern], { angle: 80, width: 4, ps: [.85, .6, .45] });
      S.tool('crayon', { color: BOX.cornflower, width: 3 }).fill(shadeSide(160, 120, 20), { angle: 20, pressure: .4 });
      S.tool('crayon', { color: BOX.lime, width: 2.6 }).fill([...arcPts(60, 104, 2, -4), ...arcPts(66, 100, 2, -22).reverse()], { angle: 85, pressure: .55 });
      const pen = S.tool('ballpoint', { color: '#141c18' });
      pen.stroke(meridian(0), { pressure: .9, wmul: 1.6 });
      for (const p of [-1.2, -.9, -.62, -.38, -.16, .16, .38, .62, .9, 1.2]) { const m = meridian(p, 40); for (let i = 1; i < m.length; i += 2) pen.dot(m[i], { size: .8 }); }
      pen.stroke(arcPts(-6, 246, 2), { pressure: .6 });
    });
  } },

  cap: { paper: 'sage', draw(S) {
    const { BOX, kit } = DrawKit;
    S.cached('cap', () => {
      S.tool('crayon', { color: BOX.mint, width: 6 }).fill(above(1), { angle: 6, pressure: .3 });
      kit.coat(S, below(-.4), BOX.sand, { width: 4 });
      kit.lay(S, below(-.4), [BOX.clay, BOX.umber, BOX.ochre], { angle: 15, width: 4.5, ps: [.75, .5, .3] });
      S.tool('crayon', { color: BOX.bark, width: 4 }).fill(shadeSide(170, 134, 18), { angle: -25, pressure: .5 });
      S.tool('oilpastel', { color: BOX.peach, width: 2.4 }).stroke(arcPts(40, 110, 2, -2.5), { pressure: .6 });
      S.tool('pencil', { color: BOX.cocoa }).stipple(below(-4), { density: .5, size: .5, pressure: .5 });
      const pen = S.tool('ballpoint', { color: '#2a1d14' });
      const n0 = [70, arcY(70) + 6], n1 = [150, arcY(150) + 1.4];
      S.tool('crayon', { color: BOX.moss, width: 1.2 }).stroke([n0, [110, arcY(110) + 2.5], n1], { pressure: .9 });
      pen.stroke([n0, [110, arcY(110) + 2.5], n1], { pressure: .5 });
      pen.contour(arcPts(-6, 246, 2), { run: 26, gap: 4, pressure: .5 });
    });
  } },

  hat: { paper: 'pink', draw(S) {
    const { BOX, kit } = DrawKit;
    S.cached('hat', () => {
      S.tool('crayon', { color: BOX.ivory, width: 6 }).fill(above(1), { angle: 6, pressure: .4 });
      kit.coat(S, below(-.4), BOX.cornflower, { width: 4, kind: 'crayon' });
      S.tool('crayon', { color: BOX.navy, width: 4 }).fill(shadeSide(170, 134, 18), { angle: 20, pressure: .4 });
      const ps = []; for (let p = -1.5; p <= 1.5; p += .1) ps.push(p);
      const v1 = S.tool('crayon', { color: BOX.ivory, width: 1.2 }), v2 = S.tool('crayon', { color: BOX.navy, width: 1 });
      for (const p of ps) { const m = meridian(p, 30); for (let i = 1; i < m.length - 1; i++) { const [x, y] = m[i], [x2, y2] = m[i + 1], d = Math.hypot(x2 - x, y2 - y) * .55; v1.stroke([[x - d, y], [x, y2], [x + d, y]], { pressure: .65 }); v2.stroke([[x - d * .4, y + .5], [x, y2 + .2]], { pressure: .4 }); } }
      S.tool('crayon', { color: BOX.ink, width: 1.4 }).stroke(arcPts(-6, 246, 2), { pressure: .7 });
    });
  } },

  dewdrop: { paper: 'forest', dark: true, draw(S) {
    const { BOX, geom: G } = DrawKit;
    S.cached('dew', () => {
      S.tool('pastel', { color: BOX.fern, width: 6 }).fill(G.rect(-6, 118, 252, 30), { angle: 4, pressure: .7 });
      S.tool('pastel', { color: BOX.lime, width: 1.2 }).stroke([[-6, 132], [246, 126]], { pressure: .8 });
      S.tool('pastel', { color: BOX.pine, width: 6 }).fill(above(1).map(([x, y]) => [x, Math.min(y, 118)]), { angle: 10, pressure: .3 });
      const drop = below(0, 124);
      S.tool('pastel', { color: BOX.mint, width: 6 }).fill(drop, { angle: 0, pressure: .55 });
      S.tool('pastel', { color: BOX.leaf, width: 6 }).fill(G.rect(-6, 74, 252, 22), { angle: 0, pressure: .5 });
      S.tool('pastel', { color: BOX.sky, width: 5 }).fill(G.rect(-6, 104, 252, 20).map(([x, y]) => [x, Math.max(y, arcY(x) + 2)]), { angle: 0, pressure: .6 });
      S.tool('pastel', { color: BOX.pine, width: 3 }).stroke(arcPts(-6, 246, 2, -1.5), { pressure: .8 });
      S.tool('gel', { color: '#ffffff', nib: 1.4 }).stroke(arcPts(64, 98, 2, -6), { pressure: 1, profile: 'taper' });
      S.tool('gel', { color: '#ffffff', nib: .6 }).dot([108, arcY(108) + 10], { size: 1.4 });
    });
  } },
};
function kit2() { return DrawKit.kit; }

// ── volume: one light from the upper left, the same on every world. Graded form shadow (three terminators),
//    occlusion at the bottom, reflected light inside the shadow edge, a highlight bloom, and lobes/gores shaded
//    on their own right side. Drawn in each world's own medium, at low pressure, over the world's base.
const crescent = (x0, x1, o0, o1) => [...arcPts(x0, x1, 2, -o0), ...arcPts(x0 + 5, x1 - 5, 2, -o1).reverse()];
function volume(S, v) {
  const B = DrawKit.BOX, c = (k) => B[k] || k, T = (col, w) => S.tool(v.kind || 'crayon', { color: c(col), width: w ?? v.width ?? 4 });
  const k = v.k ?? 1;
  if (v.gores) for (let i = 1; i < v.gores.length; i++) { const p1 = v.gores[i], p0 = v.gores[i - 1], wdt = (p1 - p0) * .34; T(v.mid, 2.6).fill(gore(p1 - wdt, p1, 20), { angle: 80, pressure: .45 * k }); T(v.hi, 1.6).stroke(meridian(p0 + (p1 - p0) * .25, 20).slice(6), { pressure: .4 * k }); }
  T(v.mid).fill(shadeSide(146, 92, 34), { angle: 25, pressure: .3 * k });
  T(v.mid).fill(shadeSide(170, 126, 24), { angle: -20, pressure: .34 * k });
  T(v.dark).fill(shadeSide(194, 166, 14), { angle: 40, pressure: .42 * k });
  T(v.dark).fill([[-8, 141], [248, 141], [248, 126], [120, 131], [-8, 129]], { angle: 3, pressure: .3 * k });
  if (v.rim) T(v.rim, 1.8).stroke(arcPts(196, 246, 2, -2.6), { pressure: .5 * k });
  if (v.hi) { T(v.hi).fill(crescent(48, 112, 2.5, 18), { angle: 12, pressure: .45 * k }); T(v.hi, 2.4).fill(crescent(62, 98, 3.5, 10), { angle: -28, pressure: .7 * k }); }
  if (v.spec) S.tool('oilpastel', { color: c(v.spec), width: 2 }).stroke(arcPts(70, 92, 2, -5), { pressure: .95, profile: 'taper' });
}
const GP = [-1.3, -1.0, -.72, -.46, -.22, 0, .22, .46, .72, 1.0, 1.3];
const VOL = {
  igloo: { kind: 'pastel', mid: 'sky', dark: 'dusk', hi: 'white', rim: 'cornflower' },
  hedgehog: { mid: 'umber', dark: 'cocoa', hi: 'sand', rim: 'clay' },
  balloon: { mid: 'dusk', dark: 'navy', hi: 'white', rim: 'sky', gores: GP, k: .8 },
  tent: { mid: 'clay', dark: 'umber', hi: 'butter', rim: 'marigold', gores: [-1.05, -.45, .45, 1.05] },
  haystack: { mid: 'ochre', dark: 'umber', hi: 'lemon', rim: 'marigold' },
  skep: { mid: 'ochre', dark: 'bark', hi: 'butter', rim: 'marigold' },
  canopy: { mid: 'fern', dark: 'pine', hi: 'lime', rim: 'leaf' },
  globe: { kind: 'pencil', mid: 'cornflower', dark: 'navy', hi: 'white', rim: 'sky', k: .8 },
  scallop: { mid: 'rose', dark: 'plum', hi: 'white', rim: 'blush' },
  yarn: { mid: 'dusk', dark: 'ink', hi: 'mist', rim: 'cornflower' },
  cat: { kind: 'pastel', mid: 'ochre', dark: 'umber', hi: 'ivory', rim: 'sand' },
  yurt: { mid: 'stone', dark: 'ash', hi: 'white', rim: 'sand' },
  kabocha: { mid: 'fern', dark: 'pine', hi: 'lime', rim: 'moss', gores: [-1.35, -1.05, -.78, -.52, -.26, 0, .26, .52, .78, 1.05, 1.35] },
  urchin: { kind: 'pastel', mid: 'plum', dark: 'ink', hi: 'lilac', rim: 'lilac' },
  bell: { mid: 'clay', dark: 'bark', hi: 'lemon', rim: 'marigold', spec: 'white' },
  pebble: { mid: 'stone', dark: 'ash', hi: 'white', rim: 'mist', k: .7 },
  beetle: { mid: 'teal', dark: 'ink', hi: 'lime', rim: 'lagoon', spec: 'white' },
  cap: { mid: 'umber', dark: 'bark', hi: 'peach', rim: 'clay' },
  hat: { mid: 'dusk', dark: 'navy', hi: 'mist', rim: 'cornflower' },
  tortoise: { kind: 'oilpastel', mid: 'umber', dark: 'bark', hi: 'sand', rim: 'ochre', k: .8 },
  tangerine: { mid: 'vermilion', dark: 'scarlet', hi: 'lemon', rim: 'marigold', spec: 'white', k: .6 },
  hill: { kind: 'pastel', mid: 'ash', dark: 'charcoal', rim: 'peach', k: .6 },
};
// run a world with its volume folded into its first cached block (so it is computed once per boil key)
function withVolume(S, key, fn) {
  const v = VOL[key]; if (!v) return fn();
  const orig = S.cached; let done = false;
  S.cached = (k, f2) => { if (done) return orig(k, f2); done = true; return orig(k + '|vol', (S2) => { f2(S2); volume(S2, v); }); };
  try { fn(); } finally { S.cached = orig; }
}

// ── timeline: [world, frames]; cut frames 31 57 83 94 100 106 119 134 147 161 176 189 203 218 226 236
//    244 255 267 275 285 293 301 312 319 325 333 341 348 356 362 369 376 383 389 394 399, end 501 ─────────────────
const TL = [
  ['line', 31], ['hill', 26], ['moon', 26], ['egg', 11], ['dandelion', 6], ['whale', 6], ['igloo', 13], ['bridge', 15],
  ['umbrella', 13], ['hedgehog', 14], ['dome', 15], ['kid', 13], ['tortoise', 14], ['balloon', 15],
  ['jellyfish', 8], ['tent', 10], ['haystack', 8], ['bubble', 11], ['lantern', 12],
  ['skep', 8], ['canopy', 10], ['globe', 8], ['scallop', 8], ['yarn', 11],
  ['cat', 7], ['yurt', 6], ['cloud', 8], ['kabocha', 8], ['urchin', 7], ['bulb', 8], ['bell', 6], ['pebble', 7],
  ['beetle', 7], ['cap', 7], ['hat', 6], ['dewdrop', 5], ['tangerine', 5], ['end', 102],
];
const DARKBASE = { moon: true, whale: true };
const TEXT = [{ from: 14, to: 18, str: 'look', size: () => 9 }, { from: 19, to: 23, str: 'a little', size: () => 11 }, { from: 24, to: 36, str: 'closer', size: (i) => 13 + 7 * (i - 24) / 12 }];

function blocks(S, str, x, base, size, seedKey, o) {
  const G = DrawKit.geom, R = S.rng('blocks', seedKey), DEG = Math.PI / 180;
  const word = [], tilt = R.gauss(0, 2.2) * DEG, wdx = R.range(-9, 9), wdy = R.range(-2.6, 1.4);
  let cx = x;
  for (const c of str) {
    const g = GL[c], w = g.w * size;
    if (g.s || g.dot) {
      const rot = Math.max(-12, Math.min(12, R.gauss(0, 6.2))) * DEG, dx = R.gauss(0, .035) * size, dy = R.gauss(0, .06) * size;
      const pc = [cx + w / 2, base - .45 * size];
      const tf = ([u, v]) => { const px = cx + u * size, py = base + v * size, ax = px - pc[0], ay = py - pc[1]; return [pc[0] + ax * Math.cos(rot) - ay * Math.sin(rot) + dx, pc[1] + ax * Math.sin(rot) + ay * Math.cos(rot) + dy]; };
      if (g.s) for (const st of g.s) word.push({ pts: G.spline(st.map(tf), size * .03) });
      if (g.dot) word.push({ dot: tf(g.dot) });
    }
    cx += (g.w + .1) * size + R.gauss(0, .018) * size;
  }
  const mid = [(x + cx) / 2, base - .45 * size];
  const W2 = ([px, py]) => { const ax = px - mid[0], ay = py - mid[1]; return [mid[0] + ax * Math.cos(tilt) - ay * Math.sin(tilt) + wdx, mid[1] + ax * Math.sin(tilt) + ay * Math.cos(tilt) + wdy]; };
  for (const s2 of word) { if (s2.pts) s2.pts = s2.pts.map(W2); else s2.dot = W2(s2.dot); }
  for (const s2 of word) {
    if (s2.dot) { o.idot(s2.dot); continue; }
    o.pen.stroke(s2.pts, { pressure: o.pressure, profile: 'swell', smooth: .35 });
    let run = [];
    const flush = () => { if (run.length > 3) o.fat.stroke(run.map(([px, py]) => [px + o.fatDx, py]), { pressure: o.fatP, profile: 'swell' }); run = []; };
    for (let i = 1; i < s2.pts.length; i++) { const [x0, y0] = s2.pts[i - 1], [x1, y1] = s2.pts[i]; if (y1 - y0 > Math.abs(x1 - x0) * .55) { if (!run.length) run.push(s2.pts[i - 1]); run.push(s2.pts[i]); } else flush(); }
    flush();
  }
}
function overlay(S, idx, dark) {
  const g = TEXT.find((x) => idx >= x.from && idx <= x.to); if (!g) return;
  const size = g.size(idx), w = measure(g.str) * size, nib = .55 + size * .03;
  const mk = () => dark ? S.tool('gel', { color: '#f6f1e6', nib, boil: .35 }) : S.tool('ballpoint', { color: '#1c1a24', nib, boil: .35 });
  const pen = mk(), fat = mk();
  blocks(S, g.str, CX - w / 2, 70, size, 'cut' + idx, { pen, fat, fatDx: nib * .55, pressure: .9, fatP: .8, idot: (p) => pen.dot(p, { size: nib * 2.4 }) });
}

// the end: title, then the sign, lifted off, then the arc rises back into the opening frame
const END = { paper: 'cartridge', draw(S, f) {
  const { seg, ease, BOX } = DrawKit, t = f.raw;            // raw time: the end is timed to the frame
  const ink = S.tool('ballpoint', { color: '#1c1a24', nib: .8, boil: .3 }), fat = S.tool('ballpoint', { color: '#1c1a24', nib: .8, boil: .3 });
  if (t < 1.28) {
    const s = 14, w = measure('arc') * s;
    S.drawOn('title', seg(t, 0, .44, ease.out), lettering(S, 'arc', CX - w / 2, 70, s, { pen: ink, fat, fatDx: .45, pressure: .85 }));
  } else if (t < 3.0) {
    const lift = 1 - seg(t, 2.64, 3.0, ease.in), on = seg(t, 1.28, 1.7, ease.out), p = Math.min(on, lift);
    const s = 10, w = measure('Jerry') * s, mark = 12, x0 = CX - (w + mark + 4) / 2;
    S.drawOn('mark', p, () => S.tool('oilpastel', { color: BOX.tangerine, width: 2.2 }).stroke(DrawKit.geom.arc([x0 + mark / 2, 70 - 3.5 + 7.5], 8.6, -Math.PI / 2 - .78, -Math.PI / 2 + .78, 16), { pressure: 1 }));
    S.drawOn('jerry', p, lettering(S, 'Jerry', x0 + mark + 4, 70, s, { pen: ink, fat, fatDx: .45, pressure: .85 }));
    const hs = 5.6, hw = measure('@ycdjry', .08) * hs, pencil = S.tool('graphite', { grade: '2B', boil: .3 });
    S.drawOn('handle', p, lettering(S, '@ycdjry', CX - hw / 2, 86, hs, { pen: pencil, track: .08, pressure: .7, idot: (q) => pencil.dot(q, { size: .9 }) }));
  } else if (t >= 3.24 && t < 4.0) {
    const dy = 70 * (1 - seg(t, 3.24, 4.0, ease.out));
    const g = S.tool('graphite', { grade: '2B' }), g2 = S.tool('graphite', { grade: '4B' }), P = arcPts(-6, 246, 2).map(([x, y]) => [x, y + dy]);
    g.stroke(P.slice(0, 60), { pressure: .75, profile: 'taper', smooth: .5 }); g2.stroke(P.slice(54), { pressure: .78, profile: 'taper', smooth: .5 });
  }
} };

let idx = 0;
const shots = TL.map(([key, frames], i) => {
  const dur = frames / 25;
  if (key === 'end') return { key, dur, paper: END.paper, boil: .35, draw: END.draw };
  const w = W[key] || BASE[key], dark = W[key] ? !!W[key].dark : !!DARKBASE[key];
  const draw = key === 'line'
    ? (S, f) => { if (f.step > 0) BASE.line.draw(S, { ...f, t: (f.t - .08) * 1.5 / 1.16 }); }            // the opening line keeps its breath in 1.24 s
    : (S, f) => { withVolume(S, key, () => w.draw(S, f)); overlay(S, i, dark); };
  return { key: key + i, dur, paper: key === 'line' ? 'cartridge' : w.paper, boil: w.boil, draw };
});
// the bookend: two frames of the finished opening line
shots.push({ key: 'bookend', dur: 0, paper: 'hotpress', draw: (S, f) => BASE.line.draw(S, { ...f, t: 2 }) });
module.exports = { title: 'arc II', kind: 'film', fps: 25, boil: .55, sheet: { w: 240, h: 135, ppm: 8, seed: 'arc-opus' }, shots: shots.filter((s) => s.dur > 0), TL };

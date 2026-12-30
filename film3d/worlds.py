"""The 38 worlds of arc, rebuilt as small handmade models. Each function builds one world and returns
{e: tip towards the camera (deg), yaw: start turn, w: turn speed (rad/s), live: fn(drawing) -> things rebuilt per drawing}.
Objects made with parent=True (the default through W) turn with the world; the rest stay with the camera."""
from kit3d import *
DEG = math.pi / 180
W = {}
def world(f): W[f.__name__] = f; return f

def band(y0, y1, soft=2.5, rag=5):
    return lambda x, y, P: step(y0 - soft, y0 + soft, y + rag * noise(P, .05, 4, y0)) * (1 - step(y1 - soft, y1 + soft, y + rag * noise(P, .05, 4, y1)))
def bands(*bs): return lambda x, y, P: [(c, a * band(y0, y1)(x, y, P)) for y0, y1, c, a in bs]
def wash(c, a, ang=-12):
    """The 2D film's crayon ground: slanted strokes with paper showing through."""
    def f(x, y, P):
        q = (ang + (hash(len(c)) % 3) * 4) * DEG; u, v = x * math.cos(q) + y * math.sin(q), y * math.cos(q) - x * math.sin(q)
        s = noise(np.stack([u * .05, v * 1.15, 0 * x], 1), 1, 2, 9) + .7 * noise(np.stack([u * .9, v * 2.2, 0 * x], 1), 1, 1, 3); return [(c, a * step(-.22, .32, s))]
    return f
def specks(n, count, seed, r0, r1, thmax=1.45):
    """0 at the middle of the nearest speck, 1 on its edge."""
    S = cap(count, seed, thmax).astype(np.float32); rr = rng(seed).uniform(0, 1, count).astype(np.float32) ** 3 * (r1 - r0) + r0; w = (n + .0022 * noise(n, 60, 2, seed)[:, None]).astype(np.float32); o = np.empty(len(n))
    for i in range(0, len(n), 40000): o[i:i + 40000] = (np.sqrt(np.maximum(0, 2 - 2 * (w[i:i + 40000] @ S.T))) / rr).min(1)
    return o

def day(k=3.0, sky='#dfe9f2', amb=.55, warm='#fff1dc', rim=1.2): sun((-22, -20, 27), k, warm); sun((26, 14, 14), rim, '#cfe0ff', 20); ambient(sky, amb)
def night(k=1.6, sky='#5D86C6', amb=.25, key='#dbe8ff', rim=1.2): sun((-22, -16, 26), k, key); sun((26, 12, 12), rim, '#5D86C6', 20); ambient(sky, amb)
def studio(k=1.0, sky='#dfe9f2', amb=.45): area((-19, -20, 30), (0, 0, 13), 13, 9000 * k, '#fff1dc'); area((24, 6, 22), (0, 0, 12), 8, 3000 * k, '#cfe0ff', 20); ambient(sky, amb)

def cap(n, seed, thmax=1.35, thmin=0.):
    """n directions spread evenly over the visible cap."""
    g = rng(seed); return dirs(np.arccos(g.uniform(math.cos(thmax), math.cos(thmin), n)), g.uniform(0, 2 * np.pi, n))
def lean(d, amt, g): v = d + g.normal(0, amt, d.shape); return v / np.linalg.norm(v, axis=1, keepdims=True)
def gores(ph, n, p=1.): return np.abs(np.sin(ph * n / 2)) ** p               # 0 on the seams, 1 mid-panel
def merid(ph, r=R, th0=.0, th1=1.6, n=40): th = np.linspace(th0, th1, n); return dirs(th, np.full(n, ph)) * r
def ops(d, kind=None, color=None, m=None): return [o for o in d['ops'] if not o.get('cached') and not o.get('text') and (kind is None or o['kind'] == kind) and (color is None or o.get('color') == color) and (m is None or o['m'] == m)]
def balls(P, r, col, material, n=6, **k): P = np.asarray(P, float); return scatter(t_ball(n, n * 2), np.broadcast_to(np.eye(3), (len(P), 3, 3)), P, np.broadcast_to(np.reshape(r, (-1, 1)), (len(P), 3)), lin(col), mat=material, **k)
def stars(d, dist=110):
    pts = [np.mean(o['pts'], 0) for o in d['ops'] if o.get('cached') and o['kind'] == 'gel']; g = rng(3); pts = [p for p in pts if p[1] < 72 or (p[1] < CY - math.sqrt(max(0, 150 ** 2 - (p[0] - CX) ** 2)))]
    if pts: balls(lift(pts, dist), g.uniform(.05, .17, len(pts)) * 1.5, 'white', glow(1.6))['fixed'] = True
def fixed(o): 
    if o: o['fixed'] = True
    return o

# ── 1-13: one thing after another ────────────────────────────────────────────────────────────────────────────
@world
def hill(d):
    backdrop('#C5BBAC', bands((-9, 30, 'stone', .55), (30, 60, 'blush', .75), (58, 84, 'ivory', .8), (84, 230, 'peach', .35)))
    sun((-30, -2, 14), 4.6, '#ffd0ac', 4); sun((-14, -26, 22), 1.3, '#e8d6d0', 15); ambient('#9a8f96', .6)
    g = rng(1)
    dome(lambda n, th, ph: -.10 + .10 * noise(n, 5, 4), lambda n, th, ph, o: mix('charcoal', 'cocoa', noise(n, 3, 3) + .4), mat=mat(rough=1, bump=(3, .5)))
    n = cap(26000, 2); scatter(t_cone(3, 1), basis(lean(n, .3, g)), n * (R - .32), np.stack([np.full(len(n), .018)] * 2 + [g.uniform(.16, .32, len(n))], 1), lin('charcoal'), mix('charcoal', 'ash', g.random(len(n)) * .6), mat(rough=1))
    e = 24 * DEG; base = turn(e, 0).T @ hit(141, 74.9 + .9); up = turn(e, 0).T @ np.array([.03, 0, 1.])
    at = lambda u, s=0, f=0: base + up * u + turn(e, 0).T @ np.array([s, f, 0])
    bark = mat('cocoa', rough=1, bump=(6, .6)); tubes([[at(-.1), at(.45, .02), at(.95, -.03), at(1.25, .0)], [at(.45), at(.7, .16), at(.9, .27)], [at(.6), at(.85, -.2), at(1.0, -.3)]], [.07, .045, .04], mat=bark)
    c = np.array([at(1.2 + q[2] * .5, q[0] * .68, q[1] * .5) for q in np.clip(g.normal(0, .48, (420, 3)), -.95, .95)]); scatter(t_ball(5, 7, .8), basis(g.normal(size=(420, 3))), c, g.uniform(.05, .13, (420, 1)), lin('black'), lin('cocoa'), mat(rough=1))
    return dict(e=24, w=.05)

@world
def moon(d):
    backdrop('#192544', wash('ink', .5)); stars(d); sun((-24, -12, 17), 4.0, '#fff8ea', 2); ambient('#5F7EA6', .10); g = rng(4)
    C, rad = [], []
    for o in d['ops']:
        if o.get('cached') and o['kind'] == 'pastel' and o['m'] == 'fill' and o['w'] == 1.6:
            p = np.array(o['pts']); h = hit(*p.mean(0)); 
            if h is not None: C.append(turn(30 * DEG, 0).T @ h / R); rad.append(np.ptp(p[:, 0]) / 2 / 150)
    C = np.concatenate([np.array(C), cap(150, 5, 1.5)]); rad = np.r_[np.array(rad) * 1.05, .008 + .035 * g.random(150) ** 3]
    def rel(n, th, ph):
        h = .05 * noise(n, 4, 5)
        for c, r in zip(C, rad): q = np.linalg.norm(n - c, axis=1) / r; h = h + r * 3.4 * (np.where(q < 1, (q * q - 1) * .55, 0) + .32 * np.exp(-((q - 1.05) / .22) ** 2))
        return np.minimum(h - .1, 0)
    dome(rel, lambda n, th, ph, o: mix('stone', 'ivory', .75 + noise(n, 2.2, 4)), n=520, m=1500, mat=mat(rough=1, spec=.1, bump=(4, .25)))
    return dict(e=30, w=.05)

@world
def egg(d):
    backdrop('#6b6a68', wash('charcoal', .5)); sun((-22, -18, 27), 2.9, '#fffaf0', 14); sun((26, 10, 10), .5); ambient('#d8dade', .28)
    dome(lambda n, th, ph: .012 * noise(n, 14, 3) - .012, lambda n, th, ph, o: mix('#efece4', '#b9aea0', (1 - step(.8, 1.1, specks(n, 420, 3, .0012, .010))) * .75), mat=mat(rough=.55, sss=.15, bump=(9, .12)))
    return dict(e=30, w=.12)

@world
def dandelion(d):
    backdrop('#9fb7ae', wash('sage', .7)); day(2.6, amb=.7); g = rng(6)
    dome(lambda n, th, ph: -3.4 + .1 * noise(n, 12, 2), 'sand', mat=mat(rough=1, bump=(5, .6)))
    n = cap(1000, 7, 1.3); tip = n * (R - .85 + g.normal(0, .06, (len(n), 1)))
    scatter(t_rod(4, 1), basis(n), n * (R - 3.4), np.stack([np.full(len(n), .018)] * 2 + [np.linalg.norm(tip, axis=1) - R + 3.4], 1), lin('sand'), lin('white'), mat())
    scatter(t_ball(5, 8), basis(n), n * (R - 3.1), [.05, .05, .28], lin('umber'), mat=mat())
    k = 26; a = np.tile(np.arange(k) * 2 * np.pi / k, len(n)) + np.repeat(g.random(len(n)) * 6, k); B = np.repeat(basis(n), k, 0); sp = g.uniform(.5, 1.15, len(a))
    v = B[:, :, 0] * (np.cos(a) * np.sin(sp))[:, None] + B[:, :, 1] * (np.sin(a) * np.sin(sp))[:, None] + B[:, :, 2] * np.cos(sp)[:, None]; T = np.repeat(tip, k, 0)
    L = np.minimum(g.uniform(.7, .95, len(a)), (R - np.linalg.norm(T, axis=1)) / np.cos(sp) * 1.0); scatter(t_cone(3, 1), basis(v), T, np.stack([np.full(len(a), .0075)] * 2 + [L], 1), lin('ivory'), lin('white'), mat(rough=.6, emit=.12))
    return dict(e=30, w=.25)

@world
def whale(d):
    backdrop('#0f2e32', bands((-9, 46, 'teal', .22), (46, 106, 'lagoon', .4))); day(2.4, 'lagoon', .5); sun((2, 26, 22), 1.3, 'mist', 30); g = rng(8); e = 18 * DEG
    dome(lambda n, th, ph: -.03 + .03 * noise(n * [1, .25, 1], 9, 3), lambda n, th, ph, o: mix('slate', 'ink', .45 + noise(n, 1.8, 3)) * .5, mat=mat(rough=.32, coat=.5, bump=(2, .12)))
    b = cap(420, 9, .95, .3); b = b[(b[:, 0] < .1) & (b[:, 1] < -.25) & (noise(b, 6, 2, 2) > .0)]; scatter(t_ball(6, 9, .3), basis(b), b * (R - .02), g.uniform(.05, .13, (len(b), 1)) * [1, 1, .7], lin('stone'), lin('ivory'), mat(rough=1))
    h = 11.6; n = 420; x, y = np.meshgrid(np.linspace(-90, 90, n), np.r_[np.linspace(-33, 20, 340), np.linspace(21, 400, 80)], indexing='xy'); x, y = x.ravel(), y.ravel(); P = np.stack([x, y, 0 * x], 1)
    q = np.hypot(x, y) - math.sqrt(R * R - h * h); z = h + .16 * noise(P * [.45, 1, 1], .75, 4) + .10 * np.exp(-(q / .35) ** 2)
    foam = np.exp(-(q / .28) ** 2) * (.6 + .6 * noise(P, 3, 3)) + step(.42, .6, noise(P * [.35, 1.3, 1], 1.5, 3, 7)) * .7
    mesh(np.stack([x, y, z], 1), grid_faces(420, n), mix(mix('teal', 'navy', step(-6, -16, y)) * .55, 'white', foam), mat(rough=.18, spec=.6, bump=(1.6, .2)))
    return dict(e=18, w=.0, live=lambda d: tubes([[hit(x, y + k, R + .03) for k in (-.8, .4, 1.6)] for o in ops(d, 'gel') for x, y in [np.mean(o['pts'], 0)] if y < 112 and hit(x, y - .8, R + .03) is not None], .035, mat=mat('white', rough=.1, emit=.3), live=True, name='fixed'))

@world
def igloo(d):
    backdrop('#1f2a44', wash('ink', .4)); stars(d); night(2.0, amb=.35); H = .60                      # H: one course, about 9 mm
    def rel(n, th, ph):
        k = np.floor(th * R / H / 1.5); f = th * R / H / 1.5 - k; cnt = np.maximum(3, np.round(2 * np.pi * np.sin((k + .5) * 1.5 * H / R) * R / 1.6)); u = ph / (2 * np.pi) * cnt + (k % 2) * .5; fu = u - np.floor(u)
        w = 1.6; ed = np.minimum(np.minimum(f, 1 - f) * 1.5 * H, np.minimum(fu, 1 - fu) * w); j = np.sin(np.floor(u) % cnt * 12.99 + k * 78.2) * .5 + .5
        return -.16 * (1 - step(0, .10, ed)) - .06 * j + .03 * noise(n, 9, 3) - .02
    dome(rel, lambda n, th, ph, o: mix('dusk', 'white', step(-.17, -.05, o)), n=600, m=1500, mat=mat(rough=.75, sss=.35, sss_r=(.4, .7, 1), bump=(5, .25)))
    e = 32 * DEG; door = hit(120, 137); halo(door + [0, -1.2, 0], 2.6, 'marigold', 1.6); point(door + [0, -1.1, .3], 260, 'marigold', .4)
    return dict(e=32, w=.0, live=lambda d: balls(lift([o['pts'][0] for o in ops(d, 'gel', m='dot')], 24), [o['size'] * .075 for o in ops(d, 'gel', m='dot')], 'white', mat('white', rough=1, emit=.5), live=True, name='fixed'))

@world
def bridge(d):
    backdrop('#e5dfcf', wash('mist', .5)); day(2.7, amb=.6); dw = D0; r0 = 150 * dw / F; f = dw / F
    n, m = 420, 1500; rr, a = np.meshgrid(np.r_[np.linspace(150, 163, 90), np.linspace(163.3, 262, n - 90)], np.linspace(.35, np.pi - .35, m), indexing='ij'); rr, a = rr.ravel(), a.ravel(); x, y = rr * np.cos(a), rr * np.sin(a)
    P = np.stack([x, y, 0 * x], 1); iv = np.floor(a / .052); vd = np.minimum(a / .052 - iv, 1 - a / .052 + iv) * .052 * rr; ro = 9 + (iv % 2) * 2
    kv = np.floor(y / 6); fy = y / 6 - kv; u = x / 14 + (kv % 2) * .5 + .12 * np.sin(kv * 7); iu = np.floor(u); fu = u - iu; bd = np.minimum(np.minimum(fy, 1 - fy) * 6, np.minimum(fu, 1 - fu) * 14)
    vous = rr < 150 + ro; ed = np.where(vous, np.minimum(np.minimum(vd, 150 + ro - rr), rr - 149.2), np.minimum(bd, rr - 150 - ro)); idv = np.where(vous, iv * 3.7 + 1, kv * 12.7 + iu * 4.1); j = np.sin(idv * 43.7) * .5 + .5
    out = np.where(vous, .38, .1) * step(0, .9, ed) + .12 * j * step(0, .9, ed) + .05 * noise(P, .5, 4)
    c = mix(mix('stone', 'ash', j * .9), 'sand', .35 * np.sin(idv * 9.1) ** 2) * (.35 + .65 * step(0, .8, ed))[:, None] * (1 + .15 * noise(P, .4, 4))[:, None]
    fixed(mesh(np.stack([x * f, dw - D - out, y * f], 1), grid_faces(n, m), c, mat(rough=1, bump=(3, .35))))
    s, a = np.meshgrid(np.linspace(0, 7, 120), np.linspace(.3, np.pi - .3, 900), indexing='ij'); s, a = s.ravel(), a.ravel(); iv = np.floor(a / .052); ed = np.minimum(np.minimum(a / .052 - iv, 1 - a / .052 + iv) * .052 * 150, np.minimum(s / 1.75 % 1, 1 - s / 1.75 % 1) * 17); rr = r0 + .06 * (1 - step(0, .8, ed))
    fixed(mesh(np.stack([rr * np.cos(a), dw - D - .45 + s, rr * np.sin(a)], 1), grid_faces(120, 900)[:, ::-1], mix('ash', 'stone', np.sin(iv * 43.7) * .5 + .5) * (.4 + .6 * step(0, .8, ed))[:, None], mat(rough=1, bump=(3, .4))))
    # the river and its far bank, laid out in sheet coordinates so they sit inside the arch as drawn
    x, t = np.meshgrid(np.linspace(-20, 260, 500), np.linspace(0, 1, 260), indexing='xy'); x, t = x.ravel(), t.ravel(); dd = 1 / ((1 - t) / 30 + t / 120); V = np.stack([(x - CX) * dd / F, dd - D, (CY - (142 - 32 * t)) * dd / F], 1); Q = V * [.35, 1.6, 0]; V[:, 2] += .07 * noise(Q, .8, 3)
    fixed(mesh(V, grid_faces(260, 500), mix(mix('mist', 'lagoon', .3 + .5 * t), 'white', step(.25, .45, noise(Q, .8, 3))), mat(rough=.2, spec=.5, emit=.35)))
    g = rng(10); bx = g.uniform(-10, 250, 260); P = lift(np.stack([bx, 110 - g.uniform(0, 5, 260) - 5 * np.abs(np.sin(bx * .05))], 1), 118); fixed(scatter(t_ball(12, 18, .4), basis(g.normal(size=(260, 3))), P, g.uniform(.7, 2.0, (260, 1)), lin('moss'), mix('sage', 'leaf', g.random(260)), mat(rough=1, emit=.25)))
    return dict(e=0, w=0)

@world
def umbrella(d):
    backdrop('#cedee8', wash('mist', .6)); day(2.4, 'sky', .8); N, tm = 10, .80; n, m = 160, 720
    t, ph = np.meshgrid(np.linspace(1e-3, 1, n), np.linspace(0, 2 * np.pi, m, endpoint=False), indexing='ij'); t, ph = t.ravel(), ph.ravel(); g = gores(ph, N); th = t * tm * (1 - .07 * g); r = R - .55 * t ** 2.5 * g - .02
    mesh(dirs(th, ph) * r[:, None], grid_faces(n, m, True), mix('navy', 'dusk', .25 + .5 * g * t + .3 * noise(dirs(th, ph), 3, 2)), mat(rough=.45, sheen=.5, coat=.15, bump=(12, .12)))
    P = [k * 2 * np.pi / N for k in range(N)]; metal = mat('slate', rough=.3, metal=.8); tubes([merid(p, R - .12, 0, tm) for p in P], .045, mat=metal); balls([merid(p, R - .05, 0, tm)[-1] for p in P], .13, 'ivory', mat('ivory', rough=.3))
    tubes([[(0, 0, R + .0), (0, 0, 3)]], .13, mat=mat('ink', rough=.3)); tubes([[merid(p, R - .1, 0, tm)[20], (0, 0, R - 2.6)] for p in P], .03, mat=metal)
    b = cap(420, 11, .74); scatter(t_ball(6, 9), basis(b), b * (R - .3 * 0) - 0, rng(1).uniform(.025, .07, (420, 1)) * [1, 1, .6], lin('white'), mat=mat('white', rough=.05, spec=.8, emit=.25))
    return dict(e=12, yaw=.31, w=.12, live=lambda d: tubes([lift(o['pts'], 25) for o in ops(d, 'gel', m='stroke')], .016, mat=mat('white', rough=.2, emit=.8), k=5, live=True, name='fixed'))

@world
def hedgehog(d):
    backdrop('#eee9d6', wash('sage', .8)); day(3.1, amb=.45); g = rng(12); dome(lambda n, th, ph: -1.25 + 0 * th, 'cocoa', n=120, m=300, mat=mat(rough=1))
    n = cap(8000, 13, 1.25); v = lean(n, .17, g); v = v + np.array([.0, .28, .0]); v /= np.linalg.norm(v, axis=1, keepdims=True); T = n * (R - 1.4)
    L = (R - (np.linalg.norm(T, axis=1))) / np.maximum(.45, (v * n).sum(1)) * g.uniform(.72, 1, len(n)); L = np.minimum(L, -(T * v).sum(1) + np.sqrt((T * v).sum(1) ** 2 + R * R - (R - 1.4) ** 2))
    V, Fc, t = t_cone(5, 5); scatter((V, Fc, step(.5, .62, t) * (1 - .75 * step(.86, .96, t))), basis(v), T, np.stack([np.full(len(n), .075)] * 2 + [L], 1), mix('bark', 'umber', g.random(len(n))), lin('ivory'), mat(rough=.5))
    return dict(e=32, w=.1)

@world
def dome_(d):
    def paint(x, y, P): l = lambda v, s, w: 1 - step(w * .5, w, np.abs((v / s + .5) % 1 - .5) * s); return [('lagoon', np.maximum(l(x, 5, .55), l(y, 5, .55)) * .22), ('cornflower', np.maximum(l(x - CX, 25, .7), l(y - 6, 25, .7)) * .3)]
    backdrop('#edf3ef', paint, tooth=.01); day(2.5, amb=.7); e = 14 * DEG; h = height_at(117, e); rh = math.sqrt(R * R - h * h); th = math.acos(h / R); card = mat(rough=.85, bump=(8, .06)); N = 20
    dome(lambda n, t, ph: -.03 * (1 - step(0, .012, np.abs((ph * N / 2 / np.pi + .5) % 1 - .5) * 2 * np.pi / N * np.sin(t))), lambda n, t, ph, o: mix('ash', '#eceae4', step(-.03, -.01, o)), thmax=th, m=2400, n=160, mat=card)
    s = np.linspace(-.02, th * .98, 60); W_ = .8; v = np.array([[sx * W_, -math.sin(q) * (R - .0) , math.cos(q) * (R - .0)] for q in s for sx in (-1, -.92, .92, 1)]); v[:, 1:] *= np.sqrt(np.maximum(0, R * R - v[:, :1] ** 2)) / R * (R + .0) / R; c = np.tile([[.05] * 3, [.75] * 3, [.75] * 3, [.05] * 3], (60, 1)); mesh(v * 1.004, grid_faces(60, 4), c, card)
    tubes([[p * np.array([1, 1, 1]) for p in ([q * W_ * .97, -math.sin(t) * R * .9995, math.cos(t) * R * .9995] for t in np.linspace(.1, th * .98, 40))] for q in np.linspace(-1, 1, 9)], .02, 'slate', mat())
    for r, z0, z1, col in ((rh + .35, h - .35, h, 'ivory'), (rh + .1, h - 6, h - .35, 'mist')):
        P = np.concatenate([ring(rh - .5, z1, 400), ring(r, z1, 400), ring(r, z0, 400)]); mesh(P, grid_faces(3, 400), lin(col), card, smooth=False)
    blue = mat('#4f86c6', emit=.5); red = mat('scarlet', emit=.35); fixed(tubes([[scr(CX, 4, 50), scr(CX, 80, 50)]] + [[scr(CX + 146 * math.sin(a), CY - 146 * math.cos(a), 50), scr(CX + 176 * math.sin(a), CY - 176 * math.cos(a), 50)] for a in (-.77, -.55, -.33, .33, .55, .77)], .045, mat=blue))
    q = scr(CX - 150 * math.sin(.5), CY - 150 * math.cos(.5), 26.); o = scr(CX, 132, 26.); fixed(tubes([[o, q], [q, scr(CX - 143 * math.sin(.475), CY - 143 * math.cos(.475), 26)], [q, scr(CX - 143 * math.sin(.525), CY - 143 * math.cos(.525), 26)]], .04, mat=red))
    return dict(e=14, w=.0)

@world
def kid(d):
    backdrop('#f7f5ef'); day(2.9, amb=.6); g = rng(14); clay = lambda c, **k: mat(c, rough=.55, sss=.08, bump=(1.6, .45), **k); e = 26 * DEG; inv = turn(e, 0).T
    dome(lambda n, th, ph: -.10 + .10 * noise(n, 7, 3), lambda n, th, ph, o: mix('leaf', 'fern', .3 + noise(n, 3, 2)), mat=mat(rough=.55, sss=.05, bump=(1.5, .5)))
    for k in range(5): x = np.linspace(-14, 254, 40); fixed(tubes([lift(np.stack([x, -3 + k * 4.6 + 1.3 * np.sin(x * .06 + k * 2)], 1), 60)], .42, mat=clay('cornflower')))
    sunc = scr(30, 32, 45); q = lambda r, a: sunc + np.array([math.cos(a), 0, math.sin(a)]) * r * 45 / F
    fixed(scatter(t_ball(16, 24, .06), np.eye(3)[None], sunc[None], np.array([[1.1, .5, 1.1]]), lin('marigold'), mat=clay('marigold'))); fixed(tubes([[q(12.5, i * .698 + .2), q(18, i * .698 + .2)] for i in range(9)], .17, mat=clay('marigold')))
    b = inv @ hit(119.5, 75.6); ax = inv @ np.eye(3); up, rt, fr = ax[:, 2], ax[:, 0], -ax[:, 1]; M = np.stack([rt, -fr, up], 1)
    p = lambda x, y, z: b + rt * x * .0927 + up * y * .0927 + fr * z * .0927
    put = lambda c, x, y, z, s, bev=.25: scatter(t_box(bev), M[None], p(x, y, z)[None], np.array([s]) * .0927, lin(c), mat=clay(c)); put('sand', 0, 5, 0, (7.5, 6, 6)); put('bark', 3.4, 2.7, 6.0, (2, .5, 3.2)); put('sky', -3.2, 6, 6.0, (1.7, .5, 1.7)); put('bark', -4.4, 18, 0, (1.5, 1.5, 3.4))
    V = np.array([p(x, y, z) for z in (7.5, -7.5) for x, y in ((-9.6, 10.4), (0, 19.3), (9.6, 10.4))]); mesh(V, [[0, 2, 1], [3, 4, 5], [0, 1, 4], [0, 4, 3], [1, 2, 5], [1, 5, 4], [2, 0, 3], [2, 3, 5]], None, clay('umber'), smooth=False).modifiers.new('b', 'BEVEL').width = .08
    from numpy import interp; hx, hy = 112, 75; S = np.array([[4, -20], [7, -24], [3, -28], [8, -32], [5, -37], [11, -41]], float); u = np.linspace(0, 5, 40); fixed(tubes([lift(np.stack([hx + interp(u, range(6), S[:, 0]) - .6, hy + interp(u, range(6), S[:, 1])], 1), D0)], .12, mat=clay('ash')))
    for x, y in ((44, 120), (70, 112), (176, 110), (205, 121)):
        c = inv @ hit(x, y + 6); u = c / np.linalg.norm(c); o = c + inv @ np.array([0, 0, .75]); tubes([[c, o]], .07, mat=clay('fern')); balls([o + inv @ np.array([math.cos(a) * .19, -.05, math.sin(a) * .19]) for a in np.arange(5) * 1.257], .14, 'rose', clay('rose')); balls([o + inv @ np.array([0, -.17, 0])], .1, 'butter', clay('butter'))
    return dict(e=26, w=.05)

@world
def tortoise(d):
    backdrop('#bd9a6c', wash('sand', .5)); day(2.9, 'sand', .45); g = rng(15); S = [dirs(np.array([.0]), np.array([0.]))]
    for t, n, o in ((.36, 6, .3), (.72, 11, 0), (1.05, 16, .2), (1.4, 20, 0)): S.append(dirs(np.full(n, t) + g.normal(0, .02, n), np.arange(n) * 2 * np.pi / n + o + g.normal(0, .02, n)))
    S = np.concatenate(S)
    def f(n): q = n @ S.T; k = np.argpartition(-q, 1, 1)[:, :2]; a = np.arccos(np.clip(np.take_along_axis(q, k, 1), -1, 1)); a.sort(1); return a[:, 0], a[:, 1] - a[:, 0], np.argmax(q, 1)
    sv = {}
    def rel(n, th, ph): a, b, i = sv['f'] = f(n + .012 * noise(n, 6, 2)[:, None]); return -.42 * (1 - step(0, .10, b)) - .05 * (np.sin(b * 62) * .5 + .5) * step(.03, .08, b) + .012 * noise(n, 14, 2) - .01
    def col(n, th, ph, o): a, b, i = sv['f']; c = mix('umber', 'moss', step(.02, .12, b)); c = mix(c, 'sand', step(.17, .27, b) * .8); return c * (.16 + .84 * step(.008, .035, b))[:, None] * (.82 + .25 * (np.sin(b * 62) * .5 + .5) + .14 * np.sin(i * 7.7))[:, None]
    dome(rel, col, n=520, m=1500, mat=mat(rough=.38, coat=.3, bump=(6, .15)))
    return dict(e=34, yaw=.2, w=.12)

def cloudlet(x, y, dist, s, seed=2, live=True):
    g = rng(seed); c = scr(x, y, dist); P = np.array([[-1.15, 0, .0, .55], [-.45, 0, .28, .72], [.35, 0, .2, .8], [1.05, 0, -.02, .55], [0, -.2, -.12, .7]]) * s; return scatter(t_ball(14, 20, .12), basis(g.normal(size=(5, 3))), c + P[:, :3], P[:, 3:], lin('white'), mat=mat('white', rough=1, emit=.12), live=live, name='fixed')
@world
def balloon(d):
    backdrop('#f6e5aa', wash('mist', .75)); day(3.0, amb=.55); N = 24; cols = np.array([lin(BOX[c]) for c in ('cornflower', 'ivory', 'lemon', 'ivory', 'sage', 'ivory')])
    rel = lambda n, th, ph: -.55 * np.minimum(1, th * 2.2) * (1 - gores(ph, N, .55)) - .0; col = lambda n, th, ph, o: cols[np.floor(ph / (2 * np.pi) * N + 1e-6).astype(int) % 6] * (1 - .1 * step(.5, 0, np.abs((th * 9) % 1 - .5) * 9))[:, None]
    dome(rel, col, n=260, m=2400, mat=mat(rough=.5, sheen=.3, bump=(10, .08))); tubes([merid(k * 2 * np.pi / N, R - .5) * np.linspace(1.03, 1, 40)[:, None] for k in range(N)], .03, 'dusk', mat())
    tubes([ring(R * math.sin(.09), R * math.cos(.09), 80)], .06, 'dusk', mat())
    return dict(e=33, yaw=.13, w=.16, live=lambda d: cloudlet(230 - d['t'] * 22, 26, 60, 1.25))

# ── 14-18: look ──────────────────────────────────────────────────────────────────────────────────────────────
@world
def jellyfish(d):
    backdrop('#101013', wash('ink', .5)); g = rng(16); e = 13 * DEG; h = height_at(119, e); th = math.acos(h / R); night(1.0, 'lilac', .22); point((0, -4, 9), 900, 'lilac', 3)
    N = 48; c = lambda n, t, ph, o: mix(mix('plum', 'lilac', .35 + .5 * noise(n, 5, 3) + .5 * (1 - gores(ph, N, .6))), 'blush', step(R * th - 1.5, R * th - .2, t * R) + 1.1 * step(.55, 1, np.abs(np.sin(ph * 4)) ** 8 * step(.2, .5, t) * (1 - step(.5, .62, t))))
    dome(lambda n, t, ph: -.07 * (1 - gores(ph, N, .5)) * step(.05, .3, t) - .5 * step(th - .05, th, t) * np.abs(np.sin(ph * 24)), c, thmax=th, n=220, m=1500, mat=mat(rough=.25, sss=.5, coat=.5, emit=.42, alpha=.82))
    film = dome(lambda n, t, ph: .0 * t, None, thmax=th, n=80, m=300, mat=rim_film([(0, 'white', .95), (.12, 'blush', .7), (.45, 'rose', .22), (1, 'lilac', 0)], .04, .5))
    g2 = np.arange(9) * .7; arms = mat('blush', rough=.4, emit=.35, sss=.4)
    def live(d):
        T = []
        for o in ops(d, 'pastelpencil', '#F0B9A9'):
            p = np.array(o['pts']);
            if not 20 < p[0, 0] < 220: continue
            T.append(lift(np.stack([p[:, 0], 118 + (p[:, 1] - 120) * 1.4], 1), 29 + 3 * math.sin(p[0, 0] * 1.7)))
        tubes(T, .055, mat=arms, taper=True, live=True, name='fixed'); dots = ops(d, 'gel', m='dot'); balls(lift([o['pts'][0] for o in dots], 23), [o['size'] * .035 for o in dots], 'white', glow(1.3), live=True, name='fixed')
    return dict(e=13, w=.15, live=live)

@world
def tent(d):
    backdrop('#d6decd', wash('mint', .6)); day(3.1, amb=.5); N = 10
    rel = lambda n, th, ph: -.3 * step(.03, .5, th) * gores(ph, N, 1.2) + .02 * noise(n, 7, 3) - .02
    col = lambda n, th, ph, o: mix(mix('ochre', 'marigold', .4 + .7 * noise(n * [1, 1, .3], 5, 3)), 'clay', (np.floor(ph / (2 * np.pi) * N + 1e-6) % 2) * .75)
    dome(rel, col, n=300, m=1200, mat=mat(rough=.9, sheen=.3, bump=(14, .15))); P = [k * 2 * np.pi / N for k in range(N)]
    tubes([merid(p, R - .1) for p in P], .11, 'bark', mat(rough=.6, bump=(5, .3))); st = np.arange(.12, 1.5, .035)
    S = np.array([dirs(np.array([t]), np.array([p + s * .16 / R / math.sin(t)]))[0] * (R - .06) for p in P for s in (-1, 1) for t in st]); balls(S, .032, 'ivory', mat('ivory'), n=4)
    balls([(0, 0, R - .12)], .28, 'bark', mat('bark')); g = rng(17); x = g.uniform(-14, 254, 1500); b = lift(np.stack([x, g.uniform(139, 146, 1500)], 1), 25.); fixed(scatter(t_leaf(), basis(g.normal(0, .16, (1500, 3)) + [0, 0, 1], g.random(1500) * 6), b, np.stack([np.full(1500, .16), np.full(1500, .16), g.uniform(.35, .85, 1500)], 1), lin('pine'), mix('leaf', 'fern', g.random(1500)), mat()))
    return dict(e=30, yaw=.16, w=.14)

@world
def haystack(d):
    backdrop('#ecd9d0', bands((-9, 34, 'lilac', .65), (32, 84, 'peach', .8), (84, 230, 'butter', .4))); sun((-26, -14, 17), 3.6, '#ffe6c0', 5); sun((24, 14, 12), 1.0, '#c9b6e8', 20); ambient('blush', .42); g = rng(18)
    dome(lambda n, th, ph: -.4 + .1 * noise(n, 6, 3), 'umber', n=120, m=400, mat=mat(rough=1)); n = cap(42000, 19, 1.3); v = np.cross(n, g.normal(size=n.shape)); v[:, 2] -= .5; v /= np.linalg.norm(v, axis=1, keepdims=True); v = v + n * g.normal(.05, .13, (len(n), 1)); v /= np.linalg.norm(v, axis=1, keepdims=True)
    L = g.uniform(.5, 1.25, len(n)); T = n * (R - .36 + .28 * g.random((len(n), 1)) ** .7) - v * L[:, None] / 2; c = mix('butter', 'lemon', g.random(len(n))); c = np.where(g.random((len(n), 1)) < .10, lin('umber'), c)
    end = np.linalg.norm(T + v * L[:, None], axis=1); ok = end < R + .10; scatter(t_rod(4, 1), basis(v)[ok], T[ok], np.stack([np.full(len(n), .024)] * 2 + [L], 1)[ok], c[ok], c[ok] * .8, mat(rough=.6))
    return dict(e=31, w=.1)

@world
def bubble(d):
    backdrop('#dfe9ee', bands((-9, 100, 'sky', .75), (98, 230, 'sage', .85))); area((-16, -24, 28), (0, 0, 13), 7, 9000); ambient('white', .5)
    st = [(0, 'dusk', .85), (.09, 'lilac', .95), (.2, 'cornflower', .8), (.32, 'mint', .85), (.45, 'lemon', .85), (.58, 'rose', .75), (.72, 'lilac', .5), (.86, 'sky', .28), (1, 'mint', .10)]
    dome(None, None, thmax=2.0, n=160, m=400, mat=rim_film(st, .10, .62, swirl=.34)); wob = dome(None, None, thmax=2.0, n=100, m=300, r=R - .02, mat=rim_film([(0, 'white', .0), (.6, 'rose', .22), (.8, 'lemon', .16), (1, 'white', .03)], .0, .9, swirl=.8))
    def win(x0, x1, o0, o1): return lift([(CX + (150 - o) * math.cos(a), CY - (150 - o) * math.sin(a)) for o in np.linspace(o0, o1, 8) for a in np.linspace(math.acos((x0 - CX) / 150), math.acos((x1 - CX) / 150), 30)], 24.)
    for q, k in ((win(70, 104, 6, 15), 1.), (win(158, 170, 9, 13), .7)): fixed(mesh(q, grid_faces(8, 30), lin('white'), glow(1.0 * k)))
    return dict(e=30, w=.9)

@world
def lantern(d):
    backdrop('#211d1c'); night(.55, 'marigold', .08, '#ffd9a0', .5); gl = {}
    def rel(n, th, ph): return -.13 * (1 - np.abs(np.sin(th * R / 1.15 * np.pi)) ** .6) - .02
    def col(n, th, ph, o): q = proj((turn(30 * DEG, 0) @ (n * R).T).T); t = np.clip(np.hypot((q[:, 0] - 120) / 118, (q[:, 1] - 150) / 74), 0, 1.2); c = mix('ivory', 'butter', t * 3); c = mix(c, 'marigold', (t - .3) * 2.2); c = mix(c, 'clay', (t - .72) * 1.7); return c * (1.45 - 1.0 * np.clip(t, 0, 1) ** 1.3 + .06 * noise(n * [1, 1, 4], 9, 3))[:, None]
    m = mat(rough=.9, emit=.8, bump=(7, .1)); dome(rel, col, n=700, m=500, mat=m); tubes([ring(R * math.sin(t), R * math.cos(t)) for t in np.arange(1, 19) * 1.15 / R], .055, 'umber', mat(rough=.8)); tubes([ring(1.0, R - .06, 90)], .15, 'bark', mat(rough=.5))
    halo(scr(120, 118, 60), 26, 'marigold', .10)
    def live(d): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .78 + .09 * (d['step'] % 3)
    return dict(e=30, w=.0, live=live)

# ── 19-23: a little ──────────────────────────────────────────────────────────────────────────────────────────
@world
def skep(d):
    backdrop('#b28d63', wash('sky', .75)); day(3.2, amb=.42); g = rng(20); h = .62; T = np.arange(0, 38) * h / R; L = [ring(max(.05, (R - .3) * math.sin(t)), (R - .3) * math.cos(t), 260) for t in T]
    th = np.arange(38) * h / R; dome(lambda n, t, ph: -.62 * (1 - np.sqrt(np.clip(1 - (2 * ((t * R / h + .5) % 1) - 1) ** 2, 0, 1))) * .55 - .0 + .025 * np.sin(ph * 260 * np.sin(t) + t * 40), lambda n, t, ph, o: mix(mix('ochre', 'marigold', np.floor(t * R / h + .5) % 2 * .7 + .3 * noise(n * [6, 6, 1], 4, 2)), 'bark', step(-.13, -.34, o)), n=900, m=1600, mat=mat(rough=.75, bump=(9, .3)))
    P, M = [], []
    for k in range(1, 38):
        t = k * h / R; n = max(6, int(2 * np.pi * math.sin(t) * R / .75)); a = np.arange(n) * 2 * np.pi / n + (k % 2) * .5; P.append(dirs(np.full(n, t - .5 * h / R), a) * (R - .06)); M.append(dirs(np.full(n, t - .5 * h / R + np.pi / 2), a + .25))
    P, M = np.concatenate(P), np.concatenate(M); scatter(t_ball(6, 8), basis(M), P, [.055, .055, .30], lin('bark'), mat=mat('bark', rough=.6))
    ye, bl, wi = mat('marigold', rough=.7, sheen=.4), mat('cocoa', rough=.6), mat('white', rough=.1, alpha=.6, emit=.3)
    def live(d):
        c = scr(*ops(d, 'ballpoint', m='ellipse')[0]['pts'][0], 27); B = lambda o, s, m, z=None: scatter(t_ball(10, 14), basis(np.array([z or (1., 0, 0)])), (c + np.array(o) * .16)[None], np.array([s]) * .16, lin('white'), mat=m, live=True, name='fixed')
        B((0, 0, 0), (1.35, 1.35, 2.1), ye); [B((x, 0, 0), (1.42 - abs(x) * .22, 1.42 - abs(x) * .22, .28), bl) for x in (-1.0, -.1, .8)]; B((2.2, 0, .2), (.95, .95, .95), bl); f = 1 if d['step'] % 2 else -1; [B((-.2, y * 1.0, 2.2), (.75, .16, 1.7), wi, (-.5, y * .9, 1. + .45 * f)) for y in (-1, 1)]
    return dict(e=31, w=.1, live=live)

@world
def canopy(d):
    backdrop('#f4eedf', bands((-9, 82, 'sky', .75))); day(3.4, amb=.45); g = rng(21); C = cap(900, 22, 1.3); cr = g.uniform(.9, 1.6, len(C))
    dome(lambda n, th, ph: -1.3 + .1 * noise(n, 5, 2), 'pine', n=100, m=300, mat=mat(rough=1)); k = 130; dd = dirs(np.arccos(g.uniform(-.1, 1, (len(C), k))), g.uniform(0, 6.283, (len(C), k)))
    B = basis(C); n = np.einsum('nij,nkj->nki', B, dd).reshape(-1, 3); c = np.repeat(C * (R - cr * .92)[:, None], k, 0); P = c + n * np.repeat(cr, k)[:, None] * g.uniform(.82, .96, (len(n), 1)); q = np.linalg.norm(P, axis=1); P *= np.minimum(1, (R - .12) / q)[:, None]
    up = np.linalg.norm(P, axis=1); t = step(R - 1.4, R - .1, up); col = mix(mix('pine', 'fern', t * 1.8), mix('leaf', 'lime', .15 + g.random(len(n))), t * .9 - .1 + .2 * np.repeat(np.sin(np.arange(len(C)) * 5.1), k))
    scatter(t_leaf(), basis(lean(n, .7, g), g.random(len(n)) * 6), P, g.uniform(.22, .36, (len(n), 1)), col * .75, col, mat(rough=.55, spec=.4), smooth=False)
    ink = mat('#1d1a2e', rough=.8)
    def live(d):
        o = ops(d, 'ballpoint', '#1d1a2e')[0]['pts']; p = lift(o, 28); p = p[2] + (p - p[2]) * [1.7, 1, 1.7]
        V = np.array([p[0], p[1] + [0, -.12, .0], p[1] + [0, .22, 0], p[2], p[2] + [0, .3, 0], p[3] + [0, -.12, 0], p[3] + [0, .22, 0], p[4]]); mesh(V, [[0, 1, 2], [1, 3, 4], [1, 4, 2], [3, 5, 6], [3, 6, 4], [5, 7, 6]], None, ink, live=True, name='fixed'); scatter(t_ball(8, 10), basis(np.array([[1., -.3, .1]])), p[2][None], np.array([[.07, .07, .2]]), lin('black'), mat=ink, live=True, name='fixed')
    return dict(e=30, w=.08, live=live)

@world
def globe(d):
    backdrop('#dcdad4', wash('stone', .45)); studio(1.0, amb=.5); g = rng(23)
    land = lambda n: noise(n, 1.75, 5, 5) - .10
    def rel(n, th, ph): return -.10 + .10 * step(0, .025, land(n)) + .05 * step(.05, .35, land(n)) * noise(n, 9, 3) - .02
    def grat(th, ph): w = .0035; a = np.abs((ph / .3142 + .5) % 1 - .5) * .3142 * np.sin(th); b = np.abs((th / .2618 + .5) % 1 - .5) * .2618; return 1 - step(w * .5, w, np.minimum(a, b))
    def col(n, th, ph, o): l = land(n); c = mix(mix('cornflower', 'sky', step(-.35, 0, l)), mix('sage', 'sand', .5 + 1.6 * noise(n, 2.5, 3, 8)), step(-.004, .004, l)); c = mix(c, 'bark', .6 * np.exp(-(l / .006) ** 2)); return mix(c, 'navy', .55 * grat(th, ph))
    dome(rel, col, n=700, m=2200, mat=mat(rough=.35, coat=.5, bump=(6, .05)))
    balls([(0, 0, R - .05)], .3, 'ochre', mat('ochre', rough=.25, metal=.9))
    return dict(e=34, yaw=2.2, w=.5)

@world
def scallop(d):
    backdrop('#ecd9d0', wash('sand', .5)); studio(1.0, 'blush', .55); N = 26; e = 0
    # ribs fan out from a hinge below the frame, so the outline is the fan's edge
    n, m = 420, 1500; r, a = np.meshgrid(np.linspace(.16, 1, n) ** .8, np.linspace(.35, np.pi - .35, m), indexing='ij'); r, a = r.ravel(), a.ravel(); u = (a - np.pi / 2 + .98) / 1.96 * N; f = np.abs(np.sin(u * np.pi)); g_ = np.stack([np.cos(a) * r, 0 * r, np.sin(a) * r], 1) * 6
    rad = D0 / F * 150 * r * (1 - .012 * (1 - f) * r ** 6); grow = np.sin(r ** 1.5 * 75 + .8 * noise(g_, .6, 2)); y = (D0 - D) - 5.2 * np.sqrt(np.clip(1 - r ** 2.2, 0, 1)) - .42 * f ** .8 * r - .035 * grow * step(.3, 1, r)
    c = mix(mix('rose', 'blush', f), 'ivory', .55 * step(.2, 1, grow) * (.3 + .7 * r) + .15 * noise(g_, 1, 3)); c = mix(c, 'plum', .45 * (1 - step(0, .45, f)))
    fixed(mesh(np.stack([rad * np.cos(a), y, rad * np.sin(a)], 1), grid_faces(n, m), c, mat(rough=.35, coat=.4, sss=.12, bump=(8, .06))))
    return dict(e=0, w=0, light=.35)

@world
def yarn(d):
    backdrop('#d6decd', wash('ivory', .7)); day(3.0, amb=.5); g = rng(24); dome(lambda n, th, ph: -.55 + 0 * th, 'navy', n=80, m=200, mat=mat(rough=1)); L, C, rr = [], [], []; pal = ['cornflower', 'dusk', 'cornflower', 'sky']
    for b in range(130):
        ax = g.normal(size=3); ax[2] *= .8; ax /= np.linalg.norm(ax); X = basis(ax[None])[0]; lay = R - .13 - .32 * (1 - b / 129); k = int(g.integers(4, 8)); c = lin(pal[b % 4]); a = np.linspace(0, 2 * np.pi, 110)
        for s in range(k): z = (s - k / 2) * .235; q = math.sqrt(lay ** 2 - z * z); L.append((X @ np.stack([q * np.cos(a), q * np.sin(a), z + .06 * np.sin(a * 3 + b)], 0)).T); C.append(c * g.uniform(.85, 1.1)); rr.append(.125)
    # keep only what the camera can see, and twist the strands with a fine diagonal colour
    m = mat(rough=.95, sheen=.6, bump=(7, .5)); tubes(L, rr, np.array(C), m, k=7)
    def live(d): p = np.array(ops(d, 'crayon', '#5D86C6')[0]['pts']); from mathutils import geometry; u = np.linspace(0, 1, 40); s = np.linspace(0, len(p) - 1, 40); q = np.stack([np.interp(s, range(len(p)), p[:, i]) for i in (0, 1)], 1); k = np.ones(7) / 7; q = np.stack([np.convolve(np.pad(q[:, i], 3, 'edge'), k, 'valid') for i in (0, 1)], 1); tubes([lift(q, D0 - .3)], .125, 'cornflower', m, live=True, name='fixed')
    return dict(e=30, w=.12, live=live)

# ── 24-36: closer ────────────────────────────────────────────────────────────────────────────────────────────
@world
def cat(d):
    backdrop('#8f918f', wash('stone', .5)); day(3.0, amb=.42); g = rng(25)
    def tab(n): s = np.sin(np.arctan2(n[:, 2], n[:, 0]) * 24 + 1.6 * noise(n, 2.5, 3)); return step(.25, .75, s) * step(-.5, .1, noise(n, 1.7, 2, 3) + .3)
    def cc(n): return mix(mix('sand', 'ochre', .5 + noise(n, 3, 3)), 'umber', tab(n) * .9)
    dome(lambda n, th, ph: -.38 + 0 * th, lambda n, th, ph, o: cc(n) * .45, n=200, m=600, mat=mat(rough=1)); n = cap(150000, 26, 1.25); flow = np.cross(n, [0., 1, 0]); flow /= np.linalg.norm(flow, axis=1, keepdims=True) + 1e-6
    v = n * .42 + flow * -.8 + g.normal(0, .16, n.shape) + .35 * np.stack([noise(n, 3, 2, s) for s in (1, 2, 3)], 1); v /= np.linalg.norm(v, axis=1, keepdims=True); T = n * (R - .42); L = g.uniform(.5, .85, len(n)); b = (T * v).sum(1); L = np.minimum(L, -b + np.sqrt(b * b + R * R - (R - .42) ** 2)); c = cc(n) * g.uniform(.8, 1.2, (len(n), 1))
    scatter(t_cone(3, 1), basis(v), T, np.stack([np.full(len(n), .016)] * 2 + [L], 1), c * .7, mix(c, 'ivory', np.full(len(n), .5)), mat(rough=.6, sheen=.3))
    return dict(e=30, w=.05)

@world
def yurt(d):
    backdrop('#b28d63', wash('sky', .85)); day(3.0, amb=.5); g = rng(27); s0, s1 = 3.1, 4.6
    def col(n, th, ph, o): s = th * R; c = mix('ivory', 'sand', .25 + .6 * noise(n, 4, 4)); b = step(s0 - .04, s0 + .04, s) * (1 - step(s1 - .04, s1 + .04, s)); z = np.abs(((ph * 40 / (2 * np.pi)) % 1) * 2 - 1); v = (s - s0) / (s1 - s0); zz = 1 - step(.10, .16, np.abs(v - .18 - z * .64)); return mix(mix(c, 'umber', b), 'marigold', b * zz)
    dome(lambda n, th, ph: -.07 + .05 * noise(n, 3, 3) - .06 * (1 - step(0, .03, np.abs((ph * 10 / 2 / np.pi) % 1 - .5) * .628 * np.sin(th))) * (th * R > s1) + .05 * step(s0 - .04, s0 + .04, th * R) * (1 - step(s1 - .04, s1 + .04, th * R)), col, n=700, m=1600, mat=mat(rough=1, sheen=.4, bump=(6, .4)))
    rope = mat('sand', rough=.9, bump=(10, .5)); L = [ring(R * math.sin(q / R), R * math.cos(q / R) - .02, 200) for q in (5.6, 5.85, 8.6, 8.85)]
    for k in range(24):
        for sg in (1, -1): t = np.linspace(5.85, 8.6, 30) / R; L.append(dirs(t, k * 2 * np.pi / 24 + sg * np.linspace(0, .52, 30)) * (R - .02))
    tubes(L, .06, mat=rope); tubes([ring(1.35, math.sqrt(R * R - 1.35 ** 2) - .14, 120)], .16, 'bark', mat(rough=.6)); a = np.arange(6) * np.pi / 6; tubes([[(1.35 * math.cos(q), 1.35 * math.sin(q), R - .16), (0, 0, R - .08), (-1.35 * math.cos(q), -1.35 * math.sin(q), R - .16)] for q in a], .07, 'umber', mat(rough=.6))
    return dict(e=36, w=.1)

@world
def cloud(d):
    backdrop('#a9c4e2', wash('cornflower', .7)); sun((-22, -16, 27), 2.6, '#fff4e2', 14); sun((26, 12, 8), .7, '#9db9e8', 20); ambient('#b9d0ee', .62); g = rng(28); n = cap(1500, 29, 1.35); r = .5 + 1.3 * g.random(len(n)) ** 2; T = n * (R - r)[:, None]; sh = noise(n, 2.6, 2) > .1; T = np.where(sh[:, None], T * .975, T)
    dome(lambda n, th, ph: -1.2 + .3 * noise(n, 4, 2), 'white', n=100, m=300, mat=mat(rough=1)); scatter(t_ball(22, 32, .16, 3), basis(g.normal(size=n.shape)), T, r[:, None] / 1.07, lin('white'), mat=mat('white', rough=1, spec=0, sss=.3, sss_r=(1, 1, 1), bump=(2.2, .5)))
    return dict(e=30, w=.12)

@world
def kabocha(d):
    backdrop('#c5bbac', wash('sand', .5)); day(3.0, amb=.42); N = 14; g = rng(30)
    dip = lambda th: -.55 * np.exp(-(th / .10) ** 2)
    def rel(n, th, ph): return -.75 * step(.0, .55, th) * (1 - gores(ph, N, .55)) + .05 * noise(n, 9, 4) + dip(th) * .4 - .03
    def col(n, th, ph, o): s = gores(ph, N, 1); c = mix(mix('pine', 'fern', .35 + .8 * noise(n, 4, 4)), 'lime', .55 * (1 - step(.0, .3, s)) + .7 * step(.34, .44, noise(n, 11, 2, 5)) + .25 * step(.93, 1, s)); return c * .9
    dome(rel, col, n=460, m=1600, mat=mat(rough=.45, coat=.15, bump=(6, .3))); tubes([[(0, 0, R - .5), (.02, 0, R - .15), (.1, 0, R + .02)]], .30, 'umber', mat(rough=.9, bump=(6, .8)), k=10); tubes([[(.05 * math.cos(a), .05 * math.sin(a), R - .1), (.42 * math.cos(a), .42 * math.sin(a), R - .22), (.95 * math.cos(a), .95 * math.sin(a), R - .32)] for a in np.arange(7) * .897], .1, 'umber', mat(rough=.9))
    return dict(e=36, yaw=.22, w=.13)

@world
def urchin(d):
    backdrop('#1c3a2e', wash('lagoon', .35)); night(2.6, 'lagoon', .4, '#f4ecff', 2.0); g = rng(31); body = mat(rough=.6, coat=.3)
    dome(lambda n, th, ph: -2.5 + .1 * noise(n, 9, 2), 'plum', n=120, m=300, mat=body); b = cap(2600, 32, 1.35); balls(b * (R - 2.5), .14, 'lilac', mat('lilac', rough=.5), n=5); n = cap(3000, 33, 1.32); v0 = lean(n, .1, g); c0, c1 = lin('plum'), mix('lilac', 'plum', (np.arange(len(n)) % 2) * .6) * 1.15; L0 = g.uniform(.7, 1, len(n)); sp = mat(rough=.35, coat=.4); ax = basis(n)
    def live(d):
        s = np.sin(d['t'] * 2 + np.arange(len(n))) * .05; v = v0 + ax[:, :, 0] * s[:, None]; v /= np.linalg.norm(v, axis=1, keepdims=True); T = n * (R - 2.6); q = (T * v).sum(1); L = (-q + np.sqrt(q * q + R * R - (R - 2.6) ** 2)) * L0
        scatter(t_cone(6, 3), basis(v), T, np.stack([np.full(len(n), .085)] * 2 + [L], 1), c0, c1, sp, live=True, name='turns')
    return dict(e=30, w=.1, live=live)

@world
def bulb(d):
    backdrop('#151517'); ambient('slate', .06); area((-16, -22, 30), (0, 0, 13), 8, 2600, '#dfe8ff').visible_glossy = False; fz = 24.6; warm = np.array([1., .55, .16])
    dome(None, None, n=160, m=400, thmax=2, mat=rim_film([(0, 'mist', .75), (.10, 'slate', .42), (.35, 'charcoal', .3), (1, 'black', .10)], .045, .7))
    x = np.linspace(0, 1, 211); w = 15; a = x * w * 2 * np.pi; c = scr(120, 124, fz); hw = 1.2
    p = np.stack([c[0] + (x - .5) * 2 * hw, c[1] + .12 * np.cos(a), c[2] + .12 * np.sin(a) + .10 * np.sin(x * np.pi)], 1); fil = fixed(tubes([p], .032, np.array([1., .80, .42]), glow(7))); z = lambda s: c + [s * hw, 0, 0]
    fixed(tubes([[z(-1), z(-1.05) - [0, 0, .5], z(-.6) - [0, 0, 2.2]], [z(1), z(1.05) - [0, 0, .5], z(.6) - [0, 0, 2.2]]], .035, 'ochre', mat(rough=.3, metal=.7, emit=.3))); point(c + [0, -.3, 0], 60, 'butter', .3)
    hs = []
    def live(d): k = .85 + .12 * (d['step'] % 3); [halo(c + [0, .3 + i * .1, 0], r, cc, s * k, live=True).__setitem__('fixed', True) for i, (r, cc, s) in enumerate(((1.7, 'lemon', .9), (3.6, 'marigold', .5), (8, 'tangerine', .16)))]
    q = lambda o, x0, x1: np.array([scr(CX + (150 - o) * math.cos(a), CY - (150 - o) * math.sin(a), 23.) for a in np.linspace(math.acos((x0 - CX) / 150), math.acos((x1 - CX) / 150), 40)]); fixed(tubes([q(7, 48, 92)], .10, 'white', glow(.95), taper=True)); fixed(tubes([q(7, 176, 188)], .05, 'mist', glow(.5), taper=True))
    return dict(e=30, w=0, live=live)

@world
def bell(d):
    backdrop('#efe4c8', wash('sand', .5)); area((-19, -20, 30), (0, 0, 13), 12, 9000, '#fff1dc'); area((22, 2, 22), (0, 0, 12), 5, 3200, '#ffdcae', 22); area((4, -34, 10), (0, 0, 12), 9, 1500, '#ffe9c8', 3); ambient('ochre', .55); g = rng(34)
    rg = lambda s: sum(np.exp(-((s - q) / w) ** 2) * a for q, w, a in ((1.55, .10, .10), (1.85, .10, .10), (4.5, .13, .14), (4.95, .13, .14), (7.6, .16, .12)))
    dome(lambda n, th, ph: np.minimum(-.10 + rg(th * R) - .03 * step(1.9, 1.95, th * R) + .012 * noise(n, 3.5, 3), 0), lambda n, th, ph, o: mix('ochre', mix('umber', 'lagoon', step(.2, .6, noise(n, 5, 4))), .22 + .5 * noise(n, 3.2, 5) + 3 * np.clip(-.06 - o, 0, .1)), n=900, m=700, mat=mat(rough=.27, metal=.9, bump=(4, .10)))
    s = 3.2 / R; n = 72; balls(dirs(np.full(n, s), np.arange(n) * 2 * np.pi / n) * (R - .08), .105, 'ochre', mat('ochre', rough=.25, metal=.9), n=8); tubes([ring(.45, R - .12, 60)], .1, 'ochre', mat('ochre', rough=.3, metal=.9))
    return dict(e=33, w=.12)

@world
def pebble(d):
    backdrop('#e3e8e8', wash('mist', .8)); day(2.8, amb=.5); vein = np.array([[-6, 118], [40, 104], [90, 99], [130, 106], [170, 96], [246, 88]], float); e = 30 * DEG
    def vd(n): q = proj((turn(e, 0) @ (n * R).T).T); return np.where(n[:, 1] < .35, np.abs(q[:, 1] - np.polyval(np.polyfit(vein[:, 0], vein[:, 1], 4), q[:, 0]) + 2.4 * noise(n, 4, 4)), 99)
    def col(n, th, ph, o): c = mix('slate', 'stone', .5 + .8 * noise(n, 1.7, 4)); c = mix(c, 'charcoal', (1 - step(.8, 1.1, specks(n, 1500, 5, .0015, .008))) * .75); c = mix(c, 'white', (1 - step(.8, 1.1, specks(n, 900, 6, .0015, .007))) * .7); w = 1.5 + .8 * noise(n, 5, 2, 3); return mix(c, 'white', 1 - step(w * .6, w, vd(n)))
    dome(lambda n, th, ph: -.03 + .03 * noise(n, 6, 4), col, n=700, m=2000, mat=mat(rough=.6, spec=.35, bump=(9, .15)))
    return dict(e=30, w=.1)

@world
def beetle(d):
    backdrop('#eee9d6', wash('sage', .7)); area((-19, -20, 30), (0, 0, 13), 11, 10500, '#fff6e6'); area((24, 4, 20), (0, 0, 12), 5, 4200, '#8fb4ff', 24); ambient('mint', .5); X = lambda n: np.arcsin(np.clip(n[:, 0], -1, 1))
    def rel(n, th, ph): u = X(n); g = np.abs(u); k = .135; f = np.abs((g / k) % 1 - .5) * k; y = np.arctan2(n[:, 2], -n[:, 1]) * R; pit = np.exp(-((f / .012) ** 2 + (((y / .42) % 1 - .5) * .42 / .13) ** 2)); return -.42 * np.exp(-(g / .012) ** 2) - .10 * pit * (g > .06) - .05 * np.exp(-(f / .02) ** 2)
    dome(rel, lambda n, th, ph, o: mix(mix('pine', 'teal', .55 + .7 * noise(n, 2, 3)), 'cornflower', step(.1, .75, n[:, 0]) * .6) * (.35 + .65 * step(-.2, -.03, o))[:, None], n=700, m=2000, mat=mat(rough=.25, metal=.75, coat=1, bump=(5, .04)))
    return dict(e=30, w=.12)

@world
def cap_(d):
    backdrop('#d6decd', wash('mint', .6)); studio(1.05, 'sage', .5); g = rng(36)
    dome(lambda n, th, ph: -.03 + .04 * noise(n, 2.4, 4) - .02, lambda n, th, ph, o: mix(mix('umber', 'clay', .55 + .9 * noise(n, 2, 4)), 'bark', step(.3, .9, noise(n, 9, 3)) * .5 + .35 * step(.5, 1.2, th)), mat=mat(rough=.42, coat=.25, sss=.1, bump=(7, .22)))
    inv = turn(30 * DEG, 0).T; nd = [[inv @ hit(x, y, R + .06) for x, y in zip(np.linspace(a, b, 24), np.linspace(c, e, 24) + 1.5 * np.sin(np.linspace(0, 3.1, 24)))] for a, b, c, e in ((70, 150, 92, 84), (71, 146, 93, 91))]; tubes(nd, .07, 'moss', mat(rough=.5), taper=True)
    b = cap(60, 37, 1.1); balls(b * (R - .0), g.uniform(.03, .07, 60), 'cocoa', mat('cocoa', rough=1), n=5)
    return dict(e=30, w=.1)

@world
def hat(d):
    backdrop('#ecd9d0', wash('ivory', .6)); day(3.0, amb=.5); g = rng(38); dome(lambda n, th, ph: -.45 + 0 * th, 'navy', n=80, m=300, mat=mat(rough=1)); P, Z, S, C = [], [], [], []; h = .40; pal = lambda k, j: 'ivory' if k in (8, 9, 17, 18) or (k in (12, 13, 14) and (j + (k == 13) * 2) % 4 < 2) else ('navy' if k in (10, 16) else 'cornflower')
    for k in range(1, 50):
        t = k * h / R; n = 16 * 2 ** (min(3, max(0, int(math.log2(max(1, 2 * np.pi * R * math.sin(t) / .62 / 16)) + .35)))); a = np.arange(n) * 2 * np.pi / n; wd = 2 * np.pi * R * math.sin(t) / n
        for s in (-1, 1):
            q = a + s * .25 * 2 * np.pi / n; P.append(dirs(np.full(n, t), q) * (R - .17)); tan = np.stack([-np.sin(q), np.cos(q), 0 * q], 1); Z.append(-dirs(np.full(n, t + np.pi / 2), q) + tan * s * .55); S.append(np.tile([wd * .23, .15, h * .82], (n, 1))); C.append(np.array([lin(pal(k, j)) for j in range(n)]))
    P, Z, S, C = map(np.concatenate, (P, Z, S, C)); z = Z / np.linalg.norm(Z, axis=1, keepdims=True); y = P / np.linalg.norm(P, axis=1, keepdims=True); y = y - z * (y * z).sum(1, keepdims=True); y /= np.linalg.norm(y, axis=1, keepdims=True); M = np.stack([np.cross(y, z), y, z], 2)
    scatter(t_ball(9, 12), M, P, S, C * g.uniform(.9, 1.08, (len(C), 1)), mat=mat(rough=1, sheen=.6, bump=(9, .6)))
    return dict(e=34, w=.13)

@world
def dewdrop(d):
    backdrop('#1c3a2e', bands((-9, 74, 'pine', .8), (74, 98, 'leaf', .75), (98, 230, 'fern', .8))); area((-18, -20, 32), (0, 0, 13), 8, 5000, '#ffffff'); area((22, 4, 20), (0, 0, 12), 4, 1500, '#cfe0ff', 16); ambient('mint', .5)
    e = 26 * DEG; h = height_at(121, e); x, y = np.meshgrid(np.linspace(-34, 34, 700), np.linspace(-24, 34, 500), indexing='xy'); x, y = x.ravel(), y.ravel(); v = np.abs(y - .12 * x + 9); u = np.abs(((x + .8 * v) / 5.) % 1 - .5) * 5; ve = np.maximum(np.exp(-(v / .3) ** 2), .7 * np.exp(-(u / .12) ** 2)); P = np.stack([x, y, 0 * x], 1)
    mesh(np.stack([x, y, h + .06 * noise(P, .5, 4) + .18 * ve - .02 * (y > 0) * y], 1), grid_faces(500, 700), mix(mix('fern', 'leaf', .5 + noise(P, .35, 4)), 'lime', ve), mat(rough=.4, coat=.3, bump=(3, .15)))
    # a drop holds the light at the far side: dark under the crown, bright towards the rim
    def col(n, th, ph, o): y = proj((turn(e, 0) @ (n * R).T).T); t = step(76, 122, y[:, 1] + (120 - y[:, 0]) * .07 + 3 * noise(n, 2, 2)); return mix(mix('pine', 'leaf', t * 2), mix('mint', 'white', t), t * 1.5 - .5)
    dome(None, col, n=300, m=700, thmax=math.acos(h / R), mat=mat(rough=.03, spec=.6, emit=.55, alpha=.82)); fixed(dome(None, None, n=120, m=300, thmax=1.9, r=R * 1.0008, mat=rim_film([(0, 'pine', .9), (.10, 'mint', .45), (.3, 'mint', .1), (1, 'white', 0)], .02, .5))).matrix_world
    q = [scr(CX + 143 * math.cos(a), CY - 143 * math.sin(a), 23.) for a in np.linspace(math.acos(-56 / 150), math.acos(-22 / 150), 40)]; fixed(tubes([q], .16, 'white', glow(1.2), taper=True)); fixed(balls([scr(106, 86, 23)], .11, 'white', glow(1.2)))
    return dict(e=26, w=.0, live=lambda d: None)

@world
def tangerine(d):
    backdrop('#f4eacb', bands((-9, 230, 'butter', .35))); studio(1.05, 'butter', .5); g = rng(40); S = cap(5200, 41, 1.4); from mathutils import kdtree
    n, m = 560, 1700; th, ph = np.meshgrid(np.linspace(1e-4, 1.5, n), np.linspace(0, 2 * np.pi, m, endpoint=False), indexing='ij'); N = dirs(th.ravel(), ph.ravel()); t = kdtree.KDTree(len(S)); [t.insert(s, i) for i, s in enumerate(S)]; t.balance(); vis = (turn(30 * DEG, 0) @ N.T).T[:, 1] < .5; q = np.full(len(N), 1.); q[vis] = [t.find(v)[2] for v in N[vis]]
    pit = np.exp(-(q / .0085) ** 2); th = th.ravel(); off = -.07 * pit - .55 * np.exp(-(th / .06) ** 2) + .03 * noise(N, 2.5, 3) * step(.05, .3, th) - .03 - .07 * np.abs(np.cos(ph.ravel() * 5)) * np.exp(-((th - .12) / .1) ** 2)
    c = mix(mix('tangerine', 'marigold', .25 + .7 * noise(N, 1.5, 3)), 'vermilion', .25 * step(.4, 1.2, th) + .35 * pit); mesh(N * (R + off)[:, None], grid_faces(n, m, True), c, mat(rough=.36, coat=.35, sss=.2, sss_r=(1, .4, .1), bump=(4, .1)))
    leaf = mat(rough=.6, bump=(6, .3)); a = np.arange(5) * 2 * np.pi / 5 + .3; z = np.stack([np.cos(a), np.sin(a), np.full(5, .06)], 1); X = basis(z); up = np.tile([0, 0, 1.], (5, 1)); up = up - z * (up * z).sum(1, keepdims=True); M = np.stack([np.cross(up, z), up, z], 2); scatter(t_leaf(), M, np.tile([0, 0, R - .22], (5, 1)), [1.0, .9, .95], lin('pine'), lin('fern'), leaf); tubes([[(0, 0, R - .4), (.02, 0, R - .06)]], .17, 'pine', leaf)
    return dict(e=34, w=.13)

W['dome'], W['cap'] = dome_, cap_

# ── the paper: the opening line and the end ──────────────────────────────────────────────────────────────────
def paper(d):
    """A real sheet a little behind the outline plane: marks are solid and cast soft shadows on it."""
    n, m = 200, 340; x, y = np.meshgrid(np.linspace(-20, 260, m), np.linspace(-15, 150, n), indexing='xy'); x, y = x.ravel(), y.ravel(); P = np.stack([x, y, 0 * x], 1); V = lift(P, D0 + .55); V[:, 1] += .01 * noise(P, .5, 3)
    fixed(mesh(V, grid_faces(n, m), lin((247, 245, 239)), mat(rough=1, spec=0, bump=(5, .10)))); sun((-12, -24, 20), 2.05, '#ffffff', 7); ambient('#ffffff', .52)
    M = {}
    def live(d):
        for i, o in enumerate(ops_all(d)):
            c = o.get('color') or '#3a3836'; r = {'graphite': .055, 'oilpastel': .15}.get(o['kind'], .065); c = c if o['kind'] != 'graphite' else '#3a3836'; r = .024 if o['kind'] == 'graphite' and np.ptp(o['pts'], 0).max() < 20 else r
            if c not in M: M[c] = mat(c, rough=.5, spec=.4, bump=(9, .2))
            if o['m'] == 'dot': balls(lift(o['pts'], D0 + .47), .10 if r > .06 else .04, c, M[c], n=8, live=True, name='fixed')
            elif len(o['pts']) > 1: tubes([lift(o['pts'], D0 + (.44 if d['key'] == 'end' and r != .055 else .3 if d['key'] == 'end' else .0))], r, mat=M[c], live=True, name='fixed')
    return dict(e=0, w=0, live=live)
def ops_all(d): return [o for o in d['ops'] if len(o['pts'])]
W['line'] = W['end'] = paper

def lettering(d, dark):
    """The word of this cut, standing on the crown: same strokes, tilts and offsets as the 2D film."""
    T = [o for o in d['ops'] if o.get('text')]
    if not T: return
    m = mat('#f6f1e6', rough=.4, emit=.55) if dark else mat('#0e0c12', rough=.6, spec=.2); w = T[0]['w'] * .062; z = D0 - 1.2
    fixed(tubes([lift(o['pts'], z) for o in T if o['m'] == 'stroke'], w, mat=m, k=10)); dots = [o['pts'][0] for o in T if o['m'] == 'dot']
    if dots: fixed(balls(lift(dots, z), w * 1.7, 'white', m, n=8))

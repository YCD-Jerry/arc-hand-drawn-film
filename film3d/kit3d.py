"""Small modelling kit for the 3D film: the camera that keeps the arc in place, numpy meshes, materials, lights.

The one rule of the film: every subject's top edge is the same circle (centre 120,224 mm, radius 150 mm on the
240x135 sheet). In 3D that is a sphere of radius R seen by a camera aimed at its centre, with the frame moved up
by lens shift. A sphere's outline does not change when it turns, so worlds can turn and tilt and the arc holds.
"""
import bpy, math
import numpy as np

R, D = 15.0, 40.0                                   # sphere radius, camera distance (1 unit = 10 mm at the centre)
F = 150 * math.sqrt(D * D - R * R) / R              # focal length in sheet mm
D0 = D - R * R / D                                  # depth of the plane that holds the outline
CX, CY = 120.0, 224.0
rng = np.random.default_rng

# ── sheet <-> space ──────────────────────────────────────────────────────────────────────────────────────────
def scr(x, y, d=D0):
    """The point at depth d that lands on sheet position (x, y) mm."""
    return np.array([(x - CX) * d / F, d - D, (CY - y) * d / F])

def lift(pts, d=D0):
    return np.array([scr(p[0], p[1], d) for p in pts])

def proj(V):
    d = V[:, 1] + D
    return np.stack([CX + V[:, 0] * F / d, CY - V[:, 2] * F / d], 1)

def hit(x, y, r=R):
    """Where the sight line through (x, y) meets the sphere of radius r (None past the outline)."""
    o = np.array([0, -D, 0.]); v = scr(x, y, 1) - o; v /= np.linalg.norm(v)
    b = o @ v; c = o @ o - r * r; q = b * b - c
    return None if q < 0 else o + v * (-b - math.sqrt(q))

def turn(e, yaw):
    """World -> view: spin about the subject's own axis, then tip its crown towards the camera."""
    c, s, cy, sy = math.cos(e), math.sin(e), math.cos(yaw), math.sin(yaw)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]]) @ np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1.]])

def height_at(y, e, r=R):
    """Height of the level cut through the sphere whose near rim shows at sheet height y."""
    lo, hi = 2.0, r * .999
    for _ in range(50):
        h = (lo + hi) / 2; q = turn(e, 0) @ np.array([0, -math.sqrt(r * r - h * h), h])
        lo, hi = (lo, h) if proj(q[None])[0, 1] < y else (h, hi)
    return h

# ── colour and noise ─────────────────────────────────────────────────────────────────────────────────────────
BOX = {}
def lin(c):
    if isinstance(c, str):
        c = BOX.get(c, c); c = [int(c[i:i + 2], 16) for i in (1, 3, 5)] if c[0] == '#' else [255] * 3
        c = np.array(c) / 255
    elif max(c) > 1: c = np.array(c) / 255
    else: return np.array(c, float)
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

def mix(a, b, t):
    a, b = (lin(v) if isinstance(v, str) else np.asarray(v, float) for v in (a, b)); t = np.clip(np.asarray(t, float), 0, 1)[..., None]
    return a * (1 - t) + b * t

def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def noise(P, scale=1, octaves=3, seed=0):
    """Value noise, about -1..1."""
    P = np.asarray(P, float) * scale + seed * 17.31; out = 0; amp = 1; tot = 0
    for _ in range(octaves):
        i = np.floor(P).astype(np.int64); f = P - i; f = f * f * (3 - 2 * f); v = 0
        for c in range(8):
            o = np.array([c & 1, c >> 1 & 1, c >> 2 & 1]); q = i + o
            h = (q[..., 0] * 374761393 + q[..., 1] * 668265263 + q[..., 2] * 2147483647) & 0xffffffff
            h = ((h ^ h >> 13) * 1274126177) & 0xffffffff; h = (h ^ h >> 16) / 2 ** 32
            v = v + h * np.prod(np.where(o, f, 1 - f), -1)
        out = out + amp * (v * 2 - 1); tot += amp; amp *= .5; P = P * 2.03 + 5.2
    return out / tot

# ── meshes ───────────────────────────────────────────────────────────────────────────────────────────────────
def mesh(V, Fc, col=None, mat=None, smooth=True, live=False, name='m'):
    V = np.asarray(V, np.float32); Fc = np.asarray(Fc, np.int32); k = Fc.shape[1]
    m = bpy.data.meshes.new(name)
    m.vertices.add(len(V)); m.vertices.foreach_set('co', V.ravel())
    m.loops.add(Fc.size); m.loops.foreach_set('vertex_index', Fc.ravel())
    m.polygons.add(len(Fc)); m.polygons.foreach_set('loop_start', np.arange(0, Fc.size, k, dtype=np.int32))
    m.polygons.foreach_set('use_smooth', np.full(len(Fc), smooth))
    if col is not None:
        c = np.asarray(col, np.float32); c = np.broadcast_to(c, (len(V), 3)); c = np.concatenate([c, np.ones((len(V), 1), np.float32)], 1)
        m.attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel())
    m.update(calc_edges=True); m.validate()
    o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o)
    if mat: m.materials.append(mat)
    o['live'] = live
    return o

def grid_faces(n, m, wrap=False):
    """Quads of an n x m vertex grid; wrap closes the second direction."""
    i, j = np.meshgrid(np.arange(n - 1), np.arange(m if wrap else m - 1), indexing='ij'); i, j = i.ravel(), j.ravel(); j2 = (j + 1) % m
    return np.stack([i * m + j, (i + 1) * m + j, (i + 1) * m + j2, i * m + j2], 1)

def dirs(th, ph): return np.stack([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)], -1)

def dome(rad=None, col=None, n=300, m=900, thmax=1.75, mat=None, r=R, **k):
    """A sphere cap about +Z. rad(d, th, ph) -> offset added to r; col(d, th, ph, off) -> linear colour."""
    th, ph = np.meshgrid(np.linspace(1e-4, thmax, n), np.linspace(0, 2 * np.pi, m, endpoint=False), indexing='ij'); th, ph = th.ravel(), ph.ravel()
    d = dirs(th, ph); off = rad(d, th, ph) if rad else np.zeros(len(d))
    c = col(d, th, ph, off) if callable(col) else (lin(col) if col is not None else None)
    return mesh(d * (r + off)[:, None], grid_faces(n, m, True), c, mat, **k)

def basis(z, spin=None):
    """n rotation matrices whose third column is z."""
    z = z / np.linalg.norm(z, axis=1, keepdims=True); a = np.where(np.abs(z[:, 2:]) < .9, [[0, 0, 1.]], [[1., 0, 0]])
    x = np.cross(a, z); x /= np.linalg.norm(x, axis=1, keepdims=True); y = np.cross(z, x)
    if spin is not None: c, s = np.cos(spin)[:, None], np.sin(spin)[:, None]; x, y = x * c + y * s, y * c - x * s
    return np.stack([x, y, z], 2)

def scatter(tpl, M, T, S, c0, c1=None, mat=None, **k):
    """One merged mesh of n copies of a template (V, F, t): t in 0..1 blends colour c0 -> c1 along each copy."""
    V, Fc, t = tpl; n = len(T); S = np.broadcast_to(np.asarray(S, float), (n, 3))
    P = np.einsum('nij,nvj->nvi', M, V[None] * S[:, None]) + T[:, None]
    c0 = np.broadcast_to(c0, (n, 3)); c1 = c0 if c1 is None else np.broadcast_to(c1, (n, 3))
    C = c0[:, None] * (1 - t[None, :, None]) + c1[:, None] * t[None, :, None]
    return mesh(P.reshape(-1, 3), (Fc[None] + (np.arange(n) * len(V))[:, None, None]).reshape(-1, Fc.shape[1]), C.reshape(-1, 3), mat, **k)

def t_cone(sides=5, rings=2, tip=.04):
    h = np.linspace(0, 1, rings + 1); a = np.arange(sides) * 2 * np.pi / sides
    V = np.array([[math.cos(q) * (1 - z + tip), math.sin(q) * (1 - z + tip), z] for z in h for q in a])
    return V, grid_faces(rings + 1, sides, True), V[:, 2]

def t_rod(sides=6, rings=2):
    h = np.linspace(0, 1, rings + 1); a = np.arange(sides) * 2 * np.pi / sides
    V = np.array([[math.cos(q), math.sin(q), z] for z in h for q in a]); return V, grid_faces(rings + 1, sides, True), V[:, 2]

def t_ball(n=8, m=12, lump=0, seed=0):
    th, ph = np.meshgrid(np.linspace(1e-3, np.pi - 1e-3, n), np.linspace(0, 2 * np.pi, m, endpoint=False), indexing='ij')
    d = dirs(th.ravel(), ph.ravel()); V = d * (1 + lump * noise(d, 1.7, 2, seed))[:, None]; return V, grid_faces(n, m, True), (d[:, 2] + 1) / 2

def t_leaf():
    V = np.array([[0, 0, 0], [.32, .1, .4], [0, 0, .45], [-.32, .1, .4], [.22, .08, .75], [0, 0, .8], [-.22, .08, .75], [0, -.05, 1.0]])
    return V, np.array([[0, 1, 2], [0, 2, 3], [1, 4, 5], [1, 5, 2], [2, 5, 6], [2, 6, 3], [4, 7, 5], [5, 7, 6]]), V[:, 2]

def t_box(bev=.12):
    s = [-1, -1 + bev, 1 - bev, 1]; V, Fc = [], []
    for ax in range(3):
        for sg in (-1, 1):
            b = len(V)
            for u in s:
                for v in s:
                    e = (abs(u) == 1) + (abs(v) == 1); p = [0, 0, 0]; p[ax] = sg * (1 - bev * .45 * e if e else 1); p[(ax + 1) % 3], p[(ax + 2) % 3] = u * (1 - .02 * e), v * (1 - .02 * e); V.append(p)
            q = grid_faces(4, 4) + b; Fc.append(q if sg > 0 else q[:, ::-1])
    V = np.array(V, float); return V, np.concatenate(Fc), (V[:, 2] + 1) / 2

def tubes(lines, rad, col=None, mat=None, k=8, taper=False, **kw):
    """Round-ended tubes along polylines. rad: one radius, or one per line."""
    VV, FF, CC, b = [], [], [], 0; an = np.arange(k) * 2 * np.pi / k
    for i, P in enumerate(lines):
        P = np.asarray(P, float); keep = np.r_[True, np.linalg.norm(np.diff(P, axis=0), axis=1) > 1e-5]; P = P[keep]
        if len(P) < 2: continue
        r = rad[i] if np.ndim(rad) else rad; t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-12
        rr = np.full(len(P), r); s = np.linspace(0, 1, len(P))
        if taper: rr = r * np.clip(np.minimum(s, 1 - s) * 7 + .25, 0, 1)
        caps = [(math.cos(q), math.sin(q)) for q in (1.5, 1.0, .5)]                     # (radius, reach)
        P = np.concatenate([[P[0] - t[0] * rr[0] * c[1] for c in caps], P, [P[-1] + t[-1] * rr[-1] * c[1] for c in caps[::-1]]])
        rr = np.r_[[rr[0] * c[0] for c in caps], rr, [rr[-1] * c[0] for c in caps[::-1]]]; t = np.concatenate([[t[0]] * 3, t, [t[-1]] * 3])
        x = np.cross(t[0], [0, 1, 0]); x = x if np.linalg.norm(x) > .1 else np.cross(t[0], [1, 0, 0]); X = []
        for q in t: x = x - q * (x @ q); x /= np.linalg.norm(x) + 1e-12; X.append(x)
        X = np.array(X); Y = np.cross(t, X)
        VV.append((P[:, None] + rr[:, None, None] * (X[:, None] * np.cos(an)[None, :, None] + Y[:, None] * np.sin(an)[None, :, None])).reshape(-1, 3))
        FF.append(grid_faces(len(P), k, True) + b); b += len(P) * k
        if col is not None: c = col[i] if np.ndim(col) == 2 else (lin(col) if isinstance(col, str) else col); CC.append(np.broadcast_to(c, (len(P) * k, 3)))
    if VV: return mesh(np.concatenate(VV), np.concatenate(FF), np.concatenate(CC) if CC else None, mat, **kw)

def ring(r, z, n=160, ph0=0, ph1=2 * np.pi): a = np.linspace(ph0, ph1, n); return np.stack([r * np.cos(a), r * np.sin(a), np.full(n, z)], 1)

# ── materials ────────────────────────────────────────────────────────────────────────────────────────────────
def mat(col=None, rough=.8, metal=0, spec=.3, coat=0, sheen=0, sss=0, sss_r=(1, .5, .3), bump=None, var=None, emit=0, trans=0, ior=1.45, alpha=1):
    """col None reads the mesh colour. bump=(scale, strength); var=(scale, amount) mottles the colour."""
    m = bpy.data.materials.new('mat'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; p = N['Principled BSDF']
    if col is None: a = N.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; src = a.outputs['Color']
    else: a = N.new('ShaderNodeRGB'); a.outputs[0].default_value = (*lin(col), 1); src = a.outputs[0]
    tc = N.new('ShaderNodeTexCoord')
    def nz(scale, detail=4): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; L.new(tc.outputs['Object'], n.inputs['Vector']); return n.outputs[0]
    if var:
        h = N.new('ShaderNodeHueSaturation'); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[3].default_value, mr.inputs[4].default_value = .3, .7, 1 - var[1], 1 + var[1]
        L.new(nz(var[0]), mr.inputs[0]); L.new(mr.outputs[0], h.inputs['Value']); L.new(src, h.inputs['Color']); src = h.outputs[0]
    L.new(src, p.inputs['Base Color'])
    for k, v in {'Roughness': rough, 'Metallic': metal, 'Specular IOR Level': spec, 'Coat Weight': coat, 'Coat Roughness': .12, 'Sheen Weight': sheen, 'Sheen Roughness': .5, 'Subsurface Weight': sss, 'Subsurface Scale': .6, 'Subsurface Radius': sss_r, 'Transmission Weight': trans, 'IOR': ior, 'Alpha': alpha}.items(): p.inputs[k].default_value = v
    if emit: L.new(src, p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = emit
    if bump: b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump[1]; b.inputs['Distance'].default_value = .12; L.new(nz(bump[0], 6), b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    return m

def glow(strength=1):
    """Flat light in the mesh colour."""
    m = bpy.data.materials.new('glow'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear()
    a = N.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; e = N.new('ShaderNodeEmission'); e.inputs[1].default_value = strength; o = N.new('ShaderNodeOutputMaterial')
    L.new(a.outputs['Color'], e.inputs[0]); L.new(e.outputs[0], o.inputs[0]); return m

def rim_film(stops, gloss=.25, reach=.45, base=0, swirl=0):
    """See-through skin that colours only where it turns away: a soap film, a thin glass. stops = [(pos, colour, strength)]"""
    m = bpy.data.materials.new('film'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear()
    g = N.new('ShaderNodeNewGeometry'); dot = N.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; L.new(g.outputs['Incoming'], dot.inputs[0]); L.new(g.outputs['Normal'], dot.inputs[1])
    ab = N.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L.new(dot.outputs['Value'], ab.inputs[0]); f = ab.outputs[0]
    if swirl:
        tc = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .22; n.inputs['Detail'].default_value = 2; n.inputs['Distortion'].default_value = 1.5; L.new(tc.outputs['Object'], n.inputs['Vector'])
        ma = N.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; L.new(n.outputs[0], ma.inputs[0]); ma.inputs[1].default_value = swirl; L.new(f, ma.inputs[2]); sb = N.new('ShaderNodeMath'); sb.operation = 'SUBTRACT'; L.new(ma.outputs[0], sb.inputs[0]); sb.inputs[1].default_value = swirl * .5; f = sb.outputs[0]
    mr = N.new('ShaderNodeMapRange'); mr.inputs[2].default_value = reach; L.new(f, mr.inputs[0])
    ra = N.new('ShaderNodeValToRGB'); cr = ra.color_ramp
    while len(cr.elements) < len(stops): cr.elements.new(.5)
    for e, (p, c, a) in zip(cr.elements, stops): e.position = p; e.color = (*(lin(c)), a)
    L.new(mr.outputs[0], ra.inputs[0])
    tr, em, gl, mx, ad, out = (N.new('ShaderNode' + k) for k in ('BsdfTransparent', 'Emission', 'BsdfGlossy', 'MixShader', 'MixShader', 'OutputMaterial'))
    gl.inputs['Roughness'].default_value = .05; L.new(ra.outputs['Color'], em.inputs[0]); L.new(ra.outputs['Alpha'], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2])
    ad.inputs[0].default_value = gloss; L.new(mx.outputs[0], ad.inputs[1]); L.new(gl.outputs[0], ad.inputs[2]); L.new(ad.outputs[0], out.inputs[0]); return m

def halo(center, r, col, k, live=False):
    """A soft disc of light facing the camera."""
    m = bpy.data.materials.new('halo'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear()
    a = N.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; e, t, ad, o = (N.new('ShaderNode' + q) for q in ('Emission', 'BsdfTransparent', 'AddShader', 'OutputMaterial'))
    L.new(a.outputs['Color'], e.inputs[0]); L.new(e.outputs[0], ad.inputs[0]); L.new(t.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], o.inputs[0])
    n, q = 24, 64; rr, an = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 2 * np.pi, q, endpoint=False), indexing='ij'); rr, an = rr.ravel(), an.ravel()
    ob = mesh(np.stack([rr * r * np.cos(an), 0 * rr, rr * r * np.sin(an)], 1) + center, grid_faces(n, q, True), lin(col)[None] * (k * (1 - rr) ** 2.2)[:, None], m, live=live)
    ob.visible_diffuse = ob.visible_glossy = ob.visible_shadow = False; return ob

# ── set ──────────────────────────────────────────────────────────────────────────────────────────────────────
def reset(w, h, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    s.render.engine = 'CYCLES'; c = s.cycles; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 6; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 12; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100; s.render.use_persistent_data = True
    s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.compression = 30
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(cam); s.camera = cam
    cam.location = (0, -D, 0); cam.rotation_euler = (math.pi / 2, 0, 0); cam.data.sensor_width = 36; cam.data.lens = 36 * F / 240; cam.data.shift_y = (CY - 67.5) / 240; cam.data.clip_end = 500
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True

def ambient(col, k): b = bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value = (*lin(col), 1); b.inputs[1].default_value = k

def _aim(o, frm, to): from mathutils import Vector; o.location = frm; o.rotation_euler = (Vector(to) - Vector(frm)).to_track_quat('-Z', 'Y').to_euler()

def sun(frm, k, col='#ffffff', soft=8):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = k; l.color = lin(col); l.angle = math.radians(soft); o = bpy.data.objects.new('sun', l); bpy.context.scene.collection.objects.link(o); _aim(o, frm, (0, 0, 0)); return o

def area(frm, to, size, k, col='#ffffff', sy=None):
    l = bpy.data.lights.new('area', 'AREA'); l.energy = k; l.color = lin(col); l.size = size
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = bpy.data.objects.new('area', l); bpy.context.scene.collection.objects.link(o); _aim(o, frm, to); return o

def point(loc, k, col, r=.5):
    l = bpy.data.lights.new('pt', 'POINT'); l.energy = k; l.color = lin(col); l.shadow_soft_size = r; o = bpy.data.objects.new('pt', l); bpy.context.scene.collection.objects.link(o); o.location = loc; return o

def backdrop(paper, paint=None, d=130, tooth=.05):
    """The sheet behind everything: paper colour, with paint(x, y, P) -> [(colour, coverage 0..1)] laid over it."""
    n, m = 541, 961; y, x = np.meshgrid(np.linspace(-4, 226, n), np.linspace(-8, 248, m), indexing='ij'); x, y = x.ravel(), y.ravel()
    P = np.stack([x, y, 0 * x], 1); c = np.broadcast_to(lin(paper), (len(x), 3))
    for col, a in (paint(x, y, P) if paint else []): c = c * (1 - np.clip(a, 0, 1)[:, None]) + lin(col) * np.clip(a, 0, 1)[:, None]
    c = c * (1 + tooth * noise(P, .9, 3, 4))[:, None]
    V = np.stack([(x - CX) * d / F, np.full(len(x), d - D), (CY - y) * d / F], 1)
    o = mesh(V, grid_faces(n, m), c, glow(1), name='backdrop'); o.visible_diffuse = o.visible_glossy = o.visible_shadow = False; return o

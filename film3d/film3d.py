"""arc in 3D.  python film3d.py [--scale 1] [--samples 32] [--drawings 0,5,9 | --shots | --part 0/2] [--out dir]
Renders one PNG per drawing (the film is on twos, so 501 frames are 261 drawings); finished ones are skipped."""
import sys, os, json, time, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit3d import *; import kit3d, worlds
A = argparse.ArgumentParser(); A.add_argument('--scale', type=float, default=1); A.add_argument('--samples', type=int, default=32); A.add_argument('--drawings'); A.add_argument('--shots', action='store_true')
A.add_argument('--keys'); A.add_argument('--part', default='0/1'); A.add_argument('--out', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')); A.add_argument('--threads', type=int, default=0); A = A.parse_args()
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'choreography.json'))); BOX.update(C['BOX']); DR = C['drawings']; os.makedirs(A.out, exist_ok=True)
DARK = {'moon', 'whale', 'igloo', 'jellyfish', 'lantern', 'cat', 'urchin', 'bulb', 'dewdrop'}
shots = {}
for i, d in enumerate(DR): shots.setdefault(d['shot'], []).append(i)
pick = {int(x) for x in A.drawings.split(',')} if A.drawings else None
if A.shots: pick = {v[int(len(v) * .6)] for v in shots.values()}
if A.keys: pick = {i for i in (pick if pick is not None else range(len(DR))) if DR[i]['key'] in A.keys.split(',')}
p, q = map(int, A.part.split('/')); path = lambda i: os.path.join(A.out, f'd{i:03d}.png')
from mathutils import Matrix
for s, ids in shots.items():
    if s % q != p: continue
    ids = [i for i in ids if (pick is None or i in pick) and not os.path.exists(path(i))]
    if not ids: continue
    t0 = time.time(); reset(round(1920 * A.scale), round(1080 * A.scale), A.samples); sc = bpy.context.scene
    if A.threads: sc.render.threads_mode = 'FIXED'; sc.render.threads = A.threads
    d = DR[ids[0]]; key = d['key']; w = worlds.W[key](d); worlds.lettering(d, key in DARK) if key not in ('line', 'end') else None; built = time.time() - t0
    for i in ids:
        d = DR[i]
        for o in [o for o in sc.objects if o.get('live')]: m = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m)
        if w.get('live'): w['live'](d)
        M = Matrix(turn(w['e'] * math.pi / 180, w.get('yaw', 0) + w.get('w', 0) * d['t']).tolist()).to_4x4()
        for o in sc.objects:
            if o.type == 'MESH' and not (o.get('fixed') or o.name.startswith(('fixed', 'backdrop', 'halo'))) and not (o.material_slots and o.material_slots[0].name.startswith('halo')): o.matrix_world = M
        sc.render.filepath = path(i) + '.tmp.png'; t1 = time.time(); bpy.ops.render.render(write_still=True); os.rename(path(i) + '.tmp.png', path(i))
        print(f'## {key} d{i} build {built:.0f}s render {time.time() - t1:.1f}s', flush=True)

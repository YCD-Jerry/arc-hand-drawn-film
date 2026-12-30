"""Puts the drawings on the film's own frame list: out/d###.png -> arc3d.mp4 (501 frames, 25 fps).
python assemble.py [--out dir] [--mp4 file] [--beside arc2.mp4 (2D film, for a side-by-side)]"""
import json, os, argparse, subprocess
H = os.path.dirname(os.path.abspath(__file__)); A = argparse.ArgumentParser(); A.add_argument('--out', default=H + '/out'); A.add_argument('--mp4'); A.add_argument('--beside'); A = A.parse_args()
C = json.load(open(H + '/choreography.json')); mp4 = A.mp4 or os.path.join(A.out, 'arc3d.mp4'); lst = os.path.join(A.out, 'frames.txt')
miss = [i for i in range(len(C['drawings'])) if not os.path.exists(f'{A.out}/d{i:03d}.png')]
if miss: raise SystemExit(f'missing drawings: {miss}')
X = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-movflags', '+faststart']
p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(C['fps']), '-c:v', 'png', '-i', '-', *X, '-crf', '16', mp4], stdin=subprocess.PIPE)
for i in C['frames']: p.stdin.write(open(f'{A.out}/d{i:03d}.png', 'rb').read())
p.stdin.close(); p.wait(); print(mp4)
if A.beside:
    o = mp4.replace('.mp4', '-beside.mp4'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', A.beside, '-i', mp4, '-filter_complex', '[0]scale=960:540[a];[1]scale=960:540[b];[a][b]hstack', *X, '-crf', '18', o], check=True); print(o)

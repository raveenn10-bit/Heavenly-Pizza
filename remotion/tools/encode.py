"""Averages the shutter samples of each frame and encodes the web files. usage: encode.py <Desktop|Mobile|Square> <frames dir>"""
import sys, glob, os, subprocess as sp
import numpy as np
from PIL import Image
name, src = sys.argv[1], sys.argv[2]; N = [10 if f < 64 or 87 <= f < 97 else 1 for f in range(105)]; H = os.path.dirname(os.path.abspath(__file__)); WEB = H + '/../../public/brand-intro'; OUT = H + '/../out'
os.makedirs(WEB, exist_ok=True); os.makedirs(OUT, exist_ok=True)
f = sorted(glob.glob(src + '/*.jpeg')); assert len(f) == sum(N), len(f)
w, h = Image.open(f[0]).size; master = f'{src}/master.mkv'; rng = np.random.default_rng(1)
p = sp.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', '30', '-i', '-', '-c:v', 'ffv1', master], stdin=sp.PIPE)
noise = rng.random((h, w, 1)).astype('float32') - .5                       # breaks up banding in the dark gradients
for i in range(105):
    a = sum(np.asarray(Image.open(x), dtype='float32') for x in f[sum(N[:i]):sum(N[:i + 1])]) / N[i]
    b = np.clip(a + (noise if i < 64 else 0) + .5, 0, 255).astype('uint8'); p.stdin.write(b.tobytes())
    if i == 104: Image.fromarray(b).save(f'{src}/last.png')
p.stdin.close(); assert p.wait() == 0
V = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-an']
run = lambda *a: sp.run(['ffmpeg', '-y', '-v', 'error', *a], check=True)
if name == 'Square':
    run('-i', master, '-i', OUT + '/reel-sound.wav', '-map', '0:v', '-map', '1:a', *V[:-1], '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT + '/heavenly-brand-reel-square.mp4')
else:
    n = f'{WEB}/heavenly-brand-intro-{name.lower()}'
    run('-i', master, *V, '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '25', '-maxrate', '3500k', '-bufsize', '3500k', '-movflags', '+faststart', n + '.mp4')
    vp = ['-c:v', 'libvpx-vp9', '-b:v', '1700k', '-maxrate', '3200k', '-crf', '34', '-row-mt', '1', '-deadline', 'good']
    run('-i', master, *V, *vp, '-pass', '1', '-passlogfile', src + '/vp', '-f', 'null', '-'); run('-i', master, *V, *vp, '-cpu-used', '1', '-pass', '2', '-passlogfile', src + '/vp', n + '.webm')
    if name == 'Desktop': Image.open(f'{src}/last.png').save(WEB + '/heavenly-brand-poster.webp', quality=86, method=6)

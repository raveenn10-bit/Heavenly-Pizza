"""Shrinks the supplied brand kit for the reel. usage: assets.py <kit folder>"""
import sys, os
import numpy as np
from PIL import Image
K = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); O = HERE + '/../public/'
def save(src, name, w):
    im = Image.open(src).convert('RGBA')
    a = np.array(im.getchannel('A')); ys, xs = np.where(a > 24)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); im.thumbnail((w, w), Image.LANCZOS); im.save(O + name + '.webp', quality=90)
for n in 'basil-leaf black-olive chicken-sausage grilled-chicken mozzarella-cheese mushroom red-onion green-bell-pepper red-bell-pepper tomato-slice flour-particles'.split():
    save(f'{K}/ingredients/{n}.png', n, 900 if n in ('basil-leaf', 'tomato-slice', 'flour-particles') else 640)
save(f'{K}/pizza/pizza-slice.png', 'pizza-slice', 1500)
# Single toppings already cut out for the Slice Studio
sheet = Image.open(HERE + '/../../public/images/studio/toppings.webp').convert('RGBA'); s = sheet.width // 8
for i, c in enumerate([8 + 2, 17, 26, 28, 33, 35, 38, 42, 44, 60]):
    sheet.crop((c % 8 * s, c // 8 * s, (c % 8 + 1) * s, (c // 8 + 1) * s)).save(O + f'bit-{i}.webp', quality=90)
# The official logo: white line work lifted off its own red, nothing redrawn
L = np.array(Image.open(HERE + '/../../assets/heavenly-logo.jpg').convert('RGB')).astype(float)
bg = np.median(L[:80, :80].reshape(-1, 3), axis=0); print('logo red', bg)
al = np.clip(((L[..., 1] - bg[1]) / (255 - bg[1]) - .04) / .92, 0, 1); ys, xs = np.where(al > .3)
out = np.dstack([np.full(al.shape + (3,), 255.), al * 255]).astype('uint8')
im = Image.fromarray(out, 'RGBA').crop((xs.min() - 6, ys.min() - 6, xs.max() + 7, ys.max() + 7)); print('logo', im.size); im.save(O + 'logo-white.png', optimize=True)

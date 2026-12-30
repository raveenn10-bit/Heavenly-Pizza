"""Turns "Heavenly Pizza" (Mr Dafoe, OFL) into outlines plus the pen path through the middle of every stroke."""
import json, os, math
import numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from PIL import Image, ImageDraw, ImageFont
from skimage.morphology import skeletonize
from scipy.ndimage import distance_transform_edt, gaussian_filter1d
H = os.path.dirname(os.path.abspath(__file__)); F = H + '/mr-dafoe.ttf'
font = TTFont(F); gs = font.getGlyphSet(); upm = font['head'].unitsPerEm; order = font.getGlyphOrder()
face = hb.Face(hb.Blob.from_file_path(F)); hf = hb.Font(face)
PX = 420; k = upm / PX; ft = ImageFont.truetype(F, PX)
def trace(ch):
    im = Image.new('L', (900, 900)); ImageDraw.Draw(im).text((250, 560), ch, font=ft, fill=255, anchor='ls')
    m = np.array(im) > 127; dist = distance_transform_edt(m); sk = skeletonize(m); P = set(map(tuple, np.argwhere(sk)))
    N8 = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    def nb(p):
        r = [(p[0] + a, p[1] + b) for a, b in N8 if (p[0] + a, p[1] + b) in P]
        o = [q for q in r if abs(q[0] - p[0]) + abs(q[1] - p[1]) == 1]      # ignore corner links next to a straight one
        return o + [q for q in r if q not in o and not any(abs(q[0] - s[0]) + abs(q[1] - s[1]) == 1 for s in o)]
    def graph():
        nodes = {p for p in P if len(nb(p)) != 2}; edges = []; seen = set()
        for n in nodes:
            for q in nb(n):
                if (n, q) in seen: continue
                path = [n, q]
                while path[-1] not in nodes:
                    nx = [r for r in nb(path[-1]) if r != path[-2]]
                    if not nx or len(path) > 9000: break
                    path.append(nx[0])
                seen.add((n, q)); seen.add((path[-1], path[-2])); edges.append(path)
        return nodes, edges
    for _ in range(4):                                                      # drop the little hairs skeletons grow
        nodes, edges = graph(); cut = False
        for e in edges:
            ends = [len(nb(e[0])) == 1, len(nb(e[-1])) == 1]
            if any(ends) and not all(ends):
                j = e[-1] if ends[0] else e[0]
                if len(e) < dist[j] * 1.25: P -= set(e) - {j}; cut = True
        if not cut: break
    nodes, edges = graph()
    if not edges and P: edges = [list(P)]
    def heading(path, start):
        a = path if start else path[::-1]; b = a[min(len(a) - 1, 26)]; v = np.subtract(b, a[0]).astype(float); return v / (np.linalg.norm(v) + 1e-6)
    left = list(range(len(edges))); strokes = []
    near = lambda a, b: abs(a[0] - b[0]) + abs(a[1] - b[1]) <= 5
    while left:
        deg = lambda p: sum(near(edges[i][0], p) + near(edges[i][-1], p) for i in left)
        c = [(i, s) for i in left for s in (True, False)]
        i, s = min(c, key=lambda t: (deg(edges[t[0]][0 if t[1] else -1]) % 2 == 0, edges[t[0]][0 if t[1] else -1][1] + .35 * edges[t[0]][0 if t[1] else -1][0]))
        cur = edges[i] if s else edges[i][::-1]; left.remove(i)
        while True:
            v = -heading(cur, False); opts = []
            for i in left:
                for s in (True, False):
                    if near(edges[i][0 if s else -1], cur[-1]): opts.append((float(np.dot(v, heading(edges[i], s))), i, s))
            if not opts or max(opts)[0] < -.1: break
            _, i, s = max(opts); cur = cur + (edges[i] if s else edges[i][::-1]); left.remove(i)
        if len(cur) > 14: strokes.append(cur)
    out = []
    for st in strokes:
        a = np.array(st, float); w = np.array([dist[p] for p in st]); r = min(9, len(a) / 6)
        a = np.column_stack([gaussian_filter1d(a[:, i], r, mode='nearest') for i in (0, 1)])
        e0 = a[0] - a[min(12, len(a) - 1)]; e1 = a[-1] - a[-min(13, len(a))]                # run past the ends so caps are covered
        a = np.vstack([a[0] + e0 / (np.linalg.norm(e0) + 1e-6) * w[0] * 1.2, a[::7], a[-1], a[-1] + e1 / (np.linalg.norm(e1) + 1e-6) * w[-1] * 1.2])
        q = [((p[1] - 250) * k, (p[0] - 560) * k) for p in a]
        L = sum(math.dist(q[i], q[i + 1]) for i in range(len(q) - 1))
        out.append({'d': 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in q), 'len': round(L), 'w': round(float(w.max()) * k * 2.5)})
    return out
# The order a hand would write each letter in (- means start from the other end)
HAND = {'H': '-2 -1 -4 -3 0', 'e': '-0', 'a': '1 0', 'n': '-1 0 2', 'l': '-0', 'P': '-0 1', 'i': '1 0'}
def by_hand(ch, t):
    if ch not in HAND: return t
    r = []
    for q in HAND[ch].split():
        s = dict(t[int(q.lstrip('-'))])
        if q[0] == '-': s['d'] = 'M' + 'L'.join(reversed(s['d'][1:].split('L')))
        r.append(s)
    return r
words = []
for word in ('Heavenly', 'Pizza'):
    b = hb.Buffer(); b.add_str(word); b.guess_segment_properties(); hb.shape(hf, b, {'kern': True, 'liga': False, 'calt': False}); x = 0; letters = []
    for inf, pos, ch in zip(b.glyph_infos, b.glyph_positions, word):
        pen = SVGPathPen(gs); gs[order[inf.codepoint]].draw(pen); t = by_hand(ch, trace(ch)); print(ch, [(s['len'], s['w']) for s in t])
        letters.append({'x': x + pos.x_offset, 'd': pen.getCommands(), 's': t}); x += pos.x_advance
    words.append({'w': x, 'letters': letters})
json.dump({'upm': upm, 'words': words}, open(H + '/../src/data/lettering.json', 'w'), separators=(',', ':'))
# proof sheet: outline, pen path, order by colour
im = Image.new('RGB', (2300, 620), (132, 43, 32)); d = ImageDraw.Draw(im); ox = 60
for w in words:
    for l in w['letters']:
        for n, s in enumerate(l['s']):
            q = [tuple(map(float, p.split())) for p in s['d'][1:].split('L')]; f = lambda p: (ox + (l['x'] + p[0]) * .42, 380 + p[1] * .42)
            for i in range(len(q) - 1): u = i / len(q); d.line([f(q[i]), f(q[i + 1])], fill=[(255, int(255 * u), 80), (80, 255, int(255 * u)), (120, int(255 * u), 255), (255, 255, 255)][n % 4], width=5)
    ox += w['w'] * .42 + 90
im.save('/tmp/trace.png')

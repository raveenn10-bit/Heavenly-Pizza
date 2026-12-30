"""Original sound for the social reel, synthesised here from noise and sine waves: no samples, nothing to license."""
import os, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; N = int(SR * 3.5); L = np.zeros((N, 2)); r = np.random.default_rng(7); F = 1 / 30
def put(sig, t, g, pan=0.):
    i = int(t * SR); s = sig[:max(0, N - i)] * g; L[i:i + len(s), 0] += s * np.sqrt((1 - pan) / 2); L[i:i + len(s), 1] += s * np.sqrt((1 + pan) / 2)
def band(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def whoosh(d, a, b, peak=.55):
    n = int(d * SR); t = np.linspace(0, 1, n); x = r.standard_normal(n); lo, hi = band(x, a, a * 2.4), band(x, b, min(b * 2.2, 20000))
    env = np.where(t < peak, (t / peak) ** 2, ((1 - t) / (1 - peak)) ** 1.6); return (lo * (1 - t) + hi * t) * env
def tone(f, d, k): t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * f * t) * np.exp(-t * k) * np.minimum(1, t * 300)
for i, p in enumerate([-.6, .6, 0, -.4, .5]): put(whoosh(.5, 220 + i * 60, 900 + i * 260), i * 2 * F, .5, p)
for i in range(9): put(whoosh(.16, 1200, 3200, .3), (16 + i * 1.4) * F, .14, np.sin(i * 2.1) * .7)
put(whoosh(.36, 260, 1500, .92), 30 * F, .6)
t = np.arange(int(.9 * SR)) / SR; put(np.sin(2 * np.pi * (46 * t + 26 * (1 - np.exp(-t * 26)) / 26 * 1.6)) * np.exp(-t * 6), 40 * F, .75)
put(band(r.standard_normal(int(.25 * SR)), 300, 2400) * np.exp(-np.arange(int(.25 * SR)) / SR * 26), 40 * F, .35)
put(whoosh(.42, 240, 1100), 51 * F, .5, -.2)
n = int(30 * F * SR); q = np.arange(n) / SR; pen = band(r.standard_normal(n), 2600, 7800) * (.35 + .65 * np.abs(np.sin(q * 2 * np.pi * 6.4)) ** 1.5)   # nib on paper, stroke by stroke
put(pen * np.minimum(1, np.minimum(q * 20, (q[-1] - q) * 20)), 59 * F, .13, .1)
put(whoosh(.36, 300, 1900), 86 * F, .45, .2)
for i, f in enumerate([523.25, 783.99, 1046.5, 1318.5]): put(tone(f, 1.0, 4.2) + .3 * tone(f * 2.01, 1.0, 8), (92 + i * 1.3) * F, .17, (i - 1.5) * .3)
wet = np.zeros_like(L)
for d, g in ((.031, .22), (.053, .17), (.089, .12), (.137, .08)): k = int(d * SR); wet[k:] += L[:-k, ::-1] * g
L += wet; m = int(.18 * SR); L[-m:] *= np.linspace(1, 0, m)[:, None]; L = np.tanh(L / np.abs(L).max() * 1.3) * .8
o = os.path.dirname(os.path.abspath(__file__)) + '/../out'; os.makedirs(o, exist_ok=True); wavfile.write(o + '/reel-sound.wav', SR, (L * 32767).astype('int16'))

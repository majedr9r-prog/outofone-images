"""out of one — «لحظة لا تتكرر» film: in-house score + sound design, three separate stems (music, effects, voice-over slot).
Calm classical (soft piano, light strings, a few pizzicato notes), G major, 96 bpm, a bar = 2.5 s, 12 bars + tail = 31 s.
Effects only on actions: shutter, paper, curl, print, the four frame sides meeting, assembly, stamp. No whoosh beds.
Writes out/moment_audio/{music,sfx,vo,mix}.wav (48 kHz stereo). The VO stem is silent: there is no recording yet."""

import numpy as np, scipy.io.wavfile as wf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000; D = 31.0; N = int(SR * D)
rng = np.random.default_rng(11)
L = np.zeros(N); Rr = np.zeros(N)
BEAT = 0.625; BAR = 2.5
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a / (SR / 2), b / (SR / 2)], 'band', output='sos'), x)
def add(sig, t, g=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N or j <= i: return
    gl, gr = g * np.sqrt((1 - pan) / 2), g * np.sqrt((1 + pan) / 2)
    L[i:j] += gl * sig[:j - i]; Rr[i:j] += gr * sig[:j - i]

# ---------------- instruments
def piano(m, dur, vel=0.6):
    f0 = mtof(m); T = dur + 1.6; t = np.arange(int(T * SR)) / SR
    B = 0.0004 * (f0 / 261.6) ** 0.5; out = np.zeros_like(t)
    for n in range(1, 13):
        fn = n * f0 * np.sqrt(1 + B * n * n)
        if fn > 12000: break
        a = (1 / n ** 1.15) * (0.55 + 0.45 * vel) ** (n - 1)
        tau = 2.6 * (261.6 / f0) ** 0.45 / (1 + 0.32 * (n - 1))
        for det in (-0.7, 0.7):                                   # two strings, a few cents apart
            out += 0.5 * a * np.sin(2 * np.pi * fn * (1 + det / 1731) * t + rng.uniform(0, 6.28)) * np.exp(-t / tau)
    env = 1 - np.exp(-t / 0.003)
    rel = np.where(t > dur, np.exp(-(t - dur) / 0.35), 1.0)
    ham = bp(rng.standard_normal(len(t)), 800, 3500) * np.exp(-t / 0.008) * 0.05
    return (out * env * rel + ham) * vel

def strings(ms, t0, t1, g=1.0):
    T = t1 - t0 + 2.0; t = np.arange(int(T * SR)) / SR; out = np.zeros_like(t)
    vib = 1 + 0.0018 * np.sin(2 * np.pi * 5.1 * t)
    for m in ms:
        f = mtof(m)
        for d in (-7, 0, 6):
            ph = np.cumsum(f * (1 + d / 1731) * vib) / SR
            out += 2 * (ph % 1) - 1                                  # saw
    out = lp(lp(out, 1400), 2600)
    env = np.clip(t / 1.4, 0, 1) * np.clip((t1 - t0 + 0.2 - t) / 1.6 + 1, 0, 1)
    env = np.minimum(env, np.clip((T - t) / 2.0, 0, 1))
    return out * env * g / (len(ms) * 3)

def pizz(m, g=1.0):
    f = mtof(m); n = int(SR / f); T = int(0.9 * SR)
    buf = lp(rng.standard_normal(n), 3000); y = np.zeros(T)
    for i in range(T):
        y[i] = buf[i % n]
        buf[i % n] = 0.5 * (buf[i % n] + buf[(i + 1) % n]) * 0.994
    y = lp(y, 2500) * np.exp(-np.arange(T) / SR / 0.35)
    return y / (np.max(np.abs(y)) + 1e-9) * g


import os
os.makedirs('out/moment_audio', exist_ok=True)
CH = {1: [43, 50, 55, 59], 2: [40, 47, 55, 59], 3: [36, 48, 55, 60], 4: [38, 50, 54, 57], 5: [35, 47, 55, 59], 6: [36, 48, 52, 55],
      7: [45, 48, 52, 57], 8: [38, 50, 54, 57], 9: [40, 47, 52, 55], 10: [36, 48, 55, 60], 11: [38, 50, 54, 57], 12: [43, 50, 55, 59]}
for bar, ch in CH.items():
    t0 = (bar - 1) * BAR
    add(piano(ch[0] - 12 if ch[0] > 40 else ch[0], 2.2, 0.5), t0, 0.5, -0.15)
    pat = [1, 2, 3, 2, 1, 2, 3, 2] if bar not in (1, 12) else [1, None, 3, None, 2, None, None, None]
    for k, idx in enumerate(pat):
        if idx is None: continue
        add(piano(ch[idx], 0.45, 0.36 + 0.05 * (k % 2 == 0)), t0 + k * BEAT / 2, 0.40, -0.25 + 0.1 * idx)
MEL = [(1, 2, 71, 1), (1, 3, 74, 1), (2, 0, 79, 2), (2, 2, 78, 1), (2, 3, 76, 1), (3, 0, 76, 2), (3, 2, 72, 2),
       (4, 0, 74, 3), (4, 3, 78, 1), (5, 0, 79, 2), (5, 2, 74, 2), (6, 0, 72, 2), (6, 2, 76, 2), (7, 0, 76, 1), (7, 1, 74, 1), (7, 2, 72, 2),
       (8, 0, 74, 3), (9, 0, 71, 2), (9, 2, 74, 2), (10, 0, 76, 2), (10, 2, 79, 2), (11, 0, 78, 2), (11, 2, 81, 2), (12, 0, 79, 4)]
for bar, beat, m, dur in MEL:
    add(piano(m, dur * BEAT * 0.95, 0.5), (bar - 1) * BAR + beat * BEAT, 0.5, 0.15)
for b0, b1, g in ((3, 8, 0.9), (10, 12, 1.0)):
    for bar in range(b0, b1 + 1):
        ch = CH[bar]; add(strings([ch[0] + 12, ch[1] + 12, ch[2] + 12], (bar - 1) * BAR, bar * BAR, g), (bar - 1) * BAR, 0.15, 0.0)
for k, m in enumerate([67, 71, 74, 71, 66, 69, 74, 69]):          # light pizzicato under «one copy, one owner»
    add(pizz(m), 20.0 + k * BEAT, 0.09, 0.3 if k % 2 else -0.2)
MUS = np.stack([L.copy(), Rr.copy()], 1); L[:] = 0; Rr[:] = 0

def paper(dur=0.75):
    t = np.arange(int(dur * SR)) / SR; n = hp(rng.standard_normal(len(t)), 1800)
    return lp(n, 7000) * np.sin(np.pi * t / dur) ** 1.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 17 * t))
def stamp():
    t = np.arange(int(0.6 * SR)) / SR
    body = np.sin(2 * np.pi * 72 * t) * np.exp(-t / 0.09) + 0.5 * np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.05)
    hit = lp(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.012)
    return body * 0.9 + hit * 0.8
def knock(g=1.0):
    t = np.arange(int(0.35 * SR)) / SR; n = rng.standard_normal(len(t))
    k = bp(n, 700, 1300) * np.exp(-t / 0.02) + 0.6 * bp(n, 1700, 2600) * np.exp(-t / 0.012) + 0.7 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05)
    return k * g
def brush(dur=0.9):
    t = np.arange(int(dur * SR)) / SR
    return bp(rng.standard_normal(len(t)), 400, 2500) * np.sin(np.pi * t / dur) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t))
def tap():
    t = np.arange(int(0.05 * SR)) / SR
    return hp(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.004) + 0.4 * np.sin(2 * np.pi * 1100 * t) * np.exp(-t / 0.01)


add(tap(), 2.80, 0.16, 0.0); add(tap(), 2.86, 0.10, 0.0)          # shutter
add(paper(0.6), 3.45, 0.08, 0.2); add(paper(0.9), 4.55, 0.09, -0.1); add(paper(0.45), 5.9, 0.10, 0.3)   # the photo lands, the sheet comes forward, the corner curls
add(brush(1.9), 9.3, 0.045, 0.0)                                       # the print appears
for i, tt in enumerate((15.1, 15.4, 15.7, 16.0)): add(knock(0.45 + 0.15 * i), tt, 0.24, (-0.3, 0.3, 0.1, -0.1)[i])   # four sides meet
add(knock(0.5), 19.8, 0.2, 0.0)                                        # the layers close up
add(paper(0.5), 22.4, 0.06, -0.2)                                      # lifted off the wall
add(stamp(), 27.3, 0.5)
SFX = np.stack([L.copy(), Rr.copy()], 1)

def ir(sec=2.3, seed=0):
    r = np.random.default_rng(seed); t = np.arange(int(sec * SR)) / SR
    return lp(r.standard_normal(len(t)), 5000) * np.exp(-t * 6.9 / sec) * 0.03

def room(x, wet):
    w = np.stack([fftconvolve(x[:, 0], ir(seed=1))[:N], fftconvolve(x[:, 1], ir(seed=2))[:N]], 1)
    return x + wet * w
fade = np.clip((D - np.arange(N) / SR) / 1.4, 0, 1)[:, None]
MUS = hp(room(MUS, 0.55).T, 35).T * fade; SFX = room(SFX, 0.25) * fade
VO = np.zeros_like(MUS)
mix = MUS + SFX
g = 10 ** (-1.5 / 20) / np.max(np.abs(mix))
for name, x in (('music', MUS * g), ('sfx', SFX * g), ('vo', VO), ('mix', mix * g)):
    wf.write(f'out/moment_audio/{name}.wav', SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
print('mix peak dBFS', round(20 * np.log10(np.max(np.abs(mix * g))), 2))

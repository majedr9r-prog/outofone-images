"""out of one — «لك وحدك» film score + sound design (in-house, no samples, no licences needed). 6 Dec 2026.
Intimate classical: soft piano (additive, two detuned strings per note, hammer noise), a light string pad,
a few pizzicato notes (Karplus–Strong) in the ordering scene. D major, 80 bpm, a bar = 3 s, 14 bars = 42 s.
Effects only on real actions: paper sheet, stamp press, wood frame closing, a quiet texture brush, picker taps.
Some cuts stay silent (both burgundy surfaces). Output: /tmp/one_mix.wav (48 kHz stereo), peak -1.5 dBFS."""
import numpy as np, scipy.io.wavfile as wf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000; D = 42.0; N = int(SR * D)
rng = np.random.default_rng(11)
L = np.zeros(N); Rr = np.zeros(N)
BEAT = 0.75; BAR = 3.0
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

# ---------------- harmony (bar -> chord as midi notes, bass first)
D3, A2, B2, G2, Fs2, E2 = 50, 45, 47, 43, 42, 40
CH = {1: [50, 57, 62, 66], 2: [47, 54, 59, 62], 3: [43, 50, 55, 59], 4: [45, 52, 57, 61], 5: [42, 50, 57, 62],
      6: [43, 50, 55, 59], 7: [40, 47, 55, 59], 8: [47, 54, 59, 62], 9: [43, 50, 55, 59], 10: [50, 57, 62, 66],
      11: [45, 52, 57, 61], 12: [43, 50, 55, 59], 13: [45, 50, 57, 64], 14: [50, 57, 62, 66]}
# left hand: bass on 1, a gentle broken chord on the off-beats (eighths), sparser where the film is quiet
for bar, ch in CH.items():
    t0 = (bar - 1) * BAR
    sparse = bar in (1, 8, 14)
    add(piano(ch[0] - 12 if bar != 1 else ch[0] - 12, 2.6, 0.55), t0, 0.55, -0.15)
    pat = [1, 2, 3, 2, 1, 2, 3, 2] if not sparse else [1, None, 3, None, None, None, 2, None]
    if bar == 14: pat = [1, None, 2, None, 3, None, None, None]
    for k, idx in enumerate(pat):
        if idx is None or (bar == 1 and k < 2): continue
        add(piano(ch[idx], 0.5, 0.38 + 0.05 * (k % 2 == 0)), t0 + k * BEAT / 2, 0.42, -0.25 + 0.1 * idx)

# right hand melody (bar, beat, midi, beats) — a simple, singing line
MEL = [(1, 2, 74, 2), (2, 0, 73, 1), (2, 1, 71, 1), (2, 2, 74, 2),
       (3, 0, 71, 2), (3, 2, 67, 1), (3, 3, 69, 1), (4, 0, 69, 3), (4, 3, 73, 1),
       (5, 0, 74, 2), (5, 2, 78, 2), (6, 0, 76, 2), (6, 2, 74, 1), (6, 3, 71, 1), (7, 0, 71, 3),
       (9, 0, 74, 1.5), (9, 1.5, 71, 0.5), (9, 2, 67, 2), (10, 0, 69, 1), (10, 1, 74, 1), (10, 2, 78, 2),
       (11, 0, 76, 3), (11, 3, 73, 1), (12, 0, 71, 2), (12, 2, 74, 2), (13, 0, 76, 2), (13, 2, 73, 2), (14, 0, 74, 4)]
for bar, beat, m, dur in MEL:
    add(piano(m, dur * BEAT * 0.95, 0.5), (bar - 1) * BAR + beat * BEAT, 0.5, 0.15)

# strings: enter with the print (bar 2), breathe through the framing and the details, rest on burgundy, return for the end
for b0, b1, g in ((2, 7, 0.9), (8, 9, 0.5), (12, 14, 1.0)):
    for bar in range(b0, b1 + 1):
        ch = CH[bar]; add(strings([ch[0], ch[1] + 12, ch[2] + 12], (bar - 1) * BAR, bar * BAR, g), (bar - 1) * BAR, 0.16, 0.0)

# pizzicato in the ordering scene (bars 9–11 from 25.5 s), quarter notes, light
for k, m in enumerate([62, 66, 69, 66, 62, 69, 74, 69, 64, 69, 73, 69, 62, 66, 69, 71, 74, 71, 69, 66]):
    tt = 25.5 + k * BEAT
    if tt < 33: add(pizz(m), tt, 0.10, 0.35 if k % 2 else -0.2)

# ---------------- sound design (on actions only)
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

add(paper(), 3.0, 0.10, 0.2)
add(stamp(), 6.0, 0.55)
add(knock(1.0), 10.38, 0.30, -0.1)
add(knock(0.6), 12.85, 0.22, 0.1)
add(brush(), 15.5, 0.05, -0.3); add(brush(), 18.0, 0.05, 0.3)
for tt in (26.9, 28.7, 30.2): add(tap(), tt, 0.10, -0.2)

# ---------------- room: a soft hall (synthetic decaying noise), more on music than on effects
def ir(sec=2.3, seed=0):
    r = np.random.default_rng(seed); t = np.arange(int(sec * SR)) / SR
    return lp(r.standard_normal(len(t)), 5000) * np.exp(-t * 6.9 / sec) * 0.03
wl = fftconvolve(L, ir(seed=1))[:N]; wr = fftconvolve(Rr, ir(seed=2))[:N]
L2 = L + 0.55 * wl; R2 = Rr + 0.55 * wr
mix = np.stack([L2, R2], 1)
mix = hp(mix.T, 35).T
fade = np.clip((D - np.arange(N) / SR) / 1.6, 0, 1); mix *= fade[:, None]
mix *= 10 ** (-1.5 / 20) / np.max(np.abs(mix))
wf.write('/tmp/one_mix.wav', SR, (mix * 32767).astype(np.int16))
print('peak dBFS', round(20 * np.log10(np.max(np.abs(mix))), 2), 'rms dBFS', round(20 * np.log10(np.sqrt(np.mean(mix ** 2))), 1))

"""Original piano + light cello piece for the approved out of one reel (v8 picture, 31.06 s), built from
real recorded instrument samples — both libraries are CC0 1.0 (public domain, commercial use, no credit needed):
  piano  : VCSL (Versilian Community Sample Library) — Grand Piano, Steinway B, sustain-pedal set, soft/medium layers
  cello  : VSCO 2 CE (Versilian Studios Chamber Orchestra 2, Community Edition) — Cello Section, sustain with vibrato, soft layer
Form (4/4, 7 bars + final chord, ≈62 bpm): D | Bm7 | Gmaj7 (cello enters) | Asus–A | D/F#–Bm | Em7–G | Asus–A | D (on the logo).
The last chord lands on the closing logo (26.98 s) and rings out naturally to the end.
Effects (3 kinds, natural, low in the mix), each on a visible action:
  paper slide  — the sheet appears (10.30 s)         Mixkit «Paper slide» (1530)
  stamp, muted — the stamp lands (14.48 s, 26.18 s)   Pixabay «stamp» by freesound_community (102627)
  page turn    — the story card turns in (16.30 s)    Mixkit «Page turn single» (1104)
  python3 music_classic.py → audio_classic_full.wav (music + effects), audio_classic_music.wav (music only), stems/
"""
import glob, pathlib, subprocess
from fractions import Fraction
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve

ROOT = pathlib.Path(__file__).resolve().parent
SR = 48000
import json
CUES = json.loads((pathlib.Path(__file__).resolve().parent / 'cues_v4.json').read_text())
DUR = 62.125                             # trust film v4: one more bar for S2 (the «اقتُني» page) and for Canson
BAR = 3.95; BT = BAR / 4                # ~61 bpm, cuts land on bars / half bars
LOGO_T = 15 * BAR                       # final chord on the «للطلب» button (43.45 s)
rng = np.random.default_rng(1203)
PIANO_DIR = pathlib.Path('/home/claude/sgossner/vcsl/Chordophones/Zithers/Grand Piano, Steinway B/Sus')
CELLO_DIR = pathlib.Path('/home/claude/sgossner/vsco/Strings/Cello Section/susvib')
PC = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}

def midi_of(name, octave_shift):
    n = name.rstrip('0123456789'); o = int(name[len(n):]); return 12 * (o + 1 + octave_shift) + PC[n]
piano = {}
for f in PIANO_DIR.glob('JHPiano_Sus_Close_*_vl*_rr1.wav'):
    parts = f.stem.split('_'); piano[(midi_of(parts[3], 0), int(parts[4][2:]))] = f
cello = {}
for f in CELLO_DIR.glob('susvib_*_v1_1.wav'):
    cello[midi_of(f.stem.split('_')[1], 1)] = f      # this library names C2 as «C1» (checked by pitch detection)

_cache = {}
def read(f):
    if f not in _cache:
        sr, x = wavfile.read(f); x = x.astype(np.float64)
        x /= (2 ** 31 if x.dtype.kind == 'f' and np.abs(x).max() > 2 else 1)
        if np.abs(x).max() > 2: x /= 2 ** 31
        if x.ndim == 1: x = np.stack([x, x], 1)
        _cache[f] = (sr, x)
    return _cache[f]
def pitched(f, semis, seconds):
    sr, x = read(f)
    r = Fraction(SR / (sr * 2 ** (semis / 12))).limit_denominator(400)
    need = int(seconds * sr * 2 ** (semis / 12)) + 2000
    y = resample_poly(x[:need], r.numerator, r.denominator, axis=0)
    return y[:int(seconds * SR)]

out = {'piano': np.zeros((int(DUR * SR) + SR, 2)), 'cello': np.zeros((int(DUR * SR) + SR, 2))}
def place(stem, y, t, gain):
    i = int(round(t * SR)); y = y[: len(out[stem]) - i]; out[stem][i:i + len(y)] += y * gain

def piano_note(m, t, hold, layer, gain):
    """a key held for `hold` s (pedal), then the damper: a 0.35 s release"""
    cands = [k for k in piano if k[1] == layer]; key = min(cands, key=lambda k: abs(k[0] - m))
    y = pitched(piano[key], m - key[0], hold + 0.4)
    env = np.ones(len(y)); r0 = int(hold * SR); env[r0:] = np.linspace(1, 0, len(y) - r0) ** 2
    t += rng.normal(0, 0.006)                                    # a human hand: tiny timing and touch variation
    place('piano', y * env[:, None], max(0, t), gain * (1 + rng.normal(0, 0.06)))

def cello_note(m, t, hold, gain, attack=0.45, release=0.8):
    key = min(cello, key=lambda k: abs(k - m))
    y = pitched(cello[key], m - key, hold + release)
    n = len(y); env = np.ones(n); a = int(attack * SR); r0 = int(hold * SR)
    env[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2; env[r0:] = np.linspace(1, 0, n - r0) ** 1.5
    place('cello', y * env[:, None], t, gain)

CH = {
    'D': [50, 57, 62, 66, 69], 'Bm7': [47, 54, 59, 62, 66], 'Gmaj7': [43, 50, 55, 59, 66],
    'Asus': [45, 52, 57, 62, 64], 'A': [45, 52, 57, 61, 64], 'D/F#': [42, 50, 57, 62, 66],
    'Bm': [47, 54, 59, 62, 66], 'Em7': [40, 47, 55, 59, 62], 'G': [43, 50, 55, 59, 62],
}
BARS = [('D', 'D'), ('Bm7', 'Bm7'), ('Gmaj7', 'Gmaj7'), ('Asus', 'A'), ('Bm7', 'Bm7'), ('Gmaj7', 'A'), ('D/F#', 'Bm'), ('Em7', 'G'), ('Asus', 'A'),
        ('D', 'D'), ('Gmaj7', 'Gmaj7'), ('Bm7', 'Bm7'), ('D/F#', 'G'), ('Em7', 'G'), ('Asus', 'A')]   # v5: two more bars to carry the voice-over
# left hand: flowing eighths (the movement), the pedal changes with the harmony
for b, (c1, c2) in enumerate(BARS):
    t0 = b * BAR; dyn = [0.42, 0.5, 0.55, 0.58, 0.58, 0.6, 0.62, 0.66, 0.6, 0.5, 0.58, 0.6, 0.62, 0.64, 0.6][b]
    pat = [(c1, i) for i in (0, 1, 2, 3, 4, 3, 2, 1)] if c1 == c2 else [(c1, i) for i in (0, 1, 2, 3)] + [(c2, i) for i in (0, 1, 3, 4)]
    if b == 0: pat = [(c1, i) for i in (0, 2, 3, 4, 3, 2, 3, 4)]
    for k, (c, i) in enumerate(pat):
        half_end = t0 + (BAR / 2 if (c1 != c2 and k < 4) else BAR)
        accent = 1.15 if k in (0, 4) else 0.9
        piano_note(CH[c][i], t0 + k * BAR / 8, half_end - (t0 + k * BAR / 8) + 0.05, 2, dyn * accent * (0.85 if i == 0 else 0.7))
# right hand: a simple, clear tune
MEL = [(0, 3.5, 0.5, 69), (1, 0, 1.5, 78), (1, 1.5, 0.5, 76), (1, 2, 2, 74), (2, 0, 1, 71), (2, 1, 1, 74), (2, 2, 1.5, 78), (2, 3.5, 0.5, 76), (3, 0, 2, 76), (3, 2, 1, 73), (3, 3, 1, 69), (4, 0, 2, 74), (4, 2, 1.5, 78), (4, 3.5, 0.5, 76), (5, 0, 2, 74), (5, 2, 2, 76), (6, 0, 1.5, 74), (6, 1.5, 0.5, 78), (6, 2, 1.5, 81), (6, 3.5, 0.5, 78), (7, 0, 1.5, 79), (7, 1.5, 0.5, 78), (7, 2, 1, 76), (7, 3, 1, 74), (8, 0, 2, 76), (8, 2, 1, 74), (8, 3, 1, 73), (9, 0, 1.5, 78), (9, 1.5, 0.5, 76), (9, 2, 2, 74), (10, 0, 1, 71), (10, 1, 1, 74), (10, 2, 1.5, 78), (10, 3.5, 0.5, 76), (11, 0, 2, 78), (11, 2, 1, 76), (11, 3, 1, 74), (12, 0, 2, 78), (12, 2, 1, 79), (12, 3, 1, 78), (13, 0, 1.5, 79), (13, 1.5, 0.5, 78), (13, 2, 1, 76), (13, 3, 1, 74), (14, 0, 2, 76), (14, 2, 1, 74), (14, 3, 1, 73)]
for b, beat, d, m in MEL:
    piano_note(m, b * BAR + beat * BT, d * BT + 0.12, 3, 0.95 if d >= 1 else 0.75)
# final chord on the logo, left to ring
for m, g in [(38, .55), (45, .5), (50, .5), (57, .45), (62, .45), (66, .4), (74, .85)]:
    piano_note(m, LOGO_T + (0.0 if m < 70 else 0.03), DUR - LOGO_T - 0.3, 3 if m == 74 else 2, g)
# cello: enters with bar 3, long bowed bass line, ends with the logo chord
for b, beat, d, m in [(2, 0, 4, 43), (3, 0, 4, 45), (4, 0, 4, 47), (5, 0, 2, 43), (5, 2, 2, 45), (6, 0, 2, 42), (6, 2, 2, 47), (7, 0, 2, 40), (7, 2, 2, 43), (8, 0, 4, 45), (9, 0, 4, 38), (10, 0, 4, 43), (11, 0, 4, 47), (12, 0, 2, 42), (12, 2, 2, 43), (13, 0, 2, 40), (13, 2, 2, 43), (14, 0, 4, 45)]:
    cello_note(m, b * BAR + beat * BT, d * BT, 0.5 if b < 5 else 0.58)
cello_note(38, LOGO_T, 2.6, 0.55, attack=0.25, release=1.2)

# a gentle hall: short, warm, mostly early energy
t = np.arange(int(2.0 * SR)) / SR
ir = np.stack([rng.standard_normal(len(t)), rng.standard_normal(len(t))], 1) * np.exp(-t / 0.42)[:, None]
ir = sosfilt(butter(2, 5000, 'low', fs=SR, output='sos'), ir, axis=0); ir[:int(0.015 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
def hall(x, wet): return x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1)
N = int(round(DUR * SR))
piano_bus = hall(out['piano'], 0.32)[:N]
cello_bus = hall(out['cello'], 0.42)[:N]
cello_bus = sosfilt(butter(2, 4500, 'low', fs=SR, output='sos'), cello_bus, axis=0)
music = piano_bus + cello_bus
music[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))[:, None] ** 2     # no click at the very end

# effects
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
fx = np.zeros((N, 2))
SFX = ROOT / 'sfx'
KIND = {'turn': ('mixkit-page-turn-single-1104.wav', -25, None), 'slide': ('mixkit-paper-slide-1530.wav', -21, None), 'stamp': ('freesound_community-stamp-102627.mp3', -15, 2200)}
FXL = [(c['t'] - (0.02 if c['type'] == 'stamp' else 0),) + KIND[c['type']] for c in CUES['cues']]
for at, f, db, lp in FXL:
    x = load(SFX / f)
    if lp: x = sosfilt(butter(2, lp, 'low', fs=SR, output='sos'), x, axis=0)       # muted stamp
    x = x / np.abs(x).max() * 10 ** (db / 20); i = int(at * SR); x = x[:N - i]; fx[i:i + len(x)] += x

# level: music to a calm -18 LUFS-ish feel by RMS, ceiling −1.5 dBFS
rms = np.sqrt((music ** 2).mean()); g = 10 ** (-20 / 20) / rms
music *= g
full = music + fx * (10 ** (-20 / 20) / 0.1)            # effects sit relative to the music level
peak = max(np.abs(full).max(), np.abs(music).max()); c = min(1, 10 ** (-1.5 / 20) / peak)
music *= c; full *= c; fxs = full - music
for name, x in (('audio_v5_full.wav', full), ('audio_v5_music.wav', music)):
    wavfile.write(ROOT / name, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
print(f'bar {BAR:.3f}s (~{240 / BAR:.1f} bpm) · final chord at {LOGO_T}s · piano samples {len(piano)} · cello samples {len(cello)}')

"""out of one — trust film v4 sound: in-house music (music_v4.py) + ElevenLabs effects from Majed's library (el/)
+ voice-over lines from trust_audio/vo/<key>.wav when they exist (vo_lines.json gives each line's start).
Music is ducked about 6 dB under the voice. Peak ceiling −1 dBFS. Writes mix.wav, mix_novo.wav and stems."""
import json, subprocess, pathlib, numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; D = 68.75; N = int(D * SR); EL = pathlib.Path('/home/claude/el'); HERE = pathlib.Path(__file__).parent
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def trim(x, a, b, fi=0.01, fo=0.08):
    y = x[int(a * SR):int(b * SR)].copy(); n = len(y)
    y[:int(fi * SR)] *= np.linspace(0, 1, int(fi * SR))[:, None]; k = min(n, int(fo * SR)); y[n - k:] *= np.linspace(1, 0, k)[:, None] ** 2
    return y
fx = np.zeros((N, 2)); cache = {}
def put(f, t, db, pan=0.0, peak_at=False, seg=None):
    if f not in cache: cache[f] = load(EL / f)   # an absolute path stays absolute
    x = cache[f] if seg is None else trim(cache[f], *seg)
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20)
    if peak_at: t -= np.argmax(uniform_filter1d(np.abs(x).max(1), int(.03 * SR))) / SR
    x = x * np.array([np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)]) * np.sqrt(2)
    i = max(0, int(t * SR)); x = x[:N - i]; fx[i:i + len(x)] += x
S = dict(s1=5.6, s2=14.2, s3=24.7, s4=32.1, s5=41.0, s6=54.1, s7=62.9)
R = pathlib.Path('/home/claude/el/reel_sfx')                  # v9: reel-style swooshes and pops (ElevenLabs, Majed's account)
_n = {'sw': 0, 'pop': 0}
def sw(t, db=-18, pan=0.0):
    _n['sw'] += 1; put(R / f"sw{(_n['sw'] - 1) % 4 + 1}_n.wav", t, db, pan, True)
def pop(t, db=-22, pan=0.0):
    _n['pop'] += 1; put(R / f"pop{(_n['pop'] - 1) % 4 + 1}_n.wav", t, db, pan, True)
# every page change: one bright swoosh, its loudest point a quarter second into the 0.8 s growth (paper section softer)
for k in ('s1', 's2', 's3', 's4', 's7'): sw(S[k] + 0.25)
sw(S['s5'] + 0.35, -27); sw(S['s6'] + 0.3, -27)
# S0: the two spoken phrases; the frame settles
pop(0.7); put('kit22/woodtap.wav', 1.88, -30); pop(2.5)
# S1: title, then each card as it is spoken, its chips
s = S['s1']; pop(s + 0.45, -24); pop(s + 1.7, -21, 0.15); pop(s + 4.05, -21, -0.1); pop(s + 4.75, -29); pop(s + 6.0, -21, 0.1)
for i in range(5): pop(s + 6.7 + 0.1 * i, -32, -0.3 + 0.15 * i)
# S2: the sheet, the line, the stamp; the card slides in; the status switches on «اقتُني»
s = S['s2']; v = s + 0.6
put('kit22/paper1_0.wav', s + 0.42, -26, 0.1); pop(v, -22); put('kit22/stamp.wav', v + 0.9, -15)
sw(v + 2.85, -25, 0.2); pop(v + 3.05, -22); pop(v + 4.2, -22); pop(v + 6.0, -19); put('kit22/settle.wav', v + 6.3, -32); pop(v + 7.25, -23)
# S3: tiles light up in a quick run, collapse into the one work
s = S['s3']; v = s + 0.6; k = s + 2.5
pop(v, -22)
for i in range(4): pop(s + 0.95 + 0.17 * i, -31, -0.3 + 0.2 * i)
sw(k + 0.1, -24); put('sfx/a01fe926-Smooth_deep_velvet_s_4-1795521151031.wav', k + 0.3, -31, 0.0, False, (0.0, 1.2))
pop(v + 2.1, -21); pop(v + 4.1, -23)
# S4: title, the three steps as spoken, the photo into its frame
s = S['s4']; v = s + 0.6; a = v + 5.5
pop(s + 0.45, -24); pop(v + 0.1, -22, 0.25); pop(v + 2.15, -23); pop(v + 4.3, -22); pop(v + 5.9, -22, -0.25)
put('kit22/paper3_0.wav', a + 0.2, -33); put('kit22/woodtap.wav', a + 0.85, -25)
# S5: the paper — quiet: only very soft pops as each row comes in
s = S['s5']; v = s + 1.0
for r in (1.0, 1.9, 2.9, 4.6, 6.0): pop(v + r, -36)
pop(v + 7.6, -34); pop(v + 10.4, -34)
# S6: the four steps as spoken, the six works in a quick run, two size picks, the footer
s = S['s6'] + 0.2; at = [s + 0.4 + d for d in (0, 1.6, 3.3, 5.45)]
for i, x in enumerate(at): pop(x, -21, 0.2 - 0.13 * i)
for j in range(6): pop(at[0] + 0.15 + 0.08 * j, -32, 0.3 - 0.12 * j)
for j in (1, 2): pop(at[1] + 0.4 + 0.9 * j, -31)
pop(s + 6.6, -27)
# S7: the promise, the logo on «آوت أوف ون», the tagline, the button
s = S['s7']; pop(s + 0.55, -23); put('sfx9/logo1.wav', s + 0.85, -24, 0.0, False, (0.0, 1.9)); pop(s + 2.35, -22); pop(s + 3.0, -27)

fx *= 10 ** (6 / 20)                                                              # the whole effects layer sits 6 dB higher
# v7: modern score from ElevenLabs Music («Fine Print», Majed's account), stretched 3.5 % (pitch kept) so its own ending lands on the film's end
MUSIC_SRC = '/mnt/user-data/uploads/7aab6e4e-Fine_Print_2026-12-11T163627.wav'
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', MUSIC_SRC, '-af', f'atempo={60.0 / D:.5f}', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
music = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)[:N]
music = music / np.sqrt((music[:int(40 * SR)] ** 2).mean()) * 10 ** (-20 / 20)      # sits where the old score sat
music = np.pad(music, ((0, N - len(music)), (0, 0)))
vo = np.zeros((N, 2)); lines = json.loads((HERE / 'vo9_lines.json').read_text()); placed = []
for L in lines:
    p = HERE / 'vo9' / f"{L['key']}.wav"
    if not p.exists(): continue
    x = load(p); x = x / (np.sqrt((x ** 2).mean()) + 1e-9) * 10 ** (-19 / 20)       # each line to the same loudness
    i = int(L['t'] * SR); x = x[:N - i]; vo[i:i + len(x)] += x; placed.append((L['key'], L['t'], round(L['t'] + len(x) / SR, 2)))
env = maximum_filter1d(np.abs(vo).max(1), int(.1 * SR)); talk = uniform_filter1d((env > 10 ** (-42 / 20)).astype(float), int(.4 * SR))
duck = 1 - 0.6 * np.clip(talk * 1.6, 0, 1)                                       # about −8 dB under the voice
music_d = music * duck[:, None]; fx_d = fx * (1 - 0.3 * np.clip(talk * 1.6, 0, 1))[:, None]
def finish(x):
    g = 10 ** (-1 / 20) / max(np.abs(x).max(), 1e-9); return x * min(1.0, g)
mix = finish(music_d + fx_d + vo); novo = finish(music + fx)
for name, x in (('mix.wav', mix), ('mix_novo.wav', novo), ('stem_music.wav', music_d), ('stem_fx.wav', fx), ('stem_vo.wav', vo)):
    wavfile.write(HERE / name, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
print('voice lines placed:', placed or 'none yet'); print('peak dBFS', round(20 * np.log10(np.abs(mix).max()), 2), '/ no-voice', round(20 * np.log10(np.abs(novo).max()), 2))

"""out of one — trust film v4 sound: in-house music (music_v4.py) + ElevenLabs effects from Majed's library (el/)
+ voice-over lines from trust_audio/vo/<key>.wav when they exist (vo_lines.json gives each line's start).
Music is ducked about 6 dB under the voice. Peak ceiling −1 dBFS. Writes mix.wav, mix_novo.wav and stems."""
import json, subprocess, pathlib, numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; D = 62.125; N = int(D * SR); EL = pathlib.Path('/home/claude/el'); HERE = pathlib.Path(__file__).parent
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def trim(x, a, b, fi=0.01, fo=0.08):
    y = x[int(a * SR):int(b * SR)].copy(); n = len(y)
    y[:int(fi * SR)] *= np.linspace(0, 1, int(fi * SR))[:, None]; k = min(n, int(fo * SR)); y[n - k:] *= np.linspace(1, 0, k)[:, None] ** 2
    return y
fx = np.zeros((N, 2)); cache = {}
def put(f, t, db, pan=0.0, peak_at=False, seg=None):
    if f not in cache: cache[f] = load(EL / f)
    x = cache[f] if seg is None else trim(cache[f], *seg)
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20)
    if peak_at: t -= np.argmax(uniform_filter1d(np.abs(x).max(1), int(.03 * SR))) / SR
    x = x * np.array([np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)]) * np.sqrt(2)
    i = max(0, int(t * SR)); x = x[:N - i]; fx[i:i + len(x)] += x
S = dict(s1=4.0, s2=9.925, s3=21.775, s4=29.675, s5=37.575, s6=49.425, s7=57.325)
AIRY = 'sfx4/airy1.wav'
# opening
put('kit25/air0.wav', 0.05, -30); put('kit22/woodtap.wav', 1.88, -30); put('kit25/tx0.wav', 2.0, -36)
# every page change: one soft airy pass, its loudest point at the middle of the 0.8 s growth
for k in ('s1', 's2', 's3', 's4', 's7'): put(AIRY, S[k] + 0.4, -25, 0.0, True, (0.0, 1.4))
# S1: the three cards, the verified chip
for i, t in enumerate([S['s1'] + 0.85, S['s1'] + 1.45, S['s1'] + 2.05]): put(f'kit26/tap0{i + 3}.wav', t, -33, -0.2 + 0.2 * i)
put('kit26/pop0.wav', S['s1'] + 1.75, -33, -0.2)
# S2: the sheet, the stamp, the card turns over, the status switches, the «اقتُني» name appears
put('kit22/paper1_0.wav', S['s2'] + 0.42, -24, 0.1); put('kit22/stamp.wav', S['s2'] + 1.38, -15)
put('kit25/air1.wav', S['s2'] + 5.4, -32, 0.2); put('kit26/pop1.wav', S['s2'] + 6.7, -26); put('kit22/settle.wav', S['s2'] + 7.0, -32)
# S3: tiles light up, collapse, the one work grows
for i in range(5): put(f'kit22/tick{i}.wav', S['s3'] + 0.5 + 0.18 * i, -38, -0.4 + 0.2 * i)
put('sfx/a01fe926-Smooth_deep_velvet_s_4-1795521151031.wav', S['s3'] + 3.2, -30, 0.0, False, (0.0, 1.2))
put('sfx/ae39de06-Warm_low_soft_cinema_3-1795521166103.wav', S['s3'] + 3.55, -31, 0.0, False, (0.0, 1.6))
# S4: the three steps, the photo into its frame (mat, then the wood)
for i in range(3): put(f'kit26/tap1{i}.wav', S['s4'] + 0.9 + 1.8 * i, -31, 0.3 - 0.3 * i)
put('kit25/air2.wav', S['s4'] + 4.0, -32); put('kit22/paper3_0.wav', S['s4'] + 4.2, -33); put('kit22/woodtap.wav', S['s4'] + 4.85, -25)
# S5: the mat opens into the page; a quiet tick as each row comes in
put('sfx9/long1.wav', S['s5'] + 0.3, -25, 0.0, True)
for i in range(5): put('kit22/tick1.wav', S['s5'] + 2.5 + 1.6 * i, -38)
# S6: same page; four steps, two size picks
put('kit25/tx1.wav', S['s6'] + 0.2, -34)
for i in range(4): put(f'kit26/tap2{i}.wav', S['s6'] + 1.0 + 1.6 * i, -30)
for j in (1, 2): put('kit22/tick2.wav', S['s6'] + 1.0 + 1.6 + 0.4 + 0.9 * j, -36)
# S7: the promise, the logo, the button
put('sfx9/logo1.wav', S['s7'] + 1.2, -24, 0.0, False, (0.0, 1.9)); put('kit26/pop2.wav', S['s7'] + 2.3, -33)

fx *= 10 ** (6 / 20)                                                              # the whole effects layer sits 6 dB higher
# v7: modern score from ElevenLabs Music («Fine Print», Majed's account), stretched 3.5 % (pitch kept) so its own ending lands on the film's end
MUSIC_SRC = '/mnt/user-data/uploads/7aab6e4e-Fine_Print_2026-12-11T163627.wav'
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', MUSIC_SRC, '-af', f'atempo={60.0 / D:.5f}', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
music = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)[:N]
music = music / np.sqrt((music[:int(40 * SR)] ** 2).mean()) * 10 ** (-20 / 20)      # sits where the old score sat
music = np.pad(music, ((0, N - len(music)), (0, 0)))
vo = np.zeros((N, 2)); lines = json.loads((HERE / 'vo_lines.json').read_text()); placed = []
for L in lines:
    p = HERE / 'vo' / f"{L['key']}.wav"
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

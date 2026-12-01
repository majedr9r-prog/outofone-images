"""All mockups with the frame colours corrected against white (Majed, 1 Dec 2026: «قارنهم مع لون أبيض»).
In the approved mockup file the matte-white frames read (243,230,215): a warm cast (R +6%, B -6%).
Per-channel gains that make them neutral are applied to every frame face (texture kept), so frames
sit on the same neutral basis as the mats measured from the shop samples. Photo untouched.
Outputs straight to the repo as WebP: STUDIO tight 3:4, ROOM full 4:5, DETAIL square."""
import sys, pathlib, numpy as np
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import scenes as S, mats_real as M, detail_lib as D
W = np.array([243.0, 230.0, 215.0]); GAIN = W.mean() / W
# the two whites must look identical (Majed: «الابيضين غير بعض»): each is mapped to the same neutral white
WHITE_T = np.array([236.0, 236.0, 236.0])
GAINS = {'F2': WHITE_T / np.array([240.0, 226.0, 213.0]), 'F5': WHITE_T / np.array([246.0, 233.0, 217.0])}
def gain(f): return GAINS.get(f, GAIN)
OUT = pathlib.Path('/home/claude/outofone-images/w001')
_fs = S.face_strip
def face_strip(f):
    k = ('n', f)
    if k not in S._tex:
        a = np.asarray(_fs(f)).astype(np.float32) * gain(f)
        S._tex[k] = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return S._tex[k]
S.face_strip = face_strip

_render = D.render
def render(f, m, rgb):
    img = np.asarray(_render(f, m, rgb)).astype(np.float32)
    fm = D.masks(f)[0]
    img[fm] = np.clip(img[fm] * gain(f), 0, 255)
    return Image.fromarray(img.astype(np.uint8))

def webp(img, name, size):
    img.resize(size, Image.LANCZOS).save(OUT / name, 'WEBP', quality=80, method=6)

if __name__ == '__main__':
    print('gain', GAIN.round(3))
    M.use((50, 75))
    FR = [a for a in sys.argv[1:] if a.startswith('F')] or list(S.FACE)
    for f in FR:
        for m in M.NAMES:
            mat = 0 if m == 'N' else S.MAT_CM
            hr = 1500 * (75 + 2 * (mat + S.FACE[f])) / 84
            ch = min(2000, round(hr * 1.13)); cw = round(ch * 0.75)
            box = ((2000 - cw) // 2, (2000 - ch) // 2, (2000 + cw) // 2, (2000 + ch) // 2)
            webp(S.studio(f, m).crop(box), f'001_{f}_{m}_{M.NAMES[m]}_STUDIO.webp', (1200, 1600))
            webp(render(f, m, M.REAL.get(m)), f'001_{f}_{m}_{M.NAMES[m]}_DETAIL.webp', (1200, 1200))
        print('studio/detail', f, flush=True)
    for sz, cm in M.SIZES.items():
        M.use(cm)
        for f in FR:
            for m in M.MAT_ONLY.get(sz, list(M.NAMES)):
                webp(S.room(f, m), f'001_{f}_{m}_{M.NAMES[m]}_ROOM_{sz}.webp', (1200, 1500))
        print('room', sz, flush=True)

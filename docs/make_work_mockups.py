"""Mockups for any work (portrait or landscape), same pipeline as the live 001 set:
neutral frames (frames_neutral), real mat colours (mats_real), STUDIO flat on ivory (studio_flat),
ROOM full plate per size, DETAIL corner. -> /home/claude/outofone-images/w<NO>/<NO>_<F>_<mat>_<Name>_<VIEW>[_size].webp
python3 make_work_mockups.py 002 /home/claude/w001/002_full.jpg"""
import sys, pathlib
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frames_neutral as N, scenes as S, mats_real as M, detail_lib as D, studio_flat as F
NO, SRC = sys.argv[1], sys.argv[2]
OUT = pathlib.Path(f'/home/claude/outofone-images/w{NO}'); OUT.mkdir(exist_ok=True)
ph = Image.open(SRC).convert('RGB'); land = ph.width > ph.height
M.PHOTO = ph
def cm(a, b): return (b, a) if land else (a, b)          # sizes are listed short×long
SIZES = {k: cm(*v) for k, v in M.SIZES.items()}
def use(c):
    S.PRINT = c; S.PHOTO_IMG = S.crop_print(ph, *c)
# detail: the corner of this photo at the plate's scale (50×75 print, oriented)
D.photo = ph; D.PRINT_CM = cm(50, 75); D.src_ppcm = ph.width / D.PRINT_CM[0]
def webp(img, name, size): img.resize(size, Image.LANCZOS).save(OUT / name, 'WEBP', quality=82, method=6)
if __name__ == '__main__':
    use(cm(50, 75))
    SW, SH = (1600, 1200) if land else (1200, 1600)
    F.W, F.H = SW, SH
    for f in S.FACE:
        for m in M.NAMES:
            webp(F.flat(f, m), f'{NO}_{f}_{m}_{M.NAMES[m]}_STUDIO.webp', (SW, SH))
            webp(N.render(f, m, M.REAL.get(m)), f'{NO}_{f}_{m}_{M.NAMES[m]}_DETAIL.webp', (1200, 1200))
        print('studio/detail', f, flush=True)
    for sz, c in SIZES.items():
        use(c)
        for f in S.FACE:
            for m in M.MAT_ONLY.get(sz, list(M.NAMES)):
                webp(S.room(f, m), f'{NO}_{f}_{m}_{M.NAMES[m]}_ROOM_{sz}.webp', (1200, 1500))
        print('room', sz, flush=True)

"""STUDIO views on the page's own ivory, no wall (Majed, 1 Dec 2026: «الابيض هذا يضيع الي ورا برواز شيله»).
Front-on framed print from scenes.front (frame texture neutralised against white, real mat colours),
placed on #F3E7D5 with the frame ≈ 90% of the picture height. No added shadow (identity rule)."""
import sys, pathlib
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frames_neutral as N, scenes as S, mats_real as M
IVORY = (243, 231, 213)
OUT = pathlib.Path('/home/claude/outofone-images/w001')
W, H = 1200, 1600
def flat(f, m):
    fr = S.front(f, m, 30)                      # 30 px/cm, then scaled to fit
    h = round(H * 0.90); w = round(fr.width * h / fr.height)
    if w > W * 0.90: w = round(W * 0.90); h = round(fr.height * w / fr.width)
    fr = fr.resize((w, h), Image.LANCZOS)
    c = Image.new('RGB', (W, H), IVORY); c.paste(fr, ((W - w) // 2, (H - h) // 2)); return c
if __name__ == '__main__':
    M.use((50, 75))
    for f in S.FACE:
        for m in M.NAMES:
            flat(f, m).save(OUT / f'001_{f}_{m}_{M.NAMES[m]}_STUDIO.webp', 'WEBP', quality=82, method=6)
        print(f, flush=True)

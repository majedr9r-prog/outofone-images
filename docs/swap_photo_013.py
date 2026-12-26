"""work 013 mockups: every landscape work sits in the same place, so the photo rectangles measured for 011
(w011/mock/log.txt: name, rectangle, gain) are reused on the 007 templates. Then fix_edges_012.py."""
import numpy as np, pathlib, re
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
R = pathlib.Path('/home/claude/outofone-images'); OUT = R / 'w013'; OUT.mkdir(exist_ok=True)
P = Image.open('/home/claude/w013/013_full.jpg').convert('RGB')
rx = re.compile(r'^(\S+) \((-?\d+), (-?\d+), (\d+), (\d+)\) err (\S+) gain \[(.*)\]')
rows = {m.group(1): m for m in map(rx.match, open('/home/claude/w011/mock/log.txt')) if m}
def one(n):
    m = rows[n]; bx, by, pw, ph = map(int, m.groups()[1:5]); g = np.array([float(v) for v in m.group(7).split()])
    a = np.asarray(Image.open(R / 'w007' / ('007_' + n)).convert('RGB')).astype(np.float32).copy(); H, W = a.shape[:2]
    X0, Y0, X1, Y1 = max(0, bx), max(0, by), min(W, bx + pw), min(H, by + ph)
    a[Y0:Y1, X0:X1] = np.asarray(P.resize((pw, ph), Image.LANCZOS)).astype(np.float32)[Y0 - by:Y1 - by, X0 - bx:X1 - bx] * g
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(OUT / ('013_' + n), 'WEBP', quality=82, method=6)
    return np.abs(g - 1).max()
if __name__ == '__main__':
    with ProcessPoolExecutor(2) as ex: gs = list(ex.map(one, rows))
    print(len(gs), 'max gain diff', max(gs))
    open('/home/claude/w013/mock/log.txt', 'w').write(open('/home/claude/w011/mock/log.txt').read())

"""work 015 mockups (portrait): photo rectangles measured for 010 (w010/mock/log.txt, last row per file) on the 008 templates. Then fix_edges_015.py."""
import numpy as np, pathlib, re
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
R = pathlib.Path('/home/claude/outofone-images'); OUT = R / 'w015'; OUT.mkdir(exist_ok=True)
P = Image.open('/home/claude/w015/015_full.jpg').convert('RGB')
rx = re.compile(r'^(\S+) \((-?\d+), (-?\d+), (\d+), (\d+)\)')
rows = {m.group(1): m for m in map(rx.match, open('/home/claude/w010/mock/log.txt')) if m}
# the no-mat corner views were measured wrong for 010 (a strip of the template's own photo stayed). Right-bottom corner of the opening, measured between 001, 003 and 008:
END = {'F1': (802, 823), 'F2': (802, 823), 'F3': (802, 822), 'F4': (666, 671), 'F5': (666, 671), 'F6': (802, 822)}
def rect(n):
    if 'No-Mat_DETAIL' in n: x, y = END[n[:2]]; return x - 2981, y - 4472, 2981, 4472
    return tuple(map(int, rows[n].groups()[1:5]))
def one(n):
    bx, by, pw, ph = rect(n)
    a = np.asarray(Image.open(R / 'w008' / ('008_' + n)).convert('RGB')).copy(); H, W = a.shape[:2]
    X0, Y0, X1, Y1 = max(0, bx), max(0, by), min(W, bx + pw), min(H, by + ph)
    k = P.width / pw; kv = P.height / ph
    a[Y0:Y1, X0:X1] = np.asarray(P.resize((X1 - X0, Y1 - Y0), Image.LANCZOS, box=((X0 - bx) * k, (Y0 - by) * kv, (X1 - bx) * k, (Y1 - by) * kv)))
    Image.fromarray(a).save(OUT / ('015_' + n), 'WEBP', quality=82, method=6)
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex: list(ex.map(one, rows))
    print(len(rows)); open('/home/claude/w015/mock/log.txt', 'w').write(''.join('%s (%d, %d, %d, %d)\n' % ((n,) + rect(n)) for n in rows))

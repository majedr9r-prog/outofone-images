"""work 009 mockups without the lost plate files: every landscape work went through the same pipeline, so each
mockup has the photo in the same place. For each file the photo rectangle is found by registering 004's own photo
(web main) on 004's mockup; 009 is put in that rectangle at that size. A per-channel gain is only applied if the
mockup itself changed 004 (room light), measured on 004."""
import numpy as np, pathlib, sys, cv2
from PIL import Image
R = pathlib.Path('/home/claude/outofone-images'); OUT = R / 'w010'; OUT.mkdir(exist_ok=True)
P9 = Image.open('/home/claude/w010/010_full.jpg').convert('RGB')
P4 = Image.open(R / 'w003/web/003_main_1000x1500.jpg').convert('RGB')
def arr(p): return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
cache = {}
def p4(w):
    if w not in cache: cache[w] = np.asarray(P4.resize((w, round(w * 3 / 2)), Image.BILINEAR)).astype(np.float32)
    return cache[w]
def p4part(w, X0, Y0, X1, Y1, x, y):
    """004 photo drawn at width w with top-left (x, y), only the window X0..X1, Y0..Y1"""
    s = 1000 / w
    return np.asarray(P4.resize((X1 - X0, Y1 - Y0), Image.BILINEAR, box=((X0 - x) * s, (Y0 - y) * s, (X1 - x) * s, (Y1 - y) * s))).astype(np.float32)
def err(m, x, y, w, vis):
    h = round(w * 3 / 2)
    X0, Y0, X1, Y1 = vis(x, y, w, h)
    if X1 - X0 < 20 or Y1 - Y0 < 20: return 1e9
    b = max(2, (X1 - X0) // 30)
    p = p4part(w, X0 + b, Y0 + b, X1 - b, Y1 - b, x, y)
    return np.abs(p - m[Y0 + b:Y1 - b, X0 + b:X1 - b]).mean()
names = sorted(p.name[4:] for p in (R / 'w008').glob('008_*.webp'))
only = sys.argv[1:]; done = set(open('/home/claude/w010/mock/done.txt').read().split()); known = {}; log = open('/home/claude/w010/mock/log.txt', 'a')
for n in names:
    if only and not any(o in n for o in only): continue
    if n in done: continue
    if (OUT / ('010_' + n)).exists(): continue
    view = n.split('_', 3)[3]
    a4 = arr(R / 'w003' / ('003_' + n)); a7 = arr(R / 'w008' / ('008_' + n)); a5 = a7
    H, W = a7.shape[:2]
    d = (np.maximum(np.abs(a4 - a7).max(2), np.abs(a4 - a5).max(2)) > 25).astype(np.uint8)
    d = cv2.morphologyEx(d, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(d); i = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
    x, y, w, h = [int(v) for v in st[i, :4]]
    vis = lambda X, Y, w_, h_: (max(0, X), max(0, Y), min(W, X + w_), min(H, Y + h_))
    reuse = None
    for (bx0, by0, pw0) in known.get(view, []):
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for dw in (-2, 0, 2):
                    e = err(a4, bx0 + dx, by0 + dy, pw0 + dw, vis)
                    if e < 4 and (reuse is None or e < reuse[0]): reuse = (e, bx0 + dx, by0 + dy, pw0 + dw)
    if reuse:
        e, bx, by, pw = reuse
    elif 'DETAIL' in n:
        cx, cy = x + w, y + h                      # bottom-right corner of the photo
        best = None
        for pw in range(max(w + 4, 300), 4000, 12):
            e = err(a4, cx - pw, cy - round(pw * 3 / 2), pw, vis)
            if best is None or e < best[0]: best = (e, pw)
        pw = best[1]; best = (best[0], cx, cy, pw)
        for q in range(pw - 24, pw + 25, 2):
            for dx in range(-4, 5):
                for dy in range(-4, 5):
                    e = err(a4, cx + dx - q, cy + dy - round(q * 3 / 2), q, vis)
                    if e < best[0]: best = (e, cx + dx, cy + dy, q)
        e, cx, cy, pw = best; bx, by = cx - pw, cy - round(pw * 3 / 2)
        known.setdefault(view, []).append((bx, by, pw))
    else:
        best = (err(a4, x, y, w, vis), x, y, w)
        for step, rad in ((4, 24), (1, 4)):
            e0, X, Y, Wd = best
            for q in range(Wd - rad, Wd + rad + 1, step):
                for dx in range(-rad, rad + 1, step):
                    for dy in range(-rad, rad + 1, step):
                        e = err(a4, X + dx, Y + dy, q, vis)
                        if e < best[0]: best = (e, X + dx, Y + dy, q)
        e, bx, by, pw = best
    known.setdefault(view, []).append((bx, by, pw))
    ph = round(pw * 3 / 2); X0, Y0, X1, Y1 = vis(bx, by, pw, ph)
    ref = np.asarray(P4.resize((pw, ph), Image.LANCZOS)).astype(np.float32)[Y0 - by:Y1 - by, X0 - bx:X1 - bx]
    gain = a4[Y0:Y1, X0:X1].reshape(-1, 3).mean(0) / (ref.reshape(-1, 3).mean(0) + 1e-6)
    gain = np.ones(3)  # never tint the work
    new = np.asarray(P9.resize((pw, ph), Image.LANCZOS)).astype(np.float32)[Y0 - by:Y1 - by, X0 - bx:X1 - bx] * gain
    out = a7.copy(); out[Y0:Y1, X0:X1] = new
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(OUT / ('010_' + n), 'WEBP', quality=82, method=6)
    print(n, (bx, by, pw, ph), 'err', round(float(e), 2), 'gain', np.round(gain, 3), file=log, flush=True)
    print(n, (bx, by, pw, ph), 'err', round(float(e), 2), 'gain', np.round(gain, 3), flush=True)

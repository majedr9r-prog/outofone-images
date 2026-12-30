"""The template mockups blend the old photo into the mat over 1-2 px just outside the photo rectangle (antialiased edge).
After the swap that blend still carried the old (dark) photo, which shows as a thin dark line next to 011's white sky.
Re-blend those edge pixels: alpha is measured from the 007 template (its old edge vs mat) and applied to 011's edge."""
import numpy as np, pathlib, re
from PIL import Image
R = pathlib.Path('/home/claude/outofone-images')
rx = re.compile(r'^(\S+) \((-?\d+), (-?\d+), (\d+), (\d+)\)')
fixed = 0
for line in open('/home/claude/w014/mock/log.txt'):
    m = rx.match(line)
    if not m: continue
    n, bx, by, pw, ph = m.group(1), *map(int, m.groups()[1:])
    o = np.asarray(Image.open(R / 'w014' / ('014_' + n)).convert('RGB')).astype(np.float32)
    t = np.asarray(Image.open(R / 'w007' / ('007_' + n)).convert('RGB')).astype(np.float32)
    H, W = o.shape[:2]; out = o.copy(); ch = 0
    x0, y0, x1, y1 = max(0, bx), max(0, by), min(W, bx + pw), min(H, by + ph)   # pasted rectangle (exclusive end)
    def blend(get, setv, inner, mat_at, k):
        nonlocal_ = None
    # each side: rows/cols at distance 1..2 outside the rectangle
    for side in ('b', 't', 'r', 'l'):
        for k in (0, 1):
            if side == 'b': yy = y1 + k; ok = yy < H - 3 and y1 < H; sl = (slice(yy, yy + 1), slice(x0, x1)); inn = (slice(y1 - 1, y1), slice(x0, x1)); mat = (slice(min(H-1, y1 + 3), min(H, y1 + 4)), slice(x0, x1))
            if side == 't': yy = y0 - 1 - k; ok = yy > 2 and by >= 0; sl = (slice(yy, yy + 1), slice(x0, x1)); inn = (slice(y0, y0 + 1), slice(x0, x1)); mat = (slice(max(0, y0 - 4), max(1, y0 - 3)), slice(x0, x1))
            if side == 'r': xx = x1 + k; ok = xx < W - 3 and x1 < W; sl = (slice(y0, y1), slice(xx, xx + 1)); inn = (slice(y0, y1), slice(x1 - 1, x1)); mat = (slice(y0, y1), slice(min(W-1, x1 + 3), min(W, x1 + 4)))
            if side == 'l': xx = x0 - 1 - k; ok = xx > 2 and bx >= 0; sl = (slice(y0, y1), slice(xx, xx + 1)); inn = (slice(y0, y1), slice(x0, x0 + 1)); mat = (slice(y0, y1), slice(max(0, x0 - 4), max(1, x0 - 3)))
            if not ok: continue
            tv, ti, mv, oi = t[sl], t[inn], o[mat], o[inn]
            if tv.size == 0 or ti.shape != tv.shape or mv.shape != tv.shape: continue
            den = (ti - mv).sum(-1, keepdims=True); num = (tv - mv).sum(-1, keepdims=True)
            a = np.where(np.abs(den) > 30, np.clip(num / np.where(den == 0, 1, den), 0, 1), 0)
            # one alpha per edge line (median of the measurable pixels): per-pixel alpha left bright specks where the template was dark
            good = np.abs(den) > 30
            if good.sum() < 20: a = np.zeros_like(a)
            else: a = np.full_like(a, float(np.median(np.clip(num[good] / den[good], 0, 1))))
            new = a * oi + (1 - a) * mv
            if np.abs(new - out[sl]).max() > 6: ch += 1
            out[sl] = new
    if ch:
        Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(R / 'w014' / ('014_' + n), 'WEBP', quality=82, method=6); fixed += 1
print('files fixed', fixed)

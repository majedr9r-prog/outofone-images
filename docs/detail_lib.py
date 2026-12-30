"""DETAIL corner views as in detail.py, with any mat colour: the light-sand plate's mat is recoloured to
the target colour, keeping its shading. Photo: the whole 2:3 file at the plate's scale (print 50×75)."""
import pathlib, numpy as np
from PIL import Image
SRC = pathlib.Path('/home/claude/mock126/DSCF0282-Mockups-126/detail')
PHOTO = '/home/claude/w001/001_full.jpg'
PRINT_CM = (50, 75)
MAT_PLATE_CM = 5.5
FR = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6']
PLATE = {'HW6401': 'Light-Sand', 'HW6100': 'Jet-Black', 'N': 'No-Mat'}
CONTRAST = {'F1': 'F2', 'F2': 'F1', 'F3': 'F2', 'F4': 'F5', 'F5': 'F4', 'F6': 'F2'}

def load(f, m): return np.asarray(Image.open(SRC / f / f'DSCF0282_{f}_{m}_{PLATE[m]}_DETAIL.jpg').convert('RGB')).astype(np.int16)
photo = Image.open(PHOTO).convert('RGB')
assert abs(photo.width / photo.height - PRINT_CM[0] / PRINT_CM[1]) < 1e-3
src_ppcm = photo.size[0] / PRINT_CM[0]
_cache = {}

def masks(f):
    if f not in _cache:
        frame_mask = np.abs(load(f, 'N') - load(CONTRAST[f], 'N')).sum(2) > 150
        mat_mask = np.abs(load(f, 'HW6401') - load(f, 'HW6100')).sum(2) > 120
        y0 = 300; mi = np.where(mat_mask[y0])[0]; fi = np.where(frame_mask[y0])[0]
        _cache[f] = (frame_mask, mat_mask, (fi.min() - mi.min()) / MAT_PLATE_CM)
    return _cache[f]

def edge_maps(mask):
    H, W = mask.shape
    fx = np.where(mask.any(1), mask.argmax(1), W).astype(float)
    fy = np.where(mask.any(0), mask.argmax(0), H).astype(float)
    return fx, fy

def render(f, m, rgb):
    frame_mask, mat_mask, s = masks(f)
    if m == 'N':
        base = load(f, 'N').astype(np.float32); mask = frame_mask
    else:
        base = load(f, 'HW6401').astype(np.float32); mask = mat_mask
        lum = base @ np.array([.299, .587, .114], np.float32)
        ref = np.median(lum[mat_mask])
        shade = (lum / ref)[..., None]
        recol = np.array(rgb, np.float32)[None, None, :] * shade
        base = np.where(mat_mask[..., None], recol, base)
    base = np.clip(base, 0, 255).astype(np.uint8)
    k = s / src_ppcm
    H, W, _ = base.shape
    fx, fy = edge_maps(mask)
    yy, xx = np.mgrid[0:H, 0:W]
    xc = int(np.median(fx[50:250])); yc = int(np.median(fy[50:250]))
    region = (xx < fx[:, None]) & (yy < fy[None, :]) & (xx < xc + 4) & (yy < yc + 4)
    need_w, need_h = int(xc / k) + 4, int(yc / k) + 4
    pw, ph = photo.size
    part = photo.crop((max(0, pw - need_w), max(0, ph - need_h), pw, ph))
    part = part.resize((round(part.size[0] * k), round(part.size[1] * k)), Image.LANCZOS)
    canvas = np.zeros_like(base)
    px, py = xc - part.size[0], yc - part.size[1]
    a = np.asarray(part)
    x0, y0_ = max(0, px), max(0, py)
    canvas[y0_:yc, x0:xc] = a[y0_ - py:, x0 - px:][: yc - y0_, : xc - x0]
    return Image.fromarray(np.where(region[..., None], canvas, base).astype(np.uint8))

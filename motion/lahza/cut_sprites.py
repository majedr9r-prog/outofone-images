"""Cut each component out of the flattened asset sheets (alpha connected components), clean the edge, save as its own PNG.
Pixels with alpha < 10 are dropped (sheet residue); a 1 px alpha erosion removes grey halos; each sprite is trimmed with 4 px padding."""
import sys, pathlib, numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage
SRC = pathlib.Path('/home/claude/film2/src_assets'); OUT = pathlib.Path('/home/claude/film2/cut'); OUT.mkdir(exist_ok=True)
sheets = sorted((SRC / '04-motion-assets').glob('*.png')) + [pathlib.Path('/mnt/user-data/uploads/5b0eb5f8-image.png')]
index = []
for sh in sheets:
    im = Image.open(sh).convert('RGBA'); a = np.array(im)[..., 3]
    mask = a > 10
    grown = ndimage.binary_dilation(mask, iterations=6)          # keep thin parts (straps, burst lines) with their body
    lab, n = ndimage.label(grown)
    name = 'paper-sheet' if 'uploads' in str(sh) else sh.stem
    k = 0
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        ys, xs = sl; h, w = ys.stop - ys.start, xs.stop - xs.start
        if h * w < 900: continue
        k += 1
        crop = np.array(im)[ys, xs].copy()
        part = (lab[ys, xs] == i) & mask[ys, xs]
        crop[..., 3] = np.where(part, crop[..., 3], 0)
        spr = Image.fromarray(crop)
        al = spr.getchannel('A').filter(ImageFilter.MinFilter(3)); spr.putalpha(al)
        pad = Image.new('RGBA', (w + 8, h + 8)); pad.paste(spr, (4, 4))
        fn = OUT / f'{name}__{k:02d}.png'; pad.save(fn)
        index.append((fn, xs.start, ys.start, w, h))
# index sheet
tiles = []
for fn, *_ in index:
    s = Image.open(fn); s.thumbnail((220, 220)); t = Image.new('RGB', (240, 262), (120, 160, 120)); t.paste(s, ((240 - s.width) // 2, (240 - s.height) // 2), s)
    ImageDraw.Draw(t).text((4, 246), fn.stem[-24:], fill='white'); tiles.append(t)
cols = 9; rows = (len(tiles) + cols - 1) // cols; S = Image.new('RGB', (240 * cols, 262 * rows), 'white')
for j, t in enumerate(tiles): S.paste(t, ((j % cols) * 240, (j // cols) * 262))
S.save('/tmp/cut_index.jpg', quality=82); print(len(index))

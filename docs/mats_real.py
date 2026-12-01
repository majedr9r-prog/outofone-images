"""Mockups with the real mat colours (Majed, 1 Dec 2026): measured from his photo of the shop's samples
(white sample read 242,242,242, so no white-balance correction was needed).
Red is dropped and White added (the circled boards: black, grey, green, white, wine, light sand).
- STUDIO / ROOM: scenes.py with the mat fill colours replaced.
- DETAIL: the approved corner plates; the mat area is recoloured from the light-sand plate, keeping its
  shading (pixel / mat median), then the photo corner is placed as in detail.py.
Output: out3/{studio,room,detail}/ ; 1400 px wide JPEGs, same names as the live set."""
import sys, pathlib, numpy as np
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import scenes as S

REAL = {'HW6401': (208, 201, 173), 'HW6501': (98, 38, 40), 'HW6302': (77, 86, 81),
        'HW6102': (121, 114, 122), 'HW6100': (48, 33, 38), 'WHITE': (242, 242, 242)}
NAMES = {'N': 'No-Mat', 'HW6401': 'Light-Sand', 'HW6501': 'Wine', 'HW6302': 'Cricket-Green',
         'HW6102': 'Deep-Grey', 'HW6100': 'Jet-Black', 'WHITE': 'White'}
SIZES = {'40x60': (40, 60), '50x75': (50, 75), '70x105': (70, 105)}
MAT_ONLY = {'70x105': ['N', 'HW6401']}
OUT = pathlib.Path(__file__).resolve().parent / 'out3'
PHOTO = Image.open(S.PHOTO).convert('RGB')
S.MATS = NAMES
S._mat.update(REAL)

def use(cm):
    S.PRINT = cm; S.PHOTO_IMG = S.crop_print(PHOTO, *cm)

def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img = img.resize((1400, round(img.height * 1400 / img.width)), Image.LANCZOS)
    img.save(path, quality=88, subsampling=0, optimize=True, progressive=True)

def studio_room():
    for sz, cm in SIZES.items():
        use(cm)
        for f in S.FACE:
            for m in MAT_ONLY.get(sz, list(NAMES)):
                save(S.room(f, m), OUT / 'room' / f'001_{f}_{m}_{NAMES[m]}_ROOM_{sz}.jpg')
        print('room', sz, flush=True)
    use((50, 75))
    for f in S.FACE:
        for m in NAMES:
            save(S.studio(f, m), OUT / 'studio' / f'001_{f}_{m}_{NAMES[m]}_STUDIO.jpg')
    print('studio', flush=True)

def detail():
    import detail_lib as D
    for f in D.FR:
        for m in NAMES:
            save(D.render(f, m, REAL.get(m)), OUT / 'detail' / f'001_{f}_{m}_{NAMES[m]}_DETAIL.jpg')
        print('detail', f, flush=True)

if __name__ == '__main__':
    if '--detail' not in sys.argv: studio_room()
    if '--studio-room' not in sys.argv: detail()

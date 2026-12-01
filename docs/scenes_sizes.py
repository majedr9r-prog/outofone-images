"""ROOM views per print size and STUDIO views at the photo's own 2:3 ratio (Majed, 1 Dec 2026).
The new sizes (40×60, 50×75, 70×105) are 2:3 like the original file, so nothing is cropped.
ROOM: same room plate and scale as scenes.py (old frame ≈ 85 cm wide, sofa ≈ 240 cm), the frame drawn
at the chosen print size + mat + frame face, centred where the old frame hung.
Output (1400 px wide, as the live set):
  out2/room/001_<F>_<mat>_<Name>_ROOM_<size>.jpg   out2/studio/001_<F>_<mat>_<Name>_STUDIO.jpg
python3 scenes_sizes.py [--room] [--studio]"""
import sys, pathlib
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import scenes as S

SIZES = {'40x60': (40, 60), '50x75': (50, 75), '70x105': (70, 105)}
MAT_ONLY = {'70x105': ['N', 'HW6401']}          # 70×105 comes with light sand only
OUT = pathlib.Path(__file__).resolve().parent / 'out2'
PHOTO = Image.open(S.PHOTO).convert('RGB')
assert abs(PHOTO.width / PHOTO.height - 2 / 3) < 1e-3, PHOTO.size

def use(print_cm):
    S.PRINT = print_cm
    S.PHOTO_IMG = S.crop_print(PHOTO, *print_cm)   # 2:3 → the whole photo
    assert S.PHOTO_IMG.size == PHOTO.size

def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    w = 1400; img = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
    img.save(path, quality=88, subsampling=0, optimize=True, progressive=True)

if __name__ == '__main__':
    do_room = '--studio' not in sys.argv
    do_studio = '--room' not in sys.argv
    frames = list(S.FACE); mats = list(S.MATS)
    if do_room:
        for sz, cm in SIZES.items():
            use(cm)
            for f in frames:
                for m in MAT_ONLY.get(sz, mats):
                    save(S.room(f, m), OUT / 'room' / f'001_{f}_{m}_{S.MATS[m]}_ROOM_{sz}.jpg')
            print('room', sz, flush=True)
    if do_studio:
        use((50, 75))
        for f in frames:
            for m in mats:
                save(S.studio(f, m), OUT / 'studio' / f'001_{f}_{m}_{S.MATS[m]}_STUDIO.jpg')
        print('studio done', flush=True)

"""out of one — one clear post on the two papers we sell (4:5), 9 Dec 2026.
v1 (17:10): two columns with drawn swatches. v2 (17:12, Majed): «البراند ابغاه اكبر شيء بالتصميم، الرسم للورق سيء شيله،
ونبغى طريقة ابداعية للعرض».
v2: «Canson» is the largest thing on the page; no drawings. Each paper is summed up in one big word («ناعم.» / «قطن.»),
like a gallery label, with three short facts under it. Shared facts sit in one strip between the brand and the papers.
Facts: marketing/canson-paper-facts.md (canson-infinity.com). Brighteners / museum grade only for the matte.
python3 make_paper_two_post.py  -> papertwo/"""
import asyncio, pathlib
from playwright.async_api import async_playwright
from PIL import Image
from make_raw_post import theme, page, mix, W, H, L, INK, IVORY
R = pathlib.Path(__file__).resolve().parent; OUT = R / 'papertwo'; OUT.mkdir(exist_ok=True)

PAPERS = [  # right column first (RTL)
    ('نص لمعة', 'الأساسي', 'ناعم.', ['فيه لمعة خفيفة.', 'أبيض ناصع، يبرز ألوان الصورة.', 'فاز بجائزة TIPA العالمية 2015.']),
    ('مطفي', 'الخيار الثاني', 'قطن.', ['لون الورق يثبت مع السنين.', 'الغامق يطلع غامق، مو باهت.', 'بجودة المتاحف.']),
]

def label(t, name, tag, word, facts, cw):
    rows = ''.join(f"<div style='font-size:29px;line-height:1.3;margin-top:16px;color:{t['txt']}'>{s}</div>" for s in facts)
    return (f"<div style='width:{cw}px;direction:rtl'>"
            f"<div style='font-size:30px;color:{t['txt']}'>{name} <span style='color:{t['m']}'>· {tag}</span></div>"
            f"<div style='font-family:TSD;font-size:150px;line-height:1.08;margin:14px 0 10px;color:{t['fg']}'>{word}</div>{rows}</div>")

def design(t):
    cw = (W - 2 * L - 81) // 2
    cols = label(t, *PAPERS[0], cw) + f"<div style='width:1px;background:{t['r']};margin:0 40px'></div>" + label(t, *PAPERS[1], cw)
    rule = f"<span style='flex:1;height:1px;background:{t['r']}'></span>"
    strip = f"<span style='color:{t['r']}'>·</span>".join(f"<span style='padding:0 22px'>{s}</span>" for s in ['310 جرام', 'خالي من الأحماض'])
    return f"""
<div class='a' style='left:0;right:0;top:150px;text-align:center;direction:rtl;font-size:34px;color:{t['txt']}'>نطبع أعمالنا على ورق</div>
<div class='a' style='left:0;right:0;top:200px;text-align:center;font-family:TSD;font-size:248px;line-height:1.1;letter-spacing:-.005em;color:{t['fg']}'>Canson</div>
<div class='a' style='left:{L}px;right:{L}px;top:532px;display:flex;align-items:center;gap:28px;direction:rtl'>{rule}
  <span style='font-size:32px;color:{t['txt']};white-space:nowrap'>براند فرنسي منذ 1557</span>{rule}</div>
<div class='a' style='left:0;right:0;top:612px;text-align:center;direction:rtl;font-size:30px;color:{t['m']}'>نوعين، وكل واحد منهم {strip}</div>
<div class='a' style='left:{L}px;right:{L}px;top:720px;display:flex;direction:rtl'>{cols}</div>
<div class='a rtl' style='right:{L}px;top:1152px;font-size:25px;color:{t['m']}'>تختار نوع الورق من صفحة العمل.</div>"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=4)
        for dark in (False, True):
            t = theme(dark); col_ = 'burgundy' if dark else 'ivory'; f = R / f'_papertwo_{col_}.html'; f.write_text(page(t, design(t)), encoding='utf-8')
            await pg.goto(f.as_uri()); await pg.wait_for_timeout(800)
            big = OUT / '_big.png'; await pg.screenshot(path=str(big)); im = Image.open(big).convert('RGB')
            im.reduce(2).save(OUT / f'out-of-one_paper-two_{col_}_4x5_2160x2700.png', optimize=True)
            im.reduce(4).save(OUT / f'out-of-one_paper-two_{col_}_4x5_1080x1350.png', optimize=True); big.unlink()
        await b.close()
if __name__ == '__main__': asyncio.run(main())

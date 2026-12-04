"""work no. 003 «Tariff & Dale» launch: burgundy framed feed post (as post_launch_v8 of 001) and TikTok 9:16 (as tiktok_launch_burgundy).
Landscape photo: the frame is sized by width. Logo: post x72 y64 190; TikTok x200 y250 190.
python3 make_002_launch.py '@handle'"""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright
from PIL import Image
R = pathlib.Path(__file__).resolve().parent; FONTS = pathlib.Path('/home/claude/posts/fonts').as_uri()
LOGO = pathlib.Path('/home/claude/posts/out-of-one_wordmark_ivory.svg').as_uri()
PHOTO = R / '003_full.jpg'; iw, ih = Image.open(PHOTO).size
NO, TITLE, HEAD = '003', 'Tariff &amp; Dale', 'عمل جديد<br>ينتظركم بالموقع.'
HANDLE = sys.argv[1] if len(sys.argv) > 1 else '@…'
bg, ink, mute, rule = '#3B172A', '#F3E7D5', 'rgba(243,231,213,.66)', 'rgba(243,231,213,.3)'
frame, mat = '#1E1B19', '#F7F1E6'
HEADCSS = f"""<html><head><meta charset=utf-8><style>
@font-face{{font-family:TSD;src:url({FONTS}/thmanyahserifdisplay-Regular.otf)}}
@font-face{{font-family:TSR;src:url({FONTS}/thmanyahsans-Regular.otf)}}
@font-face{{font-family:TSB;src:url({FONTS}/thmanyahsans-Bold.woff2)}}
*{{margin:0;padding:0;box-sizing:border-box}} body{{background:{bg};position:relative;overflow:hidden;color:{ink}}}
.a{{position:absolute}} .ser{{font-family:TSD;line-height:1.15}} .san{{font-family:TSR;line-height:1.35}}
.rtl{{direction:rtl;text-align:right}} .ltr{{direction:ltr;text-align:left}}
</style></head>"""
def framed(x, y, pw, ph, fw, m, shadow):
    W, H = pw + 2 * (m + fw), ph + 2 * (m + fw)
    return (f"<div class=a style='left:{x}px;top:{y}px;width:{W}px;height:{H}px;background:{frame};padding:{fw}px;box-shadow:{shadow}'>"
            f"<div style='background:{mat};padding:{m}px;width:100%;height:100%'><img src='{PHOTO.as_uri()}' style='display:block;width:{pw}px;height:{ph}px'></div></div>")
def post():
    fw, m = 14, 46
    pw = 760 - 2 * (fw + m); ph = round(pw * ih / iw)
    if iw < ih: ph = 470; pw = round(ph * iw / ih)
    W, H = pw + 2 * (m + fw), ph + 2 * (m + fw); x = (1080 - W) // 2; y = 336
    sh = '0 30px 60px -18px rgba(20,8,14,.55),0 8px 16px -6px rgba(20,8,14,.25)'
    return HEADCSS + f"""<body style='width:1080px;height:1350px'>
<img class=a src='{LOGO}' style='left:72px;top:64px;width:190px'>
<div class='a ser rtl' style='right:72px;top:132px;font-size:72px;line-height:1.12;white-space:nowrap'>{HEAD}</div>
{framed(x, y, pw, ph, fw, m, sh)}
<div class=a style='left:72px;width:936px;top:{y + H + 50}px;height:1px;background:{rule}'></div>
<div class='a ser rtl' style='right:72px;top:{y + H + 74}px;font-size:62px;white-space:nowrap'><span dir=ltr style='unicode-bidi:isolate'>{TITLE}</span></div>
<div class='a san rtl' style='font-family:TSB;right:72px;top:{y + H + 150}px;font-size:28px;color:{mute};white-space:nowrap'>تصوير <span style='direction:ltr;unicode-bidi:isolate'>{HANDLE}</span></div>
<div class='a san ltr' style='font-family:TSB;left:72px;top:{y + H + 84}px;font-size:28px;color:{mute}'>available · out of one</div>
<div class='a san ltr' style='left:72px;top:{y + H + 129}px;font-size:30px'>work no. {NO}</div>
<div class=a style='left:280px;width:520px;top:{y + H + 236}px;height:72px;background:#B6D2E7;border-radius:999px;display:flex;align-items:center;justify-content:center;font-family:TSR;font-size:28px;color:#2A0F1E'>الرابط بالبايو</div>
</body></html>""", (1080, 1350)
def tiktok():
    fw, m = 12, 40
    pw = 700 - 2 * (fw + m); ph = round(pw * ih / iw)
    if iw < ih: ph = 560; pw = round(ph * iw / ih)
    W, H = pw + 2 * (m + fw), ph + 2 * (m + fw); x = (1080 - W) // 2; y = 520
    r = y + H + 46
    sh = '0 30px 60px -18px rgba(20,8,14,.55),0 8px 16px -6px rgba(20,8,14,.25)'
    return HEADCSS + f"""<body style='width:1080px;height:1920px'>
<img class=a src='{LOGO}' style='left:200px;top:250px;width:190px'>
<div class='a ser rtl' style='right:180px;top:318px;font-size:66px;line-height:1.12;white-space:nowrap'>{HEAD}</div>
{framed(x, y, pw, ph, fw, m, sh)}
<div class=a style='left:200px;width:700px;top:{r}px;height:1px;background:{rule}'></div>
<div class='a ser rtl' style='right:180px;top:{r + 22}px;font-size:54px;white-space:nowrap'><span dir=ltr style='unicode-bidi:isolate'>{TITLE}</span></div>
<div class='a san rtl' style='font-family:TSB;right:180px;top:{r + 92}px;font-size:26px;color:{mute};white-space:nowrap'>تصوير <span style='direction:ltr;unicode-bidi:isolate'>{HANDLE}</span></div>
<div class='a san ltr' style='font-family:TSB;left:200px;top:{r + 30}px;font-size:24px;color:{mute};white-space:nowrap'>available · out of one</div>
<div class='a san ltr' style='left:200px;top:{r + 68}px;font-size:27px;white-space:nowrap'>work no. {NO}</div>
<div class=a style='left:310px;width:460px;top:{r + 176}px;height:66px;background:#B6D2E7;border-radius:999px;display:flex;align-items:center;justify-content:center;font-family:TSR;font-size:27px;color:#2A0F1E'>الرابط بالبايو</div>
</body></html>""", (1080, 1920)
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch()
        for fn, name in ((post, 'out-of-one_003_post_launch_burgundy'), (tiktok, 'out-of-one_003_tiktok_launch_burgundy')):
            html, (w, h) = fn()
            t = R / 'out' / '_t.html'; t.write_text(html, encoding='utf-8')
            pg = await br.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2)
            await pg.goto(t.as_uri()); await pg.wait_for_timeout(800)
            await pg.screenshot(path=str(R / 'out' / '_big.png')); await pg.close()
            big = Image.open(R / 'out' / '_big.png').convert('RGB')
            big.save(R / 'out' / f'{name}_{2*w}x{2*h}.png', optimize=True)
            big.resize((w, h), Image.LANCZOS).save(R / 'out' / f'{name}_{w}x{h}.png', optimize=True)
        await br.close()
    (R / 'out' / '_t.html').unlink(); (R / 'out' / '_big.png').unlink()
asyncio.run(main())

"""out of one — countdown story (9:16), rebuilt 4 Dec 2026 from the approved work-002 story (IMG_0337, 2160x3840).
Burgundy #3B172A, ivory #F3E7D5, muted ivory .72; corner brackets mark where Instagram's Countdown sticker goes.
python3 make_countdown_story.py 'ثالث عمل' -> drop/countdown_<n>.png"""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parent; OUT = R / 'drop'
LINE1 = sys.argv[1] if len(sys.argv) > 1 else 'ثالث عمل'
BG, IV, MU = '#3B172A', '#F3E7D5', 'rgba(243,231,213,.72)'
W, H = 1080, 1920
def br(x, y, sx, sy):   # one corner bracket: 50px arms, 5px thick
    return (f"<div class=a style='left:{x if sx > 0 else x - 50}px;top:{y if sy > 0 else y - 5}px;width:50px;height:5px;background:{IV}'></div>"
            f"<div class=a style='left:{x if sx > 0 else x - 5}px;top:{y if sy > 0 else y - 50}px;width:5px;height:50px;background:{IV}'></div>")
html = f"""<html><head><meta charset=utf-8><style>
@font-face{{font-family:TSD;src:url(fonts/thmanyahserifdisplay-Regular.woff2)}}
@font-face{{font-family:TSS;src:url(fonts/thmanyahsans-Regular.otf)}}
@font-face{{font-family:TSSM;src:url(fonts/thmanyahsans-Medium.woff2)}}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{background:{BG};color:{IV};position:relative;overflow:hidden;width:{W}px;height:{H}px;font-family:TSS}}
.a{{position:absolute}}.rtl{{direction:rtl;text-align:right;white-space:nowrap}}
</style></head><body>
<img id=logo class=a src='out-of-one_wordmark_ivory.svg' style='left:LOGOXpx;top:LOGOYpx;width:LOGOWpx'>
<div id=h class='a rtl' style='right:HRpx;top:HTpx;font-family:TSD;font-size:HSpx;line-height:HLH'>{LINE1}<br>بينزل اليوم !</div>
<div class=a style='right:73px;top:742px;width:120px;height:4px;background:{IV}'></div>
<div id=s class='a rtl' style='right:73px;top:STpx;font-size:SSpx;color:{MU}'>من تصويرنا، ونسخة وحدة بس لشخص واحد.</div>
{br(150, 930, 1, 1)}{br(930, 930, -1, 1)}{br(150, 1350, 1, -1)}{br(930, 1350, -1, -1)}
<div id=b class=a style='left:0;right:0;top:BTpx;text-align:center;direction:rtl;font-size:BSpx;color:{MU}'>اضغط على العدّاد، ويوصلك تنبيه أول ما ينزل.</div>
<div class=a style='left:72px;right:73px;top:1600px;height:2px;background:{IV}'></div>
<div class='a rtl' style='right:73px;top:1612px;font-size:26px;color:#2A0F1E;background:#B6D2E7;border-radius:40px;padding:8px 26px 10px;font-family:TSSM'>للطلب، الرابط بالبايو</div>
<div id=hd class=a style='left:72px;top:HDTpx;font-size:HDSpx;color:{MU};direction:ltr'>@outofone.sa</div>
</body></html>"""
P = dict(LOGOX=57, LOGOY=233, LOGOW=241, HR=73, HT=405, HS=132, HLH=1.07, ST=781, SS=34, BT=1404, BS=30, HDT=1622, HDS=24)
for k, v in sorted(P.items(), key=lambda kv: -len(kv[0])): html = html.replace(k, str(v))
async def main():
    OUT.mkdir(exist_ok=True)
    f = R / '_countdown.html'; f.write_text(html, encoding='utf-8')
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=4)
        await pg.goto(f.as_uri()); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(400)
        await pg.screenshot(path=str(OUT / 'countdown_story_9x16_2160x3840.png')); await b.close()
asyncio.run(main())

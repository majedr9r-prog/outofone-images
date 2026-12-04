"""out of one — trust carousel (6 slides, 4:5), rebuilt 3 Dec 2026 from Majed's drafts.
Same system as the approved posts: logo x72 y64 190px, Thmanyah Serif Display headlines, Thmanyah Sans text,
ivory #F3E7D5 / ink #2A0F1E / burgundy #3B172A, footer double rule at 1222, handle left, line right.
Facts only (policies, store, stamp). python3 make_trust_carousel.py -> trust/"""
import asyncio, pathlib
from playwright.async_api import async_playwright
from PIL import Image
R = pathlib.Path(__file__).resolve().parent; OUT = R / 'trust'
IV, BG, INK = '#3B172A', '#F3E7D5', '#2A0F1E'
STAMP = pathlib.Path('/home/claude/posts/stamp_approved.svg').as_uri()   # approved square stamp: double frame, «work no.» / slash / «out of one»
W, H, L = 1080, 1350, 84
CSS = """
@font-face{font-family:TSD;src:url(fonts/thmanyahserifdisplay-Regular.woff2)}
@font-face{font-family:TSS;src:url(fonts/thmanyahsans-Medium.woff2)}
*{margin:0;padding:0;box-sizing:border-box}
body{position:relative;overflow:hidden;font-family:TSS}
.a{position:absolute}.rtl{direction:rtl;text-align:right}
.head{font-family:TSD;line-height:1.08;white-space:nowrap}
.dbl{height:6px}
.li{display:flex;direction:rtl;align-items:flex-start;gap:34px}
.num{font-family:TSD;font-size:132px;line-height:.9;width:104px;text-align:center;flex:none}
.ic{flex:none;width:96px;height:96px;margin-top:2px}
.t{font-family:TSD;font-size:60px;line-height:1.2}
.s{font-size:34px;line-height:1.5;margin-top:8px}
.iso{unicode-bidi:isolate;direction:ltr;display:inline-block}
"""

def frame(body, dark=False, cta='', pill=True):
    cta = 'للطلب، الرابط بالبايو'   # every slide: the same blue pill, the only blue in the set (Majed, 3 Dec 2026)
    fg = BG if dark else IV
    muted = 'rgba(243,231,213,.62)' if dark else 'rgba(42,15,30,.62)'
    rule = 'rgba(243,231,213,.45)' if dark else 'rgba(59,23,42,.55)'
    logo = '../out-of-one_wordmark_ivory.svg' if dark else '../out-of-one_wordmark_burgundy.svg'
    logo = logo.replace('../', '')
    return f"""<html><head><meta charset=utf-8><style>{CSS}
body{{background:{IV if dark else BG};color:{fg}}} .m{{color:{muted}}} .dbl{{border-top:1px solid {rule};border-bottom:1px solid {rule}}}
.sep{{border-top:1px solid {'rgba(243,231,213,.22)' if dark else 'rgba(59,23,42,.22)'};height:0}} .num,.ic{{color:{BG if dark else IV}}}
</style></head><body style='width:{W}px;height:{H}px'>
<img class=a src='{logo}' style='left:72px;top:64px;width:190px'>
{body}
<div class='a dbl' style='left:{L}px;right:{L}px;top:1222px'></div>
<div class='a m' style='left:{L}px;top:1252px;font-size:26px;direction:ltr'>@outofone.sa</div>
{(f"<div class='a rtl' style='right:{L}px;top:1240px;font-size:26px;font-family:TSS;color:{INK};background:#B6D2E7;border-radius:40px;padding:8px 26px 10px'>{cta}</div>") if pill else (f"<div class='a rtl' style='right:{L}px;top:1250px;font-size:27px;font-family:TSD;color:{fg}'>{cta}</div>")}
</body></html>"""

def head(lines, top=168, size=120):
    return f"<div class='a head rtl' style='right:{L}px;top:{top}px;font-size:{size}px'>{'<br>'.join(lines)}</div>"

# thin line icons replace the ١٢٣ numerals (Majed's pick, 4 Dec 2026); 72-unit grid, stroke = text colour
ICON = {
 'verified': "<path d='M36 8 L60 16 V34 C60 49 50 59 36 64 C22 59 12 49 12 34 V16 Z'/><path d='M25 36 l8 8 l15 -16'/>",
 'pay':      "<rect x='8' y='16' width='56' height='40' rx='4'/><path d='M8 28 H64'/><path d='M16 46 H30'/>",
 'camera':   "<rect x='8' y='22' width='56' height='38' rx='4'/><path d='M25 22 l5 -8 h12 l5 8'/><circle cx='36' cy='41' r='10'/>",
 'stamp':    "<rect x='10' y='8' width='52' height='56' rx='3'/><rect x='18' y='16' width='20' height='20' rx='1.5'/><path d='M22 33 L34 19'/><path d='M18 48 q6 -6 12 0 t12 0 t12 0'/>",
 'card':     "<rect x='8' y='14' width='56' height='44' rx='3'/><path d='M18 28 H54 M18 37 H54 M18 46 H40'/>",
 'sold':     "<rect x='6' y='12' width='60' height='48' rx='3'/><path d='M6 24 H66'/><circle cx='13' cy='18' r='1.6'/><circle cx='19' cy='18' r='1.6'/><path d='M26 42 l7 7 l14 -15'/>",
 'photo':    "<rect x='8' y='12' width='56' height='48' rx='3'/><path d='M12 54 l16 -18 l12 12 l8 -7 l12 13'/><circle cx='48' cy='25' r='5'/>",
 'frame':    "<rect x='9' y='9' width='54' height='54' rx='1'/><rect x='19' y='19' width='34' height='34'/><path d='M9 9 l10 10 M63 9 l-10 10 M9 63 l10 -10 M63 63 l-10 -10'/>",
 'deliver':  "<path d='M6 18 H42 V48 H6 Z'/><path d='M42 28 H54 L64 39 V48 H42'/><circle cx='17' cy='52' r='5'/><circle cx='53' cy='52' r='5'/>",
 'lock':     "<rect x='15' y='32' width='42' height='30' rx='3'/><path d='M24 32 V23 a12 12 0 0 1 24 0 V32'/><path d='M36 43 V51'/>",
 'book':     "<path d='M36 18 C28 12 16 12 8 14 V58 C16 56 28 56 36 62 C44 56 56 56 64 58 V14 C56 12 44 12 36 18 Z'/><path d='M36 18 V62'/>",
 'paper':    "<path d='M16 8 H46 L58 20 V64 H16 Z'/><path d='M46 8 V20 H58'/><path d='M24 34 H50 M24 43 H50 M24 52 H40'/>",
 'chat':     "<path d='M12 12 H60 a4 4 0 0 1 4 4 V46 a4 4 0 0 1 -4 4 H30 L18 60 V50 H12 a4 4 0 0 1 -4 -4 V16 a4 4 0 0 1 4 -4 Z'/><circle cx='24' cy='31' r='2'/><circle cx='36' cy='31' r='2'/><circle cx='48' cy='31' r='2'/>",
}
def icon(k):
    return (f"<svg class=ic viewBox='0 0 72 72' fill='none' stroke='currentColor' stroke-width='2' "
            f"stroke-linecap='round' stroke-linejoin='round'>{ICON[k]}</svg>")

def items(rows, top, bottom=1150, icons=None):
    h = ''
    for i, (t, s) in enumerate(rows):
        n = icon(icons[i]) if icons else ''
        h += ("<div class=sep></div>" if i else '') + f"<div class=li>{n}<div><div class=t>{t}</div><div class='s m'>{s}</div></div></div>"
    return f"<div class=a style='right:{L}px;left:{L}px;top:{top}px;height:{bottom - top}px;display:flex;flex-direction:column;justify-content:space-between'>{h}</div>"

S = {}
S['01_why-trust-us'] = frame(
    head(['ليش تقدر', 'تثق فينا؟']) +
    items([('متجر موثّق على سلة', 'بوثيقة عمل حر رسمية، رقمها <span class=iso>FL-345836226</span>.'),
           ('دفع آمن عبر سلة', 'مدى، <span class=iso>Apple Pay</span>، فيزا وماستركارد، و<span class=iso>STC Bank</span>.'),
           ('كل صورة من تصويرنا', 'صوّرناها بأنفسنا، ونعرف قصة كل لقطة.')], top=540, icons=['verified', 'pay', 'camera']),
    dark=True, cta='للطلب، الرابط بالبايو')

S['02_how-to-be-sure'] = frame(
    head(['كيف تتأكد إن', 'طبعتك وحدة؟']) +
    items([('ختم ورقم بخط اليد', 'على ظهر كل طبعة ختم «<span class=iso>out of one</span>» ورقم العمل.'),
           ('قصتها معها', 'بطاقة فيها وش صار في اللحظة، ووين التقطناها.'),
           ('تنتقل لصفحة «اقتُني»', 'بعد البيع تختفي من المتجر، وما تنعرض للبيع مرة ثانية.')], top=530, bottom=1160, icons=['stamp', 'card', 'sold']) +
    f"<img class=a src='{STAMP}' style='left:{L}px;top:206px;width:176px'>" +
    f"<div class='a m' style='left:{L - 22}px;top:398px;width:220px;text-align:center;direction:rtl;font-size:24px;line-height:1.45;white-space:nowrap'>هذا الختم<br>على ظهر كل طبعة.</div>",
    cta='من صورة لقصة')

def card(title, rows, dark):
    bg = f"background:{IV};color:{BG}" if dark else f"border:2px solid rgba(59,23,42,.35);color:{INK}"
    rule = 'rgba(243,231,213,.28)' if dark else 'rgba(59,23,42,.22)'
    li = ''.join(f"<div style='border-top:1px solid {rule};padding:0;font-size:33px;flex:1;display:flex;align-items:center;white-space:nowrap'>{r}</div>" for r in rows)
    return f"<div style='flex:1;border-radius:30px;padding:48px 36px 20px;display:flex;flex-direction:column;{bg}'><div style='font-family:TSD;font-size:68px;margin-bottom:26px'>{title}</div>{li}</div>"

S['03_print-vs-poster'] = frame(
    head(['بوستر،', 'ولا طبعة وحدة؟']) +
    f"<div class=a style='left:{L}px;right:{L}px;top:520px;height:640px;display:flex;gap:30px;direction:rtl'>" +
    card('البوستر', ['يُطبع بالآلاف.', 'تلقاه في بيوت كثيرة.', 'بدون قصة.', 'بدون ختم ولا رقم.'], False) +
    card('طبعتنا', ['تنطبع مرة وحدة بس.', 'ما تلقاها إلا عندك.', 'معها قصتها ومكانها.', 'مختومة ومرقّمة بخط اليد.'], True) +
    "</div>", cta='من صورة لقصة')

S['04_how-to-order'] = frame(
    head(['كيف تطلب', 'طبعتك؟']) +
    items([('اختر الصورة', 'من المتجر، الرابط بالبايو.'),
           ('حدّد المقاس والبرواز', 'لون البرواز، ومع مات أو بدون.'),
           ('ادفع عبر سلة', 'ونعلمك أول ما نبدأ الطباعة.'),
           ('نوصّلها لك بأنفسنا', 'داخل الرياض، مختومة ومعها قصتها.')], top=500, bottom=1170, icons=['photo', 'frame', 'pay', 'deliver']),
    cta='للطلب، الرابط بالبايو', pill=True)

def faq(rows, top):
    h = "<div class=sep></div>".join(f"<div><div class=t style='font-size:52px'>{q}</div><div class='s m'>{a}</div></div>" for q, a in rows)
    return f"<div class='a rtl' style='right:{L}px;left:{L}px;top:{top}px;height:{1160 - top}px;display:flex;flex-direction:column;justify-content:space-between'>{h}</div>"

S['05_faq'] = frame(
    head(['أسئلة قبل الطلب'], size=116) +
    faq([('الصور فعلًا من تصويركم؟', 'إيه. كل صورة صوّرناها بأنفسنا، في مكانها.'),
         ('أقدر أطلب نفس الصورة مرة ثانية؟', 'لا. إذا اقتُنيت ما تنطبع لأحد ثاني، ولا بمقاس ثاني.'),
         ('وش لو وصلت متضررة؟', 'نصلحها أو نبدّلها على حسابنا.'),
         ('أقدر ألغي طلبي؟', 'إيه، مجانًا قبل ما نبدأ الطباعة.')], top=380),
    cta='عندك سؤال؟ راسلنا واتساب')

S['06_our-promise'] = frame(
    head(['وعدنا لك'], size=128) +
    items([('ما تنطبع لغيرك. أبد.', 'الطبعة لك وحدك.'),
           ('القصة حقيقية', 'نكتب اللي صار فعلًا، مو كلام تسويق.'),
           ('معك قبل الطلب وبعده', 'أي سؤال، راسلنا على الواتساب.')], top=430, bottom=1110, icons=['lock', 'book', 'chat']),
    dark=True, cta='من صورة لقصة')

S['07_quality'] = frame(
    head(['من الكاميرا', 'إلى جدارك']) +
    items([('مصوّرة بكاميرات احترافية', 'كل لقطة صوّرناها بأنفسنا، في مكانها.'),
           ('ورق كانسون الفرنسي', 'ورق فوتوغرافي فاخر <span class=iso>310</span> جرام، نص لمعة أو مطفي.'),
           ('برواز خشب إيطالي', 'من <span class=iso>Albor</span> في إيطاليا، ستة خيارات، ومعه قزاز.')], top=530, bottom=1160,
          icons=['camera', 'paper', 'frame']))

def paper_card(title, latin, tag, rows, dark):
    bg = f"background:{IV};color:{BG}" if dark else f"border:2px solid rgba(59,23,42,.35);color:{INK}"
    rule = 'rgba(243,231,213,.28)' if dark else 'rgba(59,23,42,.22)'
    mut = 'rgba(243,231,213,.66)' if dark else 'rgba(42,15,30,.6)'
    li = ''.join(f"<div style='border-top:1px solid {rule};font-size:29px;line-height:1.3;flex:1;display:flex;align-items:center'>{r}</div>" for r in rows)
    return (f"<div style='flex:1;border-radius:30px;padding:44px 30px 12px;display:flex;flex-direction:column;{bg}'>"
            f"<div style='font-family:TSD;font-size:60px;line-height:1.1;white-space:nowrap'>{title}</div>"
            f"<div style='font-size:24px;color:{mut};margin:20px 0 22px'><span class=iso>{latin}</span> · {tag}</div>{li}</div>")

# Paper post (4 Dec 2026): facts only from Canson's sheets sent by the print shop (Photo Lustre Premium RC 310 / Edition Etching Rag 310)
S['08_paper'] = frame(
    head(['ورق كانسون', 'الفرنسي الفاخر']) +
    f"<div class='a rtl m' style='right:{L}px;top:480px;font-size:34px'>نوفّر منه نوعين، وزن كل واحد <span class=iso>310</span> جرام.</div>" +
    f"<div class=a style='left:{L}px;right:{L}px;top:568px;height:592px;display:flex;gap:30px;direction:rtl'>" +
    paper_card('ورق نص لمعة', 'Photo Lustre', 'الأساسي', ['سطحه ناعم جدًا.', 'فيه لمعة خفيفة.', 'ممتاز للملوّن والأبيض والأسود.', 'خالي من الأحماض.', 'مصمم يعيش سنين طويلة.'], False) +
    paper_card('ورق مطفي', 'Edition Etching Rag', 'خيار ثاني', ['قطن خالص بملمس فني.', 'ممتاز للملوّن والأبيض والأسود.', 'الأسود يطلع غامق، مو باهت.', 'لونه ثابت مع السنين.', 'بمستوى المتاحف.'], True) +
    "</div>")

# carousel order + slide number top-right (Majed, 4 Dec 2026). Number only, no total: «1 / 7» could read as an edition.
ORDER = ['01_why-trust-us', '02_how-to-be-sure', '03_print-vs-poster', '07_quality', '04_how-to-order', '05_faq', '06_our-promise']
for i, k in enumerate(ORDER, 1):
    S[k] = S[k].replace('</body>', f"<div class='a m' style='right:{L}px;top:70px;font-size:30px;direction:ltr;letter-spacing:.04em'>{i:02d}</div></body>")

async def main():
    OUT.mkdir(exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2)
        for name, html in S.items():
            f = R / f'_trust_{name}.html'; f.write_text(html, encoding='utf-8')
            await pg.goto(f.as_uri()); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(400)
            big = OUT / f'{name}_4x5_2160x2700.png'; await pg.screenshot(path=str(big))
            Image.open(big).resize((W, H), Image.LANCZOS).save(OUT / f'{name}_4x5_1080x1350.png', optimize=True)
        await b.close()
asyncio.run(main())

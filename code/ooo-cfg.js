/* ==========================================================================
   out of one: frame & mat configurator for artwork product pages (v4, 29 Nov 2026)
   - Runs only on product pages whose name contains "work no. NNN" (every future artwork too).
   - Draws the chosen frame and a 5 cm mat around the photo at true proportions
     (print size + mat + frame face, all in cm, one scale), the photo centre-cropped to the print size.
   - Shows the price of the chosen setup and adds the artwork (quantity 1) plus the chosen add-on
     products to the cart. The artwork itself has no Salla options, so it can only ever sell once.
   - Installed inline in the theme JS (no external script). Mockups: github.com/majedr9r-prog/outofone-images via jsDelivr, raw.githubusercontent as fallback. Add-on ids: see store/product-001-live-state.md.
   ========================================================================== */
(function () {
  'use strict';
  var CFG = {
    match: /work\s*no\.?\s*\d{3}/i,
    matCm: 5,
    sizes: [                                   // the photo's size (portrait); swapped for landscape photos
      { id: '40x60', a: 40, b: 60 },
      { id: '50x75', a: 50, b: 75 },
      { id: '70x105', a: 70, b: 105 }
    ],
    // F1–F6 and the Hampton mat codes as in the approved mockup set (DSCF0282-Mockups-126);
    // face widths from its notes, colours sampled from its renders (digital approximations).
    frames: [
      { id: 'F1', label: 'أسود رفيع',  group: 'thin', color: '#252422', faceCm: 2, tip: 'خشب إيطالي من Albor، مصنوع في توسكانا. عرض البرواز 2 سم.' },
      { id: 'F2', label: 'أبيض رفيع',  group: 'thin', color: '#EFE6D9', faceCm: 2, tip: 'خشب إيطالي من Albor، مصنوع في توسكانا. عرض البرواز 2 سم.' },
      { id: 'F6', label: 'خشبي غامق رفيع', group: 'thin', color: '#571E21', faceCm: 2, tip: 'خشب إيطالي من Albor، مصنوع في توسكانا. عرض البرواز 2 سم.' },
      { id: 'F3', label: 'بلوط طبيعي',      group: 'oak',  color: '#D0A97F', faceCm: 2, grain: true, tip: 'خشب بلوط طبيعي من Albor، مصنوع في توسكانا. عرض البرواز 2 سم.' },
      { id: 'F4', label: 'أسود عريض',  group: 'wide', color: '#262623', faceCm: 4.3, tip: 'خشب إيطالي من Albor، مصنوع في توسكانا. عرض البرواز 4.3 سم.' },
      { id: 'F5', label: 'أبيض عريض',  group: 'wide', color: '#EEE3D3', faceCm: 4.3, tip: 'خشب إيطالي من Albor، مصنوع في توسكانا. عرض البرواز 4.3 سم.' }
    ],
    mats: [
      { id: 'N',      label: 'بدون' },
      { id: 'HW6401', label: 'رملي فاتح',   color: '#D0C9AD' },
      { id: 'HW6501', label: 'عنابي',       color: '#622628' },
      { id: 'HW6302', label: 'أخضر كريكت', color: '#4D5651' },
      { id: 'HW6102', label: 'رمادي داكن',  color: '#79727A' },
      { id: 'HW6100', label: 'أسود',        color: '#302126' },
      { id: 'WHITE',  label: 'أبيض',        color: '#F2F2F2' }
    ],
    papers: [
      { id: 'luster', label: 'Luster', tip: 'ورق نص لمعة، 310 جرام.' },
      { id: 'edition', label: 'Edition', tip: 'ورق مطفي، 310 جرام.' }
    ],
    glass: [
      { id: 'std', label: 'القزاز الأساسي' },
      { id: 'matte', label: 'القزاز المطفي', tip: 'ما يعكس الإضاءة.' }
    ],
    notes: {
      size: 'هذا مقاس الصورة المطبوعة، بدون زيادة المات والبرواز.',
      mat: 'المات هو المساحة المحيطة بالصورة داخل البرواز. يبرز الصورة ويزيد جماليتها.',
      paper: 'ورق فرنسي فاخر مخصص لطباعة الأعمال الفنية من Canson.',
    },
    // photographic mockups (STUDIO / DETAIL / ROOM per frame + mat). Empty = only the drawn «بالمقاس» view.
    // Files: <mockBase>w<NNN>/<NNN>_<frame>_<mat>_<MatName>_<VIEW>.jpg
    mockBase: window.OOO_MOCK_BASE || 'https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@b31901f7a58c3f4644fd3013492abd86ce690c82/',
    matNames: { N: 'No-Mat', HW6401: 'Light-Sand', HW6501: 'Wine', HW6302: 'Cricket-Green', HW6102: 'Deep-Grey', HW6100: 'Jet-Black', WHITE: 'White' },
    prices: {                                  // added to the artwork's base price (1,050 = 40×60 Luster + thin frame + shipping cost 550 + 500), SAR
      frame: { '40x60': { thin: 0, oak: 100, wide: 186 }, '50x75': { thin: 126, oak: 246, wide: 347 }, '70x105': { thin: 456, oak: 616, wide: 747 } },
      mat: 80,
      paper: { '40x60': 75, '50x75': 116, '70x105': 227 },
      glass: 150
    },
    // Filled after the add-on products are created: { product: id, option: optionId, values: { key: valueId } }
    ADDONS: {   // hidden add-on products in Salla (created 29 Nov 2026)
      frame: { product: 1865887862, option: 1986806784, values: {   // 40×60 thin (F1/F2/F6) is in the base price: no line
        '40x60:F3': 1186930010, '40x60:F4': 277101659, '40x60:F5': 1650547364,
        '50x75:F1': 1011775909, '50x75:F2': 236230822, '50x75:F6': 1542563751, '50x75:F3': 903792288, '50x75:F4': 129754529, '50x75:F5': 1367344290,
        '70x105:F1': 594355107, '70x105:F2': 2102018732, '70x105:F6': 1326932397, '70x105:F3': 419266734, '70x105:F4': 1792716719, '70x105:F5': 1151848104 } },
      mat: { product: 587206932, option: 283417305, values: { HW6401: 2121365787, HW6501: 1946273382, HW6302: 332072032, HW6102: 1838162785, HW6100: 1528856684, WHITE: 890089325 } },
      paper: { product: 136241476, option: 1487872864, values: { '40x60': 1294680577, '50x75': 519069954, '70x105': 1759412227 } },
      glass: { product: 1441101747 }
    }
  };

  function q(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sar(n) { return n.toLocaleString('en-US') + ' ر.س'; }
  function ltr(t) { return '\u2067' + t + '\u2069'; }   // sizes read right-to-left like the Arabic around them: 40×50 shows as «50×40», width (40) on the right, read first (owner, 30 Nov 2026)

  function productName() { var h = q('h1'); return h ? h.textContent.trim() : document.title; }
  function productId() {
    try { var p = window.salla && salla.config && salla.config.get('page'); if (p && p.id) return p.id; } catch (e) {}
    var b = q('salla-add-product-button[product-id]'); if (b) return b.getAttribute('product-id');
    var i = q('form input[name="id"]'); return i ? i.value : null;
  }
  // the theme's price under the title (Raed theme): it shows the live total, so read the base price once and keep it
  function topPriceEl() {
    return [].filter.call(document.querySelectorAll('p.font-bold.text-xl'), function (p) {
      return !p.closest('.hidden') && !p.closest('.ooo-cfg') && p.querySelector('.sicon-sar');
    })[0];
  }
  var BASE = null;
  function basePrice() { if (BASE == null) BASE = readBase(); return BASE; }
  function readBase() {
    var m = q('meta[property="product:price:amount"]'); if (m) return parseFloat(m.content);
    var p = q('.total-price, .price, [data-price]'); if (!p) return null;
    var n = parseFloat(p.textContent.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[^\d.]/g, ''));
    return isNaN(n) ? null : n;
  }
  function photoUrl() {
    var m = q('meta[property="og:image"]'); if (m && m.content) return m.content;
    var im = q('.product-single img, .swiper-slide img, main img'); return im ? (im.currentSrc || im.src) : null;
  }

  var S = { size: '40x60', frame: null, mat: 'N', paper: null, glass: 'std', view: 'STUDIO' };   // frame and paper must be chosen (Majed, 29 Nov 2026)
  function fid() { return S.frame || 'F1'; }   // what the pictures show before a frame is picked

  function frameOf(id) { for (var i = 0; i < CFG.frames.length; i++) if (CFG.frames[i].id === id) return CFG.frames[i]; }
  function extra() {
    var f = frameOf(fid()), p = CFG.prices, n = p.frame[S.size][f.group];
    if (S.mat !== 'N') n += p.mat;
    if (S.paper === 'edition') n += p.paper[S.size];
    if (S.glass === 'matte') n += p.glass;
    return n;
  }

  /* ---------- drawing: one scale for everything, so proportions are real ---------- */
  function draw(box, img) {
    var sz = CFG.sizes.filter(function (s) { return s.id === S.size; })[0];
    var land = img.w > img.h;
    var pw = land ? sz.b : sz.a, ph = land ? sz.a : sz.b;           // print size, cm
    var f = frameOf(fid()), mat = S.mat === 'N' ? 0 : CFG.matCm, face = f.faceCm;
    var W = pw + 2 * (mat + face), H = ph + 2 * (mat + face);         // outside of the frame, cm
    var k = 10;                                                       // svg units per cm
    var matC = S.mat === 'N' ? null : CFG.mats.filter(function (m) { return m.id === S.mat; })[0].color;
    var x0 = face * k, y0 = face * k, iw = (W - 2 * face) * k, ih = (H - 2 * face) * k;
    var s = '<svg viewBox="0 0 ' + W * k + ' ' + H * k + '" role="img" aria-label="معاينة: ' + esc(f.label) + '، ' +
      (mat ? 'مع مات' : 'بدون مات') + '، ' + pw + '×' + ph + ' سم"><defs>' +
      '<clipPath id="ooo-pc"><rect x="' + (x0 + mat * k) + '" y="' + (y0 + mat * k) + '" width="' + pw * k + '" height="' + ph * k + '"/></clipPath>' +
      '<linearGradient id="ooo-oak" x1="0" y1="0" x2="1" y2="0.15">' +
      '<stop offset="0" stop-color="#D6B086"/><stop offset=".3" stop-color="#C49C70"/><stop offset=".55" stop-color="#D8B48C"/>' +
      '<stop offset=".8" stop-color="#C29A6E"/><stop offset="1" stop-color="#D2AA7E"/></linearGradient></defs>';
    var fill = f.grain ? 'url(#ooo-oak)' : f.color;
    s += '<rect width="' + W * k + '" height="' + H * k + '" fill="' + fill + '"/>';
    // a hairline at the frame's inner and outer edges so white frames still read on an ivory wall
    s += '<rect x=".5" y=".5" width="' + (W * k - 1) + '" height="' + (H * k - 1) + '" fill="none" stroke="rgba(0,0,0,.18)"/>';
    s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + iw + '" height="' + ih + '" fill="' + (matC || '#000') + '"/>';
    s += '<image href="' + esc(img.src) + '" x="' + (x0 + mat * k) + '" y="' + (y0 + mat * k) + '" width="' + pw * k + '" height="' + ph * k +
      '" preserveAspectRatio="xMidYMid slice" clip-path="url(#ooo-pc)"/>';
    if (mat) s += '<rect x="' + (x0 + mat * k) + '" y="' + (y0 + mat * k) + '" width="' + pw * k + '" height="' + ph * k + '" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/>';
    s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + iw + '" height="' + ih + '" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>';
    s += '</svg>';
    document.querySelector('.ooo-cfg__art').innerHTML = s;
    // photographic views + price hints on the chips
    var no = (productName().match(/work\s*no\.?\s*(\d{3})/i) || [])[1];
    var useMock = CFG.mockBase && no && S.view !== 'SIZE';
    var im = document.querySelector('.ooo-cfg__img'), wall = document.querySelector('.ooo-cfg__wall');
    if (useMock) {
      im.onerror = function () {   // second host if jsDelivr can't be reached
        if (im.src.indexOf('cdn.jsdelivr.net/gh/') > -1) im.src = im.src.replace(/cdn\.jsdelivr\.net\/gh\/([^\/]+)\/([^@]+)@([^\/]+)\//, 'raw.githubusercontent.com/$1/$2/$3/');
      };
      im.src = CFG.mockBase + 'w' + no + '/' + no + '_' + fid() + '_' + S.mat + '_' + CFG.matNames[S.mat] + '_' + S.view + (S.view === 'ROOM' ? '_' + S.size : '') + '.webp';   // the room view is drawn per size (Majed, 1 Dec 2026)
      im.alt = f.label + '، ' + (mat ? 'مات ' + matLabel(S.mat) : 'بدون مات') + ' · ' + viewLabel(S.view);
    }
    im.hidden = !useMock; wall.hidden = !!useMock;
    [].forEach.call(box.querySelectorAll('.ooo-cfg__ftip'), function (ft) {   // phones: the chosen option's details
      var g = ft.getAttribute('data-g'), list = g === 'paper' ? CFG.papers : g === 'glass' ? CFG.glass : CFG.frames;
      var sel = list.filter(function (x) { return x.id === S[g]; })[0], tv = sel && sel.tip ? sel.tip : '';
      if (ft.textContent !== tv) ft.textContent = tv;
    });
    var p = CFG.prices, sz = S.size;
    [].forEach.call(box.querySelectorAll('.ooo-d'), function (d) {
      var g = d.getAttribute('data-g'), id = d.getAttribute('data-id'), n = 0;
      if (g === 'frame') n = p.frame[sz][frameOf(id).group];
      if (g === 'mat' && id !== 'N') n = p.mat;
      if (g === 'paper' && id === 'edition') n = p.paper[sz];
      if (g === 'glass' && id === 'matte') n = p.glass;
      d.textContent = n ? '+' + n.toLocaleString('en-US') : '';
    });
    var base = basePrice(), ex = extra();
    var tp = topPriceEl(), tn = tp && tp.firstChild;
    if (base != null && tn && tn.nodeType === 3) { var tv = (base + ex).toLocaleString('en-US') + ' '; if (tn.nodeValue !== tv) tn.nodeValue = tv; }
    box.querySelector('.ooo-cfg__price').textContent = base != null ? sar(base + ex) : (ex ? '+' + sar(ex) : '');
    var ready = S.frame && S.paper, btn = box.querySelector('.ooo-cfg__btn');
    btn.disabled = !ready; btn.textContent = ready ? 'أضف للسلة' : (!S.frame ? 'اختر البرواز' : 'اختر الورق');
  }

  function matLabel(id) { return CFG.mats.filter(function (m) { return m.id === id; })[0].label; }
  var VIEWS = [{ id: 'STUDIO', label: 'اللوحة' }, { id: 'DETAIL', label: 'التفاصيل' }, { id: 'ROOM', label: 'في الغرفة' }, { id: 'SIZE', label: 'معاينة' }];
  // no «بالمقاس» button: previews are one size only, and sizes are never shown on the pictures (Majed, 29 Nov 2026)
  var VIEW_BTNS = VIEWS.filter(function (v) { return v.id !== 'SIZE'; });
  function viewLabel(id) { return VIEWS.filter(function (v) { return v.id === id; })[0].label; }
  function group(name, label, items, cur, sw) {
    var h = '<fieldset class="ooo-cfg__g"><legend>' + label + '</legend>' +
      (CFG.notes[name] ? '<p class="ooo-cfg__note">' + esc(CFG.notes[name]) + '</p>' : '') + '<div class="ooo-cfg__opts">';
    items.forEach(function (it) {
      var id = 'ooo-' + name + '-' + it.id;
      h += '<input type="radio" name="ooo-' + name + '" id="' + id + '" value="' + it.id + '"' + (it.id === cur ? ' checked' : '') + '>' +
        '<label for="' + id + '"' + (it.tip ? ' data-tip="' + esc(it.tip) + '"' : '') + '>' + (sw && it.color ? '<span class="ooo-sw" style="background:' + (it.grain ? '#D0A97F' : it.color) + '"></span>' : '') +
        esc(it.label) + '<span class="ooo-d" data-g="' + name + '" data-id="' + it.id + '"></span></label>';
    });
    // frame details show on hover (desktop) or under the chips once chosen (phones) (Majed, 30 Nov 2026)
    if (items.some(function (x) { return x.tip; })) h += '</div><p class="ooo-cfg__note ooo-cfg__ftip" data-g="' + name + '"></p>';
    else h += '</div>';
    return h + '</fieldset>';
  }

  function build() {
    if (!document.body.classList.contains('product-single') && !q('salla-add-product-button')) return;
    if (!CFG.match.test(productName())) return;
    var src = photoUrl(); if (!src) return;
    var pre = new Image(), done = false;   // no crossOrigin: we only need the size, never the pixels
    function go(w, h) { if (done) return; done = true; var img = { src: src, w: w, h: h }; mount(img); guard(img); }
    pre.onload = function () { go(pre.naturalWidth || 2, pre.naturalHeight || 3); };
    pre.onerror = function () { go(2, 3); };
    setTimeout(function () { go(pre.naturalWidth || 2, pre.naturalHeight || 3); }, 4000);   // never leave the page without options
    pre.src = src;
  }

  function mount(img) {
    if (!document.getElementById('ooo-cfg-tip-css')) {
      var tcs = document.createElement('style'); tcs.id = 'ooo-cfg-tip-css';
      tcs.textContent = '.ooo-cfg__ftip:empty{display:none}' +
        '@media (hover:hover){.ooo-cfg__ftip{display:none}.ooo-cfg label[data-tip]{position:relative}' +
        '.ooo-cfg label[data-tip]:hover::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 10px);right:0;width:max-content;max-width:260px;' +
        'white-space:normal;text-align:right;background:#2A0F1E;color:#F3E7D5;font-size:12.5px;line-height:1.6;padding:8px 12px;border-radius:10px;z-index:20;pointer-events:none;box-shadow:0 6px 18px rgba(42,15,30,.18)}}';
      document.head.appendChild(tcs);
    }
    var land = img.w > img.h;
    var sizes = CFG.sizes.map(function (s) { return { id: s.id, label: ltr(land ? s.b + '×' + s.a : s.a + '×' + s.b) + ' سم' }; });
    var box = document.createElement('section');
    box.className = 'ooo-cfg'; box.setAttribute('aria-label', 'صمّم طبعتك');
    box.innerHTML =
      '<div class="ooo-cfg__media"><div class="ooo-cfg__stage"><img class="ooo-cfg__img" alt="" hidden>' +
      '<div class="ooo-cfg__wall"><div class="ooo-cfg__art"></div></div></div>' +
      (CFG.mockBase ? '<div class="ooo-cfg__views" role="group" aria-label="طريقة العرض">' + VIEW_BTNS.map(function (v) {
        return '<button type="button" data-view="' + v.id + '" aria-pressed="' + (v.id === S.view) + '">' + v.label + '</button>';
      }).join('') + '</div><p class="ooo-cfg__hint">«اللوحة» و«التفاصيل» توضّح شكل البرواز والمات، و«في الغرفة» توضّح حجم اللوحة على الجدار بالمقاس اللي تختاره. ألوان البرواز والمات تقريبية وتختلف حسب الشاشة، أما الصورة فهي نفسها اللي بتنطبع.</p>' : '') +
      '</div>' +
      '<div class="ooo-cfg__form">' +
      group('size', 'المقاس', sizes, S.size) +
      group('frame', 'البرواز · خشب إيطالي من Albor', CFG.frames, S.frame, true) +
      group('mat', 'المات (' + CFG.matCm + ' سم)', CFG.mats, S.mat, true) +
      group('paper', 'الورق', CFG.papers, S.paper) +
      group('glass', 'القزاز', CFG.glass, S.glass) +
      '</div>' +
      '<div class="ooo-cfg__buy"><span class="ooo-cfg__price" aria-live="polite"></span>' +
      '<button type="button" class="ooo-cfg__btn">أضف للسلة</button></div>' +
      '<p class="ooo-cfg__msg" role="status" aria-live="polite"></p>';
    // place: options above the theme's description; pictures in the theme's gallery column (Raed theme)
    var desc = q('.product__description'), form = q('form.product-form');
    var anchor = desc || form || (q('salla-add-product-button') && q('salla-add-product-button').closest('form')) || q('h1');
    anchor.parentNode.insertBefore(box, anchor);
    var gallery = q('.product-gallery');
    // phones: the pictures stay in the box above the options and stick to the top while the options scroll (Majed, 1 Dec 2026)
    var phone = window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
    if (gallery && !phone) { gallery.insertBefore(box.querySelector('.ooo-cfg__media'), gallery.firstChild); document.body.classList.add('ooo-cfg-gallery'); }
    else if (gallery) document.body.classList.add('ooo-cfg-gallery', 'ooo-cfg-phone');
    document.body.classList.add('ooo-cfg-on');
    box.addEventListener('change', function (e) {
      var n = e.target.name; if (!n || n.indexOf('ooo-') !== 0) return;
      S[n.slice(4)] = e.target.value; draw(box, img);
    });
    box.querySelector('.ooo-cfg__btn').addEventListener('click', function () { addToCart(box); });
    var media = document.querySelector('.ooo-cfg__media');
    media.addEventListener('click', function (e) {
      var b = e.target.closest('[data-view]'); if (!b) return;
      S.view = b.getAttribute('data-view');
      [].forEach.call(media.querySelectorAll('[data-view]'), function (x) { x.setAttribute('aria-pressed', x === b); });
      draw(box, img);
    });
    if (!CFG.mockBase) S.view = 'SIZE';
    // what the base price is, under the theme's price (Majed, 30 Nov 2026)
    var tp = topPriceEl(), b = basePrice();
    if (tp && b != null && !document.querySelector('.ooo-cfg__base')) {
      var row = tp.closest('.mb-2\\.5') || tp.parentNode;
      var note = document.createElement('p');
      note.className = 'ooo-cfg__base';
      note.setAttribute('style', 'margin:0 0 16px;font-size:13px;line-height:1.7;color:rgba(42,15,30,.65);white-space:normal');
      var s0 = CFG.sizes[0], s0t = land ? s0.b + '×' + s0.a : s0.a + '×' + s0.b;   // dir=rtl span: width on the right, read first
      note.innerHTML = 'السعر الأولي يشمل: الصورة بالورق العادي (نص لمعة) مقاس <span dir="rtl" style="unicode-bidi:isolate;white-space:nowrap">' + s0t +
        '</span> سم، مع برواز رفيع والقزاز الأساسي. أي اختيار ثاني يضاف فرقه على السعر.';
      row.parentNode.insertBefore(note, row.nextSibling);
    }
    draw(box, img);
  }

  /* ---------- cart: the artwork (qty 1) + one line per chosen add-on ---------- */
  function addonLines() {
    var A = CFG.ADDONS, f = frameOf(fid()), out = [];
    function line(a, key) {
      if (!a) return null;
      if (!a.option) return { id: a.product, quantity: 1 };
      var o = {}; o[a.option] = a.values[key]; return { id: a.product, quantity: 1, options: o };
    }
    if (A.frame && A.frame.values[S.size + ':' + f.id]) out.push(line(A.frame, S.size + ':' + f.id));
    if (S.mat !== 'N') out.push(line(A.mat, S.mat));
    if (S.paper === 'edition') out.push(line(A.paper, S.size));
    if (S.glass === 'matte') out.push(line(A.glass));
    return out;
  }
  function addToCart(box) {
    var msg = box.querySelector('.ooo-cfg__msg'), btn = box.querySelector('.ooo-cfg__btn');
    var lines = addonLines();
    if (lines.some(function (l) { return l === null; }) || !window.salla) { msg.textContent = 'الإضافات ما انربطت بعد بالمتجر.'; return; }
    btn.disabled = true; msg.textContent = '';
    var chain = salla.cart.addItem({ id: productId(), quantity: 1 });
    lines.forEach(function (l) { chain = chain.then(function () { return salla.cart.addItem(l); }); });
    chain.then(function () { window.location.href = (salla.url && salla.url.get) ? salla.url.get('cart') : '/cart'; })
      .catch(function () { btn.disabled = false; msg.textContent = 'صار خطأ، جرّب مرة ثانية أو كلمنا.'; });
  }

  /* The theme can re-render the product block after we mount (seen on the live store when the
     code runs early), which wipes our box. Watch for that and put it back, keeping the choices. */
  function guard(img) {
    var tries = 0, t = null;
    function check() {
      t = null;
      var box = document.querySelector('section.ooo-cfg'), media = document.querySelector('.ooo-cfg__media');
      if (box && box.isConnected && media && media.isConnected) return;
      if (++tries > 30) { obs.disconnect(); return; }
      if (box) box.remove(); if (media) media.remove();
      try { mount(img); } catch (e) { if (window.console) console.warn('ooo-cfg remount', e); }
    }
    var obs = new MutationObserver(function () { if (!t) t = setTimeout(check, 60); });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { obs.disconnect(); }, 30000);
  }

  function safeBuild() { try { build(); } catch (e) { if (window.console) console.warn('ooo-cfg', e); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safeBuild); else safeBuild();
  window.oooCfg = CFG;   // for checks in the browser console
})();

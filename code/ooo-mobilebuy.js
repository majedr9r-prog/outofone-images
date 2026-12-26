/* ooo-mobilebuy (26 Dec 2026): work pages on phones only.
   - promise line under the price; the long «السعر الأولي يشمل» note moves down to the options
   - mat, paper and glass fold into one «خيارات إضافية» row that shows what is chosen
   - size chips show their price difference (thin frame), and frame chips show only the frame's own difference
     at that size, so base + the shown numbers = the total
   - a bar at the bottom keeps the total and «أضف للسلة» in reach while the page's own button is off screen;
     it takes the place of the theme's bottom menu, so it also carries a link to the gallery
   Nothing in the configurator changes: the bar presses its button. Remove this block to undo. */
(function () {
  if (!window.matchMedia || !matchMedia('(max-width: 767px)').matches) return;
  function q(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, txt) { var e = document.createElement(tag); e.className = cls; if (txt) e.textContent = txt; return e; }
  function css() {
    if (q('#ooo-mb-css')) return;
    var s = document.createElement('style'); s.id = 'ooo-mb-css';
    s.textContent = '@media(max-width:767px){' +
      '.ooo-mb-promise{margin:0 0 4px!important;font-size:15px;line-height:1.7;color:#2A0F1E}' +
      '.ooo-cfg>.ooo-cfg__media .ooo-cfg__img,.ooo-cfg>.ooo-cfg__media .ooo-cfg__wall svg{max-height:34vh!important}' +
      '.ooo-mb-more{width:100%;min-height:52px;display:flex;align-items:center;justify-content:space-between;gap:12px;margin:2px 0 14px;padding:8px 2px;border:0;border-block:1px solid rgba(42,15,30,.18);background:none;color:#2A0F1E;font:inherit;text-align:right;cursor:pointer}' +
      '.ooo-mb-more b{display:block;font-weight:500;font-size:14px}.ooo-mb-more small{display:block;font-size:12.5px;line-height:1.6;color:rgba(42,15,30,.68)}' +
      '.ooo-mb-more i{flex:none;width:10px;height:10px;margin:0 6px;border:solid #3B172A;border-width:0 1.5px 1.5px 0;transform:translateY(-3px) rotate(45deg);transition:transform .2s}' +
      '.ooo-mb-more[aria-expanded=true] i{transform:translateY(3px) rotate(225deg)}' +
      '.ooo-mb-bar{position:fixed;inset-inline:0;bottom:0;z-index:230;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));background:#F3E7D5;border-top:1px solid rgba(42,15,30,.16);color:#2A0F1E;direction:rtl;transform:translateY(110%);visibility:hidden;transition:transform .25s,visibility 0s .25s}' +
      '.ooo-mb-on .ooo-mb-bar{transform:none;visibility:visible;transition:transform .25s}' +
      '.ooo-mb-on .mobile-bottom-bar,.ooo-mb-on .mobile-bottom-bar-scrim{visibility:hidden}' +
      '.ooo-mb-on a.wa-s-n{bottom:88px!important}.ooo-cfg__opts label[for^=ooo-size-]{padding:0 11px;gap:5px;font-size:13.5px}' +
      '.ooo-mb-bar span{flex:1}.ooo-mb-bar a{flex:none;width:44px;height:48px;display:grid;place-items:center;margin-inline-end:-10px;color:#2A0F1E}' +
      '.ooo-mb-bar b{display:block;font-size:18px;line-height:1.35;font-weight:600}.ooo-mb-bar small{display:block;font-size:12.5px;line-height:1.5;color:rgba(42,15,30,.68)}' +
      '.ooo-mb-bar button{flex:none;min-height:48px;padding:0 28px;border:0;border-radius:999px;background:#3B172A;color:#F3E7D5;font:inherit;font-size:16px;cursor:pointer}' +
      '.ooo-mb-bar button:disabled{opacity:.5}' +
      '.ooo-mb-more:focus-visible,.ooo-mb-bar button:focus-visible{outline:3px solid #3B172A;outline-offset:2px}' +
      '@media(prefers-reduced-motion:reduce){.ooo-mb-bar,.ooo-mb-more i{transition:none!important}}}';
    document.head.appendChild(s);
  }
  var open = false, GALLERY = '/%D9%84%D9%88%D8%AD%D8%A7%D8%AA-%D9%81%D9%88%D8%AA%D9%88%D8%BA%D8%B1%D8%A7%D9%81%D9%8A%D8%A9/c33270643';
  function set(box) {
    css();
    var note = q('.ooo-cfg__base'), form = q('.ooo-cfg__form', box), names = ['mat', 'paper', 'glass'];
    var groups = names.map(function (n) { var i = q('input[name="ooo-' + n + '"]', box); return i && i.closest('fieldset'); });
    if (!note || !form || groups.some(function (g) { return !g; })) return false;
    box.setAttribute('data-mb', '1');
    if (!q('.ooo-mb-promise')) note.parentNode.insertBefore(el('p', 'ooo-mb-promise', 'تنطبع مرة وحدة بس. والتوصيل مجاني داخل الرياض.'), note);
    form.insertBefore(note, form.firstChild);
    var more = el('button', 'ooo-mb-more'); more.type = 'button';
    more.innerHTML = '<span><b>خيارات إضافية</b><small></small></span><i aria-hidden="true"></i>';
    form.insertBefore(more, groups[0]);
    function fold() { more.setAttribute('aria-expanded', open); groups.forEach(function (g) { g.hidden = !open; }); }
    more.addEventListener('click', function () { open = !open; fold(); }); fold();
    var bar = q('.ooo-mb-bar'); if (bar) bar.remove();
    bar = el('div', 'ooo-mb-bar'); bar.innerHTML = '<span><b></b><small></small></span><a href="' + GALLERY + '" aria-label="معرض الأعمال"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></a><button type="button"></button>';
    document.body.appendChild(bar);
    var own = q('.ooo-cfg__btn', box), price = q('.ooo-cfg__price', box), go = q('button', bar);
    go.addEventListener('click', function () { own.click(); });
    function pick(n) {
      var r = q('input[name="ooo-' + n + '"]:checked', box), l = r && q('label[for="' + r.id + '"]', box); if (!l) return '';
      return [].filter.call(l.childNodes, function (c) { return c.nodeType === 3; }).map(function (c) { return c.nodeValue; }).join('').trim();
    }
    function put(e, t) { if (e.textContent !== t) e.textContent = t; }
    function sync() {
      var C = window.oooCfg, r = q('input[name="ooo-mat"]:checked', box);
      put(q('b', bar), price.textContent); put(q('small', bar), pick('size') + ' · ' + pick('frame'));
      put(go, own.textContent); go.disabled = own.disabled;
      put(q('small', more), (r && r.value === 'N' ? 'بدون مات' : 'مات ' + pick('mat')) + '، ورق ' + pick('paper') + '، ' + pick('glass'));
      var f = q('input[name="ooo-frame"]:checked', box), fr = C && f && C.frames.filter(function (x) { return x.id === f.value; })[0];
      if (!fr) return;
      function hint(id, n) { var d = q('label[for="' + id + '"] .ooo-d', box); if (d) put(d, n ? '+' + n : ''); }
      C.sizes.forEach(function (z) { hint('ooo-size-' + z.id, C.prices.frame[z.id].thin); });
      var z = q('input[name="ooo-size"]:checked', box), P = z && C.prices.frame[z.value];
      if (P) C.frames.forEach(function (x) { hint('ooo-frame-' + x.id, P[x.group] - P.thin); });
    }
    sync(); new MutationObserver(sync).observe(price, { childList: true, characterData: true, subtree: true });
    new MutationObserver(sync).observe(own, { childList: true, attributes: true, characterData: true, subtree: true });
    box.addEventListener('change', function () { setTimeout(sync, 0); });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) {
      document.body.classList.toggle('ooo-mb-on', !e[e.length - 1].isIntersecting && box.isConnected);
    }, { rootMargin: '0px 0px -150px 0px' }).observe(own);
    return true;
  }
  var t0 = Date.now(), t = setInterval(function () {
    var box = q('section.ooo-cfg'); if (box && !box.getAttribute('data-mb')) set(box);
    if (Date.now() - t0 > 31000) clearInterval(t);
  }, 200);
})();

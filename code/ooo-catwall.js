/* ooo-catwall (4 Dec 2026): category pages (/…/c<id>, e.g. «لوحات فوتوغرافية») show the same framed gallery as the home page,
   on their own page. Uses the home code's own frame() and WORKS (exposed as window.OOO_frame / OOO_WORKS / OOO_th), so a new work
   added to WORKS appears here too. A work shows only if its product card is in this category and not out of stock.
   If anything is missing, the theme's own list stays. */
(function () {
  if (!/\/c\d+\/?$/.test(location.pathname)) return;
  var st = document.createElement('style');
  st.textContent = 'html.ooo-catwait #main-content{visibility:hidden}' +
    'body.ooo-cat:has(#ooo-home) #main-content>*:not(#ooo-home){display:none!important}' +
    'body.ooo-cat #ooo-home .ooo-wall{padding-top:clamp(40px,6vw,80px)}';
  document.head.appendChild(st);
  var de = document.documentElement; de.classList.add('ooo-catwait');
  function done() { de.classList.remove('ooo-catwait'); }
  var t0 = Date.now();
  function go() {
    try {
      var W = window.OOO_WORKS, F = window.OOO_frame, TH = window.OOO_th;
      if (!W || !F || !TH) return done();
      var html = '';
      Object.keys(W).sort().forEach(function (no) {
        var m = /\/p(\d+)/.exec(W[no].url); if (!m) return;
        var c = document.getElementById('product-card-' + m[1]);
        if (!c || /out-of-stock/.test(c.className) || /نفد/.test(c.textContent)) return;
        html += F(no);
      });
      if (!html || document.getElementById('ooo-home')) return done();
      var main = document.getElementById('main-content'); if (!main) return done();
      var box = document.createElement('div'); box.id = 'ooo-home'; box.className = 'ooo';
      box.innerHTML = '<section class="ooo-wall"><div class="ooo-wrap"><div class="ooo-head"><h2>' + TH('معرض الأعمال') + '</h2>' +
        '<p>كل برواز هنا مكان لعمل واحد، ينطبع مرة وحدة بس. وإذا اقتُني، ينتقل لصفحة «اقتُني».</p></div>' +
        '<div class="ooo-frames ooo-in">' + html + '</div></div></section>';
      [].forEach.call(box.querySelectorAll('figure.ooo-live'), function (f) { f.classList.add('ooo-checked'); });
      main.insertBefore(box, main.firstChild);
      document.body.classList.add('ooo-cat');
      var keep = setInterval(function () { if (!document.getElementById('ooo-home')) main.insertBefore(box, main.firstChild); }, 300);
      setTimeout(function () { clearInterval(keep); }, 15000);
    } catch (e) {}
    done();
  }
  var iv = setInterval(function () {
    if (document.querySelector('#main-content [id^="product-card-"]') || Date.now() - t0 > 6000) { clearInterval(iv); go(); }
  }, 100);
})();

/* Also in the main ooo.js (4 Dec): before function mount(): window.OOO_th = th; window.OOO_frame = frame; window.OOO_WORKS = WORKS;
   and in mount(): `if (old && !document.body.classList.contains('ooo-cat')) old.parentNode.removeChild(old);` so the home code
   does not remove the category gallery (#ooo-home) on non-home pages. */

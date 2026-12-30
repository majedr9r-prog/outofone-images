/* ooo-cartcount (17 Dec 2026): the cart icon counts artworks only.
   Frame, mat, paper and glass are add-on products («إضافة · …») that Salla counts as cart lines,
   so one artwork with a frame and a mat showed 3. Only the number on the icon changes: the order,
   prices and the cart page stay as they are. */
(function () {
  var ADD = { 1865887862: 1, 587206932: 1, 136241476: 1, 1441101747: 1 };   // frame, mat, paper, glass
  var PREFIX = /^\s*إضافة\s*·/;
  var want = null, busy = false, again = false, t = null;
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); }
  function paint() {
    if (want === null) return;
    var s = ar(want);
    [].forEach.call(document.querySelectorAll('.s-cart-summary-count'), function (el) { if (el.textContent !== s) el.textContent = s; });
  }
  function load() {
    if (!window.salla || !salla.cart || !salla.cart.details) return;
    if (busy) { again = true; return; }
    busy = true;
    salla.cart.details().then(function (r) {
      var items = (r && r.data && r.data.cart && r.data.cart.items) || [], n = 0;
      items.forEach(function (i) { if (!ADD[i.product_id] && !PREFIX.test(i.product_name || '')) n += (+i.quantity || 1); });
      want = n; paint();
    }).catch(function () { want = null; }).then(function () {
      busy = false; if (again) { again = false; soon(); }
    });
  }
  function soon() { if (t) clearTimeout(t); t = setTimeout(load, 300); }
  function hook() {
    var c = window.salla && salla.event && salla.event.cart;
    if (c) ['onUpdated', 'onItemAdded', 'onItemDeleted', 'onItemUpdated'].forEach(function (k) { if (typeof c[k] === 'function') c[k](soon); });
    soon();
  }
  if (window.salla && typeof salla.onReady === 'function') salla.onReady(hook);
  else if (document.readyState === 'complete') hook();
  else window.addEventListener('load', hook);
  new MutationObserver(function () { if (want !== null) paint(); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();

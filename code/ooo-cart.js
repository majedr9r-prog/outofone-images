/* ooo-cart (29 Nov 2026): tidy the cart for out of one.
   Add-on lines (products named «إضافة · …») show as a short sub-line under the artwork:
   no quantity box, no editable option, no photo, no delete. If the artwork leaves the cart,
   its add-ons are removed too. Runs on /cart only. */
(function () {
  if (!/\/cart\/?$/.test(location.pathname)) return;
  var css =
    '.ooo-addon{border:0!important;margin:-14px 0 0!important;padding:0 0 10px!important}' +
    '.ooo-addon>div{display:flex!important;align-items:center;justify-content:space-between;gap:12px}' +
    '.ooo-addon a.relative,.ooo-addon .s-quantity-input,.ooo-addon .options-plain{display:none!important}' +
    '.ooo-addon .cart-item__delete{visibility:hidden!important;pointer-events:none}' +
    '.ooo-addon .space-y-1>div:not(.text-gray-900){display:none!important}' +
    '.ooo-addon .text-gray-900{font-size:14px!important;line-height:1.6!important;color:#2A0F1E!important}' +
    '.ooo-addon .text-gray-900 a{pointer-events:none;font-weight:500}' +
    '.ooo-addon .ooo-addon__val{display:block;font-size:13px;color:rgba(42,15,30,.65);font-weight:400}' +
    '.ooo-addon .cart-item__controls{margin:0!important;flex:none}' +
    '.ooo-addon .cart-item__controls p{font-size:14px!important;font-weight:500!important}' +
    '.ooo-addon .flex.flex-1{padding-inline-start:96px}' +
    '@media(max-width:767px){.ooo-addon .flex.flex-1{padding-inline-start:12px}.ooo-addon .cart-item__controls{display:block}.ooo-addon .cart-item__controls span.md\\:hidden{display:none}}' +
    '.ooo-art-last{border-bottom:1px solid rgba(42,15,30,.12)!important;padding-bottom:20px!important;margin-bottom:20px!important}';
  var st = document.createElement('style'); st.id = 'ooo-cart-css'; st.textContent = css; document.head.appendChild(st);

  var PREFIX = /^\s*إضافة\s*·\s*/;
  var busy = false;

  function tidy() {
    var secs = [].slice.call(document.querySelectorAll('section.cart-item'));
    if (!secs.length) return;
    var hasArt = false, addons = [];
    secs.forEach(function (s, i) {
      var a = s.querySelector('.text-gray-900 a, a.text-base');
      var name = a ? a.textContent.trim() : '';
      if (!PREFIX.test(name) && !s.classList.contains('ooo-addon')) {
        hasArt = true; s.classList.remove('ooo-art-last'); return;
      }
      addons.push(s);
      if (!s.classList.contains('ooo-addon')) {
        s.classList.add('ooo-addon');
        if (a) a.textContent = name.replace(PREFIX, '');
      }
      var sel = s.querySelector('select');
      var val = sel && sel.selectedIndex > -1 ? (sel.options[sel.selectedIndex].text || '').trim() : '';
      if (/^اختر/.test(val)) val = '';
      var box = s.querySelector('.ooo-addon__val');
      if (!box && a) { box = document.createElement('span'); box.className = 'ooo-addon__val'; a.parentNode.appendChild(box); }
      if (box && box.getAttribute('data-v') !== val) {
        // sizes like 50×70 stay in the line's right-to-left order (width on the right), as on the product page
        box.setAttribute('data-v', val);
        box.textContent = val;
      }
    });
    // the artwork row just above the add-ons keeps the dividing line under the group
    secs.forEach(function (s, i) {
      var next = secs[i + 1];
      if (!s.classList.contains('ooo-addon') && next && next.classList.contains('ooo-addon') && s.style.borderBottom !== '0px') s.style.borderBottom = '0';
    });
    var last = secs[secs.length - 1]; if (last && !last.classList.contains('ooo-art-last')) last.classList.add('ooo-art-last');
    // add-ons with no artwork in the cart are removed
    if (!hasArt && addons.length && window.salla && salla.cart && !busy) {
      busy = true;
      var ids = addons.map(function (s) { var i = s.querySelector('input[name="id"]') || (s.previousElementSibling && s.previousElementSibling.querySelector && s.previousElementSibling.querySelector('input[name="id"]')); return i && i.value; }).filter(Boolean);
      addons.forEach(function (s) { s.style.display = 'none'; }); var mc = document.getElementById('main-content'); if (mc) { mc.style.opacity = '.4'; mc.style.pointerEvents = 'none'; }   // nothing to click while the add-ons are removed (3 Dec 2026)
      var chain = Promise.resolve();
      ids.forEach(function (id) { chain = chain.then(function () { return salla.cart.deleteItem(id); }).catch(function () {}); });
      chain.then(function () { location.reload(); });
    }
  }
  var t = null;
  function soon() { if (t) clearTimeout(t); t = setTimeout(tidy, 80); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', soon); else soon();
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
})();

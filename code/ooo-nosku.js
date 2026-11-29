/* ooo-nosku (30 Nov 2026): hide the theme's «رقم الموديل» (SKU) row on product pages. */
if (/\/p\d+/.test(location.pathname)) {
  (function () {
    function hide() { [].forEach.call(document.querySelectorAll('.mb-4.flex.justify-between'), function (r) { if (/رقم الموديل/.test(r.textContent) && r.style.display !== 'none') r.style.display = 'none'; }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hide); else hide();
    new MutationObserver(hide).observe(document.documentElement, { childList: true, subtree: true });
  })();
}

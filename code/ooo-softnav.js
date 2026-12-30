/* ooo-softnav (30 Nov 2026): Salla's cart page can change the address without loading a
   new page (history.pushState), and the browser can bring back a page from its
   back/forward cache. Either way our page scripts (configurator, cart tidy, product
   page tweaks) would not run, or a button would stay stuck in its "busy" state.
   So: if the address moves to a different page (other than the home page, which
   mounts itself again), load that page properly; and if a page comes back from the
   back/forward cache, reload it. */
(function () {
  /* a page is known by its product/category number when it has one, so the theme
     swapping the readable part of the address (the slug) does not count as a move */
  function key(p) {
    var m = p.match(/\/([pc]\d+)\/?$/);
    if (m) return m[1];
    try { p = decodeURIComponent(p); } catch (e) {}
    return p.replace(/\/+$/, '') || '/';
  }
  var start = key(location.pathname), startPath = location.pathname;
  function isHome(p) { return /^\/(ar|en)?\/*$/.test(p); }
  function check() {
    var p = location.pathname;
    if (key(p) === start || (isHome(p) && isHome(startPath))) return;
    location.reload();
  }
  function later() { setTimeout(check, 0); }
  ['pushState', 'replaceState'].forEach(function (k) {
    var orig = history[k];
    if (!orig || orig.__oooNav) return;
    history[k] = function () { var r = orig.apply(this, arguments); later(); return r; };
    history[k].__oooNav = true;
  });
  window.addEventListener('popstate', later);
  window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
})();

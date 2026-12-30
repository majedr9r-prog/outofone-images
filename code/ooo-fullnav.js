/* ooo-fullnav: the Raed theme swaps pages without a full reload, so a product opened from the
   home wall kept the home content and the product-page configurator never ran.
   Links to product pages (/p123...) now load the page in full. Installed in the theme custom JS
   just before the configurator block. */
(function(){
  document.addEventListener('click', function(e){
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return;
    if (a.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    var u; try { u = new URL(a.href, location.href); } catch(x) { return; }
    if (u.origin !== location.origin || !/\/p\d+\/?$/.test(u.pathname)) return;
    e.preventDefault(); e.stopImmediatePropagation(); window.location.assign(u.href);
  }, true);
})();

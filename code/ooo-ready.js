/* ooo-ready (2 Dec 2026): marks a work page ready (body.ooo-ready) once the configurator is on the page and its first picture has loaded, so ooo-ready.css can show the product area in one go. Gives up waiting after 10 s. */
(function(){
  var n = 0, t = setInterval(function(){
    var b = document.body; if (!b) return;
    var isP = b.classList.contains('product-single') || document.querySelector('#main-content [id^="product-"]:not([id^="product-card"])');
    if (!isP) { if (document.readyState !== 'loading') clearInterval(t); return; }
    var im = document.querySelector('.ooo-cfg__img');
    var ok = b.classList.contains('ooo-cfg-on') && im && !im.hidden && im.src.indexOf('outofone-images') > -1 && im.complete && im.naturalWidth > 0;
    if (ok || ++n > 200) { clearInterval(t); b.classList.add('ooo-ready'); }
  }, 50);
})();

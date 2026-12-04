/* ooo-latest (4 Dec 2026): the theme's default «أحدث المنتجات» page (/products) — where Salla's own
   salla.sa listing in Google sends people — goes straight to the works gallery on the home page. */
(function () {
  if (!/^\/products\/?$/.test(location.pathname) && !/\/c\d+\/?$/.test(location.pathname)) return;  /* + category pages (4 Dec): the works list goes to the framed gallery */
  document.documentElement.style.visibility = 'hidden';
  location.replace('/#works');
})();

/* ooo-hide (30 Nov 2026): keep two store-data additions out of sight.
   - Product tags (لوحة فوتوغرافية، برج المملكة …) stay on the product for search and
     Salla's quality score, but their link row under the description is hidden.
   - The theme fills the empty header menu with the category «لوحات فوتوغرافية»;
     hidden until the header has more than one link (then delete this second rule). */
(function () {
  // add-on products (frame/size, mat, paper, glass) are only bought through the artwork's
  // configurator, never on their own: their own pages send the visitor to the home page
  if (/\/p(1865887862|587206932|136241476|1441101747)\/?$/.test(location.pathname)) { location.replace('/'); return; }
  var css =
    '.main-content .mb-3:has(> a[href*="/tag-"]){display:none!important}' +
    '.main-menu li.s-menu-root-level:has(a[href*="/c33270643"]){display:none!important}';
  var st = document.createElement('style'); st.id = 'ooo-hide-css'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
})();

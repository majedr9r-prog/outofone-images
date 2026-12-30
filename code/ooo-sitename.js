/* ooo-sitename (3 Dec 2026): on the home page only, tells Google the site's name and that this is its home page
   (WebSite structured data, the way Google reads site names). Nothing visible changes. */
(function () {
  if (location.pathname !== '/' || document.getElementById('ooo-website-ld')) return;
  var s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'ooo-website-ld';
  s.text = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'out of one',
    alternateName: ['outofone', 'outofonesa', 'آوت أوف ون'], url: 'https://outofonesa.com/' });
  document.head.appendChild(s);
})();

/* ooo-schema (3 Dec 2026): completes the Product data Google reads on a work page (Search Console asked for it).
   Adds brand + mpn (a one-of-one print has no GTIN), and on the offer: condition, start date, free delivery
   inside Riyadh only (5-7 days), and the return policy (no returns for change of mind after printing; link to the page).
   Only real facts. No reviews or ratings are added: there are none yet. Add each new work's date to FROM. */
(function () {
  var FROM = { '201813095': '2026-11-29', '1127003578': '2026-12-02', '1709533476': '2026-12-04', '2001191121': '2026-12-06', '364866679': '2026-12-09', '1162633718': '2026-12-10', '1884429426': '2026-12-12', '1976216815': '2026-12-14', '1529277479': '2026-12-16', '1935747667': '2026-12-17', '2127103034': '2026-12-19', '1584121759': '2026-12-22' };
  var SHIP = {
    '@type': 'OfferShippingDetails',
    shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'SAR' },
    shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'SA', addressRegion: '01' },
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      handlingTime: { '@type': 'QuantitativeValue', minValue: 4, maxValue: 5, unitCode: 'DAY' },
      transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' }
    }
  };
  var RET = {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'SA',
    returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
    merchantReturnLink: 'https://outofonesa.com/return-policy/page-135549576'
  };
  function fix() {
    var m = location.pathname.match(/\/p(\d+)\/?$/); if (!m) return;
    [].forEach.call(document.querySelectorAll('script[type="application/ld+json"]'), function (s) {
      var data; try { data = JSON.parse(s.textContent); } catch (e) { return; }
      var list = Array.isArray(data) ? data : [data], changed = false;
      list.forEach(function (p) {
        if (!p || p['@type'] !== 'Product' || !p.offers || /^OOO-ADD/.test(p.sku || '')) return;
        var offers = Array.isArray(p.offers) ? p.offers : [p.offers];
        if (p.brand && offers[0].shippingDetails) return;
        p.brand = { '@type': 'Brand', name: 'out of one' };
        if (p.sku && !p.mpn) p.mpn = p.sku;
        offers.forEach(function (o) {
          o.itemCondition = 'https://schema.org/NewCondition';
          if (FROM[m[1]]) o.validFrom = FROM[m[1]];
          o.shippingDetails = SHIP;
          o.hasMerchantReturnPolicy = RET;
        });
        changed = true;
      });
      if (changed) s.textContent = JSON.stringify(data);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix); else fix();
  setTimeout(fix, 1500);
})();

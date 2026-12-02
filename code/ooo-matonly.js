/* out of one: the 70×105 size comes with the light-sand mat only (Majed, 1 Dec 2026).
   Works from outside the configurator: hides the other mat chips for that size and, if one
   of them was chosen, switches to light sand through the radio's own change event, so the
   configurator's state, preview, price and cart lines follow. */
(function () {
  var ONLY = { '70x105': ['N', 'WHITE'] };            // allowed values; the 2nd is the fallback colour
  var NOTE = 'هذا المقاس يتوفر بدون مات أو بمات أبيض بس.';
  function apply() {
    var box = document.querySelector('.ooo-cfg'); if (!box) return;
    var sz = box.querySelector('input[name="ooo-size"]:checked'); if (!sz) return;
    var mats = box.querySelectorAll('input[name="ooo-mat"]'); if (!mats.length) return;
    var only = ONLY[sz.value], fs = mats[0].closest('fieldset'), note = fs.querySelector('.ooo-matonly');
    if (!note) { note = document.createElement('p'); note.className = 'ooo-cfg__note ooo-matonly'; note.textContent = NOTE; fs.appendChild(note); }
    note.style.display = only ? '' : 'none';
    var swap = null;
    [].forEach.call(mats, function (r) {
      var ok = !only || only.indexOf(r.value) >= 0, l = box.querySelector('label[for="' + r.id + '"]');
      r.disabled = !ok; if (l) l.style.display = ok ? '' : 'none';
      if (!ok && r.checked) swap = box.querySelector('input[name="ooo-mat"][value="' + only[1] + '"]');
    });
    if (swap) { swap.checked = true; swap.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  document.addEventListener('change', function (e) { if (e.target && e.target.name === 'ooo-size') setTimeout(apply, 0); });
  var tries = 0, t = setInterval(function () { apply(); if (document.querySelector('.ooo-matonly') || ++tries > 40) clearInterval(t); }, 250);
})();

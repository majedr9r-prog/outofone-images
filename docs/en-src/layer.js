/* ooo-en v1 (30 Dec 2026, try-out): the English side of the store. Runs only on English pages.
   Turns the words that our own theme code writes into English; Salla's own words come from Salla.
   Every text is replaced before the browser paints it. Words with no translation are listed in window.OOO_EN_MISS. */
(function(){
  var EN=window.OOO_EN_TEST||/^\/en(\/|$)/.test(location.pathname)||document.documentElement.lang==='en';
  if(window.__oooEn) return; window.__oooEn=1;
  /* the language choice in the header */
  var ls=document.createElement('style');
  ls.textContent='.ooo-lang{display:inline-flex;align-items:center;justify-content:center;min-width:44px;height:44px;padding:0 6px;font-size:15px;line-height:1;color:#2A0F1E;white-space:nowrap;text-decoration:none}.ooo-lang:hover{text-decoration:underline;text-underline-offset:5px}.ooo-lang:focus-visible{outline:2px solid #3B172A;outline-offset:2px}'+
    '.ooo-lang--m{display:none}@media(max-width:767px){.ooo-lang--d{display:none}.ooo-lang--m{display:inline-flex;position:absolute;inset-inline-start:8px;z-index:2}.ooo-langhost{position:relative}.mobile-page-title .ooo-lang{margin-inline-start:auto}.ooo-langrow{display:flex;justify-content:flex-end;height:38px;margin-bottom:-6px}}@media(min-width:768px){.ooo-langrow,.mobile-page-title .ooo-lang{display:none}}';
  document.head.appendChild(ls);
  function swap(){ var p=location.pathname.replace(/^\/(en|ar)(?=\/|$)/,''); return (EN&&!window.OOO_EN_TEST?'/ar':'/en')+(p==='/'?'':p); }   // Salla keeps Arabic under /ar
  function mk(c){ var a=document.createElement('a'); a.className='ooo-lang '+c; a.setAttribute('data-ooo-ar','1'); a.lang=EN?'ar':'en'; a.textContent=EN?'العربية':'English'; a.href=swap();
    a.addEventListener('click',function(e){ if(e.ctrlKey||e.metaKey||e.shiftKey||e.button) return; e.preventDefault(); e.stopImmediatePropagation(); location.assign(swap()+location.search); },true); return a; }
  function sw(){ var act=document.querySelector('.site-header__actions'), brand=document.querySelector('.site-header__brand');
    if(act&&!act.querySelector('.ooo-lang')) act.insertBefore(mk('ooo-lang--d'),act.firstChild);
    if(brand&&brand.offsetHeight){ var bar=brand.parentNode, m=bar.querySelector('.ooo-lang--m');
      if(!m){ m=mk('ooo-lang--m'); bar.classList.add('ooo-langhost'); bar.appendChild(m); }
      var B=bar.getBoundingClientRect(), L=brand.getBoundingClientRect(), y=Math.round(L.top-B.top+L.height/2-22)+'px'; if(m.style.top!==y) m.style.top=y; }
    // phones: the gallery has a title bar and the work page has no header, so the choice sits at their top
    var t=document.querySelector('.mobile-page-title'); if(t&&!t.querySelector('.ooo-lang')) t.appendChild(mk('ooo-lang--t'));
    var pg=document.querySelector('.site-header--product')&&document.querySelector('main'); if(pg&&!pg.querySelector('.ooo-langrow')){ var w=document.createElement('div'); w.className='container ooo-langrow'; w.appendChild(mk('ooo-lang--t')); pg.insertBefore(w,pg.firstChild); } }
  new MutationObserver(sw).observe(document.documentElement,{childList:true,subtree:true}); sw();
  if(!EN) return;
  var TH=__TH__;
  var D=__D__;
  var AR=/[\u0621-\u064a\u0660-\u0669]/, MISS=window.OOO_EN_MISS={}, SEEN=new WeakMap();
  function digits(s){ return s.replace(/[\u0660-\u0669]/g,function(c){ return c.charCodeAt(0)-0x660; }); }
  var strip=function(s){ return s.replace(/[\u2066-\u2069\u200e\u200f]/g,'').replace(/\s+/g,' ').trim(); };
  var N={}; Object.keys(D).forEach(function(k){ N[strip(k)]=D[k]; });
  var R=[
    [/^([\d×x.,]+)\s*سم\.?$/,function(m){ return m[1]+' cm'; }],
    [/^([\d,.]+)\s*ر\.س$/,function(m){ return 'SAR '+m[1]; }],
    [/^المات \((\d+) سم\)$/,function(m){ return 'Mat ('+m[1]+' cm)'; }],
    [/^(لون المات|المقاس والبرواز|المقاس): ?(.+)$/,function(m){ var t=tr(m[2]); return t&&({'لون المات':'Mat','المقاس والبرواز':'Size and frame','المقاس':'Size'})[m[1]]+': '+t; }],   // "Added to cart" notice
    [/^(.+) - out of one \| لوحات فوتوغرافية أصلية بطبعة وحدة$/,function(m){ return m[1]+' - out of one'; }],
    [/^مات (.+)$/,function(m){ var t=tr(m[1]); return t&&t.toLowerCase()+' mat'; }],
    [/^خشب (إيطالي|بلوط طبيعي) من Albor، مصنوع في توسكانا\. عرض البرواز ([\d.]+) سم\.$/,function(m){ return (m[1]==='إيطالي'?'Italian wood':'Natural oak')+' by Albor, made in Tuscany. The frame is '+m[2]+' cm wide.'; }],
    [/^ورق (?:نص لمعة|مطفي)، (\d+) جرام\.$/,function(m){ return (/مطفي/.test(m[0])?'Matte':'Semi-gloss')+' paper, '+m[1]+' gsm.'; }],
    [/^مقاس الطباعة ([\d×]+) سم · المقاس الخارجي مع البرواز( والمات)? ([\d×.]+) سم$/,function(m){ return 'Print '+m[1]+' cm · Outer size with the frame'+(m[2]?' and mat ':' ')+m[3]+' cm'; }],
    [/^تنطبع هذي الصورة مرة وحدة بس، وتروح لشخص واحد\. نختم ظهرها ونكتب رقمها بخط اليد \((work no\. \d+)\)، وما نطبعها مرة ثانية\.$/,function(m){ return 'This photo is printed only once and goes to one person. We stamp the back, number it by hand ('+m[1]+'), and never print it again.'; }],
    [/^معاينة: (.+)$/,function(m){ var t=tr(m[1]); return t&&'Preview: '+t; }],
    [/^اللوحة: ?(.+)$/,function(m){ var t=tr(m[1]); return t&&'The work: '+t; }],
    [/^اللوحة في (.+)$/,function(m){ var t=tr(m[1]); return t&&'The work in: '+t; }],
    [/^مقاس الطباعة (.+)$/,function(m){ var t=tr(m[1]); return t&&'print size '+t; }]
  ];
  function tr(s){
    var k=strip(s); if(!AR.test(k)) return k;
    if(N[k]) return N[k];
    var kd=digits(k); if(!AR.test(kd)) return kd;
    for(var i=0;i<R.length;i++){ var m=kd.match(R[i][0]); if(m){ var t=R[i][1](m); if(t) return t; } }
    var seps=[' · ','، '];
    for(i=0;i<2;i++) if(k.indexOf(seps[i])>0){ var p=k.split(seps[i]).map(tr); if(p.every(Boolean)) return p.join(i?', ':' · '); }
    return null;
  }
  function text(n){
    var v=n.nodeValue; if(!v) return; if(!AR.test(v)){ if(/[\u2067]/.test(v)) n.nodeValue=v.replace(/[\u2067\u2069]/g,''); return; } var p=n.parentNode; if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return;
    if(p.closest&&p.closest('[data-ooo-ar],.s-cart-summary-count')) return;   // the cart count is written by ooo-cartcount
    var c=(SEEN.get(n)||0)+1; SEEN.set(n,c); if(c>25) return;                  // never fight another script over one word
    var t=tr(v); if(t===null){ MISS[strip(v)]=1; return; }
    n.nodeValue=v.match(/^\s*/)[0]+t+v.match(/\s*$/)[0];
  }
  var ATT=['aria-label','title','alt','placeholder'];
  function heading(e){
    var h=TH[e.getAttribute('aria-label')]; if(!h) return; e.setAttribute('aria-label',h[0]); e.setAttribute('data-ooo-en','1');
    e.innerHTML='<svg viewBox="'+h[1]+' -1000 '+h[2]+' 1300" aria-hidden="true"><path fill="currentColor" d="'+h[3]+'"/></svg>';
  }
  function link(e){ if(window.OOO_EN_TEST||e.nodeName!=='A'||e.hasAttribute('data-ooo-ar')) return; var h=e.getAttribute('href'); if(h&&/^\/(?!\/|(en|ar)(\/|$|#|\?))/.test(h)) e.setAttribute('href','/en'+(h==='/'?'':h)); }
  function attrs(e){
    if(e.nodeName==='A') link(e);
    if(e.classList&&e.classList.contains('ooo-th')) heading(e);
    for(var i=0;i<4;i++){ var v=e.getAttribute&&e.getAttribute(ATT[i]); if(v&&AR.test(v)&&!(e.closest&&e.closest('[data-ooo-ar]'))){ var t=tr(v); var q=(SEEN.get(e)||0)+1; SEEN.set(e,q); if(t&&q<60) e.setAttribute(ATT[i],t); else if(!t) MISS['@'+strip(v)]=1; } }
  }
  function walk(r){
    if(r.nodeType===3) return text(r); if(r.nodeType!==1) return;
    attrs(r); var w=document.createTreeWalker(r,5),n; while(n=w.nextNode()){ if(n.nodeType===3) text(n); else attrs(n); }
  }
  var st=document.createElement('style');
  st.textContent='html[lang^=en] .ooo-th,html[lang^=en] .ooo-mq-track>figure,html[lang^=en] .ooo-room__dims{direction:ltr!important}'+
    'html[lang^=en] body section.ooo-cfg.ooo-cfg,html[lang^=en] body .ooo-cfg__media,html[lang^=en] body .ooo-mb-bar.ooo-mb-bar,html[lang^=en] body .ooo-z.ooo-z,html[lang^=en] body .ooo-live.ooo-live,html[lang^=en] body .ooo-live__title.ooo-live__title{direction:ltr!important}'+
    'html[lang^=en] body section.ooo-cfg.ooo-cfg{text-align:left}html[lang^=en] .ooo-live__title{text-align:left}html[lang^=en] .ooo-mq-track .ooo-live__title{text-align:center}'+
    'html[lang^=en] .ooo-acq__tag{right:auto;left:10px}'+
    '@media(max-width:767px){html[lang^=en] .ooo-hp__c{flex-direction:row!important}html[lang^=en] .ooo-hp__n,html[lang^=en] .ooo-hp__n small{text-align:right}'+   // the button stays clear of WhatsApp
    'html[lang^=en] #ooo-home .ooo-head h2 .ooo-th{font-size:min(34px,7.8vw)}html[lang^=en] #ooo-home p.big .ooo-th{font-size:min(36px,6.4vw)}}';
  document.head.appendChild(st);
  if(window.OOO_EN_TEST){ // try-out only: on real English pages Salla sets the direction itself
    var dirn=function(){ var h=document.documentElement,b=document.body; if(h.dir!=='ltr') h.dir='ltr'; if(h.lang!=='en') h.lang='en'; if(b&&b.classList.contains('rtl')){ b.classList.remove('rtl'); b.classList.add('ltr'); } }; dirn(); setInterval(dirn,50); }
  new MutationObserver(function(l){ l.forEach(function(m){
    if(m.type==='characterData') text(m.target); else if(m.type==='attributes') attrs(m.target); else m.addedNodes.forEach(walk);
  }); }).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATT.concat('href')});
  walk(document.documentElement);
})();

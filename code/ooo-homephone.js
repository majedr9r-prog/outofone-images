/* ooo-homephone v1 (29 Dec 2026): on phones (up to 767 px) the first thing on the home page is a framed work (Majed, option 1):
   ivory wall, the whole photo in a thin black frame, then the line, the work's name and number, and a button to the gallery.
   Work 001 first; if it is acquired, the next available work takes its place by itself. The computer page does not change.
   Rollback: delete this block and save. */
(function(){
  var FIRST='001', MQ=window.matchMedia?matchMedia('(max-width:767px)'):{matches:false};
  var GALLERY='/'+encodeURIComponent('لوحات-فوتوغرافية')+'/c33270643';
  var st=document.createElement('style');
  st.textContent='.ooo-hp{display:none}@media(max-width:767px){'+
    '#ooo-home .ooo-hero.ooo-hp-on{min-height:0!important;padding:14px 0 20px!important;background:#F3E7D5!important;color:#2A0F1E!important;display:block!important}'+
    '.ooo-hp-on>.ooo-hero__top,.ooo-hp-on>.ooo-wrap:has(.ooo-hero__foot){display:none!important}'+
    '.ooo-hp{display:block;text-align:center}'+
    '.ooo-hp__f{display:inline-block;background:#1A1A1A;padding:8px;line-height:0;max-width:86vw;box-shadow:0 14px 26px -10px rgba(42,15,30,.45)}'+
    '.ooo-hp__f img{display:block;width:auto;height:auto;max-width:calc(86vw - 16px);max-height:292px;max-height:clamp(220px,43svh,380px);background:#e9dcc8}'+
    '.ooo-hp__f img:not([data-ok]){width:195px;height:292px}'+
    '#ooo-home .ooo-hp-on h1{display:flex!important;justify-content:center;align-items:center;gap:14px;margin:14px 0 0!important;padding:0!important}'+
    '#ooo-home .ooo-hp-on h1>span{display:block!important;margin:0!important;padding:0!important;width:auto!important;line-height:0}'+
    '#ooo-home .ooo-hp-on h1 .ooo-th{display:block!important;padding:0!important;margin:0!important;width:auto!important}'+
    '#ooo-home .ooo-hp-on h1 svg{height:46px!important;width:auto!important;max-width:42vw;display:block}'+
    '.ooo-hp__c{display:flex!important;flex-direction:row-reverse;align-items:center;justify-content:space-between;gap:14px;margin-top:12px}'+
    '.ooo-hp__n{text-align:right;color:#2A0F1E;font-size:15px;line-height:1.5;min-width:0}'+
    '.ooo-hp__n small{display:block;font-size:12px;direction:ltr;text-align:right}'+
    '.ooo-hp__b,.ooo-hp__b:hover{flex:0 0 auto;background:#3B172A;color:#F3E7D5!important;border-radius:99px;padding:13px 22px;font-size:15px;line-height:1.2;white-space:nowrap}'+
    '}@media(max-width:767px) and (max-height:640px){.ooo-hp__n{padding-right:58px}'+   // very short screens: the WhatsApp button sits here
    '}@media(min-width:768px){.ooo-hp__c{display:none!important}}';
  document.head.appendChild(st);
  var cur=null, pic=null, row=null;
  function idOf(no){ var w=(window.OOO_WORKS||{})[no], m=w&&String(w.url||'').match(/\/p(\d+)/); return m?m[1]:null; }
  function cached(id){ try{ var c=JSON.parse(sessionStorage.getItem('ooo_st_'+id)||'null'); return c?(c.s==='ok'&&Date.now()-c.t>600000?null:c.s):null; }catch(e){ return null; } }
  function order(){ var k=Object.keys(window.OOO_WORKS||{}).sort().reverse(); return [FIRST].concat(k.filter(function(n){ return n!==FIRST; })).filter(idOf); }
  function choose(){ var o=order(), i; for(i=0;i<o.length;i++) if(cached(idOf(o[i]))!=='sold') return o[i]; return null; }
  function show(no){
    if(!no||no===cur||!pic) return; cur=no;
    var w=window.OOO_WORKS[no], im=new Image();
    im.alt=w.title; im.decoding='async'; try{ im.fetchPriority='high'; }catch(e){}
    im.onload=function(){ im.setAttribute('data-ok','1'); };
    im.src=w.img;
    pic.href=w.url; pic.setAttribute('aria-label',w.title); pic.textContent=''; pic.appendChild(im);
    var n=row.querySelector('.ooo-hp__n'); n.textContent='';
    var b=document.createElement('bdi'); b.textContent=w.title; n.appendChild(b);
    var s=document.createElement('small'); s.textContent='work no. '+no; n.appendChild(s);
  }
  function put(){
    if(!MQ.matches||location.pathname!=='/') return;
    var h=document.querySelector('#ooo-home .ooo-hero'); if(!h||h.querySelector('.ooo-hp')||!window.OOO_WORKS) return;
    var no=choose(), h1=h.querySelector('h1'); if(!no||!h1) return;
    var box=document.createElement('div'); box.className='ooo-hp';
    pic=document.createElement('a'); pic.className='ooo-hp__f'; box.appendChild(pic);
    row=document.createElement('div'); row.className='ooo-wrap ooo-hp__c';
    row.innerHTML='<a class="ooo-hp__b" href="'+GALLERY+'">شوف الأعمال</a><div class="ooo-hp__n"></div>';
    h.insertBefore(box,h.firstChild); h.appendChild(row); h.classList.add('ooo-hp-on'); cur=null; show(no); verify();
  }
  /* ask the store about the work on show; if it is acquired, take the next one */
  function verify(){
    var n=0,t=setInterval(function(){
      if(!(window.salla&&salla.api&&salla.api.product)){ if(++n>80) clearInterval(t); return; }
      clearInterval(t);
      (function step(){
        var id=idOf(cur); if(!id) return;
        if(cached(id)==='ok') return;
        salla.api.product.getDetails(id).then(function(r){ var d=r&&r.data; return !!(d&&d.is_available!==false&&d.status==='sale'); },
          function(e){ return !(e&&e.response&&e.response.status===404); }).then(function(ok){
            try{ sessionStorage.setItem('ooo_st_'+id,JSON.stringify({s:ok?'ok':'sold',t:Date.now()})); }catch(e){}
            if(ok) return; var next=choose(); if(next&&next!==cur){ show(next); step(); }
          });
      })();
    },100);
  }
  new MutationObserver(put).observe(document.documentElement,{childList:true,subtree:true});
  if(MQ.addEventListener) MQ.addEventListener('change',put);
  put();
})();

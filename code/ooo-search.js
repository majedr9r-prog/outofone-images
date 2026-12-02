/* ooo-search: بحث سلة ما يلقى الكلمة إذا اختلفت «ال» (مثلًا «نخيل» و«النخيل»). إذا البحث ما طلّع ولا عمل، نجرب الكلمة مع «ال» أو بدونها، وإذا لقينا نتيجة نفتحها. */
(function(){
  if(location.pathname!=='/search') return;
  var ps=new URLSearchParams(location.search), q=(ps.get('q')||'').trim(); if(!q||ps.get('ooo')) return;
  var ADDONS=['1865887862','587206932','136241476','1441101747'];
  function alt(s){ return s.split(/\s+/).map(function(w){ return (/^ال/.test(w)&&w.length>3)?w.slice(2):'ال'+w; }).join(' '); }
  function find(term){
    return salla.api.request('products',{params:{source:'search',source_value:term}}).then(function(r){
      return (r&&r.data||[]).filter(function(p){ return ADDONS.indexOf(String(p.id))<0; }).length;
    },function(){ return 0; });
  }
  var n=0,t=setInterval(function(){
    if(window.salla&&salla.api&&salla.api.request){ clearInterval(t);
      find(q).then(function(c){ if(c) return; var a=alt(q); find(a).then(function(c2){ if(c2) location.replace('/search?q='+encodeURIComponent(a)+'&ooo=1'); }); });
    } else if(++n>80) clearInterval(t);
  },100);
})();

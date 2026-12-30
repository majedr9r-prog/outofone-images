  /* «اقتُني» page v2 (18 Dec 2026, Majed): each acquired work shows its photo, a «اقتُنيت» tag and our stamp with its number; no reviews block. */
  var STAMP='https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@a266224ab3ca9bd5112a20505da27fca218a84c9/identity/out-of-one_stamp_square_burgundy.png', STAMP_IV='https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@a266224ab3ca9bd5112a20505da27fca218a84c9/identity/out-of-one_stamp_square_ivory.png';
  var st2=document.createElement('style');
  st2.textContent='.ooo-acq .ooo-acq__mat{aspect-ratio:auto;border:0;display:block;position:relative;line-height:0;background:#e9dcc8;min-height:120px}'+
    '.ooo-acq__mat img.ooo-acq__pic{width:100%;height:auto;display:block}'+
    '.ooo-acq__tag{position:absolute;top:10px;right:10px;background:#3B172A;color:#F3E7D5;font-size:13px;font-weight:700;line-height:1;padding:7px 12px;border-radius:999px}'+
    '.ooo-acq__stamp{position:absolute;left:10px;bottom:10px;width:40%;transform:rotate(-5deg);line-height:0}'+
    '.ooo-acq__sw{position:relative;display:block;container-type:inline-size}.ooo-acq__sw img{width:100%;height:auto;display:block}'+
    '.ooo-acq__sw i{position:absolute;left:3%;top:44%;width:34%;text-align:center;font-style:italic;font-family:Georgia,"Times New Roman",serif;color:#3B172A;line-height:1;font-size:15cqw;direction:ltr;transform:rotate(-8deg)}';
  document.head.appendChild(st2);
  st2.textContent+='.ooo-acq__mat.ooo-dark .ooo-acq__sw i{color:#F3E7D5}';
  function pic(id){
    var k='ooo_im_'+id, c=null; try{ c=sessionStorage.getItem(k); }catch(e){}
    if(c) return Promise.resolve(c);
    return salla.api.product.getDetails(id).then(function(r){
      var u=r&&r.data&&r.data.image&&r.data.image.url||''; try{ if(u) sessionStorage.setItem(k,u); }catch(e){} return u;
    },function(){ return ''; });
  }
  function soldPage(sold){
    if(location.pathname.indexOf(SOLD_PAGE.split('/').pop())<0) return;
    var h=document.querySelector('h1'); if(!h) return;
    var box=h.parentNode;
    [].forEach.call(box.children,function(c){ if(c!==h && !c.classList.contains('content-entry') && !c.classList.contains('ooo-acq')) c.style.display='none'; });
    [].forEach.call(box.querySelectorAll('.content-entry p'),function(p){ if(/وما نعرض صورها/.test(p.textContent)) p.textContent='أعمال صارت عند أصحابها، وما تنطبع مرة ثانية.'; });
    if(!sold.length||document.querySelector('.ooo-acq')) return;
    var grid=document.createElement('div'); grid.className='ooo-acq';
    sold.forEach(function(w){
      var f=document.createElement('figure');
      f.innerHTML='<div class="ooo-acq__frame"><div class="ooo-acq__mat"><img class="ooo-acq__pic" alt="'+esc(w.title)+'" loading="lazy">'+
        '<span class="ooo-acq__tag">اقتُنيت</span>'+
        '<span class="ooo-acq__stamp"><span class="ooo-acq__sw"><img src="'+STAMP+'" alt="out of one"><i>'+esc(w.no)+'</i></span></span></div></div>'+
        '<figcaption><span>work no. '+esc(w.no)+'</span><span>acquired · out of one</span></figcaption>'+
        '<span class="ooo-acq__title">'+esc(w.title)+'</span>';
      var im=f.querySelector('img.ooo-acq__pic');
      var sim=f.querySelector('.ooo-acq__sw img'), mat=f.querySelector('.ooo-acq__mat');
      im.crossOrigin='anonymous'; im.onerror=function(){ if(im.crossOrigin===null) return; im.crossOrigin=null; im.src=im.src; };   // picture cached without CORS: load it plainly
      im.onload=function(){   // dark corner under the stamp -> ivory stamp
        try{ var c=document.createElement('canvas'); c.width=20; c.height=20; var x=c.getContext('2d');
          x.drawImage(im,0,im.naturalHeight*0.62,im.naturalWidth*0.45,im.naturalHeight*0.38,0,0,20,20);
          var d=x.getImageData(0,0,20,20).data, L=0; for(var i=0;i<d.length;i+=4) L+=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];
          if(L/(d.length/4)<115){ mat.classList.add('ooo-dark'); sim.src=STAMP_IV; } }catch(e){}
      };
      pic(w.id).then(function(u){ if(u) im.src=u; });
      grid.appendChild(f);
    });
    box.appendChild(grid);
  }

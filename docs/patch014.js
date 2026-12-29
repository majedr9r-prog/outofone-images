// Work 014, theme JS editor (version 142575563): adds work 014 the same way as patch013.
window.__oooPatch014 = function(d){
  const once=(s)=>d.split(s).length-1===1;
  const OLD='4bac6feda48782c02cda34b7bf67d1c0000d36a1', NEW='be0e8e7a8417920f87fdc0746d84c77fd6e9856f';
  const L10="{no:'013', id:942233096, title:'Altan Solongo'}", F10="'942233096': '2026-12-26'", FR="frame('013')";
  const IMG='https://cdn.salla.sa/jgZNzz/5574818b-a2d9-4762-b104-b227ad026329-1000x666.66666666667-XPESu1La9im7s2oh7qqz5jPTPaSWMlRWgTSQAgy3.jpg';
  const PH='https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@'+NEW+'/w014/web/014_main_1500x1000.jpg';
  if(![L10,F10,FR,"'013': {",'"013":"'].every(once)) return {ok:false,why:'not unique'};
  if(d.includes("'014'")||d.includes('"014"')) return {ok:false,why:'014 already there'};
  const k=d.indexOf("'013': {"), e=d.indexOf('}',k), entry=d.slice(k,e+1);
  const imgs=entry.match(/https:\/\/cdn\.salla\.sa\/[^'"\s]+/g)||[]; if(imgs.length!==1) return {ok:false,why:'img'};
  const ne=entry.replace("'013': {","'014': {").replace('/altan-solongo/p942233096','/bajo-el-techo-de-gaudi/p486048641').replace("'Altan Solongo'","'Bajo el techo de Gaudí'").replace(imgs[0],IMG);
  const base='outofone-images@'+OLD+'/', hits=d.split(OLD).length-1, at=[...Array(hits).keys()].reduce((a,_)=>{a.push(d.indexOf(OLD,(a[a.length-1]??-1)+1));return a;},[]).filter(i=>d.slice(i+OLD.length,i+OLD.length+5)!=='/w013'); if(at.length!==1) return {ok:false,why:'pin '+at.length+'/'+hits};
  let o=(d.slice(0,at[0])+NEW+d.slice(at[0]+OLD.length)).replace(L10,L10+",\n    {no:'014', id:486048641, title:'Bajo el techo de Gaudí'}").replace(F10,F10+", '486048641': '2026-12-29'").replace(FR,FR+"+frame('014')");
  o=o.replace(entry, entry+",\n    "+ne);
  const r=o.indexOf('"013":"'), q=o.indexOf('"',r+7); o=o.slice(0,q+1)+',"014":"'+PH+'"'+o.slice(q+1);
  try{ new Function(o); }catch(err){ return {ok:false,why:'syntax '+err.message}; }
  return {ok:true, out:o, grow:o.length-d.length};
};

// Work 013, theme JS editor (version 142575563): adds work 013 the same way as patch012.
window.__oooPatch013 = function(d){
  const once=(s)=>d.split(s).length-1===1;
  const OLD='2278fb6c09ced8b9da1966cd44c390d915abd9b3', NEW='4bac6feda48782c02cda34b7bf67d1c0000d36a1';
  const L10="{no:'012', id:1584121759, title:'درب'}", F10="'1584121759': '2026-12-22'", FR="frame('012')";
  const IMG='https://cdn.salla.sa/jgZNzz/e36abd42-1f95-47c1-abcb-e42cc159ce5e-1000x666.66666666667-rH3eA9ELbhEBV5YQzr3cK8z9pF9Y7ceA9YIgB6gt.jpg';
  const PH='https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@'+NEW+'/w013/web/013_main_1500x1000.jpg';
  if(![L10,F10,FR,"'012': {",'"012":"'].every(once)) return {ok:false,why:'not unique'};
  if(d.includes("'013'")||d.includes('"013"')) return {ok:false,why:'013 already there'};
  const k=d.indexOf("'012': {"), e=d.indexOf('}',k), entry=d.slice(k,e+1);
  const imgs=entry.match(/https:\/\/cdn\.salla\.sa\/[^'"\s]+/g)||[]; if(imgs.length!==1) return {ok:false,why:'img'};
  const ne=entry.replace("'012': {","'013': {").replace('/darb/p1584121759','/altan-solongo/p942233096').replace("'درب'","'Altan Solongo'").replace(imgs[0],IMG);
  const base='outofone-images@'+OLD+'/', hits=d.split(OLD).length-1, at=[...Array(hits).keys()].reduce((a,_)=>{a.push(d.indexOf(OLD,(a[a.length-1]??-1)+1));return a;},[]).filter(i=>d.slice(i+OLD.length,i+OLD.length+5)!=='/w012'); if(at.length!==1) return {ok:false,why:'pin '+at.length+'/'+hits};
  let o=(d.slice(0,at[0])+NEW+d.slice(at[0]+OLD.length)).replace(L10,L10+",\n    {no:'013', id:942233096, title:'Altan Solongo'}").replace(F10,F10+", '942233096': '2026-12-26'").replace(FR,FR+"+frame('013')");
  o=o.replace(entry, entry+",\n    "+ne);
  const r=o.indexOf('"012":"'), q=o.indexOf('"',r+7); o=o.slice(0,q+1)+',"013":"'+PH+'"'+o.slice(q+1);
  try{ new Function(o); }catch(err){ return {ok:false,why:'syntax '+err.message}; }
  return {ok:true, out:o, grow:o.length-d.length};
};

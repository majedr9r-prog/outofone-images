// 30 Dec 2026: read every store picture from a small per-work copy (branches cdn-w001…cdn-w014, cdn-site).
// Why: jsDelivr refuses packages over 50 MB; the whole folder is 240 MB, so 49 of 1,176 mockups answered 403.
window.__oooPatchCdn=function(d){
  const S={'001':'0f2b230908d70ca4881d3d7f4c3330a1a4a4e368','002':'58ac6492cab46ffddcd910e190ed7a029e9ce3c1','003':'3764c00b1ea6c51a58c606b22312ca7f60beb221','004':'933f84a31f91e72847a3e0840203fed245e9f291','005':'ec35d59c0581b8e23e4387bdae9f3323edd1672d','006':'f95ae930b2dfd66bc8a2d65bbc7f4f43462af299','007':'04fc70f28afcd0fadfcce5cfc71b18c491ecb0bb','008':'823474267b7e0cc3fb59c811fff66decbfb5082a','009':'01d5910129b21680e7ef2678c610fd699374e859','010':'eeb7d46dbccbf83a6e5f59076af8d89450399387','011':'c96e32ff22ee698c51e9079ca489762b85c89518','012':'954111b8cbc4fd5417890238d60637001cb0eb9b','013':'be698a24688b59e16ec5bf07a6ab2739a2c7ce95','014':'0d777ee963bddf765fd0447a7b8e7a449ec15f58'}, SITE='1e854ef7bde746a1bbac187a3f34040b99b68171';
  if(d.includes('OOO_PIN')) return {ok:false,why:'already there'};
  let n1=0,n2=0,n3=0;
  let o=d.replace(/([\w$.]+)\.mockBase\s*\+\s*(['"])w\2\s*\+\s*([\w$]+)\s*\+/g,(m,c,q,no)=>{n1++;return 'OOO_PIN('+no+','+c+'.mockBase)+'+q+'w'+q+'+'+no+'+'});
  o=o.replace(/outofone-images@[0-9a-f]{7,40}\/w(\d{3})\//g,(m,no)=>{if(!S[no])return m;n2++;return 'outofone-images@'+S[no]+'/w'+no+'/'});
  o=o.replace(/outofone-images@[0-9a-f]{7,40}\/(room|zoom|identity)\//g,(m,f)=>{n3++;return 'outofone-images@'+SITE+'/'+f+'/'});
  const head="/* ooo-pin (30 Dec 2026): the small picture package of each work. New work: add its commit here. */\nwindow.OOO_PINS="+JSON.stringify(S)+";\nwindow.OOO_PIN=function(n,base){ var c=OOO_PINS[n]; return c?'https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@'+c+'/':base; };\n\n";
  o=head+o; try{ new Function(o); }catch(e){ return {ok:false,why:'syntax '+e.message}; }
  return {ok:n1>=2,out:o,built:n1,works:n2,site:n3,grow:o.length-d.length};
};

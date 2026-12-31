// After textures.js and scene.py. node poster/render.js : writes the feed (4:5) and story (9:16) PNGs to out/
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();for(const lang of ['ms','en'])for(const [n,h] of [['feed-4x5',1350],['story-9x16',1920]]){
 const p=await b.newPage({viewport:{width:1080,height:h},deviceScaleFactor:2});
 p.on('pageerror',e=>{throw e});await p.goto('file://'+path.join(__dirname,'tahun-baru-2027.html')+'?h='+h+'&lang='+lang);await p.evaluate(()=>document.fonts.ready);await p.waitForFunction(()=>pos.complete&&pos.naturalWidth);await p.waitForTimeout(300);
 await p.screenshot({path:path.join(__dirname,'../out/semart-'+(lang==='en'?'new-year':'tahun-baru')+'-2027-'+n+'.png')});}await b.close()})();

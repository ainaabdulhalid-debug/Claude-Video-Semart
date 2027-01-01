// node poster/textures.js <dir> : receipt and screen textures for the 3D scene
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();for(const l of ['ms','en','recap']){const p=await b.newPage({viewport:{width:900,height:2700},deviceScaleFactor:3});
await p.goto('file://'+path.join(__dirname,'textures.html')+'?lang='+l);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.locator('#r').screenshot({path:`${process.argv[2]}/receipt-${l}.png`,omitBackground:true});await p.locator('#s').screenshot({path:`${process.argv[2]}/screen-${l}.png`,omitBackground:true});}await b.close()})();

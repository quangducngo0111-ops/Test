import {chromium} from 'playwright';
const base=process.env.WQ_BASE_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:30000});
 await page.waitForFunction(()=>window.WordQuestTest,{timeout:30000});
 const audit=await page.evaluate(()=>{
  const selectors=['.back-link','#player-status','.quest-toggle','#world-map-open','#npc-collection-open','.hud-bottom-left','.interaction-hint'];
  const luminance=rgb=>{const v=rgb.match(/[\\d.]+/g)?.slice(0,3).map(Number)||[0,0,0];const c=v.map(n=>{n/=255;return n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2];};
  return selectors.map(sel=>{const e=document.querySelector(sel);if(!e)return {selector:sel,missing:true};const s=getComputedStyle(e);return {selector:sel,fontSize:parseFloat(s.fontSize),color:s.color,background:s.backgroundColor,contrast:(Math.max(luminance(s.color),luminance(s.backgroundColor))+.05)/(Math.min(luminance(s.color),luminance(s.backgroundColor))+.05),visible:s.display!=='none'&&s.visibility!=='hidden'};});
 });
 const fails=audit.filter(a=>a.missing||(!a.missing&&a.visible&&(a.fontSize<14||a.contrast<7)));
 console.log(JSON.stringify({audit,failures:fails}));
 if(fails.length)throw new Error('Readable text controls must be visible, >=14px and >=7:1 contrast');
}finally{await browser.close();}

import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.WQ_BASE_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1366,height:768}});
async function enterDemo(page){
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:30000});
 await page.waitForFunction(()=>Boolean(window.WordQuestGame&&window.WordQuestTest),null,{timeout:30000});
 const demo=page.locator('#demo-mode');
 if(await demo.isVisible().catch(()=>false))await demo.click();
 await page.waitForFunction(()=>document.getElementById('auth-screen')?.hidden===true,{timeout:10000});
 // The first-time tutorial panel can sit above the avatar confirmation button.
 // Hide it before clicking so the test exercises the avatar-to-controls-hint flow.
 await page.evaluate(()=>document.getElementById('tutorial-panel')?.setAttribute('hidden',''));
 const avatarSave=page.locator('#avatar-save');
 if(await avatarSave.isVisible().catch(()=>false)){
  await avatarSave.click();
  await page.waitForFunction(()=>document.getElementById('avatar-screen')?.hidden===true,{timeout:10000});
 }

}
const first=await context.newPage();
await enterDemo(first);
const hint=first.locator('#hud-bottom-left');
await first.waitForFunction(()=>{const e=document.getElementById('hud-bottom-left');return e&&!e.hidden;},{timeout:5000});
assert.equal(await first.evaluate(()=>localStorage.getItem('controlsHintSeen')),'null','hint should begin unseen on a fresh device');
await first.keyboard.down('ArrowRight');
await first.waitForTimeout(2350);
await first.keyboard.up('ArrowRight');
await first.waitForFunction(()=>document.getElementById('hud-bottom-left')?.hidden===true,{timeout:5000});
assert.equal(await first.evaluate(()=>localStorage.getItem('controlsHintSeen')),'1','two seconds of actual movement should persist the device flag');
const second=await context.newPage();
await enterDemo(second);
await second.waitForTimeout(500);
assert.equal(await second.locator('#hud-bottom-left').evaluate(e=>e.hidden),true,'the same browser storage must suppress the hint on a second visit');
assert.equal(await second.evaluate(()=>localStorage.getItem('controlsHintSeen')),'1');
await browser.close();
console.log(JSON.stringify({status:'passed',firstVisitHint:true,dismissedAfterMovementMs:2350,secondVisitHint:false,storageKey:'controlsHintSeen'}));

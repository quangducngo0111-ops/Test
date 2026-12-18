import {chromium} from 'playwright';

const base=process.env.WQ_BASE_URL||'http://127.0.0.1:4173/';
const browser=await chromium.launch({headless:true});
const errors=[];
async function waitForGame(page){
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:30000});
 await page.waitForFunction(()=>window.WordQuestGame&&window.WordQuestTest,{timeout:30000});
 await page.evaluate(()=>{
  const auth=document.getElementById('auth-screen');if(auth)auth.hidden=true;
  const avatar=document.getElementById('avatar-screen');if(avatar)avatar.hidden=true;
  const tutorial=document.getElementById('tutorial-panel');if(tutorial)tutorial.hidden=true;
 });
}
const context=await browser.newContext({viewport:{width:1366,height:768}});
const first=await context.newPage();
await waitForGame(first);
await first.waitForFunction(()=>{const e=document.getElementById('controls-intro-hint');return !!e&&!e.hidden&&getComputedStyle(e).display!=='none';},{timeout:10000});
const initial=await first.evaluate(()=>({visible:!document.getElementById('controls-intro-hint').hidden,seen:localStorage.getItem('controlsHintSeen')}));
if(!initial.visible||initial.seen==='1')throw new Error('First-use controls hint was not shown on a clean browser profile');
await first.keyboard.down('d');
await first.waitForTimeout(2250);
await first.keyboard.up('d');
await first.waitForTimeout(650);
const afterWalk=await first.evaluate(()=>({hidden:document.getElementById('controls-intro-hint').hidden,seen:localStorage.getItem('controlsHintSeen')}));
if(!afterWalk.hidden||afterWalk.seen!=='1')throw new Error('Controls hint did not hide after about 2 seconds of movement: '+JSON.stringify(afterWalk));
const second=await context.newPage();
await waitForGame(second);
const secondVisit=await second.evaluate(()=>({hidden:document.getElementById('controls-intro-hint').hidden,seen:localStorage.getItem('controlsHintSeen')}));
if(!secondVisit.hidden||secondVisit.seen!=='1')throw new Error('Controls hint reappeared on a second visit with the same browser storage: '+JSON.stringify(secondVisit));
await context.close();

const touchContext=await browser.newContext({viewport:{width:812,height:375},hasTouch:true,isMobile:true});
const touchPage=await touchContext.newPage();
await waitForGame(touchPage);
const touchHint=await touchPage.evaluate(()=>{
 const e=document.getElementById('controls-intro-hint'),touch=e?.querySelector('.touch-hint'),keyboard=e?.querySelector('.keyboard-hint');
 return{visible:!!e&&!e.hidden,touchDisplay:touch?getComputedStyle(touch).display:'missing',keyboardDisplay:keyboard?getComputedStyle(keyboard).display:'missing',className:e?.className||''};
});
if(!touchHint.visible||touchHint.touchDisplay==='none'||touchHint.keyboardDisplay!=='none'||!touchHint.className.includes('touch-intro'))throw new Error('Touch device does not show the one-time joystick hint instead of keyboard controls: '+JSON.stringify(touchHint));
if(errors.length)throw new Error('Browser page errors: '+errors.join('; '));
await touchContext.close();
await browser.close();
console.log(JSON.stringify({status:'passed',firstVisit:'hint shown',movement:'hidden after 2.25s keyboard movement',secondVisit:'hidden with shared browser storage',touch:'joystick hint shown without keyboard icons'},null,2));

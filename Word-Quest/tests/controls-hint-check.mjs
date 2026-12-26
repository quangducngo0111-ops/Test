import fs from 'node:fs/promises';
import {chromium} from 'playwright';

const migration=await fs.readFile(new URL('../supabase/migrations/202612180002_word_quest_controls_hint_seen.sql',import.meta.url),'utf8');
const backend=await fs.readFile(new URL('../supabase-client.js',import.meta.url),'utf8');
for(const [label,ok] of [
 ['profile controls_hint_seen boolean column',migration.toLowerCase().includes('add column if not exists controls_hint_seen boolean not null default false')],
 ['authenticated mark_controls_hint_seen RPC',migration.includes('create or replace function public.mark_controls_hint_seen()')&&migration.includes('grant execute on function public.mark_controls_hint_seen() to authenticated')],
 ['profile flag read from Supabase',backend.includes("select('controls_hint_seen')")],
 ['profile flag written through RPC',backend.includes("rpc('mark_controls_hint_seen')")]
])if(!ok)throw new Error('Cross-device controls hint wiring missing: '+label);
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
const beforeWalk=await first.evaluate(()=>{
 const scene=window.WordQuestGame?.scene?.getScenes?.(true)?.[0];
 return scene?.player?{x:scene.player.x,y:scene.player.y}:null;
});
const chosenRoute=await first.evaluate(()=>{
 const scene=window.WordQuestGame?.scene?.getScenes?.(true)?.[0];
 if(!scene?.player||!scene?.grid||!scene?.findRoadPath)return null;
 const start={x:scene.player.x,y:scene.player.y},candidates=[];
 // Pick the farthest connected road cell, so the test measures two seconds of real player motion.
 for(let y=7;y<53;y+=2)for(let x=7;x<73;x+=2){
  const gid=scene.grid[y*80+x];if(!scene.roadGids?.has(gid))continue;
  const path=scene.findRoadPath(start.x,start.y,(x+.5)*32,(y+.5)*32);
  if(path?.length<2)continue;
  const distance=path.reduce((sum,p,i)=>sum+(i?Math.hypot(p.x-path[i-1].x,p.y-path[i-1].y):0),0);
  if(distance>420)candidates.push({x:(x+.5)*32,y:(y+.5)*32,distance,points:path.length});
 }
 candidates.sort((a,b)=>b.distance-a.distance);
 const target=candidates[0];if(target)scene.startAutoWalkTo(target.x,target.y);
 return target||null;
});
if(!chosenRoute)throw new Error('No connected road route longer than 420px is available for the movement-hint test');
await first.waitForFunction(()=>{
 const scene=window.WordQuestGame?.scene?.getScenes?.(true)?.[0];
 return !!scene?.autoWalk;
},null,{timeout:5000});
await first.waitForFunction(()=>{
 const scene=window.WordQuestGame?.scene?.getScenes?.(true)?.[0];
 return !!scene?.controlsHintDismissed&&Number(scene.controlsHintMovingMs)>=2000;
},null,{timeout:10000});
await first.waitForTimeout(550);
const afterWalk=await first.evaluate((target)=>{
 const scene=window.WordQuestGame?.scene?.getScenes?.(true)?.[0];
 return{hidden:document.getElementById('controls-intro-hint').hidden,seen:localStorage.getItem('controlsHintSeen'),movementMs:scene?.controlsHintMovingMs,position:scene?.player?{x:scene.player.x,y:scene.player.y}:null,target};
},chosenRoute);
const walked=beforeWalk&&afterWalk.position&&Math.hypot(afterWalk.position.x-beforeWalk.x,afterWalk.position.y-beforeWalk.y)>20;
if(!walked||!afterWalk.hidden||afterWalk.seen!=='1'||afterWalk.movementMs<2000)throw new Error('Controls hint did not dismiss after 2 seconds of actual auto-walk movement: '+JSON.stringify({beforeWalk,afterWalk,walked}));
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
console.log(JSON.stringify({status:'passed',firstVisit:'hint shown',movement:'hidden after 2s of measured player movement along a reachable road path',secondVisit:'hidden with shared browser storage',touch:'joystick hint shown without keyboard icons'},null,2));

import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const base=process.env.WQ_BASE_URL||'http://127.0.0.1:4173/';
const sizes=[{width:1920,height:1080},{width:1366,height:768},{width:812,height:375},{width:667,height:375}];
const browser=await chromium.launch({headless:true});
const page=await browser.newPage();
const errors=[];
page.on('pageerror',e=>errors.push('pageerror: '+e.message));
await page.goto(base,{waitUntil:'domcontentloaded',timeout:30000});

await page.waitForFunction(()=>window.WordQuestGame&&window.WordQuestTest,{timeout:30000});
await page.waitForFunction(()=>['#world-map-open','#npc-collection-open','#wardrobe-open'].every(sel=>{const e=document.querySelector(sel),r=e?.getBoundingClientRect();return !!e&&!!r&&r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden';}),null,{timeout:15000});
await page.evaluate(()=>document.fonts?.ready);
await page.waitForTimeout(250);
const demoButton=page.locator('#demo-mode');
if(await demoButton.isVisible().catch(()=>false)){
 await demoButton.click();
 await page.waitForFunction(()=>document.getElementById('auth-screen')?.hidden===true,{timeout:5000});
}
// Screenshot the playable world, not the one-time account/avatar overlays.
await page.evaluate(()=>{
 for(const id of ['auth-screen','avatar-screen','code-screen','tutorial-panel']){
  const el=document.getElementById(id);if(el){el.hidden=true;el.style.display='none';}
 }
});

const mapResponse=await page.request.get(new URL('maps/village.json',base).toString());
if(!mapResponse.ok()) throw new Error('Could not load map JSON: '+mapResponse.status());
const map=await mapResponse.json();
const layer=name=>map.layers.find(x=>x.name===name)?.objects||[];
const spawn=layer('Spawn')[0];
const districts=layer('Districts');
const center=o=>({x:o.x+(o.width||0)/2,y:o.y+(o.height||0)/2});
const pick=(key)=>districts.find(o=>(o.properties||[]).find(p=>p.name==='key')?.value===key)||districts.find(o=>o.name===key);
const market=pick('market_town')||districts[0],school=pick('school_district')||districts[1],castle=pick('castle_hill')||districts[2],tech=pick('tech_park')||districts[3];
const marketProps=Object.fromEntries((market.properties||[]).map(p=>[p.name,p.value]));
const marketEntrance={x:Number(marketProps.entranceX),y:Number(marketProps.entranceY)};
const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const points=[
 {id:'north-coast',x:40.5*32,y:8*32},
 {id:'east-border',x:72.5*32,y:28*32},
 {id:'south-border',x:40.5*32,y:51*32},
 {id:'west-border',x:8*32,y:28*32},
 {id:'farm-field',x:32.5*32,y:8.5*32},
 {...spawn,id:'spawn'},
 {id:'market-road-halfway',...mid(spawn,marketEntrance)},
 {id:'tech-entrance',...center(tech)},
 {id:'castle-entrance',...center(castle)},
 {id:'between-school-office',...mid(center(school),center(pick('office_row')||school))}
];
const out='docs/screenshots';
await fs.mkdir(out,{recursive:true});
const report=[];
const spotReports=[];
// Regression target: wait for every dynamically loaded HUD action and inspect button + label geometry, not just the first two static controls.
const visibleSelectors=['.back-link','#hud-quest','#player-status','#minimap-panel','#minimap-canvas','.world-tools','#world-map-open','#npc-collection-open','#wardrobe-open'];
function intersects(a,b){return a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;}
for(const size of sizes){
 await page.setViewportSize({width:size.width,height:size.height});
 for(const point of points){
  await page.evaluate(p=>window.WordQuestTest.moveTo(p.x,p.y),point);
  await page.waitForTimeout(220);
  const spotAudit=await page.evaluate(()=>{
   const features=window.WordQuestTest.getVisibleWorldFeatures();
   const mini=document.querySelector('#minimap-panel');
   const s=mini?getComputedStyle(mini):null,r=mini?.getBoundingClientRect();
   const labels=window.WordQuestTest.getWorldLabelDiagnostics?.()||[];
   const visibleLabels=labels.filter(l=>l.visible);
   const ui=['.back-link','#hud-quest','#player-status','#minimap-panel','.world-tools','#tutorial-panel','#interaction-hint','#district-banner'].map(sel=>{const e=document.querySelector(sel);if(!e||getComputedStyle(e).display==='none'||e.hidden)return null;const b=e.getBoundingClientRect();return{left:b.left,top:b.top,right:b.right,bottom:b.bottom,selector:sel};}).filter(Boolean);
   const overlaps=[];for(const l of visibleLabels)for(const u of ui)if(l.rect.left<u.right-1&&l.rect.right>u.left+1&&l.rect.top<u.bottom-1&&l.rect.bottom>u.top+1)overlaps.push({label:l.text,hud:u.selector,rect:l.rect});
   const tutorial=document.querySelector('#tutorial-panel'),tr=tutorial&&!tutorial.hidden?(()=>{const b=tutorial.getBoundingClientRect();return{left:b.left,top:b.top,right:b.right,bottom:b.bottom};})():null;
   const player=window.WordQuestTest.getPlayerScreenRect?.()||null;
   const cameraTiles=window.WordQuestTest.getCameraTileView?.()||null;
   const tutorialCoversPlayer=!!(tr&&player&&tr.left<player.right&&tr.right>player.left&&tr.top<player.bottom&&tr.bottom>player.top);
   const primaryUi=ui.filter(u=>['.back-link','#hud-quest','#player-status','#minimap-panel','.world-tools','#tutorial-panel'].includes(u.selector));
   const uiOverlaps=[];for(let i=0;i<primaryUi.length;i++)for(let j=i+1;j<primaryUi.length;j++){const a=primaryUi[i],b=primaryUi[j];if(a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1)uiOverlaps.push([a.selector,b.selector]);}
   const playerLabelOverlaps=visibleLabels.filter(l=>player&&l.rect.left<player.right&&l.rect.right>player.left&&l.rect.top<player.bottom&&l.rect.bottom>player.top).map(l=>l.text);
   const bottomHud=document.querySelector('.hud-bottom-left'),bottomRect=bottomHud&&getComputedStyle(bottomHud).display!=='none'?(()=>{const b=bottomHud.getBoundingClientRect();return{left:b.left,top:b.top,right:b.right,bottom:b.bottom};})():null;
   const tutorialOverlapsBottomHud=!!(tr&&bottomRect&&tr.left<bottomRect.right&&tr.right>bottomRect.left&&tr.top<bottomRect.bottom&&tr.bottom>bottomRect.top);
   const clippedLabels=visibleLabels.filter(l=>l.rect.left<0||l.rect.top<0||l.rect.right>innerWidth||l.rect.bottom>innerHeight).map(l=>({text:l.text,rect:l.rect}));
   const objective=window.WordQuestTest.getObjectiveDiagnostics?.()||null;
   return{features,minimapVisible:!!r&&r.width>0&&r.height>0&&s?.display!=='none',minimapRect:r?{width:r.width,height:r.height}:null,cameraTiles,uiOverlaps,playerLabelOverlaps,overlaps,labels,visibleLabels:visibleLabels.map(l=>({text:l.text,rect:l.rect})),tutorialRect:tr,playerRect:player,tutorialCoversPlayer,tutorialOverlapsBottomHud,bottomRect,clippedLabels,objective};
  });
  if(!spotAudit.minimapVisible)errors.push(size.width+'x'+size.height+' '+point.id+': minimap not visible');
  const miniTarget=size.width>850?{width:160,height:120}:{width:120,height:90};
  if(!spotAudit.minimapRect||Math.abs(spotAudit.minimapRect.width-miniTarget.width)>1||Math.abs(spotAudit.minimapRect.height-miniTarget.height)>1)errors.push(size.width+'x'+size.height+' '+point.id+': minimap size incorrect '+JSON.stringify(spotAudit.minimapRect));
  const tileTarget=size.width>850?20:14;
  if(!spotAudit.cameraTiles||Math.abs(spotAudit.cameraTiles.width-tileTarget)>.3||spotAudit.cameraTiles.height<(size.width>850?10.5:6))errors.push(size.width+'x'+size.height+' '+point.id+': camera tile view incorrect '+JSON.stringify(spotAudit.cameraTiles));
  const minPlayerHeight=size.width>850?48:40;
  if(!spotAudit.playerRect||spotAudit.playerRect.bottom-spotAudit.playerRect.top<minPlayerHeight)errors.push(size.width+'x'+size.height+' '+point.id+': player sprite below '+minPlayerHeight+'px '+JSON.stringify(spotAudit.playerRect));
  if(spotAudit.uiOverlaps.length)errors.push(size.width+'x'+size.height+' '+point.id+': primary HUD elements overlap '+JSON.stringify(spotAudit.uiOverlaps));
  if(spotAudit.overlaps.length)errors.push(size.width+'x'+size.height+' '+point.id+': world labels overlap HUD '+JSON.stringify(spotAudit.overlaps));
  if(spotAudit.tutorialCoversPlayer)errors.push(size.width+'x'+size.height+' '+point.id+': tutorial covers player '+JSON.stringify({tutorial:spotAudit.tutorialRect,player:spotAudit.playerRect}));
  if(point.id==='market-road-halfway'&&spotAudit.playerLabelOverlaps.length)errors.push(size.width+'x'+size.height+' '+point.id+': a world label covers the player '+JSON.stringify(spotAudit.playerLabelOverlaps));
  if(spotAudit.tutorialOverlapsBottomHud)errors.push(size.width+'x'+size.height+' '+point.id+': tutorial overlaps bottom controls '+JSON.stringify({tutorial:spotAudit.tutorialRect,bottomHud:spotAudit.bottomRect}));
  if(spotAudit.clippedLabels.length)errors.push(size.width+'x'+size.height+' '+point.id+': world label is clipped '+JSON.stringify(spotAudit.clippedLabels));
  if(spotAudit.objective?.targetOnScreen&&spotAudit.objective?.arrowVisible)errors.push(size.width+'x'+size.height+' '+point.id+': objective arrow remains visible while target is on screen');
  if(spotAudit.objective&&spotAudit.objective.distanceTransform!=='none')errors.push(size.width+'x'+size.height+' '+point.id+': objective time label is rotated');
  spotReports.push({viewport:size,spot:point.id,spotAudit});
  await page.screenshot({path:path.join(out,'after-'+point.id+'-'+size.width+'x'+size.height+'.png')});
 }
 const hudLoadedShot=path.join(out,'after-hud-loaded-'+size.width+'x'+size.height+'.png');
 await page.screenshot({path:hudLoadedShot});
 // Tapping the minimap must open the full Vietnamese district view at readable text sizes.
 await page.locator('#minimap-canvas').click({position:{x:20,y:20}});
 await page.waitForFunction(()=>document.getElementById('world-map')?.hidden===false,{timeout:3000});
 const mapTextAudit=await page.locator('#zone-grid .zone-card b').evaluateAll(nodes=>nodes.map(el=>({text:el.textContent,size:parseFloat(getComputedStyle(el).fontSize)})));
 if(!mapTextAudit.length||mapTextAudit.some(x=>x.size<16))fail.push('full map district names are missing or below 16px: '+JSON.stringify(mapTextAudit));
 await page.locator('#world-map [data-world-close="world-map"]').click();
 // Help is available to demo and signed-in players through the profile menu.
 await page.locator('#profile-open').click();
 await page.waitForFunction(()=>document.getElementById('profile-menu')?.hidden===false,{timeout:3000});
 await page.locator('#controls-help-open').click();
 await page.waitForFunction(()=>document.getElementById('controls-guide-screen')?.hidden===false,{timeout:3000});
 const guideFont=await page.locator('#controls-guide-screen .controls-guide-body p').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
 if(guideFont<14)fail.push('controls guide text is below 14px');
 await page.locator('#controls-guide-close').click();


 const audit=await page.evaluate((selectors)=>{
  const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
  const visible=e=>{if(!e)return false;const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0;};
  const elements=Object.fromEntries(selectors.map(s=>[s,document.querySelector(s)]));
  const rects=Object.fromEntries(Object.entries(elements).map(([s,e])=>[s,e&&visible(e)?rect(e):null]));
  const style=e=>e?getComputedStyle(e):null;
  const quest=document.querySelector('.quest-toggle b');
  const mini=document.querySelector('#minimap-panel');
  const tools=document.querySelector('.world-tools');
  const mapBtn=document.querySelector('#world-map-open');
  const collectionBtn=document.querySelector('#npc-collection-open');
  const actionButtons=[...document.querySelectorAll('.world-tools button')].filter(visible);
  const rightColumn=document.querySelector('.hud-right-column');
  const rightChildren=[...(rightColumn?.children||[])].filter(visible);
  const textMetrics=actionButtons.map(btn=>{const b=rect(btn),labels=[...btn.querySelectorAll('span,b,small,strong')].filter(visible).map(el=>{const r=rect(el),cs=style(el);return{text:(el.textContent||'').trim(),rect:r,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,whiteSpace:cs.whiteSpace,outsideButton:r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1};});return{id:btn.id,text:(btn.textContent||'').trim(),rect:b,scrollWidth:btn.scrollWidth,clientWidth:btn.clientWidth,labels};});
  const stackRects=rightChildren.map(el=>({id:el.id||el.className,rect:rect(el)}));
  const hudRoots=['.hud-left-column','.hud-right-column','#player-status','#profile-menu','#minimap-panel','.world-tools','.hud-bottom-left','#interaction-hint','#objective-arrow','#district-banner','#tutorial-panel','.mobile-controls'];
  const allHudElements=[...new Set(hudRoots.flatMap(sel=>{const root=document.querySelector(sel);return root?[root,...root.querySelectorAll('*')]:[];}))].filter(visible);
  const allHudRects=allHudElements.map(el=>({selector:el.id?'#'+el.id:el.className||el.tagName,rect:rect(el),text:(el.textContent||'').trim().slice(0,80),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,hasText:(el.textContent||'').trim().length>0,position:style(el).position}));
  const allTextOverflow=allHudRects.filter(x=>x.hasText&&x.scrollWidth>x.clientWidth+1);
  const allOutsideViewport=allHudRects.filter(x=>x.rect.left<0||x.rect.top<0||x.rect.right>innerWidth+1||x.rect.bottom>innerHeight+1);
  const flowSelectors=['.hud-left-column','.hud-right-column','.back-link','#hud-quest','#player-status','#profile-menu','#minimap-panel','.world-tools','.world-tools button','.hud-bottom-left'];
  const absoluteHud=flowSelectors.map(sel=>{const el=document.querySelector(sel);return el&&visible(el)?{selector:sel,position:style(el).position}:null;}).filter(x=>x&&['absolute','fixed'].includes(x.position));
  const overlapPairs=[];for(let i=0;i<allHudElements.length;i++)for(let j=i+1;j<allHudElements.length;j++){const a=allHudElements[i],b=allHudElements[j];if(a.contains(b)||b.contains(a))continue;const ac=String(a.className||''),bc=String(b.className||'');if(ac.includes('mobile-controls')||bc.includes('mobile-controls'))continue;if((ac.includes('joystick-ring')&&bc.includes('joystick-knob'))||(ac.includes('joystick-knob')&&bc.includes('joystick-ring')))continue;const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();if(ra.left<rb.right-1&&ra.right>rb.left+1&&ra.top<rb.bottom-1&&ra.bottom>rb.top+1)overlapPairs.push({a:a.id||a.className||a.tagName,b:b.id||b.className||b.tagName,rectA:rect(a),rectB:rect(b)});}
  const labels=window.WordQuestTest?.getVisibleWorldLabelRects?.()??null;
  return {
   viewport:{width:innerWidth,height:innerHeight},
   rects,
   brandVisible:visible(document.querySelector('.brand-mark')),
   authVisible:visible(document.querySelector('#auth-screen')),
   topbarBackground:style(document.querySelector('.hud-top'))?.backgroundImage||'',
   quest:{text:quest?.textContent||'',fontSize:quest?parseFloat(style(quest).fontSize):null,textOverflow:quest?style(quest).textOverflow:null,scrollWidth:quest?.scrollWidth||0,clientWidth:quest?.clientWidth||0},
   minimap:{exists:!!mini,visible:visible(mini),rect:mini&&visible(mini)?rect(mini):null,canvas:!!document.querySelector('#minimap-canvas')},
   controls:{map:mapBtn&&visible(mapBtn)?rect(mapBtn):null,collection:collectionBtn&&visible(collectionBtn)?rect(collectionBtn):null,tools:tools&&visible(tools)?rect(tools):null,actionButtons:textMetrics,stackRects,allHudRects,allTextOverflow,allOutsideViewport,overlapPairs,absoluteHud,
    labelOverflow:textMetrics.some(b=>b.scrollWidth>b.clientWidth+1||b.labels.some(l=>l.scrollWidth>l.clientWidth+1||l.outsideButton))},
   worldLabels:labels
  };
 },visibleSelectors);
 const fail=[];
 if(audit.brandVisible)fail.push('large WORD QUEST / THE FIRST VILLAGE brand must be removed from gameplay');
 if(audit.authVisible)fail.push('auth/demo gate must be dismissed before gameplay screenshots are captured');
 if(audit.topbarBackground&&audit.topbarBackground!=='none')fail.push('top HUD still has a background gradient');
 for(const s of visibleSelectors){if(!audit.rects[s])fail.push('required HUD element missing/hidden: '+s);}
 if(audit.rects['.back-link']&&audit.rects['#hud-quest']&&intersects(audit.rects['.back-link'],audit.rects['#hud-quest']))fail.push('back button overlaps quest chip');
 if(audit.minimap.exists&&!audit.minimap.visible)fail.push('minimap is not visible');
 if(audit.minimap.visible&&audit.rects['#player-status']&&audit.minimap.rect.top<audit.rects['#player-status'].bottom-1)fail.push('minimap overlaps player badge / not below it');
 if(audit.minimap.visible&&audit.controls.tools&&audit.controls.tools.top<audit.minimap.rect.bottom-1)fail.push('Map/Collection row overlaps minimap / not below it');
 if(audit.controls.map&&audit.controls.collection&&intersects(audit.controls.map,audit.controls.collection))fail.push('Map and Collection buttons overlap');
 const action=audit.controls.actionButtons||[];
 for(let i=0;i<action.length;i++)for(let j=i+1;j<action.length;j++)if(intersects(action[i].rect,action[j].rect))fail.push('action buttons overlap: '+action[i].id+' / '+action[j].id);
 const stack=audit.controls.stackRects||[];for(let i=0;i<stack.length;i++)for(let j=i+1;j<stack.length;j++)if(intersects(stack[i].rect,stack[j].rect))fail.push('right HUD stack overlaps: '+stack[i].id+' / '+stack[j].id);
 if(audit.controls.tools&&action.some(b=>b.rect.left<audit.controls.tools.left-1||b.rect.top<audit.controls.tools.top-1||b.rect.right>audit.controls.tools.right+1||b.rect.bottom>audit.controls.tools.bottom+1))fail.push('action button escapes the world-tools flex container');
 if(action.length!==3)fail.push('expected all 3 actions after HUD load, found '+action.length);
 for(const b of action){if(Math.abs(b.rect.width-44)>1||Math.abs(b.rect.height-44)>1)fail.push('action button is not 44x44: '+b.id+' '+JSON.stringify(b.rect));}
 if(audit.controls.labelOverflow)fail.push('action button label/text descendant overflows its button');
 if(audit.controls.allTextOverflow?.length)fail.push('HUD text descendants overflow: '+JSON.stringify(audit.controls.allTextOverflow));
 if(audit.controls.overlapPairs?.length)fail.push('HUD sibling elements overlap: '+JSON.stringify(audit.controls.overlapPairs));
 if(audit.controls.absoluteHud?.length)fail.push('HUD layout child still uses absolute/fixed positioning: '+JSON.stringify(audit.controls.absoluteHud));
 if(audit.controls.allOutsideViewport?.length)fail.push('HUD elements/text descendants outside viewport: '+JSON.stringify(audit.controls.allOutsideViewport));
 if(audit.quest.textOverflow==='ellipsis'||audit.quest.scrollWidth>audit.quest.clientWidth+2)fail.push('quest text is truncated instead of wrapping/shortening');
 if(audit.quest.fontSize!==null&&audit.quest.fontSize<14)fail.push('quest text is below 14px');
 if(!Array.isArray(audit.worldLabels))fail.push('runtime does not expose world-label rectangles for HUD occlusion testing');
 else for(const label of audit.worldLabels){for(const key of ['.back-link','#hud-quest','#player-status','#minimap-panel','.world-tools']){const r=audit.rects[key];if(r&&intersects(label,r))fail.push('world label overlaps '+key+': '+label.text);}}
 for(const [s,r] of Object.entries(audit.rects)){if(r&&(r.left<0||r.top<0||r.right>size.width+1||r.bottom>size.height+1))fail.push('HUD element clipped outside viewport: '+s);}
 report.push({viewport:size,fail,audit});
}
await fs.writeFile(path.join(out,'layout-report.json'),JSON.stringify({errors,spotReports,report},null,2));
await browser.close();
for(const item of report)for(const message of item.fail)errors.push(item.viewport.width+'x'+item.viewport.height+': '+message);
if(errors.length){console.error('HUD_LAYOUT_FAILURES');for(const e of errors)console.error(' - '+e);console.error('Report: '+path.join(out,'layout-report.json'));process.exit(1);}
console.log(JSON.stringify({status:'passed',viewports:sizes.length,screenshots:points.length*sizes.length,report:path.join(out,'layout-report.json')}));

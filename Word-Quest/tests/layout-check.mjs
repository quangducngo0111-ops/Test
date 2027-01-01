import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
const base=process.env.WQ_BASE_URL||'http://127.0.0.1:4173/';
const prefix=process.env.WQ_SCREENSHOT_PREFIX||'before';
const sizes=[{width:1920,height:1080},{width:1366,height:768},{width:812,height:375},{width:667,height:375}];
const actionIds=['world-map-open','npc-collection-open','wardrobe-open'];
const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:sizes[0]});
const failures=[],reports=[];
page.on('pageerror',e=>failures.push('pageerror: '+e.message));
await page.goto(base,{waitUntil:'domcontentloaded',timeout:30000});
await page.waitForFunction(()=>Boolean(window.WordQuestGame&&window.WordQuestTest),null,{timeout:30000});
if(await page.locator('#demo-mode').isVisible().catch(()=>false)){
 await page.locator('#demo-mode').click();
 await page.waitForFunction(()=>document.getElementById('auth-screen')?.hidden===true,{timeout:5000});
}
const avatarSave=page.locator('#avatar-save');
if(await avatarSave.isVisible().catch(()=>false)){
 await avatarSave.click();
 await page.waitForFunction(()=>document.getElementById('avatar-screen')?.hidden===true,{timeout:5000});
}
await page.evaluate(()=>document.getElementById('tutorial-panel')?.setAttribute('hidden',''));
await page.waitForFunction(ids=>ids.every(id=>{const e=document.getElementById(id);if(!e||e.hidden||e.disabled)return false;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden';}),actionIds,{timeout:30000});
await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
const response=await page.request.get(new URL('maps/village.json',base).toString());
if(!response.ok())throw new Error('Could not load map JSON: '+response.status());
const map=await response.json(),w=map.width,h=map.height,grid=map.layers.find(x=>x.name==='Ground')?.data||[];
if(w!==80||h!==60)throw new Error('Unexpected map dimensions '+w+'x'+h);
const spawn=map.layers.find(x=>x.name==='Spawn')?.objects?.[0];if(!spawn)throw new Error('Missing Spawn');
const farm=[];for(let y=6;y<h-6;y++)for(let x=6;x<w-6;x++){const gid=grid[y*w+x];if(gid===10||(gid>=69&&gid<=84))farm.push({x,y});}
if(!farm.length)throw new Error('No interior farmland tiles found');
const farmPoint={x:(farm.reduce((n,p)=>n+p.x,0)/farm.length+.5)*32,y:(farm.reduce((n,p)=>n+p.y,0)/farm.length+.5)*32};
const points=[
 {id:'north-coast',x:40.5*32,y:7.5*32},{id:'east-cliff',x:72.5*32,y:30*32},
 {id:'south-forest',x:40.5*32,y:52.5*32},{id:'west-coast',x:7.5*32,y:30*32},
 {id:'farm-field',...farmPoint},{id:'spawn',x:spawn.x,y:spawn.y}
];
const out='docs/screenshots';await fs.mkdir(out,{recursive:true});
async function shotOnce(name){const file=path.join(out,name);try{await fs.access(file)}catch{await page.screenshot({path:file})}}
for(const size of sizes){
 await page.setViewportSize(size);await page.waitForTimeout(120);
 const audit=await page.evaluate(ids=>{
  const visible=e=>{if(!e||e.hidden)return false;const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)!==0&&r.width>0&&r.height>0};
  const rect=e=>{const r=e.getBoundingClientRect();return{left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};
  const roots=[document.querySelector('#hud-top'),document.querySelector('.mobile-controls'),document.querySelector('.interaction-hint'),document.querySelector('.objective-arrow')].filter(visible);
  const els=[...new Set(roots.flatMap(root=>[root,...root.querySelectorAll('*')]))].filter(visible);
  const layoutContainers=new Set([document.querySelector('#hud-top'),document.querySelector('.mobile-controls')]);
  const nodes=els.filter(el=>!layoutContainers.has(el)).map((el,i)=>({i,el,id:el.id||'',tag:el.tagName.toLowerCase(),text:(el.innerText||el.textContent||'').trim().slice(0,70),r:rect(el)}));
  const outside=nodes.filter(n=>n.r.left<-.5||n.r.top<-.5||n.r.right>innerWidth+.5||n.r.bottom>innerHeight+.5).map(n=>({id:n.id,tag:n.tag,text:n.text,r:n.r}));
  const overlaps=[];for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const a=nodes[i],b=nodes[j];if(a.el.contains(b.el)||b.el.contains(a.el))continue;const intentionalJoystickLayer=(a.el.classList.contains('joystick-ring')&&b.el.classList.contains('joystick-knob'))||(b.el.classList.contains('joystick-ring')&&a.el.classList.contains('joystick-knob'));if(intentionalJoystickLayer)continue;if(a.r.left<b.r.right-1&&a.r.right>b.r.left+1&&a.r.top<b.r.bottom-1&&a.r.bottom>b.r.top+1)overlaps.push({a:{id:a.id,tag:a.tag,text:a.text,r:a.r},b:{id:b.id,tag:b.tag,text:b.text,r:b.r}})}
  const textIssues=[];
  for(const el of els){
   if(!Array.from(el.childNodes||[]).some(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim()))continue;
   const range=document.createRange();range.selectNodeContents(el);
   const b=el.closest('button');
   for(const r of Array.from(range.getClientRects()).filter(r=>r.width>0&&r.height>0)){
    const rr={left:r.left,top:r.top,right:r.right,bottom:r.bottom};
    if(b&&b!==el){const br=b.getBoundingClientRect();if(rr.left<br.left-2||rr.top<br.top-2||rr.right>br.right+2||rr.bottom>br.bottom+2)textIssues.push({kind:'text-outside-button',button:b.id,text:el.textContent.trim(),rect:rr,buttonRect:rect(b)})}
    if(rr.left<-.5||rr.top<-.5||rr.right>innerWidth+.5||rr.bottom>innerHeight+.5)textIssues.push({kind:'text-outside-viewport',text:el.textContent.trim(),rect:rr});
   }
   const cs=getComputedStyle(el);if(cs.display!=='inline'&&el.clientWidth>0&&el.scrollWidth>el.clientWidth+1)textIssues.push({kind:'scroll-overflow',id:el.id,text:el.textContent.trim().slice(0,70),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth});
  }
  const box=e=>e&&visible(e)?rect(e):null,rr=e=>e?getComputedStyle(e):null;
  const column=document.querySelector('.hud-right-column'),mini=document.querySelector('#minimap-panel'),status=document.querySelector('#player-status'),tools=document.querySelector('.world-tools');
  const topLayout=document.querySelector('#hud-top');
  const absoluteElements=topLayout?[...topLayout.querySelectorAll('*')].filter(el=>visible(el)&&['absolute','fixed'].includes(getComputedStyle(el).position)).map(el=>({id:el.id||'',className:typeof el.className==='string'?el.className:'',position:getComputedStyle(el).position,rect:rect(el)})):[];
  return{
   column:box(column)?{rect:box(column),display:rr(column).display,direction:rr(column).flexDirection,gap:rr(column).rowGap,align:rr(column).alignItems}:null,
   status:box(status),minimap:box(mini),
   tools:box(tools)?{rect:box(tools),display:rr(tools).display,wrap:rr(tools).flexWrap,gap:rr(tools).columnGap}:null,
   buttons:ids.map(id=>document.getElementById(id)).filter(visible).map(b=>({id:b.id,rect:rect(b),title:b.title,aria:b.getAttribute('aria-label')})),
   absoluteElements,outside,overlaps,textIssues,missing:ids.filter(id=>!document.getElementById(id))
  };
 },actionIds);
 const local=[];
 if(audit.missing.length)local.push('Missing action button(s): '+audit.missing.join(', '));
 if(!audit.column||audit.column.display!=='flex'||audit.column.direction!=='column')local.push('Top-right must be one flex column');
 if(audit.column&&Math.abs(parseFloat(audit.column.gap)-12)>1)local.push('Top-right column gap must be 12px');
 if(audit.column&&audit.column.rect.right>size.width-15)local.push('Top-right column must keep 16px right margin');
 if(audit.status&&audit.minimap&&audit.minimap.top<audit.status.bottom+10)local.push('Minimap overlaps player badge / has less than 12px gap');
 if(audit.minimap&&audit.tools&&audit.tools.rect.top<audit.minimap.bottom+10)local.push('Action row overlaps minimap / has less than 12px gap');
 if(!audit.tools||audit.tools.display!=='flex'||audit.tools.wrap!=='wrap')local.push('Action buttons must use a wrapping flex row');
 if(audit.tools&&Math.abs(parseFloat(audit.tools.gap)-8)>1)local.push('Action row gap must be 8px');
 for(const b of audit.buttons){if(Math.abs(b.rect.width-44)>1||Math.abs(b.rect.height-44)>1)local.push(b.id+' is not 44x44px');if(!b.title||!b.aria)local.push(b.id+' is missing its tooltip or accessible label')}
 for(const n of audit.absoluteElements)local.push('HUD child uses absolute/fixed positioning: '+n.id+' '+n.className);
 for(const n of audit.outside)local.push('HUD element outside viewport: '+n.id+' '+JSON.stringify(n.r));
 for(const n of audit.overlaps)local.push('HUD overlap: '+n.a.id+'/'+n.a.text+' overlaps '+n.b.id+'/'+n.b.text);
 for(const n of audit.textIssues)local.push(n.kind+': '+(n.button||n.id||n.text));
 reports.push({viewport:size,audit,failures:local});failures.push(...local.map(s=>size.width+'x'+size.height+': '+s));
 await shotOnce(prefix+'-hud-loaded-'+size.width+'x'+size.height+'.png');
 // Exercise the profile menu at every viewport. Demo mode normally hides the
 // profile control, so reveal only that trigger for this focused layout check.
 await page.evaluate(()=>{const b=document.getElementById('profile-open');if(b)b.hidden=false;});
 await page.locator('#profile-open').click();
 await page.waitForFunction(()=>document.getElementById('profile-menu')?.hidden===false,{timeout:3000});
 const profileAudit=await page.evaluate(()=>{
  const m=document.getElementById('profile-menu'),g=document.getElementById('controls-guide'),mini=document.getElementById('minimap-panel'),trigger=document.getElementById('profile-open');
  const rect=e=>{const b=e.getBoundingClientRect();return{left:b.left,top:b.top,right:b.right,bottom:b.bottom,width:b.width,height:b.height};};
  const buttons=Array.from(m.querySelectorAll('button')).map(b=>({id:b.id,rect:rect(b),scrollWidth:b.scrollWidth,clientWidth:b.clientWidth,text:b.innerText}));
  return{menu:rect(m),minimap:rect(mini),trigger:rect(trigger),viewport:{width:innerWidth,height:innerHeight},buttons,guideHidden:g?.hidden};
 });
 if(profileAudit.menu.left<0||profileAudit.menu.right>size.width||profileAudit.menu.bottom>size.height)failures.push(size.width+'x'+size.height+': profile menu outside viewport '+JSON.stringify(profileAudit.menu));
 if(profileAudit.minimap.top<profileAudit.menu.bottom+11)failures.push(size.width+'x'+size.height+': profile menu does not reflow the minimap '+JSON.stringify({menu:profileAudit.menu,minimap:profileAudit.minimap}));
 if(profileAudit.trigger.left<0||profileAudit.trigger.right>size.width)failures.push(size.width+'x'+size.height+': profile menu trigger outside viewport');
 for(const b of profileAudit.buttons)if(b.rect.left<0||b.rect.right>size.width||b.scrollWidth>b.clientWidth+1)failures.push(size.width+'x'+size.height+': profile menu text overflow '+b.id);
 await page.locator('#controls-help-open').click();
 await page.waitForFunction(()=>document.getElementById('controls-guide')?.hidden===false,{timeout:3000});
 await page.keyboard.press('Escape');
 await page.waitForFunction(()=>document.getElementById('controls-guide')?.hidden===true&&document.getElementById('profile-menu')?.hidden===true,{timeout:3000});
 for(const p of points){await page.evaluate(p=>window.WordQuestTest.moveTo(p.x,p.y),p);await page.waitForTimeout(260);await shotOnce(prefix+'-'+p.id+'-'+size.width+'x'+size.height+'.png')}
}
await fs.writeFile(path.join(out,'layout-regression-'+prefix+'.json'),JSON.stringify({prefix,reports,failures},null,2));
await browser.close();
if(failures.length){console.error('HUD_LAYOUT_FAILURES');for(const f of [...new Set(failures)])console.error(' - '+f);console.error('Original test omitted #wardrobe-open and never measured text descendants against their owning buttons.');process.exit(1)}
console.log(JSON.stringify({status:'passed',viewports:sizes.length,points:points.map(p=>p.id),screenshots:sizes.length*(points.length+1),prefix}));

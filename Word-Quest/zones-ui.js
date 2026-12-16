(()=>{'use strict';
const $=id=>document.getElementById(id),map=$('world-map'),collection=$('npc-collection');
const icons={market_town:'🛍️',supermarket_street:'🥗',hospital_quarter:'🏥',school_district:'🏫',harbour_airport:'✈️',green_valley:'🌳',tech_park:'💻',office_row:'🏢'};
const FALLBACK_ZONES=[
 {key:'market_town',title:'Market Town',label:'Phố chợ',topic:'Shopping'},
 {key:'supermarket_street',title:'Supermarket Street',label:'Phố siêu thị',topic:'Food'},
 {key:'hospital_quarter',title:'Hospital Quarter',label:'Khu bệnh viện',topic:'Health'},
 {key:'school_district',title:'School District',label:'Khu trường học',topic:'Education'},
 {key:'harbour_airport',title:'Harbour & Airport',label:'Cảng và sân bay',topic:'Travel'},
 {key:'green_valley',title:'Green Valley',label:'Thung lũng xanh',topic:'Environment'},
 {key:'tech_park',title:'Tech Park',label:'Công viên công nghệ',topic:'Technology'},
 {key:'office_row',title:'Office Row',label:'Khu văn phòng',topic:'Work'}
];
let unlocked=['market_town'],current='village';
const backend=()=>window.WordQuestBackend;
function show(el,on){if(el)el.hidden=!on}
function renderMap(){
 const grid=$('zone-grid');if(!grid)return;const zones=window.WordQuestTravel?.zones?.length?window.WordQuestTravel.zones:FALLBACK_ZONES;
 grid.replaceChildren();
 zones.forEach(z=>{
  const isUnlocked=unlocked.includes(z.key);const b=document.createElement('button');b.className='zone-card'+(current===z.key?' current':'')+(!isUnlocked?' locked':'');b.type='button';b.disabled=!isUnlocked;
  const icon=document.createElement('span');icon.className='zone-icon';icon.textContent=icons[z.key]||'🗺️';
  const body=document.createElement('span');const title=document.createElement('b');title.textContent=z.title;const sub=document.createElement('small');sub.textContent=z.topic.toUpperCase()+' · '+(current===z.key?'ĐANG Ở ĐÂY':(isUnlocked?'ĐÃ MỞ KHÓA':'🔒 CHƯA MỞ KHÓA'));body.append(title,sub);b.append(icon,body);
  b.addEventListener('click',()=>{window.WordQuestTravel?.go(z.key);show(map,false)});grid.append(b);
 });
 const p=document.createElement('p');p.className='npc-empty';p.textContent='Đã mở '+unlocked.length+'/'+zones.length+' khu vực. Hãy tìm và đi qua các cổng dịch chuyển trong làng để khám phá thêm.';grid.append(p);
}
async function loadUnlocked(){
 try{const rows=await backend()?.getUnlockedZones?.();if(Array.isArray(rows)&&rows.length)unlocked=Array.from(new Set(['market_town',...rows]));else if(Array.isArray(rows))unlocked=['market_town']}catch(e){console.warn(e)}
 renderMap();
}
function openCollection(){
 show(collection,true);const list=$('npc-collection-list'),progress=$('npc-collection-progress');
 list.innerHTML='<div class="npc-empty">Đang tải bộ sưu tập...</div>';
 backend()?.getNpcCollection?.().then(data=>{
  const items=data.items||[];const discovered=items.filter(x=>x.discovered_at);
  progress.textContent=discovered.length+' / '+items.length+' cư dân đã khám phá · Hoàn thành quiz để nhận thưởng một lần.';
  list.replaceChildren();
  items.forEach(x=>{
   const row=document.createElement('div');row.className='npc-entry'+(x.discovered_at?'':' locked');
   const emoji=document.createElement('span');emoji.className='npc-emoji';emoji.textContent=x.discovered_at?x.emoji:'❔';
   const body=document.createElement('span'),name=document.createElement('b'),detail=document.createElement('small');
   name.textContent=x.discovered_at?x.display_name:'Cư dân bí ẩn';detail.textContent=x.discovered_at?(x.topic.toUpperCase()+' · '+x.personality):'Hãy đến khu vực và hoàn thành thử thách.';
   body.append(name,detail);row.append(emoji,body);if(x.discovered_at){const tick=document.createElement('span');tick.className='npc-check';tick.textContent='✓';row.append(tick)}list.append(row);
  });
 }).catch(err=>{progress.textContent='Chưa thể tải dữ liệu.';list.innerHTML='<div class="npc-empty">Cần đăng nhập và kết nối Supabase để lưu bộ sưu tập NPC.</div>';});
}
$('world-map-open')?.addEventListener('click',()=>{renderMap();show(map,true)});
$('npc-collection-open')?.addEventListener('click',openCollection);
document.querySelectorAll('[data-world-close]').forEach(b=>b.addEventListener('click',()=>show($(b.dataset.worldClose),false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){show(map,false);show(collection,false)}});
window.addEventListener('wq-zone-change',e=>{current=e.detail?.key||'village';if(current!=='village'&&!unlocked.includes(current)){unlocked.push(current);Promise.resolve(backend()?.recordZoneVisit?.(current)).catch(()=>{});}renderMap()});
window.addEventListener('wq-npc-discovered',()=>{if(!collection.hidden)openCollection()});
window.addEventListener('wq-backend-ready',loadUnlocked);loadUnlocked();
})();
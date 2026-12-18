/* Word Quest · compact continuous overworld, road-based navigation and HUD-safe labels. */
const P:any=(window as any).Phaser;
const $=(id:string):HTMLElement|null=>document.getElementById(id);
const touch={x:0,y:0,action:false};
let game:any;
const CONFIG:any=Object.assign({title:'Word Quest',tileSize:32,walkSpeed:150,worldWidth:80,worldHeight:60,desktopTilesWide:20,mobileTilesWide:14,roadGids:[2,3,4,5,6,7,8,9,10,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80],nearestDistrictMaxSeconds:6,farthestDistrictMaxSeconds:20},(window as any).WQ_WORLD_CONFIG||{});
const ROAD_COLORS=[0xc9a45d,0xc46f4d,0x4d9aab,0x8a9f4e,0x7868ad,0xb77998,0x6595bf,0xb28a4f];
function toast(s:string):void{const e=$('toast');if(e){e.textContent=s;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2200);}}
function objectLayerObjects(map:any,name:string):any[]{const layer=map.getObjectLayer(name);if(!layer||!Array.isArray(layer.objects))throw new Error('Bản đồ thiếu object layer "'+name+'".');return layer.objects;}
function loadingError(s:string):void{const e=$('loading-cover'),l=e?.querySelector('small');if(l)l.textContent=s;const b=$('loading-retry') as HTMLButtonElement|null;if(b)b.hidden=false;}
function talk(n:any):void{const b=(window as any).WordQuestBackend;if(b?.isReady()){b.openNpcQuiz(String(n.topic),n.name,n.npcKey||'',n.description||'');return;}const set=(id:string,v:string)=>{const e=$(id);if(e)e.textContent=v;};set('dialog-title',n.name);set('dialog-icon',n.emoji||'🧑‍🎓');set('dialog-topic','Chủ đề · '+String(n.topic).toUpperCase());set('dialog-text',(n.role||'Cư dân')+' · '+(n.description||'')+' Hãy cấu hình Supabase để mở quiz và lưu coin.');$('dialog')?.removeAttribute('hidden');}
function canvas(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void):HTMLCanvasElement{const a=document.createElement('canvas');a.width=w;a.height=h;const c=a.getContext('2d');if(!c)throw Error('Canvas unavailable');c.imageSmoothingEnabled=false;draw(c);return a;}
function tiles():HTMLCanvasElement{
 return canvas(512,224,c=>{
  const bases=['#79b96b','#c4b185','#d9a75d','#c77b58','#579aaa','#92a957','#8270b4','#bd7e9a','#719dc5','#b89554','#315e3e','#2d7183','#68715f','#a98b5d','#8bb86a','#c5c0a4'];
  bases.forEach((v,i)=>{
   const x=(i%16)*32,y=Math.floor(i/16)*32;
   c.fillStyle=v;c.fillRect(x,y,32,32);
   if(i===0||i===14){c.fillStyle='#ffffff18';for(let k=0;k<7;k++)c.fillRect(x+(k*13)%29,y+(k*7)%29,2,2);}
   if(i===1||i>=13&&i<=15){c.strokeStyle='#5b503344';c.lineWidth=1;c.strokeRect(x+1,y+1,30,30);c.beginPath();c.moveTo(x,y+16);c.lineTo(x+32,y+16);c.moveTo(x+16,y);c.lineTo(x+16,y+32);c.stroke();}
   if(i>=2&&i<=9){c.fillStyle='#f8e3a744';c.fillRect(x+2,y+2,28,28);c.fillStyle=v;c.fillRect(x+5,y+5,22,22);c.fillStyle='#fff7d4aa';c.fillRect(x+15,y+2,2,28);c.fillStyle='#453c2733';c.fillRect(x+2,y+2,2,28);c.fillRect(x+28,y+2,2,28);}
   if(i===10){c.fillStyle='#193e2d';for(let k=0;k<5;k++){c.beginPath();c.arc(x+5+k*7,y+9+(k%2)*6,7,0,Math.PI*2);c.fill();}}
   if(i===11)drawWaterTile(c,x,y,0);
   if(i===12){c.fillStyle='#879080';c.fillRect(x+3,y+14,26,16);c.fillStyle='#a7b09a';c.fillRect(x+8,y+5,18,12);}
  });
  // 16 cardinal-mask shoreline autotiles (GID 17-32).
  for(let mask=0;mask<16;mask++){
   const x=(mask%16)*32,y=32;c.fillStyle='#d9c69b';c.fillRect(x,y,32,32);
   c.fillStyle='#c6ad7c';for(let k=0;k<5;k++)c.fillRect(x+3+(k*7)%25,y+4+(k*11)%24,2,2);
   const edge=(bit:number)=>Boolean(mask&bit);c.strokeStyle='#f8e9c6';c.lineWidth=3;c.lineCap='round';
   if(edge(1)){c.beginPath();c.moveTo(x+2,y+4);c.quadraticCurveTo(x+15,y+7,x+30,y+3);c.stroke();}
   if(edge(2)){c.beginPath();c.moveTo(x+28,y+2);c.quadraticCurveTo(x+25,y+15,x+29,y+30);c.stroke();}
   if(edge(4)){c.beginPath();c.moveTo(x+2,y+28);c.quadraticCurveTo(x+16,y+24,x+30,y+29);c.stroke();}
   if(edge(8)){c.beginPath();c.moveTo(x+3,y+2);c.quadraticCurveTo(x+7,y+16,x+2,y+30);c.stroke();}
   c.strokeStyle='#8bd0c7';c.lineWidth=1.5;
   if(edge(1)){c.beginPath();c.moveTo(x+4,y+7);c.quadraticCurveTo(x+15,y+10,x+27,y+6);c.stroke();}
   if(edge(2)){c.beginPath();c.moveTo(x+25,y+5);c.quadraticCurveTo(x+22,y+15,x+26,y+27);c.stroke();}
   if(edge(4)){c.beginPath();c.moveTo(x+4,y+25);c.quadraticCurveTo(x+15,y+22,x+27,y+26);c.stroke();}
   if(edge(8)){c.beginPath();c.moveTo(x+6,y+4);c.quadraticCurveTo(x+9,y+16,x+5,y+27);c.stroke();}
  }
  // 16 rugged cliff-face autotiles (GID 33-48), without a square stone-grid pattern.
  for(let mask=0;mask<16;mask++){
   const x=(mask%16)*32,y=64;
   c.fillStyle='#596762';c.fillRect(x,y,32,32);
   c.fillStyle='#718079';c.fillRect(x,y,32,32);
   // Irregular rock slabs, lightly varied by mask so neighboring tiles do not repeat as identical bricks.
   const rockTones=['#9aa49a','#858f87','#a9b0a4','#7d8983'];
   for(let k=0;k<4;k++){
    const px=x+3+((mask*5+k*11)%22),py=y+4+((mask*7+k*9)%21),rw=6+((mask+k*3)%8),rh=4+((mask*2+k)%6);
    c.fillStyle=rockTones[(mask+k)%rockTones.length];c.beginPath();
    c.moveTo(px,py+2);c.lineTo(px+2,py);c.lineTo(px+rw-2,py+1);c.lineTo(px+rw,py+rh-1);c.lineTo(px+rw-3,py+rh);c.lineTo(px+1,py+rh-2);c.closePath();c.fill();
   }
   c.strokeStyle='#414e49';c.lineWidth=1.5;c.lineCap='round';
   c.beginPath();c.moveTo(x+7,y+5);c.lineTo(x+11,y+9);c.lineTo(x+9,y+13);c.lineTo(x+14,y+17);c.stroke();
   c.beginPath();c.moveTo(x+22,y+18);c.lineTo(x+18,y+22);c.lineTo(x+21,y+27);c.stroke();
   c.strokeStyle='#bac2b2';c.lineWidth=1;
   c.beginPath();c.moveTo(x+4,y+15);c.quadraticCurveTo(x+13,y+12,x+25,y+15);c.stroke();
   // Inner land-facing edge: a visible drop with a broken highlight, aligned to the six-tile collision band.
   if(mask&8){
    c.fillStyle='#293a37';c.beginPath();c.moveTo(x,y);c.lineTo(x+7,y+2);c.lineTo(x+5,y+10);c.lineTo(x+8,y+18);c.lineTo(x+5,y+25);c.lineTo(x+7,y+32);c.lineTo(x,y+32);c.closePath();c.fill();
    c.strokeStyle='#c1c5ae';c.lineWidth=2;c.beginPath();c.moveTo(x+8,y+1);c.lineTo(x+6,y+9);c.lineTo(x+9,y+17);c.lineTo(x+6,y+24);c.lineTo(x+8,y+31);c.stroke();
    c.fillStyle='#3d4d48';c.fillRect(x+1,y+2,3,28);
   }
   if(mask&1){c.strokeStyle='#b7c0b0';c.lineWidth=2;c.beginPath();c.moveTo(x+2,y+3);c.lineTo(x+9,y+1);c.lineTo(x+18,y+4);c.lineTo(x+29,y+2);c.stroke();}
   if(mask&2){c.strokeStyle='#303f3b';c.lineWidth=3;c.beginPath();c.moveTo(x+29,y+2);c.lineTo(x+27,y+11);c.lineTo(x+30,y+21);c.lineTo(x+28,y+30);c.stroke();}
   if(mask&4){c.strokeStyle='#3b4944';c.lineWidth=3;c.beginPath();c.moveTo(x+1,y+29);c.lineTo(x+11,y+27);c.lineTo(x+21,y+30);c.lineTo(x+31,y+28);c.stroke();}
  }
  // 16 farmland blob autotiles (GID 49-64): soil, furrows, crops.
  for(let mask=0;mask<16;mask++){
   const x=(mask%16)*32,y=96;c.fillStyle='#987044';c.fillRect(x,y,32,32);c.fillStyle='#805b36';c.fillRect(x+1,y+1,30,30);
   c.strokeStyle='#d4ae72';c.lineWidth=2;
   for(let k=0;k<3;k++){const xx=x+6+k*10;c.beginPath();c.moveTo(xx,y+2);c.quadraticCurveTo(xx-2,y+16,xx+1,y+30);c.stroke();}
   const colors=['#83a956','#d4b34e','#6b984c','#c58b45'];c.fillStyle=colors[(mask+Math.floor(x/32))%colors.length];
   for(let k=0;k<7;k++){const xx=x+5+(k*7)%22,yy=y+5+(k*11)%21;c.fillRect(xx,yy,2,4);c.fillRect(xx-1,yy+1,4,2);}
   // Exposed field edges get a tiny wooden rail and fence posts; joined plots keep furrow continuity.
   c.strokeStyle='#8c683e';c.lineWidth=2;c.fillStyle='#d0a56a';
   if(!(mask&1)){c.beginPath();c.moveTo(x+2,y+3);c.lineTo(x+30,y+3);c.stroke();for(let px=x+5;px<x+31;px+=10)c.fillRect(px,y,2,6);}
   if(!(mask&2)){c.beginPath();c.moveTo(x+29,y+2);c.lineTo(x+29,y+30);c.stroke();for(let py=y+5;py<y+31;py+=10)c.fillRect(x+26,py,6,2);}
   if(!(mask&4)){c.beginPath();c.moveTo(x+2,y+29);c.lineTo(x+30,y+29);c.stroke();for(let px=x+5;px<x+31;px+=10)c.fillRect(px,y+26,2,6);}
   if(!(mask&8)){c.beginPath();c.moveTo(x+3,y+2);c.lineTo(x+3,y+30);c.stroke();for(let py=y+5;py<y+31;py+=10)c.fillRect(x,py,6,2);}
  }
  // 16 dirt-road autotiles (GID 65-80), cardinal mask order N/E/S/W.
  // Soft verge and irregular road shoulders prevent rectangular grass-to-dirt cuts.
  for(let mask=0;mask<16;mask++){
   const x=(mask%16)*32,y=128;
   c.fillStyle='#6f995b';c.fillRect(x,y,32,32);
   c.fillStyle='#83a96a';c.fillRect(x+1,y+1,30,30);
   c.fillStyle='#b79561';c.beginPath();c.arc(x+16,y+16,8,0,Math.PI*2);c.fill();
   c.fillStyle='#c8a878';c.beginPath();c.arc(x+16,y+16,6.3,0,Math.PI*2);c.fill();
   c.fillStyle='#a37d4d';
   for(let k=0;k<4;k++){const px=x+8+(k*7+mask*3)%17,py=y+7+(k*9+mask*5)%18;c.fillRect(px,py,2,1.5);}
   c.strokeStyle='#b79561';c.lineWidth=13;c.lineCap='round';c.lineJoin='round';
   c.beginPath();c.moveTo(x+16,y+16);
   if(mask&1){c.lineTo(x+16,y+1);}else{c.lineTo(x+16,y+16);}
   c.stroke();
   if(mask&2){c.beginPath();c.moveTo(x+16,y+16);c.lineTo(x+31,y+16);c.stroke();}
   if(mask&4){c.beginPath();c.moveTo(x+16,y+16);c.lineTo(x+16,y+31);c.stroke();}
   if(mask&8){c.beginPath();c.moveTo(x+16,y+16);c.lineTo(x+1,y+16);c.stroke();}
   c.fillStyle='#c8a878';c.beginPath();c.arc(x+16,y+16,6.5,0,Math.PI*2);c.fill();
   c.fillStyle='#9f784d';for(let k=0;k<5;k++){const px=x+5+(k*9+mask*2)%23,py=y+4+(k*7+mask*3)%24;c.fillRect(px,py,1.5,1.5);}
  }
  // Second cliff-face variation set (GID 81-96) prevents large border stretches from repeating the same rock pattern.
  for(let mask=0;mask<16;mask++){
   const x=(mask%16)*32,y=160;c.fillStyle='#718079';c.fillRect(x,y,32,32);
   const tones=['#a7b0a3','#87938a','#727f78','#c0c5b3'];
   for(let k=0;k<7;k++){
    const px=x+2+((mask*9+k*7)%25),py=y+2+((mask*5+k*11)%26),rw=4+((mask+k*2)%11),rh=3+((mask*3+k)%8);
    c.fillStyle=tones[(mask+k*2)%tones.length];c.beginPath();c.moveTo(px,py+2);c.lineTo(px+2,py);c.lineTo(px+rw-1,py+1);c.lineTo(px+rw,py+rh-2);c.lineTo(px+rw-2,py+rh);c.lineTo(px+1,py+rh-1);c.closePath();c.fill();
   }
   c.strokeStyle='#4a5751';c.lineWidth=1.5;c.beginPath();c.moveTo(x+4,y+6);c.lineTo(x+8,y+12);c.lineTo(x+5,y+18);c.lineTo(x+11,y+23);c.stroke();
   c.strokeStyle='#c6cabb';c.lineWidth=1;c.beginPath();c.moveTo(x+17,y+5);c.quadraticCurveTo(x+21,y+11,x+27,y+7);c.stroke();
   if(mask&8){
    c.fillStyle='#283a35';c.beginPath();c.moveTo(x,y);c.lineTo(x+6,y+4);c.lineTo(x+4,y+11);c.lineTo(x+8,y+18);c.lineTo(x+5,y+25);c.lineTo(x+7,y+32);c.lineTo(x,y+32);c.closePath();c.fill();
    c.strokeStyle='#d0d2bf';c.lineWidth=2;c.beginPath();c.moveTo(x+7,y+2);c.lineTo(x+5,y+10);c.lineTo(x+9,y+17);c.lineTo(x+6,y+24);c.lineTo(x+8,y+30);c.stroke();
   }
   if(mask&1){c.strokeStyle='#c6cabb';c.lineWidth=2;c.beginPath();c.moveTo(x+1,y+3);c.lineTo(x+9,y+2);c.lineTo(x+16,y+5);c.lineTo(x+29,y+2);c.stroke();}
   if(mask&2){c.strokeStyle='#3b4944';c.lineWidth=2;c.beginPath();c.moveTo(x+29,y+1);c.lineTo(x+26,y+12);c.lineTo(x+30,y+22);c.lineTo(x+27,y+31);c.stroke();}
   if(mask&4){c.strokeStyle='#3b4944';c.lineWidth=2;c.beginPath();c.moveTo(x+2,y+30);c.lineTo(x+10,y+27);c.lineTo(x+20,y+30);c.lineTo(x+30,y+28);c.stroke();}
  }
  // Four sea-tile phase variants (GID 97-100) keep the animated wave field from repeating in lockstep.
  for(let variant=0;variant<4;variant++)drawWaterTile(c,variant*32,192,variant*3);
 });
}
function drawWaterTile(c:CanvasRenderingContext2D,x:number,y:number,frame:number):void{
 c.fillStyle='#225f78';c.fillRect(x,y,32,32);c.fillStyle='#174b65';c.fillRect(x,y+22,32,10);
 c.strokeStyle='#75b9bb';c.lineWidth=1.6;c.lineCap='round';
 for(let k=0;k<3;k++){const offset=(frame*4+k*10)%36;c.beginPath();c.moveTo(x+((offset+2)%30),y+6+k*9);c.quadraticCurveTo(x+((offset+8)%32),y+3+k*9,x+((offset+15)%32),y+6+k*9);c.quadraticCurveTo(x+((offset+22)%32),y+9+k*9,x+((offset+28)%32),y+6+k*9);c.stroke();}
 c.strokeStyle='#d5eeee';c.lineWidth=1;c.beginPath();c.moveTo(x+2+frame*2,y+15);c.quadraticCurveTo(x+8+frame*2,y+12,x+14+frame*2,y+15);c.stroke();
}
function person(color:string):HTMLCanvasElement{return canvas(24,30,c=>{c.fillStyle='#0005';c.fillRect(3,27,18,2);c.fillStyle='#493629';c.fillRect(5,2,14,7);c.fillRect(4,5,3,8);c.fillRect(17,5,3,8);c.fillStyle='#f2c18f';c.fillRect(7,7,10,9);c.fillStyle='#3b3028';c.fillRect(9,10,2,2);c.fillRect(14,10,2,2);c.fillStyle='#244d49';c.fillRect(5,16,14,8);c.fillStyle=color;c.fillRect(6,16,12,7);c.fillStyle='#5b4938';c.fillRect(6,23,5,5);c.fillRect(14,23,5,5);});}
function owl():HTMLCanvasElement{return canvas(30,34,c=>{c.fillStyle='#0004';c.fillRect(4,31,22,2);c.fillStyle='#8d6843';c.fillRect(4,8,22,22);c.fillRect(2,4,9,11);c.fillRect(19,4,9,11);c.fillStyle='#f2e5c4';c.fillRect(6,9,8,10);c.fillRect(16,9,8,10);c.fillStyle='#202c2a';c.fillRect(9,12,3,4);c.fillRect(18,12,3,4);c.fillStyle='#d59c41';c.fillRect(13,18,5,4);c.fillStyle='#6b4a31';c.fillRect(8,26,5,5);c.fillRect(18,26,5,5);});}
function tree():HTMLCanvasElement{return canvas(52,58,c=>{c.fillStyle='#62452f';c.fillRect(22,31,9,25);c.fillStyle='#244d39';c.fillRect(5,20,42,28);c.fillRect(10,9,33,29);c.fillRect(17,3,20,19);c.fillStyle='#34764b';c.fillRect(3,22,19,19);c.fillRect(29,15,19,24);c.fillStyle='#65a95e';c.fillRect(9,18,10,7);c.fillRect(20,6,9,8);c.fillRect(33,22,10,8);});}
function stone():HTMLCanvasElement{return canvas(64,76,c=>{c.fillStyle='#0005';c.fillRect(7,68,50,5);c.fillStyle='#4a5147';c.fillRect(8,28,48,40);c.fillStyle='#7c8b75';c.fillRect(12,24,40,42);c.fillStyle='#a8b69a';c.fillRect(18,18,28,48);c.fillStyle='#d7c58c';c.fillRect(22,13,20,9);c.fillStyle='#b5d7ca';c.fillRect(24,29,16,30);c.fillStyle='#e8fff0';c.fillRect(29,34,6,18);c.fillStyle='#e6d28b';c.fillRect(29,5,6,6);});}
class Village extends P.Scene{
 player:any=null;keys:any=null;wasd:any=null;action:any=null;map:any;ground:any;grid:number[]=[];npcs:any[]=[];near:any=null;mouseMarker:any=null;districts:any[]=[];activeDistrict='village';portal:any=null;worldLabels:any[]=[];landmarkSprites:any[]=[];buildingCatalog:any=null;buildingSprites:any[]=[];autoWalk:any=null;objectiveTarget:any=null;minimap:any=null;miniCtx:any=null;roadGids:Set<number>=new Set([...CONFIG.roadGids,...Array.from({length:16},(_,i)=>65+i)]);spawnPoint:any=null;tutorialStep=0;tutorialDone=false;mobile=false;buildingBodies:any[]=[];controlsHintMovingMs=0;controlsHintTimer:any=null;controlsHintDismissed=false;waterFrame=0;
 constructor(){super({key:'Village'});}
 preload():void{this.load.on('loaderror',()=>loadingError('Không tải được dữ liệu thế giới. Hãy tải lại game.'));this.load.tilemapTiledJSON('overworld','./maps/village.json?v=compact80');this.load.json('building-catalog','./public/config/building-catalog.json?v=building-kit-1');}
 create():void{
  this.mobile=this.scale.width<=850;
  this.textures.addCanvas('tiles',tiles());this.setupWaterAnimation();this.textures.addCanvas('hero',(window as any).WQAvatarRenderer?.draw((window as any).WordQuestAvatar)||person('#4c9d8a'));this.textures.addCanvas('owl',owl());this.textures.addCanvas('tree',tree());this.textures.addCanvas('portal-stone',stone());
  ['#bd7843','#698bc1','#9b73b7','#74a66c','#c5a04e','#cf7d68','#73a3a0','#aa8dcd'].forEach((v,i)=>this.textures.addCanvas('npc'+i,person(v)));
  this.buildingCatalog=this.cache.json.get('building-catalog');if(!this.buildingCatalog?.buildings)throw new Error('Thiếu danh mục thiết kế công trình.');
  if(!(window as any).WQBuildingArt)throw new Error('Thiếu bộ vẽ công trình.');
  const m=this.make.tilemap({key:'overworld'});this.map=m;
  const set=m.addTilesetImage('terrain','tiles',32,32,0,0);this.ground=m.createLayer('Ground',set,0,0);if(!this.ground)throw new Error('Không tạo được lớp nền Ground.');
  this.ground.setCullPadding(3,3);
  this.grid=(this.cache.tilemap.get('overworld')?.data?.layers?.find((l:any)=>l.name==='Ground')?.data||[]).map((v:any)=>Number(v)||0);
  if(this.grid.length!==CONFIG.worldWidth*CONFIG.worldHeight)throw new Error('Kích thước dữ liệu nền không khớp cấu hình thế giới.');
  this.physics.world.setBounds(6*32,6*32,(CONFIG.worldWidth-12)*32,(CONFIG.worldHeight-12)*32);
  this.cameras.main.setBounds(0,0,m.widthInPixels,m.heightInPixels);
  const spawn=objectLayerObjects(m,'Spawn')[0];if(!spawn)throw new Error('Không có điểm Spawn.');
  this.spawnPoint={x:spawn.x,y:spawn.y};
  this.player=this.physics.add.sprite(spawn.x,spawn.y,'hero').setCollideWorldBounds(true);
  this.player.body.setSize(16,18).setOffset(4,10);
  window.addEventListener('wq-avatar-updated',(event:any)=>{const a=event.detail||(window as any).WordQuestAvatar;if(a&&(window as any).WQAvatarRenderer){const c=(window as any).WQAvatarRenderer.draw(a);this.textures.remove('hero');this.textures.addCanvas('hero',c);this.player.setTexture('hero');}});
  objectLayerObjects(m,'Districts').forEach((o:any)=>{const props=Object.fromEntries((o.properties||[]).map((v:any)=>[v.name,v.value]));this.districts.push({...o,...props});});
  this.createBuildings(objectLayerObjects(m,'Buildings'));
  this.createProps(objectLayerObjects(m,'Props'));
  this.createLandmarks(objectLayerObjects(m,'Landmarks'));
  this.npcs=objectLayerObjects(m,'NPCs').map((o:any,i:number)=>this.createNpc(o,i));
  const po=objectLayerObjects(m,'PortalStone')[0];if(po){this.portal=this.physics.add.staticSprite(po.x,po.y,'portal-stone');this.portal.setDepth(po.y+5);this.portal.setInteractive({useHandCursor:true});this.portal.on('pointerdown',()=>this.openPortal());}
  this.physics.add.collider(this.player,this.ground);
  this.cameras.main.setRoundPixels(true).startFollow(this.player,true,.14,.14);
  this.cameras.main.setFollowOffset(0,30);
  this.applyCameraZoom();
  this.scale.on('resize',()=>{this.mobile=this.scale.width<=850;const intro=$('controls-intro-hint');if(intro)intro.classList.toggle('touch-intro',this.mobile);this.applyCameraZoom();this.updateMinimap();});
  this.keys=this.input.keyboard.createCursorKeys();this.wasd=this.input.keyboard.addKeys('W,A,S,D');this.action=this.input.keyboard.addKeys('E,SPACE');
  this.input.keyboard.addCapture(['UP','DOWN','LEFT','RIGHT','SPACE']);
  this.mouseMarker=this.add.circle(0,0,10,0xf4d58b,.9).setStrokeStyle(3,0x173927).setDepth(5000).setVisible(false);
  this.input.on('pointerdown',(p:any)=>{if(p.leftButtonDown()&&!this.isUi(p)){this.startAutoWalkTo(p.worldX,p.worldY);}});
  this.setupMinimap();this.setupHud();this.setupControlsIntroHint();
  const tutorialSeen=localStorage.getItem('wq-tutorial-done')==='1';
  this.tutorialDone=tutorialSeen;
  this.objectiveTarget=this.teacherNpc()||{x:this.spawnPoint.x,y:this.spawnPoint.y};
  if(tutorialSeen)this.setQuest('Gặp 3 NPC ở Phố chợ','market_town');else this.showTutorial();
  (window as any).WordQuestTravel={
   go:(key:string)=>this.autoWalkDistrict(key),
   setCurrent:(key:string)=>{document.body.dataset.wqZone=key;window.dispatchEvent(new CustomEvent('wq-zone-change',{detail:{key}}));},
   zones:this.districts,
   autoWalk:(key:string)=>this.autoWalkDistrict(key)
  };
  (window as any).WordQuestTravel.setCurrent('village');
  (window as any).WordQuestTest={
   moveTo:(x:number,y:number)=>{this.player.setPosition(x,y);this.autoWalk=null;this.cameras.main.centerOn(x,y);this.refreshView();},
   moveAndCenter:(px:number,py:number,cx:number,cy:number)=>{this.player.setPosition(px,py);this.player.setDepth(this.player.y+this.player.displayHeight/2+1.01);this.npcs.forEach((v:any)=>{v.sprite.setDepth(v.sprite.y+v.sprite.displayHeight/2+1.01);v.label.setDepth(v.sprite.depth+7);});this.autoWalk=null;this.cameras.main.stopFollow();this.cameras.main.centerOn(cx,cy);const view=this.cameras.main.worldView;this.player.setPosition(view.x+view.width*.90,view.y+view.height*.65);this.player.setDepth(this.player.y+this.player.displayHeight/2+1.01);this.refreshView();},
   openPortal:()=>this.openPortal(),
   autoWalkTo:(key:string)=>this.autoWalkDistrict(key),
   getFps:()=>this.game.loop.actualFps,
   getVisibleWorldLabelRects:()=>this.visibleLabelRects(),
   getBuildingDiagnostics:()=>this.buildingSprites.map((b:any)=>{const e=b.entry,fp=e.footprint,s=e.sign,p=s.plate,d=e.door,a=(window as any).WQBuildingArt.audit(e),left=b.sprite.x-fp.width/2,top=b.sprite.y-fp.height,toScreen=(r:any)=>({left:(r.left-this.cameras.main.worldView.x)*this.cameras.main.zoom,top:(r.top-this.cameras.main.worldView.y)*this.cameras.main.zoom,right:(r.right-this.cameras.main.worldView.x)*this.cameras.main.zoom,bottom:(r.bottom-this.cameras.main.worldView.y)*this.cameras.main.zoom}),plate={left:left+p.x,top:top+p.y,right:left+p.x+p.width,bottom:top+p.y+p.height},text={left:left+a.text.left,top:top+a.text.top,right:left+a.text.right,bottom:top+a.text.bottom},doorRect={left:left+d.x,top:top+d.y,right:left+d.x+d.width,bottom:top+d.y+d.height},spriteRect={left:left,top:top,right:left+fp.width,bottom:top+fp.height};return {name:e.name,district:b.district,type:e.type,spriteKey:e.spriteKey,visible:!(spriteRect.right<this.cameras.main.worldView.x||spriteRect.left>this.cameras.main.worldView.right||spriteRect.bottom<this.cameras.main.worldView.y||spriteRect.top>this.cameras.main.worldView.bottom),spriteRect:toScreen(spriteRect),plateRect:toScreen(plate),textRect:toScreen(text),doorRect:toScreen(doorRect),textPixels:s.fontSize*this.cameras.main.zoom,plateWidthRatio:p.width/fp.width,plateHeightRatio:p.height/fp.height,signCoversDoor:!(plate.right<=doorRect.left||plate.left>=doorRect.right||plate.bottom<=doorRect.top||plate.top>=doorRect.bottom),fontSize:s.fontSize,text:a.text.value,contrast:a.contrast};}),
   getWorldLabelDiagnostics:()=>this.worldLabels.map(v=>({text:v.text,kind:v.kind,visible:v.object.visible,rect:this.labelScreenRect(v.object),world:{x:v.object.x,y:v.object.y,width:v.object.width,height:v.object.height},camera:{scrollX:this.cameras.main.scrollX,scrollY:this.cameras.main.scrollY,viewX:this.cameras.main.worldView.x,viewY:this.cameras.main.worldView.y,zoom:this.cameras.main.zoom}})),
   getPlayerScreenRect:()=>{const r=this.player.getBounds(),c=this.cameras.main,v=c.worldView,z=c.zoom;return {left:(r.x-v.x)*z,top:(r.y-v.y)*z,right:(r.right-v.x)*z,bottom:(r.bottom-v.y)*z};},
   getCharacterDepthDiagnostics:()=>({player:{y:this.player.y,footY:this.player.y+this.player.displayHeight/2,depth:this.player.depth},npcs:this.npcs.map((v:any)=>({name:v.name,y:v.sprite.y,footY:v.sprite.y+v.sprite.displayHeight/2,depth:v.sprite.depth})),buildings:this.buildingSprites.map((b:any)=>({name:b.entry.name,baselineY:b.sprite.y,baselineDepth:b.sprite.y+1}))}),
   getDoorDepthChecks:()=>this.buildingSprites.map((b:any)=>{const old={x:this.player.x,y:this.player.y,depth:this.player.depth};const e=b.entry,d=e.door,foot=b.sprite.y+1;this.player.setPosition(b.sprite.x-e.footprint.width/2+d.x+d.width/2,foot-this.player.displayHeight/2);this.player.setDepth(this.player.y+this.player.displayHeight/2+1.01);const result={name:e.name,playerFootY:this.player.y+this.player.displayHeight/2,buildingBaselineY:b.sprite.y,playerDepth:this.player.depth,buildingDepth:b.sprite.y+1,visibleInFront:this.player.depth>b.sprite.depth};this.player.setPosition(old.x,old.y);this.player.setDepth(old.depth);return result;}),
   getCameraTileView:()=>({width:this.cameras.main.worldView.width/CONFIG.tileSize,height:this.cameras.main.worldView.height/CONFIG.tileSize}),
   getObjectiveDiagnostics:()=>{const c=this.cameras.main,v=c.worldView,t=this.objectiveTarget,e=$('objective-arrow'),d=$('objective-distance'),a=e?.querySelector('.objective-arrow-icon') as HTMLElement|null;return {targetOnScreen:!!t&&t.x>=v.x&&t.x<=v.right&&t.y>=v.y&&t.y<=v.bottom,arrowVisible:!!e&&!e.hidden,distanceTransform:d?getComputedStyle(d).transform:'none',iconTransform:a?getComputedStyle(a).transform:'none'};},
   getVisibleWorldFeatures:()=>this.visibleWorldFeatures(),
   simulateAutoWalk:()=>this.simulateTravelTimes()
  };
  $('loading-cover')?.classList.add('done');toast('Chào mừng đến Quảng trường Làng!');
 }
 createBuildings(objects:any[]):void{
  const art=(window as any).WQBuildingArt;
  objects.forEach((o:any)=>{
   const props=Object.fromEntries((o.properties||[]).map((p:any)=>[p.name,p.value]));
   const district=String(props.district||'village'),purpose=String(props.purpose||o.name);
   const entry=this.buildingCatalog.buildings[district+'::'+purpose];
   if(!entry)throw new Error('Thiếu thiết kế riêng cho công trình: '+district+' / '+purpose);
   if(this.textures.exists(entry.spriteKey))throw new Error('Sprite key bị dùng trùng: '+entry.spriteKey);
   const canvas=art.draw(entry);
   this.textures.addCanvas(entry.spriteKey,canvas);
   const baselineY=o.y+o.height,centerX=o.x+o.width/2;
   const sprite=this.add.image(centerX,baselineY,entry.spriteKey).setOrigin(.5,1).setDepth(baselineY+1);
   const record={object:o,entry,sprite,district,purpose};
   this.buildingSprites.push(record);
   // Keep the original building blocker unchanged; this task only replaces artwork and labels.
   const body=this.add.rectangle(centerX,o.y+o.height/2,o.width-8,o.height+8,0,0);
   this.physics.add.existing(body,true);this.physics.add.collider(this.player,body);this.buildingBodies.push(body);
   if((entry.parts.effects||[]).includes('smoke')){
    const spriteLeft=centerX-entry.footprint.width/2,spriteTop=baselineY-entry.footprint.height;
    const chimneyX=spriteLeft+entry.parts.bodyX+entry.parts.bodyWidth-16;
    const chimneyY=spriteTop+Math.max(5,entry.parts.bodyY-entry.parts.roofHeight-3);
    for(let i=0;i<2;i++){
     const smoke=this.add.circle(chimneyX,chimneyY,2.5,0xe8eee5,.62).setDepth(baselineY+3);
     this.tweens.add({targets:smoke,y:chimneyY-16,alpha:0,scale:1.7,duration:1450,ease:'Sine.easeOut',delay:i*680,repeat:-1,onRepeat:()=>{smoke.setPosition(chimneyX,chimneyY);smoke.setAlpha(.62);smoke.setScale(1);}});
    }
   }
  });
 }
 createNpc(o:any,i:number):any{
  const p=Object.fromEntries((o.properties||[]).map((v:any)=>[v.name,v.value])),n={...o,...p};
  const sprite=this.add.image(o.x,o.y,n.npcKey==='teacher_owl'?'owl':'npc'+(i%8));
  if(n.npcKey==='teacher_owl')sprite.setScale(1.12);
  sprite.setDepth(sprite.y+sprite.displayHeight/2+1.01);
  const label=this.add.text(o.x,o.y-27,o.name,{fontFamily:'Be Vietnam Pro, sans-serif',fontSize:'16px',fontStyle:'bold',color:'#fffdf0',stroke:'#173927',strokeThickness:5,backgroundColor:'#173927',padding:{x:7,y:5}}).setOrigin(.5,1).setDepth(o.y+7).setVisible(false);
  this.worldLabels.push({object:label,text:o.name,kind:'npc'});
  n.sprite=sprite;n.label=label;return n;
 }
 createProps(objects:any[]):void{
  objects.forEach((o:any)=>{
   const kind=(o.properties||[]).find((v:any)=>v.name==='kind')?.value;
   if(kind==='tree')this.add.image(o.x,o.y,'tree').setOrigin(.5,.85).setDepth(o.y);
   else if(kind==='flower')this.add.circle(o.x,o.y,5,0xf8e39a).setDepth(o.y+1);
   else if(kind==='crop'){/* Crop rows are rendered by the farmland autotile layer, not scattered line marks. */}
   else if(kind==='fence'){const g=this.add.graphics().setDepth(o.y);g.lineStyle(4,0x8c683e);g.lineBetween(o.x-15,o.y,o.x+15,o.y);g.lineBetween(o.x-13,o.y-9,o.x-13,o.y+8);g.lineBetween(o.x+13,o.y-9,o.x+13,o.y+8);}
   else if(kind==='scarecrow'){
    const g=this.add.graphics().setDepth(o.y+2);
    g.lineStyle(3,0x62462d);g.lineBetween(o.x,o.y-13,o.x,o.y+13);g.lineBetween(o.x-13,o.y-6,o.x+13,o.y-6);
    g.fillStyle(0xc89b54,1);g.fillCircle(o.x,o.y-17,6);
    g.fillStyle(0x6e8b58,1);g.fillRoundedRect(o.x-7,o.y-10,14,13,2);
    g.fillStyle(0x9f4636,1);g.fillRect(o.x-6,o.y-7,12,3);
    g.fillStyle(0x5a422e,1);g.fillTriangle(o.x-10,o.y-22,o.x+10,o.y-22,o.x,o.y-29);
    g.fillStyle(0x2a3e36,1);g.fillRect(o.x-5,o.y+3,4,10);g.fillRect(o.x+1,o.y+3,4,10);
   }
  });
 }
 createLandmarks(objects:any[]):void{
  objects.forEach((o:any)=>{
   const p=Object.fromEntries((o.properties||[]).map((v:any)=>[v.name,v.value])),kind=p.kind||'garden';
   const x=o.x,y=o.y,g=this.add.graphics().setDepth(y+6);
   if(kind==='arch'){
    g.fillStyle(0x8c6338).fillRect(x-36,y-12,10,64);g.fillRect(x+26,y-12,10,64);
    g.fillStyle(0xd7b66b).fillRoundedRect(x-42,y-22,84,22,5);
    g.fillStyle(0x365f43).fillRect(x-32,y-17,64,12);
    const label=this.add.text(x,y-6,p.label||o.name,{fontFamily:'Be Vietnam Pro, sans-serif',fontSize:'17px',fontStyle:'bold',color:'#fff8df',stroke:'#173927',strokeThickness:5,backgroundColor:'#173927',padding:{x:7,y:4}}).setOrigin(.5,1).setDepth(y+10);
    this.worldLabels.push({object:label,text:p.label||o.name,kind:'banner'});
   }else if(kind==='signpost'){
    g.fillStyle(0x65482c).fillRect(x-4,y-16,8,42);g.fillStyle(0xe2c77f).fillRoundedRect(x-30,y-22,60,18,4);g.fillStyle(0x345943).fillRect(x-25,y-18,50,10);
    const label=this.add.text(x,y-27,p.label||o.name,{fontFamily:'Be Vietnam Pro, sans-serif',fontSize:'15px',fontStyle:'bold',color:'#fff8df',stroke:'#173927',strokeThickness:4,backgroundColor:'#173927',padding:{x:5,y:3}}).setOrigin(.5,1).setDepth(y+8);
    this.worldLabels.push({object:label,text:p.label||o.name,kind:'signpost'});
   }else if(kind==='fountain'){
    g.fillStyle(0x537f8a).fillEllipse(x,y,70,32);g.fillStyle(0xc7d3ad).fillEllipse(x,y-7,58,23);g.fillStyle(0x64a8b5).fillEllipse(x,y-8,43,14);g.fillStyle(0xf2d78c).fillCircle(x,y-19,5);
   }else if(kind==='pond'){
    g.fillStyle(0x3c8290).fillEllipse(x,y,80,45);g.fillStyle(0x7fc1ba).fillEllipse(x-10,y-4,48,12);g.fillStyle(0x9ac36a).fillCircle(x+15,y+2,5);
   }else if(kind==='windmill'){
    g.fillStyle(0xe8dfc2).fillRect(x-7,y-10,14,42);g.fillStyle(0x8b603c).fillCircle(x,y-12,5);g.lineStyle(5,0xf1e1b3);for(let a=0;a<4;a++){const r=a*Math.PI/2;g.lineBetween(x,y-12,x+Math.cos(r)*28,y-12+Math.sin(r)*28);}
   }else if(kind==='pier'){
    g.fillStyle(0x815f3d).fillRect(x-10,y-22,20,55);g.fillStyle(0xc19b63).fillRect(x-22,y-22,44,8);
   }else{
    g.fillStyle(0x6d9b5b).fillCircle(x,y,18);g.fillStyle(0xd9c77e).fillCircle(x,y,9);g.fillStyle(0x4e8151).fillCircle(x+16,y+4,7);
   }
  });
 }
 teacherNpc():any{return this.npcs.find(n=>n.npcKey==='teacher_owl')||null;}
 applyCameraZoom():void{
  if(!this.cameras?.main)return;
  const wide=this.scale.width>850?CONFIG.desktopTilesWide:CONFIG.mobileTilesWide;
  const zoom=Math.max(1.35,Math.min(3.2,this.scale.width/(CONFIG.tileSize*wide)));
  this.cameras.main.setZoom(zoom).setRoundPixels(true);
 }
 isUi(p:any):boolean{return p.y<230||p.x>this.scale.width-215||p.y>this.scale.height-155;}
 startAutoWalkTo(x:number,y:number):void{
  if(!this.player)return;
  const path=this.findRoadPath(this.player.x,this.player.y,x,y);
  if(!path.length){toast('Chưa tìm được đường đi đến vị trí này.');return;}
  this.autoWalk={points:path,index:0};this.mouseMarker?.setPosition(x,y).setVisible(true);toast('Đang tự đi theo đường bộ…');
 }
 autoWalkDistrict(key:string):void{
  const d=this.districts.find(v=>v.key===key);
  if(!d){toast('Không tìm thấy khu vực.');return;}
  this.startAutoWalkTo(Number(d.entranceX),Number(d.entranceY));
  $('world-map')?.setAttribute('hidden','');
 }
 walkable(tx:number,ty:number):boolean{
  if(tx<6||tx>=74||ty<6||ty>=54)return false;
  const gid=this.grid[ty*CONFIG.worldWidth+tx];
  return gid===2||this.roadGids.has(gid);
 }
 nearestWalkable(tx:number,ty:number):any{
  for(let r=0;r<=10;r++)for(let y=ty-r;y<=ty+r;y++)for(let x=tx-r;x<=tx+r;x++)if(Math.abs(x-tx)+Math.abs(y-ty)<=r&&this.walkable(x,y))return {x,y};
  return null;
 }
 findRoadPath(sx:number,sy:number,tx:number,ty:number):any[]{
  const start=this.nearestWalkable(Math.floor(sx/32),Math.floor(sy/32)),goal=this.nearestWalkable(Math.floor(tx/32),Math.floor(ty/32));
  if(!start||!goal)return [];
  const key=(p:any)=>p.x+','+p.y,open=[{...start,g:0,f:Math.abs(start.x-goal.x)+Math.abs(start.y-goal.y)}],came=new Map<string,string>(),cost=new Map<string,number>([[key(start),0]]),closed=new Set<string>();
  let found=false;
  while(open.length){
   open.sort((a,b)=>a.f-b.f);const cur=open.shift(),ck=key(cur);if(closed.has(ck))continue;closed.add(ck);
   if(cur.x===goal.x&&cur.y===goal.y){found=true;break;}
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const n={x:cur.x+dx,y:cur.y+dy};if(!this.walkable(n.x,n.y))continue;
    const nk=key(n),ng=cur.g+1;if(ng>=(cost.get(nk)??Infinity))continue;
    cost.set(nk,ng);came.set(nk,ck);open.push({...n,g:ng,f:ng+Math.abs(n.x-goal.x)+Math.abs(n.y-goal.y)});
   }
  }
  if(!found)return [];
  const cells:any[]=[goal];let k=key(goal),sk=key(start);
  while(k!==sk){const prev=came.get(k);if(!prev)return [];const [x,y]=prev.split(',').map(Number);cells.push({x,y});k=prev;}
  cells.reverse();
  const simplified:any[]=[];
  for(let i=0;i<cells.length;i++){if(i===0||i===cells.length-1){simplified.push(cells[i]);continue;}const a=cells[i-1],b=cells[i],c=cells[i+1];if((b.x-a.x)!==(c.x-b.x)||(b.y-a.y)!==(c.y-b.y))simplified.push(b);}
  return simplified.map(p=>({x:p.x*32+16,y:p.y*32+16}));
 }
 simulateTravelTimes():any[]{
  return this.districts.map(d=>{
   const path=this.findRoadPath(this.spawnPoint.x,this.spawnPoint.y,Number(d.entranceX),Number(d.entranceY));
   const length=path.length?path.reduce((n,p,i)=>n+(i?Math.hypot(p.x-path[i-1].x,p.y-path[i-1].y):0),0):Infinity;
   return {key:d.key,name:d.name,tiles:Number.isFinite(length)?Number((length/32).toFixed(1)):null,seconds:Number.isFinite(length)?Number((length/CONFIG.walkSpeed).toFixed(2)):999,pathFound:path.length>0};
  });
 }
 setupWaterAnimation():void{
  const texture:any=this.textures.get('tiles'),source:any=texture?.getSourceImage?.(),ctx=source?.getContext?.('2d');
  if(!ctx||!texture?.refresh)return;
  this.time.addEvent({delay:500,loop:true,callback:()=>{
   this.waterFrame=(this.waterFrame+1)%4;
   drawWaterTile(ctx,11*32,0,this.waterFrame);
   for(let variant=0;variant<4;variant++)drawWaterTile(ctx,variant*32,192,this.waterFrame+variant*3);
   texture.refresh();
  }});
 }
 setupMinimap():void{
  this.minimap=$('minimap-canvas') as HTMLCanvasElement|null;
  this.miniCtx=this.minimap?.getContext('2d')||null;
  if(!this.minimap||!this.miniCtx)return;
  this.minimap.addEventListener('pointerdown',(e:PointerEvent)=>{
   // Tapping the minimap opens the readable full-map view; zone cards retain the walking navigation action.
   e.preventDefault();
   ($('world-map-open') as HTMLButtonElement|null)?.click();
  });
  this.updateMinimap();
 }
 updateMinimap():void{
  if(!this.minimap||!this.miniCtx||!this.player||!this.grid.length)return;
  const c=this.miniCtx,w=this.minimap.width,h=this.minimap.height,sx=w/CONFIG.worldWidth,sy=h/CONFIG.worldHeight;
  const terrainColor=(gid:number):string=>{
   if(gid===12||(gid>=97&&gid<=100))return '#1d526a';
   if(gid>=17&&gid<=32)return '#cbb98f';
   if((gid>=33&&gid<=48)||(gid>=81&&gid<=96))return '#626b69';
   if(gid>=49&&gid<=64)return '#765235';
   if(gid===11)return '#204a34';
   if(this.roadGids.has(gid)){const ix=gid===2?0:gid-3;return gid===2?'#b4a177':'#'+ROAD_COLORS[Math.max(0,Math.min(7,ix))].toString(16).padStart(6,'0');}
   return '#315e43';
  };
  c.clearRect(0,0,w,h);c.fillStyle='#102f2e';c.fillRect(0,0,w,h);
  for(let y=0;y<CONFIG.worldHeight;y++)for(let x=0;x<CONFIG.worldWidth;x++){
   const gid=this.grid[y*CONFIG.worldWidth+x];c.fillStyle=terrainColor(gid);c.fillRect(x*sx,y*sy,Math.ceil(sx),Math.ceil(sy));
  }
  // Road centerlines remain at least 2 physical pixels wide even on the compact minimap.
  c.strokeStyle='#d5c49c';c.lineWidth=8;c.lineCap='round';c.lineJoin='round';
  for(let y=0;y<CONFIG.worldHeight;y++)for(let x=0;x<CONFIG.worldWidth;x++){
   if(!this.roadGids.has(this.grid[y*CONFIG.worldWidth+x]))continue;
   const px=(x+.5)*sx,py=(y+.5)*sy;
   for(const [dx,dy] of [[1,0],[0,1]]){
    const nx=x+dx,ny=y+dy;
    if(nx<CONFIG.worldWidth&&ny<CONFIG.worldHeight&&this.roadGids.has(this.grid[ny*CONFIG.worldWidth+nx])){
     c.beginPath();c.moveTo(px,py);c.lineTo((nx+.5)*sx,(ny+.5)*sy);c.stroke();
    }
   }
  }
  const icon:any={market_town:'🛍️',supermarket_street:'🥬',hospital_quarter:'✚',school_district:'🎓',harbour_airport:'⚓',green_valley:'🌳',tech_park:'⚙',office_row:'▦',castle_hill:'♜'};
  const color:any={market_town:'#f0b85d',supermarket_street:'#e58d63',hospital_quarter:'#6bd1ad',school_district:'#76a9ed',harbour_airport:'#54c9d2',green_valley:'#8fc66e',tech_park:'#ae96f3',office_row:'#d98cac',castle_hill:'#e5c16d'};
  this.districts.forEach(d=>{
   const x=(d.x+d.width/2)/32*sx,y=(d.y+d.height/2)/32*sy;
   c.fillStyle=color[d.key]||'#e6d38c';c.beginPath();c.arc(x,y,15,0,Math.PI*2);c.fill();
   c.strokeStyle='#102b2c';c.lineWidth=3;c.stroke();
   c.font='32px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#102b2c';c.fillText(icon[d.key]||'●',x,y+1);
  });
  if(this.objectiveTarget){
   const ox=this.objectiveTarget.x/32*sx,oy=this.objectiveTarget.y/32*sy;
   c.font='bold 42px sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=2;c.strokeStyle='#102b2c';c.strokeText('★',ox,oy);c.fillStyle='#ffe06a';c.fillText('★',ox,oy);
  }
  const px=this.player.x/32*sx,py=this.player.y/32*sy;
  c.save();c.translate(px,py);c.rotate(Math.atan2(this.player.body.velocity.y,this.player.body.velocity.x)||0);
  c.fillStyle='#ffffff';c.strokeStyle='#142b2b';c.lineWidth=4;c.beginPath();c.moveTo(0,-19);c.lineTo(15,17);c.lineTo(0,10);c.lineTo(-15,17);c.closePath();c.fill();c.stroke();c.restore();
 }
 setQuest(text:string,targetKey?:string):void{
  const el=$('quest-title');if(el)el.textContent=text;
  if(targetKey){const d=this.districts.find(v=>v.key===targetKey);if(d)this.objectiveTarget={x:Number(d.entranceX),y:Number(d.entranceY)};}
  this.updateMinimap();
 }
 setupControlsIntroHint():void{
  const hint=$('controls-intro-hint');if(!hint)return;
  let seen=false;try{seen=localStorage.getItem('controlsHintSeen')==='1';}catch{}
  if(seen){hint.hidden=true;this.controlsHintDismissed=true;return;}
  const profile=(window as any).WordQuestBackend?.getProfile?.();
  if(profile?.controls_hint_seen){hint.hidden=true;this.controlsHintDismissed=true;try{localStorage.setItem('controlsHintSeen','1');}catch{}return;}
  hint.hidden=false;hint.classList.remove('is-dismissing');hint.classList.add('intro-visible');
  hint.classList.toggle('touch-intro',this.mobile);
  $('controls-hint-close')?.addEventListener('click',()=>this.dismissControlsHint(true),{once:true});
  this.controlsHintTimer=this.time.delayedCall(10000,()=>this.dismissControlsHint(true));
  window.addEventListener('wq-backend-ready',()=>{
   const p=(window as any).WordQuestBackend?.getProfile?.();
   if(p?.controls_hint_seen){this.dismissControlsHint(false);return;}
   let local=false;try{local=localStorage.getItem('controlsHintSeen')==='1';}catch{}
   if(local)(window as any).WordQuestBackend?.markControlsHintSeen?.();
  });
 }
 dismissControlsHint(syncRemote:boolean):void{
  if(this.controlsHintDismissed)return;
  this.controlsHintDismissed=true;
  const hint=$('controls-intro-hint');
  if(hint){hint.classList.add('is-dismissing');hint.setAttribute('aria-hidden','true');this.time.delayedCall(480,()=>{hint.hidden=true;hint.classList.remove('intro-visible');});}
  try{localStorage.setItem('controlsHintSeen','1');}catch{}
  if(syncRemote)(window as any).WordQuestBackend?.markControlsHintSeen?.();
 }
 openControlsGuide():void{
  const guide=$('controls-guide-screen');if(guide)guide.hidden=false;
 }
 showTutorial():void{
  this.tutorialStep=0;$('tutorial-panel')?.removeAttribute('hidden');this.renderTutorial();
 }
 renderTutorial():void{
  const steps=[
   ['Bước 1/4 · Di chuyển','Dùng phím WASD, phím mũi tên hoặc joystick để đi quanh quảng trường.'],
   ['Bước 2/4 · Gặp Cú giáo viên','Tìm Cú giáo viên đứng gần em và nhấn E hoặc nút Tương tác để trò chuyện.'],
   ['Bước 3/4 · Đến Phố chợ','Chạm vào Phố chợ trên minimap hoặc đi theo mũi tên chỉ đường. Nhân vật sẽ tự đi theo đường bộ.'],
   ['Bước 4/4 · Thử thách đầu tiên','Gặp một cư dân ở Phố chợ và hoàn thành bài quiz đầu tiên.']
  ];
  const [title,body]=steps[this.tutorialStep]||steps[0];const t=$('tutorial-title'),b=$('tutorial-copy'),n=$('tutorial-next');
  if(t)t.textContent=title;if(b)b.textContent=body;if(n)n.textContent=this.tutorialStep===3?'Hoàn tất':'Tiếp theo';
 }
 finishTutorial():void{
  this.tutorialDone=true;localStorage.setItem('wq-tutorial-done','1');$('tutorial-panel')?.setAttribute('hidden','');
  this.setQuest('Gặp 3 NPC ở Phố chợ','market_town');
 }
 setupHud():void{
  $('quest-toggle')?.addEventListener('click',()=>{const p=$('hud-quest'),b=$('quest-toggle');const x=p?.classList.toggle('expanded')||false;b?.setAttribute('aria-expanded',String(x));});
  $('controls-help-open')?.addEventListener('click',()=>{const menu=$('profile-menu');if(menu)menu.hidden=true;this.openControlsGuide();});
  $('controls-guide-close')?.addEventListener('click',()=>{const guide=$('controls-guide-screen');if(guide)guide.hidden=true;});
  $('portal-close')?.addEventListener('click',()=>this.closePortal());
  $('portal-stone-menu')?.querySelectorAll('[data-portal-choice]').forEach((b:any)=>b.addEventListener('click',()=>{if(b.dataset.portalChoice==='close')this.closePortal();else if(b.dataset.portalChoice==='adventure')toast('Khu săn quái sẽ được kết nối khi triển khai Mốc phiêu lưu.');else toast('Visitor castle cần RPC chỉ đọc và dữ liệu lâu đài từ Supabase.');}));
  $('tutorial-next')?.addEventListener('click',()=>{if(this.tutorialStep<3){this.tutorialStep++;this.renderTutorial();}else this.finishTutorial();});
  $('tutorial-skip')?.addEventListener('click',()=>this.finishTutorial());
  const sel=$('font-size-setting') as HTMLSelectElement|null,saved=localStorage.getItem('wq-font-scale')||'normal';document.documentElement.dataset.fontScale=saved;
  if(sel){sel.value=saved;sel.addEventListener('change',()=>{document.documentElement.dataset.fontScale=sel.value;localStorage.setItem('wq-font-scale',sel.value);});}
 }
 isOnScreen(x:number,y:number):boolean{
  const c=this.cameras.main,sx=(x-c.scrollX)*c.zoom,sy=(y-c.scrollY)*c.zoom;
  return sx>=0&&sx<=this.scale.width&&sy>=0&&sy<=this.scale.height;
 }
 reservedHudRects():any[]{
  const w=this.scale.width,h=this.scale.height;
  const rects:any[]=[
   // Reserve the complete top band, not just the visible DOM pills.
   // World labels scale with camera zoom and may be much wider than their source text.
   {left:0,top:0,right:w,bottom:this.mobile?218:196},
   {left:0,top:0,right:this.mobile?260:345,bottom:this.mobile?175:185},
   {left:w-(this.mobile?150:225),top:0,right:w,bottom:this.mobile?205:290},
   {left:0,top:h-155,right:this.mobile?165:360,bottom:h},
   {left:w-160,top:h-165,right:w,bottom:h}
  ];
  const selectors=['.back-link','#hud-quest','#player-status','#minimap-panel','.world-tools','#tutorial-panel','#objective-arrow','#interaction-hint','.hud-bottom-left','#district-banner'];
  for(const sel of selectors){
   const e=document.querySelector(sel) as HTMLElement|null;if(!e)continue;
   const s=getComputedStyle(e),r=e.getBoundingClientRect();
   if(s.display==='none'||s.visibility==='hidden'||r.width<1||r.height<1)continue;
   rects.push({left:r.left-8,top:r.top-8,right:r.right+8,bottom:r.bottom+8});
  }
  return rects;
 }
 labelScreenRect(o:any):any{
  const c=this.cameras.main,b=o.getBounds(),z=c.zoom,v=c.worldView;
  const left=(b.x-v.x)*z,top=(b.y-v.y)*z,w=b.width*z,h=b.height*z;
  return {left,top,right:left+w,bottom:top+h};
 }
 visibleLabelRects():any[]{
  return this.worldLabels.filter(v=>v.object.visible).map(v=>({...this.labelScreenRect(v.object),text:v.text,kind:v.kind}));
 }
 updateWorldLabels():void{
  const guards=this.reservedHudRects(),zoom=this.cameras.main.zoom,screenScale=1/zoom;
  this.worldLabels.forEach(v=>{
   const o=v.object;
   // Keep text legible in screen pixels instead of magnifying it with the world camera.
   if(Math.abs(o.scaleX-screenScale)>.001||Math.abs(o.scaleY-screenScale)>.001)o.setScale(screenScale);
   const r=this.labelScreenRect(o);
   const viewportW=Math.min(this.scale.width,window.innerWidth),viewportH=Math.min(this.scale.height,window.innerHeight);
   const safe=8;
   const inside=r.left>=safe&&r.top>=safe&&r.right<=viewportW-safe&&r.bottom<=viewportH-safe;
   const covered=guards.some(g=>r.left<g.right&&r.right>g.left&&r.top<g.bottom&&r.bottom>g.top);
   const nearby=v.kind!=='npc'||P.Math.Distance.Between(this.player.x,this.player.y,o.x,o.y)<3*32;
   o.setVisible(inside&&!covered&&nearby);
  });
 }
 visibleWorldFeatures():any{
  const cam=this.cameras.main,view=cam.worldView;
  const building=objectLayerObjects(this.map,'Buildings').filter((o:any)=>o.x>=view.x&&o.x<=view.right&&o.y>=view.y&&o.y<=view.bottom).length;
  const landmark=objectLayerObjects(this.map,'Landmarks').filter((o:any)=>o.x>=view.x&&o.x<=view.right&&o.y>=view.y&&o.y<=view.bottom).length;
  let road=0;const minX=Math.max(0,Math.floor(view.x/32)),maxX=Math.min(79,Math.ceil(view.right/32)),minY=Math.max(0,Math.floor(view.y/32)),maxY=Math.min(59,Math.ceil(view.bottom/32));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++)if(this.roadGids.has(this.grid[y*80+x]))road++;
  return {building,landmark,road};
 }
 updateObjectiveArrow():void{
  const el=$('objective-arrow'),label=$('objective-distance');if(!el||!this.objectiveTarget||!this.player)return;
  const c=this.cameras.main,v=c.worldView,tx=this.objectiveTarget.x,ty=this.objectiveTarget.y;
  const onScreen=tx>=v.x&&tx<=v.right&&ty>=v.y&&ty<=v.bottom;
  if(onScreen){el.setAttribute('hidden','');return;}
  const dx=(tx-this.player.x)*c.zoom,dy=(ty-this.player.y)*c.zoom,margin=44,cx=this.scale.width/2,cy=this.scale.height/2;
  const k=Math.min((this.scale.width/2-margin)/(Math.abs(dx)||1),(this.scale.height/2-margin)/(Math.abs(dy)||1));
  const px=Math.max(margin,Math.min(this.scale.width-margin,cx+dx*k)),py=Math.max(margin,Math.min(this.scale.height-margin,cy+dy*k));
  el.removeAttribute('hidden');el.style.left=px+'px';el.style.top=py+'px';el.style.transform='translate(-50%,-50%)';
  const arrow=el.querySelector('.objective-arrow-icon') as HTMLElement|null;
  if(arrow)arrow.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
  if(label)label.textContent=Math.ceil(P.Math.Distance.Between(this.player.x,this.player.y,this.objectiveTarget.x,this.objectiveTarget.y)/CONFIG.walkSpeed)+' giây';
 }
 refreshView():void{this.updateWorldLabels();this.updateMinimap();this.updateObjectiveArrow();}
 openPortal():void{$('portal-stone-menu')?.removeAttribute('hidden');this.autoWalk=null;}
 closePortal():void{$('portal-stone-menu')?.setAttribute('hidden','');}
 interact(target:any):void{
  if(!target)return;if(target.portal){this.openPortal();return;}
  talk(target);
  if(target.npcKey==='teacher_owl'){this.objectiveTarget=this.districts.find(d=>d.key==='market_town')?{x:Number(this.districts.find(d=>d.key==='market_town').entranceX),y:Number(this.districts.find(d=>d.key==='market_town').entranceY)}:this.objectiveTarget;this.setQuest('Đi theo đường đến Phố chợ','market_town');}
 }
 update(_time:number,delta:number):void{
  if(!this.player||!this.keys)return;
  let x=(this.keys.left.isDown||this.wasd.A.isDown?-1:0)+(this.keys.right.isDown||this.wasd.D.isDown?1:0)+touch.x;
  let y=(this.keys.up.isDown||this.wasd.W.isDown?-1:0)+(this.keys.down.isDown||this.wasd.S.isDown?1:0)+touch.y;
  const manual=Math.hypot(x,y)>0.12;
  if(manual&&this.autoWalk){this.autoWalk=null;this.mouseMarker?.setVisible(false);}
  if(!manual&&this.autoWalk){
   const p=this.autoWalk.points[this.autoWalk.index];
   if(!p){this.autoWalk=null;this.player.setVelocity(0,0);this.mouseMarker?.setVisible(false);}
   else {const dx=p.x-this.player.x,dy=p.y-this.player.y,d=Math.hypot(dx,dy);if(d<13){this.autoWalk.index++;if(this.autoWalk.index>=this.autoWalk.points.length){this.autoWalk=null;this.player.setVelocity(0,0);this.mouseMarker?.setVisible(false);toast('Đã đến nơi!');}}else{x=dx/d;y=dy/d;}}
  }
  const n=Math.hypot(x,y);if(!this.controlsHintDismissed&&n>0.12){this.controlsHintMovingMs+=Math.min(100,Math.max(0,delta||16));if(this.controlsHintMovingMs>=2000)this.dismissControlsHint(true);}if(n>1){x/=n;y/=n;}
  this.player.setVelocity(x*CONFIG.walkSpeed,y*CONFIG.walkSpeed).setDepth(this.player.y+this.player.displayHeight/2+1.01);
  const near=this.npcs.map(v=>({v,d:P.Math.Distance.Between(this.player.x,this.player.y,v.x,v.y)})).filter(v=>v.d<4.8*32).sort((a,b)=>a.d-b.d)[0];
  const pd=this.portal?P.Math.Distance.Between(this.player.x,this.player.y,this.portal.x,this.portal.y):Infinity;
  this.near=pd<120&&(!near||pd<near.d)?{portal:true,name:'Đá Dịch Chuyển'}:near?.v||null;
  this.npcs.forEach(v=>{const d=P.Math.Distance.Between(this.player.x,this.player.y,v.x,v.y);v.label.setVisible(d<3*32||this.near===v);v.sprite.setDepth(v.sprite.y+v.sprite.displayHeight/2+1.01);v.label.setDepth(v.sprite.depth+7);});
  const d=this.districts.find(v=>this.player.x>=v.x&&this.player.x<=v.x+v.width&&this.player.y>=v.y&&this.player.y<=v.y+v.height);
  const key=d?.key||'village';
  if(key!==this.activeDistrict){this.activeDistrict=key;(window as any).WordQuestTravel.setCurrent(key);const banner=$('district-banner');if(banner&&this.tutorialDone){banner.textContent=d?.name||'Quảng trường Làng';banner.classList.add('show');setTimeout(()=>banner.classList.remove('show'),1800);}}
  const hint=$('interaction-hint');if(hint){hint.textContent=this.near?'E / Chạm · '+(this.near.portal?'Đá Dịch Chuyển':this.near.name):'';hint.hidden=!this.near||!this.tutorialDone;}
  if(P.Input.Keyboard.JustDown(this.action.E)||P.Input.Keyboard.JustDown(this.action.SPACE)||touch.action){touch.action=false;if(this.near)this.interact(this.near);}
  this.updateWorldLabels();this.updateObjectiveArrow();this.updateMinimap();
 }
}
function controls():void{
 const pad=$('joystick'),knob=$('joystick-knob') as HTMLElement|null,btn=$('interact-button');if(!pad||!knob)return;let id:number|null=null;
 const move=(e:PointerEvent)=>{const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,max=r.width*.29,k=Math.min(1,max/(Math.hypot(dx,dy)||1));touch.x=dx*k/max;touch.y=dy*k/max;knob.style.transform='translate(calc(-50% + '+dx*k+'px),calc(-50% + '+dy*k+'px))';};
 const reset=()=>{id=null;touch.x=touch.y=0;knob.style.transform='translate(-50%,-50%)';};
 pad.addEventListener('pointerdown',e=>{id=e.pointerId;pad.setPointerCapture(id);move(e);});pad.addEventListener('pointermove',e=>{if(id===e.pointerId)move(e);});pad.addEventListener('pointerup',reset);pad.addEventListener('pointercancel',reset);btn?.addEventListener('pointerdown',e=>{e.preventDefault();touch.action=true;});
}
function start():void{
 ['dialog-close','dialog-continue'].forEach(id=>$(id)?.addEventListener('click',()=> $('dialog')?.setAttribute('hidden','')));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('dialog')?.setAttribute('hidden','');$('portal-stone-menu')?.setAttribute('hidden','');$('world-map')?.setAttribute('hidden','');$('npc-collection')?.setAttribute('hidden','');}});
 if(!P){loadingError('Không tải được thư viện game.');return;}controls();
 game=new P.Game({type:P.AUTO,parent:'game-root',width:innerWidth,height:innerHeight,backgroundColor:'#79b96b',scale:{mode:P.Scale.RESIZE,autoCenter:P.Scale.CENTER_BOTH},pixelArt:true,antialias:false,antialiasGL:false,roundPixels:true,physics:{default:'arcade',arcade:{debug:false}},scene:[Village]});
 (window as any).WordQuestGame=game;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();window.addEventListener('pagehide',()=>game?.destroy(true));

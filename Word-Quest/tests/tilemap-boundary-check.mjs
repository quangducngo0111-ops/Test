import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const map=JSON.parse(await fs.readFile('maps/village.json','utf8'));
const publicMap=JSON.parse(await fs.readFile('public/maps/village.json','utf8'));
assert.deepEqual(publicMap,map,'public map must match the source map');
assert.equal(map.width,80);assert.equal(map.height,60);
assert.equal(map.tilesets[0].tilecount,132,'autotile families for water, shore, cliff, forest, crops, roads and beach must exist in the tileset');
assert.equal(map.tilesets[0].columns,16);assert.equal(map.tilesets[0].imageheight,288);
const ground=map.layers.find(x=>x.name==='Ground');
assert.ok(ground&&ground.data.length===map.width*map.height,'Ground layer must be a complete 80x60 grid');
const {width:w,height:h}=map;
const gid=(x,y)=>ground.data[y*w+x]||0;
const inBounds=(x,y)=>x>=0&&x<w&&y>=0&&y<h;
const water=(x,y)=>inBounds(x,y)&&gid(x,y)>=17&&gid(x,y)<=20;
const shore=(x,y)=>inBounds(x,y)&&gid(x,y)>=21&&gid(x,y)<=36;
const cliff=(x,y)=>inBounds(x,y)&&gid(x,y)>=37&&gid(x,y)<=52;
const forest=(x,y)=>inBounds(x,y)&&gid(x,y)>=53&&gid(x,y)<=68;
const farm=(x,y)=>inBounds(x,y)&&(gid(x,y)>=69&&gid(x,y)<=84||gid(x,y)>=101&&gid(x,y)<=116);
const road=(x,y)=>inBounds(x,y)&&gid(x,y)>=85&&gid(x,y)<=100;
const sand=(x,y)=>inBounds(x,y)&&gid(x,y)>=117&&gid(x,y)<=132;
const sandOrShore=(x,y)=>sand(x,y)||shore(x,y);
const dirs=[[0,-1,1],[1,0,2],[0,1,4],[-1,0,8]];
const outsideMask=(x,y,predicate)=>dirs.reduce((mask,[dx,dy,bit])=>mask+(!predicate(x+dx,y+dy)?bit:0),0);
const waterMask=(x,y)=>dirs.reduce((mask,[dx,dy,bit])=>mask+(water(x+dx,y+dy)?bit:0),0);
let waterCount=0,shoreCount=0,sandCount=0,cliffCount=0,forestCount=0,farmCount=0,vegCount=0,roadCount=0;
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const g=gid(x,y);
 assert.notEqual(g,2,'legacy plain beach tile found at '+x+','+y);
 assert.notEqual(g,10,'legacy farmland hard-cut tile found at '+x+','+y);
 assert.notEqual(g,12,'legacy flat-water hard-cut tile found at '+x+','+y);
 if(water(x,y)){
  waterCount++;
  for(const[dx,dy]of dirs){const nx=x+dx,ny=y+dy;if(inBounds(nx,ny))assert.ok(water(nx,ny)||shore(nx,ny),'water must touch only water or foamy shore: '+x+','+y+' -> '+nx+','+ny+' gid '+gid(nx,ny));}
 }
 if(sand(x,y)){
  sandCount++;
  assert.equal(g,117+outsideMask(x,y,sandOrShore),'beach tile has an invalid sand/grass transition mask at '+x+','+y);
 }
 if(shore(x,y)){
  shoreCount++;
  assert.ok(dirs.some(([dx,dy])=>water(x+dx,y+dy)),'shore tile lacks adjacent water at '+x+','+y);
  assert.equal(g,21+waterMask(x,y),'shore tile has incorrect corner/edge mask at '+x+','+y);
 }
 if(cliff(x,y)){cliffCount++;assert.equal(g,37+outsideMask(x,y,cliff),'cliff tile is a plain or incorrect hard-cut edge at '+x+','+y);}
 if(forest(x,y)){forestCount++;assert.equal(g,53+outsideMask(x,y,forest),'forest boundary tile is not a valid transition at '+x+','+y);}
 if(farm(x,y)){
  farmCount++;if(g>=101)vegCount++;
  const base=g>=101?101:69;
  assert.equal(g,base+outsideMask(x,y,farm),'farmland tile has an invalid field-edge mask at '+x+','+y);
 }
 if(road(x,y)){roadCount++;assert.equal(g,85+outsideMask(x,y,road),'road tile has an invalid grass/dirt autotile mask at '+x+','+y);}
}
assert.ok(waterCount>250,'coast must contain broad animated water');
assert.ok(shoreCount>=100,'shoreline must be present along the north/west coast');
assert.ok(sandCount>=100,'beach band must use dedicated sand-to-grass autotiles');
assert.ok(cliffCount>=6*60,'east edge must be a six-tile cliff band');
assert.ok(forestCount>=6*74,'south edge must be a six-tile forest band');
assert.ok(farmCount>=40,'farmland must use dedicated crop autotiles');
assert.ok(vegCount>0,'at least one separate vegetable plot must use its own tile family');
assert.ok(roadCount>400,'dirt roads must use transition autotiles');
for(let x=0;x<=71;x++)for(let y=0;y<=3;y++)assert.ok(water(x,y),'north sea band is incomplete at '+x+','+y);
for(let x=74;x<80;x++)for(let y=0;y<60;y++)assert.ok(cliff(x,y),'east cliff band is incomplete at '+x+','+y);
for(let x=0;x<74;x++)for(let y=54;y<60;y++)assert.ok(forest(x,y),'south forest wall is incomplete at '+x+','+y);
for(let x=0;x<=3;x++)for(let y=4;y<=47;y++)assert.ok(water(x,y),'west sea band is incomplete at '+x+','+y);
console.log(JSON.stringify({status:'passed',size:w+'x'+h,waterCount,shoreCount,cliffCount,forestCount,farmCount,vegCount,roadCount,sandCount,legacyTiles:0}));

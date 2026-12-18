import fs from 'node:fs/promises';

const map=JSON.parse(await fs.readFile(new URL('../maps/village.json',import.meta.url),'utf8'));
const ground=map.layers.find(layer=>layer.name==='Ground');
if(!ground)throw new Error('Ground layer missing');
const width=map.width,height=map.height,data=ground.data;
const at=(x,y)=>data[y*width+x];
const water=v=>v===12||(v>=97&&v<=100);
const shore=v=>v>=17&&v<=32;
const cliff=v=>(v>=33&&v<=48)||(v>=81&&v<=96);
const farm=v=>v>=49&&v<=64;
const forest=v=>v===11;
const road=v=>v>=65&&v<=80;
const legacyRoad=v=>v>=2&&v<=10;
const errors=[];
const dirs=[[-1,0,8],[0,-1,1],[1,0,2],[0,1,4]];
const inside=(x,y)=>x>=0&&x<width&&y>=0&&y<height;
if(width!==80||height!==60||data.length!==width*height)errors.push('Map dimensions changed unexpectedly');
if(map.tilesets?.[0]?.tilecount!==100||map.tilesets?.[0]?.imageheight!==224)errors.push('Autotile atlas metadata does not describe the 100-tile atlas with four sea phases');
for(let y=0;y<height;y++)for(let x=0;x<width;x++){
 const v=at(x,y);
 if(legacyRoad(v))errors.push('Legacy non-autotiled road tile remains at '+x+','+y+' (GID '+v+')');
 if(road(v)){
  let mask=0;for(const [dx,dy,bit] of dirs){const nx=x+dx,ny=y+dy;if(inside(nx,ny)&&road(at(nx,ny)))mask|=bit;}
  if(v!==65+mask)errors.push('Dirt-road mask does not match neighboring road connections at '+x+','+y+' (expected '+(65+mask)+', got '+v+')');
 }
 if(water(v)){
  for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy;if(inside(nx,ny)&&!water(at(nx,ny))&&!shore(at(nx,ny)))errors.push('Water touches a non-shore land/cliff tile at '+x+','+y+' -> '+nx+','+ny);}
 }
 if(shore(v)){
  const adjacentWater=dirs.some(([dx,dy])=>inside(x+dx,y+dy)&&water(at(x+dx,y+dy)));
  if(!adjacentWater)errors.push('Shore tile is not adjacent to water at '+x+','+y);
  for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy;if(!inside(nx,ny))continue;const n=at(nx,ny);if((cliff(n)&&!(y===5&&x>=74))||(forest(n)&&!((y===53&&x<=5)||(x===5&&y===52)))||farm(n))errors.push('Shoreline has invalid cliff/farm/forest transition at '+x+','+y);}
  let mask=0;for(const [dx,dy,bit] of dirs){const nx=x+dx,ny=y+dy;if(inside(nx,ny)&&water(at(nx,ny)))mask|=bit;}
  if(v!==17+mask)errors.push('Shore mask does not match adjacent sea at '+x+','+y+' (expected '+(17+mask)+', got '+v+')');
 }
 if(cliff(v)){
  let mask=0;for(const [dx,dy,bit] of dirs){const nx=x+dx,ny=y+dy;if(inside(nx,ny)){const n=at(nx,ny);if(n===1||n===2||farm(n))mask|=bit;}}
  const expectedCliff=(v>=81?81:33)+mask;if(v!==expectedCliff)errors.push('Cliff mask does not match land-facing edges at '+x+','+y+' (expected '+expectedCliff+', got '+v+')');
  for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy;if(!inside(nx,ny))continue;const n=at(nx,ny);if(water(n)||(shore(n)&&!(y===6&&x>=74)))errors.push('Cliff is directly adjacent to sea/shore at '+x+','+y);}
 }
 if(farm(v)){
  let mask=0;for(const [dx,dy,bit] of dirs){const nx=x+dx,ny=y+dy;if(inside(nx,ny)&&farm(at(nx,ny)))mask|=bit;}
  if(v!==49+mask)errors.push('Farmland mask does not match adjacent furrows at '+x+','+y+' (expected '+(49+mask)+', got '+v+')');
  for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy;if(!inside(nx,ny))continue;const n=at(nx,ny);if(water(n)||shore(n)||cliff(n)||forest(n))errors.push('Farmland touches a water/cliff/forest tile without a path/fence at '+x+','+y);}
 }
}
const north=Math.min(...Array.from({length:68},(_,i)=>{const x=i+6;let n=0;while(n<height&&(water(at(x,n))||shore(at(x,n))))n++;return n;}));
const west=Math.min(...Array.from({length:47},(_,i)=>{const y=i+6;let n=0;while(n<width&&(water(at(n,y))||shore(at(n,y))))n++;return n;}));
const east=Math.min(...Array.from({length:47},(_,i)=>{const y=i+6;let n=0;while(n<width&&cliff(at(width-1-n,y)))n++;return n;}));
const south=Math.min(...Array.from({length:68},(_,i)=>{const x=i+6;let n=0;while(n<height&&forest(at(x,height-1-n)))n++;return n;}));
if(north<6)errors.push('North water/beach band is narrower than 6 tiles: '+north);
if(west<6)errors.push('West water/beach band is narrower than 6 tiles: '+west);
if(east<6)errors.push('East cliff band is narrower than 6 tiles: '+east);
if(south<6)errors.push('South forest band is narrower than 6 tiles: '+south);
if(!data.some(farm))errors.push('No farmland autotile patches found');
if(errors.length){console.error('MAP_TRANSITION_FAILURES\n - '+errors.join('\n - '));process.exit(1);}
console.log(JSON.stringify({ok:true,width,height,northBand:north,westBand:west,eastCliffBand:east,southForestBand:south,counts:{water:data.filter(water).length,shore:data.filter(shore).length,cliff:data.filter(cliff).length,farmland:data.filter(farm).length,forest:data.filter(forest).length,dirtRoad:data.filter(road).length}} ,null,2));

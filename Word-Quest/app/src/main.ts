/* Word Quest · Milestone 1 source (TypeScript). Phaser is loaded from the pinned CDN. */
const P: any = (window as any).Phaser;
const $ = (id: string): HTMLElement | null => document.getElementById(id);
const touch = { x: 0, y: 0, action: false };
let game: any;
function toast(s: string): void { const e = $('toast'); if (e) { e.textContent = s; e.classList.add('show'); window.setTimeout(() => e.classList.remove('show'), 1900); } }
function close(): void { $('dialog')?.setAttribute('hidden', ''); }
function talk(n: any): void {
  const backend = (window as any).WordQuestBackend;
  if (backend?.isReady()) { backend.openNpcQuiz(String(n.topic), n.name); return; }
  $('dialog-title')!.textContent = n.name;
  $('dialog-icon')!.textContent = n.emoji || '🧑‍🌾';
  $('dialog-topic')!.textContent = 'CHỦ ĐỀ · ' + n.topic.toUpperCase();
  $('dialog-text')!.textContent = n.role + ' · ' + n.description + ' Hãy cấu hình Supabase để mở quiz và lưu coin.';
  $('dialog')!.removeAttribute('hidden');
}
function canvas(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const a = document.createElement('canvas'); a.width = w; a.height = h;
  const c = a.getContext('2d'); if (!c) throw new Error('Canvas unavailable');
  c.imageSmoothingEnabled = false; draw(c); return a;
}
function tiles(): HTMLCanvasElement {
  return canvas(128, 32, c => ['#80b96c','#c69a62','#4a9390','#a4a68b'].forEach((v,i) => {
    c.fillStyle = v; c.fillRect(i*32,0,32,32); c.fillStyle = ['#6d9d5d','#a9784a','#327679','#85866d'][i];
    for (let n=0;n<7;n++) c.fillRect(i*32+n*13%28,n*11%28,3,2);
  }));
}
function person(color: string): HTMLCanvasElement {
  return canvas(24,30,c => { c.fillStyle='#0003';c.fillRect(3,27,18,2);c.fillStyle='#493a2e';c.fillRect(6,2,12,7);c.fillStyle='#f0bb88';c.fillRect(7,6,10,9);c.fillStyle='#322b25';c.fillRect(9,10,2,2);c.fillRect(14,10,2,2);c.fillStyle=color;c.fillRect(4,15,16,9);c.fillStyle='#5e4b3c';c.fillRect(6,23,5,5);c.fillRect(14,23,5,5); });
}
function tree(): HTMLCanvasElement {
  return canvas(40,46,c => { c.fillStyle='#795437';c.fillRect(17,25,7,18);c.fillStyle='#326b48';c.fillRect(4,14,32,23);c.fillRect(10,5,21,20);c.fillRect(15,1,12,11);c.fillStyle='#80b96c';c.fillRect(9,17,6,5);c.fillRect(26,10,6,5); });
}
class Village extends P.Scene {
  player:any; keys:any; wasd:any; action:any; npcs:any[]=[]; near:any=null; visited=new Set<number>();
  constructor(){ super({key:'Village'}); }
  preload():void { this.load.tilemapTiledJSON('map','./maps/village.json'); }
  create():void {
    this.textures.addCanvas('tiles',tiles()); this.textures.addCanvas('hero',person('#4c9d8a')); this.textures.addCanvas('tree',tree());
    ['#c17a43','#698bc1','#9b73b7','#74a66c','#c5a04e'].forEach((c,i)=>this.textures.addCanvas('npc'+i,person(c)));
    const m=this.make.tilemap({key:'map'}),set=m.addTilesetImage('terrain','tiles',32,32,0,0),ground=m.createLayer('Ground',set,0,0); ground.setCollision([3]);
    this.physics.world.setBounds(0,0,m.widthInPixels,m.heightInPixels); this.cameras.main.setBounds(0,0,m.widthInPixels,m.heightInPixels);
    const sp=m.getObjectLayer('Spawn').objects[0]; this.player=this.physics.add.sprite(sp.x,sp.y,'hero').setCollideWorldBounds(true); this.player.body.setSize(16,18).setOffset(4,10);
    m.getObjectLayer('Buildings').objects.forEach((o:any)=>{const g=this.add.graphics(),x=o.x,y=o.y,w=o.width,h=o.height;g.fillStyle(0xe9d7ad).fillRoundedRect(x,y+8,w,h-8,7);g.fillStyle(0x416a4d).fillRoundedRect(x-3,y,w+6,24,6);g.fillStyle(0x8b6245).fillRect(x+w/2-9,y+h-27,18,27);g.setDepth(y+h);this.add.text(x+w/2,y-4,o.name,{fontSize:'9px',fontFamily:'monospace',color:'#fff5d4',backgroundColor:'#244c39',padding:{x:5,y:4}}).setOrigin(.5,1);const b=this.add.rectangle(x+w/2,y+h/2,w-12,h-20,0,0);this.physics.add.existing(b,true);this.physics.add.collider(this.player,b);});
    m.getObjectLayer('Decorations').objects.forEach((o:any)=>{this.add.image(o.x,o.y,'tree').setOrigin(.5,.8).setDepth(o.y);const b=this.add.rectangle(o.x,o.y+6,14,12,0,0);this.physics.add.existing(b,true);this.physics.add.collider(this.player,b);});
    this.npcs=m.getObjectLayer('NPCs').objects.map((o:any,i:number)=>{const p=Object.fromEntries((o.properties||[]).map((v:any)=>[v.name,v.value]));this.add.image(o.x,o.y,'npc'+i).setDepth(o.y+2);this.add.text(o.x,o.y-23,o.name,{fontSize:'8px',fontFamily:'monospace',color:'#fff',backgroundColor:'#31553f',padding:{x:4,y:3}}).setOrigin(.5,1);return {...o,...p};});
    this.physics.add.collider(this.player,ground);this.cameras.main.startFollow(this.player,true,.1,.1);this.cameras.main.setZoom(Math.min(1.2,Math.max(.88,innerWidth/900)));
    this.keys=this.input.keyboard.createCursorKeys();this.wasd=this.input.keyboard.addKeys('W,A,S,D');this.action=this.input.keyboard.addKeys('E,SPACE');this.input.keyboard.addCapture(['UP','DOWN','LEFT','RIGHT','SPACE']);
    this.add.text(14,14,'LÀNG KHỞI ĐẦU',{fontSize:'11px',fontFamily:'monospace',color:'#fff4ce',backgroundColor:'#204c3a',padding:{x:8,y:6}}).setScrollFactor(0).setDepth(999);
    $('loading-cover')?.classList.add('done');toast('Chào mừng đến Word Quest!');
  }
  update():void {
    if(!this.player||!this.keys)return;
    let x=(this.keys.left.isDown||this.wasd.A.isDown?-1:0)+(this.keys.right.isDown||this.wasd.D.isDown?1:0)+touch.x;
    let y=(this.keys.up.isDown||this.wasd.W.isDown?-1:0)+(this.keys.down.isDown||this.wasd.S.isDown?1:0)+touch.y;
    const n=Math.hypot(x,y);if(n>1){x/=n;y/=n;}this.player.setVelocity(x*140,y*140).setDepth(this.player.y+5);
    this.near=this.npcs.map(v=>({v,d:P.Math.Distance.Between(this.player.x,this.player.y,v.x,v.y)})).filter(v=>v.d<74).sort((a,b)=>a.d-b.d)[0]?.v||null;
    const h=$('interaction-hint');if(h){h.textContent=this.near?'E / CHẠM · '+this.near.name:'';h.hidden=!this.near;}
    if(P.Input.Keyboard.JustDown(this.action.E)||P.Input.Keyboard.JustDown(this.action.SPACE)||touch.action){
      touch.action=false;if(this.near){talk(this.near);this.visited.add(this.near.id);const s=document.querySelector('.hud-quest small'),b=document.querySelector('.quest-progress span') as HTMLElement|null;if(s)s.textContent='Đã gặp '+this.visited.size+'/5 NPC';if(b)b.style.width=Math.min(100,this.visited.size/4*100)+'%';}else toast('Hãy đến gần một NPC để trò chuyện.');
    }
  }
}
function controls():void {
  const pad=$('joystick'),knob=$('joystick-knob') as HTMLElement|null,btn=$('interact-button');if(!pad||!knob)return;let id:number|null=null;
  const move=(e:PointerEvent)=>{const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,max=r.width*.29,k=Math.min(1,max/(Math.hypot(dx,dy)||1));touch.x=dx*k/max;touch.y=dy*k/max;knob.style.transform='translate(calc(-50% + '+dx*k+'px),calc(-50% + '+dy*k+'px))';};
  const reset=()=>{id=null;touch.x=touch.y=0;knob.style.transform='translate(-50%,-50%)';};
  pad.addEventListener('pointerdown',e=>{id=e.pointerId;pad.setPointerCapture(id);move(e);});pad.addEventListener('pointermove',e=>{if(id===e.pointerId)move(e);});pad.addEventListener('pointerup',reset);pad.addEventListener('pointercancel',reset);
  btn?.addEventListener('pointerdown',e=>{e.preventDefault();touch.action=true;});
}
function start():void {
  ['dialog-close','dialog-continue'].forEach(id=>$(id)?.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  if(!P){const s=$('loading-cover')?.querySelector('small');if(s)s.textContent='Không tải được Phaser 3. Hãy tải lại trang.';return;}
  controls();game=new P.Game({type:P.AUTO,parent:'game-root',width:innerWidth,height:innerHeight,backgroundColor:'#80b96c',scale:{mode:P.Scale.RESIZE,autoCenter:P.Scale.CENTER_BOTH},pixelArt:true,physics:{default:'arcade',arcade:{debug:false}},scene:[Village]});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.addEventListener('pagehide',()=>game?.destroy(true));
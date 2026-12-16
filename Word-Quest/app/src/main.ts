/* Word Quest · Milestone 1 source (TypeScript). Phaser is loaded from the pinned CDN. */
const P: any = (window as any).Phaser;
const $ = (id: string): HTMLElement | null => document.getElementById(id);
const touch = { x: 0, y: 0, action: false };
let game: any;
let loadingWatchdog: number | undefined;
function showLoadingError(message: string): void {
  const cover = $('loading-cover');
  const label = cover?.querySelector('small');
  if (label) label.textContent = message;
  const retry = $('loading-retry') as HTMLButtonElement | null;
  if (retry) retry.hidden = false;
}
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
  // High-detail 64x64 pixel tiles. The map now renders these at 1:1 scale.
  return canvas(256, 64, c => {
    // 1. Meadow grass: varied blades, tiny flowers and clustered highlights.
    c.fillStyle = '#78b96a'; c.fillRect(0, 0, 64, 64);
    c.fillStyle = '#5f9d56';
    for (let i = 0; i < 86; i++) {
      const x = (i * 19 + 7) % 62, y = (i * 31 + 13) % 62;
      c.fillRect(x, y, 1 + (i % 4), 1 + (i % 3 === 0 ? 2 : 1));
    }
    c.fillStyle = '#91cd70';
    for (let i = 0; i < 54; i++) {
      const x = (i * 23 + 11) % 62, y = (i * 17 + 5) % 62;
      c.fillRect(x, y, 1 + (i % 3), 1 + (i % 2));
    }
    c.fillStyle = '#b6d77b';
    [[8,11],[10,11],[9,9],[38,22],[40,22],[39,20],[21,48],[23,48],[22,46],[52,52],[54,52],[53,50]].forEach(([x,y]) => c.fillRect(x,y,2,2));
    c.fillStyle = '#3f8149';
    [[3,29,8,2],[6,27,2,5],[43,7,9,2],[47,5,2,5],[28,35,7,2],[31,33,2,5]].forEach(([x,y,w,h]) => c.fillRect(x,y,w,h));

    // 2. Packed village path: warm earth with many small stones and wheel marks.
    c.fillStyle = '#d1ad78'; c.fillRect(64, 0, 64, 64);
    c.fillStyle = '#bd945f';
    for (let i = 0; i < 40; i++) {
      const x = 64 + ((i * 17 + 3) % 60), y = (i * 29 + 5) % 60;
      c.fillRect(x, y, 2 + (i % 5), 1 + (i % 3));
    }
    c.fillStyle = '#e6ca91';
    for (let i = 0; i < 34; i++) {
      const x = 64 + ((i * 23 + 9) % 60), y = (i * 13 + 17) % 60;
      c.fillRect(x, y, 2 + (i % 3), 1 + (i % 2));
    }
    c.fillStyle = '#a87c4e';
    [[69,10,15,2],[91,28,18,2],[75,49,12,2],[110,7,10,2],[101,57,17,2]].forEach(([x,y,w,h]) => c.fillRect(x,y,w,h));
    c.fillStyle = '#f0d8a5';
    [[74,18,3,3],[113,36,4,2],[88,55,3,3],[120,14,2,3],[68,42,3,2]].forEach(([x,y,w,h]) => c.fillRect(x,y,w,h));

    // 3. Shallow water: stepped wave bands and bright pixel reflections.
    c.fillStyle = '#438d91'; c.fillRect(128, 0, 64, 64);
    c.fillStyle = '#34777f';
    [[128,8,19,4],[155,4,23,3],[177,11,13,4],[138,28,25,3],[169,34,20,4],[128,51,24,3],[160,56,31,4]].forEach(([x,y,w,h]) => c.fillRect(x,y,w,h));
    c.fillStyle = '#71bcb0';
    [[133,5,13,2],[161,2,16,2],[180,8,8,2],[144,25,15,2],[173,31,12,2],[132,48,16,2],[167,53,18,2]].forEach(([x,y,w,h]) => c.fillRect(x,y,w,h));
    c.fillStyle = '#b5e0c3';
    [[138,6,3,2],[171,4,4,2],[151,27,3,2],[184,34,3,2],[143,50,4,2],[178,55,3,2]].forEach(([x,y,w,h]) => c.fillRect(x,y,w,h));

    // 4. Pale stone plaza: slab seams, chips, cracks and moss.
    c.fillStyle = '#b8bea0'; c.fillRect(192, 0, 64, 64);
    c.fillStyle = '#92977c';
    [[194,4,18,3],[219,9,13,2],[201,22,21,3],[229,27,20,3],[194,43,15,3],[216,52,18,3],[237,57,13,2]].forEach(([x,y,w,h]) => c.fillRect(x,y,w,h));
    c.fillStyle = '#d8d8b9';
    [[197,11,5,3],[225,14,7,2],[204,31,4,3],[240,37,5,2],[200,55,6,3],[231,48,4,2]].forEach(([x,y,w,h]) => c.fillRect(x,y,w,h));
    c.fillStyle = '#6e9560';
    [[211,3,4,2],[248,20,4,2],[221,41,5,2],[195,61,7,2]].forEach(([x,y,w,h]) => c.fillRect(x,y,w,h));
    // Fine one-pixel seams stay sharp when the tile is drawn at native size.
    c.fillStyle = '#ffffff22';
    [0,64,128,192].forEach(x => c.fillRect(x,0,1,64));
  });
}
function person(color: string): HTMLCanvasElement {
  // 48x60 character sprite: double the original source resolution with added pixel detail.
  return canvas(48, 60, c => {
    c.fillStyle = '#0005'; c.fillRect(6, 54, 36, 4);
    c.fillStyle = '#3b3028'; c.fillRect(10, 5, 28, 13); c.fillRect(8, 11, 5, 16); c.fillRect(35, 11, 5, 16);
    c.fillStyle = '#6d4932'; c.fillRect(14, 8, 20, 6); c.fillRect(12, 16, 24, 5);
    c.fillStyle = '#f2c18f'; c.fillRect(14, 15, 20, 18); c.fillRect(18, 31, 12, 4);
    c.fillStyle = '#3b3028'; c.fillRect(18, 21, 4, 4); c.fillRect(28, 21, 4, 4);
    c.fillStyle = '#fff0cf'; c.fillRect(16, 19, 4, 2); c.fillRect(28, 19, 4, 2);
    c.fillStyle = '#b87561'; c.fillRect(22, 27, 6, 2);
    c.fillStyle = '#e6a878'; c.fillRect(12, 22, 3, 7); c.fillRect(33, 22, 3, 7);
    c.fillStyle = '#244d49'; c.fillRect(9, 33, 30, 16);
    c.fillStyle = color; c.fillRect(12, 33, 24, 14);
    c.fillStyle = '#f0d18a'; c.fillRect(20, 33, 8, 6);
    c.fillStyle = '#d9c99a'; c.fillRect(22, 39, 4, 3); c.fillRect(22, 45, 4, 2);
    c.fillStyle = '#f0c28f'; c.fillRect(5, 34, 7, 15); c.fillRect(36, 34, 7, 15);
    c.fillStyle = '#5b4938'; c.fillRect(12, 47, 10, 9); c.fillRect(26, 47, 10, 9);
    c.fillStyle = '#d8c69b'; c.fillRect(11, 55, 12, 3); c.fillRect(25, 55, 12, 3);
    c.fillStyle = '#fff0cf'; c.fillRect(13, 51, 4, 2); c.fillRect(29, 51, 4, 2);
  });
}
function tree(): HTMLCanvasElement {
  // Layered 96x112 tree sprite with a pixel-defined canopy and trunk.
  return canvas(96, 112, c => {
    c.fillStyle = '#5b402d'; c.fillRect(42, 56, 16, 48);
    c.fillStyle = '#8d6240'; c.fillRect(46, 66, 6, 34); c.fillRect(38, 78, 8, 5);
    c.fillStyle = '#214a35';
    [[10,40,76,48],[18,18,60,60],[29,5,42,40],[3,45,30,34],[63,33,29,38],[22,67,50,24]].forEach(([x,y,w,h])=>c.fillRect(x,y,w,h));
    c.fillStyle = '#34764b';
    [[6,40,34,33],[25,17,48,47],[56,28,34,39],[17,55,28,32],[44,63,37,24],[31,4,35,27]].forEach(([x,y,w,h])=>c.fillRect(x,y,w,h));
    c.fillStyle = '#65a95e';
    [[15,37,16,13],[30,12,18,13],[52,15,17,11],[67,42,15,12],[23,61,19,12],[47,54,15,11],[35,31,18,12]].forEach(([x,y,w,h])=>c.fillRect(x,y,w,h));
    c.fillStyle = '#91c873';
    [[19,29,7,5],[39,9,8,5],[59,24,7,5],[75,39,6,4],[28,54,8,5],[49,45,7,5],[13,48,6,4],[58,67,8,4]].forEach(([x,y,w,h])=>c.fillRect(x,y,w,h));
    c.fillStyle = '#b9dd86';
    [[31,21,3,3],[48,14,4,3],[72,32,3,3],[25,43,4,3],[54,56,4,3],[40,65,3,3],[16,62,3,3],[68,57,4,3]].forEach(([x,y,w,h])=>c.fillRect(x,y,w,h));
    c.fillStyle = '#2d6740'; c.fillRect(24, 90, 48, 6);
    c.fillStyle = '#765338'; c.fillRect(34, 104, 28, 5);
  });
}
class Village extends P.Scene {
  player:any; keys:any; wasd:any; action:any; npcs:any[]=[]; near:any=null; visited=new Set<number>();
  constructor(){ super({key:'Village'}); }
  preload():void {
    this.load.on('loaderror', (file:any) => {
      showLoadingError('Không tải được bản đồ (' + (file?.key || 'map') + '). Hãy thử tải lại game.');
    });
    this.load.tilemapTiledJSON('map','./maps/village.json');
  }
  create():void {
    this.textures.addCanvas('tiles',tiles()); this.textures.addCanvas('hero',person('#4c9d8a')); this.textures.addCanvas('tree',tree());
    ['#c17a43','#698bc1','#9b73b7','#74a66c','#c5a04e'].forEach((c,i)=>this.textures.addCanvas('npc'+i,person(c)));
    const m=this.make.tilemap({key:'map'}),set=m.addTilesetImage('terrain','tiles',64,64,0,0),ground=m.createLayer('Ground',set,0,0); ground.setCollision([3]);
    this.physics.world.setBounds(0,0,m.widthInPixels,m.heightInPixels); this.cameras.main.setBounds(0,0,m.widthInPixels,m.heightInPixels);
    const sp=m.getObjectLayer('Spawn').objects[0]; this.player=this.physics.add.sprite(sp.x,sp.y,'hero').setCollideWorldBounds(true); this.player.body.setSize(32,36).setOffset(8,20);
    m.getObjectLayer('Buildings').objects.forEach((o:any)=>{
      const g=this.add.graphics(),x=Math.round(o.x),y=Math.round(o.y),w=Math.round(o.width),h=Math.round(o.height);
      // Double-resolution facade with layered roof, walls, timber and glass.
      g.fillStyle(0x40553c).fillRect(x+10,y+h-22,w-20,22);
      g.fillStyle(0x344d37).fillRect(x-6,y+34,w+12,h-34);
      g.fillStyle(0xe3d2a7).fillRect(x+6,y+44,w-12,h-54);
      g.fillStyle(0xc4b389).fillRect(x+6,y+h-42,w-12,10);
      g.fillStyle(0x254b38).fillRect(x-8,y+10,w+16,44);
      g.fillStyle(0x477e50).fillRect(x,y,w,44);
      g.fillStyle(0x74a75c).fillRect(x+8,y+6,w-16,10);
      g.fillStyle(0x315b42).fillRect(x+20,y+24,w-40,6);
      // Windows: dark timber frames, blue panes and clear highlights.
      g.fillStyle(0x76533c).fillRect(x+26,y+70,40,38);
      g.fillStyle(0x6cb1b0).fillRect(x+32,y+76,28,26);
      g.fillStyle(0xd7e5b1).fillRect(x+34,y+78,7,6);
      g.fillStyle(0x76533c).fillRect(x+w-66,y+70,40,38);
      g.fillStyle(0x6cb1b0).fillRect(x+w-60,y+76,28,26);
      g.fillStyle(0xd7e5b1).fillRect(x+w-58,y+78,7,6);
      g.fillStyle(0x684832).fillRect(x+w/2-20,y+h-60,40,60);
      g.fillStyle(0xa9774d).fillRect(x+w/2-14,y+h-54,28,54);
      g.fillStyle(0xe5c17e).fillRect(x+w/2+8,y+h-32,4,4);
      g.setDepth(y+h);
      this.add.text(x+w/2,y-14,o.name,{fontSize:'20px',fontFamily:'Arial, sans-serif',fontStyle:'bold',color:'#fff8df',stroke:'#173927',strokeThickness:5,backgroundColor:'#244c39',padding:{x:14,y:10}}).setOrigin(.5,1).setDepth(y+h+1);
      const b=this.add.rectangle(x+w/2,y+h/2,w-24,h-40,0,0);this.physics.add.existing(b,true);this.physics.add.collider(this.player,b);
    });
    m.getObjectLayer('Decorations').objects.forEach((o:any)=>{this.add.image(o.x,o.y,'tree').setOrigin(.5,.8).setDepth(o.y);const b=this.add.rectangle(o.x,o.y+12,28,24,0,0);this.physics.add.existing(b,true);this.physics.add.collider(this.player,b);});
    this.npcs=m.getObjectLayer('NPCs').objects.map((o:any,i:number)=>{
      const p=Object.fromEntries((o.properties||[]).map((v:any)=>[v.name,v.value]));
      this.add.image(o.x,o.y,'npc'+i).setDepth(o.y+2);
      this.add.text(o.x,o.y-54,o.name,{fontSize:'19px',fontFamily:'Arial, sans-serif',fontStyle:'bold',color:'#fffdf0',stroke:'#183927',strokeThickness:5,backgroundColor:'#28543b',padding:{x:14,y:10}}).setOrigin(.5,1).setDepth(o.y+4);
      return {...o,...p};
    });
    this.physics.add.collider(this.player,ground);
    const camera=this.cameras.main;
    // 2x supersampling is handled by the game canvas display scale, not camera zoom.
    // This preserves the original world footprint and walking speed on screen.
    camera.setZoom(0.5);
    camera.setRoundPixels(true);
    camera.startFollow(this.player,true,.18,.18);
    this.keys=this.input.keyboard.createCursorKeys();this.wasd=this.input.keyboard.addKeys('W,A,S,D');this.action=this.input.keyboard.addKeys('E,SPACE');this.input.keyboard.addCapture(['UP','DOWN','LEFT','RIGHT','SPACE']);
    this.add.text(28,28,'LÀNG KHỞI ĐẦU',{fontSize:'22px',fontFamily:'Arial, sans-serif',fontStyle:'bold',color:'#fff4ce',stroke:'#173927',strokeThickness:6,backgroundColor:'#204c3a',padding:{x:18,y:14}}).setScrollFactor(0).setDepth(999);
    if (loadingWatchdog) window.clearTimeout(loadingWatchdog); $('loading-cover')?.classList.add('done');toast('Chào mừng đến Word Quest!');
  }
  update():void {
    if(!this.player||!this.keys)return;
    let x=(this.keys.left.isDown||this.wasd.A.isDown?-1:0)+(this.keys.right.isDown||this.wasd.D.isDown?1:0)+touch.x;
    let y=(this.keys.up.isDown||this.wasd.W.isDown?-1:0)+(this.keys.down.isDown||this.wasd.S.isDown?1:0)+touch.y;
    const n=Math.hypot(x,y);if(n>1){x/=n;y/=n;}this.player.setVelocity(x*280,y*280).setDepth(this.player.y+10);
    this.near=this.npcs.map(v=>({v,d:P.Math.Distance.Between(this.player.x,this.player.y,v.x,v.y)})).filter(v=>v.d<148).sort((a,b)=>a.d-b.d)[0]?.v||null;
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
  ['dialog-close','dialog-continue'].forEach(id=>$(id)?.addEventListener('click',close));
  document.getElementById('loading-retry')?.addEventListener('click',()=>window.location.reload());
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});

  if(!P){showLoadingError('Không tải được Phaser. Kiểm tra kết nối mạng rồi thử lại.');return;}

  try {
    controls();
    game = new P.Game({
      type:P.AUTO,
      parent:'game-root',
      width:Math.max(320,window.innerWidth),
      height:Math.max(240,window.innerHeight),
      backgroundColor:'#79b96b',
      scale:{
        mode:P.Scale.RESIZE,
        autoCenter:P.Scale.CENTER_BOTH
      },
      pixelArt:true,
      antialias:false,
      antialiasGL:false,
      roundPixels:true,
      physics:{default:'arcade',arcade:{debug:false}},
      scene:[Village]
    });

    loadingWatchdog = window.setTimeout(()=>{
      const cover=$('loading-cover');
      if(cover && !cover.classList.contains('done')) {
        showLoadingError('Game khởi động quá lâu. Hãy thử tải lại; nếu vẫn lỗi, gửi ảnh màn hình cho giáo viên.');
      }
    },15000);

    window.addEventListener('error', ()=>{
      const cover=$('loading-cover');
      if(cover && !cover.classList.contains('done')) showLoadingError('Game gặp lỗi khi khởi động. Hãy thử tải lại trang.');
    });
    window.addEventListener('unhandledrejection', ()=>{
      const cover=$('loading-cover');
      if(cover && !cover.classList.contains('done')) showLoadingError('Game gặp lỗi khi tải dữ liệu. Hãy thử tải lại trang.');
    });
    window.addEventListener('pagehide',()=>game?.destroy(true),{once:true});
  } catch (error) {
    showLoadingError('Không thể khởi động game. Hãy thử tải lại trang.');
    console.error('Word Quest boot error:', error);
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();

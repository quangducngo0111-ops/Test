"use strict";
/* Word Quest · one continuous overworld. Tiled object layers own district/building/NPC placement. */
const P = window.Phaser, $ = (id) => document.getElementById(id), touch = { x: 0, y: 0, action: false };
let game;
const CONFIG = { title: 'Word Quest', tileSize: 32, walkSpeed: 76, worldWidth: 120, worldHeight: 90, npcRadius: 145, labelRadius: 132 };
function toast(s) { const e = $('toast'); if (e) {
    e.textContent = s;
    e.classList.add('show');
    setTimeout(() => e.classList.remove('show'), 2200);
} }
function objectLayerObjects(map, name) { const layer = map.getObjectLayer(name); if (!layer || !Array.isArray(layer.objects)) {
    const available = (map.objects || []).map((v) => v?.name || '(unnamed)').join(', ') || 'không có object layer nào';
    throw new Error('Không đọc được layer "' + name + '". Các layer đối tượng Phaser nhận được: ' + available + '. Hãy tải lại dữ liệu bản đồ.');
} return layer.objects; }
function loadingError(s) { const e = $('loading-cover'), l = e?.querySelector('small'); if (l)
    l.textContent = s; const b = $('loading-retry'); if (b)
    b.hidden = false; }
function talk(n) { const b = window.WordQuestBackend; if (b?.isReady()) {
    b.openNpcQuiz(String(n.topic), n.name, n.npcKey || '', n.description || '');
    return;
} const set = (id, v) => { const e = $(id); if (e)
    e.textContent = v; }; set('dialog-title', n.name); set('dialog-icon', n.emoji || '🧑‍🎓'); set('dialog-topic', 'Chủ đề · ' + String(n.topic).toUpperCase()); set('dialog-text', (n.role || 'Cư dân') + ' · ' + (n.description || '') + ' Hãy cấu hình Supabase để mở quiz và lưu coin.'); $('dialog')?.removeAttribute('hidden'); }
function canvas(w, h, draw) { const a = document.createElement('canvas'); a.width = w; a.height = h; const c = a.getContext('2d'); if (!c)
    throw Error('Canvas unavailable'); c.imageSmoothingEnabled = false; draw(c); return a; }
function tiles() { return canvas(128, 32, c => ['#79b96b', '#c9a46b', '#4b9696', '#b9bea0'].forEach((v, i) => { c.fillStyle = v; c.fillRect(i * 32, 0, 32, 32); c.fillStyle = '#0002'; for (let k = 0; k < 5; k++)
    c.fillRect(i * 32 + (k * 11) % 29, (k * 7) % 29, 3, 2); })); }
function person(color) { return canvas(24, 30, c => { c.fillStyle = '#0005'; c.fillRect(3, 27, 18, 2); c.fillStyle = '#493629'; c.fillRect(5, 2, 14, 7); c.fillRect(4, 5, 3, 8); c.fillRect(17, 5, 3, 8); c.fillStyle = '#f2c18f'; c.fillRect(7, 7, 10, 9); c.fillStyle = '#3b3028'; c.fillRect(9, 10, 2, 2); c.fillRect(14, 10, 2, 2); c.fillStyle = '#244d49'; c.fillRect(5, 16, 14, 8); c.fillStyle = color; c.fillRect(6, 16, 12, 7); c.fillStyle = '#5b4938'; c.fillRect(6, 23, 5, 5); c.fillRect(14, 23, 5, 5); }); }
function tree() { return canvas(48, 56, c => { c.fillStyle = '#62452f'; c.fillRect(21, 29, 8, 24); c.fillStyle = '#244d39'; c.fillRect(5, 19, 38, 27); c.fillRect(10, 9, 28, 26); c.fillRect(16, 3, 17, 17); c.fillStyle = '#34764b'; c.fillRect(3, 19, 17, 19); c.fillRect(27, 14, 17, 23); c.fillRect(12, 7, 25, 25); c.fillStyle = '#65a95e'; c.fillRect(9, 17, 9, 7); c.fillRect(19, 6, 9, 7); c.fillRect(30, 20, 10, 7); }); }
function stone() { return canvas(64, 76, c => { c.fillStyle = '#0005'; c.fillRect(7, 68, 50, 5); c.fillStyle = '#4a5147'; c.fillRect(8, 28, 48, 40); c.fillStyle = '#7c8b75'; c.fillRect(12, 24, 40, 42); c.fillStyle = '#a8b69a'; c.fillRect(18, 18, 28, 48); c.fillStyle = '#d7c58c'; c.fillRect(22, 13, 20, 9); c.fillStyle = '#b5d7ca'; c.fillRect(24, 29, 16, 30); c.fillStyle = '#e8fff0'; c.fillRect(29, 34, 6, 18); c.fillStyle = '#e6d28b'; c.fillRect(29, 5, 6, 6); }); }
class Village extends P.Scene {
    constructor() {
        super({ key: 'Village' });
        this.npcs = [];
        this.near = null;
        this.mouseMoveActive = false;
        this.mouseTarget = { x: 0, y: 0 };
        this.districts = [];
        this.activeDistrict = 'village';
    }
    preload() { this.load.on('loaderror', () => loadingError('Không tải được bản đồ. Hãy tải lại game.')); this.load.tilemapTiledJSON('overworld', './maps/village.json?v=20261217-overworld2'); }
    create() {
        this.textures.addCanvas('tiles', tiles());
        this.textures.addCanvas('hero', person('#4c9d8a'));
        this.textures.addCanvas('tree', tree());
        this.textures.addCanvas('portal-stone', stone());
        ['#bd7843', '#698bc1', '#9b73b7', '#74a66c', '#c5a04e'].forEach((v, i) => this.textures.addCanvas('npc' + i, person(v)));
        const m = this.make.tilemap({ key: 'overworld' }), set = m.addTilesetImage('terrain', 'tiles', 32, 32, 0, 0), ground = m.createLayer('Ground', set, 0, 0);
        ground.setCollision([3]);
        ground.setCullPadding(2, 2);
        this.physics.world.setBounds(0, 0, m.widthInPixels, m.heightInPixels);
        this.cameras.main.setBounds(0, 0, m.widthInPixels, m.heightInPixels);
        const spawnObjects = objectLayerObjects(m, 'Spawn');
        if (!spawnObjects[0])
            throw new Error('Layer Spawn chưa có điểm xuất hiện.');
        const sp = spawnObjects[0];
        this.player = this.physics.add.sprite(sp.x, sp.y, 'hero').setCollideWorldBounds(true);
        this.player.body.setSize(16, 18).setOffset(4, 10);
        objectLayerObjects(m, 'Districts').forEach((o) => { const p = Object.fromEntries((o.properties || []).map((v) => [v.name, v.value])); const d = { ...o, ...p }; this.districts.push(d); const g = this.add.graphics().setDepth(0); g.fillStyle(0x315d45, .10).fillRoundedRect(o.x, o.y, o.width, o.height, 24); g.lineStyle(2, 0xe8d69a, .25).strokeRoundedRect(o.x, o.y, o.width, o.height, 24); });
        objectLayerObjects(m, 'Buildings').forEach((o) => { const x = o.x, y = o.y, w = o.width, h = o.height, v = Number((o.properties || []).find((p) => p.name === 'variant')?.value || 0), g = this.add.graphics().setDepth(y + h); g.fillStyle(0x38513b).fillRect(x - 5, y + 10, w + 10, h + 18); g.fillStyle(0xe6d6b2).fillRect(x, y + 18, w, h + 8); g.fillStyle([0x477b50, 0x98684b, 0x536d91][v % 3]).fillRect(x - 5, y, w + 10, 22); g.fillStyle(0x6a4a35).fillRect(x + w / 2 - 10, y + h + 2, 20, 26); g.fillStyle(0x7db4b0).fillRect(x + 7, y + 26, 13, 12); g.fillStyle(0x7db4b0).fillRect(x + w - 20, y + 26, 13, 12); this.add.text(x + w / 2, y - 6, o.name, { fontFamily: 'Be Vietnam Pro, sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#fff9e7', stroke: '#183c2f', strokeThickness: 5, backgroundColor: '#183c2f', padding: { x: 7, y: 5 } }).setOrigin(.5, 1).setDepth(y + h + 2); const body = this.add.rectangle(x + w / 2, y + h / 2, w - 8, h + 10, 0, 0); this.physics.add.existing(body, true); this.physics.add.collider(this.player, body); });
        objectLayerObjects(m, 'Props').forEach((o) => { const kind = (o.properties || []).find((v) => v.name === 'kind')?.value; if (kind === 'tree')
            this.add.image(o.x, o.y, 'tree').setOrigin(.5, .8).setDepth(o.y);
        else
            this.add.circle(o.x, o.y, 4, 0xf0d17c).setDepth(o.y); });
        this.npcs = objectLayerObjects(m, 'NPCs').map((o, i) => { const p = Object.fromEntries((o.properties || []).map((v) => [v.name, v.value])); const n = { ...o, ...p }; this.add.image(o.x, o.y, 'npc' + (i % 5)).setDepth(o.y + 2); n.label = this.add.text(o.x, o.y - 28, o.name, { fontFamily: 'Be Vietnam Pro, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#fffdf0', stroke: '#173927', strokeThickness: 5, backgroundColor: '#173927', padding: { x: 7, y: 5 } }).setOrigin(.5, 1).setDepth(o.y + 4).setVisible(false); return n; });
        const portalObjects = objectLayerObjects(m, 'PortalStone');
        if (!portalObjects[0])
            throw new Error('Layer PortalStone chưa có vị trí đá dịch chuyển.');
        const po = portalObjects[0];
        this.portal = this.physics.add.staticSprite(po.x, po.y, 'portal-stone');
        this.portal.setDepth(po.y + 4);
        this.portal.setInteractive({ useHandCursor: true });
        this.portal.on('pointerdown', () => this.openPortal());
        this.physics.add.collider(this.player, ground);
        this.cameras.main.setRoundPixels(true).startFollow(this.player, true, .12, .12);
        this.scale.on('resize', () => this.cameras.main.setRoundPixels(true));
        this.keys = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,A,S,D');
        this.action = this.input.keyboard.addKeys('E,SPACE');
        this.input.keyboard.addCapture(['UP', 'DOWN', 'LEFT', 'RIGHT', 'SPACE']);
        this.mouseMarker = this.add.circle(0, 0, 9, 0xf4d58b, .85).setStrokeStyle(2, 0x173927).setDepth(2000).setVisible(false);
        this.input.on('pointerdown', (p) => { if (p.leftButtonDown() && !this.isUi(p)) {
            this.mouseMoveActive = true;
            this.mouseTarget.x = p.worldX;
            this.mouseTarget.y = p.worldY;
            this.mouseMarker.setPosition(p.worldX, p.worldY).setVisible(true);
        } });
        this.input.on('pointermove', (p) => { if (this.mouseMoveActive && p.isDown) {
            this.mouseTarget.x = p.worldX;
            this.mouseTarget.y = p.worldY;
            this.mouseMarker.setPosition(p.worldX, p.worldY);
        } });
        const stop = () => { this.mouseMoveActive = false; this.mouseMarker.setVisible(false); };
        this.input.on('pointerup', stop);
        this.input.on('pointerupoutside', stop);
        this.add.text(16, 16, 'Vương quốc Word Quest', { fontFamily: 'Be Vietnam Pro, sans-serif', fontSize: '18px', fontStyle: 'bold', color: '#fff4ce', stroke: '#173927', strokeThickness: 5, backgroundColor: '#173927', padding: { x: 10, y: 7 } }).setScrollFactor(0).setDepth(999);
        this.setupHud();
        window.WordQuestTravel = { go: () => toast('Các khu học tập được kết nối bằng đường bộ. Hãy đi bộ để khám phá.'), setCurrent: (key) => { document.body.dataset.wqZone = key; window.dispatchEvent(new CustomEvent('wq-zone-change', { detail: { key } })); }, zones: this.districts };
        window.WordQuestTravel.setCurrent('village');
        window.WordQuestTest = { moveTo: (x, y) => this.player.setPosition(x, y), openPortal: () => this.openPortal(), getFps: () => this.game.loop.actualFps };
        $('loading-cover')?.classList.add('done');
        toast('Chào mừng đến vương quốc Word Quest!');
    }
    setupHud() { $('quest-toggle')?.addEventListener('click', () => { const p = $('hud-quest'), b = $('quest-toggle'); const x = p?.classList.toggle('expanded') || false; b?.setAttribute('aria-expanded', String(x)); }); $('portal-stone-open')?.addEventListener('click', () => this.openPortal()); $('portal-close')?.addEventListener('click', () => this.closePortal()); $('portal-stone-menu')?.querySelectorAll('[data-portal-choice]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.portalChoice === 'close')
        this.closePortal();
    else if (b.dataset.portalChoice === 'adventure')
        toast('Khu săn quái sẽ được kết nối khi triển khai Mốc phiêu lưu.');
    else
        toast('Visitor castle cần RPC chỉ đọc và dữ liệu lâu đài từ Supabase.'); })); const sel = $('font-size-setting'), saved = localStorage.getItem('wq-font-scale') || 'normal'; document.documentElement.dataset.fontScale = saved; if (sel) {
        sel.value = saved;
        sel.addEventListener('change', () => { document.documentElement.dataset.fontScale = sel.value; localStorage.setItem('wq-font-scale', sel.value); });
    } }
    isUi(p) { return p.y < 82 || p.x > this.scale.width - 250 || p.y > this.scale.height - 150; }
    openPortal() { $('portal-stone-menu')?.removeAttribute('hidden'); this.mouseMoveActive = false; }
    closePortal() { $('portal-stone-menu')?.setAttribute('hidden', ''); }
    update() {
        if (!this.player || !this.keys)
            return;
        let x = (this.keys.left.isDown || this.wasd.A.isDown ? -1 : 0) + (this.keys.right.isDown || this.wasd.D.isDown ? 1 : 0) + touch.x, y = (this.keys.up.isDown || this.wasd.W.isDown ? -1 : 0) + (this.keys.down.isDown || this.wasd.S.isDown ? 1 : 0) + touch.y;
        if (this.mouseMoveActive && x === 0 && y === 0) {
            const dx = this.mouseTarget.x - this.player.x, dy = this.mouseTarget.y - this.player.y, d = Math.hypot(dx, dy);
            if (d > 14) {
                x = dx / d;
                y = dy / d;
            }
            else {
                this.mouseMoveActive = false;
                this.mouseMarker.setVisible(false);
            }
        }
        const n = Math.hypot(x, y);
        if (n > 1) {
            x /= n;
            y /= n;
        }
        this.player.setVelocity(x * CONFIG.walkSpeed, y * CONFIG.walkSpeed).setDepth(this.player.y + 5);
        const near = this.npcs.map(v => ({ v, d: P.Math.Distance.Between(this.player.x, this.player.y, v.x, v.y) })).filter(v => v.d < CONFIG.npcRadius).sort((a, b) => a.d - b.d)[0], pd = P.Math.Distance.Between(this.player.x, this.player.y, this.portal.x, this.portal.y);
        this.near = pd < 125 && (!near || pd < near.d) ? { portal: true, name: 'Đá Dịch Chuyển' } : near?.v || null;
        this.npcs.forEach(v => v.label.setVisible(P.Math.Distance.Between(this.player.x, this.player.y, v.x, v.y) < CONFIG.labelRadius || this.near === v));
        const d = this.districts.find(v => this.player.x >= v.x && this.player.x <= v.x + v.width && this.player.y >= v.y && this.player.y <= v.y + v.height), key = d?.key || 'village';
        if (key !== this.activeDistrict) {
            this.activeDistrict = key;
            window.WordQuestTravel.setCurrent(key);
            const banner = $('district-banner');
            if (banner) {
                banner.innerHTML = '<b>' + d.name + '</b><small>' + String(d.topic).toUpperCase() + '</small>';
                banner.classList.add('show');
                setTimeout(() => banner.classList.remove('show'), 2000);
            }
        }
        const hint = $('interaction-hint');
        if (hint) {
            hint.textContent = this.near ? 'E / Chạm · ' + (this.near.portal ? 'Đá Dịch Chuyển' : this.near.name) : '';
            hint.hidden = !this.near;
        }
        if (P.Input.Keyboard.JustDown(this.action.E) || P.Input.Keyboard.JustDown(this.action.SPACE) || touch.action) {
            touch.action = false;
            if (this.near) {
                if (this.near.portal)
                    this.openPortal();
                else
                    talk(this.near);
            }
            else
                toast('Hãy đến gần NPC hoặc Đá Dịch Chuyển.');
        }
    }
}
function controls() { const pad = $('joystick'), knob = $('joystick-knob'), btn = $('interact-button'); if (!pad || !knob)
    return; let id = null; const move = (e) => { const r = pad.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, max = r.width * .29, k = Math.min(1, max / (Math.hypot(dx, dy) || 1)); touch.x = dx * k / max; touch.y = dy * k / max; knob.style.transform = 'translate(calc(-50% + ' + dx * k + 'px),calc(-50% + ' + dy * k + 'px))'; }; const reset = () => { id = null; touch.x = touch.y = 0; knob.style.transform = 'translate(-50%,-50%)'; }; pad.addEventListener('pointerdown', e => { id = e.pointerId; pad.setPointerCapture(id); move(e); }); pad.addEventListener('pointermove', e => { if (id === e.pointerId)
    move(e); }); pad.addEventListener('pointerup', reset); pad.addEventListener('pointercancel', reset); btn?.addEventListener('pointerdown', e => { e.preventDefault(); touch.action = true; }); }
function start() { ['dialog-close', 'dialog-continue'].forEach(id => $(id)?.addEventListener('click', () => $('dialog')?.setAttribute('hidden', ''))); document.addEventListener('keydown', e => { if (e.key === 'Escape') {
    $('dialog')?.setAttribute('hidden', '');
    $('portal-stone-menu')?.setAttribute('hidden', '');
} }); if (!P) {
    loadingError('Không tải được thư viện game.');
    return;
} controls(); game = new P.Game({ type: P.AUTO, parent: 'game-root', width: innerWidth, height: innerHeight, backgroundColor: '#79b96b', scale: { mode: P.Scale.RESIZE, autoCenter: P.Scale.CENTER_BOTH }, pixelArt: true, antialias: false, antialiasGL: false, roundPixels: true, physics: { default: 'arcade', arcade: { debug: false } }, scene: [Village] }); window.WordQuestGame = game; }
if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', start, { once: true });
else
    start();
window.addEventListener('pagehide', () => game?.destroy(true));

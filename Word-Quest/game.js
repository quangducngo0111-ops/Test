"use strict";
/* Word Quest · Milestone 1 source (TypeScript). Phaser is loaded from the pinned CDN. */
const P = window.Phaser;
const $ = (id) => document.getElementById(id);
const touch = { x: 0, y: 0, action: false };
let game;
function toast(s) { const e = $('toast'); if (e) {
    e.textContent = s;
    e.classList.add('show');
    window.setTimeout(() => e.classList.remove('show'), 1900);
} }
function close() { $('dialog')?.setAttribute('hidden', ''); }
function loadingError(message) {
    const cover = $('loading-cover');
    const label = cover?.querySelector('small');
    if (label)
        label.textContent = message;
    const retry = $('loading-retry');
    if (retry)
        retry.hidden = false;
}
function talk(n) {
    const backend = window.WordQuestBackend;
    if (backend?.isReady()) {
        backend.openNpcQuiz(String(n.topic), n.name, n.npcKey || '', n.description || '');
        return;
    }
    $('dialog-title').textContent = n.name;
    $('dialog-icon').textContent = n.emoji || '🧑‍🌾';
    $('dialog-topic').textContent = 'CHỦ ĐỀ · ' + n.topic.toUpperCase();
    $('dialog-text').textContent = n.role + ' · ' + n.description + ' Hãy cấu hình Supabase để mở quiz và lưu coin.';
    $('dialog').removeAttribute('hidden');
}
function canvas(w, h, draw) {
    const a = document.createElement('canvas');
    a.width = w;
    a.height = h;
    const c = a.getContext('2d');
    if (!c)
        throw new Error('Canvas unavailable');
    c.imageSmoothingEnabled = false;
    draw(c);
    return a;
}
function tiles() {
    return canvas(128, 32, c => {
        const x = [0, 32, 64, 96];
        // Four hand-drawn 32px tiles: grass, packed earth, water and pale stone.
        c.fillStyle = '#79b96b';
        c.fillRect(x[0], 0, 32, 32);
        c.fillStyle = '#6ba65e';
        [[3, 5, 4, 2], [18, 3, 3, 3], [9, 14, 3, 2], [24, 18, 4, 2], [4, 25, 3, 3], [17, 27, 5, 2]].forEach(([a, b, w, h]) => c.fillRect(a, b, w, h));
        c.fillStyle = '#9bd27a';
        [[12, 4, 2, 2], [25, 9, 2, 2], [4, 17, 2, 2], [15, 21, 3, 2], [28, 27, 2, 2]].forEach(([a, b, w, h]) => c.fillRect(a, b, w, h));
        c.fillStyle = '#d2ad73';
        c.fillRect(x[1], 0, 32, 32);
        c.fillStyle = '#bd945d';
        [[2, 4, 5, 3], [19, 2, 4, 2], [10, 11, 6, 2], [25, 15, 4, 3], [4, 23, 4, 3], [17, 27, 7, 2]].forEach(([a, b, w, h]) => c.fillRect(32 + a, b, w, h));
        c.fillStyle = '#e4c58c';
        [[11, 5, 2, 2], [24, 9, 3, 2], [4, 17, 2, 2], [16, 20, 3, 2], [27, 25, 2, 2]].forEach(([a, b, w, h]) => c.fillRect(32 + a, b, w, h));
        c.fillStyle = '#4b9696';
        c.fillRect(x[2], 0, 32, 32);
        c.fillStyle = '#367d82';
        [[0, 7, 11, 2], [17, 2, 9, 2], [5, 19, 12, 2], [21, 25, 10, 2]].forEach(([a, b, w, h]) => c.fillRect(64 + a, b, w, h));
        c.fillStyle = '#8bd0bd';
        [[3, 5, 8, 1], [19, 4, 7, 1], [10, 17, 9, 1], [23, 23, 6, 1]].forEach(([a, b, w, h]) => c.fillRect(64 + a, b, w, h));
        c.fillStyle = '#b9bea0';
        c.fillRect(x[3], 0, 32, 32);
        c.fillStyle = '#92977d';
        [[2, 3, 5, 3], [18, 7, 4, 2], [8, 14, 7, 2], [25, 17, 4, 3], [3, 25, 5, 2], [17, 27, 6, 2]].forEach(([a, b, w, h]) => c.fillRect(96 + a, b, w, h));
        c.fillStyle = '#d9d8b9';
        [[10, 4, 2, 2], [25, 10, 3, 2], [4, 19, 2, 2], [18, 21, 3, 2], [28, 28, 2, 2]].forEach(([a, b, w, h]) => c.fillRect(96 + a, b, w, h));
        c.fillStyle = '#ffffff18';
        [0, 32, 64, 96].forEach(a => c.fillRect(a, 0, 32, 1));
    });
}
function portalSprite(glow) {
    return canvas(56, 72, c => {
        // Dark stone frame and bright portal opening (pixel-art, no external assets).
        c.fillStyle = '#0007';
        c.fillRect(9, 66, 38, 4);
        c.fillStyle = '#173c35';
        c.fillRect(7, 8, 42, 58);
        c.fillStyle = '#f4d58b';
        c.fillRect(7, 8, 8, 58);
        c.fillRect(41, 8, 8, 58);
        c.fillStyle = '#ffe9a8';
        c.fillRect(15, 4, 26, 8);
        c.fillRect(15, 60, 26, 6);
        c.fillStyle = '#a77a3e';
        c.fillRect(2, 18, 6, 40);
        c.fillRect(48, 18, 6, 40);
        c.fillStyle = glow;
        c.fillRect(16, 14, 24, 43);
        c.fillStyle = '#d9fff0';
        c.fillRect(21, 20, 14, 30);
        c.fillStyle = '#ffffff';
        c.fillRect(24, 25, 4, 4);
        c.fillRect(31, 39, 4, 4);
        c.fillStyle = '#f8e7a2';
        c.fillRect(26, 9, 4, 4);
        c.fillRect(4, 8, 4, 4);
        c.fillRect(48, 8, 4, 4);
        c.fillStyle = '#765337';
        c.fillRect(3, 63, 50, 5);
    });
}
function person(color) {
    return canvas(24, 30, c => {
        c.fillStyle = '#0005';
        c.fillRect(3, 27, 18, 2);
        c.fillStyle = '#493629';
        c.fillRect(5, 2, 14, 7);
        c.fillRect(4, 5, 3, 8);
        c.fillRect(17, 5, 3, 8);
        c.fillStyle = '#6d4932';
        c.fillRect(7, 4, 10, 3);
        c.fillStyle = '#f2c18f';
        c.fillRect(7, 7, 10, 9);
        c.fillRect(9, 15, 6, 2);
        c.fillStyle = '#3b3028';
        c.fillRect(9, 10, 2, 2);
        c.fillRect(14, 10, 2, 2);
        c.fillStyle = '#fff0cf';
        c.fillRect(8, 9, 2, 1);
        c.fillRect(14, 9, 2, 1);
        c.fillStyle = '#b87561';
        c.fillRect(11, 13, 3, 1);
        c.fillStyle = '#f0c28f';
        c.fillRect(3, 16, 3, 7);
        c.fillRect(18, 16, 3, 7);
        c.fillStyle = '#244d49';
        c.fillRect(5, 16, 14, 8);
        c.fillStyle = color;
        c.fillRect(6, 16, 12, 7);
        c.fillStyle = '#f0d18a';
        c.fillRect(10, 16, 4, 3);
        c.fillStyle = '#5b4938';
        c.fillRect(6, 23, 5, 5);
        c.fillRect(14, 23, 5, 5);
        c.fillStyle = '#d8c69b';
        c.fillRect(6, 27, 5, 1);
        c.fillRect(14, 27, 5, 1);
    });
}
function tree() {
    return canvas(48, 56, c => {
        c.fillStyle = '#62452f';
        c.fillRect(21, 29, 8, 24);
        c.fillStyle = '#8d6240';
        c.fillRect(23, 34, 3, 16);
        c.fillStyle = '#244d39';
        c.fillRect(5, 19, 38, 27);
        c.fillRect(10, 9, 28, 26);
        c.fillRect(16, 3, 17, 17);
        c.fillStyle = '#34764b';
        c.fillRect(3, 19, 17, 19);
        c.fillRect(27, 14, 17, 23);
        c.fillRect(12, 7, 25, 25);
        c.fillStyle = '#65a95e';
        c.fillRect(9, 17, 9, 7);
        c.fillRect(19, 6, 9, 7);
        c.fillRect(30, 20, 10, 7);
        c.fillRect(14, 29, 8, 6);
        c.fillStyle = '#91c873';
        c.fillRect(13, 13, 4, 3);
        c.fillRect(24, 9, 5, 3);
        c.fillRect(33, 17, 4, 3);
        c.fillRect(7, 26, 4, 3);
        c.fillStyle = '#b2d781';
        c.fillRect(19, 19, 3, 2);
        c.fillRect(30, 28, 3, 2);
        c.fillStyle = '#765338';
        c.fillRect(18, 51, 14, 3);
    });
}
class Village extends P.Scene {
    constructor() {
        super({ key: 'Village' });
        this.npcs = [];
        this.gates = [];
        this.near = null;
        this.visited = new Set();
        this.mouseMoveActive = false;
        this.mouseTarget = { x: 0, y: 0 };
        this.mouseMarker = null;
    }
    preload() {
        this.load.on('loaderror', (file) => loadingError('Không tải được dữ liệu bản đồ. Hãy thử tải lại game.'));
        this.load.tilemapTiledJSON('map', './maps/village.json');
    }
    create() {
        this.textures.addCanvas('tiles', tiles());
        this.textures.addCanvas('hero', person('#4c9d8a'));
        this.textures.addCanvas('tree', tree());
        ['#38cbd0', '#f1a64c', '#75c7eb', '#b38be8', '#63d6b4', '#9bd46b', '#6ea4ec', '#e0a66b'].forEach((color, i) => this.textures.addCanvas('learning-portal-' + i, portalSprite(color)));
        ['#c17a43', '#698bc1', '#9b73b7', '#74a66c', '#c5a04e'].forEach((c, i) => this.textures.addCanvas('npc' + i, person(c)));
        const m = this.make.tilemap({ key: 'map' }), set = m.addTilesetImage('terrain', 'tiles', 32, 32, 0, 0), ground = m.createLayer('Ground', set, 0, 0);
        ground.setCollision([3]);
        this.physics.world.setBounds(0, 0, m.widthInPixels, m.heightInPixels);
        this.cameras.main.setBounds(0, 0, m.widthInPixels, m.heightInPixels);
        const sp = m.getObjectLayer('Spawn').objects[0];
        this.player = this.physics.add.sprite(sp.x, sp.y, 'hero').setCollideWorldBounds(true);
        this.player.body.setSize(16, 18).setOffset(4, 10);
        m.getObjectLayer('Buildings').objects.forEach((o) => {
            const g = this.add.graphics(), x = Math.round(o.x), y = Math.round(o.y), w = Math.round(o.width), h = Math.round(o.height);
            g.fillStyle(0x40553c).fillRect(x + 5, y + 68, w - 10, 10);
            g.fillStyle(0x344d37).fillRect(x - 3, y + 17, w + 6, h - 17);
            g.fillStyle(0xe3d2a7).fillRect(x + 3, y + 22, w - 6, h - 22);
            g.fillStyle(0xc4b389).fillRect(x + 3, y + 61, w - 6, 5);
            g.fillStyle(0x254b38).fillRect(x - 4, y + 5, w + 8, 22);
            g.fillStyle(0x477e50).fillRect(x, y, w, 22);
            g.fillStyle(0x74a75c).fillRect(x + 4, y + 3, w - 8, 5);
            g.fillStyle(0x315b42).fillRect(x + 10, y + 12, w - 20, 3);
            g.fillStyle(0x76533c).fillRect(x + 13, y + 35, 20, 19);
            g.fillStyle(0x6cb1b0).fillRect(x + 15, y + 37, 16, 15);
            g.fillStyle(0xd7e5b1).fillRect(x + 16, y + 38, 3, 3);
            g.fillStyle(0x76533c).fillRect(x + w - 33, y + 35, 20, 19);
            g.fillStyle(0x6cb1b0).fillRect(x + w - 31, y + 37, 16, 15);
            g.fillStyle(0xd7e5b1).fillRect(x + w - 30, y + 38, 3, 3);
            g.fillStyle(0x684832).fillRect(x + w / 2 - 10, y + h - 30, 20, 30);
            g.fillStyle(0xa9774d).fillRect(x + w / 2 - 7, y + h - 27, 14, 27);
            g.fillStyle(0xe5c17e).fillRect(x + w / 2 + 4, y + h - 16, 2, 2);
            g.setDepth(y + h);
            this.add.text(x + w / 2, y - 7, o.name, { fontSize: '11px', fontFamily: 'Arial, sans-serif', fontStyle: 'bold', color: '#fff8df', stroke: '#173927', strokeThickness: 3, backgroundColor: '#244c39', padding: { x: 7, y: 5 } }).setOrigin(.5, 1).setDepth(y + h + 1);
            const b = this.add.rectangle(x + w / 2, y + h / 2, w - 12, h - 20, 0, 0);
            this.physics.add.existing(b, true);
            this.physics.add.collider(this.player, b);
        });
        m.getObjectLayer('Decorations').objects.forEach((o) => { this.add.image(o.x, o.y, 'tree').setOrigin(.5, .8).setDepth(o.y); const b = this.add.rectangle(o.x, o.y + 6, 14, 12, 0, 0); this.physics.add.existing(b, true); this.physics.add.collider(this.player, b); });
        // Dedicated two-tier portal court on the expanded east side of the village.
        // The central avenue remains open; portals sit in ordered 4-by-2 groups.
        const portalCourt = this.add.graphics().setDepth(1);
        const drawPortalDeck = (x, y, w, h) => {
            portalCourt.fillStyle(0x385b43, 0.72).fillRoundedRect(x - 5, y - 5, w + 10, h + 10, 14);
            portalCourt.fillStyle(0xb39a69, 1).fillRoundedRect(x, y, w, h, 10);
            portalCourt.fillStyle(0xd2bf91, 1).fillRoundedRect(x + 5, y + 5, w - 10, h - 10, 8);
            portalCourt.lineStyle(2, 0x9a845c, 0.85);
            for (let xx = x + 32; xx < x + w - 8; xx += 32)
                portalCourt.lineBetween(xx, y + 7, xx, y + h - 7);
            for (let yy = y + 32; yy < y + h - 8; yy += 32)
                portalCourt.lineBetween(x + 7, yy, x + w - 7, yy);
            portalCourt.fillStyle(0xeee0b5, 0.55);
            for (let xx = x + 14; xx < x + w - 12; xx += 64)
                for (let yy = y + 14; yy < y + h - 12; yy += 64)
                    portalCourt.fillRect(xx, yy, 4, 3);
        };
        drawPortalDeck(818, 76, 514, 142);
        drawPortalDeck(818, 294, 514, 150);
        // Low stone connector from the village's central road to the portal court.
        portalCourt.fillStyle(0xc9ad77, 1).fillRect(800, 232, 22, 48);
        portalCourt.fillStyle(0xe2c995, 1).fillRect(800, 237, 22, 3);
        this.add.text(1075, 91, 'CỔNG DỊCH CHUYỂN', {
            fontSize: '14px', fontFamily: 'Arial, sans-serif', fontStyle: 'bold',
            color: '#fff5cf', stroke: '#244b38', strokeThickness: 4, align: 'center'
        }).setOrigin(.5, 0).setDepth(5);
        this.add.text(1075, 109, 'CHỌN KHU HỌC TẬP ĐỂ KHÁM PHÁ', {
            fontSize: '8px', fontFamily: 'Arial, sans-serif', fontStyle: 'bold',
            color: '#fff8e7', stroke: '#31533a', strokeThickness: 3, align: 'center'
        }).setOrigin(.5, 0).setDepth(5);
        const portalX = [874, 1000, 1126, 1252];
        const portalNames = ['PHỐ CHỢ', 'PHỐ SIÊU THỊ', 'KHU BỆNH VIỆN', 'KHU TRƯỜNG HỌC', 'CẢNG & SÂN BAY', 'THUNG LŨNG XANH', 'CÔNG VIÊN CÔNG NGHỆ', 'PHỐ VĂN PHÒNG'];
        this.gates = WQ_ZONES.map((z, i) => {
            const x = portalX[i % 4], y = i < 4 ? 210 : 390;
            const portal = this.add.image(x, y + 14, 'learning-portal-' + i).setOrigin(.5, 1).setDepth(y + 45).setScale(1.08);
            portal.setInteractive({ useHandCursor: true });
            portal.on('pointerdown', () => {
                this.mouseMoveActive = false;
                this.scene.start('Zone_' + z.key);
                window.WordQuestTravel?.setCurrent(z.key);
            });
            const label = this.add.text(x, y - 72, 'CỔNG ' + (i + 1) + '\\n' + portalNames[i], {
                fontSize: '8px', fontFamily: 'Arial, sans-serif', fontStyle: 'bold',
                color: '#fff9e7', stroke: '#143a30', strokeThickness: 4,
                backgroundColor: '#173f35', padding: { x: 5, y: 4 }, align: 'center',
                wordWrap: { width: 116 }, lineSpacing: -1
            }).setOrigin(.5, 1).setDepth(y + 60);
            return { zoneKey: z.key, name: 'Cổng ' + z.title, x, y, portal, label };
        });
        window.WordQuestTravel?.setCurrent('village');
        this.npcs = m.getObjectLayer('NPCs').objects.map((o, i) => {
            const p = Object.fromEntries((o.properties || []).map((v) => [v.name, v.value]));
            this.add.image(o.x, o.y, 'npc' + i).setDepth(o.y + 2);
            this.add.text(o.x, o.y - 27, o.name, { fontSize: '10px', fontFamily: 'Arial, sans-serif', fontStyle: 'bold', color: '#fffdf0', stroke: '#183927', strokeThickness: 3, backgroundColor: '#28543b', padding: { x: 7, y: 5 } }).setOrigin(.5, 1).setDepth(o.y + 4);
            return { ...o, ...p };
        });
        this.physics.add.collider(this.player, ground);
        const camera = this.cameras.main;
        const setCrispZoom = () => {
            const width = this.scale.gameSize.width, height = this.scale.gameSize.height;
            camera.setZoom(width >= 1150 && height >= 650 ? 2 : 1);
            camera.setRoundPixels(true);
        };
        setCrispZoom();
        this.scale.on('resize', setCrispZoom);
        camera.startFollow(this.player, true, .18, .18);
        this.keys = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,A,S,D');
        this.action = this.input.keyboard.addKeys('E,SPACE');
        this.input.keyboard.addCapture(['UP', 'DOWN', 'LEFT', 'RIGHT', 'SPACE']);
        this.mouseMarker = this.add.circle(0, 0, 8, 0xf4d58b, 0.85).setStrokeStyle(2, 0x173927, 1).setDepth(2000).setVisible(false);
        this.input.on('pointerdown', (pointer) => { if (pointer.leftButtonDown()) {
            this.mouseMoveActive = true;
            this.mouseTarget.x = pointer.worldX;
            this.mouseTarget.y = pointer.worldY;
            this.mouseMarker.setPosition(this.mouseTarget.x, this.mouseTarget.y).setVisible(true);
        } });
        this.input.on('pointermove', (pointer) => { if (this.mouseMoveActive && pointer.isDown) {
            this.mouseTarget.x = pointer.worldX;
            this.mouseTarget.y = pointer.worldY;
            this.mouseMarker.setPosition(this.mouseTarget.x, this.mouseTarget.y);
        } });
        const stopMouseMove = () => { this.mouseMoveActive = false; this.mouseMarker?.setVisible(false); };
        this.input.on('pointerup', stopMouseMove);
        this.input.on('pointerupoutside', stopMouseMove);
        this.add.text(14, 14, 'LÀNG KHỞI ĐẦU', { fontSize: '12px', fontFamily: 'Arial, sans-serif', fontStyle: 'bold', color: '#fff4ce', stroke: '#173927', strokeThickness: 3, backgroundColor: '#204c3a', padding: { x: 9, y: 7 } }).setScrollFactor(0).setDepth(999);
        $('quest-toggle')?.addEventListener('click', () => { const panel = $('hud-quest'); const button = $('quest-toggle'); const expanded = panel?.classList.toggle('expanded') || false; button?.setAttribute('aria-expanded', String(expanded)); });
        $('loading-cover')?.classList.add('done');
        toast('Chào mừng đến Word Quest!');
    }
    update() {
        if (!this.player || !this.keys)
            return;
        let x = (this.keys.left.isDown || this.wasd.A.isDown ? -1 : 0) + (this.keys.right.isDown || this.wasd.D.isDown ? 1 : 0) + touch.x;
        let y = (this.keys.up.isDown || this.wasd.W.isDown ? -1 : 0) + (this.keys.down.isDown || this.wasd.S.isDown ? 1 : 0) + touch.y;
        if (this.mouseMoveActive && x === 0 && y === 0) {
            const dx = this.mouseTarget.x - this.player.x, dy = this.mouseTarget.y - this.player.y, d = Math.hypot(dx, dy);
            if (d > 12) {
                x = dx / d;
                y = dy / d;
            }
            else {
                this.mouseMoveActive = false;
                this.mouseMarker?.setVisible(false);
            }
        }
        const n = Math.hypot(x, y);
        if (n > 1) {
            x /= n;
            y /= n;
        }
        this.player.setVelocity(x * 140, y * 140).setDepth(this.player.y + 5);
        const npcNear = this.npcs.map(v => ({ v, d: P.Math.Distance.Between(this.player.x, this.player.y, v.x, v.y) })).filter(v => v.d < 74).sort((a, b) => a.d - b.d)[0];
        const gateNear = this.gates.map(v => ({ v, d: P.Math.Distance.Between(this.player.x, this.player.y, v.x, v.y) })).filter(v => v.d < 82).sort((a, b) => a.d - b.d)[0];
        this.near = gateNear && (!npcNear || gateNear.d < npcNear.d) ? gateNear.v : (npcNear?.v || null);
        const h = $('interaction-hint');
        if (h) {
            h.textContent = this.near ? 'E / CHẠM · ' + this.near.name : '';
            h.hidden = !this.near;
        }
        if (P.Input.Keyboard.JustDown(this.action.E) || P.Input.Keyboard.JustDown(this.action.SPACE) || touch.action) {
            touch.action = false;
            if (this.near) {
                if (this.near.zoneKey) {
                    this.scene.start('Zone_' + this.near.zoneKey);
                    window.WordQuestTravel?.setCurrent(this.near.zoneKey);
                    return;
                }
                talk(this.near);
                this.visited.add(this.near.id);
                const s = document.querySelector('.hud-quest small'), b = document.querySelector('.quest-progress span');
                if (s)
                    s.textContent = 'Đã gặp ' + this.visited.size + '/5 NPC';
                const count = $('quest-toggle-count');
                if (count)
                    count.textContent = this.visited.size + '/5';
                if (b)
                    b.style.width = Math.min(100, this.visited.size / 4 * 100) + '%';
            }
            else
                toast('Hãy đến gần một NPC để trò chuyện.');
        }
    }
}
const WQ_ZONES = [
    { key: 'market_town', title: 'Market Town', label: 'PHỐ CHỢ', topic: 'shopping', ground: '#83bd70', path: '#c9a46b', people: [['market_vendor', 'Cô Mai bán hàng', '🛍️', 'Vui vẻ, luôn biết cách chọn món hàng đáng tiền.'], ['market_tailor', 'Chú Bình thợ may', '🧵', 'Tỉ mỉ và thích những món đồ bền đẹp.'], ['market_buyer', 'Linh người mua sắm', '🛒', 'Thích săn ưu đãi và so sánh giá.'], ['market_owl', 'Cú giáo viên', '🦉', 'Ôn tập từ vựng đã học.', 'REVIEW']] },
    { key: 'supermarket_street', title: 'Supermarket Street', label: 'PHỐ SIÊU THỊ', topic: 'food', ground: '#91c47b', path: '#d4b47b', people: [['food_chef', 'Đầu bếp Nam', '👨‍🍳', 'Đam mê nguyên liệu tươi và món ăn lành mạnh.'], ['food_farmer', 'Cô Hạnh nông trại', '👩‍🌾', 'Quan tâm thực phẩm địa phương.'], ['food_baker', 'Chú Phúc làm bánh', '🥐', 'Luôn có bí quyết làm bánh.'], ['food_owl', 'Cú giáo viên', '🦉', 'Ôn tập từ vựng đã học.', 'REVIEW']] },
    { key: 'hospital_quarter', title: 'Hospital Quarter', label: 'KHU BỆNH VIỆN', topic: 'health', ground: '#83b99c', path: '#d4d4b7', people: [['health_doctor', 'Bác sĩ An', '🩺', 'Điềm tĩnh, quan tâm sức khỏe.'], ['health_nurse', 'Y tá Vy', '👩‍⚕️', 'Thân thiện và tận tâm.'], ['health_pharmacist', 'Dược sĩ Long', '💊', 'Cẩn thận khi tư vấn.'], ['health_owl', 'Cú giáo viên', '🦉', 'Ôn tập từ vựng đã học.', 'REVIEW']] },
    { key: 'school_district', title: 'School District', label: 'KHU TRƯỜNG HỌC', topic: 'education', ground: '#8cbd76', path: '#c8ae78', people: [['school_teacher', 'Cô giáo Lan', '👩‍🏫', 'Khuyến khích tư duy phản biện.'], ['school_librarian', 'Thủ thư Minh', '📚', 'Yêu sách và nghiên cứu.'], ['school_student', 'Bạn Quân', '🎒', 'Thích thảo luận và học nhóm.'], ['school_owl', 'Cú giáo viên', '🦉', 'Ôn tập từ vựng đã học.', 'REVIEW']] },
    { key: 'harbour_airport', title: 'Harbour & Airport', label: 'CẢNG VÀ SÂN BAY', topic: 'travel', ground: '#83b9b8', path: '#d5bd8a', people: [['travel_pilot', 'Phi công Huy', '✈️', 'Yêu những hành trình mới.'], ['travel_guide', 'Hướng dẫn viên My', '🧭', 'Khám phá các nền văn hóa.'], ['travel_sailor', 'Thủy thủ Hải', '⛴️', 'Thông thạo cảng biển.'], ['travel_owl', 'Cú giáo viên', '🦉', 'Ôn tập từ vựng đã học.', 'REVIEW']] },
    { key: 'green_valley', title: 'Green Valley', label: 'THUNG LŨNG XANH', topic: 'environment', ground: '#78b66b', path: '#cbb47c', people: [['green_ranger', 'Kiểm lâm Sơn', '🌳', 'Bảo vệ rừng và đa dạng sinh học.'], ['green_scientist', 'Nhà khoa học Hà', '🌱', 'Nghiên cứu khí hậu.'], ['green_farmer', 'Nông dân Tâm', '🚜', 'Thực hành nông nghiệp xanh.'], ['green_owl', 'Cú giáo viên', '🦉', 'Ôn tập từ vựng đã học.', 'REVIEW']] },
    { key: 'tech_park', title: 'Tech Park', label: 'CÔNG VIÊN CÔNG NGHỆ', topic: 'technology', ground: '#779f9e', path: '#b9b8a0', people: [['tech_engineer', 'Kỹ sư Khoa', '🤖', 'Thích sáng tạo bằng công nghệ.'], ['tech_designer', 'Nhà thiết kế An', '💻', 'Quan tâm trải nghiệm người dùng.'], ['tech_coder', 'Lập trình viên Duy', '🧑‍💻', 'Luôn tò mò về phần mềm.'], ['tech_owl', 'Cú giáo viên', '🦉', 'Ôn tập từ vựng đã học.', 'REVIEW']] },
    { key: 'office_row', title: 'Office Row', label: 'PHỐ VĂN PHÒNG', topic: 'work', ground: '#9aaf9b', path: '#c9b68c', people: [['work_manager', 'Quản lý Thu', '👩‍💼', 'Đề cao làm việc nhóm.'], ['work_recruiter', 'Chuyên viên tuyển dụng Phong', '📋', 'Tìm kiếm nhân tài.'], ['work_intern', 'Thực tập sinh Trang', '🧑‍💼', 'Năng động và ham học hỏi.'], ['work_owl', 'Cú giáo viên', '🦉', 'Ôn tập từ vựng đã học.', 'REVIEW']] }
];
function makeZoneScene(cfg) {
    return class extends P.Scene {
        constructor() {
            super({ key: 'Zone_' + cfg.key });
            this.npcs = [];
            this.near = null;
            this.mouseMoveActive = false;
            this.mouseTarget = { x: 0, y: 0 };
            this.mouseMarker = null;
        }
        create() {
            const bg = canvas(800, 512, c => { c.fillStyle = cfg.ground; c.fillRect(0, 0, 800, 512); c.fillStyle = cfg.path; c.fillRect(0, 226, 800, 60); c.fillRect(365, 0, 70, 512); c.fillStyle = '#ffffff18'; for (let y = 12; y < 500; y += 40)
                for (let x = 12; x < 790; x += 42)
                    c.fillRect(x + (y % 3) * 3, y, 3, 3); });
            const key = 'ground_' + cfg.key;
            if (!this.textures.exists(key))
                this.textures.addCanvas(key, bg);
            this.add.image(400, 256, key);
            for (let i = 0; i < 4; i++) {
                const x = 90 + i * 205, y = 100 + (i % 2) * 8, g = this.add.graphics();
                g.fillStyle(0x38513b).fillRect(x - 8, y + 55, 116, 12);
                g.fillStyle(0xead9b4).fillRect(x, y + 8, 100, 60);
                g.fillStyle(0x6b4d39).fillRect(x - 5, y, 110, 24);
                g.fillStyle(0x9b6d48).fillRect(x + 40, y + 38, 20, 30);
                this.add.text(x + 50, y - 9, i === 3 ? 'NHÀ HỌC TẬP' : 'CỬA HÀNG', { fontSize: '10px', fontStyle: 'bold', color: '#fff7df', stroke: '#24422f', strokeThickness: 3 }).setOrigin(.5, 1);
            }
            if (!this.textures.exists('zonehero'))
                this.textures.addCanvas('zonehero', person('#4c9d8a'));
            const p = this.physics.add.sprite(400, 380, 'zonehero').setCollideWorldBounds(true);
            this.player = p;
            this.physics.world.setBounds(0, 0, 800, 512);
            this.cameras.main.setBounds(0, 0, 800, 512).startFollow(p, true, .18, .18).setRoundPixels(true).setZoom(innerWidth > 1100 ? 1.5 : 1);
            cfg.people.forEach((row, i) => { const x = 200 + (i % 2) * 400, y = 250 + Math.floor(i / 2) * 100, npc = { npcKey: row[0], name: row[1], emoji: row[2], description: row[3], topic: row[4] || cfg.topic, role: row[4] === 'REVIEW' ? 'Người hướng dẫn ôn tập' : 'Cư dân · ' + cfg.title, x, y }; const color = ['#c17a43', '#698bc1', '#9b73b7', '#74a66c'][i], tex = 'zone_npc_' + i; if (!this.textures.exists(tex))
                this.textures.addCanvas(tex, person(color)); this.add.image(x, y, tex).setDepth(y + 1); this.add.text(x, y - 25, row[1], { fontSize: '10px', fontStyle: 'bold', color: '#fffdf0', stroke: '#183927', strokeThickness: 3, backgroundColor: '#28543b', padding: { x: 5, y: 4 } }).setOrigin(.5, 1).setDepth(y + 3); this.add.text(x, y + 20, row[2], { fontSize: '14px' }).setOrigin(.5).setDepth(y + 4); this.npcs.push(npc); });
            this.keys = this.input.keyboard.createCursorKeys();
            this.wasd = this.input.keyboard.addKeys('W,A,S,D');
            this.action = this.input.keyboard.addKeys('E,SPACE');
            this.input.keyboard.addCapture(['UP', 'DOWN', 'LEFT', 'RIGHT', 'SPACE']);
            this.mouseMarker = this.add.circle(0, 0, 8, 0xf4d58b, 0.85).setStrokeStyle(2, 0x173927, 1).setDepth(2000).setVisible(false);
            this.input.on('pointerdown', (pointer) => { if (pointer.leftButtonDown()) {
                this.mouseMoveActive = true;
                this.mouseTarget.x = pointer.worldX;
                this.mouseTarget.y = pointer.worldY;
                this.mouseMarker.setPosition(this.mouseTarget.x, this.mouseTarget.y).setVisible(true);
            } });
            this.input.on('pointermove', (pointer) => { if (this.mouseMoveActive && pointer.isDown) {
                this.mouseTarget.x = pointer.worldX;
                this.mouseTarget.y = pointer.worldY;
                this.mouseMarker.setPosition(this.mouseTarget.x, this.mouseTarget.y);
            } });
            const stopMouseMove = () => { this.mouseMoveActive = false; this.mouseMarker?.setVisible(false); };
            this.input.on('pointerup', stopMouseMove);
            this.input.on('pointerupoutside', stopMouseMove);
            this.add.text(14, 14, cfg.label, { fontSize: '12px', fontStyle: 'bold', color: '#fff4ce', stroke: '#173927', strokeThickness: 3, backgroundColor: '#204c3a', padding: { x: 9, y: 7 } }).setScrollFactor(0).setDepth(999);
            this.add.text(400, 480, 'CỔNG VỀ VƯƠNG QUỐC  ·  ĐI ĐẾN ĐÂY VÀ NHẤN E', { fontSize: '10px', fontStyle: 'bold', color: '#fff7df', stroke: '#173927', strokeThickness: 3 }).setOrigin(.5).setDepth(1000);
            window.WordQuestTravel?.setCurrent(cfg.key);
        }
        update() {
            if (!this.player || !this.keys)
                return;
            let x = (this.keys.left.isDown || this.wasd.A.isDown ? -1 : 0) + (this.keys.right.isDown || this.wasd.D.isDown ? 1 : 0), y = (this.keys.up.isDown || this.wasd.W.isDown ? -1 : 0) + (this.keys.down.isDown || this.wasd.S.isDown ? 1 : 0);
            if (this.mouseMoveActive && x === 0 && y === 0) {
                const dx = this.mouseTarget.x - this.player.x, dy = this.mouseTarget.y - this.player.y, d = Math.hypot(dx, dy);
                if (d > 12) {
                    x = dx / d;
                    y = dy / d;
                }
                else {
                    this.mouseMoveActive = false;
                    this.mouseMarker?.setVisible(false);
                }
            }
            const n = Math.hypot(x, y);
            if (n > 1) {
                x /= n;
                y /= n;
            }
            this.player.setVelocity(x * 140, y * 140).setDepth(this.player.y + 5);
            this.near = this.npcs.map(v => ({ v, d: P.Math.Distance.Between(this.player.x, this.player.y, v.x, v.y) })).filter(v => v.d < 76).sort((a, b) => a.d - b.d)[0]?.v || null;
            const h = $('interaction-hint');
            if (h) {
                h.textContent = this.near ? 'E / CHẠM · ' + this.near.name : '';
                h.hidden = !this.near;
            }
            if (this.player.y > 445 && this.player.x > 330 && this.player.x < 470) {
                this.scene.start('Village');
                window.WordQuestTravel?.setCurrent('village');
                return;
            }
            if (P.Input.Keyboard.JustDown(this.action.E) || P.Input.Keyboard.JustDown(this.action.SPACE) || touch.action) {
                touch.action = false;
                if (this.near)
                    talk(this.near);
                else
                    toast('Đến gần một nhân vật để trò chuyện.');
            }
        }
    };
}
const WQ_ZONE_SCENES = WQ_ZONES.map(makeZoneScene);
function controls() {
    const pad = $('joystick'), knob = $('joystick-knob'), btn = $('interact-button');
    if (!pad || !knob)
        return;
    let id = null;
    const move = (e) => { const r = pad.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, max = r.width * .29, k = Math.min(1, max / (Math.hypot(dx, dy) || 1)); touch.x = dx * k / max; touch.y = dy * k / max; knob.style.transform = 'translate(calc(-50% + ' + dx * k + 'px),calc(-50% + ' + dy * k + 'px))'; };
    const reset = () => { id = null; touch.x = touch.y = 0; knob.style.transform = 'translate(-50%,-50%)'; };
    pad.addEventListener('pointerdown', e => { id = e.pointerId; pad.setPointerCapture(id); move(e); });
    pad.addEventListener('pointermove', e => { if (id === e.pointerId)
        move(e); });
    pad.addEventListener('pointerup', reset);
    pad.addEventListener('pointercancel', reset);
    btn?.addEventListener('pointerdown', e => { e.preventDefault(); touch.action = true; });
}
function start() {
    ['dialog-close', 'dialog-continue'].forEach(id => $(id)?.addEventListener('click', close));
    document.getElementById('loading-retry')?.addEventListener('click', () => window.location.reload());
    document.addEventListener('keydown', e => { if (e.key === 'Escape')
        close(); });
    if (!P) {
        loadingError('Không tải được thư viện game. Kiểm tra kết nối rồi thử lại.');
        return;
    }
    controls();
    game = new P.Game({
        type: P.AUTO, parent: 'game-root', width: innerWidth, height: innerHeight, backgroundColor: '#79b96b',
        scale: { mode: P.Scale.RESIZE, autoCenter: P.Scale.CENTER_BOTH },
        pixelArt: true, antialias: false, antialiasGL: false, roundPixels: true,
        physics: { default: 'arcade', arcade: { debug: false } }, scene: [Village, ...WQ_ZONE_SCENES]
    });
    window.WordQuestGame = game;
    window.WordQuestTravel = { go: (key) => { const cfg = WQ_ZONES.find(z => z.key === key); if (cfg) {
            game.scene.start('Zone_' + key);
            window.WordQuestTravel.setCurrent(key);
        } }, setCurrent: (key) => { document.body.dataset.wqZone = key; window.dispatchEvent(new CustomEvent('wq-zone-change', { detail: { key } })); }, zones: WQ_ZONES.map(z => ({ key: z.key, title: z.title, label: z.label, topic: z.topic })) };
}
if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', start, { once: true });
else
    start();
window.addEventListener('pagehide', () => game?.destroy(true));

const CACHE='sc-vocab-notebook-v6';const CORE=['./','./icon.svg','./manifest.webmanifest','./sketchnote/','./sketchnote/introducing-yourself/','./sketchnote/daily-routines/',
 '../Practice/Vocabulary/game-studio.css?v=20261231-studio02',
 '../Practice/Vocabulary/assets/game-logos/lexicon.svg?v=20261231-studio01',
 '../Practice/Vocabulary/assets/game-logos/lexi-atelier.svg?v=20261231-studio01',
 '../Practice/Vocabulary/assets/game-logos/penalty.svg?v=20261231-studio01',
 '../Practice/Vocabulary/assets/game-logos/dungeon.svg?v=20261231-studio01',
 '../Practice/Vocabulary/assets/game-logos/whack.svg?v=20261231-studio01',
 '../Practice/Vocabulary/assets/game-logos/catcher.svg?v=20261231-studio01',
 '../Practice/Vocabulary/assets/game-logos/racer.svg?v=20261231-studio01',
 '../Practice/Vocabulary/assets/game-logos/alien.svg?v=20261231-studio01',
 '../Practice/Vocabulary/assets/game-logos/flappy.svg?v=20261231-studio01',
 '../Practice/Vocabulary/assets/game-logos/balloon.svg?v=20261231-studio01',
 '../Practice/Vocabulary/assets/game-logos/shark.svg?v=20261231-studio01',
 '../Practice/Vocabulary/assets/game-logos/monkey.svg?v=20261231-studio01'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('sc-vocab-notebook-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{const request=event.request;if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith(fetch(request).then(response=>{if(response.ok&&request.mode==='navigate'){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy))}return response}).catch(()=>caches.match(request).then(cached=>cached||caches.match('./'))))});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients=>{const existing=clients.find(c=>c.url.includes('/Vocabulary-Notebook/'));return existing?existing.focus():self.clients.openWindow('./')}))});

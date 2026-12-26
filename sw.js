// Zuerst Netz, sonst Zwischenspeicher: die App bleibt aktuell und startet auch offline.
const C='gator-guide-24',FILES=['./','index.html','app.js','karte.json','detail.json','fundorte.json','orte.json','beute.json','plan.json','symbole.js','neues.js','earcut.js','drei.js','wege.js','inhalt.json','lexikon.json','LIZENZEN.txt','manifest.webmanifest','icon.png','icon-192.png','icon-180.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('gator-guide-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request,e.request.mode==='navigate'?{cache:'no-cache'}:{}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(u.origin+u.pathname,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});

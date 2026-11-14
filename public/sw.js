const V='imo-v3',SHELL=['/','/manifest.json','/icon-192.png','/icon-512.png','/icon.svg']
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(V).then(c=>c.put('/',y));return x}).catch(()=>caches.match('/')));return}
 const put=x=>{if(x.ok){const y=x.clone();caches.open(V).then(c=>c.put(r,y))}return x}
 if(u.pathname.startsWith('/assets/'))e.respondWith(caches.match(r).then(h=>h||fetch(r).then(put)))
 else e.respondWith(caches.match(r).then(h=>{const n=fetch(r).then(put).catch(()=>h);return h||n}))})

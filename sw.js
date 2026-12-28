/* Keeps the app on the device so it opens fast and works without internet.
   Change VERSION every time any file below changes. Phones then offer the update. */
const VERSION='2026-12-28.4';
const CACHE='offside-'+VERSION,FONTS='offside-fonts-1',BANGLA='fonts/anek-bangla-bengali.woff2';
const CORE=['./','app.css','app.js','art.js','account.js','account.css','game.js','squads.json','privacy.html','manifest.webmanifest','icon-192.png','fonts/anek-bangla-latin.woff2','vendor/supabase-2.120.0.js',
 ...'ballp balls corner field fouls freekick goalkick goalp inout keeper kickoff kit men officials offside penalty pitch-attack pitch-full pitch-scene pitch-wide players redcard referee shirtgk shirtus tackle throwin time trophy var waiting'.split(' ').map(n=>`art/${n}.webp`)];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))));
 e.waitUntil(caches.open(FONTS).then(async c=>{if(!await c.match(BANGLA))await c.add(BANGLA)}).catch(()=>{}))});
self.addEventListener('message',e=>{if(e.data==='update')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('offside-')&&k!==CACHE&&k!==FONTS)await caches.delete(k);
 await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const key=u.pathname.endsWith('/index.html')?'./':r,o={ignoreSearch:true};
  return await(await caches.open(CACHE)).match(key,o)||await(await caches.open(FONTS)).match(key,o)||fetch(r)})())});

/* Keeps the app on the device so it opens fast and works without internet.
   Change VERSION every time any file below changes. Phones then offer the update. */
const VERSION='2027-01-02.18';
const CACHE='offside-'+VERSION,FONTS='offside-fonts-1',AI='offside-ai-1',BANGLA='fonts/anek-bangla-bengali.woff2';
const CORE=['./','app.css','rules.css','offside.css','app.js','art.js','men.js','sim.js','explain.js','quiz-bank.js','films.js','vendor/three-0.188.0.js','account.js','account.css','matches.js','matches.css','offside-ai.js','offside-watch.js','offside-angles.js','check.js','check.css','ask-brain.js','ask.js','ask.css','tactics-systems.js','tactics.js','tactics.css','game.js','squads.json','privacy.html','delete-account.html','manifest.webmanifest','icon-192.png','fonts/anek-bangla-latin.woff2','vendor/supabase-2.120.0.js',
 ...'arena-tall arena-wide pins ballp balls big-chain big-kit corner field fouls freekick goalkick goalp inout keeper kickoff kit men officials offside penalty pitch-attack pitch-full pitch-scene pitch-wide players redcard referee shirtgk shirtus tackle throwin time trophy var waiting'.split(' ').map(n=>`art/${n}.webp`),
 ...'field ball players kit referee officials var time kickoff inout goal offside fouls freekick penalty throwin goalkick corner'.split(' ').map(n=>`art/see-${n}.webp`),
 ...'off on ball view duel rebound throwin corner goalkick half behind gift'.split(' ').map(n=>`art/off-${n}.webp`),
 'art/men-data.js','art/man-a.webp','art/man-b.webp','art/man-c.webp','art/cloth.webp','art/crowd.webp','art/cta-watch.webp','art/cta-test.webp','art/hero-tall.webp','art/hero-tall.mp4','art/hero-wide.webp'];
/* iPhones ask for a video in pieces, so a saved video has to be handed out the same way */
async function piece(r,f){
 const m=/^bytes=(\d+)-(\d*)$/.exec(r.headers.get('range')||'');if(!m)return f;
 const b=await f.arrayBuffer(),a=+m[1],z=Math.min(m[2]?+m[2]:b.byteLength-1,b.byteLength-1);
 if(a>z)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+b.byteLength}});
 return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(z-a+1),'Content-Range':`bytes ${a}-${z}/${b.byteLength}`}})}
/* versions before the 3D design wait for a tap on "Update", and people missed it. They are replaced as soon as this one is saved */
const old=k=>/^offside-2026-12-(2[0-7]\.|28\.\d$)/.test(k);
/* 'no-cache' asks the server about every file but only downloads the ones that changed, so updates are quick on slow internet */
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'no-cache'})))).then(async()=>{if((await caches.keys()).some(old))await self.skipWaiting()}));
 e.waitUntil(caches.open(FONTS).then(async c=>{if(!await c.match(BANGLA))await c.add(BANGLA)}).catch(()=>{}))});
self.addEventListener('message',e=>{if(e.data==='update')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('offside-')&&k!==CACHE&&k!==FONTS&&k!==AI)await caches.delete(k);
 await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const key=u.pathname.endsWith('/index.html')?'./':r,o={ignoreSearch:true};
  const saved=await(await caches.open(CACHE)).match(key,o);if(saved)return u.pathname.endsWith('.mp4')?piece(r,saved):saved;
  /* the video check's AI is large, so it is saved the first time somebody uses it */
  if(u.pathname.includes('/vendor/ai/')){const c=await caches.open(AI),had=await c.match(key,o);if(had)return had;const f=await fetch(r);if(f.ok)await c.put(key,f.clone()).catch(()=>{});return f}
  return await(await caches.open(FONTS)).match(key,o)||fetch(r)})())});

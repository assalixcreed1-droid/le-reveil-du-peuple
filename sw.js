// Le Réveil du Peuple : garde une copie du jeu sur le téléphone pour jouer hors ligne.
const CACHE='reveil-v101-1797270763';
const COEUR=['./','index.html','manifest.webmanifest','icones/icone-192.png','icones/icone-512.png','icones/apple-touch-icon.png'];
const MUSIQUE=["fanfare.mp3", "fin-niveau-2.mp3", "fin-niveau-3.mp3", "le-temps-des-cerises.mp3", "macron-explosion-techno.mp3", "menu-hardcore.mp3", "menu.mp3", "nasse-liberation.mp3", "nasse.mp3", "niveau-2.mp3", "niveau-3-defense-et-route.mp3", "niveau-3-mort-subite-et-boss.mp3", "niveau-3-route.mp3"];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(COEUR);
  await Promise.all(MUSIQUE.map(f=>c.add('musique/'+f).catch(()=>{})));self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await self.clients.claim()})())});
// les musiques sont lues par morceaux (« Range ») : on découpe la copie gardée
async function morceau(req,res){const r=req.headers.get('range');if(!r||!res)return res;
  const buf=await res.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(r),n=buf.byteLength;
  let a=m&&m[1]?+m[1]:0,b=m&&m[2]?+m[2]:n-1;if(m&&!m[1]&&m[2]){a=n-(+m[2]);b=n-1}b=Math.min(b,n-1);
  return new Response(buf.slice(a,b+1),{status:206,statusText:'Partial Content',headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${a}-${b}/${n}`,'Content-Length':String(b-a+1),'Accept-Ranges':'bytes'}})}
// les polices Google : gardées en copie au premier lancement avec internet
const POLICES=['https://fonts.googleapis.com','https://fonts.gstatic.com'];
self.addEventListener('fetch',e=>{const req=e.request,o=new URL(req.url).origin;
  if(req.method==='GET'&&POLICES.includes(o)){e.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(req);if(hit)return hit;
    try{const res=await fetch(req);if(res.ok||res.type==='opaque')c.put(req,res.clone());return res}catch(err){return new Response('',{status:504})}})());return}
  if(req.method!=='GET'||o!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(req,{ignoreSearch:true,ignoreVary:true});
    if(hit)return req.headers.get('range')?morceau(req,hit):hit;
    try{const res=await fetch(req);if(res.ok&&res.status===200&&!req.headers.get('range'))c.put(req,res.clone());return res}
    catch(err){if(req.mode==='navigate')return c.match('index.html');throw err}})())});

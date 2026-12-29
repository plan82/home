const V='fam-v2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// open from the phone's copy at once, refresh it in the background
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!='GET'||!(u.origin==location.origin||u.host=='www.gstatic.com'||u.host.startsWith('fonts.')))return;
 e.respondWith(caches.open(V).then(async c=>{
  const hit=await c.match(e.request);
  const net=fetch(e.request).then(async r=>{if(r.ok||r.type=='opaque')await c.put(e.request,r.clone());return r});
  if(!hit)return net;
  e.waitUntil(net.catch(()=>{}));return hit;
 }));
});

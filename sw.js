const V='fam-v3';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// app files: newest from the network, the phone's copy if it is slow or offline. Libraries and fonts: copy first
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!='GET'||!(u.origin==location.origin||u.host=='www.gstatic.com'||u.host.startsWith('fonts.')))return;
 e.respondWith(caches.open(V).then(async c=>{
  const hit=await c.match(e.request);
  const net=fetch(e.request,u.origin==location.origin?{cache:'no-cache'}:{}).then(async r=>{if(r.ok||r.type=='opaque')await c.put(e.request,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  if(!hit)return net;
  if(u.origin!=location.origin)return hit;
  return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),2000))]);
 }));
});

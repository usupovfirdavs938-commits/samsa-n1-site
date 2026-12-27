const cacheName='samsa-n1-site-v1';
const home=self.registration.scope;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll([home,home+'app.webmanifest',home+'menu/vypechka-v1-0.json']);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(home))return;
 const path=req.url.slice(home.length).split(/[?#]/)[0];
 const page=req.mode==='navigate'&&(path===''||path==='index.html');
 if(!page&&path!=='app.webmanifest'&&!/^menu\/[\w-]+\.json$/.test(path))return;
 event.respondWith((async()=>{
   const cache=await caches.open(cacheName);
   const key=page?home:req;
   const saved=await cache.match(key);
   if(saved&&path.startsWith('menu/'))return saved;
   try{
     const response=await fetch(req,page?{cache:'no-cache'}:{});
     if(response.ok)await cache.put(key,response.clone()).catch(()=>{});
     return saved&&(response.status>=500||response.status===404)?saved:response;
   }catch(error){if(saved)return saved;throw error}
 })());
});
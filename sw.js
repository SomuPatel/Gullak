// Only cache the files of this project. No savings are sent to the server.
const root = new URL(self.registration.scope);
const prefix = 'gullak-static:' + root.pathname + ':';
const version = prefix + '0f75536c50971b';
const files = ['index.html','manifest.webmanifest','gullak192.png','gullak512.png'].map(name=>new URL(name,root).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache = await caches.open(version);
  await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==root.origin)return;
  const target=url.pathname===root.pathname?files[0]:url.origin+url.pathname;
  if(!files.includes(target))return;
  e.respondWith((async()=>{
    const cache=await caches.open(version);
    return await cache.match(target)||fetch(e.request);
  })());
});

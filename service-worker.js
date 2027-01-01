const CACHE_NAME = 'essazlife-world-v16';
const CORE = ['./','./index.html','./style.css','./script.js','./style.css?v=world-jan01-seasonal-3','./script.js?v=world-jan01-seasonal-3'];
const OPTIONAL = ['./manifest.json','./ESSAzLife.World.Icon.png','./icons/icon-192.png','./icons/icon-512.png', ...['handler','chorez'].flatMap(a=>['index.html','style.css','script.js'].map(f=>'./apps/'+a+'/'+f))];
self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'})));
    await Promise.allSettled(OPTIONAL.map(url=>cache.add(new Request(new URL(url,self.registration.scope),{cache:'reload'}))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{
    await self.clients.claim();
    // Keep older offline entries as fallback, including previously visited apps.
  })());
});
self.addEventListener('fetch', event => {
  const request=event.request, url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope)||url.pathname.toLowerCase().endsWith('.nds')||request.headers.has('range')) return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    try {
      const response=await fetch(request,{cache:'no-store'});
      if(response.ok && response.type==='basic' && !/no-store|private/i.test(response.headers.get('Cache-Control')||'')) {
        try { await cache.put(request,response.clone()); } catch (_) {}
      }
      return response;
    } catch (_) {
      const current=await cache.match(request);
      if(current) return current;
      const names=(await caches.keys()).filter(n=>n.startsWith('essazlife-world-')&&n!==CACHE_NAME).reverse();
      for(const name of names){const old=await (await caches.open(name)).match(request);if(old)return old;}
      return Response.error();
    }
  })());
});

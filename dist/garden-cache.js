/* Static teaching materials only. Bump the release for every offline build.
   The app's records stay in localStorage and IndexedDB, outside Cache Storage. */
'use strict';
const release='20261221-garden-1';
const scope=self.registration.scope;
const absolute=path=>new URL(path,scope).href;
const prefix='kazunoniwa-materials:'+encodeURIComponent(scope)+':';
const name=prefix+release;
const index=absolute('./index.html');
const art=['companions','greeting','headpieces','heads','mantles','meadow','nap',
  'picnic-2','picnic','seasons','spirits','sprouts',...Array.from({length:7},(_,i)=>'outfits-'+(i+1))];
const delayed=[
  './icons/icon-512-20261105.png','./komorebi-reward.html?v=2',
  ...art.map(id=>'./art/'+id+'.webp'),
  ...Array.from({length:8},(_,i)=>'./strokes/'+i+'.js?v=1'),
  ...['chat','cook','ja','read','shop','spell','walk'].map(id=>'./voices/'+id+'.js?v=1')
];
async function prepare(){
  const page=await fetch(index,{cache:'no-store'});
  if(!page.ok||page.redirected)throw Error('No local app shell');
  const text=await page.text();
  const links=[...text.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="(\.\/[a-zA-Z0-9_.\/-]+(?:\?v=\d+)?)"/g)].map(m=>m[1]);
  if(!links.some(path=>path.startsWith('./path-ui.js?')))throw Error('Incomplete lesson page');
  const urls=new Set([index,...links.map(absolute),...delayed.map(absolute)]);
  const resources=[...urls].map(url=>{
    if(!url.startsWith(scope))throw Error('Unexpected material outside this app');
    return new Request(url,{cache:'reload',redirect:'error'});
  });
  // addAll commits the batch atomically. An interrupted install never
  // replaces the active release. A running lesson is never auto-reloaded.
  const store=await caches.open(name);
  await store.addAll(resources);
  await self.skipWaiting();
}
self.addEventListener('install',event=>event.waitUntil(prepare()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const versions=await caches.keys();
  await Promise.all(versions.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
async function serve(request,key){
  // Online loads always see the live release, including independent changes
  // to speech or learning content. Never cache requests made by the learner.
  let response;
  try{
    response=await fetch(request);
    if(response.status<500)return response;
  }catch{}
  const store=await caches.open(name);
  return await store.match(key,{ignoreVary:true})||response||Response.error();
}
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(scope)||req.headers.has('range'))return;
  const rel=req.url.slice(scope.length);
  const home=req.mode==='navigate'&&/^(?:index\.html)?(?:\?.*)?$/.test(rel);
  if(!home&&!/^(?:(?:art|voices|strokes|icons)\/)?[\w-]+\.(?:webp|js|css|png|webmanifest|ico|html)(?:\?v=\d+)?$/.test(rel))return;
  event.respondWith(serve(req,home?index:req.url));
});

// 離線使用：網頁與程式庫存一份，看過的圖磚保留最近 800 張
const V='survey-2',TILE='tiles-1';
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==TILE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const keep=async(name,req,res,max)=>{const c=await caches.open(name);await c.put(req,res);if(max){const k=await c.keys();if(k.length>max)await Promise.all(k.slice(0,k.length-max).map(x=>c.delete(x)))}};
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(u.origin===location.origin){ // 先抓新版，沒網路才用存檔
    e.respondWith(fetch(r).then(x=>{if(x.ok)e.waitUntil(keep(V,r,x.clone()).catch(()=>{}));return x}).catch(async()=>await caches.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&await caches.match('./'))||Response.error()));
  }else if(/cdnjs|jsdelivr/.test(u.host)||u.host==='wmts.nlsc.gov.tw'){
    const t=u.host==='wmts.nlsc.gov.tw',n=t?TILE:V;
    // 圖層取色需要 cors 回應，不能拿 no-cors 的存檔代替
    e.respondWith(caches.open(n).then(c=>c.match(r)).then(h=>h&&!(r.mode==='cors'&&h.type==='opaque')?h:fetch(r).then(x=>{if(x.ok||x.type==='opaque')e.waitUntil(keep(n,r,x.clone(),t?800:0).catch(()=>{}));return x})));
  }
});

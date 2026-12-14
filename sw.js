const scope=self.registration.scope
const version='stock7-fix1:'+scope
const url=path=>new URL(path,scope).href
const core=['index.html','reader.js','zxing_reader.wasm','xlsx.mini.min.js']
const optional=['manifest.json','icon.png','ocr.js','tesseract.min.js','worker.min.js','tesseract-core-lstm.wasm.js','eng.traineddata.gz']
async function fresh(path){
 const r=await fetch(url(path),{cache:'no-store'})
 if(!r.ok)throw Error(path)
 if(path==='index.html' && !(await r.clone().text()).includes('Inventaire véhicule · V7'))throw Error('V7 indisponible')
 return r
}
self.oninstall=e=>e.waitUntil((async()=>{
 const c=await caches.open(version)
 await Promise.all(core.map(async path=>c.put(url(path),await fresh(path))))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 await self.clients.claim()
 const c=await caches.open(version)
 await Promise.allSettled(optional.map(async path=>c.put(url(path),await fresh(path))))
})())
self.onfetch=e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(scope))return
 const target=new URL(req.url);target.search=''
 const main=[scope,url('index.html')].includes(target.href)
 if(!main&&![...core,...optional].some(p=>url(p)===target.href))return
 e.respondWith((async()=>{
 const c=await caches.open(version)
 const id=main?url('index.html'):target.href
 try{
 const res=await fetch(id,{cache:'no-store',signal:AbortSignal.timeout(6500)})
 if(!res.ok)throw Error('HTTP '+res.status)
 if(main&&!(await res.clone().text()).includes('Inventaire véhicule · V'))throw Error('Page invalide')
 await c.put(id,res.clone()).catch(()=>{})
 return res
 }catch(err){const saved=await c.match(id);if(saved)return saved;return fetch(req)}
 })())
}

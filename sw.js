const key='stock2'+self.registration.scope
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','manifest.json','icon.png','reader.js','zxing_reader.wasm','xlsx.mini.min.js'])))
self.onfetch=e=>e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))

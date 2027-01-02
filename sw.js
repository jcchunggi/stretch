// Works offline after the first visit. Online, the newest files win; raise V only to drop old caches.
const V='stretch-17',VOICE='voice-pieces-2',THREE='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js',FILES=['./','index.html','app.css','app.js','camera.js','coach.js','data.js','body-rig.js','body-mesh.js','voice.js','app.webmanifest','icons/180.png','icons/192.png','icons/512.png',THREE];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^(stretch|voice)-/.test(n)&&n!==V&&n!==VOICE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request,own=r.url.startsWith(registration.scope),body=/^https:\/\/(cdn\.jsdelivr\.net\/npm\/@mediapipe|storage\.googleapis\.com\/mediapipe-models)\//.test(r.url);if(r.method!=='GET'||!own&&!body&&r.url!==THREE)return;
 const saved=()=>caches.match(r,{ignoreSearch:true});
 // Voice pieces never change under the same name, so a saved one is used at once
 if(own&&/\/voice\/\w+\.js/.test(r.url))return e.respondWith(saved().then(x=>x||fetch(r).then(y=>{if(y.ok){const copy=y.clone();e.waitUntil(caches.open(VOICE).then(c=>c.put(r.url.split('?')[0],copy)).catch(()=>{}))}return y})));
 // The body tracker is large, so it is kept only once the camera test has been used
 if(!own)return e.respondWith(saved().then(x=>x||fetch(r).then(y=>{if(y.ok&&body){const copy=y.clone();e.waitUntil(caches.open(V).then(c=>c.put(r,copy)))}return y})));
 e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const copy=x.clone();e.waitUntil(caches.open(V).then(c=>c.put(r,copy)))}return x}).catch(()=>saved().then(x=>x||Response.error())))});

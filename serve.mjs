// Local preview: node serve.mjs, then open http://127.0.0.1:5191
import http from 'http';import fs from 'fs';
const T={html:'text/html',css:'text/css',js:'text/javascript',webmanifest:'application/manifest+json',png:'image/png',svg:'image/svg+xml',json:'application/json',mp3:'audio/mpeg'};
http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p.endsWith('/'))p+='index.html';const t=T[p.split('.').pop()],u=new URL('.'+p,import.meta.url);
 if(!t||!/^(\/[\w-]+)*\/[\w-]+\.\w+$/.test(p)||!fs.existsSync(u)){r.statusCode=404;return r.end()}
 r.setHeader('content-type',t+'; charset=utf-8');r.setHeader('cache-control','no-store');r.end(fs.readFileSync(u))}).listen(+process.env.PORT||5191,'127.0.0.1');

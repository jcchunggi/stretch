// Local preview: node serve.mjs, then open http://127.0.0.1:5191
import http from 'http';import fs from 'fs';
const F={'/':['index.html','text/html'],'/body-rig.js':['body-rig.js','text/javascript'],'/body-mesh.js':['body-mesh.js','text/javascript'],'/tools/sheet.html':['tools/sheet.html','text/html']};
http.createServer((q,r)=>{const f=F[q.url.split('?')[0]];if(!f){r.statusCode=404;return r.end()}r.setHeader('content-type',f[1]+'; charset=utf-8');r.setHeader('cache-control','no-store');r.end(fs.readFileSync(new URL('./'+f[0],import.meta.url)))}).listen(5191,'127.0.0.1');

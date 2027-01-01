// Builds body-mesh.js: a man and a woman, from the public domain (CC0) MakeHuman base body
// in tools/makehuman. Both share faces and skin weights. Run: node tools/make-body.js
const fs=require('fs'),path=require('path'),zlib=require('zlib'),dir=path.join(__dirname,'makehuman'),read=f=>fs.readFileSync(path.join(dir,f));
const sub=(a,b)=>a.map((x,i)=>x-b[i]),len=a=>Math.hypot(...a),sm=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const base=[],faces={};let g;
for(const l of read('base.obj').toString().split('\n')){const p=l.trim().split(/\s+/);if(p[0]==='v')base.push(p.slice(1,4).map(Number));else if(p[0]==='g')faces[g=p[1]]??=[];else if(p[0]==='f')faces[g].push(p.slice(1).map(x=>parseInt(x)-1))}
const target=(V,file,k)=>{for(const l of zlib.gunzipSync(read(file)).toString().split('\n')){const p=l.trim().split(/\s+/);if(p.length===4&&l[0]!=='#')for(let i=0;i<3;i++)V[+p[0]][i]+=p[i+1]*k}};
const cubes={};for(const k in faces)if(k.startsWith('joint-'))cubes[k.slice(6)]=[...new Set(faces[k].flat())];
function person(sex,muscle){
 const V=base.map(v=>[...v]);target(V,`caucasian-${sex}-young.target.gz`,1);target(V,`universal-${sex}-young-maxmuscle-averageweight.target.gz`,muscle);
 const at=n=>cubes[n].reduce((a,i)=>a.map((x,k)=>x+V[i][k]/cubes[n].length),[0,0,0]);
 const floor=Math.min(...V.slice(0,13380).map(v=>v[1])),hip=at('r-upper-leg'),legs=len(sub(at('r-knee'),hip))+len(sub(at('r-ankle'),at('r-knee')));
 // Scale so the standing pose (hips .922 m up) just straightens the legs
 const s=.925/(legs+at('r-ankle')[1]-floor),T=v=>[(v[2]-hip[2])*s,(v[1]-floor)*s,-v[0]*s],j=n=>T(at(n)),mid=(a,b)=>a.map((x,i)=>(x+b[i])/2),c=a=>[a[0],a[1],0];
 const J={hip:j('r-upper-leg'),kn:j('r-knee'),an:j('r-ankle'),ball:j('r-foot-1'),toe:j('r-toe-2-4'),sh:j('r-shoulder'),el:j('r-elbow'),wr:j('r-hand'),clav:j('r-clavicle'),f1:mid(j('r-finger-3-1'),j('r-finger-4-1')),f2:mid(j('r-finger-3-2'),j('r-finger-4-2')),tip:j('r-finger-3-4'),index:j('r-finger-2-1'),pinky:j('r-finger-5-1'),neck:c(j('neck')),head:c(j('head')),eye:j('r-eye'),mouth:c(j('mouth')),spine1:c(j('spine-3')),spine2:c(mid(j('spine-2'),j('spine-1')))};
 J.pelvis=[J.hip[0],J.hip[1]+.03,0];return{P:V.map(T),J}}
const man=person('male',.55),woman=person('female',.3);
// Keep skin, eyeballs, lashes and the close-fitting layer that clothes are cut from
const groups={skin:['body'],eyes:['helper-l-eye','helper-r-eye'],lashes:Object.keys(faces).filter(k=>k.includes('eyelashes')),cloth:['helper-tights']},keep=new Map(),tri=[],parts={};
for(const k in groups){const start=tri.length,v0=keep.size;for(const f of groups[k].flatMap(n=>faces[n])){const q=f.map(i=>{if(!keep.has(i))keep.set(i,keep.size);return keep.get(i)});tri.push(q[0],q[1],q[2]);if(q.length>3)tri.push(q[0],q[2],q[3])}parts[k]={tri:[start,tri.length-start],v:[v0,keep.size-v0]}}
const ids=[...keep.keys()],n=ids.length;
// Skin weights. Long bones are split so that twisting spreads along the limb
const bones=['pelvis','spine1','spine2','neck','head'];for(const s of'RL')for(const b of['clav','uswg','uarm','farm','ftws','hand','fina','finb','tswg','thigh','shin','foot','toes'])bones.push(b+s);
const W=ids.map(()=>({})),add=(i,b,w)=>{if(w>0)W[i][b]=(W[i][b]||0)+w},along=(p,a,b)=>{const d=sub(b,a);return sub(p,a).reduce((t,x,i)=>t+x*d[i],0)/d.reduce((t,x)=>t+x*x,0)},rig=JSON.parse(read('weights.game_engine.json')).weights;
for(const[name,list]of Object.entries(rig)){const S=name.endsWith('_l')?'L':'R',b=name.replace(/_[lr]$/,''),m=S==='R'?1:-1,J=man.J,f=a=>[a[0],a[1],a[2]*m];
 for(const[v,w]of list){const i=keep.get(v);if(i==null)continue;const p=man.P[v];
  if(b==='pelvis'||b==='Root')add(i,'pelvis',w);else if(b==='spine_01')add(i,'spine1',w);else if(b==='spine_02'){const t=sm(p[1],J.spine1[1]+.04,J.spine2[1]+.04);add(i,'spine1',w*(1-t));add(i,'spine2',w*t)}else if(b==='spine_03')add(i,'spine2',w);else if(b==='neck_01')add(i,'neck',w);else if(b==='head')add(i,'head',w);
  else if(b==='clavicle')add(i,'clav'+S,w);
  else if(b==='upperarm'){const t=sm(along(p,f(J.sh),f(J.el)),0,.9);add(i,'uswg'+S,w*(1-t));add(i,'uarm'+S,w*t)}
  else if(b==='lowerarm'){const t=sm(along(p,f(J.el),f(J.wr)),.1,1);add(i,'farm'+S,w*(1-t));add(i,'ftws'+S,w*t)}
  else if(b==='hand'||b.startsWith('thumb'))add(i,'hand'+S,w);else if(/_01$/.test(b))add(i,'fina'+S,w);else if(/_0[23]$/.test(b))add(i,'finb'+S,w);
  else if(b==='thigh'){const t=sm(along(p,f(J.hip),f(J.kn)),.05,.9);add(i,'tswg'+S,w*(1-t));add(i,'thigh'+S,w*t)}
  else if(b==='calf')add(i,'shin'+S,w);else if(b==='foot')add(i,'foot'+S,w);else if(b==='ball')add(i,'toes'+S,w)}}
let bare=0;const ix=new Uint8Array(n*4),wt=new Uint8Array(n*4);
ids.forEach((v,i)=>{let o=Object.entries(W[i]);if(!o.length){bare++;let best=9,k=0;for(let j=0;j<parts.skin.v[1];j+=1){const d=len(sub(man.P[ids[j]],man.P[v]));if(d<best&&Object.keys(W[j]).length){best=d;k=j}}o=Object.entries(W[k])}
 o.sort((a,b)=>b[1]-a[1]);o=o.slice(0,4);const t=o.reduce((a,b)=>a+b[1],0);let left=255;o.forEach(([b,w],k)=>{const q=k===o.length-1?left:Math.min(left,Math.round(w/t*255));left-=q;ix[i*4+k]=bones.indexOf(b);wt[i*4+k]=q})});
const b64=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64'),pack=P=>{const a=new Int16Array(n*3);ids.forEach((v,i)=>P[v].forEach((x,k)=>a[i*3+k]=Math.round(x*16000)));return b64(a)};
fs.writeFileSync(path.join(__dirname,'../body-mesh.js'),'// Generated by tools/make-body.js from the CC0 MakeHuman base body\nself.BODY_MESH='+JSON.stringify({bones,parts,ix:b64(ix),wt:b64(wt),tri:b64(new Uint16Array(tri)),man:{J:man.J,pos:pack(man.P)},woman:{J:woman.J,pos:pack(woman.P)}},null,1)+';\n');
console.log(n,'vertices',tri.length/3,'triangles',bare,'without weights',JSON.stringify(parts));
for(const p of[man,woman])console.log('height',Math.max(...p.P.slice(0,13380).map(v=>v[1])).toFixed(3),Object.entries(p.J).map(([k,v])=>k+':'+v.map(x=>x.toFixed(3))).join(' '));

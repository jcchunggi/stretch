// Builds body-mesh.js: a smooth human figure, modelled from blended shapes and turned
// into a mesh with skin weights. Run: node tools/make-body.js
const fs=require('fs'),path=require('path');
const C=.0092; // grid cell in metres
const V=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const cone=(p,a,b,r1,r2)=>{const ab=V(b,a),t=cl(dot(V(p,a),ab)/dot(ab,ab));return len(V(p,mix(a,b,t)))-(r1+(r2-r1)*t)};
const ell=(p,c,r)=>{const d=V(p,c),a=len([d[0]/r[0],d[1]/r[1],d[2]/r[2]]),b=len([d[0]/r[0]**2,d[1]/r[1]**2,d[2]/r[2]**2]);return b<1e-9?-Math.min(...r):a*(a-1)/b};
const sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4};
// Joints in the modelling pose: +x front, +y up, +z the body's right. Arms 45 degrees out.
const q=Math.SQRT1_2,SH=[-.01,1.415,.18],ad=[0,-q,q],al=t=>[SH[0]+ad[0]*t,SH[1]+ad[1]*t,SH[2]+ad[2]*t];
const J={pelvis:[0,.955,0],spine1:[-.01,1.06,0],spine2:[-.015,1.22,0],neck:[-.015,1.46,0],head:[0,1.56,0],sh:SH,el:al(.29),wr:al(.54),hip:[0,.925,.095],kn:[0,.495,.095],an:[0,.08,.095]};
const off=(t,x,n)=>{const p=al(t);return[p[0]+x,p[1]+q*n,p[2]+q*n]}; // x = front, n = outer side of the arm
function torso(p){
 let d=ell(p,[0,1.27,0],[.112,.19,.15]);
 const a=(e,k=.05)=>{d=sm(d,e,k)};
 a(ell(p,[-.012,1.38,0],[.085,.085,.155]));a(ell(p,[.005,1.09,0],[.09,.15,.125]),.07);a(ell(p,[-.005,.975,0],[.1,.1,.15]),.07);
 a(ell(p,[-.06,.915,.072],[.078,.088,.075]),.04);a(ell(p,[.068,1.335,.075],[.045,.06,.078]),.03);
 a(cone(p,[-.05,1.34,.115],[-.035,1.13,.095],.052,.035),.04);a(cone(p,[-.035,1.49,.03],[-.02,1.435,.15],.03,.028),.05);
 a(cone(p,[-.02,1.42,0],[.0,1.57,0],.056,.05),.045);
 a(ell(p,[-.07,1.37,.085],[.035,.07,.05]),.04);return d}
function head(p){
 let d=ell(p,[-.008,1.69,0],[.098,.103,.077]);const a=(e,k)=>{d=sm(d,e,k)};
 a(ell(p,[.03,1.625,0],[.066,.078,.058]),.04);a(ell(p,[.062,1.577,0],[.026,.022,.026]),.03);
 a(ell(p,[.079,1.69,.022],[.017,.011,.03]),.016);a(cone(p,[.088,1.675,0],[.108,1.639,0],.007,.0115),.014);a(ell(p,[.1,1.636,.01],[.01,.007,.008]),.008);
 a(ell(p,[.066,1.645,.04],[.022,.022,.02]),.02);a(ell(p,[.083,1.6,0],[.0115,.0095,.025]),.012);
 d=-sm(-d,ell(p,[.099,1.668,.033],[.013,.011,.018]),.012);a(ell(p,[.0755,1.668,.033],[.0135,.0125,.0155]),.004);
 a(ell(p,[-.006,1.65,.078],[.021,.031,.0115]),.008);return d}
const hair=p=>Math.max(ell(p,[-.014,1.702,0],[.104,.106,.084]),-(p[1]-1.655-(p[0]>0?(p[0])*.95:p[0]*.55)));
function arm(p){
 let d=cone(p,al(0),al(.29),.05,.037);const a=(e,k=.03)=>{d=sm(d,e,k)};
 a(ell(p,off(.02,0,.008),[.058,.062,.056]));a(cone(p,off(.1,.016,0),off(.2,.016,0),.034,.032));a(cone(p,off(.08,-.018,0),off(.19,-.016,0),.034,.03));
 a(cone(p,al(.29),al(.53),.038,.025));a(cone(p,off(.32,.008,.006),off(.4,.004,.004),.04,.034));
 // hand
 const h=(t,x,n=0)=>off(.54+t,x,n);
 a(cone(p,h(.0,.0),h(.07,.017),.022,.0155),.02);a(cone(p,h(.01,-.004),h(.07,-.017),.021,.0145),.02);a(cone(p,h(.02,0),h(.075,0),.019,.0155),.02);
 let f=1;[[.027,.15,.0118],[.0092,.163,.0122],[-.0092,.156,.0118],[-.027,.136,.0108]].forEach(([x,l,r])=>{f=Math.min(f,cone(p,h(.07,x*.92),h(l,x*1.1,-.008),r+.0008,r-.0012))});
 f=sm(f,cone(p,h(.018,.022),h(.085,.056,-.01),.014,.0095),.012);return sm(d,f,.011)}
function leg(p){
 let d=cone(p,[0,.9,.093],[0,.5,.095],.082,.05);const a=(e,k=.035)=>{d=sm(d,e,k)};
 a(ell(p,[.03,.735,.104],[.056,.155,.06]));a(ell(p,[-.03,.73,.09],[.05,.15,.056]));a(ell(p,[.024,.575,.07],[.028,.05,.026]),.025);
 a(ell(p,[.036,.502,.095],[.02,.028,.026]),.02);a(cone(p,[0,.5,.095],[-.003,.1,.095],.046,.031));
 a(ell(p,[-.03,.375,.108],[.038,.1,.034]),.025);a(ell(p,[-.03,.36,.08],[.038,.11,.032]),.025);
 a(ell(p,[-.004,.082,.126],[.012,.014,.009]),.014);a(ell(p,[.0,.09,.064],[.012,.014,.009]),.014);
 a(cone(p,[-.036,.14,.095],[-.05,.045,.095],.013,.024),.02);
 a(ell(p,[-.042,.03,.095],[.033,.031,.03]),.03);a(cone(p,[.0,.066,.094],[.105,.03,.093],.034,.023),.035);a(ell(p,[.1,.022,.098],[.045,.021,.045]),.025);
 let t=1;[[.072,.172,.0145],[.0925,.168,.0105],[.108,.16,.01],[.122,.149,.0095],[.135,.136,.0088]].forEach(([z,x,r])=>{t=Math.min(t,cone(p,[.115,.018,z],[x,.0135,z+.002],r+.002,r))});
 return sm(d,t,.012)}
function body(P){const p=[P[0],P[1],Math.abs(P[2])];let d=sm(torso(p),leg(p),.045);
 if(p[1]>1.4)d=sm(d,head(p),.03),d=sm(d,hair(p),.006);if(p[2]>.06)d=sm(d,arm(p),.035);return d}
// Surface nets
const lo=[-.16,-.02,-.76],hi=[.21,1.84,.76],N=lo.map((l,i)=>Math.ceil((hi[i]-l)/C)+1),id=(x,y,z)=>x+N[0]*(y+N[1]*z);
const F=new Float32Array(N[0]*N[1]*N[2]);
for(let z=0;z<N[2];z++)for(let y=0;y<N[1];y++)for(let x=0;x<N[0];x++)F[id(x,y,z)]=body([lo[0]+x*C,lo[1]+y*C,lo[2]+z*C]);
const pos=[],map=new Map(),tri=[];
for(let z=0;z<N[2]-1;z++)for(let y=0;y<N[1]-1;y++)for(let x=0;x<N[0]-1;x++){
 const v=[];for(let i=0;i<8;i++)v.push(F[id(x+(i&1),y+(i>>1&1),z+(i>>2&1))]);let s=[0,0,0],n=0;
 for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b)){const u=v[a],w=v[a|b];if((u<0)!==(w<0)){const t=u/(u-w);s[0]+=(a&1)+(b===1?t:0);s[1]+=(a>>1&1)+(b===2?t:0);s[2]+=(a>>2&1)+(b===4?t:0);n++}}
 if(n){map.set(id(x,y,z),pos.length);pos.push([lo[0]+(x+s[0]/n)*C,lo[1]+(y+s[1]/n)*C,lo[2]+(z+s[2]/n)*C])}}
for(let z=1;z<N[2]-1;z++)for(let y=1;y<N[1]-1;y++)for(let x=1;x<N[0]-1;x++){const f=F[id(x,y,z)]<0;
 [[1,0,0],[0,1,0],[0,0,1]].forEach((e,k)=>{if(f!==(F[id(x+e[0],y+e[1],z+e[2])]<0)){const u=[0,0,0],w=[0,0,0];u[(k+1)%3]=1;w[(k+2)%3]=1;
  const g=(a,b)=>map.get(id(x-a*u[0]-b*w[0],y-a*u[1]-b*w[1],z-a*u[2]-b*w[2])),A=g(0,0),B=g(1,0),D=g(1,1),E=g(0,1);f?tri.push(A,B,D,A,D,E):tri.push(A,D,B,A,E,D)}})}
// Keep the biggest connected piece
const par=pos.map((_,i)=>i),find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i};for(let i=0;i<tri.length;i+=3){par[find(tri[i])]=find(tri[i+1]);par[find(tri[i+1])]=find(tri[i+2])}
const cnt={};pos.forEach((_,i)=>{const r=find(i);cnt[r]=(cnt[r]||0)+1});const big=+Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];
const re=pos.map(()=>-1),P2=[];pos.forEach((p,i)=>{if(find(i)===big){re[i]=P2.length;P2.push(p)}});const T2=[];for(let i=0;i<tri.length;i+=3)if(re[tri[i]]>=0)T2.push(re[tri[i]],re[tri[i+1]],re[tri[i+2]]);
// Skin weights: nearest bones, then smoothed over the surface
const m=p=>[p[0],p[1],-p[2]],B=[['pelvis',[[0,.96,-.07],[0,.96,.07]]],['spine1',[[-.01,1.07,-.04],[-.01,1.07,.04]],[[-.01,1.07,0],[-.01,1.19,0]]],['spine2',[[-.01,1.24,0],[-.015,1.42,0]],[[-.01,1.4,-.12],[-.01,1.4,.12]],[[-.03,1.3,-.1],[-.03,1.3,.1]]],['neck',[[-.01,1.47,0],[0,1.54,0]]],['head',[[0,1.6,0],[0,1.72,0]]]];
const L=[['uarm',J.sh,J.el],['farm',J.el,J.wr],['hand',J.wr,al(.68)],['thigh',[0,.9,.095],J.kn],['shin',J.kn,J.an],['foot',[-.02,.05,.095],[.14,.025,.095]]];
for(const s of['R','L'])for(const[n,a,b]of L)B.push([n+s,s==='R'?[a,b]:[m(a),m(b)]]);
const seg=(p,[a,b])=>cone(p,a,b,0,0);
let W=P2.map(p=>{const d=B.map(([n,...s])=>{if(/R$/.test(n)&&p[2]<-.002||/L$/.test(n)&&p[2]>.002)return 9;let v=Math.min(...s.map(g=>seg(p,g)));if(/^uarm/.test(n))v+=Math.max(0,.155-Math.abs(p[2]))*1.5;if(/^thigh/.test(n))v+=Math.max(0,p[1]-.93)*1.2;return v}),lo=Math.min(...d),w=d.map(v=>Math.exp(-38*(v-lo))),t=w.reduce((a,b)=>a+b);return w.map(v=>v/t)});
const nb=P2.map(()=>new Set());for(let i=0;i<T2.length;i+=3)for(let k=0;k<3;k++){nb[T2[i+k]].add(T2[i+(k+1)%3]);nb[T2[i+(k+1)%3]].add(T2[i+k])}
for(let it=0;it<14;it++)W=W.map((w,i)=>{const o=w.map(v=>v*.5),n=nb[i].size;for(const j of nb[i])for(let k=0;k<o.length;k++)o[k]+=W[j][k]*.5/n;return o});
// Light smoothing of the surface itself, skipped on face, hands and feet
let S=P2;for(let it=0;it<3;it++)S=S.map((p,i)=>{const fine=p[1]>1.55||p[1]<.06||Math.abs(p[2])>.53,k=fine?(Math.abs(p[2])>.53?.3:.12):.5,a=[0,0,0];for(const j of nb[i])for(let c=0;c<3;c++)a[c]+=S[j][c]/nb[i].size;return mix(p,a,k)});
const n=S.length,ps=new Int16Array(n*3),ix=new Uint8Array(n*4),wt=new Uint8Array(n*4),tr=new Uint16Array(T2);if(n>65535)throw Error('too many vertices');
S.forEach((p,i)=>{p.forEach((v,k)=>ps[i*3+k]=Math.round(v*16000));const o=W[i].map((w,b)=>[w,b]).sort((a,b)=>b[0]-a[0]).slice(0,4),t=o.reduce((a,b)=>a+b[0],0);let left=255;o.forEach(([w,b],k)=>{const v=k===3?left:Math.min(left,Math.round(w/t*255));left-=v;ix[i*4+k]=b;wt[i*4+k]=v});wt[i*4]+=0});
const b64=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
fs.writeFileSync(path.join(__dirname,'../body-mesh.js'),'// Generated by tools/make-body.js: the 3D figure used on the page\nself.BODY_MESH='+JSON.stringify({bones:B.map(b=>b[0]),J,pos:b64(ps),ix:b64(ix),wt:b64(wt),tri:b64(tr)},null,1)+';\n');
console.log(n,'vertices',T2.length/3,'triangles');

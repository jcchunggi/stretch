// Every camera test, fed a moving stick figure whose true angle is known. y is up here and flipped for the screen.
global.self=global;global.document={getElementById:()=>null};global.addEventListener=()=>{};require('../camera.js');
const R=Math.PI/180,p=(o,a,l)=>({x:o.x+l*Math.cos(a*R),y:o.y+l*Math.sin(a*R)});
// side: trunk, upper arm, forearm, thigh, shank, foot directions in degrees
const S=(o,d)=>{const hip=o,sh=p(hip,d.T??90,180),el=p(sh,d.U??-90,100),wr=p(el,d.F??d.U??-90,90),kn=p(hip,d.H??-90,150),an=p(kn,d.K??d.H??-90,150),heel=p(an,(d.Ft??0)+200,30),toe=p(an,(d.Ft??0)-20,60);return{sh,el,wr,hip,kn,an,heel,toe}};
const O={x:0,y:0},two=(l,r,g=0)=>[S({x:-g,y:0},l),S({x:g,y:0},r)],same=d=>two(d,d);
const K={
leg:[88,a=>two({T:180,U:0,H:a},{T:180,U:0,H:0})],thigh:[20,a=>two({H:-90-a,K:180},{H:0,K:-90})],shin:[36,a=>two({H:-90+a*1.1,K:-90-a},{H:-110,K:-110})],
fold:[108,a=>same({T:90-a,U:-90})],seat:[55,a=>same({T:90-a,U:-30,H:0,K:0})],press:[40,a=>same({T:a,U:-90,H:180,K:180})],up:[170,a=>same({U:-90+a})],behind:[45,a=>same({U:-90-a})],
arch:[75,a=>same({T:180-a*.3,H:0,U:0,F:0}).map(q=>{const d=(-15-a)*Math.PI/180,z={x:q.sh.x-0,y:q.sh.y};q.el={x:z.x-95*Math.cos(d+0),y:z.y+95*Math.sin(d)};q.wr={x:z.x-180*Math.cos(d),y:z.y+180*Math.sin(d)};return q})],
turn:[92,a=>same({U:-5,F:a})],sit:[112,a=>same({T:90-a*.35,U:0,H:-90+a,K:-90-a*.3})],wide:[130,a=>two({H:-90-a/2},{H:-90+a/2},20)],long:[150,a=>two({H:-90-a/2},{H:-90+a/2})],
knees:[72,a=>[S({x:-20,y:0},{H:90+a,K:a-60}),S({x:20,y:0},{H:90-a,K:240-a})]]};
const fault={fold:a=>same({T:90-a,H:-75,K:-125}),up:a=>same({U:-90+a,F:a}),behind:a=>same({U:-90-a,F:-85}),sit:a=>same({T:60,H:-90+a,K:-120,Ft:-25}),shin:a=>two({H:-50,K:-90-a,Ft:-25},{H:-110,K:-110}),wide:a=>two({H:-90-a/2,K:-90},{H:-90+a/2,K:-90},20)};
let bad=0;const IDX={sh:11,el:13,wr:15,hip:23,kn:25,an:27,heel:29,toe:31};
function run(k,o={}){const[truth,f]=K[k],names=['leg','thigh','shin','long','turn'].includes(k)?['Left','Right']:[''],r=Camera.Reader(k,names),said=[];let t=0,s=7;const rnd=()=>((s=s*16807%2147483647)/2147483647-.5)*2;
 const feed=(sk,ms)=>{for(let e=0;e<ms;e+=66,t+=66){const P=Array.from({length:33},()=>({x:0,y:0,v:0})),c=Math.cos((o.tilt||0)*R),z=Math.sin((o.tilt||0)*R),sw=o.swap&&Math.floor(t/900)%2;sk.forEach((q,i)=>{for(const n in IDX){const a=q[n],m=o.mirror?-1:1;P[IDX[n]+(sw?1-i:i)]={x:600+m*(a.x*c-a.y*z)+rnd()*(o.jit||0),y:400-(a.x*z+a.y*c)+rnd()*(o.jit||0),v:o.hide&&i?.2:.9}}});const q=r.feed(P,t);if(q.say)said.push(q.say)}};
 for(const n of names){feed(f(0),3800);for(let i=1;i<12;i++)feed(f(truth*i/12),130);if(o.fault)feed(fault[k](truth),2500);feed(f(truth),2700);for(let i=11;i>=0;i--)feed(f(truth*i/12),130)}feed(f(0),600);
 const ok=r.out.length===names.length&&r.out.every(v=>Math.abs(v-truth)<=4);if(!ok){bad++;console.log('BAD',k,truth,JSON.stringify(o),'->',r.out+'',r.phase,said.slice(0,5).join(' | '))}return{out:r.out,said}}
for(const k in K){const line=[{},{jit:3},{mirror:1},{tilt:6,jit:2},{swap:1,jit:2}].map(o=>run(k,o).out.join('/'));if(!Camera.KIND[k].pick.includes('both')&&k!=='leg'&&k!=='thigh'&&k!=='shin')line.push(run(k,{hide:1,jit:3}).out.join('/'));console.log(k,'true',K[k][0],'read',line.join('  '))}
for(const k in fault){const s=run(k,{fault:1}).said,w=s.find(x=>/straight|heel|sink|lifting/i.test(x)&&!/Raise|Fold|Lift str|Push|Sink into|Slide|Stand/.test(x));if(!w)bad++;console.log('mistake in',k,'->',w||'NO WARNING')}
console.log(bad?bad+' FAILED':'all passed');

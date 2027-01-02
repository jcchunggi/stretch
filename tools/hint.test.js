// The hint must name what is missing, and only ask for a sideways phone when that would help
global.self=global;global.document={getElementById:()=>null};global.addEventListener=()=>{};require('../camera.js');
const C=Camera,N={sh:11,el:13,wr:15,hip:23,kn:25,an:27,heel:29,toe:31};let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('BAD',m)}};
const P=f=>{const a=Array.from({length:33},()=>({x:1,y:1,v:.9}));for(const n in N)for(const k of[0,1])Object.assign(a[N[n]+k],f(n,k)||{});return a},say=(k,f,tall,n=60)=>{const r=C.Reader(k,['']);let t=0,q,said=[];for(let i=0;i<n;i++,t+=100){q=r.feed(f&&P(f),t,tall);if(q.say)said.push(q.say)}return{text:q.text,said}};
const feetOut=n=>['an','heel','toe'].includes(n)&&{out:true,v:0},dark=n=>n==='kn'&&{v:.1};
for(const k in C.KIND){const Q=C.KIND[k];if(Q.see.includes('an')&&!Q.loose){const up=say(k,feetOut,true),side=say(k,feetOut,false);ok(/feet are out/.test(up.text),k+' '+up.text);ok(/on its side/.test(up.text)===!!Q.lie,k+' tall '+up.text);ok(/Move back/.test(side.text),k+' wide '+side.text);ok(up.said.length===1,k+' said '+up.said.length)}
 if(Q.see.includes('kn'))ok(/knees are hard to see/.test(say(k,dark,true).text),k+' dark '+say(k,dark,true).text);ok(/cannot see you/.test(say(k,null,true).text),k+' nobody')}
// Leg raise: feet just outside are fine, far outside are not, and the raised foot must come inside
for(const k of['leg','press']){const near=n=>feetOut(n)&&{out:true,far:false,v:0},far=n=>feetOut(n)&&{out:true,far:true,v:0};ok(!/out of the picture/.test(say(k,near,false).text),k+' near '+say(k,near,false).text);ok(/feet are out.*Move back/.test(say(k,far,false).text),k+' far');ok(/feet are out.*side/.test(say(k,far,true).text),k+' far tall')}
// Legs swap labels for two frames in every ten: the result must hold, and the side must not end early
{const R=C.Reader('leg',['']),leg=(h,a)=>({hip:[h,500],kn:[h+200*Math.cos(a),500-200*Math.sin(a)],an:[h+400*Math.cos(a),500-400*Math.sin(a)],heel:[h+400*Math.cos(a),510-400*Math.sin(a)],toe:[h+400*Math.cos(a),460-400*Math.sin(a)],sh:[h-300,500]});let time=0;
const feed=(up,n,end)=>{for(let i=0;i<n;i++,time+=100){const s=up&&i%10>7?1:0,L=[leg(600,up*Math.PI/180),leg(600,0)];R.feed(P((n,k)=>{const q=L[k^s][n];return q&&{x:q[0],y:q[1]}}),time,false)}};
feed(0,40);feed(75,60);ok(R.phase==='go','ended early: '+R.phase);feed(0,12);ok(Math.abs(R.out[0]-75)<2,'swap result '+R.out)}
for(const a of[90,180,270]){const w=300,h=500,p={x:40,y:90},[A,B,c,d,e,f]=C.MAT[a](w,h),q=C.unturn({x:A*p.x+c*p.y+e,y:B*p.x+d*p.y+f},a,w,h);ok(q.x===p.x&&q.y===p.y,'turn '+a)}
console.log(bad?bad+' FAILED':'all passed');

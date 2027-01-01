// The hint must name what is missing, and only ask for a sideways phone when that would help
global.self=global;global.document={getElementById:()=>null};global.addEventListener=()=>{};require('../camera.js');
const C=Camera,N={sh:11,el:13,wr:15,hip:23,kn:25,an:27,heel:29,toe:31};let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('BAD',m)}};
const P=f=>{const a=Array.from({length:33},()=>({x:1,y:1,v:.9}));for(const n in N)for(const k of[0,1])Object.assign(a[N[n]+k],f(n,k)||{});return a},say=(k,f,tall,n=60)=>{const r=C.Reader(k,['']);let t=0,q,said=[];for(let i=0;i<n;i++,t+=100){q=r.feed(f&&P(f),t,tall);if(q.say)said.push(q.say)}return{text:q.text,said}};
const feetOut=n=>['an','heel','toe'].includes(n)&&{out:true,v:0},dark=n=>n==='kn'&&{v:.1};
for(const k in C.KIND){const Q=C.KIND[k];if(Q.see.includes('an')){const up=say(k,feetOut,true),side=say(k,feetOut,false);ok(/feet are out/.test(up.text),k+' '+up.text);ok(/on its side/.test(up.text)===!!Q.lie,k+' tall '+up.text);ok(/Move back/.test(side.text),k+' wide '+side.text);ok(up.said.length===1,k+' said '+up.said.length)}
 if(Q.see.includes('kn'))ok(/knees are hard to see/.test(say(k,dark,true).text),k+' dark '+say(k,dark,true).text);ok(/cannot see you/.test(say(k,null,true).text),k+' nobody')}
for(const a of[90,180,270]){const w=300,h=500,p={x:40,y:90},[A,B,c,d,e,f]=C.MAT[a](w,h),q=C.unturn({x:A*p.x+c*p.y+e,y:B*p.x+d*p.y+f},a,w,h);ok(q.x===p.x&&q.y===p.y,'turn '+a)}
console.log(bad?bad+' FAILED':'all passed');

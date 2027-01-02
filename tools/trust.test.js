// Is what the app says true? Simulated people, and every dose, claim and choice compared with what really happens.
const{data:d,Coach}=require('./lines.js');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('BAD',m)}};
const kit=Object.fromEntries(Object.keys(d.KIT).map(k=>[k,1])),me=o=>({ready:10,own:[],avoid:{},tests:{},use:{},kit,prog:null,...o}),at=(m,day=0)=>Coach(m,{sport:[]},()=>new Date(2027,0,4+day,9)),on=n=>{const x=new Date(2027,0,4+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,gauss=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(6.2832*rnd());

// 1. "How much" on a stretch's page is what a session gives, at every level
for(const g in d.SKILLS)for(const lv of[0,1,2]){const s=d.SKILLS[g];for(const id of new Set([...s.open,...s.pair])){const m=me({lvl:{[id]:lv}}),c=at(m),p=c.plan('sk-'+g+'@40');if(!p.ids.includes(id))continue;
 const st=p.T.steps.filter(x=>x.x.id===id&&x.k==='work'&&x.set===1&&(!x.side||/^Left/.test(x.side))),t=c.dose(id),n=c.amount(id);
 if(n.reps){ok(Math.max(...st.map(x=>x.rep))===n.reps&&t.includes('of '+n.reps),id+' reps '+t)}else if(n.cr){ok(Math.max(...st.map(x=>x.rep||0))===n.cr&&st[0].d===n.settle&&st.find(x=>x.ph===1).d===n.push&&t.includes(n.cr+' rounds')&&t.includes('Push for '+n.push),id+' rounds '+t)}else ok(st[0].d===n.hold&&t.includes(n.hold+' second'),id+' hold '+t)}}
for(const id in d.EX)if(d.EX[id].g&&d.EX[id].area!=='test')ok(!/undefined|NaN/.test(at(me()).dose(id)),'dose '+id);

// 2. A person who gains 1.25 degrees a week is rarely told nothing changed. Someone who gains nothing is told so. The noise matches the test's own error
const life=(gain,g,by)=>{const k=d.SKILLS[g].test,t=d.TESTS[k],m=me({tests:{[k]:[]}}),sd=t.real/2.77,a=t.marks[0][0]+5;let n=0,hit=0;for(let day=0;day<=84;day+=14){m.tests[k].push({d:on(day),v:[Math.round(a+gain*day/7+gauss()*sd)],...(by&&{by})});if(day>=42){n++;if(at(m,day).stuck(g))hit++}else ok(!at(m,day).stuck(g),'too soon '+g)}return hit/n};
const share=(gain,by)=>{let a=0,n=0;for(const g in d.SKILLS)for(let i=0;i<250;i++){a+=life(gain,g,by);n++}return a/n};
const up=share(1.25),flat=share(0),eye=share(0,'look');console.log('told "barely moved": improving',Math.round(up*100)+'%, flat',Math.round(flat*100)+'%');ok(up<.2,'steady gain called a stall '+up);ok(flat>.75,'a stall missed '+flat);ok(eye===0,'by eye cannot show a stall');

// 3. In a stall, the app names a new stretch only if the session really has it, and blames missed sessions first
for(const g in d.SKILLS)for(const part of d.SKILLS[g].parts){const P=d.PARTS[part],k=d.SKILLS[g].test;if(P.nerve)continue;const m=me();for(const q of d.SKILLS[g].parts){const T=d.PARTS[q].t;m.tests[T]=[{d:on(0),v:[d.TESTS[T].feel?3:d.TESTS[T].hi]}]}m.tests[P.t]=[{d:on(0),v:[d.TESTS[P.t].marks[0][0]+2]}];const v=P.t===k?m.tests[k][0].v:[d.SKILLS[g].gates[0]+1];m.tests[k]=[{d:on(42),v}];
 const old=at(m,43).plan('sk-'+g+'@25').ids;m.tests[k]=[{d:on(0),v},{d:on(42),v}];const c=at(m,43),p=c.plan('sk-'+g+'@25'),add=p.ids.filter(e=>!old.includes(e)),w=p.why.find(x=>/barely moved/.test(x));
 ok(w,g+part+' says nothing');ok(add.length?add.every(e=>w.toLowerCase().includes(d.EX[e].n.toLowerCase())):/already the right/.test(w),g+' '+part+' claims a change it did not make: '+w);
 m.prog={goals:[g],hist:[{d:on(20),k:'hard',g}],adj:0,mins:25,hard:2,light:2,free:[0,1,2,3,4,5,6]};const q=at(m,43).plan('sk-'+g+'@25');ok(q.ids+''===old+''&&q.why.some(x=>/with 1 hard session for/.test(x)),g+part+' missed sessions '+q.ids+' '+old)}

// 4. No muscle gets much more than the dose where gains level off. Every stage can be reached by eye
for(const g in d.SKILLS)for(const mins of[10,15,25,40]){const c=at(me()),p=c.plan('sk-'+g+'@'+mins),k=Object.fromEntries(['hams','flex','groin','outer','calf'].map(m=>[m,c.load(p.T,m)]));for(const m in k)ok(k[m]<=c.DOSE*1.5,g+mins+' '+m+' '+k[m])}
for(const g in d.SKILLS){const s=d.SKILLS[g],seen=new Set(d.TESTS[s.test].look.map(([v])=>s.gates.filter(x=>v>=x).length));ok(seen.size===4,g+' stage never seen by eye '+[...seen])}
// 5. A limiting part gets something that lengthens or strengthens that same part
ok(!d.PARTS.rot.x.includes('cross')&&!d.LEVELS.cross,'the cross-body stretch turns the arm in, the rotation test measures turning out');
console.log(bad?bad+' FAILED':'all passed');process.exitCode=bad?1:0;

// Every sentence the app can speak, taken from the real data and the real plans. Used to record them and to check none is missing.
const fs=require('fs'),vm=require('vm'),D=__dirname+'/../',read=f=>fs.readFileSync(D+f,'utf8');
const self={};vm.runInNewContext(read('data.js')+'\n'+read('coach.js')+'\nself.D={EX,ROUTINES,TESTS,PARTS,SKILLS,KIT,USE,LEVELS,VOICES,SAMPLE};',{self,Date,Math,Object,Array,Set,console});const{D:d,Coach}=self;
const cut=t=>(t.match(/[^.?!]+[.?!]*/g)||[]).map(s=>s.trim()).filter(s=>/[a-z0-9]/i.test(s));
module.exports=()=>{const S=new Set(),add=t=>cut(t||'').forEach(s=>S.add(s));
 const c0=Coach({ready:10,own:[],tests:{},avoid:{},prog:null,use:{}},{sport:[]}),keys=Object.keys(d.KIT),me=()=>({ready:10,own:[],tests:{},avoid:{},prog:null,use:{}});
 // Each stretch in each of its versions, then whole sessions at every stage
 for(const id in d.EX){if(d.EX[id].area==='test')continue;for(const o of[{key:'base'},...(d.USE[id]||[]).map(o=>({key:o.k||'none'}))]){const m=me();m.kit=Object.fromEntries(keys.map(k=>[k,1]));m.use[id]=o.key;if(o.key==='none')m.kit[d.EX[id].need]=0;const c=Coach(m,{sport:[]}),x=c.using(id);
  m.own=[{id:'t',n:'t',e:[[id,40]]}];if(c.way(id))c.plan('t').T.steps.forEach(s=>add(s.say));if(x.g)add(`${x.n}. ${x.c}`);(x.g?.w||[]).forEach(w=>add(w+'.'));if(x.push)add(x.push+'.');for(const l of[0,1,2]){m.lvl={[id]:l};add(c.using(id).c)}c.sidesOf(x).forEach(s=>s&&add(`${s}. ${s} first.`))}}
 for(const g in d.SKILLS)for(const mins of[10,25,40])for(const s of[0,1,2,3]){const m=me(),t=d.SKILLS[g].test;m.tests[t]=[{d:'2027-01-01',v:[s?d.SKILLS[g].gates[s-1]:d.TESTS[t].lo]}];for(const adj of[-1,0,1]){m.prog={goals:[g],hist:[],adj};Coach(m,{sport:[]}).plan('sk-'+g+'@'+mins).T.steps.forEach(x=>add(x.say))}}
 ['Come out slowly.','Stop there.','Hold and breathe.','Start moving.','Ease into the stretch.','Relax and sink deeper.','Ten seconds left.','Last one.'].forEach(add);for(const n of c0.COUNT.slice(1))add(n+'.');
 // Tests, camera and app lines: every quoted sentence in a place that speaks
 for(const k in d.TESTS){const t=d.TESTS[k];t.how.forEach(add);if(t.two){add('Left '+t.two+'.');add('Right '+t.two+'.')}}
 for(const f of['app.js','camera.js'])for(const l of read(f).split('\n')){if(f==='app.js'&&!/say[(:]|act:/.test(l))continue;for(const m of l.matchAll(/'((?:[^'\\\\\n]|\\\\.)*)'/g)){const q=m[1];if(/^[A-Z][a-z]/.test(q)&&/[a-z] [a-z]/.test(q)&&!/[<>={}$]/.test(q))add(q)}}
 for(const p of['feet','hands','shoulders','knees','hips','elbows','legs'])add(`Your ${p} are out of the picture. Your ${p} are hard to see.`);['I cannot see you yet. Step into the picture. Try more light, or move so nothing covers them.','Press your chest up. Hips stay heavy. Hold.','Done.','Once more.','Sleep well.','Well done.','Switch sides.','All done.','Sound on.','Face it.'].forEach(add);add('Rest.');for(let n=2;n<=5;n++)for(let j=2;j<=n;j++)add(`Set ${j} of ${n}.`);for(const s of['leg','arm','side'])add(`Switch ${s}s. Left ${s} first. Right ${s} first.`);['Got it.','Got it. Go further, or come back out.'].forEach(add);add(d.SAMPLE);
 return[...S]};module.exports.cut=cut;module.exports.data=d;module.exports.Coach=Coach;
if(require.main===module){const L=module.exports();console.log(L.length,L.join('').length,'letters');if(process.argv[2])console.log(L.filter(x=>!/degrees/.test(x)).join('\n'))}

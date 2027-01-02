// Every sentence the app can speak must have a recording in every voice, and every recording must hold real sound
const fs=require('fs'),vm=require('vm'),D=__dirname+'/../',lines=require('./lines.js'),sound=require('./sound.js'),P={},L={},env={voicePack:(n,b)=>{P[n]=Buffer.from(b,'base64')},voiceList:(v,x)=>{L[v]=x}},run=n=>vm.runInNewContext(fs.readFileSync(D+'voice/'+n+'.js','utf8'),env);let bad=0,all=0;const ok=(c,m)=>{if(!c){bad++;console.log('BAD',m)}},V=Object.keys(lines.data.VOICES),want=lines();
for(const v of V){run(v);const{files,at}=L[v];files.forEach(run);for(const s of want)ok(at[s],v+' not recorded: '+s);
 for(const s in at){all++;const[f,o,n]=at[s],b=P[files[f]];ok(b[o]===0xff&&(b[o+1]&0xe0)===0xe0&&o+n<=b.length,v+' not a clean start: '+s);ok(sound(b.subarray(o,o+n))>=.3,v+' silent: '+s);ok(n/6000>.15&&n/6000<s.length/5+2.4,v+' odd length '+(n/6000).toFixed(1)+' s: '+s)}}
ok(fs.readdirSync(D+'voice').length===V.length+new Set(V.flatMap(v=>L[v].files)).size,'stray voice files');
// The app cuts sentences the same way the recorder does
const app=fs.readFileSync(D+'app.js','utf8').match(/asked=\{\},cut=(t=>.*?);\n/)[1],cut=new Function('return '+app)();for(const t of['Pigeon. Front shin across, back leg long. Left leg first.','Push','Did it ease? Yes.'])ok(JSON.stringify(cut(t))===JSON.stringify(lines.cut(t)),'cut '+t);
console.log(V.length,'voices,',all,'recordings,',bad?bad+' FAILED':'all passed');
// Whole sessions in every voice: the name and the side are always said before the start, and nothing else is lost
{const{data:d,Coach}=lines,src=fs.readFileSync(D+'app.js','utf8'),fit=new Function('return '+src.match(/const fit=(.*);\n/)[1])(),miss={};let said=0;
for(const v of V){const at=L[v].at,len=s=>(at[s]||at[s+'.'])[2]/6000,sum=S=>S.reduce((a,s)=>a+len(s),0);
 for(const full of[0,1]){const m={ready:full?10:5,own:[],avoid:{},prog:null,use:{},tests:{},kit:Object.fromEntries(Object.keys(d.KIT).map(k=>[k,full]))},c=Coach(m,{sport:[]});
 for(const r of[...Object.keys(d.ROUTINES),...Object.keys(d.SKILLS).map(g=>'sk-'+g+'@25')]){const S=c.plan(r).T.steps;let carry=[];S.forEach((s,i)=>{const go=i&&S[i-1].k==='rest'&&s.k==='work',more=go?carry:[];carry=[];if(!s.say&&!more.length)return;let j=i+1;while(S[j]&&!S[j].say&&S[j-1].k!=='rest')j++;const left=(s.tens?s.d-10:S[j-1].at+S[j-1].d-s.at)-(go?.55:0),own=lines.cut(s.say||'');let q=own.length?own:more;
  if(own.length&&more.length){if(sum([...more,...own])<=left)q=[...more,...own];else miss[r+': '+more.join(' ')]=v}
  const[now,rest]=fit(q,len,left);said++;if(s.k==='rest'){carry=rest;if(s.side&&/first/.test(s.say))ok(now.some(x=>/first/.test(x)),v+' side not said in '+r+': '+s.say);if(/Switch/.test(s.say))ok(!rest.length,v+' switch cut in '+r+': '+s.say)}else if(rest.length)miss[r+': '+rest.join(' ')]=v})}}}
const M=Object.keys(miss);console.log(said,'moments spoken,',M.length,'with a sentence left to the screen');M.slice(0,12).forEach(x=>console.log('  '+x));ok(M.length<=4,'too many lost sentences')}
if(bad)process.exitCode=1;

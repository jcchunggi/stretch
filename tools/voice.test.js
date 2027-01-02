// Every sentence the app can speak must have a recording, and every recording must be a playable piece of the file
const fs=require('fs'),vm=require('vm'),D=__dirname+'/../',lines=require('./lines.js'),P={},self={voicePack:(n,b)=>{P[n]=Buffer.from(b,'base64')}},run=f=>vm.runInNewContext(fs.readFileSync(D+f,'utf8'),{self,voicePack:self.voicePack});run('voice.js');const{files,at:M}=self.VOICE_MAP;for(const n of files)run('voice/'+n+'.js');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('BAD',m)}};
for(const s of lines())ok(M[s],'not recorded: '+s);
for(const[s,[o,n],b]of Object.entries(M).map(([s,[f,o,n]])=>[s,[o,n],P[files[f]]])){ok(b[o]===0xff&&(b[o+1]&0xe0)===0xe0&&o+n<=b.length,'not a clean start: '+s);ok(n/4000>.15&&n/4000<s.length/5+2.2,'odd length '+(n/4000).toFixed(1)+' s: '+s)}
// The app cuts sentences the same way the recorder does
const app=fs.readFileSync(D+'app.js','utf8').match(/const cut=(t=>.*?);\n\/\/ The recordings come/s)[1],cut=new Function('return '+app)();ok(fs.readdirSync(D+'voice').length===files.length,'stray voice files');for(const t of['Next, Pigeon. Front shin across, back leg long. Left leg first.','3','Did it ease? Yes.'])ok(JSON.stringify(cut(t))===JSON.stringify(lines.cut(t)),'cut '+t);
console.log(Object.keys(M).length,'sentences,',bad?bad+' FAILED':'all passed');

// Every sentence the app can speak must have a recording, and every recording must be a playable piece of the file
const fs=require('fs'),D=__dirname+'/../',lines=require('./lines.js'),M=JSON.parse(fs.readFileSync(D+'voice.json','utf8')),b=fs.readFileSync(D+'voice.mp3');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('BAD',m)}};
for(const s of lines())ok(M[s],'not recorded: '+s);
for(const[s,[o,n]]of Object.entries(M)){ok(b[o]===0xff&&(b[o+1]&0xe0)===0xe0&&o+n<=b.length,'not a clean start: '+s);ok(n/4000>.15&&n/4000<s.length/5+2.2,'odd length '+(n/4000).toFixed(1)+' s: '+s)}
// The app cuts sentences the same way the recorder does
const app=fs.readFileSync(D+'app.js','utf8').match(/const cut=(t=>.*?);\nconst loadVoice/s)[1],cut=new Function('return '+app)();for(const t of['Next, Pigeon. Front shin across, back leg long. Left leg first.','3','Did it ease? Yes.'])ok(JSON.stringify(cut(t))===JSON.stringify(lines.cut(t)),'cut '+t);
console.log(Object.keys(M).length,'sentences,',bad?bad+' FAILED':'all passed');

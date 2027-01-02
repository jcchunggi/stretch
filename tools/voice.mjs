// Records the spoken sentences with Kokoro (Apache 2.0) into the voice folder. Only new sentences are made again.
// Run from a folder that has kokoro-js and @breezystack/lamejs:  node voice.mjs <app folder> <clip folder> <part> <parts>   then   node voice.mjs <app folder> <clip folder> join
// Each voice in VOICES (data.js) gets its own list, voice/<name>.js, and its own sound files
import fs from'node:fs';import{createRequire}from'node:module';import{createHash}from'node:crypto';import path from'node:path';
const[,,app,dir,part,parts=1]=process.argv,lines=createRequire(import.meta.url)(path.resolve(app,'tools/lines.js')),L=lines(),sound=createRequire(import.meta.url)(path.resolve(app,'tools/sound.js'));fs.mkdirSync(dir,{recursive:true});
const VOICES=Object.entries(lines.data.VOICES),file=(s,v)=>path.join(dir,v+'-'+createHash('sha1').update(s).digest('hex').slice(0,16)+'.mp3');
// Written one way, said another
const words=s=>s.replace('90/90','ninety ninety').replace(/^(\d+)$/,'$1.').replace(/([a-z])$/,'$1.');
if(part==='join'){const out=path.join(app,'voice'),miss=VOICES.flatMap(([v])=>L.filter(s=>!fs.existsSync(file(s,v))));if(miss.length){console.log('missing',miss.length,miss.slice(0,5));process.exit(1)}
 fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
 // Files of about 220 KB, named after what is in them, so an unchanged one is never downloaded twice
 for(const[v]of VOICES){const at={},files=[];let B=[],o=0,held=[],all=0;const close=()=>{if(!B.length)return;const b=Buffer.concat(B),n=createHash('sha1').update(b).digest('hex').slice(0,10);for(const[s,f,k]of held)at[s]=[files.length,f,k];files.push(n);fs.writeFileSync(path.join(out,n+'.js'),`voicePack("${n}","${b.toString('base64')}")\n`);all+=b.length;B=[];o=0;held=[]};
  for(const s of L){const b=fs.readFileSync(file(s,v));held.push([s,o,b.length]);o+=b.length;B.push(b);if(o>2.2e5)close()}close();fs.writeFileSync(path.join(out,v+'.js'),`voiceList("${v}",`+JSON.stringify({files,at})+')\n');console.log(v,L.length,'sentences in',files.length,'files',(all/1e6).toFixed(2)+' MB',Math.round(all/6000)+' s')}}
else{const{KokoroTTS}=await import('kokoro-js'),{Mp3Encoder}=await import('@breezystack/lamejs'),{StyleTextToSpeech2Model,AutoTokenizer}=await import('@huggingface/transformers'),id='onnx-community/Kokoro-82M-v1.0-ONNX';
 // Few threads each, so several parts can run side by side
 const tts=new KokoroTTS(await StyleTextToSpeech2Model.from_pretrained(id,{dtype:'q8',device:'cpu',session_options:{intraOpNumThreads:2,interOpNumThreads:1}}),await AutoTokenizer.from_pretrained(id));
 const todo=VOICES.flatMap(([v,x])=>L.map(s=>[s,v,x.k])).filter(([s,v],i)=>i%parts==part&&!fs.existsSync(file(s,v)));let odd=0;
 for(const[s,v,k]of todo){const a=await tts.generate(words(s),{voice:k}),x=a.audio,R=a.sampling_rate;let top=0;for(const v of x)top=Math.max(top,Math.abs(v));
  // Trim the quiet ends, even out the loudness and leave a short pause after each sentence
  let i=0,j=x.length-1;while(i<j&&Math.abs(x[i])<top*.02)i++;while(j>i&&Math.abs(x[j])<top*.02)j--;i=Math.max(0,i-R*.03|0);j=Math.min(x.length,j+R*.06|0);const gap=R*(/[a-z]\.$/.test(s)?.28:.12)|0,out=new Int16Array(j-i+gap);for(let k=i;k<j;k++)out[k-i]=x[k]/(top||1)*.89*32767;
  const sec=(j-i)/R,per=s.length/sec;if(top<.05||per<4&&s.length>12||per>26){odd++;console.log('ODD',v,sec.toFixed(2),'s',s)}
  // 48 kbps in steps of 576. At 32 kbps in steps of 1152 this encoder turns speech into silence
  const e=new Mp3Encoder(1,R,48),B=[];for(let k=0;k<out.length;k+=576)B.push(Buffer.from(e.encodeBuffer(out.subarray(k,k+576))));B.push(Buffer.from(e.flush()));const mp3=Buffer.concat(B);if(sound(mp3)<.3){odd++;console.log('SILENT',v,s);continue}fs.writeFileSync(file(s,v),mp3)}
 console.log('part',part,'made',todo.length,'odd',odd)}

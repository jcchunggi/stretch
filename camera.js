// Measures a joint angle with the camera. Everything runs on the device: no frame is stored or sent.
// Google's MediaPipe pose tracker is fetched the first time it is used, then kept for offline use.
self.Camera=(()=>{
const LIB='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0',MODEL='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
const $=i=>document.getElementById(i),SIDES=[[11,23,25,27],[12,24,26,28]],deg=(a,b)=>Math.atan2(a.y-b.y,b.x-a.x)*180/Math.PI,wrap=a=>((a+540)%360)-180,med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];

// The measuring itself, free of camera and screen so it can be tested with made-up points.
// Each side starts from a resting position, which becomes zero. That cancels a tilted phone.
// kind 'leg': lying, one straight leg up. kind 'thigh': kneeling lunge, the back thigh leaning forward.
function Reader(kind,names){
 const leg=kind==='leg',REST=leg?'Lie side-on with both legs flat and straight.':'Kneel side-on. Back thigh straight up and down.',GO=leg?'Raise one leg, knee straight. Hold at the top.':'Tuck your hips and glide forward. Hold at the end.',MIN=leg?15:4;
 let phase='find',since=null,hist=[],base=0,track=0,side=0,best=0,told='';const out=[];
 const steady=(a,t,ms)=>{hist.push([t,a]);while(hist.length&&t-hist[0][0]>ms+150)hist.shift();const v=hist.map(h=>h[1]);return t-hist[0][0]>=ms&&v.length>4&&Math.max(...v)-Math.min(...v)<=5?med(v):null};
 const go=(p,say)=>{phase=p;hist=[];since=null;return say};
 return{out,get phase(){return phase},
 // P: 33 points {x,y,v} in pixels, or null. Returns what to show, what to speak and which limb to draw.
 feed(P,t){
  if(phase==='done')return{phase,text:'Done.',angle:null,limb:null,say:''};
  const S=P?SIDES.map(s=>{const[sh,hip,kn,an]=s.map(i=>P[i]),end=leg?an:kn;return{sh,hip,kn,an,end,ok:Math.min(sh.v,hip.v,kn.v,leg?an.v:1)>.5,a:deg(hip,end),trunk:deg(sh,hip),knee:180-Math.abs(wrap(deg(hip,kn)-deg(kn,an)))}}).filter(s=>s.ok):[];
  const r=(text,o={})=>{const say=o.say&&o.say!==told?told=o.say:'';return{phase,text,angle:null,limb:null,...o,say}};
  if(!S.length){hist=[];since=null;return r('Move back until I can see your whole side.',{say:phase==='find'?'':'I lost sight of you. Move back into view.'})}
  if(phase==='find'){since??=t;if(t-since<900)return r('Hold on, I can see you.');told='';return r(REST,{say:go('rest',(names[side]?names[side]+'. ':'')+REST)})}
  if(phase==='rest'){
   const c=[...S].sort((a,b)=>Math.abs(wrap(a.a-a.trunk))-Math.abs(wrap(b.a-b.trunk)))[0],off=Math.abs(wrap(c.a-c.trunk));
   if(off>25||leg&&c.knee<150){hist=[];return r(REST,{limb:c})}
   const a=steady(track+wrap(c.a-track),t,1500);track=track+wrap(c.a-track);if(a===null)return r('Good. Stay still.',{limb:c});
   base=track=a;best=0;return r(GO,{limb:c,angle:0,say:go('go',GO)})}
  // Left and right can swap in the tracker while one leg hides the other, so follow the movement, not the label
  const c=leg?S.reduce((m,s)=>Math.abs(wrap(s.a-base))>Math.abs(wrap(m.a-base))?s:m):S.reduce((m,s)=>Math.abs(wrap(s.a-track))<Math.abs(wrap(m.a-track))?s:m);
  const a=Math.abs(wrap(c.a-base));if(!leg&&Math.abs(wrap(c.a-track))>25)return r(GO);track=c.a;
  if(best&&a<Math.max(MIN*.7,best*.5)){out.push(Math.round(best));side++;if(side>=names.length){phase='done';return r('Done.',{say:'Done.'})}told='';const say=go('rest','Now the other side. '+names[side]+'. '+REST);return r(REST,{say})}
  if(leg&&a>MIN&&c.knee<150){hist=[];return r('Keep the knee straight.',{limb:c,angle:a,say:'Keep the knee straight.'})}
  const h=steady(a,t,1500);if(h!==null&&h>MIN&&h>best+1){const first=!best;best=h;return r('Got it. Go further, or come back down.',{limb:c,angle:a,best,say:first?Math.round(h)+' degrees. Go further, or come back down.':Math.round(h)+' degrees.'})}
  return r(best?'Go further, or come back down.':GO,{limb:c,angle:a,best})}}}

let net=null;const load=()=>net??=(async()=>{const m=await import(LIB+'/vision_bundle.mjs'),f=await m.FilesetResolver.forVisionTasks(LIB+'/wasm'),make=delegate=>m.PoseLandmarker.createFromOptions(f,{baseOptions:{modelAssetPath:MODEL,delegate},runningMode:'VIDEO',numPoses:1});try{return await make('GPU')}catch{return make('CPU')}})().catch(e=>{net=null;throw e});
let end=null;
// Opens the camera screen. Resolves with one number per side, or null if it was closed or could not start.
function measure({kind,names,title,say}){
 const d=$('cam'),v=$('cvid'),cv=$('cov'),g=cv.getContext('2d');let stream=null,raf=0,on=true,facing='user',last=0;
 const text=(a,b='')=>{$('ctext').textContent=a;$('cnum').textContent=b};
 const open=async()=>{stream?.getTracks().forEach(t=>t.stop());stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:facing,width:{ideal:1280},height:{ideal:720}}});if(!on)return stream.getTracks().forEach(t=>t.stop());v.srcObject=stream;$('cview').classList.toggle('mir',facing==='user');await v.play()};
 return new Promise(done=>{
  end=val=>{if(!on)return;on=false;cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop());v.srcObject=null;if(d.open)d.close();done(val)};
  $('cname').textContent=title;$('cflip').onclick=()=>{facing=facing==='user'?'environment':'user';open().catch(()=>text('That camera is not available.'))};text('Starting the camera');d.showModal();
  (async()=>{
   if(!navigator.mediaDevices?.getUserMedia)throw{name:'None'};
   await open();if(!on)return;text('Getting the body tracker ready. The first time takes a moment.');const lm=await load();if(!on)return;
   const R=Reader(kind,names);say('Stand the phone upright, two to three metres away, at hip height.');
   const loop=now=>{if(!on)return;raf=requestAnimationFrame(loop);if(now-last<60||v.readyState<2)return;last=now;const w=v.videoWidth,h=v.videoHeight,L=lm.detectForVideo(v,now).landmarks[0],P=L&&L.map(p=>({x:p.x*w,y:p.y*h,v:p.x<-.02||p.x>1.02||p.y<-.02||p.y>1.02?0:p.visibility??1})),r=R.feed(P,now);
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}g.clearRect(0,0,w,h);if(r.limb){const q=r.limb,pts=kind==='leg'?[q.sh,q.hip,q.kn,q.an]:[q.sh,q.hip,q.kn];g.lineWidth=h/90;g.lineCap=g.lineJoin='round';g.strokeStyle=r.best?'#2fd0ae':'#ffb44a';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();g.fillStyle='#fff';for(const p of pts){g.beginPath();g.arc(p.x,p.y,h/70,0,7);g.fill()}}
    text(r.text,r.angle===null?'':Math.round(r.best||r.angle)+'°');if(r.say)say(r.say);if(r.phase==='done')end(R.out)};
   raf=requestAnimationFrame(loop)})().catch(e=>{stream?.getTracks().forEach(t=>t.stop());if(on)text(e?.name==='NotAllowedError'?'The camera is blocked. Allow it in your browser settings, or close this and type your number.':e?.name==='None'||e?.name==='NotFoundError'?'No camera found here. Close this and type your number.':'The body tracker could not load. It needs a connection the first time. Close this and type your number.')})})}
addEventListener('DOMContentLoaded',()=>{$('cam')?.addEventListener('close',()=>{if(!$('cam').open)end?.(null)})});
return{measure,Reader,load}})();

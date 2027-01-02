// Measures a joint angle with the camera. Everything runs on the device: no frame is stored or sent.
// Google's MediaPipe pose tracker is fetched the first time it is used, then kept for offline use.
self.Camera=(()=>{
const LIB='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0',MODEL='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
const $=i=>document.getElementById(i),deg=(a,b)=>Math.atan2(a.y-b.y,b.x-a.x)*180/Math.PI,wrap=a=>((a%360)+540)%360-180,off=(a,b)=>Math.abs(wrap(a-b)),med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],spread=a=>{const s=[...a].sort((x,y)=>x-y),c=Math.round(a.length*.12);return s[s.length-1-c]-s[c]};
const IDX={sh:11,el:13,wr:15,hip:23,kn:25,an:27,heel:29,toe:31},SEE={leg:['sh','hip','kn','an'],arm:['sh','el','wr','hip'],trunk:['sh','hip','kn']};
const knee=s=>180-off(deg(s.hip,s.kn),deg(s.kn,s.an)),elbow=s=>180-off(deg(s.sh,s.el),deg(s.el,s.wr)),shin=s=>deg(s.an,s.kn),foot=s=>deg(s.heel,s.toe),size=s=>Math.hypot(s.sh.x-s.hip.x,s.sh.y-s.hip.y);
// How each test is read. All values are degrees and bigger is better.
// see = joints needed. ang = the line that moves. zero = the resting position counts as 0, which also cancels a tilted phone.
// ready = in the start position. fault = a short correction. pick = which side: most (moved furthest), track (follow one), near (clearest), both.
// plant = the joint that stays put, used to tell the two legs apart. lead = the leg in front.
// lie = wider than tall, so the phone goes on its side.
// loose = joints that may be just outside the picture, because the tracker still places them well there. The moving foot must be inside for a result.
// draw = the joints to join up on screen. min = smallest movement that counts
const STRAIGHT='Keep the knees straight.',HEEL='Keep your heel down.',ELBOW='Keep the elbows straight.',heelUp=(s,b)=>off(foot(s),b)>14;
const KIND={
leg:{lie:1,loose:['kn','an'],frame:'Only your shoulders, hips and the leg you raise need to be in the picture. Your head and your resting foot can be out of it.',see:SEE.leg,pick:'most',zero:1,min:15,rest:'Lie side-on with both legs flat and straight.',go:'Raise one leg, knee straight. Hold at the top.',ang:s=>deg(s.hip,s.an),ready:s=>off(deg(s.hip,s.an),deg(s.sh,s.hip))<25&&(s.kn.out||knee(s)>140),fault:s=>knee(s)<140?'Keep the knee straight.':'',draw:['sh','hip','kn','an']},
thigh:{lie:1,see:SEE.trunk,pick:'track',plant:'kn',zero:1,min:4,rest:'Kneel side-on. Back thigh straight up and down.',go:'Tuck your hips and glide forward. Hold at the end.',ang:s=>deg(s.hip,s.kn),ready:s=>off(deg(s.hip,s.kn),deg(s.sh,s.hip))<25,draw:['sh','hip','kn']},
shin:{see:['hip','kn','an','heel','toe'],pick:'track',plant:'an',lead:1,zero:1,min:8,rest:'Stand side-on, one foot in front. Front shin straight up.',go:'Push that knee forward over the toes, heel down. Hold.',ang:shin,ready:s=>off(shin(s),90)<22,fault:(s,b)=>heelUp(s,b)?HEEL:'',draw:['hip','kn','an','toe']},
fold:{see:SEE.leg,pick:'near',zero:1,min:20,rest:'Stand side-on, tall, feet together.',go:'Fold forward, knees straight. Hold your lowest point.',ang:s=>wrap(deg(s.hip,s.sh)-deg(s.an,s.hip)),ready:s=>off(deg(s.hip,s.sh),deg(s.an,s.hip))<22&&knee(s)>150,fault:s=>knee(s)<138?STRAIGHT:'',draw:['sh','hip','kn','an']},
seat:{lie:1,see:SEE.trunk,pick:'near',zero:1,min:8,rest:'Sit side-on, legs wide, back tall.',go:'Fold forward from the hips. Hold your lowest point.',ang:s=>deg(s.hip,s.sh),ready:s=>off(deg(s.hip,s.sh),90)<28,draw:['sh','hip','kn']},
press:{lie:1,loose:['an'],frame:'Your feet can be out of the picture.',see:SEE.leg,pick:'near',zero:1,min:8,rest:'Lie side-on, face down, forehead on the floor.',go:'Press your chest up. Hips stay heavy. Hold.',ang:s=>deg(s.hip,s.sh),ready:s=>off(deg(s.hip,s.sh),deg(s.an,s.hip))<25,fault:s=>s.an.y-s.hip.y>size(s)*.45?'Let your hips sink.':'',draw:['sh','hip','kn']},
up:{see:SEE.arm,pick:'near',zero:1,min:60,rest:'Stand side-on, arms by your sides.',go:'Raise both arms as high as they go, ribs down. Hold.',ang:s=>wrap(deg(s.sh,s.wr)-deg(s.sh,s.hip)),ready:s=>off(deg(s.sh,s.wr),deg(s.sh,s.hip))<32,fault:s=>elbow(s)<145?ELBOW:'',draw:['hip','sh','el','wr']},
behind:{see:[...SEE.arm,'heel','toe'],pick:'near',zero:1,min:10,rest:'Stand side-on, arms by your sides.',go:'Lift straight arms behind you. Stand tall. Hold.',ang:s=>wrap(deg(s.sh,s.wr)-deg(s.sh,s.hip)),ready:s=>off(deg(s.sh,s.wr),deg(s.sh,s.hip))<25,fault:s=>elbow(s)<140?ELBOW:(s.wr.x-s.sh.x)*(s.toe.x-s.heel.x)>0?'Your arms go behind you.':'',draw:['hip','sh','el','wr']},
arch:{lie:1,see:SEE.arm,pick:'near',zero:1,min:8,rest:'Lie side-on, knees bent, hands flat by your ears.',go:'Push up into your bridge and hold. Lift first, then arch.',ang:s=>deg(s.sh,s.wr),ready:s=>Math.abs(Math.sin(deg(s.sh,s.wr)*Math.PI/180))<.6&&Math.abs(Math.sin(deg(s.sh,s.hip)*Math.PI/180))<.35,draw:['wr','el','sh','hip']},
turn:{see:SEE.arm,pick:'near',zero:1,min:25,rest:'Stand side-on. Elbow out towards the phone at shoulder height, forearm pointing forward.',go:'Keep the elbow there and turn the hand up and back. Hold.',ang:s=>deg(s.el,s.wr),ready:s=>Math.abs(Math.sin(deg(s.el,s.wr)*Math.PI/180))<.5&&Math.abs(s.el.y-s.sh.y)<size(s)*.4&&Math.abs(s.wr.y-s.sh.y)<size(s)*.5,fault:s=>Math.abs(s.el.y-s.sh.y)>size(s)*.5?'Keep the elbow at shoulder height.':'',draw:['hip','sh','el','wr']},
sit:{see:[...SEE.leg,'heel','toe'],pick:'near',zero:1,min:40,rest:'Stand side-on, feet shoulder width.',go:'Sink into your deepest squat, heels down. Hold.',ang:s=>deg(s.hip,s.kn),ready:s=>knee(s)>155&&off(deg(s.hip,s.kn),-90)<25,fault:(s,b)=>heelUp(s,b)?'Your heels are lifting. Come up a little.':'',draw:['sh','hip','kn','an']},
wide:{lie:1,see:['hip','kn','an'],pick:'both',front:1,min:60,rest:'Face the phone, legs together.',go:'Slide your feet apart, knees straight. Hold your widest.',ang:(a,b)=>off(deg(a.hip,a.an),deg(b.hip,b.an)),ready:v=>v<55,fault:(a,b)=>Math.min(knee(a),knee(b))<140?STRAIGHT:'',draw:['an','kn','hip']},
long:{lie:1,see:['hip','kn','an'],pick:'both',min:60,rest:'Stand side-on, feet together, hands on blocks or a chair.',go:'Slide one heel forward and one leg back. Hold your lowest.',ang:(a,b)=>off(deg(a.hip,a.an),deg(b.hip,b.an)),ready:v=>v<55,fault:(a,b)=>Math.min(knee(a),knee(b))<130?STRAIGHT:'',draw:['an','kn','hip']},
knees:{see:['hip','kn'],pick:'both',front:1,min:30,rest:'Sit facing the phone, soles together, knees up.',go:'Let your knees drop. Do not push them. Hold.',ang:(a,b)=>[a,b].reduce((n,s)=>n+45-Math.atan2(s.hip.y-s.kn.y,Math.abs(s.kn.x-s.hip.x))*90/Math.PI,0),ready:v=>v<62,draw:['hip','kn']}};

// What is missing from the picture, in words, so the hint fixes the real problem
const PART=[['an','feet'],['heel','feet'],['toe','feet'],['wr','hands'],['sh','shoulders'],['kn','knees'],['hip','hips'],['el','elbows']];
function hint(Q,all,tall){if(!all.length)return'I cannot see you yet. Step into the picture.';const both=Q.pick==='both',S=both?all:[all.reduce((m,s)=>Q.see.filter(n=>s[n].v>.4).length>Q.see.filter(n=>m[n].v>.4).length?s:m)],miss=n=>Q.see.includes(n)&&S.some(s=>s[n].v<=(both?.3:.4)),out=PART.find(([n])=>miss(n)&&S.some(s=>s[n].out)),dim=PART.find(([n])=>miss(n));
 if(out)return'Your '+out[1]+' are out of the picture. '+(tall&&Q.lie?'Turn the phone on its side.':'Move back a little.');
 return'Your '+(dim?dim[1]:'legs')+' are hard to see. Try more light, or move so nothing covers them.'}
// The measuring itself, free of camera and screen so it can be tested with made-up points
function Reader(kind,names){
 const Q=KIND[kind],both=Q.pick==='both';let phase='find',since=null,hist=[],base=0,track=0,flat=0,near=0,spot=null,side=0,best=0,told='',wrong=null,late=[],gone=null,nag=-9e9;const out=[];
 const steady=(a,t,ms)=>{hist.push([t,a]);while(hist.length&&t-hist[0][0]>ms+150)hist.shift();const v=hist.map(h=>h[1]);return t-hist[0][0]>=ms&&v.length>4&&spread(v)<=7?med(v):null};
 const go=(p,say)=>{phase=p;hist=[];since=null;return say};
 return{out,get phase(){return phase},
 // P: 33 points {x,y,v} in pixels, or null. Returns what to show, what to speak and which limbs to draw.
 feed(P,t,tall){if(phase==='done')return{phase,text:'Done.',angle:null,limbs:[],say:''};
  const all=P?[0,1].map(k=>{const s={k};for(const n in IDX){const p=P[IDX[n]+k];s[n]=p.out&&!p.far&&Q.loose?.includes(n)?{...p,v:1}:p}s.v=Math.min(...Q.see.map(n=>s[n].v));return s}):[],S=all.filter(s=>s.v>(both?.3:.4)),seen=both?S.length===2:S.length>0;
  const r=(text,o={})=>{const say=o.say&&o.say!==told?told=o.say:'';return{phase,text,angle:null,limbs:[],...o,say}};
  if(!seen){gone??=t;if(t-gone<400&&phase!=='find')return r(phase==='go'?Q.go:Q.rest);hist=[];since=null;const h=hint(Q,all,tall),loud=t-gone>1800&&t-nag>7000;if(loud)nag=t;return{...r(h),say:loud?h:''}}gone=null;
  if(phase==='find'){since??=t;if(t-since<900)return r('Hold on, I can see you.');told='';return r(Q.rest,{say:go('rest',(names[side]?names[side]+'. ':'')+Q.rest)})}
  const raw=s=>both?Q.ang(...S):Q.ang(s);
  if(phase==='rest'){
   if(both){if(!Q.ready(raw())){hist=[];return r(Q.rest,{limbs:S})}if(steady(raw(),t,1200)===null)return r('Good. Stay still.',{limbs:S});best=0;return r(Q.go,{limbs:S,angle:null,say:go('go',Q.go)})}
   const fwd=s=>s.an.x*Math.sign(s.toe.x-s.heel.x),fit=S.filter(Q.ready).sort(Q.lead?(a,b)=>fwd(b)-fwd(a):Q.pick==='near'?(a,b)=>b.v-a.v:(a,b)=>off(raw(a),track)-off(raw(b),track)),c=fit[0];
   if(!c){hist=[];return r(Q.rest,{limbs:S.slice(0,1)})}
   near=c.k;spot=Q.plant&&c[Q.plant];track+=wrap(raw(c)-track);const a=steady(track,t,1500);if(a===null)return r('Good. Stay still.',{limbs:[c]});
   base=track=a;late=[];flat=foot(c);best=0;return r(Q.go,{limbs:[c],angle:0,say:go('go',Q.go)})}
  // Left and right can swap in the tracker while one leg hides the other, so follow the movement, not the label
  const gap=s=>Math.hypot(s[Q.plant].x-spot.x,s[Q.plant].y-spot.y);let c=S[0],a;if(both)a=raw();else{c=Q.pick==='most'?S.reduce((m,s)=>off(raw(s),base)>off(raw(m),base)?s:m):Q.pick==='track'?S.reduce((m,s)=>gap(s)<gap(m)?s:m):S.find(s=>s.k===near)||S[0];
   const step=wrap(raw(c)-track);if(Q.pick==='track'&&gap(c)>size(c)*.5)return r(Q.go);track=Q.pick==='most'?base+wrap(raw(c)-base):track+step;a=Math.abs(track-base);
   // One leg can take the other's label for a few frames, so use the middle of the last 0.6 seconds
   if(Q.pick==='most'){late=late.filter(x=>t-x.t<600);late.push({t,a});a=late.map(x=>x.a).sort((x,y)=>x-y)[late.length>>1]}}
  const limbs=both?S:[c];
  if(best&&a<Math.max(Q.min*.7,best*(both?.62:.5))){out.push(Math.round(best));side++;if(side>=names.length){phase='done';return r('Done.',{say:'Done.'})}told='';return r(Q.rest,{say:go('rest','Now the other side. '+names[side]+'. '+Q.rest)})}
  const bad=a>Q.min?Q.pick==='most'&&c.an.out?'Your raised foot is out of the picture. '+(tall?'Turn the phone on its side.':'Move back a little.'):Q.fault?both?Q.fault(...S):Q.fault(c,flat):'':'';if(bad){wrong??=t;if(t-wrong<500)return r(best?'Go further, or come back out.':Q.go,{limbs,angle:a,best});hist=[];return r(bad,{limbs,angle:a,say:bad})}wrong=null;
  const h=steady(a,t,1500);if(h!==null&&h>Q.min&&h>best+1){const first=!best;best=h;return r('Got it. Go further, or come back out.',{limbs,angle:a,best,say:first?Math.round(h)+' degrees. Go further, or come back out.':Math.round(h)+' degrees.'})}
  return r(best?'Go further, or come back out.':Q.go,{limbs,angle:a,best})}}}

let net=null;const load=()=>net??=(async()=>{const m=await import(LIB+'/vision_bundle.mjs'),f=await m.FilesetResolver.forVisionTasks(LIB+'/wasm'),make=delegate=>m.PoseLandmarker.createFromOptions(f,{baseOptions:{modelAssetPath:MODEL,delegate},runningMode:'VIDEO',numPoses:1});try{return await make('GPU')}catch{return make('CPU')}})().catch(e=>{net=null;throw e});
let end=null;
// Which way the phone is really held, compared with the way the screen is drawn. They differ when rotation is locked.
// 0, 90, 180 or 270: how far the picture must turn to stand upright
let turn=0,heard=false;
// iPhones report gravity with the opposite sign
const ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const held=e=>{const g=e.accelerationIncludingGravity;if(!g||g.x===null)return;if(!heard){heard=true;dispatchEvent(new Event('resize'))}if(Math.hypot(g.x,g.y)<5)return;const k=ios()?-1:1,a=Math.atan2(k*g.x,k*g.y)*180/Math.PI,now=(screen.orientation?.angle??self.orientation??0);const d=wrap(a-now);if(Math.abs(wrap(d-Math.round(d/90)*90))<30)turn=(Math.round(d/90)*90+360)%360};
// Points found in the upright picture, put back onto the picture as shown
const unturn=(p,a,w,h)=>a===90?{x:w-p.y,y:p.x}:a===270?{x:p.y,y:h-p.x}:a===180?{x:w-p.x,y:h-p.y}:p;
const MAT={90:(w,h)=>[0,-1,1,0,0,w],270:(w,h)=>[0,1,-1,0,h,0],180:(w,h)=>[-1,0,0,-1,w,h]};
// Tracker output to pixels. out = outside the picture, far = too far outside to trust
const points=(L,W,H)=>L&&L.map(p=>{const past=m=>p.x<-m||p.x>1+m||p.y<-m||p.y>1+m,out=past(.02);return{x:p.x*W,y:p.y*H,out,far:past(.2),v:out?0:p.visibility??1}});
// Opens the camera screen. Resolves with one number per side, or null if it was closed or could not start.
function measure({kind,names,title,tell}){
 const d=$('cam'),v=$('cvid'),cv=$('cov'),g=cv.getContext('2d');let stream=null,raf=0,on=true,pic=null,was='',facing='user',last=0;
 const text=(a,b='')=>{$('ctext').textContent=a;$('cnum').textContent=b};
 const open=async()=>{stream?.getTracks().forEach(t=>t.stop());stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:facing,width:{ideal:1280},height:{ideal:960}}});if(!on)return stream.getTracks().forEach(t=>t.stop());const tr=stream.getVideoTracks()[0],z=tr.getCapabilities?.().zoom;if(z&&z.min<1)tr.applyConstraints({advanced:[{zoom:z.min}]}).catch(()=>{});v.srcObject=stream;$('cview').classList.toggle('mir',facing==='user');await v.play()};
 return new Promise(done=>{
  turn=0;heard=false;addEventListener('devicemotion',held);
  // Some phones only share their position after a tap. Without it the button steps through the directions
  const tb=$('cturn'),show=()=>{tb.hidden=heard||innerWidth>innerHeight||!navigator.maxTouchPoints};tb.onclick=async()=>{let ok=false;try{ok=await self.DeviceMotionEvent?.requestPermission?.()==='granted'}catch{}if(!ok)turn=turn===0?90:turn===90?270:0;tb.textContent=ok?'Following your phone':turn?'Phone is on its side':'Phone is on its side? Tap here'};tb.textContent='Phone is on its side? Tap here';show();addEventListener('resize',show);
  end=val=>{if(!on)return;on=false;removeEventListener('devicemotion',held);removeEventListener('resize',show);$('cnum').style.transform=$('cnum').style.margin='';cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop());v.srcObject=null;if(d.open)d.close();if(!val)tell('');done(val)};
  $('cname').textContent=title;$('cflip').onclick=()=>{facing=facing==='user'?'environment':'user';open().catch(()=>text('That camera is not available.'))};text('Starting the camera');d.showModal();
  (async()=>{
   if(!navigator.mediaDevices?.getUserMedia)throw{name:'None'};
   await open();if(!on)return;text('Getting the body tracker ready. The first time takes a moment.');const lm=await load();if(!on)return;
   let R=Reader(kind,names),phase='find',top=0;tell((KIND[kind].lie?'Stand the phone on its side, two to three metres away, at about the height of your hips. ':'Stand the phone upright, two to three metres away, at hip height. ')+(KIND[kind].front?'Face it. ':'Turn your side to it. ')+(KIND[kind].frame||''));
   const loop=now=>{if(!on)return;raf=requestAnimationFrame(loop);if(now-last<60||v.readyState<2)return;last=now;const w=v.videoWidth,h=v.videoHeight,a=facing==='user'?(360-turn)%360:turn,W=a%180?h:w,H=a%180?w:h;let src=v;
    if(a){pic??=document.createElement('canvas');if(pic.width!==W||pic.height!==H){pic.width=W;pic.height=H}const q=pic.getContext('2d');q.setTransform(...MAT[a](w,h));q.drawImage(v,0,0,w,h);src=pic}
    // Turning the phone moves every line, so start again
    const way=W+'x'+H+a;if(was&&way!==was&&R.phase!=='find')R=Reader(kind,names);was=way;$('cnum').style.margin=turn%180?'34px 0':'';$('cnum').style.transform=turn?'rotate('+(turn===90?90:turn===270?-90:180)+'deg)':'';
    const L=lm.detectForVideo(src,now).landmarks[0],P=points(L,W,H),r=R.feed(P,now,H>W);
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}g.clearRect(0,0,w,h);if(r.limbs.length){g.lineWidth=h/90;g.lineCap=g.lineJoin='round';g.strokeStyle=r.best?'#2fd0ae':'#ffb44a';for(const q of r.limbs){const pts=KIND[kind].draw.map(n=>unturn(q[n],a,w,h));g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();g.fillStyle='#fff';for(const p of pts){g.beginPath();g.arc(p.x,p.y,h/70,0,7);g.fill()}}}
    text(r.text,r.angle===null?'':Math.round(r.best||r.angle)+'°');// A beep for each thing worth looking up for: finished, go, other side, a new best, or something to correct
    if(r.say){const k=r.phase==='done'?'done':r.phase!==phase?r.phase==='go'?'start':phase==='go'?'switch':'half':(r.best||0)>top?'half':'fix';tell(r.say,k);phase=r.phase;top=r.phase==='go'?r.best||0:0}if(r.phase==='done')end(R.out)};
   raf=requestAnimationFrame(loop)})().catch(e=>{stream?.getTracks().forEach(t=>t.stop());if(on)text(e?.name==='NotAllowedError'?'The camera is blocked. Allow it in your browser settings, or close this and type your number.':e?.name==='None'||e?.name==='NotFoundError'?'No camera found here. Close this and type your number.':'The body tracker could not load. It needs a connection the first time. Close this and type your number.')})})}
addEventListener('DOMContentLoaded',()=>{$('cam')?.addEventListener('close',()=>{if(!$('cam').open)end?.(null)})});
return{measure,Reader,load,KIND,hint,points,unturn,MAT}})();

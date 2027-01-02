// Paste into the page (or run headless): measures the form of every pose on both models, start, middle and end.
// Returns one line per pose that breaks a rule. Angles in degrees, distances in centimetres.
(only=>{const B=Body3D,V=(a,b)=>a.map((x,i)=>b[i]-x),len=a=>Math.hypot(...a),ang=(a,b)=>Math.acos(Math.max(-1,Math.min(1,a.reduce((s,x,i)=>s+x*b[i],0)/len(a)/len(b))))*180/Math.PI,out=[];
const HINGE=['ham','pike','sfold','pan','lunge','split','squat','hsquat','horse','cossack','tri','couch','gbridge','fsplit'],LIMIT={over:3,wrist:88,neck:36,track:35,back:14,sink:2.5,foot:3};
// Forward bend of the spine and neck, compared with standing tall
const turn=(a,b)=>Math.atan2(a[1]*b[0]-a[0]*b[1],a[0]*b[0]+a[1]*b[1])*180/Math.PI;let S0,N0;
for(const who of['man','woman']){B.person(who);B.set('squat');B.draw(0,0,0,0);{const j=B.joints();S0=turn(V(j.pelvis,j.spine2),V(j.spine2,j.neck));N0=turn(V(j.spine2,j.neck),V(j.neck,j.head))}for(const id of only||Object.keys(B.X)){const bad={},put=(k,v)=>{if(v>LIMIT[k])bad[k]=Math.max(bad[k]||0,Math.round(v))};B.set(id);
 B.check(id).forEach(x=>put('over',x*100));
 for(const m of[0,.5,1]){B.draw(m,0,0,0);const j=B.joints();
  for(const s of['R','L']){put('wrist'+'',ang(V(j['farm'+s],j['hand'+s]),V(j['hand'+s],j['finb'+s])));
   const h=j['thigh'+s],k=j['shin'+s],a=j['foot'+s],t=j['toes'+s],bend=ang(V(h,k),V(k,a)),foot=V(a,t),down=a[1]<.16&&t[1]<.1&&foot[1]>-.09&&k[1]>.3&&h[1]>.3;
   if(down&&bend>35){const off=V(a,k);off[1]=0;const f=[...foot];f[1]=0;if(len(off)>.07)put('track',Math.min(ang(off,f),180-ang(off,f)))}}
  put('neck',Math.abs(turn(V(j.spine2,j.neck),V(j.neck,j.head))-N0));
  if(HINGE.includes(id.split('_')[0]))put('back',turn(V(j.pelvis,j.spine2),V(j.spine2,j.neck))-S0)}
 const deep=Object.entries(B.sink(id)).filter(([,d])=>d>LIMIT.sink);if(deep.length)bad.sink=deep.map(x=>x.join(' ')).join(',');
 if(Object.keys(bad).length)out.push(who+' '+id+' '+JSON.stringify(bad))}}return out.join('\n')})

// 3D figure: poses for every exercise, a simple skeleton solver, muscle highlighting and the stage.
// Axes: +x the way the person faces, +y up, +z the person's right. Metres.
// Each exercise is posed with the RIGHT side working; the left is made by mirroring.
self.Body3D=(()=>{
if(!self.THREE||!self.BODY_MESH)return null;
const M=BODY_MESH,V3=THREE.Vector3,v=a=>new V3(a[0],a[1],a[2]),J=M.J,UP=new V3(0,1,0);
// Both sides at once: z is mirrored for the left
const both=o=>{const r={};for(const k in o){r['R'+k]=o[k];r['L'+k]=[o[k][0],o[k][1],-o[k][2]]}return r};
const stand={pel:[0,.952,0],pr:[0,0,0],sp:[0,0,0],hd:0,...both({F:[0,.08,.1],K:[1,0,.1],f:[1,0,.12],E:[-1,0,.1]})};
const box=(x,y,z,a,b,c)=>({t:'box',p:[x,y,z],s:[a,b,c]}),bar=(x,y,z,l,ax)=>({t:'bar',p:[x,y,z],l,ax}),FWD=[1,0,0],U=[0,1,0];
const wallHands=(x,y)=>both({H:[x,y,.17],d:U,p:FWD});
// a = start, b = full stretch. cam = [angle round from the right side towards the front, height angle]; top = frame the upper body only
const X={
calf:{cam:[-42,8],props:[box(.66,1,0,.1,2,1.5)],c:{LF:[.16,.08,-.1],RF:[-.5,.08,.1],...wallHands(.56,1.24)},a:{pel:[-.12,.87,0],pr:[14,0,0]},b:{pel:[.0,.795,0],pr:[24,0,0]}},
ham:{cam:[-34,10],props:[box(.78,.21,.1,.34,.42,.4)],c:{RF:[.72,.495,.1],Rf:[.25,1,0],RK:[0,1,0],...both({E:[-.5,-.2,1]})},a:{pel:[0,.95,0],pr:[4,0,0],...both({H:[.26,.95,.12]})},b:{pel:[-.05,.945,0],pr:[40,0,0],sp:[12,0,0],hd:-10,...both({H:[.52,.8,.12]})}},
pike:{cam:[-38,8],props:[],c:{...both({F:[0,.08,.09],E:[-.3,0,1],d:[0,-1,0]})},a:{pel:[-.08,.935,0],pr:[52,0,0],sp:[28,0,0],hd:10,...both({H:[.27,.56,.13]})},b:{pel:[-.1,.925,0],pr:[80,0,0],sp:[48,0,0],hd:20,...both({H:[.16,.27,.15]})}},
lift:{cam:[30,14],props:[],c:{pel:[0,.13,0],pr:[14,0,0],sp:[10,0,0],...both({K:[0,1,0],f:[.45,1,0],H:[.25,.06,.26],d:FWD,p:[0,-1,0],E:[-1,.2,.5]})},a:{...both({F:[.845,.07,.07]})},b:{...both({F:[.81,.3,.07]}),pr:[11,0,0]}},
pec:{top:1,cam:[118,7],props:[box(.11,1.05,.56,.1,2.1,.14)],c:{RF:[-.26,.08,.1],LF:[.27,.08,-.1],RH:[0,1.66,.48],RE:[-.1,-1,.5],Rd:U,Rp:FWD},a:{pel:[.0,.905,0]},b:{pel:[.13,.9,0],pr:[3,8,0],sp:[0,26,0]}},
dowel:{top:1,cam:[48,8],props:[{t:'stick'}],c:{RE:[0,-1,.6],LE:[-.4,-1,-.5]},a:{RH:[.15,1.6,.46],LH:[.16,1.17,.2]},b:{RH:[-.1,1.64,.47],LH:[.27,1.2,.2]}},
lat:{cam:[10,18],props:[box(.78,.2,0,.5,.4,.8)],c:{...both({F:[-.42,.06,.11],K:[1,-1,0],f:[-1,-.05,0],E:[1,-.5,.15],p:[-1,0,0]})},a:{pel:[-.06,.53,0],pr:[62,0,0],sp:[4,0,0],hd:-5,...both({H:[.68,.71,.14],d:[.2,1,0]})},b:{pel:[-.16,.475,0],pr:[88,0,0],sp:[4,0,0],hd:12,...both({H:[.47,.68,.14],d:[-.5,1,0]})}},
trap:{cam:[34,34],props:[box(-.42,.41,0,1.15,.1,.34),box(-.85,.18,0,.08,.36,.3),box(.02,.18,0,.08,.36,.3),{t:'db',h:'R'}],c:{pel:[-.35,.57,0],pr:[90,0,0],hd:-8,...both({F:[-1.215,.52,.1],K:[0,-1,0],f:[-1,-.25,0]}),LH:[.1,.09,-.22]},a:{RH:[.12,.06,.2]},b:{RH:[.5,.69,.48],RE:[-.6,1,.6]}},
hang:{cam:[52,4],props:[bar(0,2.14,0,1.2,'z'),box(.14,.13,0,.5,.26,.6)],c:{...both({H:[-.01,2.09,.23],d:U,p:FWD,F:[.16,.34,.1],E:[0,0,1]})},a:{pel:[-.02,1.15,0]},b:{pel:[0,1.065,0]}},
ankle:{cam:[-30,8],props:[box(.68,1,0,.1,2,1.5)],c:{RF:[.4,.08,.1],LF:[-.34,.08,-.1],...wallHands(.58,1.22)},a:{pel:[.05,.82,0],pr:[6,0,0]},b:{pel:[.2,.735,0],pr:[6,0,0]}},
couch:{cam:[32,10],props:[box(-.55,.9,0,.1,1.8,1.4)],c:{RF:[-.42,.47,.1],RK:[.1,-1,0],Rf:[-.1,1,0],LF:[.47,.08,-.12],LK:[.3,1,0]},a:{pel:[-.05,.42,0],pr:[42,0,0],sp:[6,0,0],hd:-18,...both({H:[.38,.5,.14],p:[0,-1,0]})},b:{pel:[-.06,.445,0],pr:[-4,0,0],...both({H:[.27,.54,.14],p:[0,-1,0]})}},
split:{cam:[128,9],props:[box(.47,.075,.1,.46,.15,.42)],c:{RF:[.4,.23,.1],LF:[-.58,.15,-.1],Lf:[.6,-.8,0],LK:[.3,-1,0]},a:{pel:[-.04,.815,0],pr:[3,0,0]},b:{pel:[.15,.545,0],pr:[3,0,0]}},
fsplit:{cam:[18,9],props:[box(.1,.18,.31,.2,.36,.12),box(.1,.18,-.31,.2,.36,.12)],c:{Rf:[.35,1,0],RK:[0,1,0],LK:[0,-1,0],Lf:[-1,-.05,0],...both({H:[.08,.44,.3],p:[0,-1,0],d:FWD,E:[-1,0,.4]})},a:{pel:[0,.5,0],pr:[14,0,0],RF:[.7,.07,.1],LF:[-.68,.07,-.1]},b:{pel:[.02,.34,0],pr:[8,0,0],RF:[.825,.07,.1],LF:[-.78,.07,-.1]}},
cross:{top:1,cam:[38,10],props:[],c:{LE:[.3,-1,-.3],RE:[.1,-.5,1],Ld:[-.1,.5,1]},a:{RH:[.5,1.34,.2],LH:[.3,1.26,.1]},b:{RH:[.25,1.38,-.28],LH:[.27,1.3,-.1],sp:[0,-4,0]}},
er:{top:1,cam:[-38,14],props:[box(.18,.4,.05,1.2,.1,.36),box(-.3,.18,.05,.08,.36,.3),box(.66,.18,.05,.08,.36,.3),{t:'db',h:'R'}],c:{pel:[0,.555,0],pr:[2,0,0],RF:[.49,.53,.13],RK:[0,1,.15],LF:[.3,.08,-.3],LK:[1,.3,-.5],LH:[-.1,.53,-.3],Lp:[0,-1,0]},a:{RH:[.33,.9,-.1],RE:[.7,-.3,.8]},b:{RH:[.27,1.19,.17],RE:[.4,-1,.1]}},
fly:{cam:[64,20],props:[box(-.22,.55,0,.1,1.1,1.1)],c:{pel:[0,.13,0],...both({F:[.28,.07,.05],f:[1,0,0],p:[0,-1,0],E:[-.6,0,1]})},a:{...both({K:[.15,1.1,1],H:[.2,.4,.3]})},b:{...both({K:[.15,.12,1],H:[.17,.2,.43]}),pr:[6,0,0]}},
pan:{cam:[52,20],props:[box(0,.05,0,.34,.1,.42)],c:{...both({F:[.53,.07,.73],K:[0,1,0],f:[.2,1,.25],p:[0,-1,0]})},a:{pel:[0,.225,0],...both({H:[.35,.3,.2]})},b:{pel:[.02,.225,0],pr:[52,0,0],sp:[22,0,0],hd:-22,...both({H:[.72,.05,.16],d:FWD})}},
tri:{cam:[66,10],props:[box(.62,.25,0,.4,.5,.5)],c:{...both({K:[1,0,.4],f:[.85,0,.5],H:[.5,.56,.13],d:FWD,p:[0,-1,0],E:[-.4,0,1]})},a:{pel:[-.05,.77,0],pr:[56,0,0],hd:-30,...both({F:[.13,.08,.5]})},b:{pel:[-.07,.6,0],pr:[42,0,0],sp:[-10,0,0],hd:-20,...both({F:[.13,.08,.71]})}},
horse:{cam:[72,8],props:[{t:'kb'}],c:{...both({F:[.06,.08,.48],K:[.7,0,1],f:[.7,0,.7],E:[-.3,0,1]})},a:{pel:[0,.84,0],...both({H:[.1,.8,.05]})},b:{pel:[-.06,.56,0],pr:[14,0,0],...both({H:[.17,.53,.05]})}},
march:{cam:[32,7],props:[],c:{...both({E:[-1,-.4,0]})},a:{LF:[.24,.5,-.1],Lf:[1,-.5,0],RH:[.3,1.2,.2],LH:[-.1,1.05,-.25]},b:{RF:[.24,.5,.1],Rf:[1,-.5,0],LH:[.3,1.2,-.2],RH:[-.1,1.05,.25]}},
swing:{cam:[-24,8],props:[box(0,.9,-.63,.1,1.8,.1)],c:{LH:[.06,1.12,-.53],LE:[-.4,-1,0]},a:{RF:[-.4,.21,.1],Rf:[.6,-.8,0]},b:{RF:[.67,.45,.1],Rf:[.6,1,0],pr:[-4,0,0]}},
arms:{cam:[72,5],props:[],c:{},a:{...both({H:[.06,1.32,.7]})},b:{...both({H:[0,1.93,.33],E:[-.2,0,1]})}},
squat:{cam:[30,8],props:[],c:{...both({F:[.02,.08,.14],K:[1,0,.25],f:[1,0,.3]})},a:{...both({H:[.3,1.0,.16]})},b:{pel:[-.24,.52,0],pr:[34,0,0],hd:-18,...both({H:[.52,.98,.16]})}},
};
// Muscle patches: path over the surface, radius, outward direction, bone for the label
const MU={
calf:['Calf',[[-.06,.45,.095],[-.06,.34,.095],[-.045,.17,.095]],.062,[-1,0,0],'shin'],ham:['Hamstrings',[[-.08,.84,.085],[-.075,.7,.09],[-.05,.5,.095]],.072,[-1,0,0],'thigh'],
quad:['Front thigh',[[.07,.86,.105],[.08,.72,.1],[.055,.55,.095]],.075,[1,0,0],'thigh'],hipf:['Hip flexor',[[.09,1.03,.07],[.09,.93,.085],[.085,.8,.095]],.055,[1,0,0],'pelvis'],
add:['Inner thigh',[[.01,.87,.02],[0,.72,.03],[0,.56,.055]],.062,[0,0,-1],'thigh'],glute:['Glutes',[[-.12,.98,.05],[-.12,.91,.08],[-.07,.86,.13]],.08,[-1,0,0],'pelvis'],
lat:['Lats',[[-.08,1.08,.05],[-.075,1.22,.12],[-.03,1.33,.165]],.075,[-.8,0,.5],'spine2'],pec:['Chest',[[.11,1.33,.03],[.1,1.34,.09],[.05,1.37,.17]],.065,[1,0,0],'spine2'],
subs:['Under-shoulder muscles',[[.0,1.27,.15],[0,1.32,.17],[.01,1.3,.24]],.05,[0,-.6,.5],'spine2'],rdelt:['Back of shoulder',[[-.09,1.38,.09],[-.07,1.4,.17],[-.05,1.36,.23]],.055,[-1,0,0],'uarm'],
cuff:['Rotator cuff',[[-.1,1.32,.08],[-.09,1.37,.13],[-.06,1.4,.19]],.05,[-1,0,0],'spine2'],ltrap:['Lower traps',[[-.1,1.17,.015],[-.11,1.27,.04],[-.1,1.37,.09]],.05,[-1,0,0],'spine2'],
back:['Lower back',[[-.09,1.02,.03],[-.09,1.15,.03],[-.1,1.28,.03]],.045,[-1,0,0],'spine1'],fore:['Grip',[[0,1.18,.41],[0,1.1,.49],[0,1.05,.54]],.055,[0,0,0],'farm']};
// Which muscles lengthen (s) and which pull (w). n = working side, f = other side, b = both
const WORK={calf:{s:['calf:n']},ham:{s:['ham:n']},pike:{s:['ham:b','calf:b']},lift:{s:['ham:b'],w:['hipf:b','quad:b']},pec:{s:['pec:n']},dowel:{s:['subs:n']},lat:{s:['lat:b']},trap:{w:['ltrap:n']},hang:{s:['lat:b'],w:['fore:b']},ankle:{s:['calf:n']},couch:{s:['hipf:n','quad:n']},split:{s:['hipf:f'],w:['quad:n','glute:n']},fsplit:{s:['ham:n','hipf:f']},cross:{s:['rdelt:n']},er:{w:['cuff:n']},fly:{s:['add:b']},pan:{s:['add:b','ham:b']},tri:{s:['add:b']},horse:{s:['add:b'],w:['quad:b','glute:b']},march:{},swing:{s:['ham:n']},arms:{s:['lat:b']},squat:{w:['quad:b','glute:b']}};

// Arrows for each phase: [joint, offset, direction, both sides?]. Contract-relax: 1 push, 2 deeper. Others: in, hold, out.
const AR={
calf:{1:[['footR',[-.02,.42,.1],[0,-1,0]]],2:[['pelvis',[.14,.2,.1],[1,-.15,0]]]},ham:{1:[['footR',[-.1,.42,0],[0,-1,0]]],2:[['spine2',[-.22,.3,0],[1,-.5,0]]]},
pike:{1:[['spine1',[0,.1,0],[0,1,0]]],2:[['handR',[.1,.08,0],[0,-1,0]]]},lift:{0:[['footR',[.05,.08,0],[0,1,0]]]},
pec:{1:[['farmR',[-.32,.12,.04],[1,0,0]]],2:[['spine2',[.16,.06,.12],[.25,0,-1]]]},dowel:{1:[['handR',[.06,.05,.05],[1,0,0]]],2:[['handR',[-.06,.05,.05],[-1,0,0]]]},
lat:{1:[['farmR',[0,.34,.07],[0,-1,0]]],2:[['spine2',[0,.42,0],[0,-1,0]]]},trap:{0:[['handR',[.05,.06,.08],[0,1,0]]]},hang:{0:[['spine2',[.1,.05,.36],[0,-1,0]]]},
ankle:{0:[['shinR',[.07,.03,.06],[1,-.1,0]]]},couch:{1:[['footR',[.3,-.02,.08],[-1,0,0]]],2:[['spine2',[-.27,.0,.0],[0,1,0]]]},
split:{0:[['shinR',[.08,.05,0],[1,-.3,0]]],2:[['pelvis',[.1,.1,-.45],[0,1,0]]]},fsplit:{0:[['footR',[.04,.3,0],[1,0,0]]],1:[['footR',[.1,.28,0],[-1,0,0]],['footL',[-.1,.25,0],[1,0,0]]]},
cross:{0:[['farmR',[.06,.14,-.05],[0,0,-1]]]},er:{0:[['handR',[-.04,.06,.1],[0,1,0]]]},fly:{1:[['shinR',[0,.06,.08],[0,1,0],1]],2:[['shinR',[0,.38,.05],[0,-1,0],1]]},
pan:{0:[['spine2',[.3,.38,-.1],[1,-.45,0]]]},tri:{0:[['spine1',[0,.3,.5],[-.35,-1,0]]],1:[['footR',[.1,.16,.12],[0,0,-1],1]]},horse:{0:[['pelvis',[.25,.3,0],[0,-1,0]]],2:[['pelvis',[.25,.08,0],[0,1,0]]]}};
const mirror=p=>{const o={};for(const k in p){let a=p[k],n=/^R./.test(k)?'L'+k.slice(1):/^L./.test(k)?'R'+k.slice(1):k;if(k==='pel')a=[a[0],a[1],-a[2]];else if(k==='pr'||k==='sp')a=[a[0],-a[1],-a[2]];else if(Array.isArray(a))a=[a[0],a[1],-a[2]];o[n]=a}return o};
const D=Math.PI/180,eu=a=>new THREE.Quaternion().setFromEuler(new THREE.Euler(a[2]*D,a[1]*D,-a[0]*D,'YZX'));
// Frame whose -y runs along the bone and whose z is the joint's hinge
const frame=(dir,lat)=>{const y=dir.clone().negate().normalize(),z=lat.clone().addScaledVector(y,-lat.dot(y)).normalize(),x=new V3().crossVectors(y,z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))};
const LEN={thigh:J.hip[1]-J.kn[1],shin:J.kn[1]-J.an[1],uarm:.29,farm:.25};
function torso(p){
 const q0=eu(p.pr),h=eu(p.sp.map(a=>a/2)),q1=q0.clone().multiply(h),q2=q1.clone().multiply(h),at=(o,q,a,b)=>v(b).sub(v(a)).applyQuaternion(q).add(o);
 const o0=v(p.pel),o1=at(o0,q0,J.pelvis,J.spine1),o2=at(o1,q1,J.spine1,J.spine2),hq=eu([p.hd/2,0,0]),q3=q2.clone().multiply(hq),o3=at(o2,q2,J.spine2,J.neck),q4=q3.clone().multiply(hq),o4=at(o3,q3,J.neck,J.head);
 const sh=s=>at(o2,q2,J.spine2,[J.sh[0],J.sh[1],s*J.sh[2]]),hip=s=>at(o0,q0,J.pelvis,[J.hip[0],J.hip[1],s*J.hip[2]]);
 return{q0,q1,q2,q3,q4,o0,o1,o2,o3,o4,sh,hip}}
const hang=(t,s)=>t.sh(s).add(new V3(.05,-.53,s*.06));
function ik(a,b,pole,l1,l2){const d=b.clone().sub(a),L=d.length(),c=Math.min(L,(l1+l2)*.9995),n=d.normalize(),x=(l1*l1-l2*l2+c*c)/(2*c),h=Math.sqrt(Math.max(0,l1*l1-x*x)),pp=pole.clone().addScaledVector(n,-pole.dot(n)).normalize();
 const mid=a.clone().addScaledVector(n,x).addScaledVector(pp,h);return{mid,end:a.clone().addScaledVector(n,c),n,pp,over:L-c}}
// Pose -> position and rotation for every bone
function solve(p){
 const t=torso(p),o={pelvis:[t.o0,t.q0],spine1:[t.o1,t.q1],spine2:[t.o2,t.q2],neck:[t.o3,t.q3],head:[t.o4,t.q4]};let over=0;
 for(const[S,s]of[['R',1],['L',-1]]){
  const k=ik(t.hip(s),v(p[S+'F']),v(p[S+'K']),LEN.thigh,LEN.shin),lat=new V3().crossVectors(k.n,k.pp),h=t.hip(s);over=Math.max(over,k.over);
  o['thigh'+S]=[h,frame(k.mid.clone().sub(h),lat)];o['shin'+S]=[k.mid,frame(k.end.clone().sub(k.mid),lat)];
  const fx=v(p[S+'f']).normalize(),fz=(p[S+'F'][1]<.1&&Math.abs(fx.y)<.5&&fx.x>0?new V3(-fx.z,0,fx.x):lat.clone()).addScaledVector(fx,-lat.dot(fx)*(p[S+'F'][1]<.1&&Math.abs(fx.y)<.5&&fx.x>0?0:1)).normalize(),fy=new V3().crossVectors(fz,fx);
  o['foot'+S]=[k.end,new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(fx,fy,fz))];
  const H=p[S+'H']?v(p[S+'H']):hang(t,s),sh=t.sh(s),up=H.clone().sub(sh).normalize().applyQuaternion(t.q2.clone().invert()).y;
  sh.add(new V3(0,Math.max(0,up)*.055,-s*Math.max(0,up)*.025).applyQuaternion(t.q2));
  const a=ik(sh,H,v(p[S+'E']),LEN.uarm,LEN.farm),al=new V3().crossVectors(a.pp,a.n).negate().negate();over=Math.max(over,a.over);
  o['uarm'+S]=[sh,frame(a.mid.clone().sub(sh),al)];const fd=a.end.clone().sub(a.mid);o['farm'+S]=[a.mid,frame(fd,al)];
  o['hand'+S]=[a.end,frame(p[S+'d']?v(p[S+'d']):fd,p[S+'p']?v(p[S+'p']).multiplyScalar(-s):al)]}
 return{o,over}}
// Blend two poses. Hands and feet that travel far move on an arc round the joint.
function blend(A,B,m){const o={};for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const a=A[k]??B[k],b=B[k]??A[k];o[k]=Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*m):a+(b-a)*m}
 const tA=torso(A),tB=torso(B),t=torso(o);
 for(const[S,s]of[['R',1],['L',-1]])for(const[K,j]of[['H','sh'],['F','hip']]){const k=S+K;if(K==='H'&&!A[k]&&!B[k])continue;const a=A[k]?v(A[k]):hang(tA,s),b=B[k]?v(B[k]):hang(tB,s);if(a.distanceTo(b)<.22)continue;
  const ra=a.sub(tA[j](s)),rb=b.sub(tB[j](s)),la=ra.length(),lb=rb.length(),q=new THREE.Quaternion().setFromUnitVectors(ra.clone().normalize(),rb.normalize()),r=ra.normalize().applyQuaternion(new THREE.Quaternion().slerp(q,m)).multiplyScalar(la+(lb-la)*m).add(t[j](s));o[k]=[r.x,r.y,r.z]}
 return o}
const pose=(id,left)=>{const x=X[id],a={...stand,...x.c,...x.a},b={...stand,...x.c,...x.b};return left?[mirror(a),mirror(b)]:[a,b]};

// Mesh
const un=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const raw=un(M.pos,Int16Array),n=raw.length/3,pos=new Float32Array(raw.length).map((_,i)=>raw[i]/16000);
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setIndex(new THREE.BufferAttribute(un(M.tri,Uint16Array),1));geo.computeVertexNormals();
geo.setAttribute('skinIndex',new THREE.BufferAttribute(un(M.ix,Uint8Array),4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(un(M.wt,Uint8Array),4,true));
const nor=geo.attributes.normal.array,hot=new THREE.BufferAttribute(new Float32Array(n*4),4);geo.setAttribute('hot',hot);
// Skin, hair, clothes and face are painted per pixel from the unposed position, so edges stay clean
const G=c=>'vec3('+new THREE.Color(c).toArray().map(x=>x.toFixed(4)).join()+')';
const PAINT=`
float cut(float d){float w=fwidth(d)+1e-5;return smoothstep(-w,w,d);}
float oval(vec2 p,vec2 r){return (1.-length(p/r))*min(r.x,r.y);}
vec3 look(vec3 p){float z=abs(p.z);vec3 c=${G('#c98f6f')};
 if(p.y>1.57&&z<.12){
  if(p.x>.03){vec2 e=vec2(z-.033,p.y-1.668);
   c=mix(c,${G('#b5685a')},cut(oval(vec2(p.z,p.y-1.6),vec2(.0225,.0085)))*.75);
   c=mix(c,${G('#6b332c')},cut(.0011-abs(p.y-1.6005-p.z*p.z*3.))*cut(.021-z));
   c=mix(c,${G('#2b1d18')},cut(.0026-abs(p.y-1.6885+e.x*e.x*9.))*cut(.0165-abs(e.x-.001))*.9);
   float eye=oval(e,vec2(.0138,.0066));
   c=mix(c,${G('#4a2c22')},cut(eye+.0016));c=mix(c,${G('#eef0f2')},cut(eye));
   c=mix(c,${G('#4b2f20')},cut(eye)*cut(.0056-length(e-vec2(-.0005,.0005))));c=mix(c,${G('#0d0807')},cut(eye)*cut(.0026-length(e-vec2(-.0005,.0005))));}
  float line=p.y-1.655-(p.x>0.?p.x*.95:p.x*.55),ear=oval(vec2(p.x+.006,p.y-1.65),vec2(.026,.036));
  c=mix(c,${G('#2b1d18')},cut(line)*(1.-cut(ear)*cut(z-.0765)));return c;}
 if(p.y>.66&&p.y<1.2&&z<.26)c=mix(c,${G('#1d2a5c')},cut(p.y-.67));
 if(z<.22&&p.y>1.){float s=min(min(p.y-1.03,1.462-p.y),.186-max(0.,p.y-1.3)*.28-z);
  s=min(s,-oval(vec2(z,p.y-1.475),vec2(.082,p.x>-.012?.1:.055)));c=mix(c,${G('#e9ecf5')},cut(s));}
 return c;}`;
const uni={uC:{value:0},uS:{value:0},uW:{value:0},uT:{value:0}};
const mat=new THREE.MeshStandardMaterial({roughness:.62,metalness:0});
mat.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 hot;varying vec4 vHot;varying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHot=hot;vRest=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vHot;varying vec3 vRest;uniform float uS,uW,uT,uC;'+PAINT)
 .replace('#include <color_fragment>',`#include <color_fragment>
 diffuseColor.rgb=look(vRest);
 float a=abs(vHot.z-.5)*2.;
 float out1=smoothstep(.55,1.,sin((a*2.2-uT*.9)*6.283)*.5+.5),in1=smoothstep(.55,1.,sin((a*2.2+uT*1.3)*6.283)*.5+.5);
 float s1=vHot.x*clamp(uS,0.,1.),w1=vHot.y*clamp(uW,0.,1.);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(vec3(1.,.28,.02),vec3(1.,.78,.1),out1*.85),mix(vec3(0.,.42,.75),vec3(.35,.95,1.),in1*.85),uC),s1*.95);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(0.,.42,.75),vec3(.35,.95,1.),in1*.85),w1*.95);`)
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=mix(vec3(.55,.16,.01),vec3(0.,.2,.34),uC)*vHot.x*clamp(uS,0.,1.)+vec3(0.,.2,.34)*vHot.y*clamp(uW,0.,1.);')};
const bones=M.bones.map(name=>{const b=new THREE.Bone();b.name=name;return b}),by=Object.fromEntries(bones.map(b=>[b.name,b]));
const put=o=>{for(const k in o){by[k].position.copy(o[k][0]);by[k].quaternion.copy(o[k][1])}};
const mesh=new THREE.SkinnedMesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;const figure=new THREE.Group();figure.add(...bones,mesh);
{// modelling pose = the joints the mesh was built on
 const o={};for(const k of['pelvis','spine1','spine2','neck','head'])o[k]=[v(J[k]),new THREE.Quaternion()];
 for(const[S,s]of[['R',1],['L',-1]]){const g=a=>new V3(a[0],a[1],a[2]*s),d=g(J.el).sub(g(J.sh)),z=new V3(0,0,1),al=new V3().crossVectors(new V3(-1,0,0),d);
  o['uarm'+S]=[g(J.sh),frame(d,al)];o['farm'+S]=[g(J.el),frame(d,al)];o['hand'+S]=[g(J.wr),frame(d,al)];o['thigh'+S]=[g(J.hip),frame(new V3(0,-1,0),z)];o['shin'+S]=[g(J.kn),frame(new V3(0,-1,0),z)];o['foot'+S]=[g(J.an),new THREE.Quaternion()]}
 put(o);figure.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones),new THREE.Matrix4())}

// Paint the muscles for one exercise. Returns label anchors.
function paint(id,left){const a=hot.array;a.fill(0);const marks=[],w=WORK[id]||{};
 for(const[kind,list]of[[0,w.s||[]],[1,w.w||[]]])for(const e of list){const[k,sd]=e.split(':'),[name,path,r,dir,bone]=MU[k],near=left?-1:1,sides=sd==='b'?[near,-near]:[sd==='n'?near:-near];
  for(const s of sides){const P=path.map(p=>[p[0],p[1],p[2]*s]),g=[];let L=0;for(let i=1;i<P.length;i++){const l=Math.hypot(...P[i].map((c,j)=>c-P[i-1][j]));g.push([L,l]);L+=l}
   for(let i=0;i<n;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];if(z*s<-.012)continue;let bd=9,bt=0;for(let j=0;j<g.length;j++){const A=P[j],B=P[j+1],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],t=Math.max(0,Math.min(1,((x-A[0])*ux+(y-A[1])*uy+(z-A[2])*uz)/(g[j][1]*g[j][1]))),d=Math.hypot(x-A[0]-ux*t,y-A[1]-uy*t,z-A[2]-uz*t);if(d<bd){bd=d;bt=(g[j][0]+t*g[j][1])/L}}
    if(bd>r*1.1)continue;const u=dir[0]||dir[1]||dir[2]?nor[i*3]*dir[0]+nor[i*3+1]*dir[1]+nor[i*3+2]*dir[2]*s:1,f=THREE.MathUtils.smoothstep(r*1.1-bd,0,r*.5)*THREE.MathUtils.smoothstep(u,-.45,.1);if(f>a[i*4+kind]){a[i*4+kind]=f;a[i*4+2]=bt}}
   if(s===sides[0]){const c=P[1],bn=by[bone]?bone:bone+(s>0?'R':'L'),inv=mesh.skeleton.boneInverses[bones.indexOf(by[bn])];marks.push({name,kind,bone:by[bn],local:v(c).applyMatrix4(inv)})}}}
 hot.needsUpdate=true;return marks}

// Stage: one renderer moved between the places that show it
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,30);scene.add(figure,new THREE.HemisphereLight(0xffffff,0x6b78b8,1.5));
const key=new THREE.DirectionalLight(0xfff1e0,2.9);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=3;Object.assign(key.shadow.camera,{left:-1.7,right:1.7,top:2.2,bottom:-1.2,near:.5,far:9});key.shadow.bias=-.0006;key.shadow.normalBias=.012;scene.add(key,key.target);
const rim=new THREE.DirectionalLight(0xa9c0ff,1.5);scene.add(rim);
const floor=new THREE.Mesh(new THREE.CircleGeometry(1.75,64),new THREE.MeshStandardMaterial({color:0x2f55d4,roughness:.95,transparent:true,alphaMap:(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=g.createRadialGradient(128,128,60,128,128,127);r.addColorStop(0,'#fff');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)})()}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.renderOrder=-1;scene.add(floor);
const props=new THREE.Group();scene.add(props);const wood=new THREE.MeshStandardMaterial({color:0xb9c3e6,roughness:.8}),iron=new THREE.MeshStandardMaterial({color:0xffd447,roughness:.45}),glass=new THREE.MeshStandardMaterial({color:0xb9c3e6,roughness:.9,transparent:true,opacity:.4});
const rod=(l,r,m)=>{const g=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,20),m);g.castShadow=true;return g};
const arrows=[0,1].map(()=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({depthTest:false,transparent:true,toneMapped:false}),a=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.17,14),m),b=new THREE.Mesh(new THREE.ConeGeometry(.042,.085,20),m);a.position.y=.085;b.position.y=.21;a.renderOrder=b.renderOrder=9;g.add(a,b);g.visible=false;g.m=m;scene.add(g);return g});
function point(o,ph,push,time){let L=ph==null?[]:(AR[S.id]||{})[ph]||[];L=L.flatMap(a=>a[3]?[a,[a[0].replace(/R$/,'L'),[a[1][0],a[1][1],-a[1][2]],[a[2][0],a[2][1],-a[2][2]]]]:[a]);const k=S.left?-1:1;
 arrows.forEach((g,i)=>{const a=L[i];g.visible=!!a;if(!a)return;let b=a[0];if(S.left)b=b.replace(/[RL]$/,c=>c==='R'?'L':'R');const d=new V3(a[2][0],a[2][1],a[2][2]*k).normalize();g.position.copy(o[b][0]).add(new V3(a[1][0],a[1][1],a[1][2]*k)).addScaledVector(d,Math.sin(time*5)*.02);g.quaternion.setFromUnitVectors(UP,d);g.m.color.set(push?0x6fe0ff:0xffb02e)})}
let S={id:null},spin=[0,0],last=null;
function set(id,left=false){
 if(S.id===id&&S.left===left)return;S={id,left,p:pose(id,left),x:X[id],marks:paint(id,left),live:[]};const s=left?-1:1;
 props.children.slice().forEach(c=>{props.remove(c);c.traverse(o=>o.geometry?.dispose())});
 for(const q of S.x.props){let g;if(q.t==='box'){const wall=q.s[1]>.8&&q.s[2]>.8;g=new THREE.Mesh(new THREE.BoxGeometry(...q.s),wall?glass:wood);g.castShadow=!wall;g.receiveShadow=true;g.position.set(q.p[0],q.p[1],q.p[2]*s)}
  else if(q.t==='bar'){g=rod(q.l,.016,iron);g.rotation.x=Math.PI/2;g.position.set(...q.p)}
  else if(q.t==='stick'){g=rod(1.15,.012,iron);S.live.push(o=>{const a=o.handR[0],b=o.handL[0],r=left?b:a,l=left?a:b,d=l.clone().sub(r).normalize();g.position.copy(r).addScaledVector(d,.3);g.quaternion.setFromUnitVectors(UP,d)})}
  else if(q.t==='db'){g=new THREE.Group();g.add(rod(.16,.014,iron));for(const e of[-1,1]){const h=rod(.045,.042,iron);h.position.y=e*.085;g.add(h)}S.live.push(o=>{const[hp,hq]=o[left?'handL':'handR'];g.position.copy(new V3(0,-.085,left?.022:-.022).applyQuaternion(hq).add(hp));g.quaternion.copy(hq).multiply(new THREE.Quaternion().setFromUnitVectors(UP,new V3(1,0,0)))})}
  else{g=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(.085,24,16),iron),h=new THREE.Mesh(new THREE.TorusGeometry(.05,.012,10,24),iron);b.castShadow=true;b.position.y=-.13;h.position.y=-.03;h.rotation.y=Math.PI/2;g.add(b,h);S.live.push(o=>g.position.copy(o.handR[0]).add(o.handL[0]).multiplyScalar(.5).add(new V3(.02,-.07,0)))}
  props.add(g)}}
// Points the camera must keep in view, over the whole movement
function extent(){const P=[];for(const m of[0,.5,1]){const o=solve(blend(S.p[0],S.p[1],m)).o,at=(b,x,y,z)=>new V3(x,y,z).applyQuaternion(o[b][1]).add(o[b][0]);
 P.push(at('head',0,.27,0),at('head',.1,.1,0),at('head',-.1,.1,0),o.pelvis[0],o.spine2[0]);for(const s of['R','L']){P.push(o['uarm'+s][0],o['farm'+s][0],at('hand'+s,0,-.17,0));if(!S.x.top)P.push(o['shin'+s][0],at('foot'+s,.18,-.08,0),at('foot'+s,-.08,-.08,0))}}return P}
// m: 0 start, 1 full stretch. s and w: how strongly the lengthening and working muscles glow.
function draw(m,s,w,time=0,c=0,ph=null){if(!S.id)return;last=[m,s,w,time,c,ph];uni.uC.value=c;const q=blend(S.p[0],S.p[1],m),air=Math.sin(time*1.5);
 // Alive, not frozen: the chest breathes, and the body strains a little while pushing
 q.sp[0]-=air*1.3;if(c>.5){q.pr[0]+=Math.sin(time*7)*.5;q.sp[0]+=Math.sin(time*11)*.35}
 const r=solve(q);put(r.o);by.spine2.scale.set(1+air*.028,1,1+air*.016);S.live.forEach(f=>f(r.o));point(r.o,ph,c>.5,time);uni.uS.value=s;uni.uW.value=w;uni.uT.value=time||0;
 S.ext??=extent();const[az,el]=S.x.cam,k=S.left?-1:1,A=(az+spin[0])*D,E=Math.max(2,Math.min(80,el+spin[1]))*D;
 const dir=new V3(Math.sin(A)*Math.cos(E),Math.sin(E),Math.cos(A)*Math.cos(E)*k),right=new V3().crossVectors(UP,dir).normalize(),up=new V3().crossVectors(dir,right),lim=[[9,-9],[9,-9],[9,-9]];
 for(const p of S.ext)[right,up,dir].forEach((a,i)=>{const d=p.dot(a);lim[i][0]=Math.min(lim[i][0],d);lim[i][1]=Math.max(lim[i][1],d)});
 const mid=lim.map(l=>(l[0]+l[1])/2),half=lim.map(l=>(l[1]-l[0])/2),tan=Math.tan(cam.fov*D/2),fit=Math.max((half[1]+.1)/tan,(half[0]+.1)/(tan*cam.aspect))+half[2]*.8;
 const look=new V3().addScaledVector(right,mid[0]).addScaledVector(up,mid[1]).addScaledVector(dir,mid[2]),tx=look.x;cam.position.copy(look).addScaledVector(dir,fit);cam.lookAt(look);key.position.set(tx,0,0).addScaledVector(dir,2.2).addScaledVector(right,1.6).setY(3.6);key.target.position.set(tx,.5,0);rim.position.copy(dir).multiplyScalar(-3).setY(2.4);
 renderer.render(scene,cam);return r.over}
function size(w,h,dpr){renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
const again=()=>{last&&draw(...last);api.after?.()};
let host=null;const ro=new ResizeObserver(()=>{if(host&&host.clientWidth){size(host.clientWidth,Math.max(80,host.clientHeight),Math.min(2,devicePixelRatio));again()}});
const cv=renderer.domElement;cv.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';cv.setAttribute('role','img');
function mount(el){ro.disconnect();host=el;spin=[0,0];el.append(cv);size(el.clientWidth||300,Math.max(80,el.clientHeight||200),Math.min(2,devicePixelRatio));ro.observe(el)}
let drag=null;cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!drag)return;spin[0]-=(e.clientX-drag[0])*.5*(S.left?-1:1);spin[1]+=(e.clientY-drag[1])*.25;drag=[e.clientX,e.clientY];again()});for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>drag=null);
const shots={};function shot(id,wd=460,ht=320){const key=id+wd;if(shots[key])return shots[key];const keep=host,was=last;host=null;size(wd,ht,1);const old=S.id,ol=S.left;spin=[0,0];set(id);const w=WORK[id];draw(1,w.s?1:0,w.w?1:0,.3);const u=shots[key]=cv.toDataURL('image/png');if(old)set(old,ol);last=was;if(keep){mount(keep);again()}return u}
// Screen positions for labels, as fractions of the stage
const labels=()=>S.marks.map(k=>{k.bone.updateMatrixWorld(true);const p=k.local.clone().applyMatrix4(k.bone.matrixWorld).project(cam);return{name:k.name,kind:k.kind,x:(p.x+1)/2,y:(1-p.y)/2}});
const api={set,draw,mount,shot,labels,X,canvas:cv,after:null,check(id){const[a,b]=pose(id);return[0,.5,1].map(m=>+solve(blend(a,b,m)).over.toFixed(3))}};return api;
})();

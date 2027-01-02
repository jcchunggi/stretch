// 3D figure: poses for every exercise, a simple skeleton solver, muscle highlighting and the stage.
// Axes: +x the way the person faces, +y up, +z the person's right. Metres.
// Each exercise is posed with the RIGHT side working; the left is made by mirroring.
self.Body3D=(()=>{
if(!self.THREE||!self.BODY_MESH)return null;
const M=BODY_MESH,V3=THREE.Vector3,v=a=>new V3(a[0],a[1],a[2]),UP=new V3(0,1,0);
// Both sides at once: z is mirrored for the left
const both=o=>{const r={};for(const k in o){r['R'+k]=o[k];r['L'+k]=[o[k][0],o[k][1],-o[k][2]]}return r};
const stand={pel:[0,.952,0],pr:[0,0,0],sp:[0,0,0],hd:0,tw:0,hr:0,hy:0,...both({F:[0,.08,.1],K:[1,0,.1],f:[1,0,.12],E:[-1,0,.1]})};
const box=(x,y,z,a,b,c)=>({t:'box',p:[x,y,z],s:[a,b,c]}),bar=(x,y,z,l,ax)=>({t:'bar',p:[x,y,z],l,ax}),FWD=[1,0,0],U=[0,1,0];
// Soft cushion, upright yoga block, low yoga block
const cush=(x,y,z,a,b,c)=>({t:'cush',p:[x,y,z],s:[a,b,c]}),tall=(x,z)=>box(x,.115,z,.15,.23,.09),low=(x,z)=>box(x,.04,z,.23,.08,.15),pair2=f=>[f(1),f(-1)];
const wallHands=(x,y)=>both({H:[x-.02,y,.19],d:U,p:FWD,E:[-.3,-1,.5]});
// a = start, b = full stretch. cam = [angle round from the right side towards the front, height angle]; top = frame the upper body only
const X={
calf:{cam:[-42,8],props:[box(.66,1,0,.1,2,1.5)],c:{g:.06,LF:[.16,.08,-.1],RF:[-.5,.08,.1],...wallHands(.56,1.24)},a:{pel:[-.07,.87,0],pr:[14,0,0]},b:{pel:[.0,.795,0],pr:[24,0,0]}},
ham:{cam:[-34,10],props:[box(.78,.21,.1,.34,.42,.4)],c:{RF:[.72,.495,.1],Rf:[.25,1,0],RK:[0,1,0],...both({E:[-.5,-.2,1]})},a:{pel:[0,.95,0],pr:[4,0,0],...both({H:[.26,.95,.12]})},b:{pel:[-.01,.94,0],pr:[50,0,0],sp:[1,0,0],hd:-10,RH:[.45,.78,.15],LH:[.47,.78,.05]}},
pike:{cam:[-38,8],props:[],c:{...both({F:[0,.08,.09],E:[-.3,0,1],d:[0,-1,0]})},a:{pel:[-.1,.935,0],pr:[62,0,0],sp:[6,0,0],hd:0,...both({H:[.3,.66,.13]})},b:{pel:[-.13,.92,0],pr:[104,0,0],sp:[16,0,0],hd:8,...both({H:[.2,.3,.16]})}},
lift:{cam:[30,14],props:[],c:{g:.06,pel:[0,.13,0],pr:[14,0,0],sp:[10,0,0],...both({K:[0,1,0],f:[.45,1,0],H:[.25,.06,.26],d:FWD,p:[0,-1,0],E:[-1,.2,.5]})},a:{...both({F:[.845,.07,.07]})},b:{...both({F:[.81,.3,.07]}),pr:[11,0,0]}},
pec:{top:1,cam:[100,7],props:[box(.11,1.05,.56,.1,2.1,.14)],c:{RF:[-.26,.08,.1],LF:[.27,.08,-.1],RH:[.0,1.7,.475],RE:[-.05,-1,.35],Rd:U,Rp:FWD},a:{pel:[-.02,.905,.02]},b:{pel:[.09,.9,.06],pr:[3,4,0],sp:[0,18,0]}},
dowel:{top:1,cam:[48,8],props:[{t:'stick'}],c:{Rg:1.15,Lg:1,Rd:[.25,.8,-.55],Rp:[.8,-.3,-.5],RE:[2.5,-1,.8],LE:[.2,-.7,-1],Ld:[0,.1,1],Lp:[-1,0,0]},a:{RH:[-.06,1.65,.42],LH:[.21,1.14,.13]},b:{RH:[-.16,1.59,.42],LH:[.28,1.17,.11]}},
lat:{cam:[10,18],props:[box(.76,.17,0,.5,.34,.8)],c:{g:.06,...both({F:[-.42,.06,.11],K:[1,-1,0],f:[-1,-.05,0],E:[1,-.8,.2],p:[0,0,-1]})},a:{pel:[-.1,.515,0],pr:[74,0,0],sp:[4,0,0],hd:-5,...both({H:[.64,.64,.07],d:[-.2,1,0]})},b:{pel:[-.12,.5,0],pr:[82,0,0],sp:[-2,0,0],hd:4,...both({H:[.62,.63,.07],d:[-.6,1,0]})}},
trap:{high:1,cam:[-8,24],props:[box(-.42,.38,0,1.15,.1,.34),box(-.85,.165,0,.08,.33,.3),box(.02,.165,0,.08,.33,.3)],c:{Rg:.9,pel:[-.35,.585,0],pr:[88,0,0],hd:-8,...both({F:[-1.27,.55,.1],K:[0,-1,0],f:[-1,-.25,0]}),LH:[.12,.16,-.22]},a:{RH:[.14,.13,.22]},b:{RH:[.52,.74,.44],RE:[-.6,1,.6]}},
hang:{cam:[52,4],props:[bar(.02,2.178,0,1.2,'z'),box(.14,.13,0,.5,.26,.6)],c:{g:.9,...both({H:[-.01,2.09,.23],d:U,p:FWD,F:[.16,.34,.1],E:[0,0,1]})},a:{pel:[-.02,1.15,0]},b:{pel:[0,1.095,0]}},
ankle:{cam:[-30,8],props:[box(.68,1,0,.1,2,1.5)],c:{g:.06,RF:[.4,.08,.1],LF:[-.34,.08,-.1],...wallHands(.58,1.22)},a:{pel:[.05,.82,0],pr:[6,0,0]},b:{pel:[.2,.735,0],pr:[6,0,0]}},
couch:{cam:[32,10],props:[box(-.55,.9,0,.1,1.8,1.4)],c:{g:.06,RF:[-.42,.47,.1],RK:[.1,-1,0],Rf:[-.1,1,0],LF:[.47,.08,-.12],LK:[.3,1,0],...both({d:[.9,-.35,0],p:[-.35,-.9,0]})},a:{pel:[-.05,.42,0],pr:[42,0,0],sp:[6,0,0],hd:-18,RH:[.36,.56,-.05],LH:[.34,.55,-.19]},b:{pel:[-.06,.445,0],pr:[-4,0,0],RH:[.29,.6,-.04],LH:[.27,.59,-.2]}},
split:{cam:[128,9],props:[box(.47,.075,.1,.46,.15,.42)],c:{RF:[.4,.23,.1],LF:[-.58,.15,-.1],Lf:[.6,-.8,0],LK:[.3,-1,0]},a:{pel:[-.04,.815,0],pr:[3,0,0]},b:{pel:[.15,.545,0],pr:[3,0,0]}},
fsplit:{cam:[18,9],props:[box(.1,.18,.31,.2,.36,.12),box(.1,.18,-.31,.2,.36,.12)],c:{g:.06,Rf:[.35,1,0],RK:[0,1,0],LK:[0,-1,0],Lf:[-1,-.05,0],...both({H:[.08,.44,.3],p:[0,-1,0],d:FWD,E:[-1,0,.4]})},a:{pel:[0,.5,0],pr:[14,0,0],RF:[.7,.07,.1],LF:[-.68,.07,-.1]},b:{pel:[.02,.34,0],pr:[8,0,0],RF:[.825,.07,.1],LF:[-.78,.07,-.1]}},
cross:{top:1,cam:[60,8],props:[],c:{RE:[1,-.2,1],LE:[.3,-1,-.6],Lp:[-1,0,0],Ld:[-.2,1,.4]},a:{RH:[.5,1.36,.05],LH:[.36,1.27,.1]},b:{RH:[.3,1.4,-.26],LH:[.34,1.34,0],sp:[0,-4,0]}},
er:{top:1,cam:[-38,14],props:[box(.18,.4,.05,1.2,.1,.36),box(-.3,.18,.05,.08,.36,.3),box(.66,.18,.05,.08,.36,.3),{t:'db',h:'R'}],c:{Rg:.9,pel:[0,.57,0],pr:[2,0,0],RF:[.49,.53,.13],RK:[0,1,.15],LF:[.3,.08,-.3],LK:[1,.3,-.5],LH:[-.1,.53,-.3],Lp:[0,-1,0]},a:{RH:[.33,.9,-.1],RE:[.7,-.3,.8]},b:{RH:[.27,1.19,.17],RE:[.4,-1,.1]}},
fly:{cam:[64,20],props:[box(-.22,.55,0,.1,1.1,1.1)],c:{g:.06,pel:[0,.13,0],...both({F:[.28,.07,.05],f:[1,0,0],p:[0,-1,0],E:[-.6,0,1],d:[.8,-.25,.35]})},a:{...both({K:[.15,1.1,1],H:[.24,.3,.27],E:[-.8,-.2,1]})},b:{...both({K:[.15,.12,1],H:[.12,.25,.38]}),pr:[6,0,0]}},
pan:{cam:[52,20],props:[cush(0,.05,0,.36,.1,.44)],c:{g:.06,...both({F:[.53,.07,.73],K:[0,1,0],f:[.2,1,.25],p:[0,-1,0]})},a:{pel:[0,.235,0],...both({H:[.35,.3,.2]})},b:{pel:[.02,.235,0],pr:[62,0,0],sp:[6,0,0],hd:-18,...both({H:[.72,.075,.16],d:FWD})}},
tri:{cam:[66,10],props:[box(.62,.25,0,.4,.5,.5)],c:{g:.06,...both({K:[1,0,.4],f:[.85,0,.5],H:[.5,.56,.13],d:FWD,p:[0,-1,0],E:[-.4,0,1]})},a:{pel:[-.05,.77,0],pr:[56,0,0],hd:-30,...both({F:[.13,.08,.55]})},b:{pel:[-.07,.6,0],pr:[42,0,0],sp:[-10,0,0],hd:-20,...both({F:[.13,.08,.735]})}},
horse:{cam:[72,8],props:[],c:{g:.9,...both({F:[.06,.08,.48],K:[.45,0,1.3],f:[.7,0,.7],E:[-.3,0,1]})},a:{pel:[0,.84,0],...both({H:[.2,.83,.05]})},b:{pel:[-.06,.56,0],pr:[14,0,0],...both({H:[.25,.6,.05]})}},
march:{cam:[32,7],props:[],c:{...both({E:[-1,-.4,0]})},a:{LF:[.24,.5,-.1],Lf:[1,-.5,0],RH:[.3,1.2,.2],LH:[-.1,1.05,-.25]},b:{RF:[.24,.5,.1],Rf:[1,-.5,0],LH:[.3,1.2,-.2],RH:[-.1,1.05,.25]}},
swing:{cam:[-24,8],props:[box(0,.9,-.63,.1,1.8,.1)],c:{LH:[.06,1.12,-.53],LE:[-.4,-1,0]},a:{RF:[-.4,.21,.1],Rf:[.6,-.8,0]},b:{RF:[.67,.45,.1],Rf:[.6,1,0],pr:[-4,0,0]}},
arms:{cam:[72,5],props:[],c:{},a:{...both({H:[.06,1.32,.66]})},b:{...both({H:[0,1.93,.33],E:[-.2,0,1]})}},
// Lying down: head towards -x, face up.
rest:{cam:[-20,12],props:[],c:{pel:[0,.12,0],pr:[-90,0,0],...both({F:[.84,.08,.13],K:[0,1,0],f:[.5,1,.4],H:[.09,.07,.33],E:[0,-.7,.7],p:[0,1,0]})},a:{},b:{}},
knees:{cam:[-22,12],props:[],c:{pel:[0,.13,0],pr:[-90,0,0],...both({K:[-1,.8,.15],f:[.7,.7,0],E:[-.2,.4,1],d:[.3,-.35,-.9],p:[-.2,-1,0]})},a:{...both({F:[.3,.42,.11],H:[-.03,.47,.2]})},b:{pr:[-95,0,0],hd:12,...both({F:[.1,.42,.1],H:[-.14,.47,.16]})}},
hug:{cam:[-22,12],props:[],c:{pel:[0,.12,0],pr:[-90,0,0],LF:[.84,.08,-.1],LK:[0,1,0],Lf:[.4,1,0],RK:[-1,.8,.1],Rf:[.7,.7,0],...both({E:[-.2,.4,1],d:[.3,-.35,-.9],p:[-.2,-1,0]})},a:{RF:[.35,.4,.1],RH:[-.05,.46,.18],LH:[-.05,.46,.03]},b:{RF:[.1,.43,.1],hd:10,RH:[-.15,.45,.17],LH:[-.15,.45,.03]}},
fig4:{cam:[-38,16],props:[],c:{pel:[0,.12,0],pr:[-90,0,0],RK:[-.3,.2,1],Rf:[.2,.6,-1],LK:[-1,1,0],...both({E:[-.2,.3,1]})},a:{LF:[.42,.08,-.1],Lf:[1,0,0],LK:[0,1,0],RF:[.22,.52,-.06],...both({H:[.0,.4,.2]})},b:{LF:[.3,.5,-.1],Lf:[.7,.7,0],RF:[-.05,.6,-.06],RH:[-.02,.45,.08],LH:[-.02,.45,-.2]}},
spin:{cam:[152,44],high:1,props:[],c:{pel:[0,.13,0],pr:[-90,0,0],LF:[.82,.08,-.08],LK:[0,1,0],Lf:[.4,1,0],RH:[-.48,.07,.67],RE:[1,-1,0],Rp:[0,1,0],Rd:[0,0,1]},a:{RF:[.35,.4,.1],RK:[-1,.8,.1],Rf:[.9,.4,0],LH:[-.05,.46,.03],LE:[-.2,.4,-1],Ld:[.3,-.35,.9],Lp:[-.2,-1,0]},b:{pel:[0,.17,-.02],tw:62,sp:[0,-56,0],hy:24,RF:[.46,.1,-.5],RK:[-1,.2,-1],Rf:[.9,.1,-.3],LH:[.01,.27,-.43],LE:[-.4,.3,-1],Ld:[.9,-.2,.2],Lp:[0,-1,0]}},
stwist:{cam:[24,52],high:1,props:[],c:{pel:[0,.14,0],pr:[-90,0,0],...both({H:[-.5,.07,.69],E:[1,-1,0],p:[0,1,0],d:[0,0,1]})},a:{...both({F:[.4,.08,.1],K:[0,1,0]})},b:{pel:[0,.17,0],tw:-72,sp:[0,66,0],hy:-20,RF:[.34,.12,.44],LF:[.3,.22,.38],RK:[-.7,.05,1],LK:[-.7,.3,1],Rf:[.9,0,.4],Lf:[.9,0,.4]}},
baby:{cam:[-30,12],props:[],c:{pel:[0,.13,0],pr:[-92,0,0],...both({K:[-1,0,.8],f:[-1,.25,.1],E:[0,.3,1]})},a:{...both({F:[.1,.64,.18],H:[-.14,.45,.25]})},b:{...both({F:[-.08,.58,.32],H:[-.22,.45,.37]})}},
legsup:{cam:[-16,10],props:[box(.3,.55,0,.08,1.1,1.1)],mat:1,c:{pel:[.05,.13,0],pr:[-90,0,0],...both({K:[-1,0,.1],f:[-1,.3,.1],H:[.1,.07,.36],E:[0,-.7,.7],p:[0,1,0]})},a:{...both({F:[.17,.94,.1]})},b:{...both({F:[.19,.95,.12]})}},
rbfly:{cam:[40,26],high:1,props:[],c:{pel:[0,.12,0],pr:[-90,0,0],...both({F:[.38,.08,.05],f:[1,0,-.1],H:[.02,.07,.42],E:[0,-.7,.7],p:[0,1,0]})},a:{...both({K:[0,1,.5]})},b:{...both({K:[0,.12,1]})}},
legraise:{cam:[-14,10],props:[],c:{pel:[0,.12,0],pr:[-90,0,0],LF:[.84,.08,-.1],LK:[0,1,0],Lf:[.3,1,0],RK:[-1,1,0],...both({E:[-.2,.4,1],d:[.3,-.35,-.9],p:[-1,-.2,0]})},a:{RF:[.84,.08,.1],Rf:[.3,1,0],RH:[.02,.2,.25],LH:[.02,.25,.02]},b:{RF:[.22,.985,.1],Rf:[-1,.3,0],RH:[.01,.36,.17],LH:[.01,.36,.03]}},
child:{cam:[-26,10],props:[],c:{...both({F:[-.46,.06,.12],K:[1,-.5,.3],f:[-1,-.05,0],p:[0,-1,0],E:[0,.3,1]})},a:{pel:[-.25,.46,0],pr:[80,0,0],...both({H:[.4,.075,.18]})},b:{pel:[-.36,.29,0],pr:[82,0,0],sp:[14,0,0],hd:-4,...both({H:[.55,.075,.18],d:FWD})}},
catcow:{cam:[-24,8],props:[],c:{pel:[-.23,.5,0],...both({F:[-.66,.06,.11],K:[1,-1,0],f:[-1,-.05,0],H:[.18,.075,.17],p:[0,-1,0],d:FWD,E:[-1,0,.3]})},a:{pr:[94,0,0],sp:[-32,0,0],hd:-22},b:{pr:[46,0,0],sp:[58,0,0],hd:34}},
cobra:{cam:[-26,8],props:[],c:{pel:[-.1,.165,0],...both({F:[-1.02,.095,.1],K:[0,-1,0],f:[-1,-.1,0],H:[.32,.075,.22],p:[0,-1,0],d:FWD,E:[-1,.4,.3]})},a:{pr:[88,0,0],sp:[-10,0,0],hd:-14},b:{pr:[76,0,0],sp:[-58,0,0],hd:-12}},
dog:{cam:[-24,8],props:[],c:{...both({F:[-.42,.08,.11],K:[1,0,0],H:[.56,.075,.18],p:[0,-1,0],d:FWD,E:[-.6,-.4,1]})},a:{pel:[-.1,.62,0],pr:[104,0,0]},b:{pel:[-.04,.81,0],pr:[132,0,0],sp:[4,0,0],hd:10}},
pigeon:{cam:[30,14],props:[],c:{RF:[.24,.095,-.2],RK:[.5,.25,1],Rf:[.3,-.1,-1],LF:[-.96,.095,-.1],LK:[0,-1,0],Lf:[-1,0,0],pel:[-.04,.21,0],...both({p:[0,-1,0],d:FWD,E:[-1,.2,.5]})},a:{pr:[42,0,0],hd:-10,...both({H:[.42,.09,.28]})},b:{pr:[68,0,0],sp:[20,0,0],hd:0,...both({H:[.66,.075,.18]})}},
lunge:{cam:[28,10],props:[],c:{RF:[-.62,.075,.1],RK:[.3,-1,0],Rf:[-1,-.1,0],LF:[.4,.08,-.12],LK:[.6,1,0],...both({E:[-1,0,.5],p:[-.35,-.9,0],d:[.9,-.35,0]})},a:{pel:[-.16,.51,0],pr:[10,0,0],RH:[.27,.6,-.05],LH:[.25,.58,-.2]},b:{pel:[.04,.435,0],pr:[2,0,0],sp:[-1,0,0],RH:[.39,.58,-.05],LH:[.37,.57,-.2]}},
sfold:{cam:[-30,12],props:[],c:{pel:[0,.13,0],...both({F:[.84,.07,.08],K:[0,1,0],f:[.2,1,0],E:[-.3,.2,1]})},a:{pr:[6,0,0],...both({H:[.4,.26,.14]})},b:{pr:[52,0,0],sp:[10,0,0],hd:-4,...both({H:[.66,.2,.13]})}},
side:{cam:[74,6],props:[],c:{...both({F:[0,.08,.14]})},a:{RH:[.03,1.9,.16],RE:[-.1,.3,1]},b:{pel:[0,.945,.05],sp:[0,0,-34],hr:-8,RH:[.04,1.87,-.24],RE:[-.1,.6,1],LH:[.06,.84,-.24]}},
neck:{top:1,cam:[68,5],props:[],c:{},a:{},b:{hr:-34}},
ctwist:{cam:[34,10],props:[box(-.02,.215,0,.42,.43,.46)],mat:1,c:{pel:[0,.54,0],...both({F:[.42,.08,.11],K:[1,1,0]})},a:{...both({H:[.34,.6,.12],p:[0,-1,0]})},b:{sp:[0,-52,0],hy:-24,RH:[-.15,.52,.34],Rd:[-.5,-.8,.2],LH:[.4,.63,.13],Ld:[.3,-.2,1],Lp:[0,-1,0]}},
dsquat:{cam:[44,10],props:[],c:{...both({F:[.06,.08,.2],K:[1,.4,.7],f:[1,0,.5],d:U,E:[.1,-.8,1]})},a:{pel:[-.1,.7,0],pr:[20,0,0],...both({H:[.3,1.05,.04]})},b:{pel:[-.16,.33,0],pr:[30,0,0],sp:[6,0,0],hd:-16,...both({H:[.3,.66,.035]})}},
quad:{cam:[-16,7],props:[box(.6,1,0,.1,2,1.1)],c:{RK:[.2,-1,0],LH:[.48,1.22,-.24],LE:[-.3,-1,-.3],Ld:U,Lp:FWD},a:{RF:[-.25,.55,.1],Rf:[-.3,-1,0]},b:{RF:[-.22,.82,.1],Rf:[-.3,1,0],RH:[-.2,.9,.16],RE:[-1,0,.4],Rd:[-.2,-1,0]}},
open:{top:1,cam:[28,6],props:[],c:{...both({E:[-.4,-.2,1]})},a:{...both({H:[-.2,.94,.06]})},b:{sp:[-16,0,0],hd:-10,...both({H:[-.42,1.04,.06]})}},
tricep:{top:1,cam:[-96,8],props:[],c:{Rd:[0,-1,-.1],Rp:[1,0,0],Lg:.8,Ld:[0,-.7,1],Lp:[.6,-.8,-.4],LE:[-.6,.55,-.57]},a:{RH:[-.13,1.47,.11],RE:[.1,1,.55],LH:[-.1,1.69,.17],hd:4},b:{RH:[-.14,1.42,.08],RE:[0,1,.3],LH:[-.12,1.7,.1],hd:10}},
rotate:{top:1,cam:[14,6],props:[],c:{},a:{RH:[.24,1.4,.5],RE:[-.3,-.3,1],Rd:[1,0,0],Rp:[0,-1,0]},b:{RH:[-.07,1.66,.45],RE:[-.2,-1,.4],Rd:[-.3,1,0],Rp:[1,0,0]}},
reach:{cam:[-14,7],props:[],c:{},a:{...both({H:[.46,1.38,.17],d:[1,0,0],p:[0,-1,0]})},b:{...both({p:[1,0,0],H:[.0,1.91,.18],E:[.3,0,1],d:[-.15,1,0]})}},
squat:{cam:[30,8],props:[],c:{...both({F:[.02,.08,.14],K:[1,0,.25],f:[1,0,.3]})},a:{...both({H:[.2,.98,.18]})},b:{pel:[-.24,.52,0],pr:[34,0,0],hd:-18,...both({H:[.52,.98,.16]})}},
slift:{cam:[46,18],props:[],c:{g:.06,pel:[0,.13,0],pr:[16,0,0],sp:[10,0,0],...both({K:[0,1,0],f:[.3,1,.25],H:[.34,.06,.13],d:FWD,p:[0,-1,0],E:[-.6,.2,1]})},a:{...both({F:[.55,.07,.63]})},b:{...both({F:[.53,.27,.61]}),pr:[13,0,0]}},
cossack:{cam:[70,8],props:[],c:{RF:[.06,.08,.52],RK:[1,0,.7],Rf:[1,0,.2],LF:[.06,.08,-.58],LK:[.5,.6,-.2],...both({E:[-.2,-.5,1],d:[.3,1,0]})},a:{pel:[-.02,.84,0],Lf:[.9,0,-.4],RH:[.28,1.18,.05],LH:[.28,1.18,-.05]},b:{pel:[-.14,.4,.3],pr:[28,0,0],hd:-12,LF:[.06,.09,-.57],Lf:[.5,1,-.25],RH:[.36,.82,.34],LH:[.36,.82,.25]}},
gbridge:{cam:[-20,10],props:[],c:{...both({F:[.44,.08,.12],K:[0,1,.1],H:[-.02,.075,.27],p:[0,-1,0],d:FWD,E:[0,0,1]})},a:{pel:[0,.12,0],pr:[-90,0,0]},b:{pel:[.02,.345,0],pr:[-119,0,0],sp:[4,0,0],hd:26}},
bridge:{cam:[-16,8],props:[],c:{...both({F:[.42,.08,.15],K:[.2,1,.1],p:[0,-1,0],d:FWD,f:[1,0,.1]})},a:{pel:[0,.13,0],pr:[-90,0,0],...both({H:[-.74,.085,.2],E:[0,1,.3]})},b:{pel:[-.05,.755,0],pr:[-90,0,0],sp:[-54,0,0],hd:-22,...both({H:[-.56,.085,.19],E:[-1,.2,.4]})}},
pup:{cam:[-26,9],props:[],c:{...both({F:[-.5,.06,.12],K:[1,-1,0],f:[-1,-.05,0],p:[0,-1,0],d:FWD,E:[-.3,.3,1]})},a:{pel:[-.1,.5,0],pr:[92,0,0],hd:-10,...both({H:[.5,.075,.18]})},b:{pel:[-.13,.49,0],pr:[130,0,0],sp:[-26,0,0],hd:-16,...both({H:[.72,.075,.18]})}},
sitext:{cam:[-26,10],props:[],c:{g:.06,...both({F:[.66,.08,.12],K:[0,1,.1],H:[-.3,.065,.19],p:[0,-1,0],d:[-1,0,.15],E:[-1,.2,.2]})},a:{pel:[-.02,.13,0],pr:[-12,0,0]},b:{pel:[.17,.13,0],pr:[-24,0,0],sp:[-4,0,0],hd:14}},
extlift:{cam:[-30,7],props:[{t:'stick'}],c:{g:.9,...both({p:[-1,-.2,0],d:[0,-1,0],E:[.2,0,1]})},a:{...both({H:[-.15,.92,.2]})},b:{pr:[5,0,0],hd:-4,...both({H:[-.42,1.08,.2],d:[-.6,-.8,0],p:[-.8,.6,0]})}},
rtable:{cam:[-22,9],props:[],c:{g:.06,...both({F:[.44,.08,.13],K:[.1,1,.1],H:[-.45,.065,.2],p:[0,-1,0],d:FWD,E:[-1,.2,.2]})},a:{pel:[-.1,.14,0],pr:[-26,0,0]},b:{pel:[.03,.545,0],pr:[-87,0,0],sp:[-4,0,0],hd:-4}},
tib:{cam:[28,7],props:[box(-.24,1,0,.1,2,1.1)],c:{pel:[-.06,.91,0],pr:[-3,0,0],...both({F:[.24,.08,.1],K:[1,0,.1]})},a:{...both({f:[1,0,.12]})},b:{...both({f:[1,.62,.12]})}},
hsquat:{cam:[-34,8],props:[box(-.04,.035,0,.16,.07,.6)],c:{...both({F:[.04,.145,.15],K:[1,0,.3],f:[1,-.28,.3],d:[1,0,0],p:[0,-1,0]})},a:{pel:[0,.98,0],...both({H:[.45,1.25,.17]})},b:{pel:[-.16,.37,0],pr:[24,0,0],hd:-10,...both({H:[.5,.86,.17]})}},
frog:{cam:[118,24],high:1,props:[],c:{g:.06,...both({K:[.3,-1,1],f:[-1,-.05,.15],H:[.5,.065,.14],p:[0,-1,0],d:FWD,E:[-1,-.3,.4]})},a:{pel:[-.16,.43,0],pr:[86,0,0],hd:-16,...both({K:[.3,-1.9,1],F:[-.51,.07,.33]})},b:{pel:[-.27,.25,0],pr:[82,0,0],hd:-16,...both({K:[.3,-.5,1],F:[-.61,.07,.48]})}},
legglide:{cam:[-14,10],props:[],c:{g:.5,pel:[0,.12,0],pr:[-90,0,0],LF:[.42,.08,-.11],LK:[0,1,0],RK:[-.5,1,0],...both({H:[.02,.47,.13],E:[-.3,-.2,1],d:[.5,.8,0],p:[1,0,0]})},a:{RF:[.46,.5,.1],Rf:[.1,1,0],hd:8},b:{RF:[.13,.93,.1],Rf:[-.6,.8,0],hd:0}},
femglide:{cam:[-26,8],props:[],c:{pel:[-.1,.165,0],pr:[80,0,0],...both({K:[0,-1,0],H:[.34,.075,.2],p:[0,-1,0],d:FWD,E:[-1,.2,.3]}),LF:[-1.02,.095,-.1],Lf:[-1,-.1,0]},a:{sp:[-42,0,0],hd:34,RF:[-1.02,.095,.1],Rf:[-1,-.1,0]},b:{sp:[-50,0,0],hd:-16,RF:[-.6,.52,.1],Rf:[-.1,1,0]}},
armglide:{top:1,cam:[74,6],props:[],c:{Rp:[0,0,1],RE:[-.2,-1,.1]},a:{RH:[.1,1.36,.5],Rd:[.2,1,0],hr:-16},b:{RH:[.03,1.4,.72],Rd:[-.2,1,0],hr:22}},
nfema:{cam:[28,10],like:'nfem',props:[],c:{RF:[-.62,.075,.1],RK:[.3,-1,0],Rf:[-1,-.1,0],LF:[.4,.08,-.12],LK:[.6,1,0],...both({E:[-.3,.5,1],p:[-.35,-.9,0],d:[.9,-.35,0]}),RH:[.39,.58,-.05],LH:[.37,.57,-.2]},a:{pel:[-.16,.47,0],pr:[2,0,0],sp:[40,0,0],hd:40},b:{pel:[.02,.445,0],pr:[6,0,0],sp:[44,0,0],hd:40}},
nfem:{cam:[28,10],props:[],c:{RF:[-.62,.075,.1],RK:[.3,-1,0],Rf:[-1,-.1,0],LF:[.4,.08,-.12],LK:[.6,1,0],...both({E:[-.3,.5,1],p:[-.35,-.9,0],d:[.9,-.35,0]}),pel:[.02,.445,0],RH:[.39,.58,-.05],LH:[.37,.57,-.2]},a:{pr:[6,0,0],sp:[44,0,0],hd:40},b:{pr:[6,0,0],sp:[44,0,0],hd:-22}},
nscia:{cam:[-26,8],like:'nsci',props:[box(-.02,.215,0,.42,.43,.5)],c:{pel:[0,.54,0],LF:[.42,.08,-.11],LK:[1,1,0],RK:[1,1,0],pr:[10,0,0],sp:[40,0,0],hd:44,...both({H:[.31,.655,.13],p:[0,-1,0],d:[1,-.2,0],E:[-1,.1,.7]})},a:{RF:[.36,.08,.11]},b:{RF:[.8,.36,.11],Rf:[.35,1,0]}},
nsci:{cam:[-26,8],props:[box(-.02,.215,0,.42,.43,.5)],c:{pel:[0,.54,0],LF:[.42,.08,-.11],LK:[1,1,0],RK:[1,1,0],RF:[.8,.36,.11],Rf:[.35,1,0],pr:[10,0,0],sp:[40,0,0],...both({H:[.31,.655,.13],p:[0,-1,0],d:[1,-.2,0],E:[-1,.1,.7]})},a:{hd:44},b:{hd:-34}},
narma:{top:1,cam:[74,6],like:'narm',props:[],c:{Rp:[0,0,1],RE:[-.2,-1,.1]},a:{RH:[.1,1.36,.5],Rd:[.2,1,0]},b:{RH:[.03,1.4,.72],Rd:[-.2,1,0]}},
narm:{top:1,cam:[74,6],props:[],c:{Rp:[0,0,1],RE:[-.2,-1,.1],RH:[.03,1.4,.72],Rd:[-.2,1,0]},a:{hr:0},b:{hr:30}},
floss:{cam:[-26,8],props:[box(-.02,.215,0,.42,.43,.5)],c:{pel:[0,.54,0],LF:[.42,.08,-.11],LK:[1,1,0],RK:[1,1,0],...both({H:[.31,.655,.13],p:[0,-1,0],d:[1,-.2,0],E:[-1,.1,.7]})},a:{pr:[10,0,0],sp:[40,0,0],hd:44,RF:[.36,.08,.11]},b:{pr:[2,0,0],sp:[6,0,0],hd:-22,RF:[.82,.44,.11],Rf:[.35,1,0]}},
ninety:{cam:[104,26],high:1,props:[],c:{pel:[-.06,.15,0],RF:[.38,.09,-.17],RK:[.4,.15,1],Rf:[.2,-.05,-1],LF:[-.33,.09,-.46],LK:[.4,.2,-1],Lf:[-1,-.1,-.2],...both({p:[0,-1,0],d:FWD,E:[-.6,.2,1]})},a:{pr:[36,0,0],hd:-10,...both({H:[.4,.075,.25]})},b:{pr:[48,0,0],sp:[10,0,0],hd:-16,...both({H:[.6,.07,.2]})}},
kham:{cam:[-34,10],props:[],c:{RF:[.43,.08,.1],RK:[0,1,0],Rf:[.3,1,0],LF:[-.68,.075,-.1],LK:[.3,-1,0],Lf:[-1,-.1,0],...both({E:[-.6,.2,1]})},a:{pel:[-.28,.51,0],pr:[12,0,0],...both({H:[.1,.55,.13],d:[1,-.4,0]}),LH:[.1,.55,.04]},b:{pel:[-.34,.5,0],pr:[62,0,0],sp:[2,0,0],hd:-10,RH:[.25,.27,.16],LH:[.25,.27,.03],...both({d:[.8,-.5,0],p:[-.4,-1,0]})}},
wfold:{cam:[40,10],props:[],c:{...both({F:[.03,.08,.43],K:[1,0,.2],f:[1,0,.06],E:[-.6,0,1]})},a:{pel:[-.05,.85,0],pr:[42,0,0],hd:-12,...both({H:[.14,.7,.25],d:[.4,-1,.1],p:[-.6,-.4,0]})},b:{pel:[-.08,.84,0],pr:[112,0,0],sp:[18,0,0],hd:6,...both({H:[.24,.085,.17],d:FWD,p:[0,-1,0]})}},
onefold:{cam:[-30,16],props:[],c:{pel:[0,.13,0],RF:[.84,.07,.1],RK:[0,1,0],Rf:[.2,1,0],LF:[.34,.07,.0],LK:[.1,.1,-1],Lf:[.8,0,.6],...both({E:[-.3,.2,1]})},a:{pr:[6,0,0],RH:[.38,.27,.16],LH:[.38,.27,.04]},b:{pr:[52,0,0],sp:[10,0,0],hd:-4,RH:[.66,.2,.16],LH:[.66,.2,.03]}},
lizard:{cam:[30,12],props:[],c:{RF:[.44,.08,.26],RK:[.6,1,.4],Rf:[1,0,.2],LF:[-.7,.075,-.1],LK:[.3,-1,0],Lf:[-1,-.1,0],RH:[.46,.075,.08],LH:[.46,.075,-.2],...both({p:[0,-1,0],d:FWD,E:[-1,.1,.3]})},a:{pel:[-.16,.53,0],pr:[84,0,0],hd:-16},b:{pel:[-.0,.435,0],pr:[76,0,0],sp:[2,0,0],hd:-16}},
chairfour:{cam:[30,12],props:[box(-.02,.215,0,.42,.43,.46)],mat:1,c:{pel:[0,.54,0],LF:[.42,.08,-.11],LK:[1,1,0],RF:[.37,.62,-.08],RK:[.3,0,1],Rf:[.2,.1,-1],...both({E:[-.4,0,1],p:[0,-1,0]})},a:{RH:[.25,.68,.28],LH:[.33,.72,-.04]},b:{pr:[36,0,0],hd:-14,RH:[.27,.68,.26],LH:[.37,.71,-.03]}},
wrist:{top:1,cam:[-20,8],props:[],c:{RE:[-.2,-1,.3],LE:[-.1,-1,-.6]},a:{RH:[.46,1.34,.14],Rd:[1,0,0],Rp:[0,-1,0],LH:[.34,1.3,-.06],Ld:[.8,.2,.6],Lp:[0,0,1]},b:{sp:[0,-12,0],hy:12,RH:[.43,1.33,.1],Rd:[.15,-1,0],Rp:[-1,-.1,0],LH:[.49,1.27,.01],Ld:[-.1,0,1],Lp:[-1,0,0]}},
thread:{cam:[148,14],props:[],c:{...both({F:[-.66,.06,.11],K:[1,-1,0],f:[-1,-.05,0],p:[0,-1,0],d:FWD,E:[-1,.2,.4]})},a:{pel:[-.25,.5,0],pr:[88,0,0],hd:-10,RH:[.26,.075,.17],LH:[.26,.075,-.17]},b:{pel:[-.25,.49,0],pr:[110,0,0],sp:[0,48,0],hd:6,hy:20,RH:[.16,.155,-.42],Rd:[.1,.05,-1],Rp:[0,1,0],RE:[.4,-.7,0],LH:[.5,.075,-.16]}},
};
// Muscle patches: path over the surface, radius, outward direction, bone for the label
const MU={
shin:['Shin muscle',[[.045,.42,.1],[.045,.3,.105],[.035,.18,.1]],.05,[1,0,0],'shin'],
calf:['Calf',[[-.06,.45,.095],[-.06,.34,.095],[-.045,.17,.095]],.062,[-1,0,0],'shin'],ham:['Hamstrings',[[-.08,.84,.085],[-.075,.7,.09],[-.05,.5,.095]],.072,[-1,0,0],'thigh'],
quad:['Front thigh',[[.07,.86,.105],[.08,.72,.1],[.055,.55,.095]],.075,[1,0,0],'thigh'],hipf:['Hip flexor',[[.09,1.03,.07],[.09,.93,.085],[.085,.8,.095]],.055,[1,0,0],'pelvis'],
add:['Inner thigh',[[.01,.87,.02],[0,.72,.03],[0,.56,.055]],.062,[0,0,-1],'thigh'],glute:['Glutes',[[-.12,.98,.05],[-.12,.91,.08],[-.07,.86,.13]],.08,[-1,0,0],'pelvis'],
lat:['Lats',[[-.08,1.08,.05],[-.075,1.22,.12],[-.03,1.33,.165]],.075,[-.8,0,.5],'spine2'],pec:['Chest',[[.11,1.33,.03],[.1,1.34,.09],[.05,1.37,.17]],.065,[1,0,0],'spine2'],
subs:['Under-shoulder muscles',[[.0,1.27,.15],[0,1.32,.17],[.01,1.3,.24]],.05,[0,-.6,.5],'spine2'],rdelt:['Back of shoulder',[[-.09,1.38,.09],[-.07,1.4,.17],[-.05,1.36,.23]],.055,[-1,0,0],'uarm'],
cuff:['Rotator cuff',[[-.1,1.32,.08],[-.09,1.37,.13],[-.06,1.4,.19]],.05,[-1,0,0],'spine2'],ltrap:['Lower traps',[[-.1,1.17,.015],[-.11,1.27,.04],[-.1,1.37,.09]],.05,[-1,0,0],'spine2'],
utrap:['Side of neck',[[.0,1.54,.05],[-.0,1.49,.06],[-.01,1.45,.11]],.045,[.2,.3,.9],'spine2'],back:['Lower back',[[-.09,1.02,.03],[-.09,1.15,.03],[-.1,1.28,.03]],.045,[-1,0,0],'spine1'],fore:['Grip',[[0,1.18,.41],[0,1.1,.49],[0,1.05,.54]],.055,[0,0,0],'farm']};
// Which muscles lengthen (s) and which pull (w). n = working side, f = other side, b = both
const WORK={kham:{s:['ham:n']},wfold:{s:['ham:b','add:b']},onefold:{s:['ham:n']},lizard:{s:['glute:n']},chairfour:{s:['glute:n']},wrist:{},legglide:{s:['ham:n']},femglide:{s:['quad:n']},armglide:{},nfem:{s:['quad:n','hipf:n']},nfema:{s:['quad:n','hipf:n']},nsci:{s:['ham:n']},nscia:{s:['ham:n']},narm:{},narma:{},thread:{s:['rdelt:n']},ninety:{s:['glute:n']},floss:{s:['ham:n']},frog:{s:['add:b']},hsquat:{s:['calf:b'],w:['quad:b','glute:b']},tib:{w:['shin:b'],s:['calf:b']},rtable:{s:['pec:b'],w:['glute:b','rdelt:b']},extlift:{s:['pec:b'],w:['rdelt:b','ltrap:b']},sitext:{s:['pec:b']},pup:{s:['lat:b']},bridge:{s:['hipf:b','lat:b'],w:['glute:b','back:b']},gbridge:{s:['hipf:b'],w:['glute:b']},cossack:{s:['add:f'],w:['quad:n','glute:n']},slift:{s:['ham:b','add:b'],w:['hipf:b','quad:b']},calf:{s:['calf:n']},ham:{s:['ham:n']},pike:{s:['ham:b','calf:b']},lift:{s:['ham:b'],w:['hipf:b','quad:b']},pec:{s:['pec:n']},dowel:{s:['subs:n']},lat:{s:['lat:b']},trap:{w:['ltrap:n']},hang:{s:['lat:b'],w:['fore:b']},ankle:{s:['calf:n']},couch:{s:['hipf:n','quad:n']},split:{s:['hipf:f'],w:['quad:n','glute:n']},fsplit:{s:['ham:n','hipf:f']},cross:{s:['rdelt:n']},er:{w:['cuff:n']},fly:{s:['add:b']},pan:{s:['add:b','ham:b']},tri:{s:['add:b']},horse:{s:['add:b'],w:['quad:b','glute:b']},rest:{},knees:{s:['glute:b','back:b']},hug:{s:['glute:n','ham:n']},fig4:{s:['glute:n']},spin:{s:['glute:n','back:b']},stwist:{s:['glute:f','back:b']},baby:{s:['add:b','glute:b']},legsup:{s:['ham:b','calf:b']},rbfly:{s:['add:b']},legraise:{s:['ham:n']},child:{s:['lat:b','back:b']},catcow:{s:['back:b']},cobra:{s:['hipf:b']},dog:{s:['ham:b','calf:b','lat:b']},pigeon:{s:['glute:n','hipf:f']},lunge:{s:['hipf:n','quad:n']},sfold:{s:['ham:b','back:b']},side:{s:['lat:n']},neck:{s:['utrap:n']},ctwist:{s:['back:b']},dsquat:{s:['add:b','calf:b']},quad:{s:['quad:n']},open:{s:['pec:b']},tricep:{s:['lat:n']},scratch:{s:['subs:n']},reach:{s:['lat:b']},march:{},swing:{s:['ham:n']},arms:{s:['lat:b']},squat:{w:['quad:b','glute:b']}};

// Arrows for each phase: [joint, offset, direction, both sides?]. Contract-relax: 1 push, 2 deeper. Others: in, hold, out.
// The same pictures with an item in use, or without the item they normally need. Only what differs is listed.
const gob={p:[0,0,-1],d:U},ALT={
pike:{block:{props:pair2(s=>tall(.36,.17*s)),a:both({H:[.34,.56,.17]}),b:{pel:[-.13,.92,0],pr:[104,0,0],sp:[8,0,0],...both({H:[.3,.305,.17],d:FWD,p:[0,-1,0]})}},weight:{props:[{t:'kb'}],c:{g:.9},a:both({H:[.34,.56,.05]}),b:both({H:[.33,.34,.05]})}},
sfold:{strap:{props:[{t:'strap',l:['hR-fR','hL-fL','fR-fL']}],c:{g:.9},a:both({H:[.34,.34,.13]}),b:{pr:[38,0,0],sp:[4,0,0],...both({H:[.52,.29,.13]})}},cushion:{props:[cush(-.04,.045,0,.34,.09,.44)],a:{pel:[0,.21,0],...both({H:[.4,.3,.14]})},b:{pel:[0,.21,0]}}},
legraise:{strap:{props:[{t:'strap',l:['hR-fR','hL-fR']}],c:{g:.9,...both({E:[-.5,-.6,.7],p:[0,0,-1],d:[.6,.8,0]})},a:both({H:[-.1,.36,.07]}),b:both({H:[-.12,.46,.07]})}},
tricep:{strap:{props:[{t:'strap',l:['hR-hL']}],c:{Rg:.9,Lg:.9,LE:[-.5,-.6,-1],Lp:[-1,0,0],Ld:[.1,.5,1]},a:{LH:[-.21,1.08,-.08]},b:{LH:[-.22,1.03,-.06]}}},
open:{strap:{props:[{t:'strap',l:['hR-hL']}],c:{g:.9},a:both({H:[-.18,.93,.2]}),b:both({H:[-.42,1.02,.22]})}},
pigeon:{cushion:{props:[cush(-.06,.055,.08,.34,.11,.36)],c:{pel:[-.04,.265,0]},a:{pr:[44,0,0],...both({H:[.42,.12,.28]})}}},
lunge:{cushion:{props:[cush(-.24,.03,.1,.34,.06,.3)],a:{pel:[-.16,.535,0]},b:{pel:[.04,.455,0]}},block:{props:pair2(s=>tall(.44,.3*s)),c:both({H:[.4,.305,.3],p:[0,-1,0],d:FWD,E:[-1,0,.3]}),a:{pr:[62,0,0],hd:-20},b:{pr:[50,0,0],sp:[-6,0,0],hd:-16}}},
child:{cushion:{props:[cush(.28,.08,0,.72,.16,.3)],c:both({F:[-.46,.06,.16],K:[1,-.5,1],H:[.5,.075,.3]}),a:both({H:[.4,.075,.3]}),b:{pr:[84,0,0],sp:[2,0,0],hd:0,...both({H:[.5,.075,.3]})}}},
rbfly:{cushion:{props:pair2(s=>cush(.25,.09,.45*s,.26,.18,.26)),c:both({F:[.39,.08,.05]}),b:both({K:[0,.45,1]})}},
rest:{cushion:{props:[cush(.4,.065,0,.24,.13,.52)],c:both({F:[.76,.08,.13]})}},
gbridge:{weight:{props:[{t:'on',from:'pelvis',up:.17}],c:both({d:[1,.1,-.3],p:[0,-1,0],E:[-.2,.2,1]}),a:both({H:[-.1,.26,.17]}),b:both({H:[-.06,.47,.17]})}},
frog:{cushion:{props:pair2(s=>cush(-.14,.03,.4*s,.34,.06,.36)),a:{pel:[-.16,.46,0],...both({K:[.3,-1.6,1]})},b:{pel:[-.27,.285,0],...both({K:[.3,-.4,1]})}}},
pup:{block:{props:pair2(s=>low(.72,.18*s)),a:both({H:[.58,.155,.18]}),b:both({H:[.68,.155,.18]})}},
dog:{block:{props:pair2(s=>low(.6,.18*s)),c:both({H:[.53,.155,.18]})}},
spin:{cushion:{props:[cush(.26,.07,-.45,.5,.14,.26)],b:{tw:54,RF:[.46,.19,-.49],LH:[0,.33,-.41]}}},
stwist:{cushion:{props:[cush(.08,.07,.5,.44,.14,.28)],b:{tw:-62,RF:[.34,.2,.44],LF:[.3,.3,.38]}}},
ninety:{cushion:{props:[cush(-.06,.045,.06,.36,.09,.38)],c:{pel:[-.06,.215,0]},a:{pr:[40,0,0],hd:-10,...both({H:[.42,.085,.24]})},b:{pr:[58,0,0]}}},
cossack:{weight:{props:[{t:'gob'}],c:{g:.5,...both(gob)},a:both({H:[.28,1.14,.06]}),b:{RH:[.3,.68,.35],LH:[.3,.68,.23],hd:-4}}},
quad:{strap:{props:[box(.6,1,0,.1,2,1.1),{t:'strap',l:['hR-fR']}],c:{Rg:.9},b:{RF:[-.3,.66,.1],Rf:[-.5,.4,0],RH:[-.22,.98,.17],RE:[-1,.2,.4]}}},
legsup:{cushion:{props:[box(.3,.55,0,.08,1.1,1.1),cush(.03,.05,0,.34,.1,.44)],c:{pel:[.05,.215,0]},a:both({F:[.17,1.02,.1]}),b:both({F:[.19,1.02,.12]})}},
couch:{cushion:{props:[box(-.55,.9,0,.1,1.8,1.4),cush(-.33,.03,.1,.32,.06,.3)],c:{RF:[-.42,.51,.1]},a:{pel:[-.05,.46,0]},b:{pel:[-.06,.485,0]}}},
trap:{none:{props:[],c:{pel:[-.1,.15,0],pr:[88,0,0],hd:-14,...both({F:[-1.0,.095,.1]}),LH:[.5,.065,-.12],Lp:[0,-1,0],Ld:[.3,0,1],LE:[0,0,-1]},a:{RH:[.8,.09,.42]},b:{RH:[.76,.33,.44],RE:[-.3,1,.6]}},weight:{props:[box(-.42,.38,0,1.15,.1,.34),box(-.85,.165,0,.08,.33,.3),box(.02,.165,0,.08,.33,.3),{t:'db',h:'R'}]}},
horse:{weight:{props:[{t:'kb'}]}},
dsquat:{weight:{props:[{t:'gob'}],c:{g:.5,...both(gob)},a:both({H:[.3,1.05,.06]}),b:both({H:[.3,.55,.06]})},block:{props:[box(-.22,.1,0,.16,.2,.24)],b:{pel:[-.16,.35,0]}}},
hsquat:{weight:{props:[box(-.04,.035,0,.16,.07,.6),{t:'gob'}],c:{g:.5,...both({...gob,E:[.1,-1,.6]})},a:both({H:[.26,1.28,.06]}),b:both({H:[.26,.66,.06]})}},
fsplit:{none:{props:[],c:both({H:[.5,.075,.27]}),a:{pr:[80,0,0],hd:-24},b:{pr:[62,0,0],hd:-20}}},
er:{none:{props:[box(.18,.4,.05,1.2,.1,.36),box(-.3,.18,.05,.08,.36,.3),box(.66,.18,.05,.08,.36,.3)],c:{Rg:0}}},
pan:{none:{props:[],a:{pel:[0,.135,0],...both({H:[.35,.2,.2]})},b:{pel:[.02,.135,0],pr:[50,0,0],sp:[6,0,0],...both({H:[.64,.075,.16]})}},weight:{props:[cush(0,.05,0,.36,.1,.44),{t:'gob'}],c:{g:.5,...both({...gob,E:[-.2,-.8,1]})},a:both({H:[.27,.52,.06]}),b:{pr:[50,0,0],sp:[5,0,0],...both({H:[.5,.28,.06],d:[.6,1,0]})}}},
tri:{none:{props:[],c:both({H:[.46,.08,.15]}),a:{pr:[110,0,0]},b:{pr:[94,0,0],hd:-30}},block:{props:pair2(s=>tall(.49,.16*s)),c:both({H:[.45,.305,.16]}),a:{pr:[90,0,0]},b:{pr:[72,0,0],hd:-24}}},
extlift:{none:{props:[],c:both({p:[0,0,-1]}),a:both({H:[-.18,.93,.06]}),b:both({H:[-.38,1.0,.06]})}},
fly:{cushion:{props:[box(-.22,.55,0,.1,1.1,1.1),cush(0,.04,0,.34,.08,.42)],c:{pel:[0,.195,0]},a:both({H:[.24,.34,.27]})},weight:{props:[box(-.22,.55,0,.1,1.1,1.1),{t:'on',from:'thigh',to:'shin',k:.72,up:.1}]}},
split:{none:{props:[],c:{RF:[.4,.08,.1]},a:{pel:[-.04,.745,0]},b:{pel:[.13,.44,0]}},weight:{props:[box(.47,.075,.1,.46,.15,.42),{t:'db',h:'R'},{t:'db',h:'L'}],c:{g:.9},a:both({H:[.0,.79,.3]}),b:both({H:[.18,.53,.31]})}}};
for(const id in ALT)for(const k in ALT[id]){const b=X[id],v=ALT[id][k];X[id+'_'+k]={...b,like:b.like||id,props:v.props,c:{...b.c,...v.c},a:{...b.a,...v.a},b:{...b.b,...v.b}};for(const q of['a','b'])for(const j in v.c)if(!(j in(v[q]||{})))delete X[id+'_'+k][q][j]}
// Muscles and arrows belong to the stretch itself, whatever is used with it
const stem=id=>id.split('_')[0];
const AR={
calf:{1:[['footR',[-.02,.42,.1],[0,-1,0]]],2:[['pelvis',[.14,.2,.1],[1,-.15,0]]]},ham:{1:[['footR',[-.1,.42,0],[0,-1,0]]],2:[['spine2',[-.22,.3,0],[1,-.5,0]]]},
pike:{1:[['spine1',[0,.1,0],[0,1,0]]],2:[['handR',[.1,.08,0],[0,-1,0]]]},lift:{0:[['footR',[.05,.08,0],[0,1,0]]]},
pec:{1:[['farmR',[-.32,.12,.04],[1,0,0]]],2:[['spine2',[.16,.06,.12],[.25,0,-1]]]},dowel:{1:[['handR',[.06,.05,.05],[1,0,0]]],2:[['handR',[-.06,.05,.05],[-1,0,0]]]},
lat:{1:[['farmR',[0,.34,.07],[0,-1,0]]],2:[['spine2',[0,.42,0],[0,-1,0]]]},trap:{0:[['handR',[.05,.06,.08],[0,1,0]]]},hang:{0:[['spine2',[.1,.05,.36],[0,-1,0]]]},
ankle:{0:[['shinR',[.07,.03,.06],[1,-.1,0]]]},couch:{1:[['footR',[.3,-.02,.08],[-1,0,0]]],2:[['spine2',[-.27,.0,.0],[0,1,0]]]},
split:{0:[['shinR',[.08,.05,0],[1,-.3,0]]],2:[['pelvis',[.1,.1,-.45],[0,1,0]]]},fsplit:{0:[['footR',[.04,.3,0],[1,0,0]]],1:[['footR',[.1,.28,0],[-1,0,0]],['footL',[-.1,.25,0],[1,0,0]]]},
cross:{0:[['farmR',[.06,.14,-.05],[0,0,-1]]]},er:{0:[['handR',[-.04,.06,.1],[0,1,0]]]},fly:{1:[['shinR',[0,.06,.08],[0,1,0],1]],2:[['shinR',[0,.38,.05],[0,-1,0],1]]},
pan:{0:[['spine2',[.3,.38,-.1],[1,-.45,0]]]},tri:{0:[['spine1',[0,.3,.5],[-.35,-1,0]]],1:[['footR',[.1,.16,.12],[0,0,-1],1]]},horse:{0:[['pelvis',[.25,.3,0],[0,-1,0]]],2:[['pelvis',[.25,.08,0],[0,1,0]]]}};
const mirror=p=>{const o={};for(const k in p){let a=p[k],n=/^R./.test(k)?'L'+k.slice(1):/^L./.test(k)?'R'+k.slice(1):k;if(k==='pel')a=[a[0],a[1],-a[2]];else if(k==='pr'||k==='sp')a=[a[0],-a[1],-a[2]];else if(Array.isArray(a))a=[a[0],a[1],-a[2]];else if(k==='tw'||k==='hr'||k==='hy')a=-a;o[n]=a}return o};
const D=Math.PI/180,eu=a=>new THREE.Quaternion().setFromEuler(new THREE.Euler(a[2]*D,a[1]*D,-a[0]*D,'YZX'));
// Frame whose -y runs along the bone and whose z is the joint's hinge
const frame=(dir,lat)=>{const y=dir.clone().negate().normalize(),z=lat.clone().addScaledVector(y,-lat.dot(y)).normalize(),x=new V3().crossVectors(y,z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))};
let J,LEN,REST;
function torso(p){
 const q0=eu(p.pr).multiply(axq(0,1,0,(p.tw||0)*D)),h=eu(p.sp.map(a=>a/2)),q1=q0.clone().multiply(h),q2=q1.clone().multiply(h),at=(o,q,a,b)=>v(b).sub(v(a)).applyQuaternion(q).add(o);
 const o0=v(p.pel),o1=at(o0,q0,J.pelvis,J.spine1),o2=at(o1,q1,J.spine1,J.spine2),hq=eu([p.hd/2,(p.hy||0)/2,(p.hr||0)/2]),q3=q2.clone().multiply(hq),o3=at(o2,q2,J.spine2,J.neck),q4=q3.clone().multiply(hq),o4=at(o3,q3,J.neck,J.head);
 const sd=(a,s)=>[a[0],a[1],s*a[2]],sh=s=>at(o2,q2,J.spine2,sd(J.sh,s)),hip=s=>at(o0,q0,J.pelvis,sd(J.hip,s)),cl=s=>at(o2,q2,J.spine2,sd(J.clav,s));
 return{q0,q1,q2,q3,q4,o0,o1,o2,o3,o4,sh,hip,cl}}
const hang=(t,s)=>t.sh(s).add(new V3(.06,-.48,s*.07));
function ik(a,b,pole,l1,l2){const d=b.clone().sub(a),L=d.length(),c=Math.min(L,(l1+l2)*.9995),n=d.normalize(),x=(l1*l1-l2*l2+c*c)/(2*c),h=Math.sqrt(Math.max(0,l1*l1-x*x)),pp=pole.clone().addScaledVector(n,-pole.dot(n)).normalize();
 const mid=a.clone().addScaledVector(n,x).addScaledVector(pp,h);return{mid,end:a.clone().addScaledVector(n,c),n,pp,over:L-c}}
const QI=q=>q.clone().invert(),turn=(a,b)=>new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(),b.clone().normalize()),axq=(x,y,z,a)=>new THREE.Quaternion().setFromAxisAngle(new V3(x,y,z),a);
const TWIST=.3;
// Pose -> position and rotation for every bone
function solve(p){
 const t=torso(p),o={pelvis:[t.o0,t.q0],spine1:[t.o1,t.q1],spine2:[t.o2,t.q2],neck:[t.o3,t.q3],head:[t.o4,t.q4]};let over=0;
 for(const[S,s]of[['R',1],['L',-1]]){const R=REST[S],put=(name,pos,q)=>o[name+S]=[pos,q];
  const f=v(p[S+'f']).normalize(),T=v(p[S+'F']).addScaledVector(new V3(-f.y,Math.hypot(f.x,f.z),0).normalize(),J.an[1]-.08);
  const k=ik(t.hip(s),T,v(p[S+'K']),LEN.thigh,LEN.shin),lat=new V3().crossVectors(k.n,k.pp),h=t.hip(s),td=k.mid.clone().sub(h);over=Math.max(over,k.over);
  const tq=frame(td,lat),sw=t.q0.clone().multiply(turn(R.thighDir,td.clone().applyQuaternion(QI(t.q0))));
  put('tswg',h,sw.multiply(R.thigh));put('thigh',h,tq);put('shin',k.mid,frame(k.end.clone().sub(k.mid),lat));
  const flat=p[S+'F'][1]<.1&&Math.abs(f.y)<.5&&f.x>0,fz=(flat?new V3(-f.z,0,f.x):lat.clone()).addScaledVector(f,-lat.dot(f)*(flat?0:1)).normalize(),fy=new V3().crossVectors(fz,f),fq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f,fy,fz));
  put('foot',k.end,fq);const bend=f.y<-.15&&p[S+'F'][1]<.18?Math.min(1,Math.asin(Math.min(1,-f.y))):0;
  put('toes',R.ball.clone().applyQuaternion(fq).add(k.end),fq.clone().multiply(axq(0,0,1,bend)));
  const H=p[S+'H']?v(p[S+'H']):hang(t,s),sh=t.sh(s),up=Math.max(0,H.clone().sub(sh).normalize().applyQuaternion(QI(t.q2)).y);
  sh.add(new V3(0,up*.06,-s*up*.03).applyQuaternion(t.q2));
  const cl=t.cl(s);put('clav',cl,t.q2.clone().multiply(turn(R.clavDir,sh.clone().sub(cl).applyQuaternion(QI(t.q2)))));
  const a=ik(sh,H,v(p[S+'E']),LEN.uarm,LEN.farm),al=new V3().crossVectors(a.pp,a.n),ad=a.mid.clone().sub(sh),fd=a.end.clone().sub(a.mid),Q=o['clav'+S][1];over=Math.max(over,a.over);
  // The top of the arm takes part of the turn, so a sleeve does not wring like a cloth where the whole turn would otherwise sit
  const uq=frame(ad,al);put('uswg',sh,Q.clone().multiply(turn(R.uarmDir,ad.clone().applyQuaternion(QI(Q)))).multiply(R.uarm).slerp(uq,TWIST));put('uarm',sh,uq);
  const fq0=frame(fd,al),nat=fq0.clone().multiply(R.wrist);put('farm',a.mid,fq0);
  const hq=p[S+'d']||p[S+'p']?frame(p[S+'d']?v(p[S+'d']):fd,p[S+'p']?v(p[S+'p']).multiplyScalar(-s):al):nat;put('hand',a.end,hq);
  // The forearm turns with the hand: keep only the part of the hand's rotation that is about the forearm
  const dq=hq.clone().multiply(QI(nat)),ax=fd.clone().normalize(),dt=dq.x*ax.x+dq.y*ax.y+dq.z*ax.z,tw=Math.hypot(dt,dq.w)<1e-4?new THREE.Quaternion():new THREE.Quaternion(ax.x*dt,ax.y*dt,ax.z*dt,dq.w).normalize();put('ftws',a.mid,tw.multiply(fq0));
  const g=(p[S+'g']??p.g??.22),f1=R.f1.clone().applyQuaternion(hq).add(a.end),q1=hq.clone().multiply(axq(1,0,0,s*g*1.35));put('fina',f1,q1);put('finb',R.f2.clone().sub(R.f1).applyQuaternion(q1).add(f1),q1.clone().multiply(axq(1,0,0,s*g*1.75)))}
 return{o,over}}
// Where a held bar sits in the palm
const grip=(o,S)=>{const[p,q]=o['hand'+S];return new V3(0,-.088,S==='R'?-.03:.03).applyQuaternion(q).add(p)};
// Blend two poses. Hands and feet that travel far move on an arc round the joint.
function blend(A,B,m){const o={};for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const a=A[k]??B[k],b=B[k]??A[k];o[k]=Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*m):a+(b-a)*m}
 const tA=torso(A),tB=torso(B),t=torso(o);
 for(const[S,s]of[['R',1],['L',-1]])for(const[K,j]of[['H','sh'],['F','hip']]){const k=S+K;if(K==='H'&&!A[k]&&!B[k])continue;const a=A[k]?v(A[k]):hang(tA,s),b=B[k]?v(B[k]):hang(tB,s);if(a.distanceTo(b)<.22)continue;
  const ra=a.sub(tA[j](s)),rb=b.sub(tB[j](s)),la=ra.length(),lb=rb.length(),q=new THREE.Quaternion().setFromUnitVectors(ra.clone().normalize(),rb.normalize()),r=ra.normalize().applyQuaternion(new THREE.Quaternion().slerp(q,m)).multiplyScalar(la+(lb-la)*m).add(t[j](s));const low=Math.min((A[k]||B[k])[1],(B[k]||A[k])[1]);o[k]=[r.x,K==='H'&&low<.1?Math.max(low,r.y):r.y,r.z]}
 return o}
const pose=(id,left)=>{const x=X[id],a={...stand,...x.c,...x.a},b={...stand,...x.c,...x.b};return left?[mirror(a),mirror(b)]:[a,b]};

// Mesh: one vertex buffer holding skin, eyes, lashes, shirt and shorts (attribute kind 0-4)
const un=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const IX=un(M.ix,Uint8Array),WT=un(M.wt,Uint8Array),TRI=un(M.tri,Uint16Array),PT=M.parts,n0=IX.length/4,nc=PT.cloth.v[1],c0=PT.cloth.v[0],n=n0+nc,nSkin=PT.skin.v[1];
const sst=(x,a,b)=>THREE.MathUtils.smoothstep(x,a,b),along=(p,a,b)=>{let t=0,l=0;for(let i=0;i<3;i++){const d=b[i]-a[i];t+=(p[i]-a[i])*d;l+=d*d}return t/l};
// Cloth points that touch each other. Sharing their bone weights stops a deep fold from tearing the cloth into spikes.
const NEAR=Array.from({length:nc},()=>new Set());{const[a,b]=PT.cloth.tri;for(let i=a;i<a+b;i+=3)for(const[x,y]of[[0,1],[1,2],[2,0]]){const p=TRI[i+x]-c0,q=TRI[i+y]-c0;NEAR[p].add(q);NEAR[q].add(p)}NEAR.forEach((s,i)=>{if(!s.size)s.add(i);NEAR[i]=[...s]});
 const B=M.bones.length;let W=new Float32Array(nc*B);for(let i=0;i<nc;i++)for(let k=0;k<4;k++)W[i*B+IX[(c0+i)*4+k]]+=WT[(c0+i)*4+k]/255;
 for(let pass=0;pass<3;pass++){const Q=W.slice();for(let i=0;i<nc;i++)for(let b=0;b<B;b++){let s=0;for(const j of NEAR[i])s+=Q[j*B+b];W[i*B+b]=Q[i*B+b]*.4+s/NEAR[i].length*.6}}
 for(let i=0;i<nc;i++){const o=[...W.subarray(i*B,i*B+B)].map((w,b)=>[w,b]).sort((a,b)=>b[0]-a[0]).slice(0,4),sum=o.reduce((s,x)=>s+x[0],0);let left=255;o.forEach(([w,b],k)=>{const v=k===3?left:Math.min(left,Math.round(w/sum*255));left-=v;IX[(c0+i)*4+k]=b;WT[(c0+i)*4+k]=v})}}
const COLLAR=.006,SLOPE=.016,NARROW=.018;
// How far inside each garment a point is, in metres (negative = outside). Same sums as in the shader.
// The third part is the sleeve. It lets go of the trunk, which below the armpit can be wider than the shoulders.
const shirtIn=(p,J)=>Math.min(p[1]-J.hip[1],J.neck[1]+J.collar-(p[0]-J.neck[0])*.42-p[1],(.56-along([p[0],p[1],Math.abs(p[2])],J.sh,J.el))*.25+Math.max(0,J.sh[2]+.02-Math.abs(p[2]),Math.min(J.sh[1]-.2-p[1],J.sh[2]+.1-Math.abs(p[2])))*4);
const shortsIn=(p,J)=>Math.min(J.hip[1]+.13-p[1],(.58-along([p[0],p[1],Math.abs(p[2])],J.hip,J.kn))*.42,.3-Math.abs(p[2]));
const hairY=[[-.17,-.075],[-.125,-.06],[-.112,-.03],[-.106,-.005],[-.08,-.004],[-.068,-.014],[-.057,-.005],[-.05,.03],[-.03,.05],[-.01,.062],[.05,.07]];
const hairIn=(p,J)=>{const x=p[0]-J.eye[0],y=p[1]-J.eye[1];let i=1;while(i<hairY.length-1&&x>hairY[i][0])i++;const[a,b]=hairY[i-1],[c,d]=hairY[i];return y-(b+(d-b)*Math.max(0,Math.min(1,(x-a)/(c-a))))};
function make(who){
 const{J:J0,pos:raw}=M[who],J={...J0,collar:who==='woman'?COLLAR:-.012},r=un(raw,Int16Array),fem=who==='woman',P=new Float32Array(n*3),base=new Float32Array(n*3),kind=new Float32Array(n),ix=new Uint8Array(n*4),wt=new Uint8Array(n*4);
 for(let i=0;i<n;i++){const j=i<n0?i:c0+i-n0;for(let k=0;k<3;k++)base[i*3+k]=P[i*3+k]=r[j*3+k]/16000;for(let k=0;k<4;k++){ix[i*4+k]=IX[j*4+k];wt[i*4+k]=WT[j*4+k]}kind[i]=i<nSkin?0:i<PT.lashes.v[0]?1:i<c0?2:i<n0?3:4}
 if(fem){const arm=M.bones.map(b=>/^(uswg|uarm|farm|ftws|hand|fin)/.test(b)?1:/^clav/.test(b)?.6:0);for(let i=0;i<n;i++){let w=0;for(let k=0;k<4;k++)w+=arm[ix[i*4+k]]*wt[i*4+k]/255;if(w){base[i*3+1]=P[i*3+1]-=SLOPE*w;base[i*3+2]=P[i*3+2]-=Math.sign(P[i*3+2])*NARROW*w}}
  for(const k of['sh','el','wr','f1','f2','tip','index','pinky'])J[k]=[J[k][0],J[k][1]-SLOPE,J[k][2]-NARROW]}
 const at=i=>[base[i*3],base[i*3+1],base[i*3+2]],idx=[],ct=PT.cloth.tri;
 const tri=(a,b,c,d,f)=>{for(let i=a;i<a+b;i+=3){const t=[TRI[i],TRI[i+1],TRI[i+2]];if(t.some(x=>f(at(x))))idx.push(t[0]+c,t[1]+c,t[2]+c)}};
 const all=new THREE.BufferGeometry();all.setAttribute('position',new THREE.BufferAttribute(base,3));all.setIndex([...TRI,...[...TRI.subarray(ct[0],ct[0]+ct[1])].map(x=>x+nc)]);all.computeVertexNormals();const N=all.attributes.normal.array;
 tri(0,PT.skin.tri[1],0,0,p=>shirtIn(p,J)<.05&&shortsIn(p,J)<.13);tri(PT.eyes.tri[0],PT.eyes.tri[1],0,0,()=>true);tri(ct[0],ct[1],0,0,p=>shirtIn(p,J)>-.004);tri(ct[0],ct[1],nc,0,p=>shortsIn(p,J)>-.004);
 for(let i=0;i<nSkin;i++){const p=at(i),dx=p[0]-J.eye[0],dy=p[1]-J.eye[1];if(dy<-.1||Math.abs(p[2])>(fem?.073:.071)&&dx>-.12&&dx<-.06&&dy<.01)continue;const d=sst(hairIn(p,J),-.002,.02)*(.004+sst(dy,.02,.085)*(fem?.007:.014));for(let k=0;k<3;k++)P[i*3+k]+=N[i*3+k]*d}
 for(let i=c0;i<n;i++){const p=at(i),m=[p[0],p[1],Math.abs(p[2])],s=Math.sign(p[2])||1;let d;
  if(kind[i]===3){const a=sst(along(m,J.sh,J.el),.1,.56),b=sst(p[1],J.hip[1]-.02,J.hip[1]+.08)*(1-sst(p[1],J.spine2[1],J.sh[1]));const hem=1-sst(p[1],J.hip[1]+.02,J.hip[1]+.17);d=fem?.006+a*.006+b*.005+hem*.01:.008+a*.003+b*.013;d*=.25+.75*sst(J.neck[1]+J.collar-(p[0]-J.neck[0])*.42-p[1],0,.045)}
  else{const a=sst(along(m,J.hip,J.kn),-.1,.58),inner=N[i*3+2]*s<0?1+N[i*3+2]*s*.6:1;d=(fem?.005+a*.011:.007+a*.021)*inner}
  for(let k=0;k<3;k++)P[i*3+k]+=N[i*3+k]*d}
 // Cloth hangs over the body rather than copying every dip, so fill the dips. It never moves closer to the skin than it started.
 const OUT=new Float32Array(n);for(let i=c0;i<n;i++)for(let a=0;a<3;a++)OUT[i]+=(P[i*3+a]-base[i*3+a])*N[i*3+a];
 for(let pass=0;pass<8;pass++)for(const o of[0,nc]){const Q=P.slice((c0+o)*3,(c0+o+nc)*3);for(let i=0;i<nc;i++){const k=c0+o+i,w=.6*sst((o?shortsIn:shirtIn)(at(k),J),.035,.09);if(w)for(let a=0;a<3;a++){let s=0;for(const j of NEAR[i])s+=Q[j*3+a];P[k*3+a]+=(s/NEAR[i].length-Q[i*3+a])*w}let d=OUT[k];for(let a=0;a<3;a++)d-=(P[k*3+a]-base[k*3+a])*N[k*3+a];if(d>0)for(let a=0;a<3;a++)P[k*3+a]+=N[k*3+a]*d}}
 const g=new THREE.BufferGeometry(),A=(k,a,s,nn)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,nn));A('position',P,3);A('rest',base,3);A('kind',kind,1);A('skinIndex',ix,4);A('skinWeight',wt,4,true);g.setIndex(idx);
 const cn=new THREE.BufferGeometry();cn.setAttribute('position',new THREE.BufferAttribute(P,3));cn.setIndex(all.index);cn.computeVertexNormals();A('normal',cn.attributes.normal.array,3);g.setAttribute('hot',new THREE.BufferAttribute(new Float32Array(n*4),4));
 // Joint directions in the modelling pose
 const REST={},bind={};for(const k of['pelvis','spine1','spine2','neck','head'])bind[k]=[v(J[k]),new THREE.Quaternion()];
 for(const[S,s]of[['R',1],['L',-1]]){const q=a=>new V3(a[0],a[1],a[2]*s),d=(a,b)=>q(J[b]).sub(q(J[a])),R=REST[S]={},fwd=d('an','toe').setY(0).normalize();
  R.thighDir=d('hip','kn').normalize();const lt=new V3().crossVectors(d('hip','an'),fwd).normalize();R.thigh=frame(R.thighDir,lt);const sh=frame(d('kn','an'),lt),fz=new V3().crossVectors(fwd,UP),fq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(fwd,UP,fz));
  R.ball=d('an','ball').applyQuaternion(QI(fq));R.clavDir=d('clav','sh').normalize();R.uarmDir=d('sh','el').normalize();const w=d('sh','wr').normalize(),e=d('sh','el'),pp=e.addScaledVector(w,-e.dot(w)).normalize(),al=new V3().crossVectors(pp,w);R.uarm=frame(R.uarmDir,al);const fa=frame(d('el','wr'),al);
  const back=new V3().crossVectors(d('wr','index'),d('wr','pinky')).normalize();if(back.y<0)back.negate();const hq=frame(d('wr','f1'),back.multiplyScalar(s));R.wrist=QI(fa).multiply(hq);R.f1=d('wr','f1').applyQuaternion(QI(hq));R.f2=d('wr','f2').applyQuaternion(QI(hq));
  Object.assign(bind,{['tswg'+S]:[q(J.hip),R.thigh],['thigh'+S]:[q(J.hip),R.thigh],['shin'+S]:[q(J.kn),sh],['foot'+S]:[q(J.an),fq],['toes'+S]:[q(J.ball),fq],['clav'+S]:[q(J.clav),new THREE.Quaternion()],['uswg'+S]:[q(J.sh),R.uarm],['uarm'+S]:[q(J.sh),R.uarm],['farm'+S]:[q(J.el),fa],['ftws'+S]:[q(J.el),fa],['hand'+S]:[q(J.wr),hq],['fina'+S]:[q(J.f1),hq],['finb'+S]:[q(J.f2),hq]})}
 const dist=(a,b)=>v(J[a]).distanceTo(v(J[b]));
 return{J,REST,bind,g,N,base,fem,LEN:{thigh:dist('hip','kn'),shin:dist('kn','an'),uarm:dist('sh','el'),farm:dist('el','wr')}}}
const G=c=>'vec3('+new THREE.Color(c).toArray().map(x=>x.toFixed(4)).join()+')';
const HL=hairY.slice(1).map((b,i)=>{const[x,y]=hairY[i],F=n=>'('+n.toFixed(4)+')';return 'if(x>'+F(x)+')r=mix('+F(y)+','+F(b[1])+',clamp((x-'+F(x)+')/'+F(b[0]-x)+',0.,1.));'}).join('');
// Flat colours with one soft shadow tone, painted per pixel from the unposed position
const PAINT=`
uniform vec3 uEye,uHip,uKn,uSh,uEl,uNeck,uShirt,uShorts,uSkin,uHair;uniform float uFem,uCollar;
float along(vec3 p,vec3 a,vec3 b){vec3 d=b-a;return dot(p-a,d)/dot(d,d);}
float shirtIn(vec3 p){vec3 m=vec3(p.xy,abs(p.z));return min(min(p.y-uHip.y+.0,uNeck.y+uCollar-(p.x-uNeck.x)*.42-p.y),(.56-along(m,uSh,uEl))*.25+max(0.,max(uSh.z+.02-m.z,min(uSh.y-.2-p.y,uSh.z+.1-m.z)))*4.);}
float shortsIn(vec3 p){vec3 m=vec3(p.xy,abs(p.z));return min(min(uHip.y+.13-p.y,(.58-along(m,uHip,uKn))*.42),.3-m.z);}
float cut(float d){float w=fwidth(d)+1e-5;return smoothstep(-w,w,d);}
float hairline(float x){float r=(${hairY[0][1]});${HL}return r;}
vec3 look(vec3 p,float kind){vec3 e=vec3(p.x-uEye.x,p.y-uEye.y,abs(p.z));
 if(kind>2.5){bool sh=kind<3.5;if((sh?shirtIn(p):shortsIn(p))<0.||!sh&&shirtIn(p)>.045)discard;vec3 c=sh?uShirt:uShorts;return gl_FrontFacing?c:c*.7;}
 if(!gl_FrontFacing)discard;
 if(kind>.5){vec2 q=vec2(e.z-uEye.z,e.y);return mix(vec3(.93),uHair*.5,cut(.0068-length(q)));}
 if(shirtIn(p)>.035||shortsIn(p)>.11)discard;
 vec3 c=uSkin;
 if(p.y>uEye.y-.16&&e.x>-.24&&e.z<.12){
  if(e.x>-.045){float my=e.y+.073-e.z*e.z*2.;c=mix(c,uSkin*vec3(.8,.5,.48),cut(.0034-abs(my))*cut(.021-e.z));
   float by=e.y-mix(.0165,.0205,uFem)+pow(abs(e.z-.033),2.)*11.-.0015;c=mix(c,uHair,cut(mix(.0036,.0024,uFem)-abs(by))*cut(.019-abs(e.z-.034)));}
  bool ear=e.z>mix(.071,.073,uFem)&&e.x>-.12&&e.x<-.06&&e.y<.006;if(!ear)c=mix(c,uHair,cut(e.y-hairline(e.x)));}
 return c;}`;
const uni={uC:{value:0},uS:{value:0},uW:{value:0},uT:{value:0},uFem:{value:0},uCollar:{value:0}};for(const k of['uEye','uHip','uKn','uSh','uEl','uNeck'])uni[k]={value:new V3()};for(const k of['uShirt','uShorts','uSkin','uHair'])uni[k]={value:new THREE.Color()};
const TONE='float lit=smoothstep(-.03,.03,dot(normalize(vN),vec3(.3,.78,.55))-.12);diffuseColor.rgb*=mix(vec3(.84,.82,.88),vec3(1.),lit);';
const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false});
mat.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 hot;attribute vec3 rest;attribute float kind;varying vec4 vHot;varying vec3 vRest,vN;varying float vK;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHot=hot;vRest=rest;vK=kind;vN=transformedNormal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vHot;varying vec3 vRest,vN;varying float vK;uniform float uS,uW,uT,uC;'+PAINT)
 .replace('#include <color_fragment>','diffuseColor.rgb=look(vRest,vK);'+TONE+`
 float a=abs(vHot.z-.5)*2.,o1=step(.55,sin((a*2.2-uT*.9)*6.283)),i1=step(.55,sin((a*2.2+uT*1.3)*6.283));vec3 blue=mix(vec3(.1,.5,.85),vec3(.55,.85,1.),i1);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(vec3(1.,.42,.1),vec3(1.,.72,.25),o1),blue,uC),step(.35,vHot.x*clamp(uS,0.,1.)));
 diffuseColor.rgb=mix(diffuseColor.rgb,blue,step(.35,vHot.y*clamp(uW,0.,1.)));`)};
const flat=(color,o)=>{const m=new THREE.MeshBasicMaterial({color,toneMapped:false,...o});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvN=normalMatrix*normal;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vN;').replace('#include <color_fragment>',TONE)};return m};
const mesh=new THREE.SkinnedMesh(new THREE.BufferGeometry(),mat);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;
const bones=M.bones.map(name=>{const b=new THREE.Bone();b.name=name;return b}),by=Object.fromEntries(bones.map(b=>[b.name,b]));
const put=o=>{for(const k in o){by[k].position.copy(o[k][0]);by[k].quaternion.copy(o[k][1])}};
const bun=new THREE.Mesh(new THREE.SphereGeometry(.04,28,20),flat(0));bun.castShadow=true;by.head.add(bun);
const bunAt=new V3(),restBun=()=>{const w=bunAt.clone().applyQuaternion(by.head.quaternion).add(by.head.position);w.y=Math.max(w.y,.044);bun.position.copy(w.sub(by.head.position).applyQuaternion(by.head.quaternion.clone().invert()))};
const figure=new THREE.Group();figure.add(...bones,mesh);
const LOOKS={man:{uSkin:'#dca184',uHair:'#2b2230'},woman:{uSkin:'#c98a68',uHair:'#4a2a22'}};
// Backdrop, shirt and shorts for each picture, so a list of them reads as a set
const SETS=[['#f7c3a3','#d9633f','#3b3f63'],['#8fbf9f','#f4c95d','#2f4858'],['#33508c','#f2efe9','#e08a5b'],['#bfd9de','#5f6bb5','#2f3159'],['#a63f3c','#f3d9b1','#2f2b3a'],['#cfdc9a','#3d7ea6','#26415a'],['#0f5c55','#f2a65a','#e9ecdf'],['#f3c34b','#3a6b5c','#343a4f'],['#c9b8e8','#7a3e8e','#38305c'],['#e6b98a','#2f7f79','#4a3350']];
// like = the picture whose clothes and backdrop this one shares
const setOf=id=>SETS[Object.keys(X).indexOf(X[id]?.like||id)%SETS.length];
const made={};let who=null,nor,pos,hot;
function person(k){if(who===k)return;who=k;const m=made[k]??=make(k);({J,REST,LEN}=m);nor=m.N;pos=m.base;hot=m.g.attributes.hot;
 put(m.bind);by.spine2.scale.set(1,1,1);figure.updateMatrixWorld(true);mesh.geometry=m.g;mesh.bind(new THREE.Skeleton(bones),new THREE.Matrix4());
 bun.visible=m.fem;bunAt.copy(v(J.eye)).add(new V3(-.2,.045,-J.eye[2])).sub(v(J.head));bun.position.copy(bunAt);bun.scale.set(.85,1,1.05);
 const[e,h,kn,s,el,nk]=[J.eye,J.hip,J.kn,J.sh,J.el,J.neck];uni.uEye.value.set(...e);uni.uHip.value.set(...h);uni.uKn.value.set(...kn);uni.uSh.value.set(...s);uni.uEl.value.set(...el);uni.uNeck.value.set(...nk);uni.uFem.value=+m.fem;uni.uCollar.value=J.collar;for(const c in LOOKS[k])uni[c].value.set(LOOKS[k][c]);bun.material.color.set(LOOKS[k].uHair)}
// Muscle paths are drawn on a simple upright body, then moved onto the real one and pulled to its surface
const paths={};
function pathOn(key){const id=who+key;if(paths[id])return paths[id];const[,path,,dir]=MU[key],L=(a,b,t)=>a+(b-a)*t;
 return paths[id]=path.map(p=>{let q;if(key==='fore'){const t=Math.min(1.1,Math.hypot(1.21-p[1],p[2]-.385)/.25);q=J.el.map((x,i)=>L(x,J.wr[i],t))}
  else if(p[1]<.9){const[a,b,t]=p[1]>.495?[J.hip,J.kn,(.925-p[1])/.43]:[J.kn,J.an,(.495-p[1])/.415],c=a.map((x,i)=>L(x,b[i],t));q=[c[0]+p[0],c[1],c[2]+p[2]-.095]}
  else{const t=(p[1]-.925)/.49;q=[p[0]+L(J.hip[0],J.sh[0]+.01,Math.max(0,Math.min(1,t))),L(J.hip[1],J.sh[1],t),p[2]*(p[2]>.13?J.sh[2]/.18:1)]}
  const dl=Math.hypot(...dir);if(dl){let best=9,at=q;for(let i=0;i<nSkin;i++){const x=pos[i*3]-q[0],y=pos[i*3+1]-q[1],z=pos[i*3+2]-q[2],d=x*x+y*y+z*z;if(d<best&&(nor[i*3]*dir[0]+nor[i*3+1]*dir[1]+nor[i*3+2]*dir[2])/dl>.35){best=d;at=[pos[i*3],pos[i*3+1],pos[i*3+2]]}}q=at}return q})}
person('man');
// Paint the muscles for one exercise. Returns label anchors.
function paint(id,left){const a=hot.array;a.fill(0);const marks=[],w=WORK[stem(id)]||{};
 for(const[kind,list]of[[0,w.s||[]],[1,w.w||[]]])for(const e of list){const[k,sd]=e.split(':'),[name,,r,dir,bone]=MU[k],path=pathOn(k),near=left?-1:1,sides=sd==='b'?[near,-near]:[sd==='n'?near:-near];
  for(const s of sides){const P=path.map(p=>[p[0],p[1],p[2]*s]),g=[];let L=0;for(let i=1;i<P.length;i++){const l=Math.hypot(...P[i].map((c,j)=>c-P[i-1][j]));g.push([L,l]);L+=l}
   for(let i=0;i<n;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];if(z*s<-.012)continue;let bd=9,bt=0;for(let j=0;j<g.length;j++){const A=P[j],B=P[j+1],ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],t=Math.max(0,Math.min(1,((x-A[0])*ux+(y-A[1])*uy+(z-A[2])*uz)/(g[j][1]*g[j][1]))),d=Math.hypot(x-A[0]-ux*t,y-A[1]-uy*t,z-A[2]-uz*t);if(d<bd){bd=d;bt=(g[j][0]+t*g[j][1])/L}}
    if(bd>r*1.1)continue;const u=dir[0]||dir[1]||dir[2]?nor[i*3]*dir[0]+nor[i*3+1]*dir[1]+nor[i*3+2]*dir[2]*s:1,f=THREE.MathUtils.smoothstep(r*1.1-bd,0,r*.5)*THREE.MathUtils.smoothstep(u,-.45,.1);if(f>a[i*4+kind]){a[i*4+kind]=f;a[i*4+2]=bt}}
   if(s===sides[0]){const c=P[1],bn=by[bone]?bone:bone+(s>0?'R':'L'),inv=mesh.skeleton.boneInverses[bones.indexOf(by[bn])];marks.push({name,kind,bone:by[bn],local:v(c).applyMatrix4(inv)})}}}
 hot.needsUpdate=true;return marks}

// Stage: one renderer moved between the places that show it
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,30);scene.add(figure,new THREE.HemisphereLight(0xffffff,0x6b78b8,1.5));
const key=new THREE.DirectionalLight(0xfff1e0,2.9);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=3;Object.assign(key.shadow.camera,{left:-1.7,right:1.7,top:2.2,bottom:-1.2,near:.5,far:9});key.shadow.bias=-.0006;key.shadow.normalBias=.012;scene.add(key,key.target);
// The ground: one flat band that always runs across the picture
const band=new THREE.Group(),ground=new THREE.Mesh(new THREE.PlaneGeometry(60,30).rotateX(-Math.PI/2).translate(0,0,14.1),new THREE.MeshBasicMaterial({color:0x1b1b2e,transparent:true,opacity:.2,depthWrite:false})),shade=new THREE.Mesh(ground.geometry,new THREE.ShadowMaterial({color:0x1b1b2e,opacity:.16}));ground.renderOrder=-3;shade.renderOrder=-1;shade.receiveShadow=true;band.add(ground,shade);scene.add(band);
const yoga=(()=>{const w=.68,l=1.9,r=.03,s=new THREE.Shape();s.moveTo(-l/2+r,-w/2);s.lineTo(l/2-r,-w/2);s.quadraticCurveTo(l/2,-w/2,l/2,-w/2+r);s.lineTo(l/2,w/2-r);s.quadraticCurveTo(l/2,w/2,l/2-r,w/2);s.lineTo(-l/2+r,w/2);s.quadraticCurveTo(-l/2,w/2,-l/2,w/2-r);s.lineTo(-l/2,-w/2+r);s.quadraticCurveTo(-l/2,-w/2,-l/2+r,-w/2);
 const g=new THREE.ExtrudeGeometry(s,{depth:.006,bevelEnabled:false}),m=new THREE.Mesh(g,flat(0xffffff,{transparent:true,opacity:.55}));m.rotation.x=-Math.PI/2;m.position.y=-.005;m.renderOrder=-2;scene.add(m);return m})();
const props=new THREE.Group();scene.add(props);const wood=flat(0xf3e7d3),iron=flat(0x343a4f),soft=flat(0xf0c9bd),webbing=flat(0x343a4f,{side:THREE.DoubleSide}),glass=flat(0xffffff,{transparent:true,opacity:.35});
// A box with its corners and faces rounded off
const pillow=(a,b,c)=>{const g=new THREE.SphereGeometry(1,40,24),p=g.attributes.position,f=(x,k)=>Math.sign(x)*Math.abs(x)**k;for(let i=0;i<p.count;i++)p.setXYZ(i,f(p.getX(i),.4)*a/2,f(p.getY(i),.62)*b/2,f(p.getZ(i),.4)*c/2);g.computeVertexNormals();return g};
const dumbbell=()=>{const g=new THREE.Group();g.add(rod(.16,.014,iron));for(const e of[-1,1]){const h=rod(.045,.042,iron);h.position.y=e*.085;g.add(h)}return g},swap=s=>s.replace(/[RL]$/,c=>c==='R'?'L':'R');
const rod=(l,r,m)=>{const g=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,20),m);g.castShadow=true;return g};
const arrows=[0,1].map(()=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({depthTest:false,transparent:true,toneMapped:false}),a=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.17,14),m),b=new THREE.Mesh(new THREE.ConeGeometry(.042,.085,20),m);a.position.y=.085;b.position.y=.21;a.renderOrder=b.renderOrder=9;g.add(a,b);g.visible=false;g.m=m;scene.add(g);return g});
function point(o,ph,push,time){let L=ph==null?[]:(AR[stem(S.id)]||{})[ph]||[];L=L.flatMap(a=>a[3]?[a,[a[0].replace(/R$/,'L'),[a[1][0],a[1][1],-a[1][2]],[a[2][0],a[2][1],-a[2][2]]]]:[a]);const k=S.left?-1:1;
 arrows.forEach((g,i)=>{const a=L[i];g.visible=!!a;if(!a)return;let b=a[0];if(S.left)b=b.replace(/[RL]$/,c=>c==='R'?'L':'R');const d=new V3(a[2][0],a[2][1],a[2][2]*k).normalize();g.position.copy(o[b][0]).add(new V3(a[1][0],a[1][1],a[1][2]*k)).addScaledVector(d,Math.sin(time*5)*.02);g.quaternion.setFromUnitVectors(UP,d);g.m.color.set(push?0x6fe0ff:0xffb02e)})}
let S={id:null},spin=[0,0],last=null;
// plain = pale clothes, so the muscle colours stand out
function set(id,left=false,plain=false){
 if(S.id===id&&S.left===left&&S.plain===plain)return;const wear=plain?[0,'#efece4','#c4c8d4']:setOf(id);uni.uShirt.value.set(wear[1]);uni.uShorts.value.set(wear[2]);S={id,left,plain,p:pose(id,left),x:X[id],marks:paint(id,left),live:[]};const s=left?-1:1;
 props.children.slice().forEach(c=>{props.remove(c);c.traverse(o=>o.geometry?.dispose())});
 yoga.visible=!S.x.top&&!S.x.mat;
 for(const q of S.x.props){let g;if(q.t==='box'){const wall=q.s[1]>.8&&q.s[2]>.8;g=new THREE.Mesh(new THREE.BoxGeometry(...q.s),wall?glass:wood);g.castShadow=!wall;g.receiveShadow=true;g.position.set(q.p[0],q.p[1],q.p[2]*s)}
  else if(q.t==='bar'){g=rod(q.l,.016,iron);g.rotation.x=Math.PI/2;g.position.set(...q.p)}
  else if(q.t==='stick'){g=rod(1.15,.012,iron);S.live.push(o=>{const a=grip(o,'R'),b=grip(o,'L'),r=left?b:a,l=left?a:b,d=l.clone().sub(r).normalize();g.position.copy(r).addScaledVector(d,.3);g.quaternion.setFromUnitVectors(UP,d)})}
  else if(q.t==='db'){g=dumbbell();S.live.push(o=>{const h=left?swap(q.h):q.h,hq=o['hand'+h][1];g.position.copy(grip(o,h));g.quaternion.copy(hq).multiply(new THREE.Quaternion().setFromUnitVectors(UP,new V3(1,0,0)))})}
  else if(q.t==='cush'){g=new THREE.Mesh(pillow(...q.s),soft);g.castShadow=g.receiveShadow=true;g.position.set(q.p[0],q.p[1],q.p[2]*s)}
  else if(q.t==='gob'){g=dumbbell();S.live.push(o=>{const a=grip(o,'R'),b=grip(o,'L'),u=new V3(0,1,0).applyQuaternion(o.spine2[1]);g.position.copy(a).add(b).multiplyScalar(.5);g.quaternion.setFromUnitVectors(UP,u)})}
  else if(q.t==='on'){g=new THREE.Group();for(const h of q.to?['R','L']:['']){const d=dumbbell();g.add(d);d.rotation.x=Math.PI/2;S.live.push(o=>{const a=o[q.from+h][0];d.position.copy(a);if(q.to)d.position.lerp(o[q.to+h][0],q.k);d.position.y+=q.up})}}
  // h = hand, f = ball of the foot
  else if(q.t==='strap'){g=new THREE.Group();const at=(o,n)=>n[0]==='h'?grip(o,n[1]):new V3(.1,-.055,0).applyQuaternion(o['foot'+n[1]][1]).add(o['foot'+n[1]][0]);for(const l of q.l){const[a,b]=l.split('-').map(n=>left?swap(n):n),m=rod(1,.009,webbing);g.add(m);S.live.push(o=>{const A=at(o,a),d=at(o,b).sub(A);m.scale.y=d.length();m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(UP,d.normalize())})}}
  else{g=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(.085,24,16),iron),h=new THREE.Mesh(new THREE.TorusGeometry(.05,.012,10,24),iron);b.castShadow=true;b.position.y=-.13;h.position.y=-.03;h.rotation.y=Math.PI/2;g.add(b,h);S.live.push(o=>g.position.copy(grip(o,'R')).add(grip(o,'L')).multiplyScalar(.5).add(new V3(0,.0,0)))}
  props.add(g)}}
// Points the camera must keep in view, over the whole movement
function extent(){const P=[];for(const m of[0,.5,1]){const o=solve(blend(S.p[0],S.p[1],m)).o,at=(b,x,y,z)=>new V3(x,y,z).applyQuaternion(o[b][1]).add(o[b][0]);
 P.push(at('head',0,.27,0),at('head',.1,.1,0),at('head',-.1,.1,0),o.pelvis[0],o.spine2[0]);for(const s of['R','L']){P.push(o['uarm'+s][0],o['farm'+s][0],at('hand'+s,0,-.17,0));if(!S.x.top)P.push(o['shin'+s][0],at('foot'+s,.18,-.08,0),at('foot'+s,-.08,-.08,0))}}return P}
// m: 0 start, 1 full stretch. s and w: how strongly the lengthening and working muscles glow.
function draw(m,s,w,time=0,c=0,ph=null){if(!S.id)return;last=[m,s,w,time,c,ph];uni.uC.value=c;const q=blend(S.p[0],S.p[1],m),air=Math.sin(time*1.5);
 // Alive, not frozen: the chest breathes, and the body strains a little while pushing
 q.sp[0]-=air*1.3;if(c>.5){q.pr[0]+=Math.sin(time*7)*.5;q.sp[0]+=Math.sin(time*11)*.35}
 const r=solve(q);put(r.o);restBun();by.spine2.scale.set(1+air*.028,1,1+air*.016);S.live.forEach(f=>f(r.o));point(r.o,ph,c>.5,time);uni.uS.value=s;uni.uW.value=w;uni.uT.value=time||0;
 if(api.zoom){const c=r.o[api.zoom[0]][0],k=api.zoom[1];S.ext=[c.clone().addScalar(k),c.clone().addScalar(-k)]}
 if(!S.mat){const P=[];for(const m of[0,1]){const o=solve(blend(S.p[0],S.p[1],m)).o;for(const b of['pelvis','footR','footL','shinR','shinL'])P.push(o[b][0])}const r=a=>{const q=P.map(p=>p[a]);return[Math.min(...q),Math.max(...q)]},x=r('x'),z=r('z');S.mat=[(x[0]+x[1])/2,(z[0]+z[1])/2,z[1]-z[0]>x[1]-x[0]+.15]}
 yoga.position.x=S.mat[0];yoga.position.z=S.mat[1];yoga.rotation.z=S.mat[2]?Math.PI/2:0;
 S.ext??=extent();const[az,el]=S.x.cam,k=S.left?-1:1,A=(az+spin[0])*D,E=Math.max(1,Math.min(80,(S.x.high?el:Math.min(el,14)*.6)+spin[1]))*D;
 const dir=new V3(Math.sin(A)*Math.cos(E),Math.sin(E),Math.cos(A)*Math.cos(E)*k),right=new V3().crossVectors(UP,dir).normalize(),up=new V3().crossVectors(dir,right),lim=[[9,-9],[9,-9],[9,-9]];
 for(const p of S.ext)[right,up,dir].forEach((a,i)=>{const d=p.dot(a);lim[i][0]=Math.min(lim[i][0],d);lim[i][1]=Math.max(lim[i][1],d)});
 band.rotation.y=Math.atan2(dir.x,dir.z);
 const mid=lim.map(l=>(l[0]+l[1])/2),half=lim.map(l=>(l[1]-l[0])/2),tan=Math.tan(cam.fov*D/2),rad=Math.max(...S.ext.map(p=>Math.hypot(p.dot(right)-mid[0],p.dot(up)-mid[1]))),fit=(api.round?(rad+.07)/(tan*Math.min(1,cam.aspect)):Math.max((half[1]+.1)/tan,(half[0]+.1)/(tan*cam.aspect)))+half[2]*.8;
 const look=new V3().addScaledVector(right,mid[0]).addScaledVector(up,mid[1]).addScaledVector(dir,mid[2]),tx=look.x;cam.position.copy(look).addScaledVector(dir,fit);cam.lookAt(look);key.position.set(tx,0,0).addScaledVector(dir,2.2).addScaledVector(right,1.6).setY(3.6);key.target.position.set(tx,.5,0);
 renderer.render(scene,cam);return r.over}
function size(w,h,dpr){renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
const again=()=>{last&&draw(...last);api.after?.()};
let host=null;const ro=new ResizeObserver(()=>{if(host&&host.clientWidth){size(host.clientWidth,Math.max(80,host.clientHeight),Math.min(2,devicePixelRatio));again()}});
const cv=renderer.domElement;cv.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';cv.setAttribute('role','img');
function mount(el){ro.disconnect();host=el;spin=[0,0];el.append(cv);size(el.clientWidth||300,Math.max(80,el.clientHeight||200),Math.min(2,devicePixelRatio));ro.observe(el)}
let drag=null;cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!drag)return;spin[0]-=(e.clientX-drag[0])*.5*(S.left?-1:1);spin[1]+=(e.clientY-drag[1])*.25;drag=[e.clientX,e.clientY];again()});for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>drag=null);
const shots={};function shot(id,m=1,px=220){const key=[id,m,px].join();if(shots[key])return shots[key];const keep=host,was=last,o=S,sp=spin;host=null;size(px,px,1);spin=[0,0];set(id);draw(m,0,0,.3);const u=shots[key]=cv.toDataURL('image/png');last=was;spin=sp;if(o.id)set(o.id,o.left,o.plain);if(keep){host=keep;size(keep.clientWidth||300,Math.max(80,keep.clientHeight||200),Math.min(2,devicePixelRatio));again()}return u}
// Screen positions for labels, as fractions of the stage
const labels=()=>S.marks.map(k=>{k.bone.updateMatrixWorld(true);const p=k.local.clone().applyMatrix4(k.bone.matrixWorld).project(cam);return{name:k.name,kind:k.kind,x:(p.x+1)/2,y:(1-p.y)/2}});
const api={round:true,setOf,person(k){const i=S.id,l=S.left;person(k);S={id:null};for(const k in shots)delete shots[k];if(i){set(i,l);again()}},get who(){return who},set,draw,mount,shot,labels,X,canvas:cv,after:null,check(id){const[a,b]=pose(id);return[0,.5,1].map(m=>+solve(blend(a,b,m)).over.toFixed(3))},
// For tools/sheet.html: how deep each body part is inside the floor or a solid prop, in centimetres
// The same for twist: degrees the thigh turns inside the shorts. Near 180 pinches the leg like a sweet wrapper
joints:()=>Object.fromEntries(Object.entries(by).map(([n,o])=>[n,o.getWorldPosition(new V3()).toArray()])),
twist(id){const[a,b]=pose(id);let w=0;for(const m of[0,.5,1]){const o=solve(blend(a,b,m)).o;for(const s of['R','L'])w=Math.max(w,o['tswg'+s][1].angleTo(o['thigh'+s][1])/D)}return Math.round(w)},
sink(id){const out={},t=new V3();set(id);const B=S.x.props.filter(p=>p.t==='box');for(const m of[0,.5,1]){draw(m,0,0,0);figure.updateMatrixWorld(true);for(let i=0;i<nSkin;i+=2){mesh.getVertexPosition(i,t);let d=-t.y;for(const b of B){const q=b.p.map((c,k)=>b.s[k]/2-Math.abs([t.x,t.y,t.z][k]-c));d=Math.max(d,Math.min(...q))}if(d<.012)continue;let w=0,k=0;for(let j=0;j<4;j++)if(WT[i*4+j]>w){w=WT[i*4+j];k=IX[i*4+j]}const n=bones[k].name;out[n]=Math.max(out[n]||0,Math.round(d*1000)/10)}}return out}};return api;
})();

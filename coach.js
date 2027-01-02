// The coach: turns test results, free time and feedback into the next thing to do. No screens here, so it can be tested alone.
// It follows matthewismith's blueprint: one or two skills, test for the lowest rung, stack 3 to 5 stretches, 1 or 2 hard sessions a week.
self.Coach=(me,st,now=()=>new Date())=>{
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const back=n=>{const d=now();return new Date(d.getFullYear(),d.getMonth(),d.getDate()-n)},age=s=>{const[y,m,a]=s.split('-').map(Number);return Math.round((back(0)-new Date(y,m-1,a))/864e5)},dow=()=>(now().getDay()+6)%7;
// Sides. SIDE is what changes over, sideOf names the exact limb and place the picture shows, such as "Left knee down"
const SIDE=x=>['neck','ctwist','stwist'].includes(x.id)?'side':['pec','dowel','trap','cross','er','tricep','armglide','wrist','side','thread'].includes(x.id)?'arm':'leg',sidesOf=x=>x.g?.two?['Left ','Right '].map(s=>s+(x.lead||SIDE(x))):[''];

// ---------- what the person has. me.kit = {item:1 or 0}. me.use = {stretch: 'base', 'none' or an item}, their own choice for one stretch
const low=s=>s[0].toLowerCase()+s.slice(1);
const has=k=>!!(me.kit?.[k]??KIT[k].on);
// Every way to do a stretch: as written, then with each item, then without the item it needs
const ways=id=>{const x=EX[id];return[{key:'base',k:x.need||''},...(USE[id]||[]).map(o=>({...o,key:o.k||'none'}))]};
const can=(id,o)=>!o.k||has(o.k)&&(!o.hard||!EX[id].need||has(EX[id].need));
function way(id){const W=ways(id).filter(o=>can(id,o)),want=me.use?.[id]||(LEVELS[id]&&{2:LEVELS[id][3],0:LEVELS[id][4]}[grade(id)]);return W.find(o=>o.key===want)||W.find(o=>o.key!=='base'&&o.k&&!o.hard&&!EX[id].need)||W.find(o=>o.key==='base')||W.find(o=>!o.hard)||null}
const able=id=>!!way(id),fit=id=>!able(id)?fit(EX[id].swap):EASE[id]&&grade(id)===0&&!me.use?.[id]?EASE[id]:id;
// How hard a stretch should be for this person: 0 easier, 1 standard, 2 harder. The lowest matching test decides, and no test means easier.
// me.lvl = {stretch: level}, their own choice. Saying a session was too hard or too easy moves everything by one
function grade(id){const v=LEVELS[id];if(!v)return 1;const own=me.lvl?.[id];if(own!=null)return own;if(!v[0].some(t=>latest(t)))return 0;const g=auto(id),top=v[2]?2:1;if(PARTS_ALARM(v[0]))return 0;return Math.max(0,Math.min(top,g+(me.prog?.adj||0)))}
const auto=id=>{const s=LEVELS[id][0].filter(t=>latest(t)).map(t=>rate(t,worst(t,latest(t))));return s.length?(m=>m<3.3?0:m<GOOD?1:2)(Math.min(...s)):0};
const PARTS_ALARM=ts=>ts.some(t=>TESTS[t].feel&&latest(t)&&worst(t,latest(t))===0);
// The stretch as this person does it: name, cue and picture follow the chosen item
function using(id){const o=way(id),x=EX[id],lv=LEVELS[id]?grade(id):1,go=(o?.m||[LEVELS[id]?.[1],x.go,LEVELS[id]?.[2]])[lv]||x.go,c=(o&&o.key!=='base'&&o.c||x.c)+(go?' '+go:''),deep=lv===0&&!WHOLE.includes(id)&&!WHOLE.includes(id+'_'+o?.key)?.65:1;return{...x,id,lv,c,deep,...(!o||o.key==='base'?{pose:id}:{n:o.n||x.n,pose:id+'_'+o.key})}}
const kitOf=ids=>Object.keys(KIT).filter(k=>ids.some(id=>ways(id).some(o=>o.k===k)));

// ---------- timelines: a list of timed steps, whatever they came from
const COUNT=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'];
function timeline(){const T={steps:[],parts:[],T:0};T.part=id=>T.parts.push({id,at:T.T});T.add=o=>{o.at=T.T;T.T+=o.d;o.p=T.parts.length-1;T.steps.push(o)};
 // One set is several motions. Each motion knows when its set began and how long it lasts, so the timer can show the whole set
 T.set=f=>{const n=T.steps.length,from=T.T;f();for(const s of T.steps.slice(n)){s.setAt=from;s.setD=T.T-from}};T.setLen=id=>{const s=T.steps.find(s=>s.x.id===id&&s.k==='work');return s?Math.round(s.setD||s.d):0};return T}
// Every session is spoken in the same order, and the words match the screen:
// name, side, how. Then the start word. "Ten seconds left" in every timed stretch of 30 seconds or more. Then how to finish, and what is next.
// With only 5 seconds to change, it skips how to finish, so the name and side are always heard in time
const first=side=>side?side+' first. ':'',leave=(T,d)=>{const s=T.steps.at(-1);return!s||s.k!=='work'||d<10?'':s.loop?'Stop there. ':'Come out slowly. '};
function held(T,id,secs){const x=using(id),loop=x.loop||x.g.rep&&(x.g.rep[0]+x.g.rep[1]+x.g.rep[2])/2,sides=sidesOf(x),turn='Switch '+SIDE(x)+'s';T.part(id);
 sides.forEach((side,i)=>{T.add({k:'rest',x,side,d:me.ready,act:i?turn:'Get ready',say:leave(T,me.ready)+(i?`${turn}. ${side}.`:`${x.n}. ${first(side)}${x.c}`)});
  T.add({k:'work',x,side,d:secs,act:loop?'Keep moving':'Hold and breathe',loop,a:0,b:1,say:loop?'Start moving.':'Hold and breathe.',tens:secs>=30})})}
// Swapped stretches appear once, but a routine may repeat one on purpose
const fitAll=e=>{const out=[];for(const[id,s]of e){const f=fit(id);if(f!==id&&[...out,...e].some(y=>y[0]===f))continue;out.push([f,s])}return out};
const quick=e=>{const T=timeline();e.forEach(([id,s])=>held(T,id,s||EX[id].g.hold||40));return T};
// open = small stretches, in order. pair = [assisted, resisted], done in turns. level 0 to 2 sets the reps. cap = most sets. plus = an extra set for the limiting part
// dose = {id:[sets, seconds]} fixes the amount. more = {id: extra sets}
// soft = lighter than usual for everyone: only keeping a skill, or a nerve that needs a physio first.
// Easier means a gentler position and less strength work, never less stretching time: stiffer people gain the most from that time
const upOf=(e,soft)=>soft?-1:grade(e)-1,lessOf=(e,soft)=>soft||EX[e].kind==='Resisted'?Math.min(0,upOf(e,soft)):0;
// How much one set is at this person's level. The session and the stretch's own page both read it here
function amount(e,soft){const g=EX[e].g,up=upOf(e,soft),by=up<0?lessOf(e,soft):up;return g.cr?{settle:g.set||6,cr:Math.max(3,g.cr+(soft?-2:0)),push:up>0?8:5}:g.rep?{reps:g.r+by*2}:{hold:g.hold+by*10}}
function dose(id){const x=using(id),g=x.g,a=amount(id),n=Math.max(1,g.s+lessOf(id)),per=g.two?' per '+SIDE(x):'',sets=n===1?'1 set':n+' sets',s=q=>q+' second'+(q===1?'':'s');
 return(x.loop?`Keep moving for ${s(g.hold)}${per}.`:a.cr?`${sets}${per}. Ease in for ${s(a.settle)}, then ${a.cr} rounds. Push for ${s(a.push)}, then sink for 10 seconds.`:a.reps?`${sets} of ${a.reps}${per}.${g.rep[1]>1?` Hold each one for ${s(g.rep[1])}.`:''}${g.last?` Hold the last one for ${s(g.last)}.`:''}`:`${n===1?'Hold':n+' holds of'} ${n===1?'for ':''}${s(a.hold)}${per}.`)+(x.start&&way(id)?.key!=='none'?' '+x.start:'')}
function stack({open,pair,soft,cap,warm,rest,plus,dose={},more={}}){const T=timeline(),less=e=>lessOf(e,soft),order=[],sets=e=>dose[e]?.[0]||Math.max(1,Math.min(cap,EX[e].g.s+less(e)+(e===plus?1:0))+(more[e]||0));T.sets=sets;
 warm.forEach(([id,s])=>held(T,id,s));for(const e of open)for(let j=1;j<=sets(e);j++)order.push([e,j]);
 for(let j=1;j<=Math.max(...pair.map(sets));j++)for(const e of pair)if(j<=sets(e))order.push([e,j,1]);
 const seen={};for(const[e,j,pr]of order){const x=using(e),g=x.g,am=amount(e,soft),sides=sidesOf(x),turn='Switch '+SIDE(x)+'s';if(T.parts.at(-1)?.id!==e)T.part(e);
  sides.forEach((side,i)=>{const o={x,set:j,sets:sets(e),side},fresh=!seen[e]&&!i;T.add({...o,k:'rest',d:i?me.ready:Math.max(me.ready,fresh?20:pr?30:rest),act:i?turn:fresh?'Get ready':'Rest',say:leave(T,i?me.ready:20)+(i?`${turn}. ${side}.`:fresh?`${x.n}. ${first(side)}${x.c}`:`Rest. Set ${j} of ${sets(e)}. ${x.n}. ${first(side)}`.trim())});
   T.set(()=>{if(g.cr){const n=am.cr,push=am.push;T.add({...o,k:'work',d:am.settle,act:'Ease into the stretch',ph:0,a:0,b:.45,say:'Ease into the stretch.'});
    for(let r=1;r<=n;r++){const p=.45+.55*(r-1)/n;T.add({...o,k:'work',d:push,act:x.push,tone:'start',ph:1,rep:r,reps:n,a:p,b:p,say:(r===n?'Last one. ':'')+x.push+'.'});T.add({...o,k:'work',d:10,act:'Relax and sink deeper',tone:'end',ph:2,rep:r,reps:n,a:p,b:p+.55/n,say:'Relax and sink deeper.'})}}
   else if(g.rep){const n=am.reps;for(let r=1;r<=n;r++)[g.rep[0],r===n&&g.last||g.rep[1],g.rep[2]].forEach((d,q)=>T.add({...o,k:'work',d,act:g.w[q],ph:q,rep:r,reps:n,a:q?1:0,b:q<2?1:0,say:r===1?g.w[q]+'.':q?'':r===n?'Last one.':COUNT[r]+'.'}))}
   else T.add({...o,k:'work',d:dose[e]?.[1]||am.hold,act:'Hold and breathe',ph:0,a:0,b:1,say:'Hold and breathe.',tens:1})})});seen[e]=1}
 return T}

// ---------- results. Each is {d, v:[left,right] or [value]}. The stiffer side decides.
const worst=(t,r)=>TESTS[t].up?Math.min(...r.v):Math.max(...r.v),latest=t=>me.tests[t]?.at(-1),pass=(t,v,goal)=>TESTS[t].up?v>=goal:v<=goal;
// A nerve that only eases a little is normal, so it scores as good. Otherwise 0 to 10: a test's first four marks count as 0, 3.3, 6.7 and 10
function rate(t,v){if(TESTS[t].feel)return[0,2.5,7,10][v];const m=TESTS[t].marks.map(x=>x[0]),up=m[1]>m[0];for(let i=0;i<3;i++)if(i===2||(up?v<m[i+1]:v>m[i+1]))return Math.round(Math.max(0,Math.min(10,(i+(v-m[i])/(m[i+1]-m[i]))*10/3))*10)/10}
const GOOD=6.7,SOON=14,FULL=42;
// The ladder: every part with its score, lowest first to fix. On a tie the earlier part in the list wins, so length comes before strength.
function scale(keys){const rows=keys.map(k=>{const r=latest(PARTS[k].t);return{k,r,s:r?rate(PARTS[k].t,worst(PARTS[k].t,r)):null}}),done=rows.filter(x=>x.r),low=done.reduce((m,x)=>!m||x.s<m.s?x:m,null);return{rows,done:done.length,lim:low&&low.s<GOOD&&(done.length>1||keys.length===1)?low.k:null}}
const partsOf=gs=>[...new Set((gs||[]).flatMap(g=>SKILLS[g].parts))];
// The flexibility meter. Only measured angles move it. A new result counts once it differs from the last counted one by more than the
// test's own error, up or down. A change of measuring method moves the needle but never counts as a gain.
function meter(){const rows=[];for(const k in TESTS){const L=me.tests[k];if(TESTS[k].feel||!L?.length)continue;let ref=L[0],gain=0,pts=0;for(const r of L.slice(1)){const sign=TESTS[k].up?1:-1,d=(worst(k,r)-worst(k,ref))*sign;if((r.by||'')!==(ref.by||'')){ref=r;continue}if(Math.abs(d)<TESTS[k].real)continue;gain+=d;pts+=rate(k,worst(k,r))-rate(k,worst(k,ref));ref=r}rows.push({k,n:L.length,from:L[0].d,gain:Math.round(gain),pts,s:rate(k,worst(k,ref))})}
 if(!rows.length)return null;const avg=f=>Math.round(rows.reduce((a,x)=>a+f(x),0)/rows.length*10);return{score:avg(x=>x.s),gain:avg(x=>x.pts),from:rows.map(x=>x.from).sort()[0],again:rows.filter(x=>x.n>1).length,rows:rows.sort((a,b)=>b.gain-a.gain)}}
// Stage 0, 1, 2, or 3 once the last target is met
const stage=g=>{const k=SKILLS[g],r=latest(k.test);if(!r)return 0;const i=k.gates.findIndex(x=>!pass(k.test,worst(k.test,r),x));return i<0?3:i};
const skillScore=g=>{const r=latest(SKILLS[g].test);return r?rate(SKILLS[g].test,worst(SKILLS[g].test,r)):null};
// A stall: measured the same way over at least six weeks, with less than half of the smallest change worth believing. Two weeks is too short.
// A steady 1 to 1.5 degrees a week hides inside the test's own error until then. Judging by eye moves in steps too big to show a stall at all.
// done = hard sessions for this skill in that time. Under one a week, the plan is not the problem
function stuck(g){const t=SKILLS[g].test,r=me.tests[t]||[],b=r.at(-1);if(!b||b.by==='look'||stage(g)>2)return null;const a=r.filter(x=>(x.by||'')===(b.by||'')&&age(x.d)-age(b.d)>=FULL).at(-1);if(!a)return null;const d=(worst(t,b)-worst(t,a))*(TESTS[t].up?1:-1);if(d>=TESTS[t].real/2)return null;
 const weeks=Math.round((age(a.d)-age(b.d))/7),done=(me.prog?.hist||[]).filter(h=>h.k==='hard'&&h.g===g&&age(h.d)<=age(a.d)).length;return{weeks,done,few:!!me.prog&&done<weeks}}
// Every two weeks: the goal and the limiting part. The whole ladder only every six weeks, so testing stays short.
function due(gs){const keys=partsOf(gs),lim=scale(keys).lim,old=(t,n)=>{const r=latest(t);return!r||age(r.d)>=n},L=gs.map(g=>SKILLS[g].test).filter(t=>old(t,SOON));if(lim&&old(PARTS[lim].t,SOON))L.push(PARTS[lim].t);for(const k of keys)if(old(PARTS[k].t,FULL))L.push(PARTS[k].t);return[...new Set(L)]}

// ---------- one stacked session for a skill, chosen from the ladder and cut to the time there is
// Tingling, numbness or an electric feeling in a nerve check. The app stops pushing and points to a physio
const alarm=keys=>keys.filter(k=>PARTS[k].nerve&&scale([k]).rows[0].s===0);
const paused=id=>me.avoid[id]&&age(me.avoid[id])<14;
const WARM=[['march',60],['swing',40],['arms',50],['squat',60]],BRIEF=[['march',45],['squat',45]];
function session(g,mins,same){const k=SKILLS[g],s=stage(g),keep=s>2,warnOn=alarm(k.parts),level=Math.max(0,Math.min(2,keep||warnOn.length?0:s+(me.prog?.adj||0))),stall=stuck(g),swap=!!stall&&!stall.few&&!same,off1=new Set(warnOn.flatMap(p=>PARTS[p].x)),ok=e=>!paused(e)&&!off1.has(e);
 let pair=[...new Set((s===0&&k.early||k.pair).map(fit))].filter(ok);if(pair.length<2&&k.early)pair=[...new Set(k.early.map(fit))].filter(ok);const rows=scale(k.parts).rows.filter(x=>x.r&&x.s<GOOD&&!warnOn.includes(x.k)).sort((a,b)=>a.s-b.s),lim=scale(k.parts.filter(p=>!warnOn.includes(p))).lim;
 // Stages take turns between equal choices. alt = what to try in a stall, or when the usual one is paused
 const choose=p=>{const x=PARTS[p].x,alt=PARTS[p].alt||[],i=(s+(swap?1:0))%x.length,L=[...x.slice(i),...x.slice(0,i)];return[...new Set((swap?[...alt,...L]:[...L,...alt]).map(fit))].find(e=>ok(e)&&!pair.includes(e))};
 const n=mins<=15?1:mins<=30?2:3,limEx=lim&&(PARTS[lim].x.map(fit).find(e=>pair.includes(e))||choose(lim)),open=[...new Set([...rows.map(r=>choose(r.k)),...k.open.map(fit).filter(e=>ok(e)&&!pair.includes(e))])].filter(Boolean).slice(0,n);
 if(!pair.length)pair=open.splice(-1);let T,best;const soft=keep||!!warnOn.length,rest=mins>30?60:30;
 fit:for(const cap of keep?[1]:[4,3,2,1])for(const warm of[WARM,BRIEF]){T=stack({open,pair,soft,cap,warm,rest,plus:limEx}); if(T.T<=mins*63){best={cap,warm};break fit}}
 // More than about 5 minutes on one muscle adds time, not range, so the extra sets go. The chest and shoulder group is several muscles, so it stays
 const more={};if(best&&!keep&&!warnOn.length){const cut=m=>load(T,m)>DOSE*1.25&&[...open,...pair].filter(e=>EX[e].g.cr&&e!==limEx&&muscles(e).includes(m)&&T.sets(e)>(pair.includes(e)?2:1)).sort((a,b)=>T.sets(b)-T.sets(a))[0];for(const m in MUSCLES)if(m!=='shoulder')for(let e;e=cut(m);)more[e]=(more[e]||0)-1,T=stack({open,pair,soft,...best,rest,plus:limEx,more})}
 // Spend what is left of the time on the stretches, up to the amount where gains level off. The limiting part goes first
 if(best&&!keep&&!warnOn.length){const L=[...new Set([limEx,...pair,...open])].filter(e=>e&&(EX[e].g.cr||EX[e].g.hold&&muscles(e).length));for(let go=1;go;){go=0;for(const e of L){if(T.sets(e)>=5||muscles(e).some(m=>load(T,m)+T.setLen(e)>DOSE*1.1))continue;const M={...more,[e]:(more[e]||0)+1},t=stack({open,pair,soft,...best,rest,plus:limEx,more:M});if(t.T<=mins*63){T=t;more[e]=M[e];go=1}}}}
 const why=warnOn.map(p=>`You felt tingling, numbness or an electric feeling in your ${PARTS[p].n.toLowerCase()} check. See a physio before you push this skill. Until then it stays at the lightest level, without nerve glides. Skip anything that brings the feeling back.`);if(lim){const r=rows.find(x=>x.k===lim);why.push(`${EX[limEx||pair[0]].n} gets priority. Your lowest rung is ${PARTS[lim].n.toLowerCase()}, at ${r.s.toFixed(1)} of 10.`)}
 else if(k.parts.every(p=>!latest(PARTS[p].t)))why.push('This is the standard stack. Take the tests and it will be built around you.');else why.push('No single part stands out, so the stack covers the whole skill.');
 why.push(pair.length>1?`You take turns between ${low(EX[pair[0]].n)}, to open the range, and ${low(EX[pair[1]].n)}, to make it strong.`:'');
 if(stall&&!same){const now=[...open,...pair],was=session(g,mins,1).ids,add=now.filter(e=>!was.includes(e)),w=`Your result has barely moved in ${stall.weeks} weeks`;
  why.push(stall.few?`${w}, with ${stall.done||'no'} hard session${stall.done===1?'':'s'} for this skill in that time. Aim for one or two a week first. The stretches stay the same.`:add.length?`${w}, so ${low(add.map(e=>EX[e].n).join(' and '))} ${add.length>1?'join':'joins'} this session.`:`${w}. These are already the right stretches, so a longer session is the next thing to try.`)}
 if(me.prog?.adj<0)why.push('It is lighter because you said the last one was too hard.');if(me.prog?.adj>0)why.push('It is harder because you said the last one was too easy.');
 const off=Object.keys(me.avoid).filter(e=>paused(e)&&[...k.pair,...k.open].includes(e));if(off.length)why.push(`${off.map(e=>EX[e].n).join(' and ')} ${off.length>1?'are':'is'} paused because it hurt.`);
 for(const x of rows)if(PARTS[x.k].ease)why.push(PARTS[x.k].ease);
 if(keep)why.push('You have reached this skill, so one or two short sessions a week should keep it.');
 if(level>1){const more=pair.find(e=>(USE[e]||[]).some(o=>o.hard&&has(o.k)&&way(e)?.key!==o.key));if(more)why.push(`You are ready for more. Open ${EX[more].n.toLowerCase()} to add a weight.`)}
 return{T,kit:kitOf([...k.pair,...k.open,...(lim?PARTS[lim].x:[])]),ids:[...open,...pair],open,pair,lim,level,why:why.filter(Boolean)}}

// Gains from stretching level off at about 4 minutes per muscle in a session and 10 in a week. Only holds and contract-relax count, per side
const DOSE=240,WEEK=600,counts=s=>s.k==='work'&&!s.loop&&!s.x.g.rep;
const muscles=id=>Object.keys(MUSCLES).filter(m=>MUSCLES[m].x.includes(id));
// Seconds of stretching one muscle gets in a timeline, for each side
const load=(T,m)=>T.steps.reduce((a,s)=>a+(counts(s)&&MUSCLES[m].x.includes(s.x.id)?s.d/(s.side?2:1):0),0);
const dosed=()=>{const o={};for(const m in MUSCLES)o[m]=0;for(const k in me.dose||{})if(age(k)<7)for(const m in me.dose[k])if(m in o)o[m]+=me.dose[k][m];return o};
function gains(r){const warn=alarm(r.nerve||[]),ok=r.big.filter(([id])=>!paused(fit(id))),dose={},ids=[];for(const[id,n,s]of ok){const f=fit(id);if(!ids.includes(f)){ids.push(f);dose[f]=[warn.length?1:n,s||(f!==id&&!EX[f].g.cr&&!EX[f].g.rep?80:0)]}else if(!warn.length)dose[f][0]+=n}const strong=fit(r.strong),pair=paused(strong)||warn.length||ids.includes(strong)?ids.splice(-1):[strong];
 return{T:stack({open:ids,pair,soft:!!warn.length,cap:3,warm:BRIEF,rest:20,dose}),ids:[...ids,...pair],warn}}

// Keys: 'wake' a routine, 'sk-pike@25' a skill session of 25 minutes, 'fx-ankles' a light day for one part
function plan(key){const[name,m]=key.split('@'),mk=(T,o)=>({key,T,min:Math.max(1,Math.round(T.T/60)),...o});
 if(name.startsWith('sk-')){const g=name.slice(3),s=session(g,+m||me.prog?.mins||25);return mk(s.T,{...s,n:SKILLS[g].n,a:SKILLS[g].a,tip:SKILLS[g].cue,g,heavy:1})}
 const fx=name.startsWith('fx-')&&PARTS[name.slice(3)],r=fx?{n:'Light day: '+fx.n.toLowerCase(),a:fx.w,e:fx.e}:ROUTINES[name]||me.own.find(o=>o.id===name);if(!r)return null;
 if(r.big){const s=gains(r),stop=s.warn.map(p=>`You felt tingling, numbness or an electric feeling in your ${PARTS[p].n.toLowerCase()} check. See a physio before you push this area. Until then this is one easy set of each.`);return mk(s.T,{n:r.n,a:r.a,ids:s.ids,heavy:1,big:1,kit:kitOf([...r.big.map(x=>x[0]),r.strong]),why:[...stop,r.why]})}
 const e=fitAll(r.e);return mk(quick(e),{n:r.n,a:r.a,ids:e.map(x=>x[0]),secs:e,kit:kitOf(r.e.map(x=>x[0])),bed:r.bed,own:!fx&&!ROUTINES[name]})}

// ---------- the week. Hard sessions sit two or more days after sport, or the same evening, never the day after.
const since=d=>{for(let i=0;i<7;i++)if(st.sport.includes((d+7-i)%7))return i;return 9},score=d=>{const s=since(d);return s===1?-9:(s===0?2:3)-(st.sport.includes((d+1)%7)?.5:0)};
function hardDays(p=me.prog){const free=p?.free?.length?p.free:[0,1,2,3,4,5,6],n=p?.hard||2;let b=null;if(n>1)for(const x of free)for(const y of free){const g=Math.min(y-x,7-y+x);if(x>=y||g<2)continue;const v=score(x)+score(y)+g*.1;if(!b||v>b.v)b={v,d:[x,y]}}
 return b?b.d:[free.reduce((m,x)=>score(x)>score(m)?x:m,free[0])]}
const thisWeek=()=>(me.prog?.hist||[]).filter(h=>age(h.d)<=dow());
function lightDays(p=me.prog){const hard=hardDays(p),free=(p?.free||[]).filter(d=>!hard.includes(d));const n=Math.min(p?.light||0,free.length);return Array.from({length:n},(_,i)=>free[Math.floor((i+.5)*free.length/n)])}
// The goal that has waited longest goes next
const nextGoal=()=>{const last=g=>{const h=me.prog.hist.filter(x=>x.g===g).at(-1);return h?age(h.d):999};return me.prog.goals.reduce((m,g)=>last(g)>last(m)?g:m)};
function lightKey(){const p=me.prog,n=p.hist.filter(h=>h.k==='light').length,lim=scale(partsOf(p.goals)).lim,L=p.goals.flatMap(g=>SKILLS[g].light);return lim&&n%2===0&&!alarm([lim]).length?'fx-'+lim:L[(n>>1)%L.length]}
// What to do today. kind: check, hard, light, done or rest
function agenda(){const p=me.prog,t=dow(),W=thisWeek(),did=p.hist.filter(h=>h.d===ymd(now())),hardLeft=p.hard-W.filter(h=>h.k==='hard').length,lightLeft=p.light-W.filter(h=>h.k==='light').length,lastHard=p.hist.filter(h=>h.k==='hard').at(-1),gap=lastHard?age(lastHard.d):99,days=hardDays(),g=nextGoal(),hard={kind:'hard',g,key:`sk-${g}@${p.mins}`},light={kind:'light',key:lightKey()};
 const tests=due(p.goals);if(tests.length&&p.later!==ymd(now()))return{kind:'check',tests};if(did.length)return{kind:'done'};
 const ahead=days.filter(d=>d>t).length,room=gap>=2&&since(t)!==1;
 if(hardLeft>0&&room&&(days.includes(t)||p.free.includes(t)&&ahead<hardLeft))return{...hard,late:!days.includes(t)};
 if(lightLeft>0&&p.free.includes(t))return{...light,tip:since(t)===1&&hardLeft>0?'You had sport yesterday, so today is easy. His method never puts a hard session the day after.':''};
 const nx=[1,2,3,4,5,6,7].find(i=>days.includes((t+i)%7));return{kind:'rest',next:nx}}
function feedback(x){const p=me.prog;if(x==='easy')p.adj=Math.min(1,(p.adj||0)+1);if(x==='hard')p.adj=Math.max(-1,(p.adj||0)-1)}
return{sidesOf,COUNT,grade,auto,meter,has,ways,way,using,able,fit,ymd,back,age,dow,timeline,quick,worst,latest,pass,rate,scale,partsOf,alarm,stage,skillScore,stuck,dose,amount,due,paused,plan,since,hardDays,lightDays,thisWeek,agenda,nextGoal,lightKey,feedback,load,dosed,muscles,counts,DOSE,WEEK,GOOD}};

'use strict';
// Street basketball on the REAL Hardwood Lab engine. The Neighborhood's pickup game opens hoops/street.html in a frame;
// this file (loaded last on that page only) skips the menus, builds a 2 on 2 from what the Neighborhood sends and plays it
// on the real court: the same dribbling, shot meter, steals, blocks, rebounds, fouls and shot clock as a league game.
// Your ratings come from your career (a basketball career sends its full ratings; a football or soccer career sends
// speed / strength / awareness / skill, which are mapped onto the basketball ratings). The crew's level sets how good
// the other team is and its style picks their play call. Nothing here is saved: the league on this page only exists
// for this one game. First to 15 points (twos and threes), or the leader when the clock runs out; a tie plays on.
// Messages: this page tells its parent {street:1,t:'ready'}; the parent answers {street:1,t:'go',...}; when the game
// ends this page sends {street:1,t:'done',us,them,forfeit,lines}.
(function(){
if(!/street\.html/.test(location.pathname))return;
const ST={to:15,qlen:6,on:0};
const GUARD=['han','pas','thr','spd','stl','acc','vis','drb','mid','ft'],BIG=['str','id','blk','orb','post','dnk','vert'];
// a whole player at one level (guards are better at guard things, bigs at big things)
function stLevel(q,r,type){Object.keys(q.sk).forEach(k=>{let v=r+(rnd()-.5)*10;if(type=='g'){if(GUARD.includes(k))v+=6;if(BIG.includes(k))v-=6}else{if(BIG.includes(k))v+=6;if(GUARD.includes(k))v-=6}q.sk[k]=clamp(Math.round(v),25,97)});
 q.ht=type=='g'?clamp(q.ht,72,78):Math.max(q.ht,80)}
// the user's own player: full basketball ratings if the career has them, else the four-rating version
function stMe(q,m){const set=(ks,v)=>ks.forEach(k=>{if(k in q.sk)q.sk[k]=clamp(Math.round(v+(rnd()-.5)*6),25,97)});
 if(m.fsk&&typeof m.fsk=='object'){Object.keys(q.sk).forEach(k=>{if(typeof m.fsk[k]=='number')q.sk[k]=clamp(Math.round(m.fsk[k]),20,99)});if(m.ht>0)q.ht=m.ht;return}
 const s=m.sk||{spd:60,str:60,awr:60,skl:60};set(['spd','acc','vert','sta'],s.spd);set(['str','id','post','orb'],s.str);set(['hiq','vis','pd','stl','blk','pas'],s.awr);set(['han','drb','lay','mid','thr','ft','dnk'],s.skl)}
const stName=(q,n)=>{n=String(n||'You').slice(0,24);const i=n.indexOf(' ');q.n=n;q.fn=i>0?n.slice(0,i):n;q.ln=i>0?n.slice(i+1):''};
// the crew's play call, from its style
const CALL={motion:{o:'motion',d:'man'},iso:{o:'iso',d:'tight'},pnr:{o:'pnr',d:'switch'}};
function stBuild(m){OPT.mode='franchise';OPT.inj=0;OPT.inj2=0;                       // (a career or college save on this device must not leak into this one-off league; nothing here is saved)
 const iq=+m.iq||.7,dIdx=iq<.55?0:iq<.75?1:iq<.9?2:3,r=clamp(+m.crew.r||60,35,95);
 newLeague({name:m.team||'Your Crew',slen:20,qlen:ST.qlen/1,diff:dIdx});
 const T0=R.t[0],T1=R.t[1];T0.n=m.team||'Your Crew';T0.ab='YOU';T0.col=[m.col||'#2563eb',m.col2||'#1e3a8a'];
 T1.n=m.crew.n||'The Crew';T1.ab=(String(T1.n).replace(/[^A-Za-z]/g,'').slice(0,3)||'CRW').toUpperCase();T1.col=['#9ca3af','#111827'];
 newGame(0,1,{qlen:ST.qlen});G.diff=dIdx;G.auto=0;
 const E0=G.ent.filter(e=>e.t==0),E1=G.ent.filter(e=>e.t==1),isG=!POS.includes(m.pos)||['PG','SG','SF'].includes(m.pos),mine=E0.find(e=>e.p.pos==(isG?(POS.includes(m.pos)?m.pos:'PG'):'PF'))||E0[0],
  mate=E0.find(e=>e!==mine&&e.p.pos==(isG?'C':'PG'))||E0.find(e=>e!==mine),o1=E1.find(e=>e.p.pos=='PG')||E1[0],o2=E1.find(e=>e!==o1&&e.p.pos=='C')||E1.find(e=>e!==o1);
 const keep=[mine,mate,o1,o2];G.ent.slice().forEach(e=>{if(!keep.includes(e))G.ent.splice(G.ent.indexOf(e),1)});
 mine.i=0;mate.i=1;o1.i=0;o2.i=1;
 stLevel(mate.p,r,isG?'b':'g');stLevel(o1.p,r,'g');stLevel(o2.p,r,'b');
 stMe(mine.p,m);stName(mine.p,m.name||'You');
 G.bench=[[],[]];G.rot=[[mine.p.id,mate.p.id],[o1.p.id,o2.p.id]];
 assignMen();
 G.street={to:ST.to,fin:0,call:CALL[m.sty]||CALL.motion,me:mine};
 if(G.calls)G.calls[1]=Object.assign({},G.street.call);
 const dir=G.dir;G.ent.forEach(e=>{const s=dir[e.t],own=hoopX(-s);e.x=own+s*(10+e.i*7);e.y=e.i?36:14;e.vx=e.vy=0;e.z=0});
 giveBall(0,'base');return G}
// ---------- the end ----------
function stLines(){const t=G.ent.filter(e=>e.t==0),sum=k=>t.reduce((a,e)=>a+((G.bx[e.p.id]||[])[SI[k]]||0),0),p=sum('pts'),s=sum('stl'),b=sum('blk');
 return[p?`Your crew scored ${p}.`:'',s?`Steals: ${s}.`:'',b?`Blocks: ${b}.`:''].filter(Boolean)}
function stFin(forfeit){const S=G&&G.street;if(!S||S.fin)return;S.fin=1;const us=G.sc[0],them=G.sc[1],lines=stLines();
 if(!forfeit){say(us>them?'You win!':'Final',3);setTimeout(()=>{if(G){G.phase='over';G.live=0;G.shown=1}},900)}
 setTimeout(()=>{try{parent.postMessage({street:1,t:'done',us,them,forfeit:!!forfeit,lines},'*')}catch(e){}},forfeit?0:2600)}
function stQuit(){closeModal();stFin(true)}
window.stQuit=stQuit;
// nobody fouls out or leaves hurt: there is no bench to bring on, and a missing player would stop the inbounds
{const _fo=foulOn;foulOn=function(d,...a){if(G&&G.street&&G.bx[d.p.id]&&G.bx[d.p.id][SI.pf]>=5)G.bx[d.p.id][SI.pf]=4;return _fo.call(this,d,...a)}}
{const _hs=hStep;hStep=function(...a){if(G&&G.street)G.ent.forEach(e=>{e.fouledOut=0;e.hurt=0});const r=_hs.apply(this,a);try{if(G&&G.street&&!G.street.fin&&(G.sc[0]>=G.street.to||G.sc[1]>=G.street.to))stFin()}catch(e){console.error(e)}return r}}
{const _eq=endQuarter;endQuarter=function(...a){if(!G||!G.street||G.street.fin)return _eq.apply(this,a);if(G.sc[0]!=G.sc[1])return stFin();G.clk=60;say('Overtime: next basket wins it',2.2);G.ev.push('whistle')}}
{const _cc=cpuCall;cpuCall=function(k,...a){if(G&&G.street&&k===1&&G.calls){G.calls[1]=Object.assign({},G.street.call);return}return _cc.call(this,k,...a)}}
{const _eu=endUI;endUI=function(...a){if(G&&G.street)return;return _eu.apply(this,a)}}
{const _gm=gameMenu;gameMenu=function(...a){if(!G||!G.street)return _gm.apply(this,a);if(G.street.fin)return;G.paused=true;
 modal(`<h2>Paused</h2><p>${G.sc[0]} - ${G.sc[1]} · first to ${G.street.to}</p><div class="row">${B("closeModal();G.paused=false",'Back to the game','big')}${B('stQuit()','Leave the game (counts as a loss)')}</div>`)}}
// ---------- nothing from this page is ever saved ----------
hSave=function(){};
// ---------- start ----------
function stGo(m){if(ST.on)return;ST.on=1;try{window.focus()}catch(e){}stBuild(m);$('ui').hidden=true;$('gamewrap').hidden=false;closeModal();hResize();
 let first=true;try{first=!localStorage.getItem('hoops_street_tip');localStorage.setItem('hoops_street_tip','1')}catch(e){}
 if(first){G.paused=true;modal(`<h2>Street basketball</h2>${keysHTML()}<p class="small">2 on 2 on the real court. First to ${ST.to} points, or whoever leads when the clock runs out. Esc pauses.</p>${B("closeModal();G.paused=false",'Play','big')}`)}
 else say(`Your ball. First to ${ST.to}.`,2.4);
 runLoop()}
{const _hi=hInit;hInit=function(...a){const hl=hLoad,su=startUI;hLoad=()=>false;startUI=()=>{};try{_hi.apply(this,a)}finally{hLoad=hl;startUI=su}
 try{parent.postMessage({street:1,t:'ready'},'*')}catch(e){}}}
addEventListener('message',e=>{const m=e.data;if(!m||!m.street||e.source!==parent)return;if(m.t=='go'){try{stGo(m)}catch(x){console.error(x);try{parent.postMessage({street:1,t:'fail',msg:String(x&&x.message||x)},'*')}catch(y){}}}});
})();

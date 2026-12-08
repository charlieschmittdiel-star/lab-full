'use strict';
// Fouls with a cause.
// Before: a shooting foul was a dice roll on whoever was within 4 feet, even a defender standing still with his
// hands down; a reach-in could be called on a swipe from 3+ feet away; and the call only said "Shooting foul!" or
// "Reach-in foul", so you couldn't tell what happened.
// Now a foul needs contact that makes sense:
//  Shooting foul: the defender was contesting (in the air or with a hand up) close to the shooter, bumped him on a
//   drive to the rim, or ran into him on a late closeout. A defender who's just standing near you can't foul you.
//  Reach-in: only when the swipe was close enough to hit his arm.
// And every call says who did what: "Shooting foul: Davis hit him on the arm", "And one! Davis bumped him on the
// way up", "Reach-in: Davis slapped Carter's arm", "Blocking foul: Davis was still sliding over".
// Wraps shoot, shotLand, stealTry and handlerAI.
{const add=[['On the court','fouls2','Fouls with a cause','A foul needs real contact (a contest in the air or with a hand up, a bump on a drive, a late closeout, a close swipe), and the call says what happened.']];
 add.forEach(a=>{if(HFEATS.some(f=>f[1]==a[1]))return;let i=-1;HFEATS.forEach((f,j)=>{if(f[0]==a[0])i=j});HFEATS.splice(i<0?HFEATS.length:i+1,0,a)})}
try{const c=FCATS.find(c=>c[0]=='rules');if(c)c[2]+=' fouls2'}catch(e){}
const fl2=()=>feat('fouls')&&feat('fouls2')&&G&&!G.drill;
// what a defender is doing to a shooter, if anything a ref would call
function foulCause(d,e){if(!d||!e)return null;const dd=dist(d,e),hx=hoopX(G.dir[e.t]),rim=Math.hypot(e.x-hx,e.y-25)<7,sp=Math.hypot(d.vx||0,d.vy||0),
  toward=sp>.1?((d.vx||0)*(e.x-d.x)+(d.vy||0)*(e.y-d.y))/(sp*(dd||1)):0;
 if(dd<3.8&&((d.z||0)>.3||d.hu>0||(d.act&&d.act.k=='jump')))return rim?'got him on the arm at the rim':'hit him on the arm';
 if(rim&&dd<2.8)return'bumped him on the way up';
 if(dd<3.4&&sp>7&&toward>.5)return'ran into him on the closeout';
 const front=((d.x-e.x)*(hx-e.x)+(d.y-e.y)*(25-e.y))>0;
 if(dd<3.4&&front)return'hit him on the arm';
 if(dd<2.4)return'was all over him';
 return null}
// run fn with fouls switched off (MODEOFF is the game's own "this switch is off right now" list)
function noFouls(fn){const had=MODEOFF.has('fouls');MODEOFF.add('fouls');try{return fn()}finally{if(!had)MODEOFF.delete('fouls')}}
// put the cause on the message the game just showed (and in the play-by-play), instead of adding a second one
function reword(old,txt,t){if(!G||G.msg!==old)return false;G.msg=txt;G.msgT=Math.max(G.msgT||0,t||2);if(G.pbp&&G.pbp[0]&&G.pbp[0].t===old)G.pbp[0].t=txt;return true}
// ---------- shooting fouls ----------
{const _s=shoot;shoot=function(e,q){if(!fl2()||!G.b||G.b.st!='held'||G.b.h!==e||G.phase!='live')return _s(e,q);
  // no defender doing anything foul-worthy: no foul on this shot
  const cd=onT(opp(e.t)).slice().sort((a,c)=>dist(a,e)-dist(c,e))[0],r=foulCause(cd,e)?_s(e,q):noFouls(()=>_s(e,q));
  const b=G.b;if(b&&b.st=='shot'&&b.sh===e&&b.foul)b.fc=foulCause(b.foul,e)||'hit him on the arm';return r}}
{const _sl=shotLand;shotLand=function(){const b=G.b,fc=b&&b.fc,d=b&&b.foul;_sl();if(!fc||!d||!fl2())return;const who=d.p.ln,m=G.msg||'';
  if(/And one!$/.test(m))reword(m,`${m} ${who} ${fc}`,2.2);else if(m=='Shooting foul!')reword(m,`Shooting foul: ${who} ${fc}`,2.2)}}
// ---------- reach-ins ----------
{const _st=stealTry;stealTry=function(d){if(!fl2()||!G.b||G.b.st!='held')return _st(d);const h=G.b.h,dd=h?dist(d,h):99;
  const r=dd>2.7?noFouls(()=>_st(d)):_st(d);if(h)reword('Reach-in foul',`Reach-in: ${d.p.ln} slapped ${h.p.ln}'s arm`,2);return r}}
// ---------- blocks and charges on drives ----------
{const _h=handlerAI;handlerAI=function(e,dt){const m0=G.msg;const r=_h(e,dt);if(!fl2()||G.msg===m0)return r;
  const d=onT(opp(e.t)).slice().sort((a,c)=>dist(a,e)-dist(c,e))[0];if(!d)return r;const moving=Math.hypot(d.vx||0,d.vy||0)>3;
  reword('Blocking foul',`Blocking foul: ${d.p.ln} ${moving?'was still sliding over':'stepped into his path late'}`,2);
  if(/^Charge!/.test(G.msg||''))reword(G.msg,`${G.msg}, his feet were set when ${e.p.ln} ran into him`,2);return r}}

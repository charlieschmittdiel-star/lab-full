'use strict';
// Game management (football): a 40-second play clock you have to snap before (5-yard delay of game if it runs out),
// a Timeout button you can use before any snap, and a Fair catch button for kickoffs and punts that replaces the old
// "Fair Catch" return play. Each part has its own switch on the Game features page.
{const add=[['On the field','pclock','Play clock','A 40-second play clock runs before every snap (it shows next to the game clock). Snap before it hits zero or it is a 5-yard delay of game. On defense, the offense snaps the ball when it runs out.'],
 ['On the field','tobtn','Timeout button','A Timeout button (or press Y) before any snap, on offense or defense, whenever you have timeouts left. It stops the game clock and resets the play clock.'],
 ['On the field','fcbtn','Fair catch button','The Fair Catch return play is gone. While a kickoff or punt is in the air, click Fair catch (or press F) to call one. Click it again to call it off.']];
 add.forEach(a=>{if(FEATS.some(f=>f[1]==a[1]))return;let i=-1;FEATS.forEach((f,j)=>{if(f[0]==a[0])i=j});FEATS.splice(i<0?FEATS.length:i+1,0,a)})}
// where they show on the Game features page
const pclCat=(id,k)=>{try{const c=typeof FCATS!='undefined'&&FCATS.find(c=>c[0]==id);if(c&&!c[2].split(' ').includes(k))c[2]+=' '+k}catch(e){}};
pclCat('kick','fcbtn');
const PCL_LEN=40;
const pclAuto=()=>typeof autoMode=='function'&&autoMode();
const pclTipUp=()=>{const t=$('tip');return!!(t&&t.style.display=='block')};
// the play clock only runs while someone is lining up for a snap in a real game (not tutorials, practice or replays)
const pclOn=()=>feat('pclock')&&G&&G.live&&!G.tut&&!G.prac&&!G.rp&&!G.paused&&!G.drill&&P&&G.phase=='pre'&&!G.ch&&$('modal').hidden&&!pclAuto()&&!pclTipUp();

// ---------- the play clock ----------
function pclTick(dt){if(!pclOn())return;
 if(P.pcl==null){P.pcl=PCL_LEN;P.pcR=G.run}
 // the game clock just stopped before the snap (two-minute warning, a timeout): a fresh play clock
 if(P.pcR&&!G.run){P.pcl=PCL_LEN;P.pcF=0}P.pcR=G.run;
 if(P.pcF)return;P.pcl=Math.max(0,P.pcl-dt);
 if(P.pcl<=0){P.pcF=1;pclZero()}}
function pclZero(){const two=typeof p2on=='function'&&p2on();
 if(G.poss=='U'||two){if(typeof penApply=='function')penApply({s:'O',n:'Delay of game',y:5});
  else{const d=G.dir,own=d>0?10:110,y=Math.max(0,Math.min(5,Math.floor((P.L-own)*d/2)));P.over=1;G.run=false;G.nl=P.L-d*y;G.ytg+=y;G.next='same';G.msg=`FLAG: Delay of game. ${y} yards, replay ${ord(G.down)} down.`;G.phase='post';G.pt=2.4;save();ui()}}
 else{G.msg='The play clock runs out: the offense snaps it.';snap()}}
{const _cl=careerLoop;careerLoop=function(dt){try{pclTick(dt)}catch(e){console.error(e)}return _cl(dt)}}
// shown inside the scoreboard next to the game clock, red in the last five seconds
function pclShow(){const sb=$('sb');if(!sb)return;let el=sb.querySelector('.pclk');const on=feat('pclock')&&G&&G.live&&P&&G.phase=='pre'&&!G.ch&&P.pcl!=null&&!G.tut&&!G.prac&&!pclAuto();
 if(!on){if(el&&el.style.display!='none')el.style.display='none';return}
 if(!el){const m=sb.querySelector('.mid');if(!m)return;m.insertAdjacentHTML('afterend','<div class="pclk"><small>PLAY</small><b></b></div>');el=sb.querySelector('.pclk')}
 const s=Math.ceil(P.pcl),t=String(s),low=s<=5;if(el.style.display!='flex')el.style.display='flex';
 const b=el.lastElementChild;if(b.textContent!==t)b.textContent=t;if(el.classList.contains('low')!==low)el.classList.toggle('low',low)}
{const _sb=sbTick;sbTick=function(...a){const r=_sb.apply(this,a);try{pclShow()}catch(e){}return r}}

// ---------- timeouts ----------
// You can call one whenever the play is not live (the game clock may already be stopped: it still saves a delay of game).
const tobCan=()=>feat('tobtn')&&G&&G.live&&P&&G.phase=='pre'&&!G.ch&&G.to&&G.to[0]>0&&$('modal').hidden&&!pclAuto()&&!G.tut&&(!CAR()||qbIsMe()||G.poss!='U');
{const _ct=callTO;callTO=function(s){let r;if(feat('tobtn')&&s===0&&G&&G.phase=='pre'&&!G.run&&G.to[0]>=1){G.run=true;r=_ct(s);if(!r)G.run=false}else r=_ct(s);
  try{if(r&&P){P.pcl=PCL_LEN;P.pcF=0;P.pcR=false}}catch(e){}return r}}
function tobCall(){if(!tobCan())return;if(callTO(0)){G.msg='Timeout! The clock is stopped and you get a fresh play clock.';ui()}}
// the button sits in the play bar (where the old one only showed while the clock was running)
function tobShow(){const pl=$('plays');if(!pl)return;let el=pl.querySelector('[data-a="to"]');const on=tobCan();
 if(!on){if(el&&feat('tobtn'))el.remove();return}
 const t=`Timeout (${G.to[0]})`;if(!el){pl.insertAdjacentHTML('beforeend',`<button data-a="to" title="Call a timeout (Y)">${t}</button>`);return}if(el.textContent!==t)el.textContent=t}
{const _ui=ui;ui=function(...a){const r=_ui.apply(this,a);try{if(G&&P)tobShow()}catch(e){}return r}}
addEventListener('keydown',e=>{try{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.key.toLowerCase()!='y')return;const tg=e.target&&e.target.tagName;if(tg=='INPUT'||tg=='SELECT'||tg=='TEXTAREA')return;if(!tobCan())return;
 e.preventDefault();e.stopImmediatePropagation();tobCall()}catch(err){}},true);

// ---------- fair catch button ----------
// Kickoffs use the kickoff fair catch (pass3.js); punts use the punt fair catch call. A fair catch is now only called
// with the button (or F) while the ball is in the air, so the "Fair Catch" return play and the "Punt Safe" card are gone.
const fcMine=()=>{try{if(!CAR())return true;const r=lineup(0).O[5];return!!(r&&r.id===R.me)}catch(e){return false}};
const fcKO=()=>{const f=P&&P.kf;return!!(f&&G.phase=='play'&&G.poss=='U'&&!f.sq&&(!CAR()||(f.ret&&f.ret.pid===R.me)))};
const fcPunt=()=>{const kk=P&&P.kk;return!!(kk&&kk.kind=='punt'&&G.phase=='kick'&&G.poss=='C'&&!kk.blk&&(kk.st=='snap'||kk.st=='plant'||kk.st=='fly')&&fcMine())};
const fcAvail=()=>feat('fcbtn')&&G&&G.live&&P&&$('modal').hidden&&!pclAuto()&&(fcKO()||fcPunt());
function fcIsOn(){return fcKO()?!!P.kf.fc:fcPunt()?!!P.kk.fcCall:false}
function fcToggle(){if(!fcAvail())return;let on;if(fcKO()){const f=P.kf;f.fc=!f.fc;on=f.fc}else{const kk=P.kk;kk.fcCall=!kk.fcCall;on=kk.fcCall}
 G.msg=on?'Fair catch called: he will wave and catch it.':'Fair catch called off. Get ready to return it.';ui()}
function fcShow(){let el=$('fcb');const on=fcAvail();if(!el){const w=$('wrap');if(!w||!on)return;w.insertAdjacentHTML('beforeend','<button id="fcb"></button>');el=$('fcb');el.onpointerdown=e=>{e.preventDefault();e.stopPropagation();fcToggle()}}
 if(!on){if(el.style.display!='none')el.style.display='none';return}if(el.style.display!='block')el.style.display='block';const c=fcIsOn(),t=c?'Fair catch called (F to cancel)':'Fair catch (F)';if(el.textContent!==t)el.textContent=t;if(el.classList.contains('on')!==c)el.classList.toggle('on',c)}
// F calls it on punts (kickoffs already listen for F when the kickoff fair catch is on)
addEventListener('keydown',e=>{try{if(e.repeat||e.key.toLowerCase()!='f'||!fcAvail())return;if(fcKO()&&feat('kofc'))return;e.preventDefault();e.stopImmediatePropagation();fcToggle()}catch(err){}},true);
// a kickoff fair catch still ends the play when the kickoff fair catch switch is off
{const _st=step;step=function(dt){const f=P&&P.kf;const r=_st(dt);try{if(f&&f.fc&&feat('fcbtn')&&!feat('kofc')&&P&&!P.kf&&P.b&&P.b.st=='carry'&&P.b.c===f.ret&&!P.over&&typeof kofcEnd=='function')kofcEnd(f.ret)}catch(e){console.error(e)}return r}}
// punts: with the button on, your returner only fair-catches when you call it (no random fair catches for you), and a
// called fair catch can't be "downed" by the coverage first
{const _ke=kEnd;kEnd=function(...a){const kk=P&&P.kk,P0=P;let h=null,pr=null;
 try{if(kk&&kk.kind=='punt'&&feat('fcbtn')&&G.poss=='C'&&!pclAuto()&&fcMine()){if(kk.fcCall){pr=P.prc;P.prc=1}else{h=kk.hang;kk.realHang=h;kk.hang=Math.min(kk.hang,3.35)}}}catch(e){}
 try{return _ke.apply(this,a)}finally{if(h!=null&&kk)kk.hang=h;if(pr!=null&&P===P0)P.prc=pr}}}
{const _kr=kReturn;kReturn=function(lx,ly,hang){try{const kk=P&&P.kk;if(kk&&kk.realHang!=null){hang=kk.realHang;kk.realHang=null}}catch(e){}return _kr(lx,ly,hang)}}
// the Fair Catch return play and the Punt Safe call come out of the menus (the CPU can still use them)
{const _ml=stMenuList;stMenuList=function(recv){const l=_ml(recv);return recv&&feat('fcbtn')?l.filter(n=>n!=='Fair Catch'):l}}
const fcStrip=(h,sel)=>{const box=document.createElement('div');box.innerHTML=h;const c=box.querySelector(sel);if(!c)return h;c.remove();
 const tch=typeof TOUCH=='function'&&TOUCH();box.querySelectorAll('.cards').forEach(cs=>[...cs.querySelectorAll('.card')].forEach((e,i)=>{const k=e.querySelector('kbd');if(k)k.remove();if(i<9&&!tch)e.insertAdjacentHTML('afterbegin',`<kbd>${i+1}</kbd>`)}));return box.innerHTML};
{const _mh=stMenuHTML;stMenuHTML=function(recv){const h=_mh(recv);try{if(recv&&feat('fcbtn'))return fcStrip(h,'.card[data-st="Fair Catch"]')}catch(e){console.error(e)}return h}}
{const _dc=stDefCards;stDefCards=function(...a){const h=_dc.apply(this,a);try{if(feat('fcbtn')){const box=document.createElement('div');box.innerHTML=h;const c=box.querySelector('[data-d="Punt Safe"]');if(c){c.remove();return box.innerHTML}}}catch(e){}return h}}
{const _rs=stRetSug;stRetSug=function(recv,kind){const s=_rs(recv,kind);try{if(recv=='U'&&feat('fcbtn')&&s&&s.n=='Fair Catch')return{n:'Return Middle',why:'protect the lead: field it cleanly, and hit Fair catch if the coverage is on you'}}catch(e){}return s}}
// a kickoff hint that mentions the button
{const _st=step;step=function(dt){const r=_st(dt);try{if(feat('fcbtn')&&fcKO()&&/press F for a fair catch/.test(G.msg||''))G.msg='Kickoff! Get under it. Fair catch button (or F) to call a fair catch.'}catch(e){}return r}}
{const _ks=kickStart;kickStart=function(kind,...a){const r=_ks(kind,...a);try{if(kind=='punt'&&feat('fcbtn')&&fcPunt())G.msg='Punt coming. Fair catch button (or F) to call a fair catch.'}catch(e){}return r}}

// ---------- the buttons follow the game every frame ----------
{const _dr=draw;draw=function(...a){const r=_dr.apply(this,a);try{if(G&&P){tobShow();fcShow()}}catch(e){}return r}}
// the Controls page lists the new keys
addEventListener('load',()=>{try{const _cp=ctlPage;ctlPage=function(...a){const r=_cp.apply(this,a);try{const t=[...document.querySelectorAll('#modal table td')].find(x=>x.textContent=='Pause / lobby');
 if(t){const n=t.parentElement.children.length,pad='<td></td>'.repeat(Math.max(0,n-2));let h='';if(feat('tobtn'))h+=`<tr><td>Timeout</td><td><kbd>Y</kbd></td>${pad}</tr>`;if(feat('fcbtn'))h+=`<tr><td>Fair catch (kickoff or punt in the air)</td><td><kbd>F</kbd></td>${pad}</tr>`;if(h)t.parentElement.insertAdjacentHTML('afterend',h)}}catch(e){}return r};try{$('hlp').onclick=()=>ctlPage()}catch(e){}}catch(e){}});

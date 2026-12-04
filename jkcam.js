'use strict';
// Arrow-key moves follow the camera. The arrow keys were laid out for the sideline view, where downfield is to the
// right of the screen (so up = juke to his left, left = spin back). In the third-person and first-person cameras you
// look downfield instead, so the arrows are turned to match what you see:
//   with the ball:  left = juke left, right = juke right, up = truck (straight ahead), down = spin away
//   QB in the pocket: left / right = juke a rusher left / right
// Works with keys you changed on the Controls page too: whatever was on up goes to left, and so on.
// The sideline view is unchanged. Wraps kbMap() and TIPS.carry from keys.js.
function jkCam(){try{const v=pcView();return(v=='3'||v=='1')&&pcWant()}catch(e){return false}}
{const _km=kbMap;kbMap=function(ctx){const m=_km(ctx);if((ctx!='car'&&ctx!='qb')||!jkCam())return m;
  // sideline arrow -> the arrow that points the same way in the behind-the-player cameras
  const turn={arrowup:'arrowleft',arrowdown:'arrowright',arrowright:'arrowup',arrowleft:'arrowdown'},had={};
  Object.keys(turn).forEach(k=>{if(k in m){had[k]=m[k];delete m[k]}});
  Object.keys(turn).forEach(k=>{if(k in had)m[turn[k]]=had[k]});
  // an arrow with nothing on it in this view does nothing (rather than falling through to something else)
  if(Object.keys(had).length)Object.values(turn).forEach(k=>{if(!(k in m))m[k]=null});
  return m}}
{const _c=TIPS.carry;TIPS.carry=function(){const t=_c();if(!jkCam()||TOUCH()||OPT.kbp=='classic')return t;
  return t.replace('Arrow keys: → truck, ↑ juke to his left, ↓ juke to his right, ← spin away.','Arrow keys: ← juke left, → juke right, ↑ truck, ↓ spin away.')}}

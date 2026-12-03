'use strict';
// Separate save boxes for the free and full versions.
// Both websites live at the same address (charlieschmittdiel-star.github.io), so a browser gave them ONE shared
// save box: playing one version overwrote the other version's leagues, careers and settings.
// The full version keeps the original box. The free version gets its own box, and the first time it opens it
// copies whatever was in the shared box, so nobody loses progress. After that the two never touch each other.
// The device ID and access-code keys stay shared (they belong to the computer, not to a save).
// Load this file FIRST, before any other game file. Used by all three games.
const STORE_BOX=''; // 'free' = free version, '' = full version. This line is the only difference between the two repos' copies.

const STORE_SHARED=new Set(['gddev','gdlic','gdsl']);
let STORE_IDB=Promise.resolve();
(function(){if(!STORE_BOX)return;
 let ls=null;try{ls=window.localStorage}catch(e){}
 const P=STORE_BOX+':',S=typeof Storage!='undefined'&&Storage.prototype;
 if(ls&&S){const g=S.getItem,s=S.setItem,r=S.removeItem,map=(st,k)=>st===ls&&!STORE_SHARED.has(String(k))?P+k:k;
  // one-time copy of the shared box into this version's box
  try{if(g.call(ls,P+'__copied')==null){let full=0;const keys=[];for(let i=0;i<ls.length;i++){const k=ls.key(i);if(k!=null&&!k.startsWith(P)&&!STORE_SHARED.has(k))keys.push(k)}
   keys.forEach(k=>{try{if(g.call(ls,P+k)==null)s.call(ls,P+k,g.call(ls,k))}catch(e){full=1}});
   s.call(ls,P+'__copied',String(Date.now()));
   if(full)setTimeout(()=>alert('Some of your saves could not be copied into the free version because browser storage is full. They are still safe in the full version.'),1500)}}catch(e){console.error(e)}
  S.getItem=function(k){return g.call(this,map(this,k))};
  S.setItem=function(k,v){return s.call(this,map(this,k),v)};
  S.removeItem=function(k){return r.call(this,map(this,k))}}
 // IndexedDB (football save slots): this version opens its own database, copied once from the shared one
 const idb=typeof indexedDB!='undefined'&&indexedDB;if(!idb)return;
 const op=idb.open.bind(idb),nm=n=>n+'~'+STORE_BOX;
 idb.open=function(n,...a){return op(nm(n),...a)};
 const req=(q)=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
 const openDB=(n)=>new Promise((ok,no)=>{const q=op(n,1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('slots'))q.result.createObjectStore('slots')};q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
 let done=null;try{done=localStorage.getItem('__idbcopied')}catch(e){}
 if(done==null)STORE_IDB=(async()=>{try{
  const a=await openDB('gridiron-slots'),st=a.transaction('slots','readonly').objectStore('slots');
  const [ks,vs]=await Promise.all([req(st.getAllKeys()),req(st.getAll())]);a.close();
  const b=await openDB(nm('gridiron-slots'));
  if(ks.length)await new Promise((ok,no)=>{const tx=b.transaction('slots','readwrite'),o=tx.objectStore('slots');ks.forEach((k,i)=>o.put(vs[i],k));tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});
  b.close();try{localStorage.setItem('__idbcopied',String(Date.now()))}catch(e){}
 }catch(e){console.error('Copying save slots failed',e)}})();
 // make sure the copy is finished before the game reads its save slots
 addEventListener('DOMContentLoaded',()=>{if(typeof slotDB=='function'){const _d=slotDB;slotDB=async function(...x){await STORE_IDB;return _d.apply(this,x)}}});
})();

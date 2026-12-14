'use strict';
// Other leagues: pick a league on the new league screen (or the manager career pick). Each league has its own
// 20 clubs (and 20 for Division 2), colors and club name style. The first one is the original league.
// Load after sc-div.js, sc-fran.js and sc-car.js.
const LEAGUES=[
 {id:'classic',n:'Classic League',d:'The original league: 20 clubs from invented towns.'},
 {id:'esp',n:'Iberian League',d:'Spanish style: Real, Atletico, Deportivo.',pre:['Real','Atletico','Deportivo','CD','Racing','Sporting','Union'],
  c:['Valdemar','Alcazar','Montalba','Sierra Verde','Costa Dorada','Ribera','Torrelaz','Bilmar','Cartuja','Navarro','Santa Elena','Altamira','Portalegre','Duero','Vegaluz','Almendral','Castellar','Tarragona Bay','Olivares','Guadalmar'],
  c2:['Arenal','Bellver','Cordillera','Dehesa','Escalona','Fuentes','Granadilla','Hontanar','Illora','Jaral','Lantejuela','Mirador','Nerva','Orce','Pinares','Quesada','Rioseco','Sabinas','Tarifa Sur','Urbina']},
 {id:'ita',n:'Calcio League',d:'Italian style: AC, Inter, Sampdoria-like names.',pre:['AC','US','SS','Virtus','Atalanta','Inter','Fiorente'],
  c:['Verdona','Torrino','Milanza','Napolia','Romagna','Genovesa','Bolonda','Parmesa','Veneta','Sicilia','Lazzaro','Pisana','Firenzo','Cagliaro','Lecceno','Triestina','Barese','Udinera','Salerna','Brescia Nova'],
  c2:['Alba','Brindisa','Cremona Sud','Domodossa','Empolio','Foggia Nova','Gubbio','Imola Sud','Latina Est','Mantova Sud','Novara Est','Olbia','Padova Sud','Ravenna Sud','Savona','Terni Sud','Urbino','Vicenza Sud','Zara','Asti Sud']},
 {id:'ger',n:'Bundes League',d:'German style: FC, SV, Borussia, Union.',pre:['FC','SV','VfB','Borussia','Eintracht','TSV','Union'],
  c:['Rheinburg','Nordstadt','Ruhrfeld','Bayerwald','Elbtal','Schwarzwald','Hansburg','Moselau','Frankenthal','Saarbruck','Weserhafen','Alpenau','Harzberg','Odertal','Neckarburg','Lahnstein','Donaustadt','Spreewald','Mainfeld','Ostsee'],
  c2:['Ahrweiler','Bergheim','Celle Nord','Dorfen','Eutin','Freiberg','Gifhorn','Hameln Sud','Ilmenau','Jena Ost','Kassel Nord','Landau','Meppen','Nienburg','Osterode','Pforzen','Quedlin','Rostau','Sankt Georg','Trier Ost']},
 {id:'fra',n:'Ligue de France',d:'French style: Olympique, Racing, Stade.',pre:['Olympique','Racing','Stade','AS','FC','Athletic','Sporting'],
  c:['Marsaux','Lyonne','Bordelac','Toulane','Nantois','Lillard','Rennais','Strasbourg Nord','Montpelier','Nicea','Brestoise','Auxerrois','Metzan','Lorient Bay','Angevin','Reims Nord','Clermont Haut','Dijonnais','Cannes Bay','Avignon'],
  c2:['Annecy Sud','Beauvais','Chartres Est','Dunkerque Sud','Evian Sud','Fréjus','Grenoble Sud','Havre Nord','Istres','Laval Sud','Martigue','Niort Sud','Orléon','Pau Est','Quimperlé','Rodez Sud','Sedan Nord','Troyen','Valence Sud','Versailles Sud']}];
const LCOLS={esp:[['#ffffff','#1e3a8a'],['#c8102e','#ffffff'],['#fdb913','#1e3a8a'],['#00a650','#ffffff'],['#1e3a8a','#ffcc00'],['#7a263a','#fdb913'],['#ffffff','#c8102e'],['#0e7490','#ffffff'],['#f58220','#000000'],['#5a2d82','#ffffff']],
 ita:[['#000000','#ffffff'],['#1e3a8a','#000000'],['#c8102e','#000000'],['#6cabdd','#ffffff'],['#7a263a','#fdb913'],['#fdb913','#7a263a'],['#00a650','#ffffff'],['#5a2d82','#ffffff'],['#ffffff','#000000'],['#c8102e','#ffffff']],
 ger:[['#c8102e','#ffffff'],['#fdb913','#000000'],['#000000','#fdb913'],['#00a650','#ffffff'],['#1e3a8a','#ffffff'],['#ffffff','#c8102e'],['#7a263a','#ffffff'],['#0e7490','#ffffff'],['#f58220','#000000'],['#4b5563','#ffffff']],
 fra:[['#1e3a8a','#ffffff'],['#c8102e','#1e3a8a'],['#fdb913','#c8102e'],['#7a263a','#6cabdd'],['#00a650','#ffffff'],['#ffffff','#1e3a8a'],['#000000','#c8102e'],['#6cabdd','#ffffff'],['#f58220','#000000'],['#5a2d82','#ffffff']]};
const curLeague=()=>LEAGUES.find(l=>l.id===OPT.league)||LEAGUES[0];
// a club name in the league's style: a prefix club ("Real Valdemar") or a town club ("Rheinburg FC") depending on the spot
function lgName(L,town,i){const pre=L.pre;if(L.id==='ger'||L.id==='fra'||L.id==='esp'||L.id==='ita'){const p=pre[i%pre.length];return L.id==='ger'&&i%3==1?town+' '+p:p+' '+town}return town}
function applyLeague(o){if(!R||!R.t||!(o&&o.lg||OPT.league)||R.sport!=='soccer')return;const L=o&&o.lg?LEAGUES.find(l=>l.id===o.lg)||LEAGUES[0]:curLeague();if(!L.c)return;
 R.lg=L.id;const cols=LCOLS[L.id];
 R.t.forEach((T,i)=>{const top=i<20,town=(top?L.c:L.c2)[i%20],nm=lgName(L,town,i);
  if(!(i===0&&o&&o.name)){T.n=nm;T.ab=town.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase()}
  if(!(i===0&&o&&o.name))T.col=cols[i%cols.length]});
 uniqAb()}
{const _nl=newLeague;newLeague=function(o){o=o||{};const r=_nl(o);try{applyLeague(o);hSave()}catch(e){console.error(e)}return r}}
// the choice on the new league screen and on the manager career pick
function lgSelect(){return`<label>League <select id="nlg" onchange="OPT.league=this.value==='classic'?null:this.value;optSave();lgNote()">${LEAGUES.map(l=>`<option value="${l.id}" ${curLeague().id===l.id?'selected':''}>${l.n}</option>`).join('')}</select></label><p class="small" id="nlgd">${esc(curLeague().d)}</p>`}
function lgNote(){const d=$('nlgd');if(d)d.textContent=curLeague().d}
{const _su=startUI;startUI=function(){_su();try{const c=$('ui').querySelector('.start');if(!c||$('nlg'))return;const nn=$('nn');
  if(nn&&nn.closest('label')){nn.closest('label').insertAdjacentHTML('beforebegin',lgSelect());nn.value=''+(curLeague().c?pick(curLeague().c):pick(CITIES))+' '+pick(curLeague().pre||SUFF)}
  else{const d=c.querySelector('#mccard');if(d)d.querySelector('p').insertAdjacentHTML('afterend',lgSelect())}}catch(e){console.error(e)}}}
// the league name in the manager pick screen
{const _mp=mcPickUI;mcPickUI=function(){_mp();try{const h=$('ui').querySelector('.hero p');if(h&&R&&R.lg&&curLeague().c)h.insertAdjacentHTML('beforeend',` <b>${esc(curLeague().n)}</b>`)}catch(e){}}}

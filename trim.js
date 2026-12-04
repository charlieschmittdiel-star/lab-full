'use strict';
// Gridiron Lab: trims switches off the Game features page that a player never needs.
// Each one stays ON for good (its default); only the switch goes away. Load right after opts.js.
//  - Old-look / plumbing:  catpage (page categories), menu3 (new menu look), bigsave (packed saves), fastsave (smoother saving)
//  - Save system:          slots, modelock (League or Career is picked per save, never switched)
//  - Duplicate:            kofc (kickoff fair catch, already covered by the Fair catch button)
//  - Needed by other ST:   stplays (special teams plays; the Special tab, coach and designer rely on it)
//  - Camera fixes:         pctrans (smooth player switching), pcstay (player camera stays on), lookease (smoother looking)
const TRIM=new Set(['catpage','menu3','bigsave','fastsave','slots','modelock','kofc','stplays','pctrans','pcstay','lookease']);
// anything switched off in an older version goes back on
{let ch=0;TRIM.forEach(k=>{if(k in OPT){delete OPT[k];ch=1}});if(ch)optSave()}
{const _fu=featUI;featUI=function(...a){for(let i=FEATS.length-1;i>=0;i--)if(TRIM.has(FEATS[i][1]))FEATS.splice(i,1);return _fu.apply(this,a)}}

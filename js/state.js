// state.js — split verbatim from the classic single-file game (Phase 0).
import { BY, CERITA, EVENTS, ORDER, QUEST, SURAHS } from './data.js';


/* ---------- state ---------- */
export const KEY='kebun-makna-v3';
export const fresh=()=>({name:'',avatar:0,coins:0,day:1,min:0,ay:{},stars:{},lv:{},solved:{},seeds:{},plots:Array(18).fill(null),basket:{},pos:{x:2,y:4},at:null,cerita:{},
  sfx:true,voice:true,pendingPlant:null,house:0,trophies:{},chest:false,bestRace:0,
  vh:{},whole:{},wholeStars:{},reviews:{},slv:{}}); // the last five were only added by migrate() at boot, so "Mulai ulang" broke the journal and the last ayah
export let S=fresh();
export function setS(v){S=v;}
// v2: beta never writes the classic key (the live game shares this origin); guests start from a copy of it
export const GUEST_KEY=KEY+':beta-guest';
try{ let r=localStorage.getItem(GUEST_KEY)||localStorage.getItem(KEY);
  if(r){S=Object.assign(fresh(),JSON.parse(r));}
  else { const old=localStorage.getItem('kebun-makna-v2'); if(old){ const o=JSON.parse(old); S=Object.assign(fresh(),{name:o.name,avatar:o.avatar,coins:o.coins,ay:o.ay||{},lv:o.lv||{},solved:o.solved||{},seeds:o.seeds||{},basket:o.basket||{},pos:o.pos||{x:2,y:4},sfx:o.sfx!==false,pendingPlant:o.pendingPlant||null});
      S.plots=(o.plots||[]).map(p=>p?{no:p.no,days:Math.min(p.stage||0,QUEST[p.no].days),watered:false}:null); while(S.plots.length<6)S.plots.push(null); } } }catch(e){}
normalize();
// v2: normalisation shared by local load and cloud load
export function normalize(){
while(S.plots.length<18)S.plots.push(null);
if(!S.bought){S.bought={};SURAHS.forEach(n=>{if((S.seeds[n]||0)>0||(S.basket[n]||0)>0||S.plots.some(p=>p&&p.no===n))S.bought[n]=true;});}
}
// v2: load a state object (from cloud or another cache) into S
export function loadState(raw){ S=Object.assign(fresh(),raw||{}); if(!Array.isArray(S.plots)) S.plots=Array(18).fill(null); normalize(); }
// v2: signed-in children save under their own key; guests keep the classic key. A hook syncs to the cloud.
let saveKey=GUEST_KEY, saveHook=null;
export function setSaveKey(k){saveKey=k;}
export function setSaveHook(f){saveHook=f;}
// trial mode (no account): nothing is written to the device
let persist=true; export function setPersist(v){persist=v;}
export function save(){if(persist){try{localStorage.setItem(saveKey,JSON.stringify(S))}catch(e){}} if(saveHook){try{saveHook()}catch(e){}}}
export const fill=t=>t.replaceAll('{n}',S.name||'kamu');
export const lv=k=>S.lv[k]||0;
export const bump=(k,t)=>{if(lv(k)<t){S.lv[k]=t;save();}};
/** Surahs the player already knows by heart (S.hafal = the last one, js/hafal.js): no reading aloud and no ordering, only meanings. */
export const isHafal=no=>!!S.hafal&&SURAHS.includes(no)&&SURAHS.indexOf(no)<=SURAHS.indexOf(S.hafal);
/** Does the surah the player is on (or the trade route after the last one) use reading aloud? If not, the start need not wait for the recognizer. */
export const readsNext=()=>{ const no=SURAHS.find(n=>!S.solved[n]); return no===undefined||!isHafal(no); };
export const surahDone=no=>BY[no].ayat.every(a=>S.ay[a.a]);
export const done=e=>typeof e==='number'?!!S.solved[e]:!!S.trophies[e];
/** A player who started before Al-Fatihah became the first quest (2026-12-08): Bima already came, or a surah of the
 *  original ten was learned or solved. For them Al-Fatihah is an extra mission in the Jurnal, never in the way. */
export const legacyStart=()=>!!(S.arrived&&S.arrived[114])||ORDER.some(n=>(S.solved&&S.solved[n])||BY[n].ayat.some(a=>S.ay&&S.ay[a.a]));
/** The story order the player follows: EVENTS, without Al-Fatihah for a legacy player who has not done it. */
export const storyEvents=()=>(!done(1)&&legacyStart())?EVENTS.filter(e=>e!==1):EVENTS;
/** The village stories of a surah (js/cerita.js). The first unfinished story of a finished surah; it comes before any new surah. */
export const storyDone=id=>!!(S.cerita&&S.cerita[id]);
/** the first chapter of a new game (js/mula.js) is still going on: Al-Fatihah is learned in three pieces */
export const babSatu=()=>S.mula===9&&!S.solved[1]&&!legacyStart();
/** A breather between the pieces of the first chapter (Ricky, 2027-01-02): not everything at once, and nobody has to sleep to go on. After a piece
 *  the next one waits JEDA game minutes (= seconds), or until the morning if the player sleeps, or not at all: "Lanjut cerita" (lanjutBab).
 *  The pieces: the opening · ayah 5 and the neighbours · ayat 6–7 · the whole surah · the pond · Bima. */
const JEDA=120;
export const jeda=()=>S.mula===9&&S.babHari===S.day&&S.min<S.babMin+JEDA&&!legacyStart();
export const selesaiBab=()=>{ S.babHari=S.day; S.babMin=S.min; };
export const lanjutBab=()=>{ S.babHari=0; save(); };
export function pendingStory(){ if(jeda()) return null; if(babSatu()) return S.bantu&&S.keliling===1&&!storyDone('1-2')?{no:1,id:'1-2'}:null; for(const no of SURAHS){ if(!S.solved[no]||!CERITA[no]) continue; const id=CERITA[no].find(x=>!storyDone(x)); if(id) return {no,id}; } return null; }
/** The player has fetched the Buku Makna from the mushola (the opening). Players from before the opening have it already. */
export const hasBook=()=>!!S.buku||!!S.solved[1]||legacyStart()||!!(S.arrived&&S.arrived[1]);
/** The walk with Pak Umar to meet the neighbours (js/prolog.js keliling): after Adik's question about ayah 5 (a new game, S.bantu) or after the
 *  Al-Fatihah stories (a game from before that), before Bima comes.
 *  S.keliling: .5 = on the way, 1 = done. Players who were further already do not get it. */
export const perluKeliling=()=>babSatu()?!!S.bantu&&S.keliling!==1:!!S.solved[1]&&S.keliling!==1&&!pendingStory()&&!legacyStart();
export function activeEvent(){ if(!hasBook()||jeda()||pendingStory()||perluKeliling()) return null; const ev=storyEvents(); for(let i=0;i<ev.length;i++){const e=ev[i]; if(!done(e)) return (i===0||done(ev[i-1]))?e:null;} return null; }
export const words=no=>BY[no].ayat.flatMap(a=>a.w);

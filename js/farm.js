// farm.js — split verbatim from the classic single-file game (Phase 0). v2 additions are marked "v2".
import { hooks } from './hooks.js';
import { t as L10 } from './i18n.js';

import { play, sfx, stopAudio, voice } from './audio.js';
import { cartGame, chase, pestGame, race } from './bosses.js';
import { AW, BOSS, BY, CAST, CERITA, DATA, EVENTS, HOUSE_TIERS, KAKEK, LV_XP, ORDER, QUEST, SLV_NAMES, SURAHS, seedPrice } from './data.js';
import { backBtn, celebrate, fwdBtn, lesson, lessonStart, makeQ, renderQ, suratUtuh } from './lesson.js';
import { addReview, addXP, canBuild, flushNotes, journal, levelView, note, pLevel, perk, renoNext, renoOpen, renoReady, repXP } from './progress.js';
import { ICON, evLook, evName, giverNo, isNight, portrait, stageOf, villagers } from './render.js';
import { otomatis, gerakan, tanda } from './adegan.js';
import { butterflySprite, canvasesOk, flushSprites, gfxLite, lookOf } from './art.js';
import * as W from './world.js';
import { adaTuas, arah, lanjutkan, lepasTuas, pasangTuas, tunjuk } from './tuas.js';
import { dirOf, hangatkan } from './sprite.js';
import * as cerita from './cerita.js';
import { live, warm } from './faces.js';
import { avatarPick, eyesToggle } from './avatar.js';
import { JADWAL, JAMAAH, SALAT, posisi, siapaDi, ucapan } from './jadwal.js';
import * as mula from './mula.js';
import { NAMA as HOME_NAMES, LIHAT, ALAM, IBU_SAKIT, MAKAM, RUMAH_JATI } from './rumah.js';
import { S, activeEvent, babSatu, jeda, lanjutBab, selesaiBab, done, fill, fresh, hasBook, lv, save, setS, storyDone, surahDone, words, isHafal, perluKeliling } from './state.js';
import { hafalPicker } from './hafal.js';
import { setorAktif, setorItem } from './setor.js';
import * as ngaji from './mengaji.js';
import * as salat from './salat.js';
import { $, clockStr, closePanel, comboPop, confirmBox, esc, layer, panel, pick, root, toast } from './ui.js';

/* ---------- time: 1 game minute = 1 real second (Harvest Moon rule) ---------- */
export const DAY_END=15*60; // 06:00 + 15h = 21:00
export function paused(){ return layer.children.length>0 || !!document.querySelector('.celebrate,.sleepfade') || !document.getElementById('farm'); }
export function tickClock(dt){
  if(paused()) return;
  if(S.min>=DAY_END) return;
  const tadi=S.min; S.min=Math.min(DAY_END,S.min+dt/1000); azan(tadi,S.min);
  const el=document.getElementById('clk'); if(el) el.textContent=clockStr();
  if(S.min>=DAY_END){ save(); dialog(KAKEK,['Sudah jam 9 malam. Waktunya tidur! Tanaman yang sudah disiram akan tumbuh besok pagi.'],[['Tidur 💤',sleep,'green']]); }
}
/** the hour of a prayer passes: remember it (also through a reload) and go as soon as the player is free (js/salat.js) */
function azan(a,b){ if(visiting||salat.sedangSalat()) return; for(const n in salat.WAKTU){ if(n==='magrib'&&!hasBook()) continue; /* the evening talks wait for the Buku Makna; Zuhur and Asar are there from the first day (Ricky) */ const w=salat.WAKTU[n]; if(a<w-14&&b>=w-14) salat.siapkan(); if(a<w&&b>=w) S.azan={d:S.day,n}; } }
function azanKini(){ const z=S.azan; if(!z||!z.n) return; if(z.d!==S.day){ delete S.azan; return; } if(paused()||dlgBusy||stageCast||visiting||salat.sedangSalat()||pouring||S.min>=DAY_END) return; held.clear(); lepasTuas(); guiding=false; me.path=[]; me.onArrive=null; me.lari=false; S.at={s:here(),x:me.x,z:me.z}; walkers=[]; salat.mulai(z.n); }
/** who comes to the prayers: one more with every lamp (js/jadwal.js), and only people who live here already */
export const ikutSalat=k=>{ if(JAMAAH.indexOf(k)<0||JAMAAH.indexOf(k)>lampCount()) return false; const no=JADWAL[k].no; return !no||villagers().some(v=>v.no===no&&!v.away); };
/** the people on the stage now */
export const pemeran=()=>stageCast||[];
setInterval(()=>save(),10000);
let kabarKebun=null;
function ceritaKebun(){ const k=kabarKebun; if(!k) return; if(k.d!==S.day||!k.L.length){ kabarKebun=null; return; } if(here()!=='kebun') return; if(dlgBusy||guiding||stageCast||paused()||salat.sedangSalat()){ setTimeout(ceritaKebun,900); return; } kabarKebun=null; sparkles=k.grown.map(i=>({i,until:performance.now()+2500})); dialog(KAKEK,k.L); }
export function sleep(){
  const f=$(`<div class="sleepfade">💤</div>`); document.body.append(f); requestAnimationFrame(()=>f.classList.add('on'));
  setTimeout(()=>{
    const grown=[];
    S.plots.forEach((p,i)=>{ if(p&&p.watered){ p.days=Math.min(QUEST[p.no].days,p.days+1); p.watered=false; grown.push(i);} });
    S.day++; S.min=0; S.pos={x:2,y:4}; S.at={s:'kebun'};
    const chest=!S.chest && Math.random()<0.6; if(chest) S.chest=true;
    let built=null; if(S.building){ S.house=S.building.tier; built=HOUSE_TIERS[S.house].name; S.building=null; }
    const gifts=[]; ORDER.forEach(n=>{ const t=(S.vh||{})[n]||0; if(t&&Math.random()<0.5){ const c=(2+Math.floor(Math.random()*4))*t; S.coins+=c; gifts.push(`${QUEST[n].npc} memberimu ${c} koin sebagai terima kasih.`);} });
    save();
    const pagi=()=>{ farm(); sparkles=grown.map(i=>({i,until:performance.now()+2500})); const first=(S.plots.findIndex(p=>p&&p.no===1));
      if(grown.length) sfx.grow();
      const lines=[];
      if(grown.length){ grown.forEach(i=>{const p=S.plots[i],Q=QUEST[p.no]; lines.push({t:p.days>=Q.days?`${Q.cropName}mu sudah siap dipanen!`:`${Q.cropName}mu tumbuh! ${Q.days-p.days} hari lagi sampai panen.`,sorot:{plot:i},mood:p.days>=Q.days?'senang':'biasa'});}); }
      // the first rice: each morning recalls Rabb (growing little by little), and the harvest promises al-ḥamdu
      if(!S.hamd&&!babSatu()&&grown.some(i=>S.plots[i].no===1)) lines.push({t:grown.some(i=>S.plots[i].no===1&&S.plots[i].days>=QUEST[1].days)?'Padimu sudah menguning! Ketuk petaknya: sebelum panen, kita buka Buku Makna tentang al-ḥamdu.':'Lihat, padimu tumbuh sedikit lagi. Begitulah makna Rabb: menumbuhkan sedikit demi sedikit.',sorot:{plot:first}});
      else lines.push('Selamat pagi! Tanaman hanya tumbuh kalau disiram sehari sebelumnya.');
      if(chest) lines.push({t:'Ada peti hadiah di depan rumah! Hampiri dan buka.',sorot:spotOf('peti')});
      if(perluKeliling()) lines.push('Hari ini kita berkeliling, {n}. Bapak mau mengantarmu menyapa para tetangga.');
      if(ngaji.adaKelas()) lines.push('Hari ini kamu mengajar anak-anak mengaji di mushola, sampai sebelum Magrib. Mereka sudah menunggumu.');
      gifts.forEach(x=>lines.push(x));
      if(built){ lines.unshift({t:`Selamat pagi! Rumah barumu sudah jadi: ${built}!`,sorot:houseXZ(),mood:'senang'}); note(`${built} sudah jadi!`,'Tukang sudah selesai membangun rumahmu. Lihat di peta!',ICON.star); addXP(20); setTimeout(flushNotes,300); }
      if(here()==='kebun'||S.at.s==='kebun') return dialog(KAKEK,lines);
      // outside the mushola: what there is to see on the farm is told there, when the player arrives
      kabarKebun={d:S.day,L:lines.filter(l=>l.sorot),grown}; const L=lines.filter(l=>!l.sorot); if(kabarKebun.L.length&&!L.some(l=>/Selamat pagi/.test(l))) L.unshift({t:'Selamat pagi, {n}! Ayo kita lihat kebunmu.',mood:'senang'}); dialog(KAKEK,L);
    };
    // the day begins with Subuh in the mushola (js/salat.js); before the Buku Makna is found, at home
    if(hasBook()){ S.at={s:'mushola'}; farm(); setTimeout(()=>f.remove(),900); salat.subuh(pagi); return; }
    f.textContent=`Hari ke-${S.day} · 06:00`; setTimeout(()=>{ f.classList.remove('on'); setTimeout(()=>f.remove(),600); pagi(); },900);
  },700);
}

/* ---------- the village (js/world.js draws it; here is what stands where) ----------
   Six places. S.at = {s: place, x, z} is where the player is; the old tile position S.pos stays in the save untouched. */
export let cv=null,me={x:0,z:0,path:[],dir:0,onArrive:null,look:null},walkers=[],raf=null,lastT=0,selPlot=-1;
/** where the player's parents are buried: on the grass beside the road north of the square */
const GRAVE=[-2.2,-5.9];
/** Jati's house at the edge of the forest; the wind breaks its roof between stories 109-1 and 109-2 */
const JATI=[-7,-1.2], roofBroken=()=>{ const on=stageCast&&stageThings.find(([n])=>n.startsWith('pondok')); return on?on[0]==='pondok0':!!(S.solved[109]&&storyDone('109-1')&&!storyDone('109-2')); };
let stageThings=[], stageTears=false, dawn=false;
let lastStep=0, moving=false, stageCast=null, night=false, slow=0, ema=16, fxOff=false, readyT=0, visiting=false, sawExit=null;
export const NAMES={kebun:'Kebun',desa:'Desa',kampung:'Kampung',sungai:'Sungai',mataair:'Mata Air',hutan:'Hutan',lahan:'Lahan Baru',kades:'Tanah Pak Kades',dagang:'Jalan Dagang',mushola:'Mushola',kamar:'Rumah',rumahsari:'Rumah Nenek Sari',pesantren:'Pesantren',rumahkota:'Kota',dalamlumbung:'Lumbung',...HOME_NAMES};
const here=()=>W.place&&W.place.name;
const spotOf=(k,p=here())=>{ const m=W.meta(p), a=Array.isArray(k)?k:m&&m.spots[k]; return a?W.xz(a[0],a[1]):[0,0]; };
/** how far the villagers have repaired the mushola: 0 neglected, 1 walls, door and windows, 2 the roof and the inside too */
export const fixed=()=>{ const n=hasBook()?lampCount():0; return n>=6?2:n>=3?1:0; };
let senja=false, cariT=null, jejakT=null;                               // a scene late in the afternoon; the thing the player has to find in a scene
export let kenang=0;                                              // a memory on the stage (js/prolog.js): the mushola in its good years, the mango tree still small
W.setFiles(n=>kenang?(n==='mushola'||n==='desa'?n+'2':n==='mataair'?n+'0':n):n==='desa'||n==='mushola'?n+(visiting||!fixed()?'':fixed()):n==='kamar'?n+(Math.min(4,S.house|0)||''):n==='rumahdodi'?n+(S.solved[112]&&!storyDone('112-1')?1:''):n==='rumahsari'?n+(storyDone('113-2')?2:storyDone('113-1')?1:''):n);
const HOUSE={kebun:[-7.6,-5]}, houseXZ=()=>W.xz(...HOUSE.kebun), houseFr=()=>{ const [x,z]=houseXZ(),w=S.house>=3?2.3:2.1,d=S.house>=3?1.95:1.75; return [x-w,x+w,z-d,z+d]; };
const doorXZ=()=>{ const [x,z]=houseXZ(); return [x-.7,z+2.9]; };
/** Pak Umar's place beside the door */
export const umarXZ=()=>[doorXZ()[0]+1.7,doorXZ()[1]+.2];
const evXZ=()=>spotOf('tamu','kebun');
export const storiesDone=no=>!!CERITA[no]&&CERITA[no].every(storyDone);
/** may the player go there? */
export function openTo(e){ if(!e.need) return true; if(e.need==='hutan') return storiesDone(114); if(e.need==='huni') return !!S.solved[e.no]&&(villagers()[e.i]||{}).no===e.no&&!walkers.some(w=>w.no===e.no); if(e.need==='dagang') return !!(hooks.worldOpen&&hooks.worldOpen()); return !!S.trophies[e.need]; }
const lots=()=>W.meta('kampung').lots.map(([u,v])=>W.xz(u,v));
/** the footprint of house i in Kampung (every house has its own size): [x0,x1,z0,z1] */
const kavFr=i=>{ const [x,z]=lots()[i],[a,b]=W.meta('kampung').kav[i]; return [x-a,x+a,z-b,z+b]; };
export const npcAt=()=>{ const e=activeEvent(); return e&&S.arrived&&S.arrived[e]&&!walkers.some(w=>w.e===e)&&!stageCast?e:null; };
/** What the player should do next: {p: place, at: ground point, who} — drives the '!' marks and Pak Umar's advice. */
export function goal(){ if(visiting) return null; const awal=mula.tujuanMula(); if(awal!==undefined) return awal; if(!hasBook()) return {p:'mushola',spot:'rak',buku:1}; const c=cerita.current(()=>{ if(cv&&!dlgBusy&&!paused()) idleDialog(); }); if(c) return c.c?{p:c.c.tempat,spot:c.c.pemain[c.c.temui],c}:null; if(perluKeliling()) return S.min<SORE?{p:'kebun',spot:W.uv(...umarXZ()),tur:1}:null; const e=activeEvent(); return e?{p:'kebun',spot:'tamu',e}:null; }
const SORE=11*60;                                          // after 17:00 the walk to the neighbours waits for the morning
const LINKS={kebun:['desa','lahan','kamar'],kamar:['kebun'],desa:['kebun','kampung','hutan','mushola'],sungai:['kampung','mataair'],mataair:['sungai'],mushola:['desa'],kampung:['desa','sungai','rumahsari',...Object.keys(HOME_NAMES)],rumahsari:['kampung'],...Object.fromEntries(Object.keys(HOME_NAMES).map(n=>[n,['kampung']])),hutan:['desa'],lahan:['kebun','kades'],kades:['lahan']};
/** the next place on the way from a to b */
function hop(a,b){ const q=[[a]],seen={[a]:1}; while(q.length){ const p=q.shift(),l=p[p.length-1]; if(l===b) return p[1]; (LINKS[l]||[]).forEach(n=>{ if(!seen[n]){ seen[n]=1; q.push([...p,n]); } }); } return null; }

/** a seed in the hand and an empty plot for it: that comes first, {p place, petak plot index}; null = nothing to plant, or every plot is full */
function tanam(){ if(visiting||!S.pendingPlant||!hasBook()&&mula.langkah()!==3) return null; const e=[0,1,2,3,4,5,...(S.trophies.boss2?[6,7,8,9,10,11]:[])].filter(i=>!S.plots[i]), on=i=>i<6?'kebun':'lahan'; if(!e.length) return null; const i=e.find(i=>on(i)===here())??e[0]; return {p:on(i),petak:i}; }
/** the class in the mushola (js/mengaji.js): the children who come, and "walk me there" */
let keKelas=0; const KELAS=['bima','dodi','raka','laila','rina','sekar'], diKelas=k=>!visiting&&!stageCast&&KELAS.includes(k)&&ngaji.adaKelas()&&murid().includes(k);
export function murid(){ const g=goal(),c=g&&g.c&&g.c.c,need=k=>!!c&&(k in c.pemain||(c.hilang||[]).includes(k)),e=activeEvent(); return [...(need('adik')||e===1?[]:['adik']),...KELAS.filter(k=>!need(k)&&!(e&&k!=='sekar'&&giverNo(e)===JADWAL[k].no)&&!(k!=='sekar'&&walkers.some(w=>w.no===JADWAL[k].no)))]; }
const tujuan=()=>keKelas&&(ngaji.adaKelas()||(keKelas=0))?{p:'mushola',spot:ngaji.TEMPAT[murid()[0]],kelas:1}:tanam()||goal();
/** the ground point of the next goal in this place: the person or thing itself, or the exit that leads there */
function aimAt(){ const g=tujuan(); if(!g||g.sendiri||!here()) return null; if(g.p!==here()){ const n=hop(here(),g.p),e=n&&W.place.m.exits.find(x=>x.to===n); return e?{xz:W.xz(...e.at),exit:e}:null; } if(g.petak!==undefined){ const q=(W.place.m.plots||[]).find(([i])=>i===g.petak); return q?{xz:W.xz(q[1],q[2]),g}:null; } return {xz:spotOf(g.spot),g}; }
let guiding=false;
/** "Jalan ke sana": walk to the next goal, through the places in between, and start what waits there */
export function guide(){ if(!here()){ guiding=true; return; } const a=aimAt(); if(!a){ guiding=false; return; } guiding=true; if(a.exit){ const c=W.near(...a.xz); if(c) walkTo([c],a.exit.door?()=>enterDoor(a.exit):null); return; } guiding=false;
  if(a.g.petak!==undefined){ const [x,z]=a.xz; selPlot=a.g.petak; walkTo(W.around([x-1.45,x+1.45,z-1.15,z+1.15]),()=>interact({type:'plot',i:a.g.petak})); return; }
  if(a.g.buku){ const c=W.near(...spotOf('rak')); if(c) walkTo([c],mushola); return; } const kls=a.g.kelas; if(kls) keKelas=0; const p=people().find(q=>kls?q.kelas===1:q.mark); if(p) walkTo(W.around([p.x-.2,p.x+.2,p.z-.2,p.z+.2]),()=>interact({type:'person',p})); }
/** Walking into the glowing spot on a path leads to the next place. */
const ZONA=1.5; function leave(ex){ me.path=[]; if(visiting&&!['kebun','lahan','kades'].includes(ex.to)||!openTo(ex)||!visiting&&mula.tahan(ex)) return false; me.onArrive=null; if(ex.to==='dagang'){ S.at={s:'desa',...backFrom(ex)}; save(); hooks.worldEnter&&hooks.worldEnter(); } else travel(ex.to,here()); return true; }
/** The spot itself, as in other games: a glowing circle on the ground with rings that rise from it. gold = the way to the next goal */
function pusaran(g,X,Y,t,gold){ if(calm()) t=600; const c=gold?'255,214,92':'190,236,255', R=gold?92:74, puls=1+Math.sin(t/300)*.05; g.save(); g.translate(X,Y); g.scale(1,.6); const q=g.createRadialGradient(0,0,0,0,0,R*1.25); q.addColorStop(0,`rgba(${c},${gold?.75:.5})`); q.addColorStop(.6,`rgba(${c},${gold?.4:.24})`); q.addColorStop(1,`rgba(${c},0)`); g.fillStyle=q; g.beginPath(); g.arc(0,0,R*1.25,0,7); g.fill();
  g.strokeStyle='rgba(59,34,24,.35)'; g.lineWidth=11; g.beginPath(); g.arc(0,0,R*puls,0,7); g.stroke(); g.strokeStyle=`rgba(${c},.95)`; g.lineWidth=6; g.stroke(); g.strokeStyle='rgba(255,255,255,.9)'; g.lineWidth=5; g.setLineDash([26,24]); g.lineDashOffset=-t/22; g.beginPath(); g.arc(0,0,R*.72,0,7); g.stroke(); g.restore();
  g.save(); g.lineWidth=5; for(let i=0;i<3;i++){ const a=(t/1700+i/3)%1; g.strokeStyle=`rgba(${c},${(Math.sin(a*Math.PI)*.8).toFixed(2)})`; g.beginPath(); g.ellipse(X,Y-a*92,R*(1-a*.25),R*.6*(1-a*.25),0,0,7); g.stroke(); }
  for(let i=0;i<7;i++){ const a=(t/1500+i*.37)%1, r=R*.75, w=i*2.4; g.globalAlpha=Math.sin(a*Math.PI); g.fillStyle=gold?'#fff3b8':'#ffffff'; g.beginPath(); g.arc(X+Math.cos(w)*r,Y+Math.sin(w)*r*.6-a*110,4.5,0,7); g.fill(); } g.restore(); }
/** a building's door: entered by tapping it (or with the guide), never by just walking past. Someone's home: knock and greet first
 *  (quran:24:27), once a day for every home; there is always someone who answers. */
function enterDoor(ex){ if(visiting||stageCast||!openTo(ex)) return; me.path=[]; me.onArrive=null; const masuk=()=>travel(ex.to,here()); if(!/^rumah/.test(ex.to)||S.salam&&S.salam.d===S.day&&S.salam[ex.to]) return masuk();
  const ada=siapaDi(ex.to,S.min,lampCount(),hop,adaWarga,S.subuh===S.day)[0], L=[{t:'Tok, tok, tok… Kamu mengetuk pintu dan memberi salam: "Assalamu\'alaikum!"'},ada?{who:cerita.who(ada.k),t:'Wa\'alaikumussalam, {n}! Silakan masuk.',mood:'senang'}:{t:'Dari dalam ada yang menjawab, "Wa\'alaikumussalam. Silakan masuk!"'}];
  if(!S.salam) L.unshift({who:KAKEK,t:'Sebelum masuk ke rumah orang, kita minta izin dan memberi salam dulu, ya.'}); dialog(null,L,[['Masuk ▸',()=>{ if(!S.salam||S.salam.d!==S.day) S.salam={d:S.day}; S.salam[ex.to]=1; save(); masuk(); },'green']]); }
/* ---------- farm screen ---------- */
export function villageProgress(){ const lab={boss1:'Tangkap maling sayur',boss2:'Ikut Lomba Gerobak Sapi',boss3:'Antar bekal anak yatim',boss4:'Usir hama ulat'};
  const list=EVENTS.map(e=>[typeof e==='number'?'Bantu '+QUEST[e].npc+' ('+BY[e].name+')':lab[e],done(e)]);
  return {list,done:list.filter(x=>x[1]).length,total:list.length}; }
export function farm(){
  stopAudio(); layer.replaceChildren(); stageCast=null; kenang=0; night=dawn=senja=false; visiting=false; dlgBusy=false; pulang=null; me.hold=me.act=''; me.em=null; me.lihat=null; me.laju=0; me.pose=me.look2=null; kamera(null);
  const vp=villageProgress();
  root.replaceChildren($(`<div class="farmview">
    <div class="hud"><div class="grow">${esc(S.name)}</div>
      <div class="chip" title="Koin Makna"><img alt="" src="${ICON.coin}"><span id="coins">${S.coins}</span></div>
      <button class="chip lvchip" id="lvl" title="Level Petani">Lv ${pLevel()}<span class="minibar"><i style="width:${(()=>{const L=pLevel(),n=LV_XP[L+1];return n?Math.min(100,(S.xp-LV_XP[L])/(n-LV_XP[L])*100):100;})()}%"></i></span></button>
      <button class="btn ghost icon" id="jrn" aria-label="Jurnal Misi">📜</button>
      <button class="btn ghost icon" id="book" aria-label="Buku Kata">📖</button>
      <button class="btn ghost icon" id="gear" aria-label="Pengaturan">⚙</button></div>
    <div class="hud2" data-ov="top"><div class="clock">Hari ${S.day} · <span id="clk">${clockStr()}</span></div>
      <div class="vbar"><span id="plc">${esc(L10(NAMES[here()]||'Desa'))}</span><div class="track"><div class="fillb" style="width:${vp.done/vp.total*100}%"></div></div><span>${vp.done}/${vp.total}</span></div></div>
    <canvas id="farm" class="fullmap" aria-label="Desamu. Ketuk tempat untuk berjalan."></canvas>
    <div class="frame dialog" id="dlg" data-ov="bottom"></div></div>`));
  cv=document.getElementById('farm'); W.attach(cv,root.querySelector('.farmview'),150);
  cv.onclick=onTap; pasangTuas(document.getElementById('dlg'),aksiTuas,onTap);
  document.getElementById('gear').onclick=parentView;
  document.getElementById('book').onclick=bookView;
  document.getElementById('jrn').onclick=journal; document.getElementById('lvl').onclick=levelView; // v4: Lv → Level Petani, 📜 → missions
  setTimeout(flushNotes,700);
  idleDialog();
  if(tanam()) dialog(KAKEK,[`Kamu punya Benih ${QUEST[S.pendingPlant].cropName}! Jalan ke petak tanah yang kosong, lalu ketuk petaknya untuk menanam.`]);
  walkers=[]; const at=S.at||{s:'kebun'}; travel(at.s,at.x===undefined?null:[at.x,at.z],true);
  cancelAnimationFrame(raf); lastT=performance.now(); loop(lastT);
}
/** the dark of a story scene is still on (tests) */
export const gelap=()=>night;
/** the open places next door, the nearest exit first */
const jarak=e=>{ const [x,z]=W.xz(...e.at); return Math.hypot(me.x-x,me.z-z); }, tetangga=()=>[...new Set(W.place.m.exits.filter(e=>e.to!==here()&&LINKS[e.to]&&openTo(e)).sort((a,b)=>jarak(a)-jarak(b)).map(e=>e.to))].slice(0,4);
let menuju='', cekT=0;                                     // the place the player is walking towards: its pictures come first
/** Go to a place. pos = ground point, or the place the player comes from (arrive at that exit). */
export async function travel(to,pos,quiet){
  clearTimeout(stepT); // a villager's arrival planned for the place we are leaving must not start on the way
  const f=here()===to?null:$(`<div class="placefade${quiet?' on':''}"><b>${esc(L10(NAMES[to]))}</b></div>`); if(f){ document.body.append(f); requestAnimationFrame(()=>f.classList.add('on')); }
  let ok=true; try{ ok=await W.enter(to,f&&!quiet?new Promise(r=>setTimeout(r,230)):null); }catch(e){ ok=false; toast('Tempat ini belum bisa dimuat. Cek internet, lalu coba lagi.'); if(!W.place&&to!=='kebun'){ if(f) f.remove(); return travel('kebun',null,true); } }
  if(ok){ let p=pos; if(typeof pos==='string'||!pos){ const ex=typeof pos==='string'&&W.meta(to).exits.find(e=>e.to===pos); if(ex&&ex.out) p=W.xz(...ex.out); else if(ex){ const [u,v]=ex.at,d=Math.hypot(u,v),k=(d-2.6)/d; p=W.xz(u*k,v*k); } else p=to==='kebun'?doorXZ():spotOf(Object.keys(W.meta(to).spots)[0],to); }
    await W.ready([...new Set(things().filter(s=>s.name!=='crops').map(s=>s.name))]); placeSolid(); const c=W.near(p[0],p[1])||W.near(0,0); me.x=(c[0]-39.5)*.5; me.z=(c[1]-39.5)*.5; me.path=[]; me.onArrive=null; baruKeluar=typeof pos==='string'&&W.meta(to).exits.find(e=>e.door&&e.to===pos)||null; sawExit=typeof pos==='string'&&W.meta(to).exits.find(e=>!e.door&&Math.hypot(me.x-W.xz(...e.at)[0],me.z-W.xz(...e.at)[1])<ZONA)||null; W.view.snap=true; readyT=performance.now();
    if(!visiting&&!stageCast){ S.at={s:to,x:me.x,z:me.z}; save(); } walkers=[]; const el=document.getElementById('plc'); if(el) el.textContent=L10(NAMES[to]); W.fit(); if(!dlgBusy&&cv&&document.getElementById('dlg')) idleDialog();
    hangatkan(lookOf(S.avatar)); menuju=''; if(!visiting) setTimeout(()=>{ if(here()===to&&!stageCast&&!menuju) W.siapkan(tetangga(),bendaDi); if(to==='desa') fetch(new URL('../img/niaga/kecil/desa.webp',import.meta.url)).catch(()=>{}); },1000);
    warmFaces(); clearTimeout(stepT); stepT=setTimeout(()=>{ if(salat.sedangSalat()) return; stepEvents(); fixNews(); ceritaKebun(); },500); if(guiding) setTimeout(()=>{ if(guiding&&here()===to&&!stageCast) guide(); },350); }
  else if(here()&&!visiting){ sawExit=null; clearTimeout(stepT); stepT=setTimeout(()=>{ if(!salat.sedangSalat()) stepEvents(); },500); }
  if(f){ let n=4; const t0=performance.now(), buka=()=>{ if(--n>0||!W.lengkap()&&performance.now()-t0<1500) return requestAnimationFrame(buka); f.classList.remove('on'); setTimeout(()=>f.remove(),260); }; requestAnimationFrame(buka); } // the first, heavy frames stay behind the fade
  return ok; }
let stepT=null;
/** load the faces of the people who will speak next, so nobody appears late */
function warmFaces(){ if(visiting) return; const g=goal(); if(g&&g.c&&g.c.c){ const m={}; g.c.c.langkah.forEach(l=>{ if(l.siapa&&l.siapa!=='kamu') (m[l.siapa]=m[l.siapa]||new Set()).add(l.rasa||'biasa'); }); Object.entries(m).forEach(([k,s])=>warm(cerita.who(k).look,[...s,'salam'])); } else if(g&&g.e) warm(evLook(g.e),['biasa','salam']); else if(here()==='kebun') warm(KAKEK.look,['biasa','senang']); }
/** where the camera looks when it is not on the player: {at: () => [x,z], zoom}; null = the player */
let cam=null, camSlow=0; const tenang=matchMedia('(prefers-reduced-motion: reduce)'), calm=()=>tenang.matches;
function kamera(at,zoom=1.2){ if(!at&&!cam) return; cam=at?{at,zoom:calm()?1:zoom}:null; if(!at) camSlow=performance.now()+1400; W.view.zoomTo=cam?cam.zoom:1; if(!cam) W.view.raise=0; }
/** what the camera is on now; also sets how slowly it moves */
function focus(){ W.view.ease=cam?430:performance.now()<camSlow?300:170; if(!cam) return me; const [x,z]=cam.at(); return {x,z}; }
/** Story stage (js/cerita.js, js/prolog.js): be in this place, with these people standing there. adegan = the directions of this line
 *  (js/adegan.js): {baru: the scene opens here, mundur: stepped back, before, after, tangan, gerak, sorot, dekat, siapa, rasa, teks}. */
let pulang=null;                                           // where the player stood before a story moved them
export async function stage({tempat,pemain,malam,benda,aku,tears,kenangan},adegan){ if(kenang!==(kenangan|0)){ kenang=kenangan|0; }
  const A=adegan||{gerak:[],after:{...pemain,kamu:aku},before:{...pemain,kamu:aku},tangan:{}}, opens=!stageCast||A.baru&&!A.mundur, same=here()===tempat&&!!stageCast;
  if(A.baru&&!A.mundur&&same&&!calm()){ const f=$('<div class="placefade"></div>'); document.body.append(f); requestAnimationFrame(()=>f.classList.add('on')); await new Promise(r=>setTimeout(r,240)); setTimeout(()=>{ f.classList.remove('on'); setTimeout(()=>f.remove(),260); },90); }
  dawn=malam==='subuh'; senja=malam==='sore'; night=!!malam&&!dawn&&!senja; cariT=jejakT=null; stageThings=benda||[]; stageTears=!!tears;
  const old=stageCast||[], keys=Object.keys(pemain), fresh=opens||!same||keys.length!==old.length||keys.some(k=>!old.find(a=>a.k===k));
  stageCast=keys.map(k=>{ const o=!fresh&&old.find(a=>a.k===k), [x,z]=W.xz(...A.before[k]); return o||{k,x,z,dir:0,path:[]}; });
  if(here()!==tempat) await travel(tempat,null); if(!stageCast) return; placeSolid();
  const put=(a,q)=>{ [a.x,a.z]=W.xz(...q); a.path=[]; }, putMe=q=>{ const c=W.near(...W.xz(...q)); me.x=(c[0]-39.5)*.5; me.z=(c[1]-39.5)*.5; me.path=[]; me.dir=0; };
  const go=(a,q,run)=>{ const [x,z]=W.xz(...q), c=W.near(x,z), p=c&&W.route(a.x,a.z,[c])||[]; if(a===me&&c&&Math.hypot((c[0]-39.5)*.5-x,(c[1]-39.5)*.5-z)>.4) a.path=p; else a.path=[...p.slice(0,-1),[x,z]]; a.laju=run?4.6:2.5; };
  const moves=A.mundur||calm()?[]:A.gerak, mv=k=>moves.find(m=>m.s===k&&(m.ke||m.dari)), sit=(a,k,where)=>{ const m=mv(k), to=A.after[k]; a.hold=A.tangan[k]||''; a.act=''; a.em=null; a.lihat=null;
    if(m){ if(m.dari) where(a,m.dari); else if(fresh&&A.before[k]) where(a,A.before[k]); if(to) go(a,to,m.cepat); } else if(to&&(fresh||A.mundur||!a.path.length&&Math.hypot(a.x-W.xz(...to)[0],a.z-W.xz(...to)[1])>.6)) where(a,to); };
  stageCast.forEach(a=>sit(a,a.k,put));
  if(A.after.kamu){ if(!pulang) pulang=[me.x,me.z]; sit(me,'kamu',(a,q)=>putMe(q)); }
  else { me.hold=me.act=''; me.em=null; me.lihat=null; if(pulang&&!fresh){ [me.x,me.z]=pulang; me.path=[]; pulang=null; } const mx=stageCast.reduce((s,a)=>s+a.x,0)/stageCast.length,mz=stageCast.reduce((s,a)=>s+a.z,0)/stageCast.length; if(Math.hypot(me.x-mx,me.z-mz)>3.4){ const c=W.near(mx+1.1,mz+1.1); if(c){ const p=W.route(me.x,me.z,[c]); if(p&&p.length<40) me.path=p; else { me.x=(c[0]-39.5)*.5; me.z=(c[1]-39.5)*.5; } } } }
  // who looks at whom, the reactions, the camera
  const actor=k=>k==='kamu'?me:stageCast.find(a=>a.k===k), all=[...stageCast,me], says=A.siapa&&actor(A.siapa), t0=performance.now();
  const spot=q=>typeof q==='string'?(q==='padi'?(()=>{ const p=(W.place.m.plots||[]).find(([i])=>S.plots[i]&&S.plots[i].no===1); return p?()=>W.xz(p[1],p[2]):null; })():(a=>a&&(()=>[a.x,a.z]))(actor(q))):q?()=>W.xz(...q):null;
  all.forEach(a=>{ const k=a===me?'kamu':a.k, m=A.gerak.find(m=>m.s===k&&m.lihat); a.lihat=m?spot(m.lihat):says&&says!==a?()=>[says.x,says.z]:null; if(!a.path.length) hadap(a); });
  if(says){ const [em,pose]=otomatis(A.rasa,A.teks); if(em) says.em={k:em,t:t0+120}; if(pose) says.act=pose; }
  A.gerak.forEach(m=>{ const a=actor(m.s); if(a&&m.a!==undefined&&!A.mundur) a.em=m.a?{k:m.a,t:m.ke||m.dari?Infinity:t0+(m.t||0)}:null; if(a&&['doa','tunduk'].includes(m.a)){ a.act=m.a; a.em=null; } });
  if(all.some(a=>a.em&&a.em.k==='kaget')) sfx.pop();
  const mid=()=>[all.reduce((s,a)=>s+a.x,0)/all.length,all.reduce((s,a)=>s+a.z,0)/all.length], on=spot(A.sorot), walker=!says&&A.gerak.find(m=>m.ke||m.dari), main=on||(says?()=>{ const [x,z]=mid(); return [says.x*.75+x*.25,says.z*.75+z*.25]; }:walker?spot(walker.s):mid);
  if(fresh&&!calm()){ kamera(mid,1); W.view.snap=true; } kamera(main,A.dekat||(on?1.3:says?(A.rasa==='sedih'?1.26:1.16):walker?1.2:1.08));
  W.view.raise=says?Math.min(250,Math.max(130,innerHeight*.31))*.5:0; }
/** turn to the one this person listens to, or to the middle of the others; faces stay visible */
function hadap(a){ if(!stageCast) return; let q=a.lihat&&a.lihat(); if(!q){ const o=[...stageCast,me].filter(b=>b!==a); if(a!==me&&stageCast.length===1){ a.dir=0; return; } q=[o.reduce((s,b)=>s+b.x,0)/o.length,o.reduce((s,b)=>s+b.z,0)/o.length]; } const [du,dv]=W.uv(q[0]-a.x,q[1]-a.z); if(Math.hypot(du,dv)>.1) a.dir=dirOf(du,a.lihat&&a===me?dv:Math.max(dv,.25*Math.abs(du))); }
/** one frame of the scene: walking, and the reaction that waits for the end of a walk */
function stageTick(dt,t){ for(const a of [...stageCast,me]){ if(a!==me&&a.path&&a.path.length) W.advance(a,dt,a.laju||2.5); if(a.path&&a.path.length){ a.walks=1; continue; } if(a.walks){ a.walks=0; hadap(a); } if(a.em&&a.em.t===Infinity){ a.em.t=t; if(a.em.k==='kaget') sfx.pop(); } } }
/** how somebody is drawn now: pose, height of a jump, shaking */
function gaya(a,t){ const [hop,sway]=a.em?gerakan(a.em.k,t-a.em.t):[0,0], walks=a.path&&a.path.length; return {pose:a.pose||(walks?(a.hold?a.hold+':'+(1+Math.floor(t/130)%4):null):a.act||a.hold||null),hop:calm()?0:hop,sway:calm()?0:sway}; }

/* what is solid here besides the painted things */
function placeSolid(){ const p=here(),b=[]; if(p==='kebun'){ b.push(houseFr()); const e=npcAt(); if(e){ const [x,z]=evXZ(); b.push([x-.2,x+.2,z-.2,z+.2]); } if(S.chest){ const [x,z]=spotOf('peti'); b.push([x-.4,x+.4,z-.3,z+.3]); } }
  if(p==='desa'){ const [x,z]=W.xz(...GRAVE); b.push([x-.9,x+.9,z-.6,z+.6]); }
  if(p==='hutan'){ const [x,z]=W.xz(...JATI); b.push([x-1.75,x+1.75,z-1.5,z+1.5]); }
  if(stageCast) stageThings.forEach(([n,a])=>{ if(/^(pondok|sekat|sajadah)/.test(n)) return; const [x,z]=W.xz(...a); b.push([x-.3,x+.3,z-.3,z+.3]); });
  if(p==='kampung') lots().forEach(([x,z],i)=>{ if(villagers()[i]) b.push(kavFr(i)); else if(i===villagers().length) b.push([x-.2,x+.2,z-.2,z+.2]); });
  W.place.m.exits.forEach(e=>{ if(e.log&&!openTo(e)){ const [a,c]=e.log.map(q=>W.xz(...q)); for(let i=0;i<=8;i++){ const x=a[0]+(c[0]-a[0])*i/8,z=a[1]+(c[1]-a[1])*i/8; b.push([x-.25,x+.25,z-.25,z+.25]); } } });
  people().forEach(q=>{ if(q!==me&&!q.path) b.push([q.x-.2,q.x+.2,q.z-.2,q.z+.2]); }); W.setSolid(b); }

/** everybody on screen now, the player last */
export function people(){ const p=here(),out=[],add=(look,xz,o)=>out.push({look,x:xz[0],z:xz[1],dir:0,...o}); if(!p) return out; if(pouring) out.push(...pouring.cast); me.look=lookOf(S.avatar);
  if(stageCast){ const t=performance.now(); stageCast.forEach(a=>out.push({look:a.look2||cerita.who(a.k).look,x:a.x,z:a.z,dir:a.dir|0,path:a.path,cast:1,k:a.k,em:a.em,hold:a.hold,...gaya(a,t)})); out.push({...me,look:me.look2||me.look,...gaya(me,t),aku:1}); return out; }
  if(visiting){ out.push(me); return out; }
  const g=goal(),c=g&&g.c&&g.c.c&&g.p===p?g.c.c:null,cast=c?Object.keys(c.pemain):[]; if(c) cast.forEach(k=>add(cerita.who(k).look,spotOf(c.pemain[k]),{story:k===c.temui?g.c:1,mark:k===c.temui,npc:cerita.who(k)}));
  if(p==='kebun'){ if(hasBook()||S.name){ if(!cast.includes('kakek')&&!hidup.has('kakek')&&(!hasBook()||!hidup.siap)) add(KAKEK.look,[doorXZ()[0]+1.7,doorXZ()[1]+.2],{kakek:1,npc:KAKEK,mark:!!(g&&g.tur)}); const e=npcAt(); if(e) add(evLook(e),evXZ(),{ev:e,mark:1}); if(hasBook()&&e!==1&&!cast.includes('adik')&&!ngaji.adaKelas()&&!walkers.some(w=>w.no===1)) add(QUEST[1].look,W.xz(-9.4,1.4),{adik:1,dir:7,npc:QUEST[1]}); } }
  if(p==='kamar'&&mula.tidur()) add(QUEST[1].look,[4.45,-2.78],{tidur:1,atas:1,pose:'tidur',dir:0,npc:QUEST[1]}); // Ara sleeps in
  if(p==='mushola'&&ngaji.adaKelas()){ murid().forEach((k,i)=>add(cerita.who(k).look,W.xz(...ngaji.TEMPAT[k]),{kelas:i?2:1,mark:!i,dir:dirOf(1,-1),npc:cerita.who(k)})); }
  { const t=performance.now(); hidup.forEach((a,k)=>{ if(!a.hilang) out.push({look:cerita.who(k).look,x:a.x,z:a.z,dir:a.dir|0,path:a.path,warga:a,no:JADWAL[k].no&&k!=='sekar'?JADWAL[k].no:undefined,kakek:k==='kakek'&&p==='kebun'?1:undefined,mark:k==='kakek'&&!!(g&&g.tur&&g.p===p),npc:cerita.who(k),hold:a.hold,...gaya(a,t)}); }); }
  walkers.forEach(w=>out.push(w)); out.push(me); return pouring&&pouring.cast.length?out.filter(p=>!p.adik):out; } // Ara is in one place at a time
/* ---------- everybody's own day (js/jadwal.js) ---------- */
const hidup=new Map(); let wargaDi='', wargaMin=0;
/** may k walk around now? People a story or an event needs wait at their own spot instead */
function adaWarga(k){ if(!hasBook()||diKelas(k)) return false; const g=goal(); if(g&&g.c&&g.c.c&&(k in g.c.c.pemain||(g.c.c.hilang||[]).includes(k))) return false; const no=JADWAL[k].no; if(!no) return true; if(k!=='sekar'&&walkers.some(w=>w.no===no)) return false; const e=activeEvent(); if(e&&k!=='sekar'&&giverNo(e)===no&&(typeof e==='string'||S.arrived&&S.arrived[e]||here()==='kebun')) return false; const v=villagers().find(v=>v.no===no); return !!v&&!v.away; }
const pintuKe=to=>{ const e=W.place.m.exits.find(x=>x.to===to); return e?W.xz(...(e.door&&e.out||e.at)):null; };
function jalanKe(a,to){ const c=W.near(...to), p=c&&W.route(a.x,a.z,[c])||[]; a.path=p.length||c?[...p.slice(0,-1),to]:[to]; }
function wargaTick(dt,t){
  if(stageCast||visiting||!hasBook()){ hidup.clear(); hidup.siap=0; return; } if(wargaDi!==here()||Math.abs(S.min-wargaMin)>30){ hidup.clear(); wargaDi=here(); } wargaMin=S.min; hidup.siap=1; const lamps=lampCount(), h=6+S.min/60, sholat=here()==='mushola'&&h>=SALAT[0]&&h<SALAT[1];
  for(const k in JADWAL){ let a=hidup.get(k); const q=adaWarga(k)?posisi(k,S.min,lamps,hop,S.subuh===S.day&&!(k==='kakek'&&perluKeliling())):null; if(!q||q.p!==here()){ if(a) hidup.delete(k); continue; }
    const tuju=q.ke?pintuKe(q.ke):q.uv==='pintu'?[doorXZ()[0]+1.7,doorXZ()[1]+.2]:W.xz(...q.uv); if(!tuju){ hidup.delete(k); continue; }
    if(!a){ const asal=q.since<40&&(q.dari?pintuKe(q.dari):q.ke?q.uv==='pintu'?[doorXZ()[0]+1.7,doorXZ()[1]+.2]:W.xz(...q.uv):null); a={k,x:(asal||tuju)[0],z:(asal||tuju)[1],dir:0,path:[]}; hidup.set(k,a); if(asal){ jalanKe(a,tuju); W.advance(a,q.since*1000,2.1); } }
    else if(a.key!==q.key){ a.hilang=0; jalanKe(a,tuju); }
    a.key=q.key; a.baris=ucapan(k,q,!JADWAL[k].no||S.solved[JADWAL[k].no]); a.ke=q.ke; a.hold=q.hold&&!q.ke?q.hold:h>18.8&&q.ke?'lampu':'';
    if(bicara===a&&dlgBusy||t<(a.diam||0)){ const [du,dv]=W.uv(me.x-a.x,me.z-a.z); a.dir=dirOf(du,Math.max(dv,.25*Math.abs(du))); continue; } if(bicara===a) bicara=null;
    if(a.path.length) W.advance(a,dt,2.1); else if(a.ke) a.hilang=1; else a.dir=here()==='mushola'?dirOf(1,-1):0; a.act=sholat&&!a.path.length?'tunduk':''; } }
let bicara=null;
/** talk to somebody in the middle of their day */
function wargaTalk(p){ const a=p.warga; if(a.act==='tunduk') return dialog(null,['Mereka sedang salat. Tunggu sebentar, ya.']); if(p.kakek&&!a.ke) return kakekTalk(); if(p.no&&renoReady(p.no)) return villagerTalk(p.no); bicara=a; a.diam=performance.now()+2500; dialog(p.npc,[a.baris]); }
/** houses, crops, … that depend on the player's progress */
/** the cut-outs a place next door will need, to fetch them ahead (js/world.js siapkan) */
/** what must be on the device before the game starts (js/peta.js): the places of every day, not the nature ones (Ricky, 2026-12-30) */
export function petaInti(){ let b=[]; for(const n of ['kebun','desa','kampung']) try{ b.push(...bendaDi(n)); }catch(e){} return W.berkasDari(['kebun','desa','kampung','lahan','kades'],[...b,'crops'],isNight()?20:6+(S.min||0)/60); }
function bendaDi(p){ return p==='kampung'?lots().map((_,i)=>{ const v=villagers()[i]; return v?`huni${i}_${Math.min(2,(S.vh||{})[v.no]||0)}`:i===villagers().length?'kavling':null; }).filter(Boolean):p==='kebun'?['rumah'+Math.min(4,S.house|0)]:p==='desa'?['makam']:p==='sungai'?[0,1,2,3,4,5].map(i=>'kincir'+i):p==='hutan'?[roofBroken()?'pondok0':'pondok1']:[]; }
function things(){ const p=here(),out=[],box=n=>W.propBox(n),put=(name,xz,o)=>{ if(box(name)) out.push({name,x:xz[0],z:xz[1],box:box(name),...o}); };
  if(p==='kebun'){ put('rumah'+Math.min(4,S.house|0),houseXZ(),{fr:houseFr()}); if(S.chest){ const [x,z]=spotOf('peti'); put('peti',[x,z],{fr:[x-.4,x+.4,z-.3,z+.3]}); } [['boss1','perak'],['boss2',S.bestRace===1?'emas':S.bestRace===2?'perak':'perunggu'],['boss3','hijau'],['boss4','zamrud']].forEach(([b,n],i)=>{ if(S.trophies[b]){ const [x,z]=W.xz(-10.6+i*.95,-1.7+i*.62); put(n,[x,z],{fr:[x-.3,x+.3,z-.3,z+.3]}); } }); }
  if(p==='desa'){ const [x,z]=W.xz(...GRAVE); put('makam',[x,z],{fr:[x-.9,x+.9,z-.6,z+.6]}); }
  if(p==='sungai'){ const [x,z]=W.xz(...W.place.m.roda),n='kincir'+(calm()?0:Math.floor(performance.now()/170)%6),q=box(n); if(q) out.push({name:n,x:x+.25,z:z+.25,box:q,slot:'roda',fr:[x-1.2,x+1.2,z-1.2,z+1.2]}); }
  if(p==='hutan'){ const [x,z]=W.xz(...JATI); put(roofBroken()?'pondok0':'pondok1',[x,z],{fr:[x-1.75,x+1.75,z-1.5,z+1.5]}); }
  if(p==='kampung') lots().forEach(([x,z],i)=>{ const v=villagers()[i],n=v&&!walkers.some(w=>w.no===v.no)?`huni${i}_${Math.min(2,(S.vh||{})[v.no]||0)}`:null; if(n) put(n,[x,z],{fr:kavFr(i),slot:'huni'+i}); else if(i<=villagers().length) put('kavling',[x,z],{fr:[x-.3,x+.3,z-.3,z+.3]}); });
  if(stageCast) stageThings.forEach(([n,a])=>{ if(n.startsWith('pondok')) return; const [x,z]=W.xz(...a); put(n,[x,z],{fr:n==='sekat'?[x-.55,x+.55,z-.04,z+.04]:n==='sajadah'?[x-.05,x+.05,z-.95,z-.9]:[x-.3,x+.3,z-.3,z+.3]}); });
  W.place.m.exits.forEach(e=>{ if(e.log&&!openTo(e)){ const [a,c]=e.log,xz=W.xz((a[0]+c[0])/2,(a[1]+c[1])/2); put(Math.abs(a[0]-c[0])>1?'batangA':'batangB',xz,{fr:[xz[0]-.6,xz[0]+.6,xz[1]-.6,xz[1]+.6]}); } });
  (W.place.m.plots||[]).forEach(([i,u,v])=>{ const q=S.plots[i]; if(!q) return; const r=W.cropRow(QUEST[q.no].crop),st=[0,1,1,2,3][stageOf(q)],xz=W.xz(u,v); if(r>=0) out.push({name:'crops',x:xz[0],z:xz[1],box:[260,230,130,152],sx:st*260,sy:r*230,fr:[xz[0]-1.4,xz[0]+1.4,xz[1]-1.1,xz[1]+1.1]}); });
  return out; }

/* ---------- drawing ---------- */
export function fitCanvas(){ W.fit(); }
let hiddenAt=0,lastProbe=0;
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'){ hiddenAt=Date.now(); return; } if(hiddenAt&&Date.now()-hiddenAt>15000||!canvasesOk()){ flushSprites(); W.heal(); } hiddenAt=0; });
window.addEventListener('pageshow',e=>{ if(e.persisted||!canvasesOk()){ flushSprites(); W.heal(); } });
window.addEventListener('km-gfx',()=>{ fxOff=false; W.fit(); }); window.addEventListener('km-eyes',()=>{ if(document.getElementById('farm')&&!dlgBusy&&!visiting) idleDialog(); });
/** moving water in Sungai and Mata Air: white streaks that fall with the curug, and glints that drift with the stream (m.jatuh, m.arus) */
function airMengalir(g,t){ const m=W.place.m; if(!m.arus||calm()) return; const v=W.view, on=(X,Y)=>X>v.x-40&&X<v.x+v.w+40&&Y>v.y-60&&Y<v.y+v.h+60; g.save(); g.lineCap='round';
  if(m.jatuh){ const [cu,F]=m.jatuh,n=F.length-1,at=(x,s)=>{ const k=Math.min(n-1,Math.floor(s)),f=s-k,a=F[k],b=F[k+1]; return W.px(...W.xz(cu+x*(a[2]+(b[2]-a[2])*f),a[0]+(b[0]-a[0])*f),a[1]+(b[1]-a[1])*f); }; for(let i=0;i<34;i++){ const x=((i*.618)%1-.5)*1.8,s=((t/1500*(1+(i%5)*.08)+i*.377)%1)*(n-.4),p=at(x,s),q=at(x,Math.min(n,s+.38)); if(!on(...p)) continue; g.strokeStyle='rgba(255,255,255,'+(.35+(i%3)*.18)+')'; g.lineWidth=2+(i%3); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
    const [X,Y]=at(0,n); for(let i=0;i<3;i++){ const a=(t/2600+i/3)%1; g.strokeStyle=`rgba(235,250,252,${(.55*(1-a)).toFixed(2)})`; g.lineWidth=3; g.beginPath(); g.ellipse(X,Y+16,60+a*85,14+a*34,0,.15,Math.PI-.15); g.stroke(); } }
  const L=m.arus,len=[]; let sum=0; for(let i=1;i<L.length;i++){ sum+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]); len.push(sum); } const on2=(d,o)=>{ let i=len.findIndex(q=>q>=d); if(i<0) i=len.length-1; const a=L[i],b=L[i+1],l=len[i]-(i?len[i-1]:0),f=(d-(i?len[i-1]:0))/l,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l; return W.px(...W.xz(a[0]+(b[0]-a[0])*f+nx*o,a[1]+(b[1]-a[1])*f+ny*o),-.28); };
  const start=m.jatuh?1.4:0; for(let i=0;i<26;i++){ const d=start+((t/1000*.85+i*1.37)%(sum-start-.6)),o=((i*.618)%1-.5)*1.05,p=on2(d,o); if(!on(...p)) continue; const q=on2(Math.min(sum,d+.42),o); g.strokeStyle=`rgba(226,247,250,${(.3+.35*Math.abs(Math.sin(t/700+i))).toFixed(2)})`; g.lineWidth=2.6; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } g.restore(); }
const quadPath=(g,x,z,a,b)=>{ g.beginPath(); [[-a,-b],[a,-b],[a,b],[-a,b]].forEach(([p,q],i)=>g[i?'lineTo':'moveTo'](...W.px(x+p,z+q,.12))); g.closePath(); };
export function draw(t){
  if(!here()) return; const h=6+S.min/60, inside=!!W.place.m.inside, dark=!inside&&(night||isNight()), lite=gfxLite()||fxOff; let tint=null;
  if(night) tint='rgba(22,28,92,.42)'; else if(stageCast&&senja) tint='rgba(255,132,40,.24)'; else if(h>=16&&h<18) tint=`rgba(255,140,40,${((h-16)/2*.18).toFixed(3)})`; else if(h>=18) tint=`rgba(24,30,96,${(.22+Math.min(1,(h-18)/4)*.22).toFixed(3)})`; else if(h<7) tint=`rgba(255,200,120,${((7-h)*.12).toFixed(3)})`;
  const home=(here()in LIHAT||['kamar','rumahsari','pesantren','rumahkota'].includes(here())), eve=night||!dawn&&isNight();
  if(home&&dawn) tint='rgba(255,150,90,.2)'; else if(here()==='warung') tint=eve?'rgba(255,150,60,.13)':null; else if(home) tint=`rgba(24,22,70,${eve?.4:h>=17?.16:.03})`; else if(inside) tint=`rgba(14,12,30,${hasBook()?Math.max(.1,.42-.05*lampCount()).toFixed(2):.58})`;   // dark and dusty; every lamp makes it lighter
  if(kenang) tint=inside?'rgba(255,176,84,.2)':night?tint:'rgba(255,186,96,.24)'; // the warm colour of a memory
  const P=people(), g0=tujuan(), g0here=g0&&g0.p===here(), plots=(W.place.m.plots||[]);
  const beds=g=>{ airMengalir(g,t); if(jejakT&&stageCast) jejak(g,...W.px(...W.xz(...jejakT.di)),jejakT.benda,t,cariT); if(!stageCast){ const to=g0&&!g0here&&hop(here(),g0.p); W.place.m.exits.forEach(e=>{ if(!openTo(e)||visiting&&!['kebun','lahan','kades'].includes(e.to)||e.door&&e.to!==to) return; const [X,Y]=W.px(...W.xz(...(e.door&&e.out||e.at))); if(X>W.view.x-150&&X<W.view.x+W.view.w+150&&Y>W.view.y-150&&Y<W.view.y+W.view.h+200) pusaran(g,X,Y,t,e.to===to); }); if(g0here&&g0.petak!==undefined){ const p=plots.find(([i])=>i===g0.petak); if(p){ g.strokeStyle=`rgba(255,214,92,${(.65+Math.sin(t/260)*.3).toFixed(2)})`; g.lineWidth=9; quadPath(g,...W.xz(p[1],p[2]),1.5,1.2); g.stroke(); } } } if(pouring) pouring.ground(g); plots.forEach(([i,u,v])=>{ const [x,z]=W.xz(u,v),q=S.plots[i]; if(q&&q.watered&&!(pouring&&pouring.has(i))){ g.fillStyle='rgba(40,24,14,.38)'; quadPath(g,x,z,1.25,.95); g.fill(); } if(!q&&!visiting){ const [X,Y]=W.px(x,z,.2); g.fillStyle='rgba(255,246,222,.75)'; g.fillRect(X-15,Y-3.5,30,7); g.fillRect(X-3.5,Y-15,7,30); } if(i===selPlot){ g.strokeStyle='#FFE07A'; g.lineWidth=4; g.setLineDash([14,9]); g.lineDashOffset=-t/30; quadPath(g,x,z,1.45,1.15); g.stroke(); g.setLineDash([]); } }); if(tapFx){ const a=Math.max(0,(t-tapFx.t)/450); if(a>=1) tapFx=null; else { g.strokeStyle=`rgba(255,255,255,${(.9*(1-a)).toFixed(2)})`; g.lineWidth=4; g.beginPath(); g.ellipse(tapFx.X,tapFx.Y,10+a*22,(10+a*22)*.64,0,0,7); g.stroke(); } } };
  W.setHour(night?20:h); W.draw(t,focus(),things(),P,g=>{
    const vis=(X,Y,r=60)=>X>W.view.x-r&&X<W.view.x+W.view.w+r&&Y>W.view.y-r&&Y<W.view.y+W.view.h+r;
    if(!lite&&!inside){ if(!dark) for(let i=0;i<4;i++){ const X=(300+i*520+Math.sin(t/2300+i*2)*150)%W.lebar(),Y=420+i*230+Math.sin(t/1700+i)*70,s=butterflySprite(['#FFFFFF','#FFD23F','#F7A8C0','#BFE3FF'][i],Math.floor(t/140+i)%2); if(vis(X,Y)) g.drawImage(s.cv,X,Y,s.w*2.6,s.h*2.6); } else for(let i=0;i<16;i++){ const X=(140+i*297)%2100+Math.sin(t/900+i)*26,Y=(330+i*187)%1200+Math.cos(t/1100+i*1.7)*22,a=.3+.7*Math.abs(Math.sin(t/500+i*1.3)); if(vis(X,Y)){ g.fillStyle=`rgba(255,240,140,${a.toFixed(2)})`; g.beginPath(); g.arc(X,Y,2.6,0,7); g.fill(); } } }
    if(home){ if(!dawn&&(eve||h>=17)) (W.place.m.lamps||[]).forEach(([u,v])=>{ const [X,Y]=W.px(...W.xz(u,v),1.2); W.glow(g,X,Y,(eve?330:170)*(1+Math.sin(t/300)*.04),.85); }); }
    else if(inside){ const n=hasBook()?Math.max(1,lampCount()):0; (W.place.m.lamps||[]).slice(0,Math.min(5,n)).forEach(([u,v],i)=>{ const [X,Y]=W.px(...W.xz(u,v),2.2),b=1+Math.sin(t/300+i)*.05; g.strokeStyle='#3b2218'; g.lineWidth=2.5; g.beginPath(); g.moveTo(X,Y-62); g.lineTo(X,Y-12); g.stroke(); g.fillStyle='#ffd98a'; g.lineWidth=3; g.beginPath(); g.roundRect(X-10,Y-12,20,25,6); g.fill(); g.stroke(); W.glow(g,X,Y+20,210*b,.8); });
      if(!hasBook()){ const [X,Y]=W.px(-3.75,-1.2,1.3); W.glow(g,X,Y-8,62+Math.sin(t/400)*8,.8); g.save(); g.translate(X,Y-9); g.rotate(-.5); g.fillStyle='#8a3f2e'; g.strokeStyle='#3b2218'; g.lineWidth=2.5; g.beginPath(); g.roundRect(-13,-8,26,16,3); g.fill(); g.stroke(); g.fillStyle='#e3b552'; g.fillRect(-6,-2,12,4); g.restore(); } }
    // lights: the mushola gets one lantern for every surah whose stories are resolved
    if(here()==='desa'&&!visiting){ const n=lampCount(); (W.place.m.lamps||[]).slice(0,Math.min(5,n)).forEach(([u,v],i)=>{ const [X,Y]=W.px(...W.xz(u,v),2.7),b=1+Math.sin(t/300+i)*.06; g.fillStyle='#3b2218'; g.fillRect(X-1.5,Y-26,3,16); g.fillStyle='#ffd98a'; g.strokeStyle='#3b2218'; g.lineWidth=3; g.beginPath(); g.roundRect(X-9,Y-11,18,22,6); g.fill(); g.stroke(); W.glow(g,X,Y,(dark?120:52)*b,dark?1:.7); }); }
    if(dark&&here()==='kebun'){ const [x,z]=houseXZ(),[X,Y]=W.px(x+1,z+1.8,1.5); W.glow(g,X,Y,95); const [X2,Y2]=W.px(x+2.2,z,1.5); W.glow(g,X2,Y2,95); }
    if(dark&&here()==='kampung') villagers().forEach((v,i)=>{ const [x]=lots()[i],[X,Y]=W.px(x+.9,kavFr(i)[3]-.1,1.4); W.glow(g,X,Y,85); });
    // crops: how far they are, thirsty or ripe
    if(!stageCast) plots.forEach(([i,u,v])=>{ const q=S.plots[i]; if(!q) return; const [X,Y]=W.px(...W.xz(u,v),1.35),st=stageOf(q),need=QUEST[q.no].days; if(!vis(X,Y)) return; g.fillStyle='#3b2218'; g.beginPath(); g.roundRect(X-36,Y-8,72,15,7); g.fill(); g.fillStyle='#6b4a34'; g.beginPath(); g.roundRect(X-33,Y-5,66,9,4); g.fill(); const w=66*Math.min(1,q.days/need); if(w>3){ g.fillStyle=st===4?'#7CD35E':'#F4B400'; g.beginPath(); g.roundRect(X-33,Y-5,w,9,4); g.fill(); } if(st===4) W.sign(g,X,Y-14,'Panen',t+i*300,'#7CD35E','#1d3b12',21); else if(!q.watered){ const b=Math.sin(t/300+i)*3; g.fillStyle='#4A9BE8'; g.strokeStyle='#3b2218'; g.lineWidth=3; g.beginPath(); g.moveTo(X,Y-40+b); g.bezierCurveTo(X+13,Y-24+b,X+10,Y-14+b,X,Y-14+b); g.bezierCurveTo(X-10,Y-14+b,X-13,Y-24+b,X,Y-40+b); g.stroke(); g.fill(); } });
    sparkles.forEach(s=>{ if(s.until<t) return; const q=plots.find(a=>a[0]===s.i); if(!q) return; const [X,Y]=W.px(...W.xz(q[1],q[2]),.6); for(let k=0;k<9;k++){ const a=k/9*6.283+t/300,r=40+(t/12+k*9)%34; g.fillStyle=k%2?'#FFF6A0':'#FFFFFF'; g.beginPath(); g.arc(X+Math.cos(a)*r,Y+Math.sin(a)*r*.6,4,0,7); g.fill(); } });
    if(stageCast&&stageTears) P.forEach(p=>{ if(!p.aku&&p.look!==CAST.adik.look) return; for(let k=0;k<4;k++){ const a=(t/900+k*.25)%1; g.globalAlpha=1-a; g.fillStyle='#8fd0ff'; g.strokeStyle='#2f6fa8'; g.lineWidth=1.5; g.beginPath(); g.ellipse(p._X+(k%2?13:-13)+(k%2?1:-1)*a*7,p._Y-66+a*34,3.4,5,0,0,7); g.fill(); g.stroke(); g.globalAlpha=1; } });
    if(pouring){ pouring.draw(g); return; }
    P.forEach(p=>{ if(p.hold==='lampu') W.glow(g,p._X,p._Y-52,120*(1+Math.sin(t/260)*.05),.42); }); P.forEach(p=>{ if(p.pose==='tidur') for(let i=0;i<3;i++){ const a=(t/2600+i/3)%1; g.save(); g.globalAlpha=Math.sin(a*Math.PI); g.font=`700 ${16+a*16}px Fredoka, sans-serif`; g.textAlign='center'; g.lineWidth=5; g.lineJoin='round'; g.strokeStyle='#3b2218'; g.fillStyle='#fffaf0'; const x=p._X-24-a*22+Math.sin(a*6)*5,y=p._Y-46-a*56; g.strokeText('z',x,y); g.fillText('z',x,y); g.restore(); } }); if(stageCast){ P.forEach(p=>{ if(p.em) tanda(g,p._X,p._Y-100-(p.hop||0),p.em.k,t-p.em.t); }); return; }
    if(visiting) return;
    // signs over places and people
    W.place.m.exits.forEach(e=>{ const [X,Y]=W.px(...W.xz(...e.at),.5),k=X<300?1:X>W.lebar()-300?-1:0,want=g0&&!g0here&&hop(here(),g0.p)===e.to; if(!openTo(e)||e.door&&here()==='kampung'&&!want&&Math.hypot(me.x-W.xz(...e.at)[0],me.z-W.xz(...e.at)[1])>1.5) return; /* a home's name only right at its door: gone as soon as the player walks off (Ricky, 2026-12-31) */ const up=Math.max(e.door?100:120,0), y1=Math.max(Y-up,W.view.top*.65+112); /* a fixed spot in the place: it never slides along with the screen; only a way out at the very top is lowered, to clear the bar when the camera is all the way up */ if(want) W.sign(g,X+k*70,y1-46,'!',t,'#a9432f','#fff6de',32); W.sign(g,X+k*70,y1,NAMES[e.to],0,'#fff6de','#3b2218',22); });
    if(here()==='kamar'&&!dlgBusy){ const [X,Y]=W.px(-2.45,-2.25,1.5); W.sign(g,X,Y,'Tidur',0,'#fff6de','#3b2218',22); if(canBuild()){ const [X2,Y2]=W.px(2.2,-3.05,1.7); W.sign(g,X2,Y2,'BANGUN',t,'#3FAE4C','#fff',22); } }
    if(here()==='kebun'){ const [x,z]=houseXZ(),[X,Y]=W.px(x,z,S.house>=3?6.1:4.2); if(canBuild()) W.sign(g,X,Y,'BANGUN',t,'#3FAE4C','#fff',22); }
    if(here()==='desa'&&!(g0here)){ if(anyNewSeed()){ const [X,Y]=W.px(...W.xz(-3.7,-1.9),3.2); W.sign(g,X,Y,'BARU',t,'#E2483B','#fff',22); } }
    if(here()==='kampung') villagers().forEach((v,i)=>{ if(renoReady(v.no)){ const [X,Y]=W.px(...lots()[i],W.meta('kampung').kav[i][2]+.2); W.sign(g,X,Y,'BANTU',t,'#5B95E0','#fff',22); } });
    if(g0here&&g0.buku){ const [X,Y]=W.px(-3.75,-1.2,2.3); W.sign(g,X,Y,'!',t,'#a9432f','#fff6de',32); }
    { const a=(!cam||cam.ikut)&&aimAt(); if(a){ const [X,Y]=W.px(...a.xz,.7),v=W.view,x0=v.x+46,x1=v.x+v.w-46,y0=v.y+v.top+50,y1=v.y+v.h-Math.max(v.cover,v.bottom)-46; if(X<x0-20||X>x1+20||Y<y0-20||Y>y1+20){ const cx=Math.max(x0,Math.min(x1,X)),cy=Math.max(y0,Math.min(y1,Y)),an=Math.atan2(Y-cy,X-cx),b=Math.sin(t/200)*5; g.save(); g.translate(cx+Math.cos(an)*b,cy+Math.sin(an)*b); g.fillStyle='#a9432f'; g.strokeStyle='#3b2218'; g.lineWidth=5; g.beginPath(); g.arc(0,0,30,0,7); g.stroke(); g.fill(); g.rotate(an); g.fillStyle='#fff6de'; g.beginPath(); g.moveTo(19,0); g.lineTo(-9,-15); g.lineTo(-3,0); g.lineTo(-9,15); g.closePath(); g.fill(); g.restore(); } } }
    P.forEach(p=>{ if(p.mark) W.sign(g,p._X,p._Y-112,'!',t+p.x*99,typeof p.ev==='string'?'#F4B400':'#fff6de',typeof p.ev==='string'?'#3b2218':'#a9432f',30); });
  },tint,beds); }
export const lampCount=()=>SURAHS.filter(n=>S.solved[n]&&(!CERITA[n]||storiesDone(n))).length+(S.buku?1:0);
let tapFx=null;
export let sparkles=[];

export function loop(t){
  raf=requestAnimationFrame(loop);
  if(!document.getElementById('farm')){cancelAnimationFrame(raf);return;}
  const dt=Math.min(100,t-lastT); lastT=t; if(!visiting) tickClock(dt); if(!here()) return;
  steer(); if(!stageCast&&!visiting) mula.detak(t); moving=me.path.length>0; langkah(t); azanKini(); if(moving&&!visiting&&!stageCast&&t-cekT>400){ cekT=t; const ex=W.place.m.exits.filter(e=>e.to!==here()&&LINKS[e.to]&&openTo(e)&&jarak(e)<7).sort((a,b)=>jarak(a)-jarak(b))[0]; if(ex&&ex.to!==menuju){ menuju=ex.to; W.siapkan([ex.to,...tetangga().filter(n=>n!==ex.to)],bendaDi,true); } }
  if(moving){ const end=W.advance(me,dt,stageCast?me.laju||2.8:(me.lari?3.9:2.3)*(perk(6)?1.33:1)*(tuasJalan?.55+.45*arah.m:1)); if(cam&&!stageCast&&!cam.ikut) kamera(null); if(t-lastStep>(me.lari||stageCast&&me.laju>4?170:260)){ sfx.step(); lastStep=t; }
    // walking into an exit leads to the next place
    if(!stageCast){ const ex=W.place.m.exits.find(e=>{ const [x,z]=W.xz(...e.at); return !e.door&&Math.hypot(me.x-x,me.z-z)<ZONA; }); if(ex&&sawExit!==ex){ sawExit=ex; if(leave(ex)) return; } else if(!ex) sawExit=null; }
    if(end){ if(!visiting&&!stageCast&&!held.size){ S.at={s:here(),x:me.x,z:me.z}; save(); } const f=me.onArrive; me.onArrive=null; f&&f(); } }
  wargaTick(dt,t); if(stageCast) stageTick(dt,t);
  walkers.slice().forEach(w=>{ if(W.advance(w,dt,2.3)){ walkers=walkers.filter(x=>x!==w); w.done&&w.done(); } });
  // a full-screen panel (lesson, shop, boss) hides the village, so don't spend frames on it
  const top=layer.firstElementChild; if(top&&top.classList.contains('panel')) return;
  if(pouring) pouring.tick(dt);
  lihatDepan(t); draw(t);
  // if frames stay slow, draw with fewer pixels, then drop the small effects
  ema+=(dt-ema)*.05; if(ema>26&&t-readyT>3000){ if(++slow>120){ slow=0; ema=16; if(!W.lower()) fxOff=true; } } else slow=0;
}
const backFrom=e=>{ const [u,v]=e.at,k=.78,[x,z]=W.xz(u*k,v*k); return {x,z}; };

/* ---------- villagers come and go ---------- */
export function startWalker(look,from,to,extra,done){ const c=W.near(to[0],to[1]),p=c&&W.route(from[0],from[1],[c])||[to]; p.push(to); const w=Object.assign({look,x:from[0],z:from[1],dir:0,path:p,done},extra||{}); walkers.push(w); return w; }
const gateXZ=()=>{ const e=W.meta('kebun').exits[0]; return W.xz(e.at[0]*.97,e.at[1]*.97); };
export function stepEvents(){
  S.arrived=S.arrived||{}; if(visiting||stageCast||!here()||!document.getElementById('farm')) return;
  if(S.leaving){
    // jangan pergi selama masih ada percakapan di layar; tunggu sampai ditutup
    if(dlgBusy){ clearTimeout(leaveT); leaveT=setTimeout(()=>{ if(document.getElementById('farm')) stepEvents(); },500); return; }
    const L=S.leaving; S.leaving=null; save(); const no=L.no;
    if(here()==='kebun') startWalker(no?QUEST[no].look:KAKEK.look,evXZ(),!no||no===1?doorXZ():gateXZ(),{no},()=>{ if(no&&no!==1){sfx.good();toast(`${QUEST[no].npc} pulang ke rumahnya di kampung.`);} stepEvents(); }); else stepEvents();
    return; }
  if(here()!=='kebun') return;
  const e=activeEvent(); if(!e||S.arrived[e]||walkers.some(w=>w.e===e)) return;
  const gn=giverNo(e), home=e===1||e==='boss1', from=home?doorXZ():gateXZ(), name=evName(e);
  if(dlgBusy){ if(e!==1) toast(typeof e==='number'?`Ada warga datang: ${name}!`:`${name} berlari ke arahmu!`); }
  else if(e===1) dialog(KAKEK,['Itu adikmu. Sepertinya dia mau bertanya sesuatu kepadamu.']);
  else if(typeof e==='number') dialog(KAKEK,[`Lihat! Ada warga datang: ${name}. Sepertinya dia sedang punya masalah. Bapak perlu istirahat. Kamu bantu, ya.`]);
  else dialog(BOSS[e].giver,[`${S.name}! ${S.name}! Tunggu, aku datang!`]);
  const w=startWalker(evLook(e),from,evXZ(),{e,no:gn&&typeof e==='string'?gn:null},()=>{ S.arrived[e]=true; save(); sfx.coin(); placeSolid();
    if(dlgBusy) return;
    if(e===1) dialog(QUEST[e],['Kak! Sini sebentar. Ketuk aku, ya.']);
    else if(typeof e==='number') dialog(QUEST[e],[S.keliling?'Halo, {n}! Bisa ke sini sebentar? Ketuk aku, ya.':`Halo! Aku ${name}. Bisa ke sini sebentar? Ketuk aku, ya.`]);
    else dialog(BOSS[e].giver,[`${S.name}, cepat ke sini! Ada kejadian besar! Ketuk aku.`]); });
  if(!cam&&!me.path.length&&!calm()&&!layer.children.length){ kamera(()=>[w.x,w.z],1.15); const mine=cam; mine.ikut=1; setTimeout(()=>{ if(cam===mine) kamera(null); },2800); } // the camera shows who is coming
}

/* ---------- taps ---------- */
const boxGoal=f=>W.around(f), ptGoal=(x,z)=>W.around([x-.2,x+.2,z-.2,z+.2]);
/** what is under the finger: a person, a bed, a house, a painted thing, an exit */
export function hit(e){ const q=W.under(e),P=people(), dekatnya=o=>{ if(o[1]) return boxGoal(o[1]); const c=W.near(...q.at); return c?[c]:[]; }; // things on a wall or flat on the floor have no footprint
  let best=null,bd=1e9; P.forEach(p=>{ if(p===me||p.path&&p.path.length&&!p.warga) return; const [X,Y]=W.px(p.x,p.z),dx=Math.abs(q.X-X),dy=q.Y-Y; if(dx<46&&dy>-128&&dy<26){ const d=dx+Math.abs(dy+50)*.4; if(d<bd){ bd=d; best=p; } } }); if(best) return {type:'person',p:best,goals:ptGoal(best.x,best.z)};
  for(const ex of W.place.m.exits) if(ex.door&&openTo(ex)){ const [X,Y]=W.px(...W.xz(...ex.at)); if(Math.abs(q.X-X)<46&&q.Y<Y+16&&q.Y>Y-125) return {type:'exit',ex,goals:ptGoal(...W.xz(...ex.at))}; }
  const near=(xz,f)=>{ const [x,z]=q.at; return x>f[0]&&x<f[1]&&z>f[2]&&z<f[3]; };
  for(const [i,u,v] of W.place.m.plots||[]){ const [x,z]=W.xz(u,v),f=[x-1.45,x+1.45,z-1.15,z+1.15]; if(near(q.at,f)) return {type:'plot',i,goals:boxGoal(f)}; }
  for(const s of things()){ if(s.name==='kavling'){ const [X,Y]=W.px(s.x,s.z),x=q.X-X+s.box[2],y=q.Y-Y+s.box[3]; if(x>66&&x<154&&y>-4&&y<98) return {type:'lot',goals:ptGoal(s.x,s.z)}; continue; } if(s.name==='crops'||s.flat) continue; const [X,Y]=W.px(s.x,s.z),[w,h,ox,oy]=s.box,x=q.X-X+ox,y=q.Y-Y+oy; if(x>w*.04&&x<w*.72&&y>0&&y<h*.98){ if(s.name.startsWith('rumah')) return {type:'house',goals:ptGoal(...doorXZ())}; if(s.name.startsWith('huni')) return {type:'villager',no:villagers()[+s.name.slice(4).split('_')[0]].no,goals:boxGoal(s.fr)}; if(s.name.startsWith('kincir')) return {type:'look',text:ALAM.sungai.kincir,goals:boxGoal(s.fr)}; if(s.name.startsWith('pondok')) return {type:'look',text:s.name==='pondok0'?RUMAH_JATI[0]:RUMAH_JATI[1],goals:boxGoal(s.fr)}; if(s.name==='makam') return {type:'look',text:MAKAM,goals:boxGoal(s.fr)}; if(s.name==='peti') return {type:'chest',goals:ptGoal(s.x,s.z)}; if(s.name.startsWith('batang')){ const ex=W.place.m.exits.filter(k=>k.log&&!openTo(k))[0]; return {type:'log',ex,goals:boxGoal(s.fr)}; } } }
  const o=q.obj; if(o){ if(o[0]==='mushola'){ const ex=W.place.m.exits.find(x=>x.door&&x.to==='mushola'); if(ex) return {type:'exit',ex,goals:ptGoal(...W.xz(...ex.at))}; } if((LIHAT[here()]||ALAM[here()]||{})[o[0]]) return {type:'look',text:W.place.file==='rumahdodi1'&&o[0]==='kasur'?IBU_SAKIT:(LIHAT[here()]||ALAM[here()])[o[0]],goals:dekatnya(o),obj:o}; if(o[0]==='potret') return {type:'potret',goals:ptGoal(-.76,-2.6),obj:o}; const T={sumur:'well',toko:'shop',rak:'shelf',mihrab:'mihrab',ember:'bucket',sapu:'broom',lampu:'lamp',gulungan:'mats',kasur:'bed',meja:'desk',keranjang:'basket',sajadah:'mat',tanaman:'plant',laci:'drawer',jendela:'window',pelita:'oil',biji:'seeds',bunga:'flowers',papan:'sign',buah:'fruit',batang:'log'}[o[0]]; if(T) return {type:T,goals:dekatnya(o),obj:o}; }
  for(const x of W.place.m.exits){ if(x.door&&!openTo(x)) continue; const [X,Y]=W.px(...W.xz(...x.at)); if(Math.hypot(q.X-X,q.Y-Y)<(x.door?55:130)||!x.door&&q.Y<Y-40&&Y<420&&Math.abs(q.X-X)<110) return {type:'exit',ex:x,goals:ptGoal(...W.xz(...x.at))}; }
  return null; }
export function walkTo(goals,then){ const p=W.route(me.x,me.z,goals); if(!p){ toast('Tidak bisa ke sana.'); return; } me.path=p.filter((q,i)=>i||Math.hypot(q[0]-me.x,q[1]-me.z)>.05); me.onArrive=then||null; if(!me.path.length){ me.onArrive=null; then&&then(); } }
export function onTap(e){
  if(cariT&&stageCast){ const q=W.under(e),[X,Y]=W.px(...W.xz(...cariT.di)); if(Math.hypot(q.X-X,q.Y-Y)<95){ const f=cariT.done; cariT=null; sfx.good(); f(); } else { sfx.step(); tapFx={X:q.X,Y:q.Y,t:performance.now()}; } return; }
  if(!here()||stageCast) return; guiding=false; const o=hit(e), q=W.under(e); if(o&&o.p&&o.p.warga) o.p.warga.diam=performance.now()+6000; selPlot=-1; tapFx={X:q.X,Y:q.Y,t:performance.now()};
  if(visiting){ if(!o||o.type==='exit'){ const c=o?null:W.near(...q.at,3); const g=o?o.goals:c?[c]:[]; if(g.length) walkTo(g,null); } return; }
  if(o){ if(o.type==='plot') selPlot=o.i; if(!o.goals.length) return; walkTo(o.goals,()=>{ if(o.p){ const [du,dv]=W.uv(o.p.x-me.x,o.p.z-me.z); me.dir=dirOf(du,dv); } interact(o); }); return; }
  const c=W.near(...q.at,4); if(c) walkTo([c],null); }
/* arrow keys: held keys add up, so two together walk diagonally; along a wall the free direction goes on */
const held=new Set(), ARROW={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}; let steered='';
const canSteer=()=>!!document.getElementById('farm')&&!paused()&&!stageCast&&!!here();
/* the control stick (js/tuas.js): walks freely in any direction, slides along walls; a tap acts on what is in front */
let tuasJalan=false, depanT=0, depanO=null;
function kemudi(){ const on=arah.m>.22; if(!on){ if(tuasJalan){ tuasJalan=false; if(!me.onArrive) me.path=[]; if(!visiting&&canSteer()){ S.at={s:here(),x:me.x,z:me.z}; save(); } } return; }
  if(!canSteer()){ lepasTuas(); tuasJalan=false; return; } guiding=false; tuasJalan=true; me.onArrive=null; const {u,v}=arah;
  const masuk=ex=>{ lepasTuas(); tuasJalan=false; me.path=[]; enterDoor(ex); }, pintu=!visiting&&pintuArah(u,v); if(pintu) return masuk(pintu);
  const [x,z]=W.xz(u,v), bebas=(a,b)=>W.near(me.x+a,me.z+b,0), L=.42, c=Math.SQRT1_2, coba=[[x,z],[c*(x-z),c*(x+z)],[c*(x+z),c*(z-x)],[Math.sign(x),0],[0,Math.sign(z)]]; // straight on, else up to 45° aside, else along the wall
  for(const [a,b] of coba){ if(a*x+b*z<.3) continue; if(bebas(a*.16,b*.16)&&bebas(a*L,b*L)){ me.path=[[me.x+a*L,me.z+b*L]]; return; } }
  let pilih=null,nilai=.35; const [ci,cj]=[Math.round(me.x*2+39.5),Math.round(me.z*2+39.5)]; for(let i=ci-1;i<=ci+1;i++) for(let j=cj-1;j<=cj+1;j++){ if(!W.free(i,j)) continue; const a=(i-39.5)*.5-me.x,b=(j-39.5)*.5-me.z,d=Math.hypot(a,b); if(d<.2||d>.8) continue; const s=(a*x+b*z)/d; if(s>nilai&&(W.free(i,cj)||W.free(ci,j))){ nilai=s; pilih=[me.x+a,me.z+b]; } } // a narrow gap: to the middle of the next free spot on that side
  if(pilih){ me.path=[pilih]; return; }
  const ex=!visiting&&v<-.8&&pintuArah(u,v,true); if(ex) return masuk(ex);
  me.path=[]; me.dir=dirOf(u,v); }
/** the door the player walks into: near it and heading for it (mentok: nothing else is that way, so any near door counts). The door just come out of
    waits until the player has stepped away, so walking on never leads straight back in */
let baruKeluar=null;
function pintuArah(u,v,mentok){ const l=Math.hypot(u,v)||1; for(const k of W.place.m.exits){ if(!k.door||!openTo(k)) continue; const [x,z]=W.xz(...k.at),d=Math.hypot(me.x-x,me.z-z); if(baruKeluar===k){ if(d<1.3) continue; baruKeluar=null; } if(d>=.8||v>=0) continue; const [a,b]=W.uv(x-me.x,z-me.z); if(mentok||d<.2||(a*u+b*v)/(d*l)>.8) return k; } return null; }
const ARAH8=d=>{ const a=d*Math.PI/4; return [-Math.sin(a),Math.cos(a)]; };
/** Walking turns into running after 2 seconds in the same direction, and stays running through every turn until the player stops (Ricky, 2026-12-30).
    A tapped place counts as one direction, however the way there winds. */
let sejak=0, berhenti=0, arahLama=null;
function langkah(t){ const tahan=!stageCast&&(held.size||tuasJalan||guiding&&(me.lari||!moving)); /* "Temui …": going on in the next place is not stopping */ if(stageCast||!moving&&!tahan){ if(!berhenti) berhenti=t; if(stageCast||t-berhenti>200){ me.lari=false; sejak=0; } return; } berhenti=0; if(me.lari) return;
  let u=0,v=0; held.forEach(k=>{ u+=ARROW[k][0]; v+=ARROW[k][1]; }); const a=held.size?Math.atan2(v,u):tuasJalan?Math.atan2(arah.v,arah.u):null;
  const belok=(a===null)!==(arahLama===null)||a!==null&&Math.cos(a-arahLama)<.75; if(!sejak||belok||!moving&&!guiding){ sejak=t; arahLama=a; } else if(t-sejak>=2000) me.lari=true; }
const NAMA_AKSI={person:['💬','Bicara'],plot:['🌱','Petak'],exit:['🚪','Masuk'],house:['🚪','Masuk'],villager:['🚪','Ketuk'],bed:['🛏️','Tidur'],shop:['🛒','Toko'],well:['💧','Sumur'],chest:['🎁','Buka'],lot:['🏡','Lihat']};
/** at a door and facing it: only then the action goes in */
const diPintu=ex=>{ const [x,z]=W.xz(...ex.at),[u,v]=W.uv(x-me.x,z-me.z),d=Math.hypot(u,v),[a,b]=ARAH8(me.dir|0); return d<1.25&&(d<.25?b<0:(u*a+v*b)/d>.6); };
/** indoors, close to a wall and turned towards it: what stands there, else what hangs there (a portrait, a map). The things beside it wait */
const DINDING=-3.5, gantung=b=>!b||b[3]<=-3.2&&b[2]>-3.7||b[1]<=-3.2&&b[0]>-3.7;
function didinding(fx,fz){ if(!W.place.m.inside) return null; const di=(x,z,y)=>{ const [X,Y]=W.toScreen(x,z,y),o=hit({clientX:X,clientY:Y}); return o&&o.obj?o:null; };
  for(const kiri of [0,1]){ const ke=(s,j)=>kiri?[j===undefined?DINDING:me.x-j,me.z+s]:[me.x+s,j===undefined?DINDING:me.z-j], sini=kiri?me.z:me.x; if((kiri?fx:fz)>-.6||(kiri?me.x:me.z)>-1.9) continue;
    for(const j of [.6,1.1]){ const o=di(...ke(0,j),.3); if(o&&!gantung(o.obj[1])){ const b=o.obj[1]; if(sini>b[kiri?2:0]-.1&&sini<b[kiri?3:1]+.1) return o.goals.length?o:null; } }
    for(const s of [0,.35,-.35,.65,-.65]) for(const y of [1.6,1.3]){ const o=di(...ke(s),y); if(o&&gantung(o.obj[1])){ const c=W.near(me.x,me.z); return c?{...o,goals:[c]}:null; } } }
  return null; }
/** the person or thing right in front of the player, found the same way as under a finger */
function didepan(){ if(!canSteer()||visiting) return null; const dekat=o=>o.goals.some(([i,j])=>Math.hypot((i-39.5)*.5-me.x,(j-39.5)*.5-me.z)<1.15), [du,dv]=ARAH8(me.dir|0), [fx,fz]=W.xz(du,dv);
  let best=null,bd=1.9; for(const p of people()){ if(p===me||p.path&&p.path.length&&!p.warga) continue; const x=p.x-me.x,z=p.z-me.z,d=Math.hypot(x,z), cos=d>.01?(x*fx+z*fz)/d:1, s=d+(1-cos)*.8; if(d<1.9&&(cos>.2||d<1)&&s<bd+.6){ if(!best||s<best.s) best={s,p}; } } if(best) return {type:'person',p:best.p,goals:ptGoal(best.p.x,best.p.z)};
  const w=didinding(fx,fz); if(w) return w;
  for(const d of [.7,1.2,1.7]) for(const k of [0,.5,-.5]){ const c=Math.cos(k),s=Math.sin(k),a=fx*c-fz*s,b=fx*s+fz*c; for(const y of [0,.45]){ const [X,Y]=W.toScreen(me.x+a*d,me.z+b*d,y),o=hit({clientX:X,clientY:Y}); if(o&&o.type!=='person'&&!(o.type==='exit'&&!(o.ex.door&&diPintu(o.ex)))&&o.goals.length&&dekat(o)) return o; } }
  return null; }
function lihatDepan(t){ if(!adaTuas()||t-depanT<220) return; depanT=t; const tu=document.querySelector('.tuas'); if(tu) tu.classList.toggle('sembunyi',!!stageCast); if(dlgBusy){ const b=document.querySelectorAll('#dlg .act button:not(.nvb):not(.skip)'); depanO=null; return tunjuk(b.length===1?['▸','Lanjut']:null); } depanO=didepan(); tunjuk(depanO?NAMA_AKSI[depanO.type]||['👀','Lihat']:null); }
/** a tap on the stick */
function aksiTuas(){ if(stageCast||dlgBusy){ if(!lanjutkan(document.getElementById('dlg'))) sfx.step(); return; } const o=didepan(); if(!o){ sfx.step(); return; } lakukan(o); }
function lakukan(o){ guiding=false; selPlot=o.type==='plot'?o.i:-1; if(o.p&&o.p.warga) o.p.warga.diam=performance.now()+6000; if(!o.goals.length) return; walkTo(o.goals,()=>{ if(o.p){ const [du,dv]=W.uv(o.p.x-me.x,o.p.z-me.z); me.dir=dirOf(du,dv); } interact(o); }); }
function steer(){ kemudi(); if(!held.size) return; if(!canSteer()){ held.clear(); return; } let u=0,v=0; held.forEach(k=>{ u+=ARROW[k][0]; v+=ARROW[k][1]; }); const way=u+','+v; if(!u&&!v) return;
  if(v<0){ const ex=pintuArah(u,v); if(ex){ held.clear(); return enterDoor(ex); } }
  const turn=way!==steered, end=me.path[me.path.length-1]; if(!turn&&end&&(me.path.length>1||Math.hypot(end[0]-me.x,end[1]-me.z)>.2)) return;   // the next step is added just before this one ends
  const from=turn||!end?[me.x,me.z]:end, tries=u&&v?[[u*.7,v*.7],[u,0],[0,v]]:u?[[u,0],[u*.7,-.7],[u*.7,.7]]:[[0,v],[-.7,v*.7],[.7,v*.7]];
  for(const [a,b] of tries) for(const k of [.75,.45]){ const [x,z]=W.xz(a*k,b*k),c=W.near(from[0]+x,from[1]+z,k<.5?1:0); if(!c) continue; const p=W.route(from[0],from[1],[c]); if(!p||p.length>2) continue; const l=p[p.length-1],[du,dv]=W.uv(l[0]-from[0],l[1]-from[1]); if(du*a+dv*b<.15) continue; me.path=turn||!end?p:[...me.path,...p]; me.onArrive=null; steered=way; return; }
  if(v<0&&!end){ const ex=pintuArah(u,v,true); if(ex){ held.clear(); enterDoor(ex); } } }
/* keyboard: arrows or WASD walk; Shift or Space does what a tap on the stick does (talk, use, go on in a conversation) */
const HURUF={w:'ArrowUp',a:'ArrowLeft',s:'ArrowDown',d:'ArrowRight'}, tombol=e=>HURUF[String(e.key).toLowerCase()]||e.key;
window.addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||'')) return; const kk=tombol(e);
  if(e.key==='Shift'||e.key===' '){ if(visiting||paused()||!here()||e.key===' '&&e.target.matches&&e.target.matches('button:focus-visible,a:focus-visible')) return; e.preventDefault(); if(!e.repeat) aksiTuas(); return; }
  if(!ARROW[kk]||!canSteer()) return; e.preventDefault(); if(held.has(kk)) return; held.add(kk); guiding=false; steered=''; steer(); });
window.addEventListener('keyup',e=>{ if(!held.delete(tombol(e))) return; steered=''; if(!held.size&&!me.path.length&&!visiting&&canSteer()){ S.at={s:here(),x:me.x,z:me.z}; save(); } }); window.addEventListener('blur',()=>held.clear());
const goHome=()=>{ if(here()==='kebun') walkTo(ptGoal(...doorXZ()),house); else travel('kebun',null).then(house); };
export const tileScreen=(u,v,y=0)=>W.toScreen(...W.xz(u,v),y); // tests: where to tap (u right, v towards the viewer)

/* ---------- visits: a friend's farm, read-only (js/visit.js) ---------- */
export function startVisitView(canvas,host){ cv=canvas; visiting=true; stageCast=null; walkers=[]; dlgBusy=false; W.attach(cv,host,Infinity); cv.onclick=onTap; pasangTuas(host.querySelector('.visitbox'),()=>{},onTap); cancelAnimationFrame(raf); lastT=performance.now(); loop(lastT); return travel('kebun',null,true); }

/* ---------- dialog box ---------- */
export let typing=null, dlgBusy=false, leaveT=null;
/** A line can be a string or {t, who, mood}: moods are 'biasa', 'senang', 'sedih', 'khas' (js/faces.js). */
export function dialog(who,lines,actions){
  dlgBusy=true;
  const d=document.getElementById('dlg'); if(!d) return;
  let i=0;
  const show=()=>{
    const last=i===lines.length-1, l=typeof lines[i]==='string'?{t:lines[i]}:lines[i], w=l.who||who; if(!stageCast) sorot(l.sorot);
    speak(d,w,fill(L10(l.t)),l.mood); const act=d.querySelector('.act');
    if(!last){const b=$(`<button class="btn">Lanjut ▸</button>`);b.onclick=()=>{i++;show();};act.append(b);}
    else{ (actions||[]).forEach(([label,fn,cls])=>{const b=$(`<button class="btn ${cls||''}">${esc(label)}</button>`);b.onclick=fn;act.append(b);}); if(!actions||!actions.length){const b=$(`<button class="btn ghost">Oke</button>`);b.onclick=idleDialog;act.append(b);} }
    if(i>0){const bk=$(`<button class="btn ghost nvb" aria-label="Kembali">◂</button>`);bk.onclick=()=>{i--;show();};act.append(bk);}   // house rule: back and forth
  };
  show();
}
/** the camera shows what a line is about: {plot: i} or a ground point [x,z]; nothing = back to the player */
function sorot(q){ if(visiting||!here()) return; const p=q&&q.plot!==undefined?(W.place.m.plots||[]).find(([i])=>i===q.plot):null, xz=p?W.xz(p[1],p[2]):Array.isArray(q)?q:null; if(!xz){ kamera(null); return; } kamera(()=>xz,1.35); W.view.raise=Math.min(250,Math.max(130,innerHeight*.31))*.6; if(p) sparkles=[{i:p[0],until:performance.now()+2600}]; }
/** Put a speaker and their words in the box: the large portrait stands on the box, the words are typed out. who = null: the narrator. */
const kartu=new Set();                                     // people met in this conversation: their tag stays when a line is walked back
function speak(d,who,full,mood,kenal){
  d.classList.remove('idle'); d.classList.toggle('narr',!who);
  d.replaceChildren($(`<div style="display:contents">${who?'<canvas class="portrait bust" aria-hidden="true"></canvas>':''}<div class="body"><div class="who">${who?esc(who.npc):''}</div><div class="txt"></div><div class="row act"></div></div></div>`));
  const txt=d.querySelector('.txt'); let k=0; clearInterval(typing); let talking=true;
  if(who){ const L=who.look||lookOf(who.av), id=who.npc; S.kenal=S.kenal||{}; const first=!!who.look&&!S.kenal[id]&&mood!=='sedih'; if(first) S.kenal[id]=1; if(who.sifat&&(first||kenal)) kartu.add(id); if(kartu.has(id)) d.querySelector('.body').prepend($(`<div class="sifat">${esc(L10(who.sifat))}</div>`)); live(d.querySelector('.bust'),L,mood||'biasa',()=>talking,first); }
  const said=document.createElement('span'), rest=document.createElement('span'); rest.className='rest'; txt.append(said,rest); // the unsaid part is there but invisible: the box has its full size from the start
  const type=n=>{said.textContent=full.slice(0,n);rest.textContent=full.slice(n);}; type(0);
  typing=setInterval(()=>{k+=2;type(k);if(k>=full.length){clearInterval(typing);talking=false;}},22);
  txt.onclick=()=>{clearInterval(typing);talking=false;type(full.length);};
  const more=()=>txt.classList.toggle('more',txt.scrollTop+txt.clientHeight<txt.scrollHeight-4); txt.onscroll=more; more(); // long text fades out at the bottom until it is scrolled to the end
}
/** Something small to find in a scene (js/cerita.js, step `cari`): {benda, di: [u,v]}. done = what a tap on it does; without done it just lies there */
export function cari(s,done){ jejakT=s; cariT=done?{...s,done,t:performance.now()}:null; }
/** what has to be found now (tests) */
export const dicari=()=>cariT;
/** the things a detective finds, drawn on the ground; after a while a ring helps to find them */
function jejak(g,X,Y,k,t,c){ g.save(); g.translate(X,Y); g.scale(.74,.74); g.lineJoin=g.lineCap='round'; const o=(x,y,a,b,r,f,w=3)=>{ g.beginPath(); g.ellipse(x,y,a,b,r,0,7); g.fillStyle=f; g.fill(); if(w){ g.strokeStyle='#3b2218'; g.lineWidth=w; g.stroke(); } };
  if(c&&t-c.t>5000){ const p=(t/1300)%1; g.strokeStyle=`rgba(255,214,92,${(1-p).toFixed(2)})`; g.lineWidth=6; g.beginPath(); g.ellipse(0,0,24+p*46,(24+p*46)*.62,0,0,7); g.stroke(); }
  if(k==='sandal'){ o(0,2,24,13,-.35,'#e58a9a'); o(1,-1,18,8.5,-.35,'#f6c6cf',0); g.strokeStyle='#b8405a'; g.lineWidth=5; g.beginPath(); g.moveTo(-5,9); g.quadraticCurveTo(6,-14,12,-3); g.moveTo(-9,-3); g.quadraticCurveTo(4,-15,12,-3); g.stroke(); o(9,-7,4.5,4,0,'#ffffff',2); }
  else if(k==='kulit'){ for(const [x,y,r] of [[-15,3,.4],[6,-5,-.5],[14,8,.2]]){ o(x,y,13,6.5,r,'#e8a03a'); o(x+1,y-2,8,2.8,r,'#f7d27a',0); } }
  else for(const [x,y,r,f] of [[-34,12,.3,'#e8596b'],[-20,2,-.6,'#f7b8c4'],[-6,9,.9,'#e8596b'],[7,-4,-.2,'#f7b8c4'],[19,5,.5,'#e8596b'],[30,-9,-.8,'#f7b8c4']]) o(x,y,8.5,5,r,f,2);
  if(c){ const s=9*Math.abs(Math.sin(t/420)); g.strokeStyle='#fff7d0'; g.lineWidth=3; g.beginPath(); g.moveTo(20,-20-s); g.lineTo(20,-20+s); g.moveTo(20-s,-20); g.lineTo(20+s,-20); g.stroke(); } g.restore(); }
/** One story line with forward and back (js/cerita.js). next null = something in the scene has to be tapped first; tombol = choices [[text, action]] */
export function sayBox(who,text,{mood,next,prev,label,duo,skip,surat,tombol,kenal}){ dlgBusy=true; const d=document.getElementById('dlg'); if(!d) return; speak(d,who,fill(L10(text)),mood,kenal); if(surat){ const p=$(`<div class="surat"></div>`); surat.forEach(l=>{ const q=document.createElement('p'); q.textContent=fill(L10(l)); p.append(q); }); d.prepend(p); }
  if(duo) duo.forEach((w,i)=>{ const c=$(`<canvas class="portrait bust duo d${i}" aria-hidden="true"></canvas>`); d.prepend(c); live(c,w.look||lookOf(w.av),'sedih',()=>false,false); });
  const act=d.querySelector('.act'),b=$(`<button class="btn green">${esc(label)}</button>`); if(next){ b.onclick=next; act.append(b); } (tombol||[]).forEach(([s,f])=>{ const x=$(`<button class="btn blue pilih">${esc(L10(s))}</button>`); x.onclick=f; act.append(x); }); if(skip){ const s=$(`<button class="btn ghost nvb skip">Lewati</button>`); s.onclick=skip; act.append(s); } if(prev){ const bk=$(`<button class="btn ghost nvb" aria-label="Kembali">◂</button>`); bk.onclick=prev; act.append(bk); } }
export function idleDialog(){
  kartu.clear();
  if(!stageCast&&cam&&!cam.ikut) kamera(null);
  // 21:00 and still awake (after a reload, or another dialog covered Pak Umar's call): the only way on is to sleep
  if(S.min>=DAY_END&&document.getElementById('dlg')) return dialog(KAKEK,['Sudah jam 9 malam. Waktunya tidur! Tanaman yang sudah disiram akan tumbuh besok pagi.'],[['Tidur 💤',sleep,'green']]);
  dlgBusy=false;
  const d=document.getElementById('dlg'); if(!d) return;
  if(stageCast) return; const petak=tanam(), gl=goal(), away=!petak&&gl&&!gl.sendiri&&gl.p!==here()?` ${L10('Jalan ke {0}: ikuti tanda seru (!).',[L10(NAMES[gl.p])])}`:'';
  const e=activeEvent(); const ready=S.plots.filter(p=>p&&stageOf(p)===4&&!tundaPanen(p)).length; const thirsty=S.plots.filter(p=>p&&stageOf(p)<4&&!p.watered).length; const wateredAll=S.plots.some(p=>p&&p.watered)&&!thirsty;
  let msg = mula.pesan() || (gl&&gl.buku?'Ambil Buku Makna di mushola Desa.'
    : petak?(petak.p===here()?`Benih ${QUEST[S.pendingPlant].cropName} siap ditanam. Ketuk petak kosong.`:`Benih ${QUEST[S.pendingPlant].cropName} siap ditanam. Petak kosongnya ada di ${petak.p==='kebun'?'Kebun':'Lahan Baru'}.`)
    : gl&&gl.c&&gl.c.c?gl.c.c.petunjuk
    : gl&&gl.tur?'Pak Umar mau mengantarmu menyapa para tetangga.'
    : perluKeliling()?'Hari sudah sore. Besok pagi Pak Umar mengantarmu menyapa para tetangga. Tidurlah di rumah.'
    : (!S.pendingPlant&&anyNewSeed())?`Ada benih BARU di Toko Benih: ${SURAHS.filter(isNewSeed).map(n=>QUEST[n].cropName).join(', ')}! Ketuk tokonya.`
    : ready?`${ready} tanaman siap dipanen! Ketuk petaknya.`
    : S.pendingPlant&&!petak?`Semua petak masih terisi. Benih ${QUEST[S.pendingPlant].cropName} bisa ditanam sesudah panen.`
    : thirsty?`${thirsty} tanaman belum disiram hari ini. Ketuk petaknya untuk menyiram dengan murajaah.`
    : S.chest?'Ada peti hadiah di depan rumah!'
    : jeda()?'Istirahat dulu, ah. Aku mau jalan-jalan sebentar.'
    : typeof e==='string'?`${BOSS[e].giver.npc} memanggilmu. Ada kejadian besar!`
    : typeof e==='number'?`${QUEST[e].npc} sedang menunggumu. Cari orang dengan tanda seru (!).`
    : wateredAll?'Semua tanaman sudah disiram. Tidur di rumah supaya besok pagi tumbuh.'
    : 'Rawat kebunmu, ulangi ayat di sumur, dan kumpulkan kartu di Buku Kata.');
  d.classList.add('idle'); d.classList.remove('narr');
  d.replaceChildren($(`<div style="display:contents"><img class="portrait" alt="" src="${portrait(null,S.avatar)}"><div class="body"><div class="who">${esc(S.name)}</div><div class="txt">${esc(L10(msg)+away)}</div>${(petak||gl&&!gl.sendiri)&&!visiting?'<div class="row act"><button class="btn green" type="button" id="antar">'+esc(petak?L10('Jalan ke petak kosong ▸'):gl.buku?L10('Jalan ke sana ▸'):L10('Temui {0} ▸',[L10(gl.tur?KAKEK.npc:gl.e?evName(gl.e):cerita.who(gl.c.c.temui).npc)]))+'</button></div>':''}</div></div>`));
  if(jeda()&&!petak&&!visiting){ let act=d.querySelector('.act'); if(!act){ act=$('<div class="row act"></div>'); d.querySelector('.body').append(act); } const k=$('<button class="btn green" type="button" id="terus">Lanjut cerita ▸</button>'); k.onclick=terus; act.append(k); }
  const an=document.getElementById('antar'); if(an) an.onclick=()=>{ keKelas=0; guide(); };
  if(!visiting&&ngaji.adaKelas()){ let act=d.querySelector('.act'); if(!act){ act=$('<div class="row act"></div>'); d.querySelector('.body').append(act); } const k=$('<button class="btn blue" type="button" id="kelas">🕌 Mengajar di mushola ▸</button>'); k.onclick=()=>{ keKelas=1; guide(); }; act.append(k); }
  if(here()==='desa'&&fixed()>(S.perbaikan||0)) setTimeout(fixNews,60);   // the news waits until nobody is talking
}

/* ---------- interactions ---------- */
/** things you can look at: one line each */
const LOOK_AT={ lot:'Tanah ini masih kosong. Nanti ada rumah warga di sini.', shelf:'Dulu rak ini penuh buku. Sekarang tinggal beberapa, dan semuanya berdebu.', mihrab:'Ini mihrab, tempat imam berdiri saat memimpin salat. Hiasannya sudah banyak yang lepas.', bucket:'Atapnya bocor. Ada yang menaruh ember di sini supaya lantainya tidak basah.', broom:'Sapu tua. Sudah lama tidak ada yang memakainya.', mats:'Tikar yang digulung. Dulu, tikar ini dibentangkan saat banyak warga datang.', mat:'Sajadah keluarga, terlipat rapi. Siap dipakai untuk salat.', plant:'Tanaman ini tumbuh subur. Ada yang rajin menyiramnya.', drawer:'Laci kecil berisi baju yang dilipat rapi.', bed:'Tempat tidur Sekar. Selimutnya terlipat rapi.', window:'Dulu ada ranting yang menggesek jendela ini setiap malam. Krek… krek…', oil:'Lampu minyak Nenek Sari. Setiap malam lampu ini menemani Sekar.', seeds:'Biji bunga matahari yang sedang dijemur. Sebagian untuk ditanam lagi.', flowers:'Dua bunga matahari, milik Sekar dan Adik. Keduanya disiram setiap hari.' };
/** the same things in the mushola once the villagers have repaired it */
const LOOK_FIXED=[{},{broom:'Sapu ini dipakai lagi. Sekarang lantainya bersih.'},{broom:'Sapu ini dipakai lagi. Sekarang lantainya bersih.', shelf:'Rak ini penuh buku lagi. Warga ikut menyumbangkan buku mereka.', mihrab:'Ini mihrab, tempat imam berdiri saat memimpin salat. Sekarang hiasannya sudah lengkap lagi.', mats:'Ini tikar yang lama. Sekarang lantainya sudah memakai karpet baru.'}];
const FIX_NEWS=['','Lihat, warga mulai memperbaiki mushola! Dindingnya dicat dan jendelanya sudah dibuka lagi.','Mushola sudah bagus lagi! Atapnya diperbaiki, dan di dalamnya ada karpet baru.'];
/** the first time the player sees a new stage of the repairs */
function fixNews(){ if(here()!=='desa'||visiting||stageCast||dlgBusy||!document.getElementById('farm')) return; const n=fixed(); if(n>(S.perbaikan||0)&&W.place.file==='desa'+n){ S.perbaikan=n; save(); sfx.good(); dialog(null,[FIX_NEWS[n]]); } }
/** what is looked at: a close-up of it above the words. A list of lines = another one each time */
const giliran=new Map();
function tampak(o,teks){ let l=teks; if(Array.isArray(teks)){ const k=here()+teks[0], n=giliran.get(k)|0; giliran.set(k,n+1); l=teks[n%teks.length]; } dialog(null,[l]); const c=o.obj&&o.obj[0]!=='kincir'&&W.foto(o.obj); /* the wheel itself is a moving cut-out */ if(c){ c.className='foto'; gambarDi(c); } }
/** a picture standing on the conversation box; it goes away with the line it belongs to */
export function gambarDi(el){ const d=document.getElementById('dlg'); if(d&&!d.classList.contains('idle')){ el.setAttribute('aria-hidden','true'); d.prepend(el); } }
/** the family's portrait on the wall at home (js/prolog.js) */
function lihatPotret(){ const pertama=!S.potret; import('./prolog.js').then(m=>m.potret(W.uv(me.x,me.z),pertama,S.day,()=>{ S.potret=S.potret||S.day; S.at={s:'kamar',x:me.x,z:me.z}; save(); farm(); })); }
export function interact(o){
  if(o.type==='person'){ const p=o.p; if(p.kelas===2) return dialog(p.npc,['Kami sudah siap mengaji. Ayo mulai!']); if(p.kelas) return dialog(p.npc,["Semuanya sudah duduk rapi. Hari ini kita belajar huruf apa?"],[['Mulai mengajar ▸',()=>ngaji.mulai(),'green'],['Nanti dulu',idleDialog,'ghost']]); if(p.story){ const c=cerita.current(); if(!c||!c.c) return; if(p.mark) dialog(p.npc,[L10(p.npc===QUEST[1]?'Kak, untung Kakak datang.':'{n}, untung kamu datang.')],[['Ada apa? ▸',()=>cerita.tell(c),'green'],['Nanti dulu',idleDialog,'ghost']]); else dialog(p.npc,[p.npc===QUEST[1]?'Sebentar, Kak. Bicara dulu dengan yang bertanda seru (!).':'Sebentar, {n}. Bicara dulu dengan yang bertanda seru (!).']); return; }
    if(p.tidur) return dialog(null,['Ara masih tidur nyenyak. Ssst… jangan dibangunkan dulu.']); if(p.warga) return wargaTalk(p); if(p.ev) o={type:'npc'}; else if(p.no) o={type:'villager',no:p.no}; else if(p.kakek) return kakekTalk(); else if(p.adik) return dialog(QUEST[1],[S.solved[1]?QUEST[1].thanks:'Kak, ikannya bersembunyi di bawah daun teratai!']); else return; }
  if(o.type==='look') return tampak(o,o.text);
  if(o.type==='potret') return lihatPotret();
  if(o.type==='exit'){ if(o.ex.door) enterDoor(o.ex); else leave(o.ex); return; }
  if(o.type==='lamp'||o.type==='shelf'&&!hasBook()) return mushola();
  if(here()==='kamar'){ if(o.type==='shelf') return bookView(); if(o.type==='desk') return house();
    if(o.type==='bed') return dialog(null,['Mau tidur sampai pagi? Tanaman yang sudah disiram akan tumbuh.'],[['Tidur sampai pagi 💤',sleep,'green'],['Nanti dulu',idleDialog,'ghost']]);
    if(o.type==='basket'){ const n=SURAHS.filter(q=>S.basket[q]); return n.length?house():dialog(null,['Keranjang untuk hasil panen. Nanti panenmu juga disimpan di sini.']); } }
  { const l=here()==='mushola'&&LOOK_FIXED[fixed()][o.type]||(o.type==='window'&&!storyDone('113-1')?'Ada ranting yang menyentuh jendela. Kalau angin bertiup, bunyinya krek… krek…':LOOK_AT[o.type]); if(l) return tampak(o,l); }
  if(o.type==='log') return dialog(KAKEK,[o.ex&&o.ex.to==='hutan'||here()==='desa'?'Jalan ke hutan tertutup batang berduri. Bantu Bima dulu. Mungkin nanti ada yang membersihkannya.':o.ex&&o.ex.to==='lahan'?'Di balik batang ini ada tanah baru yang luas. Jalannya dibuka setelah kamu ikut Lomba Gerobak Sapi.':here()==='hutan'?'Batang ini berat sekali, dan penuh duri. Belum ada yang bisa memindahkannya.':'Tanah di balik batang ini milik desa. Kalau kamu terus membantu warga, mungkin suatu hari tanah ini jadi milikmu, {n}.']);
  if(o.type==='npc'){ const e=activeEvent();
    if(typeof e==='string'){ const B=BOSS[e]; dialog(B.giver,B.ask,[['Ayo! ▸',()=>({boss1:chase,boss2:race,boss3:cartGame,boss4:pestGame})[e](),'green'],['Nanti',idleDialog,'ghost']]); return; }
    if(e===1&&babSatu()) return mula.adik();
    const Q=QUEST[e]; const started=BY[e].ayat.some(a=>S.ay[a.a]);
    dialog(Q, started?[e===1?`Kak, sudah ${BY[e].ayat.filter(a=>S.ay[a.a]).length} dari ${BY[e].ayat.length} ayat Al-Fatihah yang Kakak pelajari. Lanjut, yuk!`:`Bagaimana, ${S.name}? Sudah ${BY[e].ayat.filter(a=>S.ay[a.a]).length} dari ${BY[e].ayat.length} ayat ${BY[e].name} kamu pelajari.`]:S.keliling&&Q.lagi?[Q.lagi,...Q.ask.slice(1)]:Q.ask,
      [[started?'Lanjut belajar':'Ayo bantu!',()=>lessonStart(e),'green'],['Nanti dulu',idleDialog,'ghost']]); }
  if(o.type==='villager') villagerTalk(o.no);
  if(o.type==='fruit') { if(S.picked!==S.day){ const c=pick([2,3,5]); S.picked=S.day; S.coins+=c; save(); sfx.coin(); const el=document.getElementById('coins'); if(el) el.textContent=S.coins; dialog(KAKEK,[`Pohon buah hadiah Pak Kades. Kamu memetik buahnya dan menjualnya: +${c} koin.`]); } else dialog(KAKEK,['Buahnya sudah dipetik hari ini. Besok berbuah lagi!']); }
  if(o.type==='chest') openChest();
  if(o.type==='shop') shop();
  if(o.type==='house') enterDoor(W.place.m.exits.find(e=>e.to==='kamar'));
  if(o.type==='well') well();
  if(o.type==='sign') dialog({npc:'Papan',portrait:portrait(KAKEK.look)},[`"Kebun ${S.name}". Hari ke-${S.day}. Semoga berkah!`]);
  if(o.type==='plot') plotAction(o.i);
}
export function openChest(){
  S.chest=false; const roll=Math.random(); const owned=SURAHS.filter(n=>S.solved[n]);
  let title,sub;
  if(roll<0.2&&owned.length){const n=pick(owned);S.seeds[n]=(S.seeds[n]||0)+1;S.pendingPlant=S.pendingPlant||n;title='Benih gratis!';sub=`Kamu dapat Benih ${QUEST[n].cropName}.`;}
  else {const c=pick([3,5,5,8,10,15]);S.coins+=c;title=c>=10?'Wah, banyak koin!':'Koin kejutan!';sub=`+${c} Koin Makna.`;}
  save(); sfx.chest(); celebrate(title,sub,ICON.chest,()=>farm());
}
/** the first rice of a new game is harvested once Al-Fatihah has been read as a whole: its harvest explains al-ḥamdu */
const tundaPanen=p=>p.no===1&&!S.hamd&&babSatu();
export function plotAction(i){ if(mula.petak(i)) return;
  const p=S.plots[i];
  if(!p){
    if(S.pendingPlant){ const no=S.pendingPlant; S.plots[i]={no,days:(perk(8)&&QUEST[no].days>1)?1:0,watered:false}; S.seeds[no]--; S.pendingPlant=null; save(); sfx.plant(); if(mula.langkah()===3) return mula.tertanam();
      dialog(KAKEK,[`Benih ${QUEST[no].cropName} sudah tertanam! Butuh ${QUEST[no].days} hari untuk panen.`,(hooks.water&&!isHafal(no)?`Siram setiap hari dengan membaca Surat ${BY[no].name}. Makin hari bantuannya makin sedikit, sampai kamu bisa membacanya sendiri. Tanaman yang disiram tumbuh besok pagi.`:`Siram setiap hari dengan murajaah: jawab arti kata dari ${BY[no].name}. Tanaman yang disiram tumbuh besok pagi. Tidur di rumah untuk lompat ke pagi.`)],[['Siram sekarang',()=>water(i),'blue'],['Nanti',idleDialog,'ghost']]); return; }
    const owned=SURAHS.filter(n=>S.seeds[n]>0);
    if(owned.length){ dialog(KAKEK,['Petak ini kosong. Mau tanam benih apa?'],owned.map(n=>[`${QUEST[n].cropName} (${S.seeds[n]})`,()=>{S.pendingPlant=n;save();plotAction(i);},'green']).concat([['Batal',idleDialog,'ghost']])); return; }
    dialog(KAKEK,['Petak ini masih kosong. Benih dibeli di Toko Benih dengan Koin Makna.','Koin didapat dengan membantu warga: pelajari arti surat yang menjawab masalah mereka.']); return; }
  const Q=QUEST[p.no], st=stageOf(p);
  // the first rice harvest: Pak Umar's lesson on Rabb and al-ḥamdu comes first (lesson.js), then the harvest itself
  if(st===4&&p.no===1&&!S.hamd&&S.solved[1]){ import('./lesson.js').then(l=>l.hamdHarvest(()=>{ S.hamd=true; save(); plotAction(i); })); return; }
  if(st===4&&tundaPanen(p)) return dialog(KAKEK,[{t:'Padinya sudah siap dipanen!',mood:'senang'},'Kita panen sesudah kamu dan Ara membaca Al-Fatihah sampai selesai, ya.']);
  if(st===4){ const sl=S.slv[p.no]||0, gold=sl>=5, jumbo=Math.random()<(sl>=3?0.35:0.2); let coins=jumbo?30:15; if(gold) coins*=2; if(perk(4)) coins+=5; const qty=(jumbo?2:1)+(perk(4)?1:0);
    S.coins+=coins; S.basket[p.no]=(S.basket[p.no]||0)+qty; S.plots[i]=null; save(); sfx.fanfare();
    celebrate(gold?`${Q.cropName} EMAS!`:jumbo?`${Q.cropName} JUMBO!`:`Panen ${Q.cropName}!`,`+${coins} Koin Makna, ${qty} hasil panen${jumbo?' (panen jumbo!)':''}${gold?' (tanaman emas karena kamu Mahir Surat '+BY[p.no].name+')':''}. Beli benih lagi di toko untuk menanam ulang.`,ICON.crop(p.no),()=>{addXP(10);farm();}); return; }
  if(p.watered){ dialog(KAKEK,[`${Q.cropName} sudah disiram hari ini (${p.days}/${Q.days} hari). Besok pagi tumbuh. Tidur di rumah untuk lompat ke pagi.`],[['Pulang tidur',goHome,'green'],['Oke',idleDialog,'ghost']]); return; }
  dialog(KAKEK,[hooks.water&&!isHafal(p.no)?`${Q.cropName} (${p.days}/${Q.days} hari) belum disiram hari ini. Siram dengan membaca Surat ${BY[p.no].name}?`:`${Q.cropName} (${p.days}/${Q.days} hari) belum disiram hari ini. Siram dengan murajaah ${BY[p.no].name}?`],[['Siram',()=>water(i),'blue'],['Nanti',idleDialog,'ghost']]);
}

export const isNewSeed=no=>!!S.solved[no]&&!(S.bought&&S.bought[no]);
export const anyNewSeed=()=>SURAHS.some(isNewSeed);
export function shop(){
  panel(`Toko Benih`,`Koin Makna kamu: ${S.coins}`,v=>{
    v.append($(`<p class="lead">Setiap benih terbuka setelah kamu membantu warga dengan satu surat. Harganya sama dengan koin dari menyelesaikan surat itu.</p>`));
    const list=$(`<div class="list"></div>`);
    const sorted=[...SURAHS.filter(isNewSeed),...SURAHS.filter(n=>!isNewSeed(n)&&S.solved[n]),...SURAHS.filter(n=>!S.solved[n])];
    sorted.forEach(no=>{ const Q=QUEST[no], price=seedPrice(no), open=!!S.solved[no], fresh=isNewSeed(no);
      const it=$(`<div class="item${fresh?' new':''}">${fresh?'<span class="newtag">BARU!</span>':''}<img alt="" src="${ICON.seed(no)}" style="${open?'':'filter:grayscale(1) opacity(.45)'}"><div class="t"><b>${open?'':'🔒 '}Benih ${Q.cropName}</b><span>${open?`${Q.days} hari sampai panen · punya ${S.seeds[no]||0}`:`Terkunci · bantu ${Q.npc} dengan Surat ${BY[no].name}`}</span></div><button class="btn" ${open&&S.coins>=price?'':'disabled'}><img alt="" src="${ICON.coin}" style="width:16px;height:16px;image-rendering:pixelated"> ${price}</button></div>`);
      it.querySelector('button').onclick=()=>{ S.coins-=price; S.seeds[no]=(S.seeds[no]||0)+1; S.pendingPlant=no; S.bought=S.bought||{}; S.bought[no]=true; save(); sfx.coin(); closePanel(); farm(); toast(`Benih ${Q.cropName} dibeli!`); };
      list.append(it); });
    v.append(list);
  });
}
export function house(){
  const vp=villageProgress();
  panel(`Rumah ${S.name}`,`${HOUSE_TIERS[S.house].name} · Level ${pLevel()} · Hari ${S.day}, ${clockStr()}`,v=>{
    const sl=$(`<div class="box"><h3>Tidur</h3><p class="small" style="margin:0 0 8px">Tidur untuk lompat ke pagi hari berikutnya. Tanaman yang sudah disiram akan tumbuh.</p><button class="btn green">Tidur sampai pagi 💤</button></div>`);
    sl.querySelector('button').onclick=()=>{closePanel();sleep();}; v.append(sl);
    v.append(buildBox());
    v.append($(`<div class="box"><h3>Level desa ${vp.done}/${vp.total}</h3><ul class="milestones">${vp.list.map(([n,d])=>`<li><b>${d?'★':'☆'}</b>${esc(n)}</li>`).join('')}</ul><p class="small" style="margin:8px 0 0">Rumahmu dibangun dengan Level Petani dan koin (menu Bangun di atas). Gerbang tanah baru terbuka setelah lomba gerobak sapi, dan Pak Kades menghadiahkan tanah lagi setelah hama ulat diusir.</p></div>`));
    const items=SURAHS.filter(n=>S.basket[n]);
    v.append($(`<div class="box"><h3>Keranjang panen</h3>${items.length?`<div class="list">${items.map(n=>`<div class="item"><img alt="" src="${ICON.crop(n)}"><div class="t"><b>${QUEST[n].cropName} × ${S.basket[n]}</b><span>Dari Surat ${BY[n].name}</span></div></div>`).join('')}</div>`:'<p class="small" style="margin:0">Belum ada panen.</p>'}</div>`));
    if(S.trophies.boss1||S.trophies.boss2||S.trophies.boss3||S.trophies.boss4){ const tb=$(`<div class="box"><h3>Lemari piala</h3><div class="list"></div></div>`);
      if(S.trophies.boss1){const it=$(`<div class="item"><img alt="" src="${ICON.trophy('#C0C0C0')}"><div class="t"><b>Penangkap Maling</b><span>Main lagi untuk latihan</span></div><button class="btn blue">Main</button></div>`);it.querySelector('button').onclick=()=>{closePanel();chase();};tb.querySelector('.list').append(it);}
      if(S.trophies.boss2){const it=$(`<div class="item"><img alt="" src="${ICON.trophy(S.bestRace===1?'#F4B400':S.bestRace===2?'#C0C0C0':'#CD7F32')}"><div class="t"><b>Lomba Gerobak · juara ${S.bestRace}</b><span>Kejar juara 1!</span></div><button class="btn blue">Main</button></div>`);it.querySelector('button').onclick=()=>{closePanel();race();};tb.querySelector('.list').append(it);}
      if(S.trophies.boss3){const it=$(`<div class="item"><img alt="" src="${ICON.trophy('#7CD35E')}"><div class="t"><b>Pengantar Bekal · ${S.best3||0}/5</b><span>Antar 5 bekal!</span></div><button class="btn blue">Main</button></div>`);it.querySelector('button').onclick=()=>{closePanel();cartGame();};tb.querySelector('.list').append(it);}
      if(S.trophies.boss4){const it=$(`<div class="item"><img alt="" src="${ICON.trophy('#3A9D6A')}"><div class="t"><b>Penjaga Kebun · ${S.best4||0}/5</b><span>Selamatkan 5 tanaman!</span></div><button class="btn blue">Main</button></div>`);it.querySelector('button').onclick=()=>{closePanel();pestGame();};tb.querySelector('.list').append(it);}
      v.append(tb);}
  });
}
export function well(){
  const dn=SURAHS.filter(n=>BY[n].ayat.some(a=>S.ay[a.a]));
  panel('Sumur Murajaah','Ulangi ayat, kejar 3 bintang',v=>{
    if(!dn.length){v.append($(`<p class="lead">Belum ada ayat yang dipelajari. Bantu warga dulu, lalu kembali ke sini.</p>`));return;}
    v.append($(`<p class="lead">Setiap ayat yang diulang memberi +2 Koin Makna. Bintang 2: tanpa salah saat mencocokkan. Bintang 3: tanpa salah saat menyusun.</p>`));
    dn.forEach(no=>{ const box=$(`<div class="box"><h3>${BY[no].name} <span class="small" style="color:#6A4E36">· Level ${S.slv[no]||0} ${SLV_NAMES[S.slv[no]||0]}</span></h3><div class="list"></div></div>`);
      if(surahDone(no)){ const ws=(S.wholeStars||{})[no]||0; const b=$(`<button class="item" style="width:100%;background:#FFF6CC"><div class="t"><b>📖 Surat Utuh ${BY[no].name}</b><span>Cerita surat, susun urutan ayat, jelaskan ke warga</span></div><div style="color:#B8860B;font-size:18px;white-space:nowrap">${'★'.repeat(ws)}${'☆'.repeat(3-ws)}</div></button>`); b.onclick=()=>suratUtuh(no,!!S.solved[no]); box.querySelector('.list').append(b); if(setorAktif()) box.querySelector('.list').append(setorItem(no,well)); }
      BY[no].ayat.forEach((a,j)=>{ if(!S.ay[a.a]) return; const st=S.stars[a.a]||1; const it=$(`<button class="item" style="width:100%"><div class="t ar" lang="ar" style="font-size:24px;text-align:right">${esc(a.ar)}</div><div style="color:#B8860B;font-size:18px;white-space:nowrap">${'★'.repeat(st)}${'☆'.repeat(3-st)}</div></button>`); it.onclick=()=>lesson(no,j,true); box.querySelector('.list').append(it); });
      v.append(box); });
  });
}
export function bookView(){
  const uniq=no=>{const m=new Map();words(no).forEach(w=>{const k=w.ar+'|'+w.id;const o=m.get(k);if(!o)m.set(k,{w,l:lv(w.a)});else o.l=Math.max(o.l,lv(w.a));});return [...m.values()];};
  const all=SURAHS.flatMap(uniq); const got=all.filter(x=>x.l>=1).length, gold=all.filter(x=>x.l>=3).length;
  panel('Buku Kata',`${got}/${all.length} kartu terkumpul · ${gold} kartu emas`,v=>{
    v.append($(`<p class="lead">Kartu terbuka saat kamu mengenali kata. Kartu jadi emas setelah kamu menjawabnya dengan benar saat menyiram atau melawan boss.</p>`));
    SURAHS.forEach(no=>{ const box=$(`<div class="box"><h3>${BY[no].name}</h3><div class="book"></div></div>`);
      uniq(no).forEach(({w,l})=>{ const c=l>=1?$(`<button class="bk${l>=3?' gold':''}"><div><div class="ar w" lang="ar">${esc(w.ar)}</div>${w.emo?`<div class="e">${esc(w.emo)}</div>`:''}<div class="m">${esc(w.id)}</div></div></button>`):$(`<div class="bk lock">?</div>`); if(l>=1) c.onclick=()=>play(AW(w.a)); box.querySelector('.book').append(c); });
      v.append(box); });
  });
}

/* ---------- the watering you see (js/menyiram.js) ---------- */
let pouring=null;
/** Play one of the watering scenes on these plots (already watered and saved). Always resolves; a tap on "Lewati" ends it. */
export async function pourPlots(list){
  const pl=((W.place&&W.place.m.plots)||[]).filter(([i])=>list.includes(i)).map(([i,u,v])=>[i,...W.xz(u,v)]).sort((a,b)=>list.indexOf(a[0])-list.indexOf(b[0]));
  if(pouring||!pl.length||pl[0][0]!==list[0]||!document.getElementById('farm')||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let m; try{ m=await import('./menyiram.js'); }catch(e){ return; } if(pouring||!document.getElementById('farm')) return;
  const usual=visiting?m.CARA.filter(c=>c!=='berdua'):m.CARA, n=S.siramN|0, cara=pl.length>1?'besar':usual[n%usual.length]; if(pl.length<2) S.siramN=n+1;
  const d=document.getElementById('dlg'), o=$('<div class="siramfx"><button class="btn ghost">Lewati</button></div>'); if(d) d.style.visibility='hidden'; dlgBusy=true; selPlot=-1; me.path=[]; me.onArrive=null;
  const p=pouring=m.siraman({me,plots:pl,cara,adik:visiting?null:CAST.adik.look,gold:!visiting&&perk(2)}); layer.append(o); o.querySelector('button').onclick=()=>p.skip();
  const guard=setTimeout(()=>p.skip(),12000); await p.done; clearTimeout(guard); pouring=null; me.pose=null; o.remove(); if(d) d.style.visibility=''; dlgBusy=false; if(!visiting&&here()) S.at={s:here(),x:me.x,z:me.z}; save(); }
/* ---------- watering = daily murajaah ---------- */
// js/siram.js sets hooks.water: watering becomes reading the surah aloud (a ladder of less and less help), with a small
// village event once a day. Without it (or when the recognizer can't run) watering is the classic 3-answer quiz below.
export function water(i){
  const p=S.plots[i], no=p.no;
  const finish=()=>{ p.watered=true; let extra=0; const more=[]; if(perk(2)) S.plots.forEach((q,k)=>{ if(q&&q!==p&&q.no===no&&!q.watered&&stageOf(q)<4){q.watered=true;extra++;more.push(k);} }); save(); closePanel(); pourPlots([i,...more]).then(()=>{ sfx.grow();
    celebrate('Tanaman disiram!',`${QUEST[no].cropName} akan tumbuh besok pagi (${p.days}/${QUEST[no].days} hari).${extra?` Penyiram Besar ikut menyiram ${extra} petak lain!`:''} Tidur di rumah untuk lompat ke pagi.`,ICON.crop(no),()=>{closePanel();addReview(no);addXP(repXP('water'+no+'_'+i,10)||2);farm();mula.tersiram();}); }); };
  if(hooks.water) return hooks.water({i,p,no,finish,quiz:()=>waterQuiz(no,finish)});
  waterQuiz(no,finish);
}
export function waterQuiz(no,finish){
  let need=3, streak=0;
  const pn=panel(`Menyiram ${QUEST[no].cropName}`,`Murajaah Surat ${BY[no].name} · 3 jawaban benar = 1 siraman`,()=>{});
  const body=pn.querySelector('.pbody'); const frame=$(`<div class="frame"><div class="mgbar"><span>💧 <span id="wc">0</span>/3</span><span id="st"></span></div><div class="qh"></div><div class="qnav"></div></div>`); body.replaceChildren(frame);
  let got=0, pos=-1, done=false;
  // House rule (back and forth): every question of this watering is kept in H with its answer. Back shows an earlier one
  // as it was left (no sound, no scoring); forward goes on through H, and only at the end is a new question drawn.
  const H=[];
  const finishOnce=()=>{ if(done) return; done=true; finish(); };
  const advance=()=>{ if(got>=need) return finishOnce(); H.push({q:makeQ([no],isHafal(no)?['meaning','meaning','listen']:['meaning','meaning','listen','next'])}); show(H.length-1); };
  const nav=()=>{ const e=H[pos], bs=[];
    if(pos<H.length-1) bs.push(fwdBtn(()=>show(pos+1)));
    else if(e.ans) bs.push(fwdBtn(advance,got>=need?'Selesai ▸':'Soal berikutnya ▸'));
    if(pos>0) bs.push(backBtn(()=>show(pos-1)));
    frame.querySelector('.qnav').replaceChildren(...bs); };
  const show=i=>{ pos=i; const e=H[i], host=frame.querySelector('.qh');
    if(e.ans){ renderQ(host,e.q,null,e.ans); nav(); return; }
    renderQ(host,e.q,(ok,ms,fb,n)=>{
      if(ok){got++;streak++;S.lv[e.q.w.a]=Math.min(3,lv(e.q.w.a)+1);save();sfx.water();fb.className='fb good';fb.textContent=pick(['Benar!','Hebat!','Pintar!']); if(streak>=3&&streak%3===0){comboPop(streak);voice('combo');}}
      else {streak=0;sfx.bad();fb.className='fb bad';fb.textContent='Tidak apa-apa, lihat jawaban yang hijau.';}
      e.ans={n,text:fb.textContent,cls:fb.className};
      frame.querySelector('#wc').textContent=got; nav(); }); // the player goes on with the button, in their own time (Ricky)
    nav(); };
  advance();
}

/* ---------- membangun rumah pemain ---------- */
export function buildBox(){
  const cur=HOUSE_TIERS[S.house], nx=HOUSE_TIERS[S.house+1];
  const b=$(`<div class="box"><h3>Bangun rumah</h3><p class="small" style="margin:0 0 8px">Sekarang: <b>${cur.name}</b>. Butuh Level Petani dan Koin Makna. Rumah selesai dibangun besok pagi.</p><div class="list"></div></div>`);
  const list=b.querySelector('.list');
  HOUSE_TIERS.forEach((h,i)=>{ if(i===0) return; const doneT=S.house>=i, building=S.building&&S.building.tier===i, next=i===S.house+1;
    const lvOk=pLevel()>=h.lv, coinOk=S.coins>=h.cost;
    const it=$(`<div class="item"><div class="t"><b>${doneT?'✔ ':building?'🔨 ':''}${h.name}</b><span>${doneT?'Sudah dibangun':building?'Sedang dibangun, jadi besok pagi':`Butuh Level ${h.lv} ${lvOk?'✔':'✗'} · ${h.cost} koin ${coinOk?'✔':'✗'}`}</span></div>${next&&!S.building?`<button class="btn" ${lvOk&&coinOk?'':'disabled'}>Bangun</button>`:''}</div>`);
    const btn=it.querySelector('button'); if(btn) btn.onclick=()=>{ S.coins-=h.cost; S.building={tier:i}; save(); sfx.plant(); closePanel(); farm(); toast(`Tukang mulai membangun ${h.name}! Selesai besok pagi.`); };
    list.append(it); });
  return b;
}

/* ---------- renovasi rumah warga ---------- */
export function villagerTalk(no){
  if(!S.solved[no]) return dialog(null,['Tok, tok, tok… "Assalamu\'alaikum!" Belum ada yang menjawab. Mungkin pemiliknya sedang di luar.']);
  const Q=QUEST[no]; const lines=[`Ini rumahku, ${S.name}. `+fill(Q.thanks)];
  if(!renoOpen()){ dialog(Q,lines); return; }
  const r=renoNext(no);
  if(!r){ dialog(Q,lines.concat(['Rumahku sekarang indah sekali. Terima kasih sudah membantu, '+S.name+'!'])); return; }
  if(!r.ok){ dialog(Q,lines.concat([`Kalau kamu sudah lebih paham Surat ${BY[no].name} (Level ${r.slv}: ${SLV_NAMES[r.slv]}), kamu bisa membantu memperbaiki rumahku. Sekarang Level ${S.slv[no]||0}.`])); return; }
  dialog(Q,lines.concat([`Kamu sudah paham Surat ${BY[no].name}. Mau membantu memperbaiki rumahku jadi ${r.name}? Butuh ${r.cost} koin.`]),[[`Bantu (${r.cost} koin)`,()=>{
    if(S.coins<r.cost){ toast(`Koinmu belum cukup (${S.coins}/${r.cost}).`); return; }
    S.coins-=r.cost; S.vh[no]=r.tier; save(); sfx.chest(); addXP(25);
    renoFx={no,until:performance.now()+2500};
    note(`Rumah ${Q.npc} jadi ${r.name}!`,`Kamu membantu tetangga, seperti pesan Surat Al-Ma'un. ${Q.npc} akan sesekali memberi hadiah terima kasih di pagi hari.`,ICON.star);
    farm(); setTimeout(flushNotes,2600);
  },'green'],['Nanti',idleDialog,'ghost']]);
}
export let renoFx=null;

/* ---------- onboarding ---------- */
export function onboarding(){
  root.replaceChildren($(`<div class="title"><h1>Kebun Makna</h1><p>Ayo bangun kebunmu!</p></div>`));
  const f=$(`<div class="frame"><img class="portrait" alt="" style="float:left;margin:0 12px 6px 0;width:64px;height:64px;border:3px solid var(--ink);image-rendering:pixelated" src="${portrait(KAKEK.look)}">
    <div class="who" style="font-weight:700;color:var(--red)">Pak Umar</div><p style="margin:2px 0 10px">Assalamu'alaikum, Nak! Akhirnya kamu pulang. Tulis namamu, ya, supaya Bapak tidak salah panggil.</p>
    <div class="field" style="clear:both"><label for="nm"><b>Namamu</b></label><input id="nm" maxlength="16" autocomplete="off" placeholder="Tulis namamu" value="${esc(S.name)}"></div>
    <b>Pilih tokohmu</b><div class="avslot" style="margin:6px 0 10px"></div><div class="hfslot" style="margin:0 0 10px"></div>
    <button class="btn green block" id="go">Mulai berkebun ▸</button><p class="hint" id="err" style="margin:8px 0 0"></p></div>`);
  S.avatar=(S.avatar|0)&1; f.querySelector('.avslot').append(avatarPick(S.avatar,v=>{S.avatar=v;}),eyesToggle(false));
  f.querySelector('.hfslot').append(hafalPicker());
  f.querySelector('#go').onclick=()=>{const n=f.querySelector('#nm').value.trim(); if(!n){f.querySelector('#err').textContent='Tulis namamu dulu, ya.';return;} const isNew=!S.name; S.name=n; save(); window.dispatchEvent(new Event('km-name')); window.dispatchEvent(new Event('km-avatar')); sfx.fanfare(); voice('ready'); isNew?intro():farm();};
  root.append(f);
}
/** Pak Umar rests in front of the house: he says what to do next and explains how things work. */
function kakekTalk(){ if(mula.langkah()) return mula.bicara(); const g=goal(), e=activeEvent();
  if(perluKeliling()) return g?dialog(KAKEK,[{t:babSatu()?'Bapak dengar obrolan kalian tadi. Betul, kita memang harus saling menolong.':'Adikmu sudah tersenyum lagi. Bapak senang melihatnya.',mood:'senang'},'Lima tahun kamu pergi, {n}. Sekarang ayo ikut Bapak. Kita sapa para tetangga satu per satu.'],[['Ayo, Pak! ▸',keliling,'green'],['Nanti dulu',idleDialog,'ghost']]):dialog(KAKEK,['Hari sudah sore. Besok pagi Bapak antar kamu menyapa para tetangga, ya. Sekarang istirahatlah dulu.']);
  const next=g&&g.buku?'Buku Makna ada di mushola Desa. Ikuti jalan di kanan atas, ya.':g&&g.c&&g.c.c?L10(g.c.c.petunjuk):typeof e==='number'?`${QUEST[e].npc} menunggumu. Dengarkan masalahnya, lalu pelajari Surat ${BY[e].name}.`:typeof e==='string'?`${BOSS[e].giver.npc} butuh bantuanmu sekarang.`:'Rawat kebunmu dan ulangi ayat di sumur. Bapak bangga kepadamu.';
  if(jeda()&&!S.pendingPlant) return dialog(KAKEK,['Istirahat dulu, Nak. Bermainlah sebentar. Atau kamu mau lanjut sekarang?'],[['Lanjut cerita ▸',terus,'green'],['Main dulu',idleDialog,'ghost']]);
  dialog(KAKEK,[next],[['Terima kasih, Pak',idleDialog,'green'],['Cara bermain',()=>dialog(KAKEK,TUTOR),'ghost']]); }
/** Pak Umar takes the player round the village; .5 while they walk, so the neighbours' houses stand there already */
/** the player does not want to wait for the next piece of the story */
export function terus(){ lanjutBab(); idleDialog(); stepEvents(); }
function keliling(){ S.keliling=.5; save(); import('./prolog.js').then(m=>m.keliling(()=>{ S.keliling=1; selesaiBab(); S.at={s:'kebun'}; save(); addXP(10); farm(); })).catch(()=>{ toast('Tempat ini belum bisa dimuat. Cek internet, lalu coba lagi.'); idleDialog(); }); }
const TUTOR=['Di desa ini, benih dibeli dengan Koin Makna. Koin didapat saat kamu memahami arti ayat Al-Qur\'an untuk membantu warga.','Tanam benih, siram setiap hari dengan murajaah, lalu tidur. Besok pagi tanamanmu tumbuh!','Lihat jam di atas. Satu hari di desa sekitar 16 menit. Warga akan datang membawa masalah. Cari orang dengan tanda seru (!).'];
/** The mushola: first the notebook is found; later it shows how many lamps burn again. */
function mushola(){
  if(!hasBook()) return import('./prolog.js').then(m=>m.janji(()=>{ const baru=!!S.mula; S.buku=S.day; if(baru){ S.mula=9; selesaiBab(); } save(); farm(); sfx.chest(); addXP(10); travel('kebun',null).then(()=>{ dialog(KAKEK,[{t:'Kamu menemukannya! Simpan buku itu baik-baik, dan ini Al-Qur\'an untukmu.',mood:'senang'},...(baru?['Kamu sudah lama belajar agama. Kalau warga bertanya, maukah kamu membantu mereka?',TUTOR[2]]:TUTOR)],[['Mengerti, Pak!',()=>{idleDialog();stepEvents();},'green']]); }); },()=>farm()));
  const n=lampCount(); dialog(null,[n>=SURAHS.length?'Semua lampu mushola menyala. Setiap malam, warga salat di sini bersama-sama.':L10('{0} lampu sudah menyala di mushola. Setiap surat yang selesai dengan ceritanya menyalakan satu lampu lagi.',[n])]); }
/** a new player: the first morning (js/mula.js) */
export function intro(){ S.prolog||S.mula?farm():mula.mulai(); }

/* ---------- parent view ---------- */
export function parentView(){
  let tab='progres';
  panel('Pengaturan','Progres, cek arti, pengaturan',(body)=>{
    const tabs=$(`<div class="ptab"><button data-t="progres">Progres</button><button data-t="arti">Cek arti per kata</button><button data-t="atur">Pengaturan &amp; sumber</button></div>`); const inner=$(`<div class="sys"></div>`);
    body.append(tabs,inner);
    const render=()=>{ tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
      if(tab==='progres') inner.replaceChildren($(`<div class="box"><h3>Ringkasan</h3><p class="small" style="margin:0">Hari ke-${S.day} di game · ${SURAHS.reduce((s,n)=>s+BY[n].ayat.filter(a=>S.ay[a.a]).length,0)}/${SURAHS.reduce((s,n)=>s+BY[n].ayat.length,0)} ayat · ${SURAHS.flatMap(words).filter(w=>lv(w.a)>=3).length}/${SURAHS.flatMap(words).length} kata kuat (benar saat menyiram/boss) · rumah tingkat ${S.house+1}</p></div>`),...SURAHS.map(no=>{const s=BY[no],ws=words(no),need=ws.filter(w=>lv(w.a)>0&&lv(w.a)<3);
        return $(`<div class="box"><h3>${s.name}</h3><p class="small" style="margin:0 0 6px">${s.ayat.filter(a=>S.ay[a.a]).length}/${s.ayat.length} ayat · ${ws.filter(w=>lv(w.a)>=3).length}/${ws.length} kata kuat · ${S.solved[no]?'masalah warga terjawab':'belum selesai'}</p>${need.length?`<div class="small"><b>Tanyakan lagi saat santai:</b><ul style="margin:6px 0 0;padding-left:20px">${need.map(w=>`<li><span class="ar" lang="ar" style="font-size:20px">${esc(w.ar)}</span> = ${esc(w.id)}</li>`).join('')}</ul></div>`:''}</div>`);}));
      if(tab==='arti') inner.replaceChildren($(`<p class="small" style="margin:0 0 10px">Semua arti yang dipakai di aplikasi. <span class="tag">disesuaikan</span> = ejaan atau pilihan kata kami rapikan, arti asli dari sumber ditulis di bawahnya.</p>`),...SURAHS.map(no=>{const s=BY[no];return $(`<div class="box"><h3>${s.name}</h3><div class="tablewrap"><table><thead><tr><th>Ayat</th><th>Kata</th><th>Arti</th></tr></thead><tbody>${s.ayat.map(a=>a.w.map((w,k)=>`<tr><td>${k===0?a.n:''}</td><td class="ar" lang="ar">${esc(w.ar)}</td><td>${esc(w.id)}${w.id_id===undefined&&w.id!==w.src?`<br><span class="tag">disesuaikan</span> <span class="small" style="color:#6A4E36">sumber: ${esc(w.src)}</span>`:''}</td></tr>`).join('')+`<tr><td></td><td colspan="2" class="small" style="color:#6A4E36">Terjemahan ayat: ${esc(a.tr)}</td></tr>`).join('')}</tbody></table></div></div>`);}));
      if(tab==='atur'){ const b=$(`<div><div class="box"><h3>Pengaturan</h3>
        <label class="toggle"><input type="checkbox" id="sfx" ${S.sfx?'checked':''}> Bunyi efek</label>
        <label class="toggle"><input type="checkbox" id="voi" ${S.voice?'checked':''}> Suara penyiar (rekaman manusia, bahasa Inggris)</label>
        <div class="row" style="margin-top:12px"><button class="btn ghost" id="rn">Ganti nama/tokoh</button><button class="btn ghost" id="rs" style="color:#C0472E">Mulai ulang dari awal</button></div><div id="cf"></div>
        <p class="small" style="margin:10px 0 0">Waktu di game: 1 menit game = 1 detik nyata, jadi satu hari (06:00–21:00) sekitar 15 menit. Waktu berhenti saat menu, pelajaran, atau game boss terbuka. Progres tersimpan di browser perangkat ini saja.</p></div>
        <div class="box"><h3>Sumber</h3><ul class="small" style="padding-left:20px;margin:0">
        <li><b>Arti per kata:</b> terjemah per kata Bahasa Indonesia dari Quran.com (dataset ihzaa/quran-json-indopak-tajweed), dicek silang dengan basis data quranterjemah.com. Pada 109:5 dan 107:3 pemenggalan kata di sumber bergeser, sudah diperbaiki manual. Kata yang dirapikan ditandai di tab Cek arti.</li>
        <li><b>Terjemahan ayat:</b> Kementerian Agama RI, melalui Quran.com.</li>
        <li><b>Bacaan:</b> Syaikh Mishary Rashid Alafasy per ayat (versebyversequran.com). Audio per kata dipotong dari rekaman ayat yang sama; batas kata ditentukan manual mengikuti tajwid.</li>
        <li><b>Suara latar dan bunyi efek:</b> dibuat dengan kode di dalam game ini, bukan rekaman.</li>
        <li><b>Suara penyiar</b> ("Combo!", "3-2-1", hanya di permainan): Kenney Voiceover Pack, kenney.nl, lisensi CC0.</li></ul>
        <p class="small" style="margin:8px 0 0">Bila menemukan arti atau potongan bunyi yang keliru, mohon dicek dengan mushaf terjemah per kata Kemenag atau ustaz/ustazah setempat.</p></div></div>`);
        b.querySelector('#sfx').onchange=e=>{S.sfx=e.target.checked;save();};
        b.querySelector('#voi').onchange=e=>{S.voice=e.target.checked;save();if(S.voice)voice('ready');};
        b.querySelector('#rn').onclick=()=>{closePanel();onboarding();};
        b.querySelector('#rs').onclick=()=>{confirmBox({title:'Mulai ulang dari awal?',danger:true,
          lines:['Ini akan <b>menghapus semuanya</b>: kebun, koin, XP, rumah, tanaman, surat yang sudah dipelajari, dan piala boss.','Kalau kamu masuk dengan akun, progres di akun juga kembali ke awal. <b>Tidak bisa dikembalikan.</b>'],
          ok:'Ya, hapus dan mulai ulang',cancel:'Batal, jangan hapus',onOk:()=>{setS(fresh());save();closePanel();onboarding();}});};
        inner.replaceChildren(b); if(hooks.atur) hooks.atur(b);}
    };
    tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;render();}); render();
  });
}


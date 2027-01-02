// lesson.js — split verbatim from the classic single-file game (Phase 0).
import { hooks } from './hooks.js';
import { play, sfx, siapkanSuara, stopAudio } from './audio.js';
import { AA, AW, BY, COIN_PER_AYAH, DATA, EXPLAIN, FATIHAH_BENIH, FATIHAH_TUMBUH, HAMD_HARVEST, KAKEK, QUEST, PART_SURAHS, partsOf } from './data.js';
import { dialog, farm, idleDialog, shop, well } from './farm.js';
import { addReview, addXP, checkSurahLevels, repXP } from './progress.js';
import { SPOT, portrait, px } from './render.js';
import { S, bump, fill, isHafal, lv, save, surahDone, selesaiBab } from './state.js';
import { $, closePanel, esc, panel, pick, praiseLine, shuffle } from './ui.js';
import { lang } from './i18n.js';

/* ---------- going back and forth ----------
   House rule: wherever a learner works through steps or questions, they can step back and forward again (it is hard to
   remember a lot in one scan). Views are built once per session and kept, so a step keeps its state (cards turned,
   pairs matched, answers given) and going back never re-scores anything. Leaving and reopening starts fresh. */
export const backBtn=(onclick,label='◂ Langkah sebelumnya')=>{ const b=$(`<button class="btn ghost nvb" type="button">${label}</button>`); b.onclick=onclick; return b; };
export const fwdBtn=(onclick,label='Lanjut ▸')=>{ const b=$(`<button class="btn green nvb" type="button">${label}</button>`); b.onclick=onclick; return b; };
export const stepNav=(...btns)=>{ const r=$(`<div class="stepnav"></div>`); btns.filter(Boolean).forEach(b=>r.append(b)); return r; };
/** Make the dots of a steps bar tappable for the steps already reached. */
function dotsNav(bar,go,state){ bar.classList.add('nav'); [...bar.children].forEach((x,k)=>{ x.onclick=()=>{ if(state.locked||k>state.furthest||k===state.cur) return; go(k); }; }); }

/* ---------- a quest is solved ----------
   The villager's thanks, then the seed is in the shop. Al-Fatihah (the first quest): Adik's thanks, then the player quotes the
   hadith (muslim:598) and Pak Umar gives the first seed himself, so a new player can plant right away. The gift is given once,
   however often the dialog is walked through again (house rule). */
export function questDone(no){
  if(no!==1) return dialog(QUEST[no],QUEST[no].done,[['Ke Toko Benih',shop,'green'],['Nanti',idleDialog,'ghost']]);
  dialog(QUEST[1],QUEST[1].done,[['Lanjut ▸',()=>{
    if(!(S.bought&&S.bought[1])){ S.seeds[1]=(S.seeds[1]||0)+1; S.bought=S.bought||{}; S.bought[1]=true; S.pendingPlant=S.pendingPlant||1; save(); }
    dialog(KAKEK,(S.mula?FATIHAH_TUMBUH:FATIHAH_BENIH).map(l=>l.k?l.t:{t:l,who:{npc:S.name,av:S.avatar}}),[[S.mula?'Baik, Pak ▸':'Tanam benihnya ▸',idleDialog,'green']]);
  },'green']]);
}

/* ---------- the first rice harvest: Rabb and al-ḥamdu (Al-Fatihah ayah 2) ----------
   Shown once, before the first rice harvest (farm.js plotAction). Three steps that can be walked back and forth: recall
   what Rabb means (told with the seed), a riddle on which praise is ḥamd, then madḥ / syukur / ḥamd with the
   hadith. A wrong pick explains why; nothing is scored. done() harvests. Closing the panel leaves the rice for later. */
export function hamdHarvest(done){
  const H=HAMD_HARVEST, en=lang()==='en';
  const p=panel('Panen pertama','Makna Rabb dan al-ḥamdu',()=>{});
  const body=p.querySelector('.pbody');
  const bar=$(`<div class="steps"><i></i><i></i><i></i></div>`); body.before(bar);
  const views=[], passed=new Set(), st={cur:0,furthest:0,locked:false};
  const ask=(Q,n)=>{ const opts=shuffle(Q.opts.map((o,k)=>({e:o[0],t:o[1],why:o[2],right:k===0})));
    const v=$(`<div class="frame"><div style="display:flex;gap:10px;align-items:flex-start;margin:0 0 8px"><div aria-hidden="true" style="width:56px;height:56px;border:3px solid var(--ink);border-radius:4px;background:#F6E3B4;display:grid;place-items:center;font-size:34px;flex:none">📖</div><div><div style="font-weight:700;color:var(--red)">Buku Makna</div><p style="margin:2px 0 0">${esc(Q.q)}</p></div></div>
      <div class="opts">${opts.map((o,k)=>`<button class="opt hopt" data-k="${k}"><span class="em" aria-hidden="true">${o.e}</span><span>${esc(o.t)}</span></button>`).join('')}</div><div class="fb"></div>
      <button class="btn green block" id="nx" style="margin-top:12px" disabled>Lanjut ▸</button></div>`);
    const fb=v.querySelector('.fb'), nx=v.querySelector('#nx'); let fin=false;
    v.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ if(fin) return; const o=opts[+b.dataset.k];
      if(o.right){ fin=true; b.classList.add('good'); sfx.good(); fb.className='fb good'; fb.textContent=Q.yes; nx.disabled=false; passed.add(n); }
      else { b.classList.add('bad'); sfx.bad(); fb.className='fb bad'; fb.textContent=o.why; } });   // a wrong pick stays marked, with its reason
    nx.onclick=()=>go(n+1); return v; };
  const words=()=>{ const v=$(`<div class="frame"><h2 style="margin:0 0 8px">Tiga kata</h2>
      <div class="hcards">${H.cards.map(([w,m])=>`<div class="hcard${w==='ḤAMD'?' on':''}"><b translate="no">${w}</b> = <span>${esc(m)}</span></div>`).join('')}</div>
      <p class="small" style="margin:6px 0 10px;opacity:.75">${esc(H.cite)}</p>
      ${H.lines.map(l=>`<p>${esc(l)}</p>`).join('')}
      <div class="hquote" translate="no"><p style="margin:0 0 4px">${en?'The Messenger of Allah ﷺ said:':'Rasulullah ﷺ bersabda:'} “${esc(en?H.hadith.en:H.hadith.id)}”</p><span class="small">${esc(en?H.hadith.ref_en:H.hadith.ref_id)}</span></div>
      <button class="btn green block" id="nx" style="margin-top:12px">Alḥamdulillāh! Panen ▸</button></div>`);
    v.querySelector('#nx').onclick=()=>{ if(st.locked) return; st.locked=true; closePanel(); done(); }; return v; };
  function go(n){ st.cur=n; st.furthest=Math.max(st.furthest,n);
    [...bar.children].forEach((x,k)=>x.className=k===n?'on':k<=st.furthest?'past':'');
    const v=views[n]||(views[n]=n===0?ask(H.rabb,0):n===1?ask(H.hamd,1):words());
    body.replaceChildren(v,stepNav(n>0&&backBtn(()=>go(n-1)))); p.scrollTop=0; }
  dotsNav(bar,go,st);
  go(0);
}

/* ---------- lesson ---------- */
export function lessonStart(no){ if(surahDone(no)&&!S.solved[no]) return suratUtuh(no,false); // every ayah done: go on to Surat Utuh, not back to ayah 1
  const j=BY[no].ayat.findIndex(a=>!S.ay[a.a]); lesson(no,j<0?0:j,false); }
// ctx (optional, used by the trade-route chapter in dagang.js): {sub, back, after(j), ringkas: without putting the words in order or reading aloud} — the lesson then reports back to
// the caller instead of walking the farm story; the farm's own quests never pass it.
export function lesson(no,j,review,ctx){
  const s=BY[no],a=s.ayat[j]; const steps=[dengar,kenali,...(isHafal(no)||ctx&&ctx.ringkas?[]:[susun]),cocokkan]; // first the order, then the meanings (Ricky, 2027-01-01)   // known by heart: no putting the words in order
  if (window.kmScreen) window.kmScreen('pelajaran'); // anonymous step count (js/stats.js)
  siapkanSuara([AA(a.a),...a.w.map(w=>AW(w.a)),...(s.ayat[j+1]?[AA(s.ayat[j+1].a)]:[])]);
  const p=panel(`${s.name} · Ayat ${a.n} dari ${s.ayat.length}`,review?'Murajaah':ctx?ctx.sub:`Membantu ${QUEST[no].npc}`,()=>{},ctx&&ctx.back);
  const body=p.querySelector('.pbody');
  const bar=$(`<div class="steps">${steps.map(()=>'<i></i>').join('')}</div>`); body.before(bar);
  const mist={match:0,arrange:0};
  const views=[], passed=new Set(), st={cur:0,furthest:0,locked:false};
  function go(n){ stopAudio(); st.cur=n; st.furthest=Math.max(st.furthest,n);
    [...bar.children].forEach((x,k)=>x.className=k===n?'on':k<=st.furthest?'past':'');
    const v=views[n]||(views[n]=steps[n](s,a,()=>{ passed.add(n); if(n<steps.length-1) go(n+1); else { st.locked=true; bar.classList.add('locked'); hooks.afterAyah&&!(ctx&&ctx.ringkas)?hooks.afterAyah({body,bar,s,a,review,next:finish}):finish(); } },mist));
    if(passed.has(n)){ const x=v.querySelector('#nx'); if(x) x.disabled=false; }     // a step passed earlier never blocks the way forward
    body.replaceChildren(v,stepNav(n>0&&backBtn(()=>go(n-1)))); p.scrollTop=0; }
  dotsNav(bar,go,st);
  function finish(){
    const first=!S.ay[a.a]; S.ay[a.a]=true; a.w.forEach(w=>bump(w.a,2));
    const stars=1+(mist.match===0?1:0)+(mist.arrange===0?1:0); S.stars[a.a]=Math.max(S.stars[a.a]||0,stars);
    const coins=first?COIN_PER_AYAH:2; S.coins+=coins; save();
    sfx.fanfare();
    addXP(first?20+5*stars:repXP('ay'+a.a,10));
    const lastAyah=j===s.ayat.length-1;
    celebrate(praiseLine(),`Ayat ${a.n} ${s.name} selesai. +${coins} Koin Makna!`,null,()=>{
      if(ctx){ctx.after(j,review);return;}
      if(review){closePanel();well();return;}
      if(!lastAyah){lesson(no,j+1,false);return;}
      if(surahDone(no)&&!S.solved[no]&&!S.whole[no]){ closePanel(); suratUtuh(no,false); return; }
      if(surahDone(no)&&!S.solved[no]){ S.solved[no]=true; if(no===1) selesaiBab(); S.leaving={no,from:SPOT[no]}; save(); closePanel(); farm();
        setTimeout(()=>questDone(no),50); }
      else {closePanel();farm();}
    },stars);
  }
  go(0);
}
/** img = an icon, or a person's portrait (face): a portrait may still be on its way (a blank svg, js/faces.js), until then the star is shown */
export function celebrate(title,sub,img,next,stars,face){
  const c=$(`<div class="celebrate"><div class="frame pop"><div class="burstbox"><canvas class="burst" width="40" height="40"></canvas>${face?`<img class="face" alt="" src="${img}">`:''}</div>${stars?`<div class="stars">${[1,2,3].map(k=>k<=stars?'<b>★</b>':'☆').join('')}</div>`:''}<div class="big">${esc(title)}</div><p style="margin:0 0 12px">${esc(sub)}</p><button class="btn green block">Lanjut ▸</button></div></div>`);
  const cv2=c.querySelector('canvas'),g=cv2.getContext('2d');let t0=performance.now(),rid;
  const im=img&&!face?Object.assign(new Image(),{src:img}):null, fc=c.querySelector('.face');
  (function anim(t){rid=requestAnimationFrame(anim);const k=(t-t0)/1000;g.clearRect(0,0,40,40);
    for(let i=0;i<10;i++){const ang=i/10*Math.PI*2+k,r=8+((k*14)%10);px(g,Math.round(20+Math.cos(ang)*r)-1,Math.round(20+Math.sin(ang)*r)-1,2,2,i%2?'#F4B400':'#E56B8A');}
    const ada=fc&&fc.complete&&fc.naturalWidth&&!fc.src.startsWith('data:image/svg'); if(fc) fc.style.visibility=ada?'visible':'hidden';
    if(im&&im.complete) g.drawImage(im,4,4,32,32); else if(!ada) {px(g,14,10,12,20,'#F4B400');px(g,10,14,20,12,'#F4B400');px(g,16,12,3,16,'#FFE07A');}})(t0);
  c.querySelector('button').onclick=()=>{cancelAnimationFrame(rid);c.remove();next();};
  document.body.append(c); sfx.coin();
}

export function dengar(s,a,next){
  const v=$(`<div class="frame"><h2>Dengarkan ayatnya</h2><p class="lead">Perhatikan kata yang menyala saat dibaca.</p><div class="ayahbig ar" lang="ar"></div><div class="trans"><b>Artinya:</b> ${esc(a.tr)}</div><div class="row" style="margin-top:12px"><button class="btn blue" id="pl">▶ Putar lagi</button></div><button class="btn green block" id="nx" style="margin-top:12px" disabled>Lanjut ▸</button></div>`);
  const box=v.querySelector('.ayahbig');
  box.replaceChildren(...a.w.flatMap((w,i)=>{const sp=$(`<span>${esc(w.ar)}</span>`);return i?[document.createTextNode(' '),sp]:[sp];}));
  const spans=[...box.querySelectorAll('span')], nx=v.querySelector('#nx');
  const run=async()=>{ await play(AA(a.a),ms=>{const i=a.t.findIndex((x,k)=>ms>=x&&ms<a.t[k+1]);spans.forEach((sp,k)=>sp.classList.toggle('now',k===i));}); spans.forEach(sp=>sp.classList.remove('now')); nx.disabled=false; };
  v.querySelector('#pl').onclick=run; nx.onclick=next; setTimeout(()=>{nx.disabled=false;},(a.t[a.t.length-1]||5000)+800);
  run(); return v;
}
export function kenali(s,a,next){
  const v=$(`<div class="frame"><h2>Kenali setiap kata</h2><p class="lead">Ketuk kartu. Bunyinya sama persis dengan bacaan ayat tadi.</p><div class="cards"></div><button class="btn blue" id="all" style="margin-top:12px">▶ Dengar ayat utuh</button><button class="btn green block" id="nx" style="margin-top:12px" disabled>Lanjut ▸</button></div>`);
  const cards=v.querySelector('.cards'),opened=new Set(),nx=v.querySelector('#nx');
  a.w.forEach((w,k)=>{const c=$(`<button class="card" aria-label="Kata ${k+1}"><div><div class="ar w" lang="ar">${esc(w.ar)}</div><div class="tap">ketuk</div></div></button>`);
    c.onclick=async()=>{ if(!opened.has(k)){opened.add(k);const isNew=lv(w.a)<1;bump(w.a,1);c.classList.add('open','pop');c.innerHTML=`<div><div class="ar w" lang="ar">${esc(w.ar)}</div>${w.emo?`<div class="e">${w.emo}</div>`:''}<div class="m">${esc(w.id)}</div>${isNew?'<div class="tap" style="color:#B8860B">+ kartu baru!</div>':''}</div>`;sfx.good();if(opened.size===a.w.length)nx.disabled=false;}
      cards.querySelectorAll('.playing').forEach(x=>x.classList.remove('playing'));c.classList.add('playing');await play(AW(w.a));c.classList.remove('playing');};
    cards.append(c);});
  v.querySelector('#all').onclick=()=>play(AA(a.a),ms=>{const i=a.t.findIndex((x,k)=>ms>=x&&ms<a.t[k+1]);[...cards.children].forEach((c,k)=>c.classList.toggle('playing',k===i));}).then(()=>[...cards.children].forEach(c=>c.classList.remove('playing')));
  nx.onclick=next; return v;
}
/** the words to match: the ayah's own; only an ayah of one or two words borrows from the ayat before it, up to three (Ricky, 2026-12-31) */
export function poolFor(s,a){ let list=a.w.slice(); const m=new Set(list.map(w=>w.id)),r=new Set(list.map(w=>w.ar));
  if(list.length<3){for(const ay of s.ayat){if(ay.n>=a.n)break;for(const w of ay.w){if(list.length>=3)break;if(!m.has(w.id)&&!r.has(w.ar)){list.push(w);m.add(w.id);r.add(w.ar);}}}}
  const out=[],mm=new Set(),rr=new Set();for(const w of list){if(mm.has(w.id)||rr.has(w.ar))continue;mm.add(w.id);rr.add(w.ar);out.push(w);}return out; }
export function cocokkan(s,a,next,mist){
  const items=poolFor(s,a);
  const v=$(`<div class="frame"><h2>Cocokkan arti</h2><p class="lead">Ketuk kata Arab, lalu ketuk artinya.</p><div class="match"><div class="col" data-c="ar"></div><div class="col" data-c="mn"></div></div><div class="fb" aria-live="polite"></div><button class="btn green block" id="nx" style="margin-top:12px" disabled>Lanjut ▸</button></div>`);
  const L=v.querySelector('[data-c=ar]'),R=v.querySelector('[data-c=mn]'),fb=v.querySelector('.fb'),nx=v.querySelector('#nx');let sel=null,left=items.length;
  shuffle(items).forEach(w=>{const c=$(`<button class="chip2 ar" lang="ar">${esc(w.ar)}</button>`);c._w=w;c.onclick=()=>{L.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));c.classList.add('sel');sel=c;play(AW(w.a));};L.append(c);});
  shuffle(items).forEach(w=>{const c=$(`<button class="chip2 mn">${esc(w.id)}</button>`);c._w=w;c.onclick=()=>{
    if(!sel){fb.className='fb';fb.textContent='Pilih kata Arabnya dulu, ya.';return;}
    if(sel._w===c._w){sel.classList.remove('sel');sel.classList.add('good');c.classList.add('good');bump(w.a,2);sfx.good();fb.className='fb good';fb.textContent=pick(['Benar!','Hebat!','Pintar!','MasyaAllah!']);sel=null;if(--left===0)nx.disabled=false;}
    else{mist.match++;c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake');sfx.bad();fb.className='fb bad';fb.textContent='Belum tepat, coba lagi ya.';}};R.append(c);});
  nx.onclick=next; return v;
}
export function susun(s,a,next,mist){
  const v=$(`<div class="frame"><h2>Susun ayatnya</h2><p class="lead">Ketuk kata sesuai urutan bacaan, dari kanan ke kiri. Ketuk kotak untuk mengembalikan kata.</p><div class="slots"></div><div class="pool"></div><div class="fb" aria-live="polite"></div><div class="row" style="margin-top:10px"><button class="btn blue" id="pl">▶ Dengar ayat</button></div><button class="btn green block" id="nx" style="margin-top:12px" disabled>Cek susunan</button></div>`);
  const slots=v.querySelector('.slots'),pool=v.querySelector('.pool'),fb=v.querySelector('.fb'),nx=v.querySelector('#nx');
  const placed=new Array(a.w.length).fill(null);let solved=false;const els=new Map();
  shuffle(a.w.map((w,k)=>({w,k}))).forEach(t=>{const el=$(`<button class="tile"><span class="ar w" lang="ar">${esc(t.w.ar)}</span></button>`);el.onclick=()=>{if(solved)return;const i=placed.indexOf(null);if(i<0)return;placed[i]=t;el.classList.add('used');play(AW(t.w.a));render();};els.set(t,el);pool.append(el);});
  function render(){slots.replaceChildren(...placed.map((t,i)=>{const sl=$(`<button class="slot${t?' filled':''}" aria-label="Posisi ${i+1}">${t?`<span class="ar" lang="ar" style="font-size:28px">${esc(t.w.ar)}</span>`:''}</button>`);sl.onclick=()=>{if(solved||!t)return;placed[i]=null;els.get(t).classList.remove('used');fb.textContent='';render();};return sl;}));nx.disabled=placed.includes(null)&&!solved;}
  render(); v.querySelector('#pl').onclick=()=>play(AA(a.a));
  nx.onclick=()=>{ if(solved){next();return;} const wrong=placed.map((t,i)=>t.w.ar!==a.w[i].ar); // same text in two places (e.g. a repeated word) counts as right
    if(wrong.some(Boolean)){mist.arrange++;sfx.bad();fb.className='fb bad';fb.textContent='Hampir! Kotak merah belum di tempatnya. Dengar ayatnya lagi kalau perlu.';[...slots.children].forEach((sl,i)=>sl.classList.toggle('bad',wrong[i]));}
    else{solved=true;sfx.good();fb.className='fb good';fb.textContent='Susunannya benar!';v.insertBefore($(`<div class="trans pop"><b>Artinya:</b> ${esc(a.tr)}</div>`),v.querySelector('.row'));nx.textContent='Lanjut ▸';play(AA(a.a));} };
  return v;
}

/* ---------- question generator (watering + bosses) ---------- */
export function learnedWords(nos){ return nos.flatMap(n=>BY[n].ayat.filter(a=>S.ay[a.a]).flatMap(a=>a.w.map(w=>({w,a,no:n})))); }
export function weighted(list){ const tot=list.reduce((s,x)=>s+(4-Math.min(3,lv(x.w.a))),0); let r=Math.random()*tot; for(const x of list){r-=4-Math.min(3,lv(x.w.a)); if(r<=0) return x;} return list[0]; }
export function makeQ(nos,types){
  const L=learnedWords(nos); if(!L.length) return null; siapkanSuara(L.map(x=>AW(x.w.a)));
  const allW=[...new Map(DATA.flatMap(s=>s.ayat.flatMap(a=>a.w)).map(w=>[w.id,w])).values()];
  const learnedNos=nos.filter(n=>BY[n].ayat.some(a=>S.ay[a.a]));
  let type=pick(types||['meaning','meaning','listen','next','surah']);
  if(type==='surah'&&learnedNos.length<2) type='meaning';
  const it=weighted(L), w=it.w; siapkanSuara([AW(w.a)]);
  if(type==='next'){ const k=it.a.w.indexOf(w); if(k<1) type='meaning'; else {
    const others=shuffle([...new Map(L.map(x=>x.w).filter(x=>x.ar!==w.ar).map(x=>[x.ar,x])).values()]).slice(0,2);
    if(others.length<2) type='meaning'; else {
    const opts=shuffle([w,...others]);
    return {w,html:`<div class="lead">Kata apa sesudahnya?</div><div class="ar ayah" lang="ar">${it.a.w.slice(0,k).map(x=>esc(x.ar)).join(' ')} …</div>`,opts:opts.map(o=>({label:o.ar,ar:true,ok:o===w})),audio:null}; } } }
  if(type==='surah'){ const opts=shuffle([it.no,...shuffle(learnedNos.filter(n=>n!==it.no)).slice(0,2)]);
    return {w,html:`<div class="lead">Ayat ini dari surat apa?</div><div class="ar ayah" lang="ar">${esc(it.a.ar)}</div>`,opts:opts.map(n=>({label:BY[n].name,ok:n===it.no})),audio:AA(it.a.a)}; }
  if(type==='listen'){ const others=shuffle([...new Map(L.map(x=>x.w).filter(x=>x.ar!==w.ar).map(x=>[x.ar,x])).values()]).slice(0,2);
    if(others.length>=2){ const opts=shuffle([w,...others]); return {w,html:`<div class="lead">Dengarkan! Kata mana yang dibaca?</div><button class="btn blue" data-replay>▶ Dengar lagi</button>`,opts:opts.map(o=>({label:o.ar,ar:true,ok:o===w})),audio:AW(w.a)}; } }
  const opts=shuffle([w,...shuffle(allW.filter(x=>x.id!==w.id&&x.ar!==w.ar)).slice(0,2)]);
  return {w,html:`<div class="lead">Apa artinya?</div><div class="ar" lang="ar">${esc(w.ar)}</div>`,opts:opts.map(o=>({label:o.id,ok:o===w})),audio:AW(w.a)};
}
export function renderQ(host,q,onAnswer,shown){
  const v=$(`<div><div class="qprompt">${q.html}</div><div class="opts">${q.opts.map((o,n)=>`<button class="opt${o.ar?' ar':''}" ${o.ar?'lang="ar"':''} data-n="${n}">${esc(o.label)}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>`);
  const rp=v.querySelector('[data-replay]'); if(rp) rp.onclick=()=>play(q.audio);
  if(shown){   // going back to a question that was already answered: show it as it was left, no sound, no scoring
    const bs=v.querySelectorAll('.opt'); bs[q.opts.findIndex(x=>x.ok)].classList.add('good'); if(!q.opts[shown.n].ok) bs[shown.n].classList.add('bad');
    const fb=v.querySelector('.fb'); fb.className=shown.cls||'fb'; fb.textContent=shown.text||'';
    bs.forEach(b=>b.onclick=()=>{}); host.replaceChildren(v); return v; }
  if(q.audio) play(q.audio);
  const t0=performance.now(); let ans=false;
  v.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ if(ans) return; ans=true; const o=q.opts[+b.dataset.n]; const ms=performance.now()-t0;
    if(o.ok){b.classList.add('good');} else {b.classList.add('bad');v.querySelectorAll('.opt')[q.opts.findIndex(x=>x.ok)].classList.add('good');}
    onAnswer(o.ok,ms,v.querySelector('.fb'),+b.dataset.n); });
  host.replaceChildren(v);
}

/* ---------- Surat Utuh ---------- */
// ctx (optional, trade-route chapter): {Q:{npc,look}, E:{ayah,q,yes}, back, after()}
export function suratUtuh(no,review,ctx){
  const s=BY[no], Q=ctx?ctx.Q:QUEST[no];
  siapkanSuara(s.ayat.map(a=>AA(a.a)));
  const pn=panel(`Surat Utuh · ${s.name}`,review?'Murajaah surat utuh':`Langkah terakhir membantu ${Q.npc}`,()=>{},ctx&&ctx.back);
  const body=pn.querySelector('.pbody');
  const steps=isHafal(no)?[cerita,jelaskan]:[cerita,urutan,jelaskan];
  const bar=$(`<div class="steps">${steps.map(()=>'<i></i>').join('')}</div>`); body.before(bar);
  let mist=0;
  const views=[], passed=new Set(), st={cur:0,furthest:0,locked:false};
  const go=n=>{ stopAudio(); st.cur=n; st.furthest=Math.max(st.furthest,n);
    [...bar.children].forEach((x,k)=>x.className=k===n?'on':k<=st.furthest?'past':'');
    const v=views[n]||(views[n]=steps[n](()=>{ passed.add(n); if(n<steps.length-1) go(n+1); else { st.locked=true; bar.classList.add('locked'); hooks.afterWhole?hooks.afterWhole({body,bar,s,review,next:finish}):finish(); } }));
    if(passed.has(n)){ const x=v.querySelector('#nx'); if(x){ x.hidden=false; x.disabled=false; } }
    body.replaceChildren(v,stepNav(n>0&&backBtn(()=>go(n-1)))); pn.scrollTop=0; };
  dotsNav(bar,go,st);
  function cerita(next){
    const v=$(`<div class="frame"><h2>Cerita Surat ${esc(s.name)}</h2><p class="lead">Dengarkan surat utuh. Arti tiap ayat muncul seperti cerita. Nanti ada jeda pertanyaan.</p><div class="story"></div><div class="qh"></div><button class="btn green block" id="nx" style="margin-top:12px" hidden>Lanjut ▸</button></div>`);
    const story=v.querySelector('.story'), qh=v.querySelector('.qh');
    const checkAt=new Set([Math.floor((s.ayat.length-1)/2), s.ayat.length-1]);
    let i=0;
    const playNext=async()=>{
      if(!document.body.contains(v)) return;
      if(i>=s.ayat.length){ v.querySelector('#nx').hidden=false; story.querySelectorAll('.srow').forEach(r=>r.classList.remove('now')); return; }
      const a=s.ayat[i]; const row=$(`<div class="srow now"><span class="n">${a.n}</span><div class="ar" lang="ar">${esc(a.ar)}</div><div class="tr">${esc(a.tr)}</div></div>`);
      story.querySelectorAll('.srow').forEach(r=>r.classList.remove('now')); story.append(row);
      await play(AA(a.a));
      if(!document.body.contains(v)) return;
      const k=i; i++;
      if(checkAt.has(k)) ask(k); else setTimeout(playNext,250);
    };
    const ask=k=>{ const a=s.ayat[k]; const opts=shuffle([a,...shuffle(s.ayat.filter(x=>x!==a)).slice(0,2)]);
      const q=$(`<div class="frame" style="margin-top:10px;background:#FFF6CC"><b>Jeda sebentar!</b> Ayat ${a.n} yang baru dibaca artinya apa?<div class="opts">${opts.map((o,n)=>`<button class="opt" data-n="${n}" style="font-weight:500">${esc(o.tr)}</button>`).join('')}</div><div class="fb"></div></div>`);
      qh.replaceChildren(q);
      let ans=false; q.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ if(ans) return; ans=true; const o=opts[+b.dataset.n]; const fb=q.querySelector('.fb');
        if(o===a){b.classList.add('good');sfx.good();fb.className='fb good';fb.textContent='Benar! Lanjut ceritanya…';} else {mist++;b.classList.add('bad');q.querySelectorAll('.opt')[opts.indexOf(a)].classList.add('good');sfx.bad();fb.className='fb bad';fb.textContent='Yang benar yang hijau. Lanjut…';}
        setTimeout(()=>{qh.replaceChildren();playNext();},1400); }); };
    v.querySelector('#nx').onclick=next;
    setTimeout(playNext,300); return v;
  }
  // Ricky (playtest): ordering more than six ayat is too hard. Longer surahs are split into consecutive parts of at most
  // six ayat (9 → 5+4, 7 → 4+3); each part is ordered on its own, then "Lanjut" goes to the next part.
  function urutan(next){
    // Al-Kafirun…Al-Fil (Ricky, 2026-11-21): parts of at most 4 ayat (partsOf); other surahs keep the limit of 6
    const n=s.ayat.length, chunks=[]; let i=0;
    if(!ctx&&PART_SURAHS.has(no)) partsOf(no).forEach(p=>{ chunks.push(p.map((a,j)=>({a,k:i+j}))); i+=p.length; });
    else { const groups=Math.ceil(n/6), size=Math.ceil(n/groups); for(i=0;i<n;i+=size) chunks.push(s.ayat.slice(i,i+size).map((a,j)=>({a,k:i+j}))); }
    const v=$(`<div class="frame"></div>`);
    const round=ci=>{
      const items=chunks[ci], base=items[0].k, last=ci===chunks.length-1;
      const lead=chunks.length>1?`Bagian ${ci+1} dari ${chunks.length}: ayat ${items[0].a.n}–${items[items.length-1].a.n}. `:'';
      const f=$(`<div style="display:contents"><h2>Susun urutan ayat</h2><p class="lead">${lead}Ketuk ayat dari yang pertama sampai yang terakhir. Ketuk ▶ untuk mendengar ayatnya dulu.</p><div class="ostack"></div><div class="pool2"></div><div class="fb"></div><button class="btn green block" id="nx" style="margin-top:12px" disabled>Cek urutan</button></div>`);
      v.replaceChildren(f);
      const stack=f.querySelector('.ostack'), pool=f.querySelector('.pool2'), fb=f.querySelector('.fb'), nx=f.querySelector('#nx');
      const placed=[]; let solved=false; const els=new Map();
      shuffle(items.slice()).forEach(it=>{ const el=$(`<div class="aytile"><button class="pl" aria-label="Dengar ayat">▶</button><button class="tx ar" lang="ar">${esc(it.a.ar)}</button></div>`);
        el.querySelector('.pl').onclick=()=>play(AA(it.a.a));
        el.querySelector('.tx').onclick=()=>{ if(solved||placed.includes(it)) return; placed.push(it); el.classList.add('used'); play(AA(it.a.a)); render(); };
        els.set(it,el); pool.append(el); });
      function render(){ stack.replaceChildren(...placed.map((it,i)=>{ const r=$(`<button class="orow"><span class="num">${i+1}</span><span class="ar" lang="ar">${esc(it.a.ar)}</span></button>`); r.onclick=()=>{ if(solved) return; placed.splice(i,1); els.get(it).classList.remove('used'); fb.textContent=''; render(); }; return r; }));
        if(!placed.length) stack.append($(`<div class="hint" style="padding:8px">Ayat pertama ditaruh di sini…</div>`)); nx.disabled=placed.length<items.length&&!solved; }
      render();
      nx.onclick=()=>{ if(solved){ if(last) next(); else round(ci+1); return; } const wrong=placed.map((it,i)=>it.k!==base+i);
        if(wrong.some(Boolean)){ mist++; sfx.bad(); fb.className='fb bad'; fb.textContent='Ada yang belum di tempatnya (merah). Ketuk untuk mengembalikan, lalu coba lagi.'; [...stack.querySelectorAll('.orow')].forEach((r,i)=>r.classList.toggle('bad',wrong[i])); }
        else { solved=true; sfx.good(); fb.className='fb good'; fb.textContent='Urutannya benar!'; nx.textContent=last?'Lanjut ▸':'Bagian berikutnya ▸'; } };
    };
    round(0); return v;
  }
  function jelaskan(next){
    const E=ctx?ctx.E:EXPLAIN[no]; const a=s.ayat[E.ayah-1]; const opts=shuffle([a,...shuffle(s.ayat.filter(x=>x!==a)).slice(0,2)]);
    const v=$(`<div class="frame"><h2>Jelaskan ke ${esc(Q.npc)}</h2><div style="display:flex;gap:10px;align-items:flex-start;margin:6px 0 4px"><img alt="" src="${portrait(Q.look)}" style="width:56px;height:56px;border:3px solid var(--ink);border-radius:4px;image-rendering:pixelated;flex:none"><div><div style="font-weight:700;color:var(--red)">${esc(Q.npc)}</div><p style="margin:2px 0 0">${esc(fill(E.q))}</p></div></div>
      <div class="opts">${opts.map((o,n)=>`<button class="opt" data-n="${n}"><span class="ar" lang="ar" style="display:block;font-size:24px;text-align:right;line-height:1.9">${esc(o.ar)}</span><span style="font-weight:500">${esc(o.tr)}</span></button>`).join('')}</div><div class="fb"></div><button class="btn green block" id="nx" style="margin-top:12px" hidden>Lanjut ▸</button></div>`);
    let fin=false;
    v.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ if(fin) return; const o=opts[+b.dataset.n]; const fb=v.querySelector('.fb'); play(AA(o.a));
      if(o===a){ fin=true; b.classList.add('good'); sfx.good(); fb.className='fb good'; fb.textContent=`${Q.npc}: "${fill(E.yes)}"`; v.querySelector('#nx').hidden=false; }
      else { mist++; b.classList.add('bad'); sfx.bad(); fb.className='fb bad'; fb.textContent='Hmm, ayat itu membahas hal lain. Coba pilih ayat yang lain.'; setTimeout(()=>b.classList.remove('bad'),900);} });
    v.querySelector('#nx').onclick=next; return v;
  }
  function finish(){
    const first=!S.whole[no]; S.whole[no]=true; const stars=mist===0?3:mist<=2?2:1; S.wholeStars[no]=Math.max(S.wholeStars[no]||0,stars);
    const coins=first?20:3; S.coins+=coins; save();
    sfx.fanfare();
    const xp=first?50:repXP('whole'+no,10);
    celebrate(`Surat ${s.name} utuh!`,`Kamu memahami surat ini dari awal sampai akhir. +${coins} koin.`,null,()=>{
      if(!first) addReview(no);
      addXP(xp); checkSurahLevels();
      if(ctx){ ctx.after(first); return; }
      if(review||S.solved[no]){ closePanel(); farm(); return; }
      S.solved[no]=true; if(no===1) selesaiBab(); S.leaving={no,from:SPOT[no]}; save(); closePanel(); farm();
      setTimeout(()=>questDone(no),50);
    },stars);
  }
  go(0);
}


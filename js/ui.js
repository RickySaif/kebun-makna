// ui.js — split verbatim from the classic single-file game (Phase 0).
import { stopAudio } from './audio.js';
import { farm } from './farm.js';
import { S } from './state.js';


/* ---------- helpers ---------- */
export const $=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild;};
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
export const pick=a=>a[Math.floor(Math.random()*a.length)];
export let tT;export function toast(m){const t=document.getElementById('toast');t.textContent=m;t.hidden=false;clearTimeout(tT);tT=setTimeout(()=>t.hidden=true,2600);}
export const root=document.getElementById('root'), layer=document.getElementById('layer');
export const praiseLine=()=>pick([`MasyaAllah, hebat sekali, ${S.name}!`,`Bagus sekali, ${S.name}! Barakallah!`,`Kerja bagus, ${S.name}!`,`Luar biasa, ${S.name}!`]);
export const clockStr=()=>{const m=360+Math.floor(S.min);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
export function comboPop(n){ const c=$(`<div class="combo pop">COMBO ×${n}!</div>`); document.body.append(c); setTimeout(()=>c.remove(),1100); }

/* ---------- panels ---------- */
/** kembali = what the button at the top left says: it leaves the panel (one step back inside it is backBtn in js/lesson.js) */
export function panel(title,sub,build,onClose,kembali='Kembali ke game'){
  const p=$(`<div class="panel"><div class="wrap"><div class="ptop"><button class="btn ghost pulang"><i aria-hidden="true">◂</i><span>${esc(kembali)}</span></button><div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div></div><div class="pbody"></div></div></div>`);
  p.querySelector('button').onclick=()=>{closePanel(); onClose?onClose():farm();};
  build(p.querySelector('.pbody'),p);
  layer.replaceChildren(p); p.scrollTop=0;
  return p;
}
export function closePanel(){stopAudio();layer.replaceChildren();}
/** In-app confirmation pop-up that states the consequences. Lives on <body>, so a panel redraw cannot remove it.
 *  confirmBox({ title, lines: [html strings], ok, danger, onOk, onCancel }) */
export function confirmBox({title,lines=[],ok='Ya',cancel='Batal',danger=false,onOk,onCancel}){
  const m=$(`<div class="cbox" role="dialog" aria-modal="true"><div class="cbox-card"><h3>${esc(title)}</h3>${lines.map(l=>`<p>${l}</p>`).join('')}<div class="row"><button class="btn ghost" data-a="n">${esc(cancel)}</button><button class="btn${danger?' danger':' green'}" data-a="y">${esc(ok)}</button></div></div></div>`);
  const close=()=>m.remove();
  m.querySelector('[data-a=n]').onclick=()=>{close();onCancel&&onCancel();};
  m.querySelector('[data-a=y]').onclick=()=>{close();onOk&&onOk();};
  m.onclick=e=>{if(e.target===m){close();onCancel&&onCancel();}};
  document.body.append(m); m.querySelector('[data-a=n]').focus();
  return m;
}

/* ---------- v4: fit every game screen to the phone's height (no vertical scroll) ----------
   A screen taller than the visible height is scaled down with CSS zoom (text re-wraps, taps keep working).
   If it would need to shrink below MIN_ZOOM it is a long list (shop, well, Buku Kata): it then scrolls instead.
   Covers: panels (lessons, practice, shop …), the celebration pop-up, and the start / onboarding screens.
   Parent dashboard and social pages (.dash) keep normal page scrolling. */
const MIN_ZOOM=0.62;
const fitSig=new WeakMap();
function fitOne(box,content,over){
  if(!content) return;
  // skip when nothing that matters changed (boss games update their text every frame)
  const sig=box.clientWidth+'x'+box.clientHeight+':'+content.scrollHeight+':'+(content.style.zoom||'1');
  if(fitSig.get(content)===sig) return;
  content.style.zoom=''; box.classList.remove('scrolly');
  const done=()=>fitSig.set(content,box.clientWidth+'x'+box.clientHeight+':'+content.scrollHeight+':'+(content.style.zoom||'1'));
  if(over().over<=1) return done();
  // largest zoom that still fits (binary search: text re-wraps, so the height is not proportional to the zoom)
  let lo=MIN_ZOOM, hi=1;
  content.style.zoom=String(lo);
  if(over().over>1){ content.style.zoom=''; box.classList.add('scrolly'); return done(); }
  for(let k=0;k<7;k++){ const mid=(lo+hi)/2; content.style.zoom=mid.toFixed(3); if(over().over<=1) lo=mid; else hi=mid; }
  content.style.zoom=lo.toFixed(3); done();
}
function fitAll(){
  document.querySelectorAll('.panel').forEach(p=>{ const top=p.scrollTop; fitOne(p,p.querySelector(':scope > .wrap'),()=>({avail:p.clientHeight,over:p.scrollHeight-p.clientHeight})); p.scrollTop=top; });
  document.querySelectorAll('.celebrate').forEach(c=>fitOne(c,c.querySelector(':scope > .frame'),()=>{ const f=c.querySelector(':scope > .frame'), cs=getComputedStyle(c), pad=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);
    return {avail:c.clientHeight-pad,over:f.getBoundingClientRect().height-(c.clientHeight-pad)}; }));
  const page=root.firstElementChild && !root.querySelector('.farmview,.dash') && !layer.firstElementChild;
  if(page) fitOne(document.documentElement,root,()=>({avail:innerHeight,over:document.scrollingElement.scrollHeight-innerHeight}));
  else if(root.style.zoom) root.style.zoom='';
}
// at most one fit per frame; never cancel a pending one (the farm clock changes the page every frame and would starve it)
let fitRaf=0;
export function fitSoon(){ if(!fitRaf) fitRaf=requestAnimationFrame(()=>{ fitRaf=0; fitAll(); }); }
new MutationObserver(ms=>{ if(ms.some(m=>{ const el=m.target.nodeType===1?m.target:m.target.parentElement; return !el || !el.closest('#dlg,.hud2,.hud'); })) fitSoon(); })
  .observe(document.body,{childList:true,subtree:true,characterData:true});
addEventListener('resize',fitSoon); if(window.visualViewport) visualViewport.addEventListener('resize',fitSoon);
if(document.fonts) document.fonts.ready.then(fitSoon);


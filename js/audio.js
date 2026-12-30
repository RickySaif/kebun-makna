// audio.js — split verbatim from the classic single-file game (Phase 0).
import { AV } from './data.js';
import { S } from './state.js';


/* ---------- audio ---------- */
export const player=new Audio(); player.preload='auto';
export const vplayer=new Audio(); vplayer.preload='auto';
export let tok=0;
export function stopAudio(){tok++;try{player.pause()}catch(e){}}
export function play(src,onTime){return new Promise(res=>{const t=++tok;player.src=src;player.currentTime=0;let raf;
  const tick=()=>{if(t!==tok){cancelAnimationFrame(raf);return;} onTime&&onTime(player.currentTime*1000); raf=requestAnimationFrame(tick);};
  player.onended=()=>{cancelAnimationFrame(raf);res(true)}; player.onerror=()=>{cancelAnimationFrame(raf);res(false)};
  const p=player.play(); if(p&&p.catch)p.catch(()=>res(false)); if(onTime) raf=requestAnimationFrame(tick);});}
export function voice(name,delay=0){ if(!S.voice) return; setTimeout(()=>{try{vplayer.src=AV(name);vplayer.currentTime=0;const p=vplayer.play();p&&p.catch&&p.catch(()=>{});}catch(e){}},delay); }
/* ---------- sounds made in code ----------
   Two choices (Ricky, 2026-12-30; kept per device and in the save): 'musik' = calm music with nature sounds, 'alam' = nature sounds
   only, for families who avoid instruments. In 'alam' the effects are wood, water, leaves and pebbles, never a melody. */
const KEY='km-latar'; let latar='alam', dipilih=false; try{ const v=localStorage.getItem(KEY); if(v==='musik'||v==='alam'){ latar=v; dipilih=true; } }catch(e){}
export const suaraLatar=()=>latar, latarDipilih=()=>dipilih;
export function setLatar(v,ingat=true){ latar=v==='musik'?'musik':'alam'; if(ingat){ dipilih=true; try{ localStorage.setItem(KEY,latar); }catch(e){} } window.dispatchEvent(new Event('km-latar')); }
export let actx=null;
export function konteks(){ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); if(actx.state!=='running'&&!document.hidden) actx.resume().catch(()=>{}); return actx; }
for(const ev of ['pointerup','keydown']) window.addEventListener(ev,()=>{ if(actx&&actx.state!=='running') konteks(); },{passive:true}); // iOS starts sound only inside a tap, and stops it after a phone call or a recording
export function tone(seq){ if(!S.sfx) return; try{ const c=konteks(), t0=c.currentTime+.02;
  seq.forEach(([f,st,du,type='sine',vol=.07])=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t0+st);g.gain.linearRampToValueAtTime(vol,t0+st+.006);g.gain.exponentialRampToValueAtTime(.0001,t0+st+du);o.connect(g).connect(c.destination);o.start(t0+st);o.stop(t0+st+du+.02);});}catch(e){} }
/** water, leaves, earth: a short rush of filtered noise */
export function splash(len=.5,freq=2400,vol=.05,at=0,q=.8){ if(!S.sfx) return; try{ const c=konteks(), n=Math.floor(c.sampleRate*len),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.min(1,i/(n*.12),(n-i)/(n*.45));
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(); s.buffer=b; f.type='bandpass'; f.frequency.value=freq; f.Q.value=q; g.gain.value=vol; s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime+.01+at); }catch(e){} }
/** a knock on wood (f about 200–900) or a pebble (higher): a very short, falling thud without a clear note */
function ketuk(f,at=0,vol=.14,len=.07){ if(!S.sfx) return; try{ const c=konteks(), t=c.currentTime+.015+at,o=c.createOscillator(),g=c.createGain(); o.type='triangle'; o.frequency.setValueAtTime(f*1.7,t); o.frequency.exponentialRampToValueAtTime(f*.7,t+len); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0001,t+len); o.connect(g).connect(c.destination); o.start(t); o.stop(t+len+.02); splash(.03,f*4,vol*.35,at,1.2); }catch(e){} }
/** a drop of water: a quick upward blip */
function tetes(f,at=0,vol=.07){ if(!S.sfx) return; try{ const c=konteks(), t=c.currentTime+.015+at,o=c.createOscillator(),g=c.createGain(); o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*2.1,t+.07); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+.1); o.connect(g).connect(c.destination); o.start(t); o.stop(t+.12); }catch(e){} }
const daun=(at=0,vol=.05)=>{ splash(.22,4200,vol,at,.5); splash(.3,3000,vol*.7,at+.12,.5); };
const nada=(lagu,alam)=>()=>latar==='musik'?tone(lagu):alam();
let kaki=0;
export const sfx={
  good:nada([[784,0,.35],[1568,0,.12,'sine',.02],[1047,.1,.5]],()=>{ ketuk(620); ketuk(820,.1); }),
  bad:nada([[262,0,.3,'triangle',.09]],()=>ketuk(150,0,.16,.12)),
  coin:()=>{ ketuk(2300,0,.05,.05); ketuk(2900,.06,.05,.05); ketuk(2500,.13,.035,.05); },
  pop:()=>tetes(560),
  step:()=>{ kaki^=1; splash(.09,kaki?900:760,.045,0,.6); },
  fanfare:nada([[523,0,.5],[659,.16,.5],[784,.32,.5],[1047,.48,1.1],[523,.48,1.1,'triangle',.04],[1319,.8,1.2,'sine',.05]],()=>{ [0,.11,.22].forEach((a,i)=>ketuk(480+i*140,a)); daun(.3,.07); tetes(620,.5); tetes(760,.62); tetes(900,.74); }),
  plant:()=>{ splash(.16,520,.13,0,.7); splash(.14,430,.11,.16,.7); },
  water:()=>{ splash(.5,2300,.05); [0,.09,.2,.33].forEach((a,i)=>tetes(700+i*130,a,.045)); },
  grow:nada([[523,0,.3],[659,.1,.3],[880,.2,.6]],()=>{ daun(0,.06); tetes(520,.2); }),
  hitung:nada([[440,0,.2]],()=>ketuk(520)), mulai:nada([[880,0,.4]],()=>{ ketuk(760); ketuk(980,.08); }),
  boost:nada([[440,0,.2],[660,.06,.2],[990,.12,.35]],()=>splash(.35,1500,.09,0,.5)),
  chest:nada([[392,0,.4],[523,.12,.4],[659,.24,.5],[1047,.36,1],[1319,.52,1,'sine',.04]],()=>{ ketuk(230,0,.17,.12); splash(.35,700,.05,.08,2); ketuk(2400,.4,.05,.05); ketuk(2900,.48,.05,.05); })
};

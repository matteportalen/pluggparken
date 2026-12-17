(function(){
'use strict';
const L=window.PPSyntLjud, R=window.PPRostloop, colors=['#4cc3ff','#2fd6a4','#ffb84d','#a7e055'];
const fresh0=()=>({v:1,vol:80,mute:false,tracks:Array.from({length:8},()=>({module:'glod',preset:0,soundId:'',clipId:'',klfx:R.fresh(),bank:'ord',gates:Array.from({length:8},()=>Array(16).fill(0)),plain:Array(8).fill('.'.repeat(16)),params:{...L.defaults},vol:85,mute:false,arp:0,oct:0,len:1,notes:Array.from({length:8},()=>[]),patterns:Array.from({length:8},()=>Array(16).fill(null))}))});
/* instrumentljud skrivs i pianorullen (notes: [start, längd, ton, utan arpeggio]), samplepaket och röstklipp i stegraden (patterns) */
const PADLAGE=['rostklipp','samplepaket'],tonal=t=>!PADLAGE.includes(t.module);
/* spår 0–3 (A–D) visas i SYNT och har instrumentljud, spår 4–7 (1–4) visas i PADS och har röstloop eller samplepaket (nov 2026) */
const PADSTART=4,ANTAL=8,TONNAMN=['BAS','LEAD','SPÅR 3','SPÅR 4'],spNamn=i=>i<PADSTART?TONNAMN[i]:String(i-PADSTART+1);
const TONSTD=['djupbas','elpiano','varm-puls','varm-puls'];
function tonStd(o,i){const snd=L.sounds.find(x=>x.id===TONSTD[i]);Object.assign(o,{module:snd.module,preset:snd.preset||0,soundId:snd.id,params:{...snd.params},oct:i===0?-1:0})}
const padStd=i=>i===PADSTART?{module:'rostklipp',soundId:'rostklipp',bank:'soul'}:{module:'samplepaket',soundId:'samplepaket',bank:['soul','roots','vinyl'][i-PADSTART-1]};
function tillPad(o,i){const d=padStd(i),snd=L.sounds.find(x=>x.id===d.soundId);Object.assign(o,d,{preset:0,arp:0,oct:0,params:{...snd.params}})}
function tillTon(o,i){tonStd(o,i||0);o.clipId=''}
const fresh=()=>{const o=fresh0();o.antal=2;o.padMute=false;for(let i=0;i<PADSTART;i++)tonStd(o.tracks[i],i);for(let i=PADSTART;i<ANTAL;i++)tillPad(o.tracks[i],i);return o};
let lage='ton',padChoke=true;const valt={ton:1,pad:PADSTART};const iLaget=i=>lage==='pad'?i>=PADSTART:i<PADSTART;
function clean(raw){const out=fresh();if(raw)out.mute=!!raw.mute;if(raw&&Number.isFinite(raw.vol))out.vol=L.clamp(raw.vol,0,100);if(!raw||!Array.isArray(raw.tracks))return out;raw.tracks.slice(0,ANTAL).forEach((t,i)=>{if(!t||typeof t!=='object')return;const o=out.tracks[i];if(['ord','prat','rymd','small','swish','g1','g2','g3','dub','reggae','skrik','soul','roots','vinyl','shaolin','boombap','gospel','jazz','dubfx','funk','koto'].includes(t.bank))o.bank=t.bank;if(L.modules.some(m=>m.id===t.module))o.module=t.module;if(typeof t.clipId==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(t.clipId))o.clipId=t.clipId;o.klfx=R.clean(t.klfx);o.len=window.PPRulle.LENS.includes(+t.len)?+t.len:1;const slen=o.len*16;if(Array.isArray(t.gates))t.gates.slice(0,8).forEach((a,p)=>{if(Array.isArray(a))o.gates[p]=Array.from({length:slen},(_,k)=>Number.isFinite(a[k])?L.clamp(a[k],0,130):0)});o.preset=Math.round(L.clamp(t.preset,0,2));if(L.sounds.some(s=>s.id===t.soundId&&s.module===o.module))o.soundId=t.soundId;o.vol=Number.isFinite(t.vol)?L.clamp(t.vol,0,100):85;o.mute=!!t.mute;o.arp=Math.round(L.clamp(t.arp,0,5));if(Array.isArray(t.plain))t.plain.slice(0,8).forEach((v,i)=>{if(typeof v==='string'&&/^[.x]{16}$/.test(v))o.plain[i]=v});o.oct=Number.isFinite(t.oct)?Math.round(L.clamp(t.oct,-2,2)):0;for(const k of Object.keys(L.defaults))if(t.params&&Number.isFinite(t.params[k]))o.params[k]=['flavor','kit','ping'].includes(k)?Math.round(L.clamp(t.params[k],0,k==='flavor'?4:k==='kit'?2:1)):L.clamp(t.params[k],0,k==='trim'?200:100);if(Array.isArray(t.patterns))t.patterns.slice(0,8).forEach((pat,j)=>{if(Array.isArray(pat))o.patterns[j]=Array.from({length:slen},(_,k)=>{const n=pat[k];return Number.isInteger(n)&&n>=36&&n<=84?n:null})});
  if(Array.isArray(t.notes))t.notes.slice(0,8).forEach((a,j)=>{o.notes[j]=window.PPRulle.rensaNoter(a,o.len,36,84)});
  if(tonal(o)&&!o.notes.some(a=>a.length))o.patterns.forEach((pat,j)=>pat.forEach((n,k)=>{if(n!==null)o.notes[j].push(o.plain[j][k]==='x'?[k,1,n,1]:[k,1,n])}))});
  out.tracks.forEach((o,i)=>{if(i<PADSTART&&!tonal(o))tillTon(o,i);else if(i>=PADSTART&&tonal(o))tillPad(o,i)});
  out.padMute=!!raw.padMute;let an=[2,3,4].includes(+raw.antal)?+raw.antal:2;out.tracks.forEach((o,i)=>{if(i<PADSTART&&o.notes.some(a=>a.length))an=Math.max(an,i+1)});out.antal=an;return out}
const has=s=>!!s&&s.tracks.some(t=>tonal(t)?t.notes?.some(a=>a.length):t.patterns.some(p=>p.some(n=>n!==null)));
let rulle=null,ackBarRita=null,host,root,selected=1,note=60,view=false,engines=new WeakMap(),live=new Map(),frame=0,analyser=null,anCtx=null;
const padKeys=['1','2','3','4','q','w','e','r','a','s','d','f','z','x','c','v'];let keyboardMode='piano';const keyboardNotes=new Map();
const keyPointers=new Map(),arps=new Map();let arpTimer=0;
function state(){const s=host.state();if(!s.synth)s.synth=fresh();return s.synth}
const env=()=>{const s=host.state();return{bpm:s.bpm,key:s.key|0,scale:s.scale|0,autoTune:host.dsp?.autoTune,rost:host.dsp?.rost}};
const sigOf=t=>t.module+':'+(t.clipId||'')+':'+(t.bank||'ord')+':'+JSON.stringify(t.params)+':'+host.state().bpm+(t.module==='rostklipp'?':'+R.sig(R.clean(t.klfx),env()):'');
function engine(c,out,i){let map=engines.get(c);if(!map){map=new Map();engines.set(c,map)}const t=state().tracks[i],sig=sigOf(t);let e=map.get(i);if(!e||e.sig!==sig||e.out!==out){if(e){e.audio.allOff();e.audio.stang()}e={sig,out,audio:L.create(c,{ut:out,module:t.module,params:t.params,bpm:host.state().bpm,asset:t.module==='rostklipp'?R.view(PPSyntKlipp.get(t.clipId),t.klfx,env()):null,sample:n=>effektKlipp(i,host.sample(t.bank||'ord',n)),limit:['rostklipp','samplepaket'].includes(t.module)?16:2})};map.set(i,e)}return e.audio}
/* samplepaketens ljud får röstloopens effekter (ton, röst, autotune, baklänges, hack, frys, grind): varje klipp räknas om en gång per inställning */
const paketKlipp=new WeakMap();
function effektKlipp(i,clip){const t=state().tracks[i];if(!clip?.buf||t?.module!=='samplepaket')return clip;const f={...R.clean(t.klfx),flytt:0};if(R.neutral(f))return clip;
  let a=paketKlipp.get(clip.buf);if(!a){a={id:'paket'+Math.random().toString(36).slice(2),buffer:clip.buf,cuts:[0,1],fx:new Map()};paketKlipp.set(clip.buf,a)}
  const e=env(),key=R.sig(f,e);let b=a.fx.get(key);
  if(!b){const v=R.view(a,f,e),sr=clip.buf.sampleRate,ch=[];for(let c=0;c<v.buffer.numberOfChannels;c++)ch.push(v.buffer.getChannelData(c));const p=R.post(ch,sr,f,e.bpm).ch,len=Math.max(1,p[0].length);
    b=new AudioBuffer({length:len,numberOfChannels:p.length,sampleRate:sr});p.forEach((x,c)=>b.copyToChannel(x instanceof Float32Array?x:Float32Array.from(x),c));a.fx.set(key,b);while(a.fx.size>3)a.fx.delete(a.fx.keys().next().value)}
  return{...clip,buf:b}}
/* räkna om paketets 16 ljud i förväg, ett i taget, så att första trycket inte hackar */
let forvarmT=0;
function forvarm(){clearTimeout(forvarmT);const i=selected,t=state().tracks[i];if(t.module!=='samplepaket')return;let n=48;const steg=()=>{if(n>63||state().tracks[i]!==t)return;try{effektKlipp(i,host.sample(t.bank||'ord',n))}catch{}n++;forvarmT=setTimeout(steg,0)};forvarmT=setTimeout(steg,30)}
const utFor=(i,out)=>i>=PADSTART&&host.padOutput?host.padOutput():(out||host.output());
function tick(c,out,k,time,pat,step,bar){if(!host||!has(state()))return;const isFn=typeof pat==='function';if(!isFn&&pat<0)return;const S=host.state(),sek=60/S.bpm/4,ton0=host.tonart?.()||0,solo=S.solo||null;state().tracks.forEach((t,i)=>{if(t.mute)return;if(solo){if(i<PADSTART&&solo!=='s'+i)return;if(i>=PADSTART&&solo!=='pa')return}const tp=isFn?pat(i):pat;if(tp<0)return;const ut=utFor(i,out),vf=Math.pow((t.vol??85)/85,1.2);
  if(tonal(t)){const a=t.notes?.[tp];if(!a||!a.length)return;const len=t.len||1,ls=(((bar|0)%len)+len)%len*16+k;for(const q of a){if(q[0]!==ls)continue;const e=engine(c,ut,i),b0=q[2]+t.oct*12,base=b0+(host.snapAdj?host.snapAdj(b0-ton0,k%16,bar):0),nv=(q.length>=5&&Number.isFinite(+q[4])?+q[4]:.85)*vf;
    if(t.arp&&!q[3]){const ints=L.arpNotes(t.arp),n=q[1]*ints.length;for(let j=0;j<n;j++)e.noteOn(base+ints[j%ints.length],nv*.88,time+j*sek/ints.length,sek*.8/ints.length)}else e.noteOn(base,nv,time,q[1]*sek*.94)}return}
  const plen=t.len||1,pls=(((bar|0)%plen)+plen)%plen*16+k;
  const n=t.patterns[tp]?.[pls];if(n===null||n===undefined)return;const e=engine(c,ut,i),drums=['rostklipp','samplepaket'].includes(t.module),base=n+(drums?0:t.oct*12),gate=t.module==='rostklipp'?(t.gates?.[tp]?.[pls]||step*.82):step*.82;if(drums&&padChoke)e.allOff(time);if(t.arp&&!drums&&t.plain?.[tp]?.[k]!=='x'){const ints=L.arpNotes(t.arp);for(let q=0;q<ints.length;q++)e.noteOn(base+ints[q],.75*vf,time+q*step/ints.length,step*.8/ints.length)}else e.noteOn(base,.85*vf,time,gate)})}
function pumpArps(){const c=host.context();if(!c||c.state!=='running'||host.busy())return;for(const job of arps.values()){const track=state().tracks[job.track];if(track.mute||!track.arp){job.release(c.currentTime);continue}if(job.next<c.currentTime-.1)job.next=c.currentTime+.005;while(job.next<c.currentTime+.035){const intervals=L.arpNotes(track.arp),n=Math.min(84,job.root+intervals[job.cursor%intervals.length]),step=host.stepDuration(job.cursor%16);job.voice=engine(c,utFor(job.track),job.track).noteOn(n+track.oct*12,.85,job.next,step*.65);host.capture?.(job.track,n,true,job.next);job.cursor++;job.next+=step}}}
function startArp(n,id){const c=host.context(),job={track:selected,root:n,cursor:0,next:c.currentTime+.005,voice:null,release(at){arps.delete(id);this.voice?.release(at);if(!arps.size){clearInterval(arpTimer);arpTimer=0}}};arps.set(id,job);live.set(id,job);pumpArps();if(!arpTimer)arpTimer=setInterval(pumpArps,20)}
function releaseKeys(){keyboardNotes.clear();keyPointers.clear();live.forEach(v=>v.release(host.context()?.currentTime||0));live.clear();root?.querySelectorAll('.sy-key,.sy-tonepad').forEach(b=>b.classList.remove('pressed'))}
function allOff(){releaseKeys();const c=host?.context(),map=c&&engines.get(c);map?.forEach(e=>e.audio.allOff());root?.querySelectorAll('.sy-key,.sy-tonepad').forEach(b=>b.classList.remove('pressed'))}
function preview(n,id){if(host.busy())return;host.startAudio();const c=host.context();if(!c)return;const t=state().tracks[selected];if(t.mute)return;release(id);if(t.module==='samplepaket'&&!host.sample(t.bank||'ord',n)){loadSelectedBank();host.toast('Laddar samplepaketet. Prova igen om en stund.');return}if(t.module==='rostklipp'&&!PPSyntKlipp.get(t.clipId)){host.toast('Tryck 🎤 SPELA IN i Röstloop, eller hämta en loop från loopstationen.');return}if(t.arp&&!['rostklipp','samplepaket'].includes(t.module))startArp(n,id);else{const e=engine(c,utFor(selected),selected);const at=c.currentTime+.005,sampler=t.module==='rostklipp',isPad=['rostklipp','samplepaket'].includes(t.module);if(isPad&&padChoke)e.allOff(at);const voice=e.noteOn(n+(isPad?0:t.oct*12),.9,at,sampler?Infinity:15),ticket=host.capture?.(selected,n,false,at);if(ticket&&(sampler||tonal(t))){const off=voice.release;let done=false;voice.finishCapture=()=>{if(!done){done=true;host.finishCapture?.(ticket,Math.max(.02,c.currentTime-at))}};voice.release=when=>{voice.finishCapture();off(when)}}live.set(id,voice)}note=n;root.querySelectorAll('[data-note],[data-pad-note]').forEach(b=>b.classList.toggle('chosen',!b.disabled&&uiNote(+(b.dataset.note??b.dataset.padNote))===uiNote(n)));drawScope()}
function finishRecord(){live.forEach(v=>v.finishCapture?.())}
function loadSelectedBank(){const t=state().tracks[selected];if(t.module!=='samplepaket')return;host.loadBank(t.bank||'ord').then(ok=>{render();window.PPMobil?.sync();if(!ok)host.toast('Samplepaketet kunde inte laddas. Försök igen.')});}
function uiNote(n){if(state().tracks[selected].module==='samplepaket')return 48+L.drumIndex(n);const t=state().tracks[selected],a=t.module==='rostklipp'&&PPSyntKlipp.get(t.clipId);return a?48+PPSyntKlipp.padIndex(n,a.cuts.length-1):n}
function noteLabel(t,n,short=false){if(t.module==='samplepaket')return host.sample(t.bank||'ord',n)?.n||'Tom';const a=t.module==='rostklipp'&&PPSyntKlipp.get(t.clipId);return a?'Klipp '+(PPSyntKlipp.padIndex(n,a.cuts.length-1)+1):name(n)}
/* ---------- Röstloop: syntens egen loopstation ---------- */
let recBars=1,recBusy=false,recRaf=0,prepTimer=0,recTrig=true;
const equalCuts=n=>Array.from({length:n+1},(_,i)=>i/n);
const curAsset=()=>{const t=state().tracks[selected];return t.module==='rostklipp'?PPSyntKlipp.get(t.clipId):null};
function loopUI(t,asset){const f=R.clean(t.klfx),q=s=>root.querySelector(s),pk=t.module==='samplepaket',flik=pk&&rlFlik==='red'?'ljud':rlFlik;q('#sy-clip-bar').dataset.visa=flik;q('.sy-rl-name strong').textContent=pk?'EFFEKTER':'RÖSTLOOP';root.querySelectorAll('[data-rlflik]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.rlflik===flik)));root.querySelectorAll('[data-rlverk]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rlverk===rlVerk)));q('#sy-rl-canvas').classList.toggle('flytt',rlVerk==='flytta');const sl=selNow();root.querySelectorAll('[data-rled]').forEach(b=>{const k=b.dataset.rled;b.disabled=k==='undo'?false:!asset||((k==='del'||k==='crop')&&!sl)});q('#sy-rl-hint').textContent=selText(asset,f);
  q('#sy-clip-info').textContent=pk?'Förvräng alla 16 ljud i paketet. Det du ändrar hörs också i inspelningen och i mp3:n.':asset?asset.buffer.duration.toFixed(1).replace('.',',')+' s · '+(asset.cuts.length-1)+' delar på spår '+spNamn(selected):'Sjung, prata eller beatboxa. Delarna hamnar direkt på padsen.';
  root.querySelectorAll('[data-rlbars]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.rlbars===recBars)));root.querySelectorAll('[data-rlstart]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.rlstart==='1')===recTrig)));
  root.querySelectorAll('[data-rlparts]').forEach(b=>{b.setAttribute('aria-pressed',String(!!asset&&+b.dataset.rlparts===asset.cuts.length-1));b.disabled=!asset});
  root.querySelectorAll('[data-rlk]').forEach(g=>g.querySelectorAll('[data-rlv]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.rlv===f[g.dataset.rlk]))));
  const ton=q('#sy-rl-ton');if(document.activeElement!==ton||!ton.matches(':active'))ton.value=f.ton;tonText(f.ton);q('#sy-rl-rost').value=f.rost;
  for(const id of ['#sy-rl-lay','#sy-edit-clips'])q(id).disabled=!asset;q('#sy-rl-reset').disabled=R.neutral(f);
  recButton();drawLoop()}
function tonText(v){root.querySelector('#sy-rl-tonv').textContent=v?(v>0?'+':'−')+Math.abs(v):'0'}
function recButton(){const b=root.querySelector('#sy-rl-rec'),on=recBusy;b.classList.toggle('on',on);b.textContent=on?'■ AVBRYT':curAsset()?'🎤 SPELA IN NY':'🎤 SPELA IN';b.setAttribute('aria-pressed',String(on))}
function heldSlices(asset){const set=new Set();if(!asset)return set;const n=asset.cuts.length-1;keyPointers.forEach(b=>{if(b)set.add(PPSyntKlipp.padIndex(+(b.dataset.note??b.dataset.padNote),n))});keyboardNotes.forEach(v=>set.add(PPSyntKlipp.padIndex(v,n)));return set}
const fitCanvas=c=>{const d=Math.min(2,window.devicePixelRatio||1),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(w>0&&h>0&&(c.width!==w||c.height!==h)){c.width=w;c.height=h}return d};
function drawLoop(){if(!root||!view)return;const ak=(getComputedStyle(root).getPropertyValue('--sy')||'#86dce0').trim()||'#86dce0';const canvas=root.querySelector('#sy-rl-canvas'),msg=root.querySelector('#sy-rl-msg');if(!canvas||recBusy)return;const dpr=fitCanvas(canvas),g=canvas.getContext('2d'),W=canvas.width,H=canvas.height,t=state().tracks[selected],asset=curAsset();
  g.fillStyle='#141518';g.fillRect(0,0,W,H);
  if(!asset){msg.textContent='Ingen inspelning än';msg.className='sy-rl-msg';return}
  const f=R.clean(t.klfx),wait=!R.ready(asset,f,env());if(wait&&!prepTimer)prepare();msg.textContent=wait?'RÄKNAR OM RÖSTEN …':'';msg.className='sy-rl-msg'+(wait?' work':'');
  const v=wait?asset:R.view(asset,f,env()),x=v.buffer.getChannelData(0),c=asset.cuts,held=heldSlices(asset);
  for(let i=0;i<c.length-1;i++){const a=Math.round(c[i]*W),b=Math.round(c[i+1]*W);g.fillStyle=held.has(i)?ak+'55':i%2?ak+'14':ak+'07';g.fillRect(a,0,b-a,H)}
  g.strokeStyle=wait?'#5a5d64':ak;g.lineWidth=1;g.beginPath();for(let px=0;px<W;px++){const a=Math.floor(px*x.length/W),b=Math.max(a+1,Math.floor((px+1)*x.length/W)),step=Math.max(1,Math.floor((b-a)/60));let pk=0;for(let j=a;j<b;j+=step){const s=Math.abs(x[j]);if(s>pk)pk=s}const h=Math.max(1,pk*H*.46);g.moveTo(px+.5,H/2-h);g.lineTo(px+.5,H/2+h)}g.stroke();
  const lw=Math.max(1,Math.round(1.5*dpr)),small=c.length>9&&W/dpr<500;g.font='700 '+Math.round((small?9:12)*dpr)+'px ui-monospace,monospace';for(let i=0;i<c.length-1;i++){const a=Math.round(c[i]*W);if(i){g.fillStyle='#ffab32';g.fillRect(a-(lw>>1),0,lw,H)}g.fillStyle=held.has(i)?'#fff':'#b8bcc4';g.fillText(String(i+1),a+5*dpr,15*dpr)}
  g.fillStyle='#ffffff30';for(let i=1;i<16;i++)g.fillRect(Math.round(i*W/16),H-6*dpr,1,6*dpr);const sl=selNow();if(sl){g.fillStyle='#ffffff26';g.fillRect(Math.round(sl.a*W),0,Math.round((sl.b-sl.a)*W),H);g.fillStyle='#fff';g.fillRect(Math.round(sl.a*W),0,lw+1,H);g.fillRect(Math.round(sl.b*W)-lw-1,0,lw+1,H);for(const x of [sl.a*W,sl.b*W]){g.fillRect(Math.round(x)-5*dpr,0,10*dpr,9*dpr);g.fillRect(Math.round(x)-5*dpr,H-9*dpr,10*dpr,9*dpr)}}}
/* räkna om rösten strax efter en ändring, så att första padtrycket inte hackar */
function prepare(){clearTimeout(prepTimer);prepTimer=0;const asset=curAsset(),t=state().tracks[selected];if(!asset||R.ready(asset,t.klfx,env()))return;prepTimer=setTimeout(()=>{prepTimer=0;const a=curAsset();if(a)try{R.view(a,state().tracks[selected].klfx,env())}catch{host.toast('Effekten kunde inte räknas ut.');return}drawLoop()},40);drawLoop()}
function setFx(k,v){change(()=>{const t=state().tracks[selected];t.klfx={...R.clean(t.klfx),[k]:v}});prepare();forvarm()}
function setParts(n){const a=curAsset();if(!a||a.cuts.length-1===n)return;const b=PPSyntKlipp.recut(a,equalCuts(n));if(!b)return;change(()=>{state().tracks[selected].clipId=b.id});prepare();host.toast(n+' delar på padsen. Ångra med ↶.')}
function recFrame(){recRaf=0;if(!recBusy||!root)return;const info=host.micInfo(),c=host.context(),canvas=root.querySelector('#sy-rl-canvas'),msg=root.querySelector('#sy-rl-msg'),g=(fitCanvas(canvas),canvas.getContext('2d')),W=canvas.width,H=canvas.height;
  g.fillStyle='#160d0d';g.fillRect(0,0,W,H);
  if(!info||!c){msg.textContent='VÄNTAR PÅ MIKROFONEN …';msg.className='sy-rl-msg work'}
  else if(info.on<0){msg.textContent='LYSSNAR … BÖRJA PRATA ELLER SJUNGA';msg.className='sy-rl-msg work'}
  else{msg.textContent='SPELAR IN';msg.className='sy-rl-msg rec';const x=info.buf,n=info.len,end=Math.min(W,Math.round((info.w-info.on)/n*W));g.strokeStyle='#ff8d7b';g.beginPath();for(let px=0;px<end;px++){const a=Math.floor(px*n/W),b=Math.floor((px+1)*n/W);let pk=0;for(let j=a;j<b;j+=24){const s=Math.abs(x[info.on+j]);if(s>pk)pk=s}const h=Math.max(1,Math.min(1,pk*2.2)*H*.46);g.moveTo(px+.5,H/2-h);g.lineTo(px+.5,H/2+h)}g.stroke();g.fillStyle='#ff5a45';g.fillRect(end,0,3,H)}
  recRaf=requestAnimationFrame(recFrame)}
async function recLoop(){if(recBusy){host.micRecord();return}if(host.busy())return;allOff();const track=selected,bars=recBars;recBusy=true;recButton();window.PPMobil?.sync();recFrame();let data=null;try{data=await host.micRecord(bars,recTrig)}catch{}recBusy=false;cancelAnimationFrame(recRaf);recRaf=0;
  if(!data){render();window.PPMobil?.sync();return}let pk=0;for(let i=0;i<data.length;i++){const a=Math.abs(data[i]);if(a>pk)pk=a}
  if(pk<.01){render();window.PPMobil?.sync();host.toast('Jag hörde inget. Prova igen närmare mikrofonen.');return}
  const c=host.context(),b=c.createBuffer(1,data.length,c.sampleRate),x=b.getChannelData(0),gain=Math.min(4,.9/pk),fd=Math.min(Math.round(c.sampleRate*.004),data.length>>2);for(let i=0;i<x.length;i++)x[i]=data[i]*gain;for(let i=0;i<fd;i++){x[i]*=i/fd;x[x.length-1-i]*=i/fd}
  const old=PPSyntKlipp.get(state().tracks[track].clipId),asset=PPSyntKlipp.add(b,equalCuts(old?old.cuts.length-1:8),'Röstloop',bars);
  change(()=>{const t=state().tracks[track];if(t.module!=='rostklipp'){const s=L.sounds.find(s=>s.id==='rostklipp');t.module='rostklipp';t.preset=0;t.soundId=s.id;t.params={...s.params};t.arp=0;t.oct=0}t.clipId=asset.id});
  prepare();window.PPMobil?.sync();host.toast((asset.cuts.length-1)+' delar ligger på padsen. Håll en pad för att loopa.')}
/* delarna i ordning på stegraden: loopen spelas i takt och går att bygga om steg för steg */
function layInBar(){const a=curAsset();if(!a)return;const s=host.state(),step=60/s.bpm/4,dur=a.buffer.duration,n=a.cuts.length-1;let laid=0;
  change(()=>{const t=state().tracks[selected],p=s.cur;t.patterns[p].fill(null);t.gates[p].fill(0);if(t.plain)t.plain[p]='.'.repeat(16);for(let k=0;k<n;k++){const at=Math.round(a.cuts[k]*dur/step);if(at>15||t.patterns[p][at]!==null)continue;t.patterns[p][at]=48+k;t.gates[p][at]=Math.max(.03,Math.min((a.cuts[k+1]-a.cuts[k])*dur,(16-at)*step)-.004);laid++}});
  host.toast(laid<n?'Första takten ('+laid+' delar) ligger i mönster '+String.fromCharCode(65+s.cur)+'. Tryck START.':'Alla '+n+' delar ligger i mönster '+String.fromCharCode(65+s.cur)+'. Tryck START.')}
/* ---------- Redigera: markera, radera, beskär, flytta ----------
   Allt görs på kopior med nytt id, så ↶ ångrar och originalet i minnet är orört. Flytta ligger i effekterna (klfx.flytt) och kostar inget minne. */
let sel=null,selDrag=null;
const selNow=()=>{const t=state().tracks[selected];return sel&&sel.id===t.clipId?sel:null};
const sek=v=>v.toFixed(2).replace('.',',');
let rlFlik='red',rlVerk='flytta',flyttDrag=null;
function selText(asset,f){if(!asset)return'';if(rlVerk==='flytta'&&!selNow())return'Dra i vågen åt sidan för att flytta loopen, en sextondel i taget.'+(f.flytt?' Nu flyttad '+f.flytt+'/16.':'');const s=selNow(),d=asset.buffer.duration;let txt=s?'Markerat '+sek(s.a*d)+'–'+sek(s.b*d)+' s ('+sek((s.b-s.a)*d)+' s lång). RADERA tystar biten, BESKÄR behåller bara den.':'Dra över vågen för att markera en bit. Tryck utan att dra för att ta bort markeringen.';if(f.flytt)txt+=' Flyttad '+f.flytt+'/16 av loopen.';return txt}
function refreshEd(){const t=state().tracks[selected];loopUI(t,curAsset())}
function setSel(a,b){const t=state().tracks[selected];sel=a===null?null:{id:t.clipId,a,b};refreshEd()}
function shiftBy(dir){const t=state().tracks[selected];if(!curAsset())return;change(()=>{const f=R.clean(t.klfx);t.klfx={...f,flytt:(f.flytt+dir+16)%16}});prepare()}
function editClip(kind){const t=state().tracks[selected],a=curAsset(),s=selNow();if(!a||!s)return;
  const c=host.context(),b=a.buffer,n=b.length,sr=b.sampleRate,f=R.clean(t.klfx),k=Math.round(n*f.flytt/16),i0=Math.round(s.a*n),i1=Math.round(s.b*n),fade=Math.round(sr*.004);
  let out=[];for(let ch=0;ch<b.numberOfChannels;ch++){const x=b.getChannelData(ch),y=new Float32Array(n);if(k){y.set(x.subarray(n-k),0);y.set(x.subarray(0,n-k),k)}else y.set(x);out.push(y)}
  let cuts=a.cuts.slice(),bars=a.bars,msg;
  if(kind==='del'){const r=Math.min(fade,(i1-i0)>>1);out.forEach(x=>{for(let j=0;j<r;j++){const g=1-(j+1)/(r+1);x[i0+j]*=g;x[i1-1-j]*=g}for(let i=i0+r;i<i1-r;i++)x[i]=0});msg='Biten är raderad. Ångra med ↶.'}
  else{const m=i1-i0;if(m/sr<.2){host.toast('Markera en längre bit, minst 0,2 sekunder.');return}
    out=out.map(x=>{const y=x.slice(i0,i1),r=Math.min(fade,y.length>>2);for(let j=0;j<r;j++){y[j]*=j/r;y[y.length-1-j]*=j/r}return y});
    const parts=a.cuts.length-1;cuts=equalCuts(parts);const nb=m/sr/(240/host.state().bpm);bars=[.25,.5,1,2,4,8].find(v=>Math.abs(nb/v-1)<.03)||0;
    msg=bars?'Loopen är beskuren till '+sek(m/sr)+' s och delas om i '+parts+' delar. Ångra med ↶.':'Loopen är beskuren till '+sek(m/sr)+' s. Den går inte jämnt upp i takter, så den kan hamna i otakt mot trummorna.'}
  let asset;try{const buf=c.createBuffer(out.length,out[0].length,sr);out.forEach((x,i)=>buf.getChannelData(i).set(x));asset=PPSyntKlipp.add(buf,cuts,a.name,bars)}catch(e){host.toast(e.message||'Ändringen gick inte att göra.');return}
  change(()=>{const tt=state().tracks[selected];tt.clipId=asset.id;tt.klfx={...R.clean(tt.klfx),flytt:0}});prepare();host.toast(msg)}
function edAct(k){if(k==='all')setSel(0,1);else if(k==='h1')setSel(0,.5);else if(k==='h2')setSel(.5,1);else if(k==='none')setSel(null);else if(k==='del'||k==='crop')editClip(k);else if(k==='left')shiftBy(-1);else if(k==='right')shiftBy(1);else if(k==='undo')document.getElementById('bUndo')?.click()}
function importClips(asset,track){if(!(track>=PADSTART))track=lage==='pad'&&selected>=PADSTART?selected:valt.pad;valt.pad=track;change(()=>{selected=track;const t=state().tracks[track],s=L.sounds.find(s=>s.id==='rostklipp');t.module='rostklipp';t.preset=0;t.soundId=s.id;t.clipId=asset.id;t.params={...s.params};t.klfx=R.fresh();t.arp=0;t.oct=0});if(host.padsView)host.padsView();else show(true);root.querySelector('[data-track="'+(track-PADSTART)+'"]').focus({preventScroll:true});root.scrollIntoView({block:'start'});host.toast((asset.cuts.length-1)+' klipp ligger på pad-spår '+spNamn(track)+'. Håll en pad för att loopa.')}
function release(id){const v=live.get(id);if(v){v.release(host.context()?.currentTime||0);live.delete(id)}}
const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];const name=n=>names[n%12]+(Math.floor(n/12)-1);
function change(fn){allOff();fn();host.commit()}
function clearAll(){if(host.recordState?.().on)host.toggleRecord();allOff();const map=host.context()&&engines.get(host.context());map?.forEach(e=>e.audio.stang());map?.clear();change(()=>state().tracks.forEach((t,ti)=>iLaget(ti)&&t.patterns.forEach((p,i)=>{p.fill(null);if(t.notes)t.notes[i]=[];if(t.plain)t.plain[i]='.'.repeat(16);if(t.gates)t.gates[i].fill(0)})));host.toast('Alla syntspår och mönster är tömda. Ångra med ↶.')}
function ljudval(){if(lage==='pad')return[{id:'rostklipp',name:'Röstloop',cat:'DIN RÖST'}].concat(host.sampleBanks().map(b=>({id:'bank:'+b.id,name:b.name,cat:'SAMPLEPAKET'})));return L.sounds.filter(tonal).map(x=>({id:x.id,name:x.name,cat:x.category}))}
function valIndex(t){const v=ljudval();if(lage==='pad')return t.module==='rostklipp'?0:Math.max(0,v.findIndex(x=>x.id==='bank:'+(t.bank||'ord')));return Math.max(0,v.findIndex(x=>x.id===L.soundFor(t).id))}
let listLage='';
function ljudLista(){if(listLage===lage)return;listLage=lage;const v=ljudval();root.querySelector('#sy-sound-list').innerHTML=v.map((x,i)=>`<option value="${i}">${String(i+1).padStart(2,'0')} · ${x.name} / ${x.cat}</option>`).join('');root.querySelector('[data-sound]').max=v.length-1}
function selectSound(index){const v=ljudval(),val=v[L.clamp(Math.round(index),0,v.length-1)];change(()=>{const t=state().tracks[selected];
  if(lage==='pad'){const id=val.id==='rostklipp'?'rostklipp':'samplepaket',snd=L.sounds.find(x=>x.id===id);t.module=id;t.soundId=id;t.preset=0;t.arp=0;t.oct=0;t.params={...snd.params};if(id==='samplepaket')t.bank=val.id.slice(5);return}
  const snd=L.sounds.find(x=>x.id===val.id);if(snd.arp!==undefined)t.arp=snd.arp;else if(L.soundFor(t).arp===t.arp)t.arp=0;t.soundId=snd.id;t.module=snd.module;t.preset=snd.preset??0;t.params={...snd.params}});loadSelectedBank()}
function soundDial(){ljudLista();const t=state().tracks[selected],v=ljudval(),index=valIndex(t),x=v[index],el=root.querySelector('[data-sound]');el.value=index;el.parentElement.style.setProperty('--turn',(-135+270*index/Math.max(1,v.length-1))+'deg');el.setAttribute('aria-valuetext',`${index+1} av ${v.length}: ${x.name}`);el.parentElement.querySelector('output').textContent=String(index+1).padStart(2,'0')+' / '+v.length;root.querySelector('#sy-sound-list').value=index;root.querySelector('#sy-sound-prev').disabled=index===0;root.querySelector('#sy-sound-next').disabled=index===v.length-1;}
/* padläget har egen layout: samma element flyttas in i #sy-padyta och tillbaka (lyssnarna följer med) */
const flyttade=[];
function padLayout(pa){if(!root)return;{const tr=root.querySelector('.sy-padbay>.sy-tracks');if(tr){const h=root.querySelector('.sy-head');root.querySelector('.sy-wordmark').after(tr);h.appendChild(root.querySelector('#sy-mute'));h.appendChild(root.querySelector('#sy-clear-all'))}}if(!flyttade.length){const q=x=>root.querySelector(x);[[q('#sy-sound-prev'),q('#sy-padval'),null],[q('#sy-sound-list'),q('#sy-padval'),null],[q('#sy-sound-next'),q('#sy-padval'),null],[q('#sy-clip-bar'),q('.sy-padv'),q('#sy-padval')],[q('.sy-padlabel'),q('#sy-padh'),null],[q('.sy-pads'),q('#sy-padh'),null]].forEach(([el,dit,efter])=>{const ph=document.createComment('');el.parentNode.insertBefore(ph,el);flyttade.push({el,ph,dit,efter})})}
  flyttade.forEach(x=>{if(pa){if(x.efter)x.efter.after(x.el);else x.dit.appendChild(x.el)}else x.ph.parentNode.insertBefore(x.el,x.ph)});
  /* padsen i läsordning i padläget (klipp 1 uppe till vänster), som en klaviatur i synten (låga toner nere) */
  root.querySelectorAll('[data-pad-note]').forEach((b,i)=>{b.dataset.padNote=pa?48+i:48+(3-Math.floor(i/4))*4+i%4})}
let padLayoutNu=null;
function setLage(l){if(l===lage||!root)return;allOff();if(iLaget(selected))valt[lage]=selected;lage=l;selected=valt[l];keyboardMode=l==='pad'?'pads':'piano';render();loadSelectedBank()}
function keyboardUI(){root.querySelectorAll('[data-keymode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.keymode===keyboardMode)));root.querySelectorAll('[data-pad-note]').forEach((b,i)=>{b.querySelector('small').textContent=keyboardMode==='pads'?padKeys[i].toUpperCase():String(i+1)});root.querySelector('#sy-keyhint').textContent=keyboardMode==='pads'?'PADS: 1 2 3 4 · Q W E R · A S D F · Z X C V':'PIANO: Z X C V B N M · S D G H J';}
function render(){if(!root)return;const pl=lage==='pad';if(padLayoutNu!==pl){padLayoutNu=pl;padLayout(pl)}root.classList.toggle('sy-padlage',pl);root.setAttribute('aria-label',pl?'Pads':'Syntmaskin');root.querySelector('.sy-wordmark').innerHTML=pl?'PAD<span>MASKIN</span> <b>PM-16</b>':'SYNT<span>MASKIN</span> <b>SM-4</b>';root.querySelector('.sy-head>small').textContent=pl?'PLUGGPARKEN · FYRA SPÅR · RÖSTLOOP OCH SAMPLEPAKET':'PLUGGPARKEN · FYRA SPÅR · '+L.modules.filter(m=>!PADLAGE.includes(m.id)).length+' LJUDMOTORER';root.querySelector('.sy-simple-toolbar>span').textContent=pl?'VÄLJ RÖSTLOOP ELLER ETT SAMPLEPAKET MED DEN STORA RATTEN':'VÄLJ LJUD MED DEN STORA RATTEN · FORMA DET MED FYRA REGLAGE';keyboardMode=pl?'pads':'piano';keyboardUI();{const n=ljudval().length;root.querySelector('#sy-legend').textContent=pl?'SPÅR 1–4 · RÖSTLOOP OCH '+(n-1)+' SAMPLEPAKET':'BAS, LEAD OCH TVÅ SPÅR TILL · '+n+' LJUD';root.querySelector('#sy-antal').textContent=n+(pl?' VAL':' LJUDLÄGEN');root.querySelector('#sy-playtext').innerHTML=pl?'Spela på padsen eller med tangenterna 1–4, Q–R, A–F, Z–V.<br>Lägg klippen på stegraden längst ner.':'Spela på tangenterna eller datorns tangentbord.<br>Tonerna hamnar i pianorullen längst ner.'}const t=state().tracks[selected],m=L.modules.find(m=>m.id===t.module),pat=host.state().cur,sound=L.soundFor(t);
root.style.setProperty('--sy',pl&&selected>=PADSTART?colors[selected-PADSTART]:m.color);recordUI();const masterMute=root.querySelector('#sy-master-mute'),mm=pl?!!state().padMute:!!state().mute;masterMute.classList.toggle('on',mm);masterMute.setAttribute('aria-pressed',mm);masterMute.setAttribute('aria-label',pl?'Tysta alla pads':'Tysta alla instrument');masterMute.title=pl?'Tysta alla fyra pad-spår':'Tysta alla instrumentspår';{const rb=root.querySelector('.sy-head [data-rkopen]');rb.dataset.rkopen=pl?'pa':'sy';rb.setAttribute('aria-label',pl?'Effekter på pads':'Effekter på instrumenten')}root.querySelectorAll('[data-kas]').forEach(b=>b.classList.toggle('on',b.dataset.kas===t.module));
window.PPFicksynt&&PPFicksynt.isActive&&PPFicksynt.isActive()&&PPFicksynt.render();
root.querySelector('#sy-module').value=t.module;root.querySelector('#sy-preset').innerHTML=m.presets.map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('');root.querySelector('#sy-preset').value=t.preset;soundDial();root.querySelector('#sy-title').textContent=t.module==='samplepaket'?(host.sampleBanks().find(b=>b.id===(t.bank||'ord'))?.name||sound.name):sound.name;root.querySelector('#sy-tag').textContent=sound.category+' · '+m.name;root.querySelector('#sy-desc').textContent=sound.desc||m.desc;root.querySelector('#sy-arp').value=t.arp;root.querySelector('#sy-arp').disabled=['rostklipp','samplepaket'].includes(t.module);root.querySelector('#sy-oct').value=t.oct;root.querySelector('#sy-oct').disabled=['rostklipp','samplepaket'].includes(t.module);root.querySelector('#sy-ping').classList.toggle('on',!!t.params.ping);root.querySelector('#sy-ping').setAttribute('aria-pressed',!!t.params.ping);root.querySelector('#sy-bank-bar').hidden=true;root.querySelector('#sy-bank').value=t.bank||'ord';const packageMode=t.module==='samplepaket';const sampler=t.module==='rostklipp',asset=sampler&&PPSyntKlipp.get(t.clipId);root.classList.toggle('sy-drums',sampler||packageMode);root.querySelector('.sy-padlabel span:last-child').textContent=packageMode?'SAMPLEPAKET · 16 KLIPP':sampler?(asset?(asset.cuts.length-1)+' RÖSTKLIPP':'INGEN INSPELNING'):'C3 — D♯4';root.querySelectorAll('[data-note]').forEach(b=>{const n=+b.dataset.note;b.querySelector('span').textContent=noteLabel(t,n,true);b.setAttribute('aria-label','Spela '+noteLabel(t,n));b.disabled=(sampler&&!asset)||(packageMode&&!host.sample(t.bank||'ord',n))});root.querySelectorAll('[data-pad-note]').forEach(b=>{const n=+b.dataset.padNote,empty=(sampler&&(!asset||n-48>=asset.cuts.length-1))||(packageMode&&!host.sample(t.bank||'ord',n)),label=empty?'Tom':noteLabel(t,n);b.querySelector('b').textContent=label;b.setAttribute('aria-label','Spela '+label+' på pad');b.disabled=empty});{const fxp=sampler||packageMode,bar=root.querySelector('#sy-clip-bar');bar.hidden=!fxp;bar.classList.toggle('paket',packageMode);if(fxp)loopUI(t,asset)}
{const pb=root.querySelector('#sy-plus');if(pb)pb.hidden=pl||(state().antal||2)>=PADSTART}root.querySelectorAll('[data-track]').forEach((b,j)=>{const i=(lage==='pad'?PADSTART:0)+j,tr=state().tracks[i];b.hidden=!pl&&j>=(state().antal||2);b.classList.toggle('on',selected===i);b.setAttribute('aria-selected',selected===i);b.textContent=spNamn(i)+' · '+(tr.module==='samplepaket'?(host.sampleBanks().find(b=>b.id===tr.bank)?.name||'Samplepaket'):tr.module==='rostklipp'?'Röstloop':L.soundFor(tr).name)+(tr.mute?' · TYST':'')});const mute=root.querySelector('#sy-mute');mute.classList.toggle('on',t.mute);mute.setAttribute('aria-pressed',t.mute);
root.querySelectorAll('[data-param]').forEach(el=>{const v=t.params[el.dataset.param];el.value=v;el.parentElement.querySelector('output').textContent=Math.round(v);el.parentElement.style.setProperty('--turn',(-135+v*2.7)+'deg')});
root.querySelector('.sy-padlabel span').textContent='SPÅR '+spNamn(selected)+' · SPELA';const ton=tonal(t);root.querySelector('#sy-seqtrack').textContent='SPÅR '+spNamn(selected)+(ton?' · PIANORULLE':' · SEKVENSERARE');root.querySelector('#sy-seqhint').textContent=ton?'RITA TONER ELLER SPELA IN MED REC · HÅLL TANGENTEN FÖR LÅNGA TONER':'16 STEG · VÄLJ EN TON, TRYCK PÅ ETT STEG';root.querySelector('#sy-len').hidden=!ton;root.querySelector('#sy-fors').hidden=!ton||!host.forslag;root.querySelector('#sy-ghost').hidden=!ton;root.querySelector('#sy-vel').hidden=!ton;root.querySelector('#sy-dup').hidden=!ton;root.querySelector('#sy-ack').hidden=!ton;if(!ton)root.querySelector('#sy-ackbar').hidden=true;else ackBarRita&&ackBarRita();root.querySelector('#sy-rulle').hidden=!ton;root.querySelector('.sy-seqscroll').hidden=ton;root.querySelectorAll('[data-sylen]').forEach(b=>b.classList.toggle('on',+b.dataset.sylen===(t.len||1)));if(ton&&rulle)rulle.rita();root.querySelector('#sy-pattern').textContent='MÖNSTER '+String.fromCharCode(65+pat);root.querySelectorAll('[data-step]').forEach((b,k)=>{const n=t.patterns[pat][k],label=n===null?'·':noteLabel(t,n,true);b.classList.toggle('active',n!==null);b.setAttribute('aria-pressed',n!==null);b.setAttribute('aria-label',`Steg ${k+1}: ${n===null?'paus':label}. Tryck för att lägga eller ta bort vald ton.`);b.innerHTML=`<small>${k+1}</small><b>${label}</b>`});
}
function mark(k,bar){recordUI();root?.querySelectorAll('[data-step]').forEach((b,i)=>b.classList.toggle('playing',i===k));if(rulle){const t=state().tracks[selected],len=t.len||1;rulle.markera(k<0||bar==null?-1:(((bar|0)%len)+len)%len*16+k)}if(view)drawScope()}
function recordUI(){if(!root||!host.recordState)return;const r=host.recordState(),b=root.querySelector('#sy-rec');b.classList.toggle('recording',r.on);b.setAttribute('aria-pressed',r.on);root.querySelector('#sy-rec-status').textContent=r.on?(r.waiting?'RÄKNA IN · SNART SPELAR VI IN':'SPELAR IN PÅ SPÅR '+spNamn(selected)):(lage==='pad'?'REC SPELAR IN PADSEN':'REC SPELAR IN TANGENTERNA');}
function drawScope(){if(frame||!view||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=host.context();if(!c)return;const out=host.output();if(anCtx!==c){analyser=c.createAnalyser();analyser.fftSize=512;out.connect(analyser);anCtx=c}const canvas=root.querySelector('.sy-display canvas'),g=canvas.getContext('2d'),data=new Uint8Array(512);let until=performance.now()+1400;function draw(){frame=0;if(!view||performance.now()>until)return;analyser.getByteTimeDomainData(data);g.clearRect(0,0,640,140);g.strokeStyle='#213938';g.lineWidth=1;for(let y=20;y<140;y+=20){g.beginPath();g.moveTo(0,y);g.lineTo(640,y);g.stroke()}g.strokeStyle=L.modules.find(m=>m.id===state().tracks[selected].module).color;g.lineWidth=2;g.beginPath();data.forEach((v,i)=>{const x=i*640/512,y=v/255*140;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();frame=requestAnimationFrame(draw)}frame=requestAnimationFrame(draw)}
function setVisible(on){if(!root)return;root.hidden=!on;if(view===on)return;view=on;if(on){render();drawScope()}else releaseKeys()}
function show(on){if(on)host.synthView();else setVisible(false)}
// Four hand-written parts in each scene, transposed from a common root. Tempo stays shared.
const DEMOS=[
  {name:'Nattresa',root:48,mods:['glod','svav','prisma','strang'],presets:[1,0,0,0],parts:[
    [0,null,null,0,null,null,7,null,0,null,10,null,7,null,null,-2],
    [12,null,null,null,15,null,null,null,19,null,null,null,22,null,null,null],
    [24,null,27,null,31,null,27,null,22,null,26,null,29,null,26,null],
    [null,null,null,12,null,null,19,null,null,null,null,15,null,null,22,null]]},
  {name:'Neonpuls',root:45,mods:['glod','prisma','katedral','korn'],presets:[1,1,1,2],parts:[
    [0,null,0,12,null,0,7,null,0,null,0,12,null,7,10,null],
    [24,null,27,31,null,27,24,null,22,null,26,29,null,26,22,null],
    [12,null,null,null,null,null,15,null,19,null,null,null,null,null,17,null],
    [null,31,null,null,null,34,null,null,null,29,null,null,null,31,null,null]]},
  {name:'Glasregn',root:50,mods:['strang','prisma','svav','katedral'],presets:[0,0,1,2],parts:[
    [0,null,null,null,7,null,null,12,null,null,7,null,3,null,null,null],
    [24,null,null,27,null,null,31,null,26,null,null,29,null,null,33,null],
    [12,null,null,null,null,null,null,null,15,null,null,null,null,null,null,null],
    [null,null,19,null,null,null,22,null,null,null,17,null,null,null,21,null]]},
  {name:'Robotdisco',root:48,mods:['glod','katedral','prisma','strang'],presets:[0,1,1,2],parts:[
    [0,null,12,null,0,null,7,12,0,null,12,null,0,7,null,10],
    [null,null,16,null,null,null,19,null,null,null,17,null,null,null,21,null],
    [24,28,null,31,28,null,24,null,26,29,null,33,29,null,26,null],
    [null,12,null,null,null,19,null,null,null,14,null,null,null,21,null,null]]},
  {name:'Skogsslinga',root:43,mods:['strang','svav','katedral','prisma'],presets:[0,0,2,0],parts:[
    [12,null,19,null,24,null,19,null,15,null,22,null,27,null,22,null],
    [0,null,null,null,null,null,null,null,3,null,null,null,null,null,null,null],
    [null,null,null,null,19,null,null,null,null,null,null,null,22,null,null,null],
    [null,null,31,null,null,null,26,null,null,null,34,null,null,null,29,null]]},
  {name:'Stjärnstoft',root:48,mods:['glod','korn','svav','prisma'],presets:[2,0,2,0],parts:[
    [0,null,null,null,null,null,7,null,3,null,null,null,null,null,10,null],
    [24,null,null,31,null,null,27,null,26,null,null,33,null,null,29,null],
    [12,null,null,null,19,null,null,null,15,null,null,null,22,null,null,null],
    [null,null,36,null,null,null,34,null,null,null,31,null,null,null,29,null]]}
];
let lastDemo=-1;
function demo(){const next=lastDemo<0?Math.floor(Math.random()*DEMOS.length):(lastDemo+1+Math.floor(Math.random()*(DEMOS.length-1)))%DEMOS.length;lastDemo=next;const d=DEMOS[next];change(()=>{const s=state(),p=host.state().cur;s.antal=PADSTART;s.tracks.forEach((t,i)=>{if(i>=PADSTART)return;t.module=d.mods[i];t.preset=d.presets[i];t.soundId=L.sounds.find(s=>s.module===t.module&&s.preset===t.preset).id;t.params={...L.defaults,...L.modules.find(m=>m.id===t.module).presets[t.preset][1],vol:[65,45,42,48][i]};t.mute=false;t.arp=0;t.oct=0;if(t.plain)t.plain[p]='.'.repeat(16);if(t.gates)t.gates[p].fill(0);t.patterns[p]=Array(16).fill(null);t.len=1;t.notes[p]=[];const del=d.parts[i];del.forEach((n,k)=>{if(n===null)return;let l=1;while(k+l<16&&l<4&&del[k+l]===null)l++;t.notes[p].push([k,l,n+d.root])})})});root.querySelector('#sy-demo-name').textContent=d.name;host.toast('Demo: '+d.name+' · fyra spår. Tryck START. Ångra med ↶.')}
function keyboardMarkup(){let white=0;return Array.from({length:25},(_,i)=>{const n=48+i,black=[1,3,6,8,10].includes(n%12),x=black?white:(white++);return `<button type="button" class="sy-key ${black?'black':'white'}" style="--key-x:${x}" data-note="${n}" aria-label="Spela ${name(n)}"><span>${name(n)}</span></button>`}).join('')}
function dialMarkup(params){return Object.entries(params).map(([k,n])=>`<label class="sy-dial"><span class="sy-dial-face" aria-hidden="true"><i></i></span><input type="range" min="0" max="100" step="1" data-param="${k}" aria-label="${n}"><span class="sy-dial-name">${n}</span><output></output></label>`).join('')}
function mount(h){host=h;const b=document.createElement('button');b.type='button';b.id='vyS';b.setAttribute('role','tab');b.setAttribute('aria-selected','false');b.dataset.kort='INSTR';b.innerHTML='<span class="vyi">🎹</span> <span class="vyt">INSTRUMENT</span>';document.getElementById('vyP').before(b);root=document.createElement('section');root.id='syntmaskin';root.className='sy-panel';root.hidden=true;root.setAttribute('aria-label','Syntmaskin');root.innerHTML=`
<header class="sy-head"><div class="sy-wordmark">SYNT<span>MASKIN</span> <b>SM-4</b></div><small>PLUGGPARKEN · FYRA SPÅR · ${L.modules.length} LJUDMOTORER</small><div class="sy-vyswitch" id="sy-vyswitch" role="group" aria-label="Synt-utseende"><button type="button" data-syvy="klassisk" aria-pressed="true">🎹 PIANO</button><button type="button" data-syvy="ficksynt" aria-pressed="false">🎛️ FICKSYNT</button></div><button type="button" class="sy-fickbtn" id="sy-ficksynt" title="Öppna Ficksynt i helskärm">⛶<span> FICKSYNT</span></button><button type="button" class="rkbtn" data-rkopen="sy" aria-label="Effekter på syntmaskin">🎛 EFFEKTER <i></i></button><button type="button" id="sy-master-mute" class="lilla" aria-label="Tysta hela syntmaskinen" title="Tysta hela syntmaskinen (alla fyra spår)" aria-pressed="false">M</button><div class="sy-demo-group"><small id="sy-demo-name"></small><button type="button" class="lilla" id="sy-demo">SLUMPA DEMO</button></div></header>
<div class="sy-toolbar sy-simple-toolbar"><span>VÄLJ LJUD MED DEN STORA RATTEN · FORMA DET MED FYRA REGLAGE</span><button class="lilla" id="sy-mute" type="button" aria-pressed="false">TYSTA SPÅR</button><button class="lilla" id="sy-clear-all" type="button" title="Töm alla toner i A–D och alla åtta mönster">RENSA ALLT</button></div>
<div class="sy-padyta" id="sy-padyta"><div class="sy-padv"><div class="sy-padval" id="sy-padval"><span class="sy-padval-l">LJUD</span></div></div><div class="sy-padh" id="sy-padh"></div><section class="sy-platta" data-vilk="p" aria-label="Effektplatta"><div class="sy-platta-rad"><b>EFFEKTPLATTA</b><small>Dra i rutan medan du spelar. Släpp så går ljudet tillbaka.</small></div><div class="sy-platta-yta" id="sy-platta" role="application" aria-label="Effektplatta: åt sidan mörkare eller ljusare, uppåt mer eko"><i class="sy-platta-prick" hidden></i><span class="sy-platta-x">MÖRK ← → LJUS</span><span class="sy-platta-y">EKO ↑</span></div><div class="sy-platta-knappar"><button type="button" data-stamma="1" title="Håll inne: det som spelas upprepas i åttondelar">STAMMA 1/8</button><button type="button" data-stamma="2" title="Håll inne: det som spelas upprepas i sextondelar">STAMMA 1/16</button></div></section></div><section class="sy-rl" id="sy-clip-bar" hidden aria-label="Röstloop">
<div class="sy-rl-head"><div class="sy-rl-name"><strong>RÖSTLOOP</strong><span id="sy-clip-info"></span></div><div class="sy-rl-cell"><span>TAKTER</span><div class="sy-rl-seg" id="sy-rl-bars" role="group" aria-label="Antal takter att spela in">${[1,2,4].map(n=>`<button type="button" data-rlbars="${n}" aria-pressed="false" aria-label="${n} ${n>1?'takter':'takt'}">${n}</button>`).join('')}</div></div><div class="sy-rl-cell"><span>START</span><div class="sy-rl-seg" role="group" aria-label="När loopen börjar"><button type="button" data-rlstart="1" aria-pressed="true" title="Loopen börjar vid första ljudet, så ingen tystnad hamnar först">VID LJUD</button><button type="button" data-rlstart="0" aria-pressed="false" title="Loopen börjar exakt när du trycker">DIREKT</button></div></div><button type="button" id="sy-rl-rec" class="sy-rl-rec">🎤 SPELA IN</button></div>
<div class="sy-rl-wave"><canvas id="sy-rl-canvas" width="1200" height="150" role="img" aria-label="Inspelningens ljudvåg med delarna"></canvas><div class="sy-rl-msg" id="sy-rl-msg" role="status"></div></div>
<div class="sy-rl-tabs" role="tablist" aria-label="Verktyg för röstloopen"><button type="button" role="tab" data-rlflik="red">REDIGERA</button><button type="button" role="tab" data-rlflik="ljud">LJUD</button><button type="button" role="tab" data-rlflik="spel">SPELSÄTT</button></div>
<div class="sy-rl-edit" data-flik="red" role="group" aria-label="Redigera loopen">
<div class="sy-rl-cell"><span>DRA I VÅGEN FÖR ATT</span><div class="sy-rl-seg" role="group" aria-label="Vad som händer när du drar i vågen"><button type="button" data-rlverk="flytta">✋ FLYTTA</button><button type="button" data-rlverk="markera">▭ MARKERA</button></div></div>
<div class="sy-rl-cell"><span>MED DET MARKERADE</span><div class="sy-rl-seg"><button type="button" data-rled="del">RADERA</button><button type="button" data-rled="crop">BESKÄR</button></div></div>
<div class="sy-rl-cell"><span>&nbsp;</span><button type="button" class="lilla" data-rled="undo">↶ ÅNGRA</button></div>
<div class="sy-rl-cell"><span>DELAR PÅ PADSEN</span><div class="sy-rl-seg" id="sy-rl-parts" role="group" aria-label="Antal delar på padsen">${[4,8,16].map(n=>`<button type="button" data-rlparts="${n}" aria-pressed="false">${n}</button>`).join('')}</div></div>
<div class="sy-rl-cell"><span>&nbsp;</span><button type="button" class="lilla" id="sy-edit-clips" title="Välj antal delar och dra i gränserna för var varje del börjar och slutar">✂ JUSTERA DELAR</button></div>
<small id="sy-rl-hint" role="status"></small>
</div>
<div class="sy-rl-grid" data-flik="ljud">
<label class="sy-rl-cell sy-rl-ton"><span>TON · SAMMA FART <output id="sy-rl-tonv">0</output></span><span class="sy-rl-slide"><i>MÖRK</i><input type="range" min="-12" max="12" step="1" id="sy-rl-ton" aria-label="Röstens tonhöjd, från mörk till ljus, med samma fart"><i>LJUS</i></span></label>
<label class="sy-rl-cell"><span>RÖST</span><select id="sy-rl-rost" aria-label="Rösteffekt">${(host.dsp?.roster||['INGEN']).map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select></label>
<div class="sy-rl-cell"><span>AUTOTUNE</span><div class="sy-rl-seg" data-rlk="tune" role="group" aria-label="Autotune">${(host.dsp?.tune||['AV']).map((n,i)=>`<button type="button" data-rlv="${i}">${n}</button>`).join('')}</div></div>
<div class="sy-rl-cell"><span>RIKTNING</span><div class="sy-rl-seg" data-rlk="rev" role="group" aria-label="Riktning"><button type="button" data-rlv="0">FRAMÅT</button><button type="button" data-rlv="1">BAKLÄNGES</button></div></div>
<div class="sy-rl-cell"><span>&nbsp;</span><button type="button" class="lilla" id="sy-rl-reset">NOLLSTÄLL LJUDET</button></div>
</div>
<div class="sy-rl-grid" data-flik="spel">
<div class="sy-rl-cell sy-rl-wide"><span>NÄR PADEN HÅLLS</span><div class="sy-rl-seg" data-rlk="hall" role="group" aria-label="När paden hålls">${R.HALL.map((n,i)=>`<button type="button" data-rlv="${i}">${n}</button>`).join('')}</div></div>
<div class="sy-rl-cell"><span>GRIND · HACKAR I TAKT</span><div class="sy-rl-seg" data-rlk="grind" role="group" aria-label="Grind som hackar rösten i takt">${R.GRIND.map((n,i)=>`<button type="button" data-rlv="${i}">${n}</button>`).join('')}</div></div>
<div class="sy-rl-cell"><span>&nbsp;</span><div class="sy-rl-knappar"><button type="button" class="lilla" id="sy-rl-lay" title="Lägger delarna i ordning på stegraden, så att loopen spelas i takt och går att bygga om">LÄGG I TAKT</button></div></div>
</div>
<small class="sy-rl-note">Rösten sparas inte i webbläsaren. Spara projektet (⋯ MER → 📁 SPARA) för att behålla den.</small>
</section>
<div class="sy-kassettfack" id="sy-kassetter" role="group" aria-label="Ljudkassetter"><span class="sy-klab">KASSETTER</span>${L.modules.filter(m=>!PADLAGE.includes(m.id)).map(m=>`<button type="button" class="sy-kas" data-kas="${m.id}" style="--kc:${m.color}" title="${m.desc}">${m.ikon||'🎛️'} ${m.name}</button>`).join('')}</div>
<div class="sy-deck">
<div class="sy-screenbay"><div class="sy-display"><div class="sy-screenbar"><span>SM-4 / LJUDMOTOR</span><i>● KLAR</i></div><small id="sy-tag"></small><h3 id="sy-title"></h3><canvas width="640" height="140" aria-label="Vågform för ljudet i Musiklabbet"></canvas><p id="sy-desc"></p><div class="sy-screenfoot"><strong id="sy-pattern"></strong><span>8 MÖNSTER / 16 STEG</span></div></div><div class="sy-screenlegend" id="sy-legend"></div></div>
<div class="sy-parambay"><div class="sy-main-controls"><div class="sy-sound-picker"><label class="sy-dial sy-sound-dial"><span class="sy-dial-face" aria-hidden="true"><i></i></span><input type="range" min="0" max="${L.sounds.length-1}" step="1" data-sound aria-label="Ljud"><span class="sy-dial-name">LJUD</span><output></output></label><div class="sy-sound-arrows"><button type="button" id="sy-sound-prev" aria-label="Föregående ljud">◀</button><button type="button" id="sy-sound-next" aria-label="Nästa ljud">▶</button></div></div><div class="sy-params sy-macros">${dialMarkup({color:'KLANG',cut:'FILTER',motion:'RÖRELSE',space:'RYMD'})}</div></div><div class="sy-mutrad"><select id="sy-sound-list" aria-label="Välj ljud ur biblioteket">${L.sounds.map((s,i)=>`<option value="${i}">${String(i+1).padStart(2,'0')} · ${s.name} / ${s.category}</option>`).join('')}</select><button type="button" class="sy-mutbtn" id="sy-mutera" title="Slumpa fram ett nytt vilt ljud inom vald kassett">🎲 MUTERA</button><button type="button" class="sy-spbtn" id="sy-spara-ljud" title="Spara det här ljudet i din egen lista">💾 SPARA</button></div><div class="sy-egna" id="sy-egna" hidden></div><label id="sy-bank-bar" hidden>SAMPLEPAKET<select id="sy-bank" aria-label="Välj samplepaket">${host.sampleBanks().map(b=>`<option value="${b.id}">${b.name}</option>`).join('')}</select><small>Varje klipp spelas en gång. KLANG ändrar tonhöjd.</small></label><div class="sy-engraving"><b id="sy-antal"></b> <span>VARJE SPÅR HAR SITT LJUD</span></div></div>
<div class="sy-padbay"><div class="sy-tracks" role="tablist" aria-label="Syntspår">${colors.map((c,i)=>`<button type="button" data-track="${i}" role="tab" style="--track:${c}"></button>`).join('')}<button type="button" class="sy-plus" id="sy-plus" title="Lägg till ett instrumentspår">+ SPÅR</button></div><div id="sy-keymode" class="sy-keymode" role="group" aria-label="Tangentbordsläge"><button type="button" data-keymode="pads" aria-pressed="false">PAD-LÄGE</button><button type="button" data-keymode="piano" aria-pressed="true">PIANO-LÄGE</button></div><div class="sy-padlabel"><span>SPELA</span><span>C3 — D♯4</span></div><div class="sy-pads" aria-label="Spelbara tonpads">${Array.from({length:16},(_,i)=>{const n=48+(3-Math.floor(i/4))*4+i%4;return `<button type="button" class="sy-tonepad" data-pad-note="${n}" aria-label="Spela ${name(n)} på pad"><small>${i+1}</small><b>${name(n)}</b></button>`}).join('')}</div></div>
</div>
<div class="sy-lower"><div class="sy-play"><h4>SPELA</h4><div class="sy-play-settings"><label>ARPEGGIATOR · HÅLL EN TANGENT<select id="sy-arp"><option value="0">AV · EN TON</option><option value="1">DUR ↑</option><option value="2">MOLL ↑</option><option value="3">DUR ↓</option><option value="4">DUR ↕ STUDS</option><option value="5">MOLL ↕ STUDS</option></select></label><label>OKTAV<select id="sy-oct">${[-2,-1,0,1,2].map(n=>`<option value="${n}">${n>0?'+':''}${n}</option>`).join('')}</select></label></div><section class="sy-platta sy-miniplatta" data-vilk="i" aria-label="Effektplatta för instrumenten"><div class="sy-platta-yta" role="application" aria-label="Effektplatta: åt sidan mörkare eller ljusare, uppåt mer eko"><i class="sy-platta-prick" hidden></i><span class="sy-platta-y">EKO ↑</span><span class="sy-platta-x">← →</span></div><div class="sy-platta-knappar"><button type="button" data-stamma="1" title="Håll inne: det som spelas upprepas i åttondelar">1/8</button><button type="button" data-stamma="2" title="Håll inne: det som spelas upprepas i sextondelar">1/16</button></div></section><p id="sy-playtext"></p><div class="sy-local-transport"><button type="button" id="sy-rec" aria-label="Spela in synt på valt spår" aria-pressed="false">● REC</button><button type="button" id="sy-stop" aria-label="Stoppa Musiklabbet">■</button><button type="button" id="sy-start" aria-label="Starta Musiklabbet">▶</button></div><span class="sy-transport-label" id="sy-rec-status">REC SPELAR IN TANGENTER OCH PADS</span></div><div class="sy-keywell"><div class="sy-kbpilar"><button type="button" data-kbsk="-1" aria-label="Lägre oktav på klaviaturen">◀ C3</button><button type="button" data-kbsk="1" aria-label="Högre oktav på klaviaturen">C4 ▶</button></div><div class="sy-keyboard" aria-label="Klaviatur">${keyboardMarkup()}</div><span class="sy-keylegend">C3 — C5 <span id="sy-keyhint">PIANO: Z X C V B N M · S D G H J</span></span><p class="sy-shortcuts">MELLANSLAG · START/STOPP &nbsp; SKIFT+R · REC &nbsp; SKIFT+M · TYSTA ALLT</p></div></div>
<details class="sy-advanced" id="sy-advanced"><summary>FLER INSTÄLLNINGAR</summary><div class="sy-toolbar"><button type="button" class="lilla" id="sy-ping" aria-pressed="false">PINGPONG-EKO</button><label>MODUL<select id="sy-module">${L.modules.map(m=>`<option value="${m.id}">${m.name} · ${m.tag}</option>`).join('')}</select></label><label>LJUDPROGRAM<select id="sy-preset"></select></label></div><div class="sy-params sy-extras">${dialMarkup({res:'RESONANS',rate:'LFO-FART',attack:'ATTACK',decay:'DECAY',sustain:'SUSTAIN',release:'RELEASE',echo:'ECHO',vol:'VOLYM'})}</div></details>
<div class="sy-fickslot" id="sy-fickslot" hidden></div>
<section class="sy-sequence" aria-label="Syntens sekvenserare"><div class="sy-seqhead"><strong id="sy-seqtrack"></strong><span id="sy-seqhint">16 STEG · VÄLJ EN TON, TRYCK PÅ ETT STEG</span><div class="kit sy-len" id="sy-len" role="group" aria-label="Antal takter">${window.PPRulle.LENS.map(n=>`<button type="button" data-sylen="${n}">${n} TAKT${n>1?"ER":""}</button>`).join("")}</div><button class="lilla on" type="button" id="sy-ghost" aria-pressed="true" title="Visa andra instrumentspårs toner som spöktoner i bakgrunden">👻</button><button class="lilla" type="button" id="sy-vel" aria-pressed="false" title="Visa anslagsstyrka (volym per ton)">▮ STYRKA</button><button class="lilla" type="button" id="sy-dup" title="Duplicera takt 1 till takt 2 (eller 1–2 till 3–4)">⧉</button><button class="lilla" type="button" id="sy-ack" aria-pressed="false" title="Stämpla in ackord direkt i pianorullen">🎹 ACKORD</button><button class="lilla" type="button" id="sy-fors" title="Låt datorn föreslå toner som passar ackorden (tryck igen för ett nytt förslag)">💡 FÖRESLÅ</button><button class="lilla" type="button" id="sy-clear">TÖM SPÅRETS MÖNSTER</button></div><div class="sy-ackbar" id="sy-ackbar" hidden></div><div class="sy-rulle" id="sy-rulle"></div><div class="sy-seqscroll"><div class="sy-steps">${Array.from({length:16},(_,i)=>`<button type="button" data-step="${i}"></button>`).join('')}</div></div></section>
<details class="sy-help"><summary>SÅ SPELAR DU</summary><p>Välj spår A–D och vrid den stora LJUD-ratten för att välja ett av ${L.sounds.length} ljud. De fyra mindre rattarna formar klang, filter, rörelse och rymd. Fler inställningar öppnar detaljerna. Dra rattarna uppåt eller nedåt, eller använd piltangenterna när en ratt har fokus. Välj DUR/MOLL ↕ STUDS för toner som spelar upp och ner medan du håller en tangent. Slagverk ger olika trummor på padsen; arpeggiator och oktav används inte där. Välj ljudet Röstklipp för RÖSTLOOP: tryck SPELA IN och sjung eller prata direkt. Med START VID LJUD börjar loopen där rösten börjar; DIREKT börjar loopen exakt när du trycker. Loopen delas och läggs direkt på padsen. TON gör rösten mörk eller ljus utan att farten ändras, HACK och FRYS ändrar vad som händer när en pad hålls, GRIND hackar rösten i takt och LÄGG I TAKT lägger delarna på stegraden. Dra över vågen för att markera en bit: RADERA tystar den, BESKÄR behåller bara den, ◀ ▶ flyttar hela loopen ett sextondelssteg. Håll nere musknappen eller fingret och dra över klaviaturen för att glida mellan tonerna. Tryck REC för att spela in tangenterna eller padsen på valt A–D-spår, i takt på närmaste steg. Tryck REC igen för att sluta spela in. Padsen och klaviaturen spelar samma ljud. Instrumentljuden skrivs i pianorullen längst ner: tryck för en ton, dra åt höger för en längre, dra en ton för att flytta den och tryck på den för att ta bort den. Med REC spelas det du spelar in, och tonen blir så lång som du håller tangenten. Samplepaket och röstklipp har en stegrad i stället: välj ett ljud och tryck på ett steg. Byt mönster med A–H ovanför och sätt ihop dem i LÅT. Syntljuden följer med i DELA, SPARA och MP3. Mellanslag startar och stoppar; Z X C V B N M spelar vita tangenter och S D G H J svarta.</p></details>`;
document.getElementById('spar').before(root);root.querySelector('#sy-rec').onclick=()=>host.toggleRecord();root.querySelector('#sy-start').onclick=()=>document.getElementById('bStart').click();root.querySelector('#sy-stop').onclick=()=>document.getElementById('bStopp').click();b.onclick=()=>show(true);
root.querySelectorAll('[data-track]').forEach((b,j)=>b.onclick=()=>{allOff();selected=(lage==='pad'?PADSTART:0)+j;render();loadSelectedBank()});root.querySelector('#sy-plus').onclick=()=>{const s=state();if((s.antal||2)>=PADSTART)return;change(()=>{s.antal=(s.antal||2)+1});selected=s.antal-1;render();host.toast(spNamn(selected)+' är tillagt. Välj ett ljud och spela.')};
root.querySelector('#sy-bank').onchange=e=>{change(()=>{state().tracks[selected].bank=e.target.value});host.startAudio();loadSelectedBank()};
root.querySelector('#sy-module').onchange=e=>{change(()=>{const t=state().tracks[selected],m=L.modules.find(m=>m.id===e.target.value);t.module=m.id;t.preset=0;t.soundId=L.sounds.find(s=>s.module===m.id&&s.preset===0).id;t.params={...L.defaults,...m.presets[0][1]};if(t.module==='samplepaket')t.arp=0});loadSelectedBank()};
root.querySelector('#sy-preset').onchange=e=>change(()=>{const t=state().tracks[selected];t.preset=+e.target.value;t.soundId=L.sounds.find(s=>s.module===t.module&&s.preset===t.preset).id;t.params={...L.defaults,...L.modules.find(m=>m.id===t.module).presets[t.preset][1]}});
root.querySelector('[data-sound]').oninput=e=>selectSound(+e.target.value);root.querySelector('#sy-sound-list').onchange=e=>{selectSound(+e.target.value);e.target.blur()};/* släpp fokus så att tangenterna spelar direkt efter valet */root.addEventListener('change',e=>{if(e.target.matches&&e.target.matches('select'))e.target.blur()});root.querySelector('#sy-sound-prev').onclick=()=>selectSound(+root.querySelector('[data-sound]').value-1);root.querySelector('#sy-sound-next').onclick=()=>selectSound(+root.querySelector('[data-sound]').value+1);
/* Kassettfack, 🎲 MUTERA och egna sparade ljud (dec 2026) */
{
  const EGEN_KEY='pluggparken-synt-egna';
  const lasEgna=()=>{try{return JSON.parse(localStorage.getItem(EGEN_KEY)||'[]')}catch{return[]}};
  const skrivEgna=a=>{try{localStorage.setItem(EGEN_KEY,JSON.stringify(a.slice(-12)))}catch{}};
  const ritaEgna=()=>{
    const box=root.querySelector('#sy-egna');if(!box)return;
    const list=lasEgna();
    box.hidden=!list.length;
    box.innerHTML=list.length?('<span>MINA LJUD:</span>'+list.map((e,i)=>`<button type="button" data-egen="${i}" title="Tryck för att ladda. Dubbeltryck tar bort.">${e.n}</button>`).join('')):'';
  };
  root.querySelector('#sy-kassetter').onclick=e=>{
    const b=e.target.closest('[data-kas]');if(!b)return;
    const mod=b.dataset.kas,t=state().tracks[selected],list=ljudval();
    const match=list.map((s,ix)=>({s,ix,snd:L.sounds.find(y=>y.id===s.id)})).filter(x=>x.snd&&x.snd.module===mod);
    if(!match.length)return;
    const curIx=match.findIndex(x=>x.s.id===t.soundId);
    const next=match[(curIx+1)%match.length];
    selectSound(next.ix);
    if(!host.busy()){host.startAudio();const c=host.context();if(c)engine(c,utFor(selected),selected).noteOn(60+(state().tracks[selected].oct||0)*12,.75,c.currentTime+.01,.4)}
  };
  root.querySelector('#sy-mutera').onclick=()=>{
    const t=state().tracks[selected];if(!tonal(t))return;
    const ri=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
    change(()=>{
      t.params.color=ri(8,96);t.params.cut=ri(28,96);t.params.res=ri(4,t.module==='syra'?92:56);
      t.params.motion=ri(0,78);t.params.rate=ri(12,72);t.params.attack=Math.random()<.65?ri(0,8):ri(10,45);
      t.params.decay=ri(14,70);t.params.sustain=ri(10,88);t.params.release=ri(10,65);
      t.params.echo=Math.random()<.5?ri(0,22):ri(22,52);t.params.space=ri(6,58);
    });
    if(!host.busy()){host.startAudio();const c=host.context();if(c)engine(c,utFor(selected),selected).noteOn(60+(t.oct||0)*12,.78,c.currentTime+.01,.45)}
    host.toast('Muterade '+L.modules.find(m=>m.id===t.module)?.name+'! (↶ ångrar · 💾 sparar)');
  };
  root.querySelector('#sy-spara-ljud').onclick=()=>{
    const t=state().tracks[selected];if(!tonal(t))return;
    const n=prompt('Vad ska ditt ljud heta?',L.soundFor(t).name+' 2');
    if(!n||!n.trim())return;
    const a=lasEgna();a.push({n:n.trim().slice(0,18),m:t.module,s:t.soundId,p:{...t.params}});
    skrivEgna(a);ritaEgna();host.toast('Sparade ljudet "'+n.trim().slice(0,18)+'"');
  };
  root.querySelector('#sy-egna').onclick=e=>{
    const b=e.target.closest('[data-egen]');if(!b)return;
    const it=lasEgna()[+b.dataset.egen];if(!it)return;
    change(()=>{const t=state().tracks[selected];t.module=it.m;t.soundId=it.s||'';t.params={...L.defaults,...it.p}});
    if(!host.busy()){host.startAudio();const c=host.context();if(c)engine(c,utFor(selected),selected).noteOn(60+(state().tracks[selected].oct||0)*12,.75,c.currentTime+.01,.4)}
    host.toast('Laddade "'+it.n+'"');
  };
  root.querySelector('#sy-egna').ondblclick=e=>{
    const b=e.target.closest('[data-egen]');if(!b)return;
    const a=lasEgna();a.splice(+b.dataset.egen,1);skrivEgna(a);ritaEgna();host.toast('Tog bort eget ljud');
  };
  ritaEgna();
}
root.querySelector('#sy-clear-all').onclick=clearAll;
root.querySelector('#sy-ficksynt').onclick=()=>window.PPFicksynt&&PPFicksynt.open();
{
  const VY_KEY='pluggparken-synt-vy';
  const slot=root.querySelector('#sy-fickslot');
  const setVy=(v,save)=>{
    const on=v==='ficksynt';
    root.classList.toggle('sy-fickvy',on);
    if(slot)slot.hidden=!on;
    root.querySelectorAll('#sy-vyswitch [data-syvy]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.syvy===(on?'ficksynt':'klassisk'))));
    if(save){try{localStorage.setItem(VY_KEY,on?'ficksynt':'klassisk')}catch{}}
    if(window.PPFicksynt&&PPFicksynt.setInline)PPFicksynt.setInline(on?slot:null);
  };
  root.querySelector('#sy-vyswitch').onclick=e=>{
    const b=e.target.closest('[data-syvy]');if(!b)return;
    setVy(b.dataset.syvy,true);
  };
  try{if(localStorage.getItem(VY_KEY)!=='klassisk')setTimeout(()=>setVy('ficksynt',false),0)}catch{setTimeout(()=>setVy('ficksynt',false),0)}
}
root.querySelectorAll('[data-rled]').forEach(b=>b.onclick=()=>edAct(b.dataset.rled));
{const cv=root.querySelector('#sy-rl-canvas'),fr=e=>{const r=cv.getBoundingClientRect(),W=Math.max(1,r.width),v=Math.max(0,Math.min(1,(e.clientX-r.left)/W)),g=Math.round(v*16)/16;return Math.abs(g-v)*W<7?g:v};   // fri markering, med en liten magnet mot 16-delslinjerna
const put=(anchor,cur)=>{const lo=Math.min(anchor,cur,.996);setSel(lo,Math.max(Math.max(anchor,cur),lo+.004))};
cv.addEventListener('pointerdown',e=>{if(recBusy||!curAsset())return;e.preventDefault();cv.setPointerCapture(e.pointerId);if(rlVerk==='flytta'){const t=state().tracks[selected];flyttDrag={id:e.pointerId,x:e.clientX,f0:R.clean(t.klfx).flytt,moved:false};cv.classList.add('drar');return}const v=fr(e),s=selNow(),near=18/Math.max(1,cv.getBoundingClientRect().width);let anchor=v;if(s&&Math.abs(v-s.a)<near&&Math.abs(v-s.a)<=Math.abs(v-s.b))anchor=s.b;else if(s&&Math.abs(v-s.b)<near)anchor=s.a;selDrag={id:e.pointerId,anchor};put(anchor,v)});
cv.addEventListener('pointermove',e=>{if(flyttDrag&&flyttDrag.id===e.pointerId){const W=Math.max(1,cv.getBoundingClientRect().width),d=Math.round((e.clientX-flyttDrag.x)/W*16),t=state().tracks[selected],f=R.clean(t.klfx),nf=((flyttDrag.f0+d)%16+16)%16;if(nf!==f.flytt){t.klfx={...f,flytt:nf};flyttDrag.moved=true;drawLoop();refreshEd()}return}if(selDrag&&selDrag.id===e.pointerId)put(selDrag.anchor,fr(e))});
const end=e=>{if(flyttDrag&&flyttDrag.id===e.pointerId){const m=flyttDrag.moved;flyttDrag=null;cv.classList.remove('drar');if(m){change(()=>{});prepare()}return}if(selDrag&&selDrag.id===e.pointerId){selDrag=null;const s=selNow();if(s&&s.b-s.a<.01)setSel(null)}};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end)}
root.querySelector('#sy-rl-rec').onclick=recLoop;root.querySelectorAll('[data-rlflik]').forEach(b=>b.onclick=()=>{rlFlik=b.dataset.rlflik;render()});root.querySelectorAll('[data-rlverk]').forEach(b=>b.onclick=()=>{rlVerk=b.dataset.rlverk;if(rlVerk==='flytta')sel=null;render()});if(window.ResizeObserver)new ResizeObserver(()=>{if(state().tracks[selected].module==='rostklipp')drawLoop()}).observe(root.querySelector('#sy-rl-canvas'));root.querySelector('#sy-rl-lay').onclick=layInBar;root.querySelector('#sy-rl-reset').onclick=()=>{change(()=>{const t=state().tracks[selected];t.klfx={...R.fresh(),flytt:R.clean(t.klfx).flytt}});prepare()};
root.querySelectorAll('[data-rlbars]').forEach(b=>b.onclick=()=>{recBars=+b.dataset.rlbars;render()});root.querySelectorAll('[data-rlstart]').forEach(b=>b.onclick=()=>{recTrig=b.dataset.rlstart==='1';render()});root.querySelectorAll('[data-rlparts]').forEach(b=>b.onclick=()=>setParts(+b.dataset.rlparts));
root.querySelectorAll('[data-rlk] [data-rlv]').forEach(b=>b.onclick=()=>setFx(b.closest('[data-rlk]').dataset.rlk,+b.dataset.rlv));
root.querySelector('#sy-rl-rost').onchange=e=>setFx('rost',+e.target.value);{const ton=root.querySelector('#sy-rl-ton');ton.oninput=()=>tonText(+ton.value);ton.onchange=()=>setFx('ton',+ton.value);ton.ondblclick=()=>setFx('ton',0)}
root.querySelector('#sy-edit-clips').onclick=()=>PPSyntKlipp.open(undefined,selected,state().tracks[selected].clipId);
root.querySelector('#sy-ping').onclick=()=>change(()=>{const p=state().tracks[selected].params;p.ping=p.ping?0:1;if(p.ping&&p.echo===0)p.echo=50});
root.querySelector('#sy-master-mute').onclick=()=>change(()=>{if(lage==='pad')state().padMute=!state().padMute;else state().mute=!state().mute});
root.querySelector('#sy-mute').onclick=()=>change(()=>{const t=state().tracks[selected];t.mute=!t.mute});
for(const [id,key] of [['sy-arp','arp'],['sy-oct','oct']])root.querySelector('#'+id).onchange=e=>change(()=>state().tracks[selected][key]=+e.target.value);
root.querySelectorAll('[data-param]').forEach(el=>el.oninput=()=>{const t=state().tracks[selected];t.params[el.dataset.param]=+el.value;const map=host.context()&&engines.get(host.context());const en=map?.get(selected);if(en){en.audio.setParam(el.dataset.param,+el.value);en.sig=sigOf(t)}host.changed()});
// Keep the native range's keyboard and accessibility semantics; pointer drags turn the dial vertically.
root.querySelectorAll('[data-param],[data-sound]').forEach(el=>{let drag=null;const isSound=el.hasAttribute('data-sound'),max=+el.max;const set=v=>{el.value=Math.round(L.clamp(v,0,max));el.oninput({target:el})};el.addEventListener('pointerdown',e=>{e.preventDefault();drag={y:e.clientY,x:e.clientX,pek:e.pointerType==='touch',value:+el.value,id:e.pointerId};el.focus({preventScroll:true});el.setPointerCapture(e.pointerId)});el.addEventListener('pointermove',e=>{if(drag&&drag.id===e.pointerId)set(drag.value+(drag.pek?e.clientX-drag.x:drag.y-e.clientY)*(isSound?.16:.65))});const end=()=>{drag=null};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('lostpointercapture',end);el.addEventListener('wheel',e=>{if(document.activeElement!==el)return;e.preventDefault();set(+el.value+(e.deltaY<0?1:-1)*(isSound?1:2))},{passive:false});el.addEventListener('dblclick',()=>{if(!isSound)set(L.defaults[el.dataset.param])})});
root.querySelectorAll('[data-step]').forEach((b,k)=>b.onclick=()=>change(()=>{const p=state().tracks[selected].patterns[host.state().cur];p[k]=p[k]===null?note:null;const t=state().tracks[selected];if(t.gates)t.gates[host.state().cur][k]=0;if(t.plain){const flags=t.plain[host.state().cur].split('');flags[k]='.';t.plain[host.state().cur]=flags.join('')}}));
const relTon=v=>((v-(host.tonart?.()||0))%12+12)%12;
rulle=window.PPRulle.rutnat(root.querySelector('#sy-rulle'),{notes:()=>state().tracks[selected].notes[host.state().cur],steps:()=>(state().tracks[selected].len||1)*16,
  rows:()=>{const t=state().tracks[selected],pcs=host.skala?.(),used=new Set(t.notes[host.state().cur].map(q=>q[2])),r=[];for(let n=72;n>=48;n--)if(!pcs||pcs.includes(relTon(n))||used.has(n))r.push(n);used.forEach(n=>{if(!r.includes(n))r.push(n)});return r.sort((a,b)=>b-a)},
  ghosts:()=>{const st=state(),p=host.state().cur,curT=st.tracks[selected],out=[];for(let i=0;i<(st.antal||2);i++){if(i===selected)continue;const o=st.tracks[i];if(!o||o.mute||!tonal(o))continue;const octDiff=(o.oct-curT.oct)*12;for(const q of(o.notes[p]||[])){let nn=q[2]+octDiff;while(nn<48)nn+=12;while(nn>72)nn-=12;out.push({s:q[0],l:q[1],n:nn,col:colors[i%4]})}}return out},
  namn:v=>name(v+state().tracks[selected].oct*12),rot:v=>relTon(v)===0,roll:v=>host.ackRoll?.(relTon(v))||'',
  preview:(v,vel)=>{if(host.busy())return;host.startAudio();const c=host.context();if(!c)return;const t=state().tracks[selected],vf=Math.pow((t.vol??85)/85,1.2);engine(c,utFor(selected),selected).noteOn(v+t.oct*12,(vel??.85)*vf,c.currentTime+.01,.35)},change:()=>host.changed(),toast:m=>host.toast(m)});
{let gOn=true,vOn=false,akOn=false,akPos=0,akSp='ren';
  const bg=root.querySelector('#sy-ghost'),bv=root.querySelector('#sy-vel'),bd=root.querySelector('#sy-dup'),ba=root.querySelector('#sy-ack'),bar=root.querySelector('#sy-ackbar');
  bg.onclick=()=>{gOn=!gOn;bg.classList.toggle('on',gOn);bg.setAttribute('aria-pressed',gOn);rulle.setGhosts(gOn)};
  bv.onclick=()=>{vOn=!vOn;bv.classList.toggle('on',vOn);bv.setAttribute('aria-pressed',vOn);rulle.setVel(vOn)};
  bd.onclick=()=>{const t=state().tracks[selected],p=host.state().cur,a=t.notes[p]||[];if(!a.length){host.toast('Rita några toner först');return}
    const len=t.len||1,nyLen=len===1?2:4,srcSpan=(len===1?16:len===2?32:32),off=len===1?16:32;
    change(()=>{t.len=nyLen;const kop=a.filter(q=>q[0]<srcSpan).map(q=>[q[0]+off,q[1],q[2],q[3]||0,q[4]??.85]);t.notes[p]=window.PPRulle.rensaNoter(a.filter(q=>q[0]<off).concat(kop),nyLen,36,84)});
    host.toast(len===1?'Kopierade takt 1 till takt 2':'Kopierade takt 1–2 till takt 3–4')};
  ackBarRita=()=>{
    if(!akOn||!window.PPAckord){bar.hidden=true;return}
    bar.hidden=false;
    const S=host.state(),t=state().tracks[selected],len=t.len||1;
    if(akPos>=len)akPos=0;
    const dias=PPAckord.diatoniska(S.scale||0);
    bar.innerHTML='<span class="sy-aklab">STÄMPLA:</span>'+
      dias.map(d=>{const q=PPAckord.kryddaQ(d.q,akSp),nm=names[(S.key+d.semi)%12]+PPAckord.ACKQN[q];return`<button type="button" class="sy-akbtn" data-aks="${d.semi}" data-akq="${q}">${nm}</button>`}).join('')+
      `<button type="button" class="sy-akbtn" data-aksp title="Växla ackordkrydda (Ren / maj7 / 7)">✨ ${akSp==='ren'?'Ren':akSp}</button>`+
      `<span class="sy-akbar-pos">Takt ${akPos+1}/${len} <button type="button" class="sy-akbtn" data-akrst title="Börja om på takt 1">↺</button></span>`;
  };
  ba.onclick=()=>{akOn=!akOn;ba.classList.toggle('on',akOn);ba.setAttribute('aria-pressed',akOn);if(akOn){const t=state().tracks[selected];if((t.len||1)<4){change(()=>{t.len=4});host.toast('Utökade spåret till 4 takter för ackord')}akPos=0}ackBarRita()};
  bar.onclick=e=>{
    const sp=e.target.closest('[data-aksp]');if(sp){akSp=akSp==='ren'?'maj7':akSp==='maj7'?'7':'ren';ackBarRita();return}
    if(e.target.closest('[data-akrst]')){akPos=0;ackBarRita();return}
    const b=e.target.closest('[data-aks]');if(!b||!window.PPAckord)return;
    const S=host.state(),t=state().tracks[selected],p=S.cur,len=t.len||1,barI=akPos%len;
    const vo=PPAckord.voiceChord(S.key,[+b.dataset.aks,+b.dataset.akq],60-(t.oct||0)*12);
    const start=barI*16;
    change(()=>{
      const beh=(t.notes[p]||[]).filter(q=>q[0]<start||q[0]>=start+16);
      vo.forEach(n=>{let nn=n;while(nn<36)nn+=12;while(nn>84)nn-=12;beh.push([start,15,nn,1,.8])});
      t.notes[p]=window.PPRulle.rensaNoter(beh,len,36,84);
    });
    // Provspela ackordet med spårets ljud
    if(!host.busy()){host.startAudio();const c=host.context();if(c){const eng=engine(c,utFor(selected),selected),now=c.currentTime+.01;vo.forEach((n,j)=>eng.noteOn(n+(t.oct||0)*12,.75,now+j*.02,.65))}}
    akPos=(barI+1)%len;ackBarRita();
  };
}
root.querySelectorAll('[data-sylen]').forEach(b=>b.onclick=()=>{const t=state().tracks[selected],n=+b.dataset.sylen;if(n===(t.len||1))return;const bort=window.PPRulle.kortaAlla(t.notes,t.len||1,n);change(()=>{t.len=n});rulle.borjan();if(bort)host.toast('Tonerna efter takt '+n+' togs bort · ↶ ångrar')});
// Capture keeps releases reliable outside the keyboard; hit testing follows the key under each finger.
const pitch=b=>+(b.dataset.note??b.dataset.padNote);
const refreshPressed=()=>{const held=new Set([...keyPointers.values()].filter(Boolean).map(b=>uiNote(pitch(b))).concat([...keyboardNotes.values()].map(uiNote)));root.querySelectorAll('[data-note],[data-pad-note]').forEach(b=>b.classList.toggle('pressed',!b.disabled&&held.has(uiNote(pitch(b)))));if(state().tracks[selected].module==='rostklipp')drawLoop()};
const moveKey=(id,b)=>{if(!keyPointers.has(id)||keyPointers.get(id)===b)return;release('p'+id);keyPointers.set(id,b);if(b)preview(pitch(b),'p'+id);refreshPressed()};
const endKey=id=>{if(!keyPointers.has(id))return;release('p'+id);keyPointers.delete(id);refreshPressed()};
root.querySelectorAll('[data-note],[data-pad-note]').forEach(b=>{
  b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);keyPointers.set(e.pointerId,b);preview(pitch(b),'p'+e.pointerId);refreshPressed()};
  b.onpointermove=e=>{if(!keyPointers.has(e.pointerId))return;if(e.pointerType==='mouse'&&e.buttons===0){endKey(e.pointerId);return}const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.sy-key,.sy-tonepad');moveKey(e.pointerId,hit&&root.contains(hit)?hit:null)};
  b.onpointerup=e=>endKey(e.pointerId);b.onpointercancel=e=>endKey(e.pointerId);b.onlostpointercapture=e=>endKey(e.pointerId);
  b.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();preview(pitch(b),'button')}};
  b.onkeyup=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();release('button')}};
});
root.querySelectorAll('[data-keymode]').forEach(b=>b.onclick=()=>{allOff();keyboardMode=b.dataset.keymode;keyboardUI()});
root.querySelector('#sy-clear').onclick=()=>change(()=>{const t=state().tracks[selected],p=host.state().cur;t.patterns[p].fill(null);if(t.notes)t.notes[p]=[];if(t.gates)t.gates[p].fill(0);if(t.plain)t.plain[p]='.'.repeat(16)});root.querySelector('#sy-demo').onclick=demo;
root.querySelectorAll('.sy-platta').forEach(sek=>{const vilk=sek.dataset.vilk,yta=sek.querySelector('.sy-platta-yta'),prick=yta.querySelector('.sy-platta-prick');let id=null;window.PPSyntHand?.koppla(sek,vilk,host,vilk==='i'?{spela:n=>preview(n,'hand'),slapp:()=>release('hand'),namn:n=>names[((n%12)+12)%12]}:null);
  const xy=e=>{const r=yta.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,1-(e.clientY-r.top)/r.height));prick.hidden=false;prick.style.left=x*100+'%';prick.style.top=(1-y)*100+'%';host.platta?.xy(x,y,false,vilk)};
  yta.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();id=e.pointerId;yta.setPointerCapture(id);yta.classList.add('aktiv');host.platta?.hall(true,vilk);xy(e)});
  yta.addEventListener('pointermove',e=>{if(e.pointerId===id)xy(e)});
  const slapp=e=>{if(e.pointerId!==id)return;id=null;yta.classList.remove('aktiv');prick.hidden=true;host.platta?.xy(1,0,true,vilk);host.platta?.hall(false,vilk)};yta.addEventListener('pointerup',slapp);yta.addEventListener('pointercancel',slapp);
  sek.querySelectorAll('[data-stamma]').forEach(b=>{let p=null;const av=e=>{if(p===null||(e&&e.pointerId!==p))return;p=null;b.classList.remove('on');host.platta?.stamma(0,vilk);host.platta?.hall(false,vilk)};
    b.addEventListener('pointerdown',e=>{e.preventDefault();p=e.pointerId;b.setPointerCapture(p);b.classList.add('on');host.platta?.hall(true,vilk);host.platta?.stamma(+b.dataset.stamma,vilk)});b.addEventListener('pointerup',av);b.addEventListener('pointercancel',av);b.addEventListener('lostpointercapture',av)})});root.querySelectorAll('[data-kbsk]').forEach(b=>b.onclick=()=>{const w=root.querySelector('.sy-keywell');w.scrollTo({left:+b.dataset.kbsk>0?w.scrollWidth:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});root.querySelector('#sy-fors').onclick=()=>{host.startAudio();host.forslag?.(selected)};
const keys={z:60,s:61,x:62,d:63,c:64,v:65,g:66,b:67,h:68,n:69,j:70,m:71,',':72};
document.addEventListener('keydown',e=>{
  if(PPSyntKlipp.isOpen()||!view||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('select,textarea,input:not([type="range"]),[contenteditable="true"],#rackpan')||document.querySelector('#rackpan.open'))return;
  const key=e.key.toLowerCase(),consume=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(e.shiftKey&&(key==='r'||key==='m')){consume();if(!e.repeat){if(key==='r')host.toggleRecord();else document.getElementById('bMuteAll')?.click()}return}
  if(e.key===' '){consume();if(!e.repeat)root.querySelector('#sy-start').click();return}
  const pi=padKeys.indexOf(key),pad=keyboardMode==='pads'&&pi>=0?root.querySelectorAll('[data-pad-note]')[pi]:null,n=keyboardMode==='pads'?(pad?+pad.dataset.padNote:undefined):keys[key];
  if(n!==undefined){consume();if(!e.repeat&&!pad?.disabled){const id='k'+(e.code||key);keyboardNotes.set(id,n);preview(n,id);refreshPressed()}return}
  // Syntflikens omappade bokstäver ska inte trigga globala trummor/REC/mute.
  if(/^[a-z0-9]$/.test(key))consume();
},true);
document.addEventListener('keyup',e=>{const id='k'+(e.code||e.key.toLowerCase());release(id);keyboardNotes.delete(id);refreshPressed()});window.addEventListener('blur',allOff);document.addEventListener('visibilitychange',()=>{if(document.hidden)allOff()});render();
}
const configured=s=>!!s&&JSON.stringify(s)!==JSON.stringify(fresh());
function spelaTon(i,midi,d){const c=host.context();if(!c)return;engine(c,utFor(i),i).noteOn(midi,.85,c.currentTime+.01,d||.3)}
/* tonarten flyttar alla instrumentspårs toner; med Bara skalan följer tonerna skalans steg när skalan byts */
function transponera(d){if(!d)return;state().tracks.forEach((t,i)=>{if(i<PADSTART)t.notes.forEach(a=>a.forEach(q=>{let n=q[2]+d;while(n>84)n-=12;while(n<36)n+=12;q[2]=n}))})}
function bytSkala(fran,till,ton){state().tracks.forEach((t,i)=>{if(i<PADSTART)t.notes.forEach(a=>a.forEach(q=>{const rel=q[2]-ton,o=Math.floor(rel/12),j=fran.indexOf(((rel%12)+12)%12);if(j>=0)q[2]=Math.min(84,ton+o*12+till[j])}))})}
function padInfo(ti){
  const idx=ti>=PADSTART&&ti<ANTAL?ti:valt.pad;
  const t=state().tracks[idx],banks=host.sampleBanks(),pk=t.module==='samplepaket',sam=t.module==='rostklipp';
  const asset=sam?PPSyntKlipp.get(t.clipId):null;
  const bankObj=banks.find(b=>b.id===(t.bank||'ord'));
  const len=t.len||1, cur=host.state().cur||0, pat=t.patterns?.[cur]||[];
  const steps=Array.from({length:len*16},(_,k)=>pat[k]??null);
  const pitch=Math.round(((t.params?.color??50)-50)/50*12);
  const pads=Array.from({length:16},(_,i)=>{
    const n=48+i;
    const empty=(sam&&(!asset||i>=asset.cuts.length-1))||(pk&&!host.sample(t.bank||'ord',n));
    return{note:n,label:empty?'Tom':noteLabel(t,n),empty};
  });
  return{track:idx,module:t.module,bank:t.bank||'ord',bankName:sam?'Röstloop':(bankObj?.name||'Paket'),banks,asset,parts:asset?asset.cuts.length-1:0,recBars,recBusy,loading:pk&&pads.every(p=>p.empty),pads,len,pitch,steps};
}
function setPadLen(ti,len){
  if(!(ti>=PADSTART&&ti<ANTAL)||![1,2,4].includes(+len))return;
  const slen=+len*16;
  change(()=>{
    const t=state().tracks[ti];t.len=+len;
    for(let p=0;p<8;p++){
      const a=t.patterns[p]||[];
      t.patterns[p]=Array.from({length:slen},(_,k)=>a[k]??null);
      const g=t.gates?.[p]||[];
      if(!t.gates)t.gates=Array.from({length:8},()=>Array(slen).fill(0));
      t.gates[p]=Array.from({length:slen},(_,k)=>g[k]||0);
    }
  });
  window.PPMobil?.sync();
}
function setPadPitch(ti,semi){
  if(!(ti>=PADSTART&&ti<ANTAL))return;
  const s=Math.max(-12,Math.min(12,Math.round(+semi||0)));
  change(()=>{state().tracks[ti].params.color=Math.round(50+(s/12)*50)});
  window.PPMobil?.sync();
}
function clearPadStep(ti,stepIdx){
  if(!(ti>=PADSTART&&ti<ANTAL))return;
  const cur=host.state().cur||0;
  change(()=>{
    const t=state().tracks[ti];
    if(t.patterns?.[cur]&&stepIdx>=0&&stepIdx<t.patterns[cur].length)t.patterns[cur][stepIdx]=null;
    if(t.gates?.[cur]&&stepIdx>=0&&stepIdx<t.gates[cur].length)t.gates[cur][stepIdx]=0;
  });
  window.PPMobil?.sync();
}
function clearPadTrack(ti){
  if(!(ti>=PADSTART&&ti<ANTAL))return;
  const cur=host.state().cur||0;
  change(()=>{
    const t=state().tracks[ti];
    if(t.patterns?.[cur])t.patterns[cur].fill(null);
    if(t.gates?.[cur])t.gates[cur].fill(0);
  });
  host.toast('Tömde pad-spår '+spNamn(ti));
  window.PPMobil?.sync();
}
function setPadSource(ti,id){
  if(!(ti>=PADSTART&&ti<ANTAL))return;
  selected=valt.pad=ti;
  change(()=>{
    const t=state().tracks[ti],mod=id==='rostklipp'?'rostklipp':'samplepaket',snd=L.sounds.find(x=>x.id===mod);
    t.module=mod;t.soundId=mod;t.preset=0;t.arp=0;t.oct=0;t.params={...snd.params};
    if(mod==='samplepaket')t.bank=id.startsWith('bank:')?id.slice(5):id;
  });
  loadSelectedBank();
  window.PPMobil?.sync();
}
window.PPSynt={lage:setLage,spelaTon,preview,release,setVoiceRate:(id,mult)=>live.get(id)?.setRate?.(mult),padChoke:()=>padChoke,setPadChoke:v=>{padChoke=!!v;render();window.PPMobil?.sync()},setPadLen,setPadPitch,clearPadStep,clearPadTrack,transponera,bytSkala,PADSTART,rulleRita:()=>{if(rulle&&root&&!root.querySelector('#sy-rulle').hidden)rulle.rita()},selectTrack:i=>{if(i>=0&&i<PADSTART){selected=valt.ton=i;if(state().antal<=i)state().antal=i+1;render()}else if(i>=PADSTART&&i<ANTAL){allOff();selected=valt.pad=i;render();loadSelectedBank()}},padInfo,setPadSource,recLoop:b=>{if([1,2,4].includes(b))recBars=b;recLoop()},setRecBars:b=>{if([1,2,4].includes(b)){recBars=b;render();window.PPMobil?.sync()}},setParts:n=>{setParts(n);window.PPMobil?.sync()},layInBar:()=>{layInBar();window.PPMobil?.sync()},fresh,clean,has,configured,mount,tick,render,setVisible,mark,recordUI,allOff,finishRecord,importClips,selectedTrack:()=>selected,demo,show};
})();

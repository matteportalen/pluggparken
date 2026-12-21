/* Dedikerad Mobil-DAW för Musiklabbet (dec 2026) – delar 100 % ljudmotor och state med datorvyn. */
(()=>{
'use strict';

const TON=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const MON=['A','B','C','D','E','F','G','H'];
const VITA=[0,2,4,5,7,9,11], SVARTA=[1,3,null,6,8,10,null];
const DCOL=['#ef4444','#f97316','#f59e0b','#eab308','#38bdf8','#22c55e','#a855f7','#ec4899'];
const PCOL=['#f59e0b','#38bdf8','#a855f7','#22c55e'];
const LCOL=['#4cc3ff','#7fe08a','#c58bff','#ff7bd0'];
const vib=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(_){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mq=window.matchMedia('(max-width:720px),(max-height:500px)');
const mqLand=window.matchMedia('(orientation:landscape) and (max-height:520px)');

let H=null, root=null, bd=null, sheet=null;
let aktiv=false, vy='spela', drumMode='spela', drumSp=0, spelaMode='keys', padSp=5, padViewBar=0, keyBase=60, tapT=[];
let openSheet=null, lastStep=-1, padDragFx='filter';
const PAD_FX=[
  {id:'filter', label:'✥ Eko/Filt',  short:'FILTER'},
  {id:'pitch',  label:'✥ Eko/Pitch', short:'PITCH'},
  {id:'stamma', label:'✥ Eko/Stam',  short:'STAMMA'}
];
const activePadFx=new Set();
function resetPadFx(){
  if(!activePadFx.size||!H)return;
  activePadFx.clear();
  H.plattaStamma(0,'p');
  H.plattaXY(1,0,true,'p');
  H.plattaHall(false,'p');
}

const ICONS={
  play:'<svg class="mico fill" viewBox="0 0 16 16"><path d="M4 2.5 13.5 8 4 13.5V2.5Z"/></svg>',
  stop:'<svg class="mico fill" viewBox="0 0 16 16"><rect x="3.5" y="3.5" width="9" height="9" rx="1.4"/></svg>',
  rec:'<svg class="mico fill" viewBox="0 0 16 16"><circle cx="8" cy="8" r="4.5"/></svg>',
  qs:'<svg class="mico" viewBox="0 0 16 16"><path d="M8.8 1.5 3.2 9h4.3l-.8 5.5 6.1-7.5H8.5l.3-5.5Z"/></svg>',
  mer:'<svg class="mico fill" viewBox="0 0 16 16"><circle cx="3.5" cy="8" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="12.5" cy="8" r="1.4"/></svg>',
  tr:'<svg class="mico" viewBox="0 0 16 16"><rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M6 3v10M10 3v10M2 8h12"/></svg>',
  sp:'<svg class="mico" viewBox="0 0 16 16"><rect x="2" y="2.5" width="12" height="11" rx="1.5"/><path d="M5.5 2.5v6.5M10.5 2.5v6.5M8 2.5v11"/></svg>',
  pd:'<svg class="mico" viewBox="0 0 16 16"><rect x="2.2" y="2.2" width="4.6" height="4.6" rx="1"/><rect x="9.2" y="2.2" width="4.6" height="4.6" rx="1"/><rect x="2.2" y="9.2" width="4.6" height="4.6" rx="1"/><rect x="9.2" y="9.2" width="4.6" height="4.6" rx="1"/></svg>',
  lp:'<svg class="mico" viewBox="0 0 16 16"><rect x="5.5" y="2" width="5" height="7.5" rx="2.5"/><path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.2M5.8 14.2h4.4"/></svg>',
  lt:'<svg class="mico" viewBox="0 0 16 16"><path d="M2 4.5h12M2 8h12M2 11.5h12"/><rect x="3.5" y="3.2" width="4.5" height="2.6" rx=".7" fill="currentColor" stroke="none"/><rect x="8.5" y="6.7" width="4.5" height="2.6" rx=".7" fill="currentColor" stroke="none"/><rect x="4.5" y="10.2" width="5.5" height="2.6" rx=".7" fill="currentColor" stroke="none"/></svg>'
};

function villMobil(){
  try{if(sessionStorage.getItem('ml-vy-pref')==='dator')return false;if(sessionStorage.getItem('ml-vy-pref')==='mobil')return true}catch(_){}
  return mq.matches;
}

function sattLage(on){
  aktiv=!!on;
  document.body.classList.toggle('ml-mob',aktiv);
  if(root)root.hidden=!aktiv;
  if(aktiv){syncVy(vy);render()}
}

function bygg(){
  if(root)return;
  root=document.createElement('div');root.className='mb-app';root.id='mbApp';root.hidden=true;
  root.innerHTML=`
    <header class="mb-top">
      <button type="button" class="mb-tbtn play" id="mbPlay" aria-label="Starta eller stoppa">${ICONS.play}</button>
      <button type="button" class="mb-tbtn rec" id="mbRec" aria-label="Spela in">${ICONS.rec}</button>
      <button type="button" class="mb-tbtn bpm" id="mbBpm" aria-label="Tempo">88 BPM</button>
      <button type="button" class="mb-tbtn pat" id="mbPat" aria-label="Mönster">A</button>
      <span class="mb-sp"></span>
      <span class="mb-takt" id="mbTakt">01·1</span>
      <button type="button" class="mb-tbtn qs" id="mbQs" aria-label="Snabbstart">${ICONS.qs}</button>
      <button type="button" class="mb-tbtn" id="mbMer" aria-label="Meny">${ICONS.mer}</button>
    </header>
    <div class="mb-main">
      <section class="mb-vy" id="mb-trummor" hidden></section>
      <section class="mb-vy" id="mb-spela"></section>
      <section class="mb-vy" id="mb-pads" hidden></section>
      <section class="mb-vy" id="mb-loop" hidden></section>
      <section class="mb-vy" id="mb-lat" hidden></section>
    </div>
    <nav class="mb-nav" aria-label="Verktyg">
      <button type="button" data-mv="trummor">${ICONS.tr}<span>Trummor</span></button>
      <button type="button" data-mv="spela" class="on">${ICONS.sp}<span>Spela</span></button>
      <button type="button" data-mv="pads">${ICONS.pd}<span>Pads</span></button>
      <button type="button" data-mv="loop">${ICONS.lp}<span>Loop</span></button>
      <button type="button" data-mv="lat">${ICONS.lt}<span>Låt</span></button>
    </nav>`;
  document.body.appendChild(root);

  bd=document.createElement('div');bd.className='mb-bd';bd.hidden=true;
  sheet=document.createElement('div');sheet.className='mb-sheet';sheet.setAttribute('role','dialog');
  bd.appendChild(sheet);document.body.appendChild(bd);
  bd.addEventListener('click',e=>{if(e.target===bd)closeSh()});

  const stopMenu=e=>e.preventDefault();
  for(const ev of ['contextmenu','selectstart','dragstart'])root.addEventListener(ev,stopMenu);

  root.querySelector('#mbPlay').onclick=()=>{vib(10);H.playing()?H.stop():H.start();syncTop()};
  root.querySelector('#mbRec').onclick=()=>{vib(12);H.toggleRec();syncTop()};
  root.querySelector('#mbBpm').onclick=()=>openSh('bpm');
  root.querySelector('#mbPat').onclick=()=>openSh('pat');
  root.querySelector('#mbQs').onclick=()=>openSh('qs');
  root.querySelector('#mbMer').onclick=()=>openSh('mer');
  root.querySelector('.mb-nav').onclick=e=>{
    const b=e.target.closest('[data-mv]');if(!b)return;
    vib(6);syncVy(b.dataset.mv);render();
  };
}

function syncVy(v){
  if(vy==='pads'&&v!=='pads')resetPadFx();
  vy=v;
  if(!root)return;
  root.querySelectorAll('.mb-vy').forEach(el=>el.hidden=el.id!=='mb-'+vy);
  root.querySelectorAll('.mb-nav button').forEach(b=>b.classList.toggle('on',b.dataset.mv===vy));
  const map={trummor:'trummor',spela:'synt',pads:'pads',loop:'loop',lat:'lat'};
  if(H.setVy)H.setVy(map[vy]||'synt');
  if(vy==='pads'&&window.PPSynt)PPSynt.selectTrack(padSp);
}

function syncTop(){
  if(!aktiv||!root)return;
  const s=H.S(), pl=H.playing(), rc=H.rec();
  const pb=root.querySelector('#mbPlay');
  pb.classList.toggle('on',pl);pb.innerHTML=pl?ICONS.stop:ICONS.play;
  root.querySelector('#mbRec').classList.toggle('on',rc);
  root.querySelector('#mbBpm').textContent=s.bpm+' BPM';
  const pat=root.querySelector('#mbPat');
  pat.textContent=s.songOn?'LÅT':MON[s.cur||0];
  pat.classList.toggle('lat',!!s.songOn);
}

/* ---------- VY 1: TRUMMOR ---------- */
function renderTrummor(){
  const host=root.querySelector('#mb-trummor'), s=H.S(), sp=H.SPAR;
  const bar=`<div class="mb-bar">
    <div class="mb-seg"><button type="button" data-dm="spela" class="${drumMode==='spela'?'on':''}">Spela</button><button type="button" data-dm="steg" class="${drumMode==='steg'?'on':''}">Steg</button></div>
    <span class="mb-sp"></span>
    <button type="button" class="mb-chip" id="mbDSlump">🎲 Slumpa</button>
    <button type="button" class="mb-chip" id="mbDTom">Töm</button>
  </div>`;
  if(drumMode==='spela'){
    const pads=sp.map((t,i)=>{
      const v=H.roster(i), r=v[s.t[i].v%v.length]||v[0];
      return `<button type="button" class="mb-dpad${s.t[i].mute?' muted':''}" data-dp="${i}" style="--c:${DCOL[i]}"><b>${esc(t.n)}</b><small>${esc(r.n)}</small></button>`;
    }).join('');
    host.innerHTML=bar+`<div class="mb-dpads">${pads}</div>`;
    host.querySelector('.mb-dpads').addEventListener('pointerdown',e=>{
      const b=e.target.closest('[data-dp]');if(!b)return;e.preventDefault();
      const i=+b.dataset.dp;vib(10);b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),110);
      H.hitDrum(i);
    });
  }else{
    const tr=s.t[drumSp], v=H.roster(drumSp), r=v[tr.v%v.length]||v[0], c=DCOL[drumSp];
    const pills=sp.map((t,i)=>`<button type="button" class="mb-dtr${i===drumSp?' on':''}" data-dt="${i}" style="--c:${DCOL[i]}"><i></i>${esc(t.n)}</button>`).join('');
    const steps=Array.from({length:16},(_,k)=>{
      const on=tr.s[k]==='x', g2=(k>=4&&k<8)||(k>=12);
      return `<button type="button" class="mb-step${on?' on':''}${g2?' g2':''}${k===lastStep?' nu':''}" data-ds="${k}" style="--c:${c}">${k+1}</button>`;
    }).join('');
    host.innerHTML=bar+`<div class="mb-dseq">
      <div class="mb-dtracks">${pills}</div>
      <div class="mb-dvoice">
        <button type="button" id="mbDvP" aria-label="Föregående ljud">◀</button>
        <b>${esc(r.n)}</b>
        <button type="button" id="mbDvN" aria-label="Nästa ljud">▶</button>
        <button type="button" class="m${tr.mute?' on':''}" id="mbDvM">M</button>
      </div>
      <div class="mb-dgrid">${steps}</div>
    </div>`;
    host.querySelector('.mb-dtracks').onclick=e=>{const b=e.target.closest('[data-dt]');if(b){drumSp=+b.dataset.dt;renderTrummor()}};
    host.querySelector('#mbDvP').onclick=()=>{H.drumVoice(drumSp,-1);renderTrummor()};
    host.querySelector('#mbDvN').onclick=()=>{H.drumVoice(drumSp,1);renderTrummor()};
    host.querySelector('#mbDvM').onclick=()=>{tr.mute=!tr.mute;H.changed();renderTrummor()};
    host.querySelector('.mb-dgrid').addEventListener('pointerdown',e=>{
      const b=e.target.closest('[data-ds]');if(!b)return;e.preventDefault();
      const k=+b.dataset.ds, arr=tr.s.split('');arr[k]=arr[k]==='x'?'.':'x';tr.s=arr.join('');
      s.pat[s.cur][drumSp]=tr.s;vib(6);if(arr[k]==='x')H.hitDrum(drumSp);H.changed();renderTrummor();
    });
  }
  host.querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{drumMode=b.dataset.dm;renderTrummor()});
  host.querySelector('#mbDSlump').onclick=()=>{vib(8);H.slump();renderTrummor()};
  host.querySelector('#mbDTom').onclick=()=>{
    if(drumMode==='steg'){s.t[drumSp].s='.'.repeat(16);s.pat[s.cur][drumSp]=s.t[drumSp].s}
    else{s.t.forEach((t,i)=>{t.s='.'.repeat(16);s.pat[s.cur][i]=t.s})}
    H.changed();renderTrummor();
  };
}

/* ---------- VY 2: SPELA (INSTRUMENT) ---------- */
function renderSpela(){
  const host=root.querySelector('#mb-spela'), s=H.S();
  const trIdx=Math.min((s.synth?.antal||2)-1, window.PPSynt?PPSynt.selectedTrack():1);
  const tr=s.synth?.tracks?.[trIdx];
  const snd=(window.PPSyntLjud&&tr)?PPSyntLjud.soundFor(tr):{name:'Elpiano',category:'TANGENTER'};
  const antal=s.synth?.antal||2;
  const trBtns=[1,0,2,3].filter(i=>i<antal).map(i=>{
    const nm=i===1?'LEAD':i===0?'BAS':'SPÅR '+(i+1);
    return `<button type="button" data-st="${i}" class="${i===trIdx?'on':''}">${nm}</button>`;
  }).join('');

  const bar=`<div class="mb-bar">
    <div class="mb-seg">${trBtns}</div>
    <span class="mb-sp"></span>
    <button type="button" class="mb-chip${spelaMode==='rulle'?' on':''}" id="mbRulBtn">${spelaMode==='rulle'?'🎹 Spela':'🎼 Rulle'}</button>
    <button type="button" class="mb-chip blue" id="mbFsBtn">🎛 Ficksynt</button>
  </div>
  <div class="mb-soundbar">
    <button type="button" class="mb-soundbtn" id="mbSndPick"><b>${esc(snd.name)}</b><small>${esc(snd.category)} ▾</small></button>
    <div class="mb-oct"><button type="button" id="mbOctM">−</button><span>C${Math.floor(keyBase/12)-1}</span><button type="button" id="mbOctP">+</button></div>
  </div>`;

  if(spelaMode==='rulle'){
    const notes=tr?.notes?.[s.cur]||[];
    const rows=[];
    for(let m=keyBase+12;m>=keyBase;m--){
      const nm=TON[m%12]+(Math.floor(m/12)-1);
      const cells=Array.from({length:16},(_,k)=>{
        const has=notes.some(n=>n[0]===k&&n[2]===m);
        return `<button type="button" class="mb-rcell${k%4===0?' b4':''}${has?' on':''}${k===lastStep?' nu':''}" data-rk="${k}" data-rm="${m}"></button>`;
      }).join('');
      rows.push(`<div class="mb-rrow"><span class="mb-rlab">${nm}</span><div class="mb-rcells">${cells}</div></div>`);
    }
    host.innerHTML=bar+`<div class="mb-rulle"><div class="mb-rgrid">${rows.join('')}</div></div>`;
    host.querySelector('.mb-rgrid').onclick=e=>{
      const c=e.target.closest('.mb-rcell');if(!c||!tr)return;
      const k=+c.dataset.rk, m=+c.dataset.rm;
      const arr=tr.notes[s.cur]||(tr.notes[s.cur]=[]);
      const ix=arr.findIndex(n=>n[0]===k&&n[2]===m);
      if(ix>=0)arr.splice(ix,1);else{arr.push([k,2,m]);H.noteOn(m,'r'+m);setTimeout(()=>H.noteOff('r'+m),180)}
      vib(5);H.changed();renderSpela();
    };
  }else{
    const octs=mqLand.matches?2:1, totalV=octs*7;
    let wHtml='', bHtml='';
    for(let o=0;o<octs;o++){
      for(let i=0;i<7;i++){
        const m=keyBase+o*12+VITA[i], ack=H.ackRoll?!!H.ackRoll(m%12):false;
        wHtml+=`<button type="button" class="mb-key${ack?' ack':''}" data-km="${m}"><span>${TON[m%12]}</span></button>`;
        if(SVARTA[i]!=null){
          const bm=keyBase+o*12+SVARTA[i], back=H.ackRoll?!!H.ackRoll(bm%12):false;
          const left=((o*7+i+0.68)/totalV*100).toFixed(2);
          const wid=(62/totalV).toFixed(2);
          bHtml+=`<button type="button" class="mb-bkey${back?' ack':''}" data-km="${bm}" style="left:${left}%;width:${wid}%"><span>${TON[bm%12]}</span></button>`;
        }
      }
    }
    host.innerHTML=bar+`
      <div class="mb-fxstrip">
        <div class="mb-xy" id="mbXY"><span>FILTER ↔ EKO</span><i></i></div>
        <button type="button" class="mb-stut" data-ms="1">STAM<br>1/8</button>
        <button type="button" class="mb-stut" data-ms="2">STAM<br>1/16</button>
      </div>
      <div class="mb-keys" id="mbKeys">${wHtml}${bHtml}</div>`;

    // Touch-klaviatur med multi-touch & skottsäkert glissando (även över tangentglipor)
    const kw=host.querySelector('#mbKeys'), activeP=new Map();
    const bKeys=[...kw.querySelectorAll('.mb-bkey')];
    const wKeys=[...kw.querySelectorAll('.mb-key')];
    const keyAt=(x,y)=>{
      for(const b of bKeys){
        const r=b.getBoundingClientRect();
        if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return b;
      }
      let best=null, bestD=Infinity;
      for(const w of wKeys){
        const r=w.getBoundingClientRect();
        if(x>=r.left&&x<=r.right)return w;
        const d=x<r.left?r.left-x:x-r.right;
        if(d<bestD){bestD=d;best=w}
      }
      return best;
    };
    const setKey=(pid,el)=>{
      const prev=activeP.get(pid);if(prev===el)return;
      if(prev){prev.classList.remove('on');H.noteOff('mb'+pid)}
      activeP.set(pid,el);
      if(el){el.classList.add('on');vib(4);H.noteOn(+el.dataset.km,'mb'+pid)}
    };
    kw.addEventListener('pointerdown',e=>{
      const el=e.target.closest('[data-km]')||keyAt(e.clientX,e.clientY);
      if(!el)return;
      e.preventDefault();
      const pid=e.pointerId;
      setKey(pid,el);
      const onMove=ev=>{
        if(ev.pointerId!==pid||!activeP.has(pid))return;
        ev.preventDefault();
        const k=keyAt(ev.clientX,ev.clientY);
        if(k)setKey(pid,k);
      };
      const onUp=ev=>{
        if(ev.pointerId!==pid)return;
        const prev=activeP.get(pid);
        if(prev){prev.classList.remove('on');H.noteOff('mb'+pid)}
        activeP.delete(pid);
        removeEventListener('pointermove',onMove);
        removeEventListener('pointerup',onUp);
        removeEventListener('pointercancel',onUp);
      };
      addEventListener('pointermove',onMove,{passive:false});
      addEventListener('pointerup',onUp);
      addEventListener('pointercancel',onUp);
    });

    // X/Y FX-platta
    const xy=host.querySelector('#mbXY');
    const setXY=e=>{const r=xy.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,1-(e.clientY-r.top)/r.height));
      xy.style.setProperty('--x',(x*100)+'%');xy.style.setProperty('--y',((1-y)*100)+'%');H.plattaXY(x,y,false,'i')};
    xy.addEventListener('pointerdown',e=>{e.preventDefault();xy.classList.add('on');try{xy.setPointerCapture(e.pointerId)}catch(_){}H.plattaHall(true,'i');setXY(e)});
    xy.addEventListener('pointermove',e=>{if(xy.classList.contains('on')){e.preventDefault();setXY(e)}});
    const relXY=()=>{if(!xy.classList.contains('on'))return;xy.classList.remove('on');H.plattaHall(false,'i');H.plattaXY(1,0,true,'i')};
    xy.addEventListener('pointerup',relXY);xy.addEventListener('pointercancel',relXY);

    host.querySelectorAll('[data-ms]').forEach(b=>{
      const d=+b.dataset.ms;
      b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');vib(6);H.plattaHall(true,'i');H.plattaStamma(d,'i')});
      const off=()=>{if(b.classList.contains('on')){b.classList.remove('on');H.plattaStamma(0,'i');H.plattaHall(false,'i')}};
      b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);
    });
  }

  host.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{if(window.PPSynt)PPSynt.selectTrack(+b.dataset.st);renderSpela()});
  host.querySelector('#mbRulBtn').onclick=()=>{spelaMode=spelaMode==='rulle'?'keys':'rulle';renderSpela()};
  host.querySelector('#mbFsBtn').onclick=()=>{if(window.PPFicksynt&&PPFicksynt.open)PPFicksynt.open()};
  host.querySelector('#mbSndPick').onclick=()=>openSh('sound');
  host.querySelector('#mbOctM').onclick=()=>{keyBase=Math.max(36,keyBase-12);renderSpela()};
  host.querySelector('#mbOctP').onclick=()=>{keyBase=Math.min(72,keyBase+12);renderSpela()};
}

/* ---------- VY 3: PADS (4×4 Koala-stil + Röstloop + drag-effekter) ---------- */
function renderPads(){
  resetPadFx();
  const host=root.querySelector('#mb-pads'), s=H.S(), c=PCOL[(padSp-4)%4];
  const info=window.PPSynt?.padInfo?PPSynt.padInfo(padSp):null;
  const spBtns=[4,5,6,7].map((idx,i)=>{
    const tr=s.synth?.tracks?.[idx], mic=tr?.module==='rostklipp';
    return `<button type="button" data-ps="${idx}" class="${idx===padSp?'on':''}">${mic?'🎤':''}${i+1}</button>`;
  }).join('');
  const pakNamn=info?info.bankName:'Paket';
  const curFx=PAD_FX.find(f=>f.id===padDragFx)||PAD_FX[0];
  const showEmpty=!!(info&&info.module==='rostklipp'&&!info.asset);
  const chokeOn=window.PPSynt?.padChoke?PPSynt.padChoke():true;
  const topBar=`<div class="mb-bar">
    <div class="mb-seg">${spBtns}</div>
    <span class="mb-sp"></span>
    <button type="button" class="mb-chip mb-padsrc" id="mbPadSrc">${esc(pakNamn)} ▾</button>
    ${showEmpty?'':`<button type="button" class="mb-chip mb-padfx-btn" id="mbPadDragFx" title="Håll in en pad och dra uppåt/åt sidan för X/Y-effekt">${curFx.label}</button><button type="button" class="mb-chip mb-padchk${chokeOn?' on':''}" id="mbPadChk" title="Kapa: ny pad klipper av förra ljudet (MPC-läge)" aria-pressed="${chokeOn}">✂</button>`}
    <button type="button" class="mb-chip" id="mbPadFx" aria-label="Effekter">🎛</button>
  </div>`;

  if(showEmpty){
    const rec=!!info.recBusy;
    const barBtns=[1,2,4].map(n=>`<button type="button" data-pbar="${n}" class="${info.recBars===n?'on':''}">${n} ${n>1?'takter':'takt'}</button>`).join('');
    host.innerHTML=topBar+`
      <div class="mb-pad-empty" style="--c:${c}">
        <button type="button" class="mb-prec${rec?' rec':''}" id="mbPadRec" aria-label="${rec?'Avbryt inspelning':'Spela in röstloop'}">
          <span>${rec?'■':'🎤'}</span>
        </button>
        <b>${rec?'Lyssnar / spelar in…':'Spela in röstloop'}</b>
        <p>${rec?'Prata, sjung eller beatboxa nu. Tryck igen för att avbryta.':'Sjung, prata eller beatboxa. Inspelningen delas automatiskt ut på padsen.'}</p>
        <div class="mb-seg mb-pbar-seg">${barBtns}</div>
        <button type="button" class="mb-pad-alt" id="mbPadAlt">Eller välj färdigt ljudpaket →</button>
      </div>`;
    host.querySelector('#mbPadRec').onclick=()=>{vib(12);if(window.PPSynt){PPSynt.selectTrack(padSp);PPSynt.recLoop(info.recBars)}};
    host.querySelectorAll('[data-pbar]').forEach(b=>b.onclick=()=>{vib(5);window.PPSynt?.setRecBars(+b.dataset.pbar)});
    host.querySelector('#mbPadAlt').onclick=()=>openSh('pad');
  }else{
    const rlBar=(info&&info.module==='rostklipp')?`<div class="mb-pad-rlbar">
      <button type="button" class="mb-chip${info.recBusy?' rec':''}" id="mbPadRec">${info.recBusy?'■ Avbryt':'🎤 Ny'}</button>
      <div class="mb-seg">${[4,8,16].map(n=>`<button type="button" data-pdel="${n}" class="${info.parts===n?'on':''}">${n}</button>`).join('')}</div>
      <span class="mb-sp"></span>
      <button type="button" class="mb-chip" id="mbPadLay">▶ I takt</button>
    </div>`:(info&&info.loading?`<div class="mb-pad-load">Laddar ${esc(pakNamn)}…</div>`:'');

    const pads=Array.from({length:16},(_,i)=>{
      const p=info?.pads?.[i]||{note:48+i,label:'Pad '+(i+1),empty:false};
      return `<button type="button" class="mb-pad${p.empty?' empty':''}" data-pi="${i}" style="--c:${c}"${p.empty?' disabled':''}><small>${i+1}</small><b>${esc(p.label)}</b></button>`;
    }).join('');

    const pLen=info?.len||1, pPit=info?.pitch||0, pSteps=info?.steps||[];
    if(padViewBar>=pLen)padViewBar=0;
    const hasSteps=pSteps.some(n=>n!==null&&n!==undefined);
    const lenBtns=[1,2,4].map(n=>`<button type="button" data-plen="${n}" class="${n===pLen?'on':''}">${n}t</button>`).join('');
    const barDots=pLen>1?`<div class="mb-pbars">${Array.from({length:pLen},(_,bi)=>`<button type="button" data-pvb="${bi}" class="${bi===padViewBar?'on':''}">${bi+1}</button>`).join('')}</div>`:'';
    const stepCells=Array.from({length:16},(_,k)=>{
      const gi=padViewBar*16+k, n=pSteps[gi], on=n!==null&&n!==undefined, pNum=on?((n-48)&15)+1:'';
      const g2=(k>=4&&k<8)||(k>=12);
      return `<button type="button" class="mb-pst${on?' on':''}${g2?' g2':''}${k===lastStep?' nu':''}" data-pst="${gi}" style="--c:${c}" aria-label="Steg ${gi+1}">${pNum}</button>`;
    }).join('');
    const mpcStrip=`<div class="mb-mpc">
      <div class="mb-mpc-row">
        <div class="mb-seg mb-mpc-len" title="Slingans längd i takter">${lenBtns}</div>
        ${barDots}
        <span class="mb-sp"></span>
        <div class="mb-ppit" title="Stäm hela pad-paketet i halvtoner">
          <button type="button" id="mbPitM" aria-label="Lägre tonhöjd">−</button>
          <button type="button" class="val${pPit?' on':''}" id="mbPit0" title="Nollställ tonhöjd">${pPit>0?'+':''}${pPit}st</button>
          <button type="button" id="mbPitP" aria-label="Högre tonhöjd">+</button>
        </div>
        <button type="button" class="mb-chip mb-ptm${hasSteps?' has':''}" id="mbPadClr" title="Töm inspelade steg på detta pad-spår" aria-label="Töm pad-spår">🗑</button>
      </div>
      <div class="mb-psteps">${stepCells}</div>
    </div>`;

    host.innerHTML=topBar+rlBar+`<div class="mb-pgrid-wrap"><div class="mb-pfx-hud" id="mbPfxHud" hidden><span id="mbPfxTxt"></span><div class="mb-pfx-bars"><i class="y"><em id="mbPfxY"></em></i><i class="x"><em id="mbPfxX"></em></i></div></div><div class="mb-pgrid">${pads}</div></div>`+mpcStrip;

    host.querySelectorAll('[data-plen]').forEach(b=>b.onclick=()=>{vib(5);window.PPSynt?.setPadLen?.(padSp,+b.dataset.plen)});
    host.querySelectorAll('[data-pvb]').forEach(b=>b.onclick=()=>{vib(4);padViewBar=+b.dataset.pvb;renderPads()});
    host.querySelector('#mbPitM').onclick=()=>{vib(5);window.PPSynt?.setPadPitch?.(padSp,pPit-1)};
    host.querySelector('#mbPitP').onclick=()=>{vib(5);window.PPSynt?.setPadPitch?.(padSp,pPit+1)};
    host.querySelector('#mbPit0').onclick=()=>{if(pPit){vib(5);window.PPSynt?.setPadPitch?.(padSp,0)}};
    host.querySelector('#mbPadClr').onclick=()=>{vib(8);window.PPSynt?.clearPadTrack?.(padSp)};
    host.querySelector('.mb-psteps').onclick=e=>{
      const b=e.target.closest('[data-pst]');if(!b)return;
      if(b.classList.contains('on')){vib(5);window.PPSynt?.clearPadStep?.(padSp,+b.dataset.pst)}
    };

    const fxBtn=host.querySelector('#mbPadDragFx');
    if(fxBtn)fxBtn.onclick=()=>{
      vib(6);
      const ix=PAD_FX.findIndex(f=>f.id===padDragFx);
      const next=PAD_FX[(ix+1)%PAD_FX.length];
      padDragFx=next.id;
      fxBtn.textContent=next.label;
      fxBtn.classList.add('pop');setTimeout(()=>fxBtn.classList.remove('pop'),160);
    };
    const chkBtn=host.querySelector('#mbPadChk');
    if(chkBtn)chkBtn.onclick=()=>{
      vib(6);
      const next=!(window.PPSynt?.padChoke?PPSynt.padChoke():true);
      window.PPSynt?.setPadChoke?.(next);
    };

    if(info&&info.module==='rostklipp'){
      host.querySelector('#mbPadRec').onclick=()=>{vib(12);if(window.PPSynt){PPSynt.selectTrack(padSp);PPSynt.recLoop(info.recBars)}};
      host.querySelectorAll('[data-pdel]').forEach(b=>b.onclick=()=>{vib(5);if(window.PPSynt){PPSynt.selectTrack(padSp);PPSynt.setParts(+b.dataset.pdel)}});
      host.querySelector('#mbPadLay').onclick=()=>{vib(8);if(window.PPSynt){PPSynt.selectTrack(padSp);PPSynt.layInBar()}};
    }
    const grid=host.querySelector('.mb-pgrid');
    const hud=host.querySelector('#mbPfxHud'), hudTxt=host.querySelector('#mbPfxTxt');
    const hudY=host.querySelector('#mbPfxY'), hudX=host.querySelector('#mbPfxX');
    const showHud=(txt,yPct,xNorm)=>{
      hud.hidden=false;hudTxt.textContent=txt;
      hudY.style.width=Math.round(Math.max(0,Math.min(100,yPct)))+'%';
      hudX.style.left=Math.round(50+Math.max(-1,Math.min(1,xNorm))*44)+'%';
    };
    const hideHud=()=>{if(!activePadFx.size)hud.hidden=true};
    const DEAD_Y=14, SPAN_Y=126, DEAD_X=14, SPAN_X=76;

    grid.addEventListener('pointerdown',e=>{
      const b=e.target.closest('[data-pi]');if(!b||b.disabled)return;e.preventDefault();
      const idx=+b.dataset.pi, pid=e.pointerId, vid='mp'+pid, mode=padDragFx;
      const sx=e.clientX, sy=e.clientY;
      let busUsed=false, lastSt=0, pitchUsed=false;
      vib(8);b.classList.add('hit');
      if(window.PPSynt&&PPSynt.selectedTrack()!==padSp)PPSynt.selectTrack(padSp);
      H.padOn(48+idx,vid);

      const move=ev=>{
        if(ev.pointerId!==pid)return;
        const dy=sy-ev.clientY, dx=ev.clientX-sx;
        const eko=dy>DEAD_Y?Math.min(1,(dy-DEAD_Y)/SPAN_Y):0;
        const xNorm=dx>DEAD_X?Math.min(1,(dx-DEAD_X)/SPAN_X):dx<-DEAD_X?Math.max(-1,(dx+DEAD_X)/SPAN_X):0;
        const anyY=eko>0, anyX=xNorm!==0;

        if(!anyY&&!anyX){
          if(pitchUsed){pitchUsed=false;H.padRate?.(vid,1)}
          if(busUsed){
            busUsed=false;lastSt=0;activePadFx.delete(pid);
            if(!activePadFx.size){H.plattaStamma(0,'p');H.plattaXY(1,0,true,'p');H.plattaHall(false,'p')}
          }
          b.classList.remove('fxon');b.style.setProperty('--fx','0%');
          hideHud();
          return;
        }

        const parts=[];
        if(anyY)parts.push('EKO '+Math.round(eko*100)+'%');
        const visAmt=Math.max(eko,Math.abs(xNorm));
        b.classList.add('fxon');b.style.setProperty('--fx',(visAmt*100)+'%');

        if(mode==='filter'){
          if(!busUsed){busUsed=true;activePadFx.add(pid);H.plattaHall(true,'p');vib(5)}
          let fx=1, fq=4;
          if(xNorm<0){fx=Math.max(.08,.80+xNorm*.72);fq=2.5+Math.abs(xNorm)*4.5;parts.push('MÖRK '+Math.round(-xNorm*100)+'%')}
          else if(xNorm>0){fx=.55+xNorm*.35;fq=4+xNorm*6;parts.push('WAH '+Math.round(xNorm*100)+'%')}
          H.plattaXY(fx,eko,false,'p',fq);
        }else if(mode==='pitch'){
          if(anyY){
            if(!busUsed){busUsed=true;activePadFx.add(pid);H.plattaHall(true,'p');vib(5)}
            H.plattaXY(1,eko,false,'p',4);
          }else if(busUsed){
            busUsed=false;activePadFx.delete(pid);
            if(!activePadFx.size){H.plattaXY(1,0,true,'p');H.plattaHall(false,'p')}
          }
          if(anyX){
            if(!pitchUsed){pitchUsed=true;vib(5)}
            const semi=xNorm*12;
            H.padRate?.(vid,Math.pow(2,semi/12));
            parts.push('PITCH '+(semi>=0?'+':'')+Math.round(semi)+' st');
          }else if(pitchUsed){
            pitchUsed=false;H.padRate?.(vid,1);
          }
        }else if(mode==='stamma'){
          if(!busUsed){busUsed=true;activePadFx.add(pid);H.plattaHall(true,'p');vib(5)}
          H.plattaXY(1,eko,false,'p',4);
          const m=dx<-18?1:dx>18?2:0;
          if(m!==lastSt){lastSt=m;H.plattaStamma(m,'p');if(m)vib(6)}
          if(m)parts.push('STAMMA '+(m===2?'1/16':'1/8'));
        }
        showHud(parts.join(' · '),eko*100,xNorm);
      };

      const off=ev=>{
        if(ev.pointerId!==pid)return;
        b.classList.remove('hit','fxon');b.style.removeProperty('--fx');
        H.padOff(vid);
        if(busUsed){
          activePadFx.delete(pid);
          if(!activePadFx.size){H.plattaStamma(0,'p');H.plattaXY(1,0,true,'p');H.plattaHall(false,'p')}
        }
        if(pitchUsed||busUsed)hideHud();
        removeEventListener('pointermove',move);
        removeEventListener('pointerup',off);
        removeEventListener('pointercancel',off);
      };
      addEventListener('pointermove',move);
      addEventListener('pointerup',off);
      addEventListener('pointercancel',off);
    });
  }

  host.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{padSp=+b.dataset.ps;if(window.PPSynt)PPSynt.selectTrack(padSp);renderPads()});
  host.querySelector('#mbPadSrc').onclick=()=>openSh('pad');
  host.querySelector('#mbPadFx').onclick=()=>{const eb=document.querySelector('[data-rkopen="pa"]');if(eb)eb.click()};
}

/* ---------- VY 4: LOOP (2×2 inbäddad Live-looper) ---------- */
function renderLoop(){
  const host=root.querySelector('#mb-loop'), lp=H.LP, rm=H.getRecMode();
  const cards=lp.map((l,i)=>{
    const c=LCOL[i], har=l.layers&&l.layers.length>0, rec=!!l.rec;
    return `<div class="mb-lch" style="--c:${c}">
      <div class="mb-lhead"><span>L${i+1}</span><small>${rec?'SPELAR IN':har?l.n+' takt'+(l.n>1?'er':''):'Tom'}</small></div>
      <button type="button" class="mb-lrec${rec?' rec':har?' har':''}${har&&H.playing()&&!l.mute?' play':''}" data-lr="${i}" aria-label="Spela in loop ${i+1}"></button>
      <div class="mb-lbtns">
        <button type="button" class="m${l.mute?' on':''}" data-lm="${i}">M</button>
        <button type="button" data-lb="${i}">${l.n}t</button>
        <button type="button" data-lx="${i}" aria-label="Töm loop">✕</button>
      </div>
    </div>`;
  }).join('');
  host.innerHTML=`<div class="mb-bar">
    <div class="mb-seg"><button type="button" data-lrm="hold" class="${rm==='hold'?'on':''}">Håll inne</button><button type="button" data-lrm="sync" class="${rm==='sync'?'on':''}">I takt</button></div>
    <span class="mb-sp"></span>
    <button type="button" class="mb-chip blue" id="mbLpFull">⛶ Helskärm</button>
  </div>
  <div class="mb-lgrid">${cards}</div>
  <div class="mb-lfx">
    <button type="button" data-lfx="st8">STAM<br>1/8</button>
    <button type="button" data-lfx="st16">STAM<br>1/16</button>
    <button type="button" data-lfx="tape">TAPE<br>STOP</button>
    <button type="button" data-lfx="filt">FILTER</button>
    <button type="button" data-lfx="echo">EKO</button>
  </div>`;

  host.querySelectorAll('[data-lrm]').forEach(b=>b.onclick=()=>{H.setRecMode(b.dataset.lrm);renderLoop()});
  host.querySelector('#mbLpFull').onclick=()=>{if(window.PPLoopLive)PPLoopLive.open()};
  host.querySelectorAll('[data-lr]').forEach(b=>{
    const i=+b.dataset.lr;
    b.addEventListener('pointerdown',e=>{e.preventDefault();vib(14);if(H.getRecMode()==='hold')H.holdStart(i);else H.clickRec(i);renderLoop()});
    const up=()=>{if(H.getRecMode()==='hold'){H.holdStop(i);renderLoop()}};
    b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
  });
  host.querySelectorAll('[data-lm]').forEach(b=>b.onclick=()=>{H.lpMute(+b.dataset.lm);renderLoop()});
  host.querySelectorAll('[data-lb]').forEach(b=>b.onclick=()=>{const i=+b.dataset.lb,ns=[1,2,4,8],cur=lp[i].n||2;H.lpBars(i,ns[(ns.indexOf(cur)+1)%ns.length]);renderLoop()});
  host.querySelectorAll('[data-lx]').forEach(b=>b.onclick=()=>{H.lpClear(+b.dataset.lx);renderLoop()});
  host.querySelectorAll('[data-lfx]').forEach(b=>{
    const k=b.dataset.lfx;
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');vib(6);H.liveFx(k,true)});
    const off=()=>{if(b.classList.contains('on')){b.classList.remove('on');H.liveFx(k,false)}};
    b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);
  });
}

/* ---------- VY 5: LÅT ---------- */
function renderLat(){
  const host=root.querySelector('#mb-lat'), s=H.S();
  const delar=(s.del&&s.del.length)?s.del.map((d,i)=>`<button type="button" class="mb-del" data-dl="${i}"><div><b>${esc(d[3]||'Del '+(i+1))}</b><small>Takt ${d[0]+1}–${d[0]+d[1]} (${d[1]} takter)</small></div><span class="mb-del-tag">Mönster ${MON[s.song[d[0]]>=0?s.song[d[0]]:0]}</span></button>`).join('')
    :`<div class="mb-del"><div><b>Ingen låt byggd än</b><small>Tryck på Snabbstart ovan så skapas en hel låt direkt!</small></div></div>`;
  host.innerHTML=`<div class="mb-lat-scroll">
    <button type="button" class="mb-hero-qs" id="mbLatQs"><div><b>✨ Snabbstart – skapa en hel låt</b><small>Dubstep, EDM, Trap, Lo-fi, House, Synthwave m.fl.</small></div><span>›</span></button>
    <div class="mb-delar">${delar}</div>
    <div class="mb-lat-act">
      <button type="button" id="mbLatMode" class="${s.songOn?'on':''}">${s.songOn?'Spelar: Hela låten':'Spelar: Mönster '+MON[s.cur||0]}</button>
      <button type="button" id="mbLatLoop" class="${s.loop?'on':''}">🔁 Slinga: ${s.loop?'På':'Av'}</button>
      <button type="button" id="mbLatMp3">⬇ Ladda ner MP3</button>
      <button type="button" id="mbLatDela">🔗 Dela länk</button>
    </div>
  </div>`;
  host.querySelector('#mbLatQs').onclick=()=>openSh('qs');
  host.querySelector('#mbLatMode').onclick=()=>{H.toggleSongOn();renderLat();syncTop()};
  host.querySelector('#mbLatLoop').onclick=()=>{s.loop=!s.loop;H.changed();renderLat()};
  host.querySelector('#mbLatMp3').onclick=()=>{const b=document.getElementById('bTopMp3');if(b)b.click()};
  host.querySelector('#mbLatDela').onclick=()=>{const b=document.getElementById('bDela');if(b)b.click()};
}

/* ---------- BOTTOM SHEETS ---------- */
function closeSh(){openSheet=null;if(bd)bd.hidden=true}
function openSh(kind){
  openSheet=kind;bd.hidden=false;const s=H.S();
  const head=t=>`<div class="mb-sh-head"><b>${t}</b><button type="button" class="mb-sh-x" id="mbShX" aria-label="Stäng">✕</button></div>`;
  if(kind==='qs'){
    const cards=H.genrer.map(g=>`<button type="button" class="mb-sh-card" data-gq="${esc(g.id)}">${esc(g.namn)}<small>${g.bpm} BPM</small></button>`).join('');
    sheet.innerHTML=head('✨ Snabbstart – välj stil')+`<div class="mb-sh-grid">${cards}<button type="button" class="mb-sh-card" data-gq="slump">🎲 Slumpa stil<small>Överraskning</small></button></div>`;
    sheet.querySelectorAll('[data-gq]').forEach(b=>b.onclick=()=>{vib(10);H.gorLat(b.dataset.gq);closeSh();render()});
  }else if(kind==='bpm'){
    sheet.innerHTML=head('Tempo (BPM)')+`
      <div class="mb-bpm-big" id="mbBpmVal">${s.bpm}</div>
      <input type="range" class="mb-bpm-rng" id="mbBpmRng" min="60" max="180" value="${s.bpm}">
      <div class="mb-bpm-btns"><button type="button" data-bd="-5">−5</button><button type="button" data-bd="-1">−1</button><button type="button" data-bd="1">+1</button><button type="button" data-bd="5">+5</button></div>
      <button type="button" class="mb-tap" id="mbTap">TAP TEMPO</button>`;
    const upd=v=>{s.bpm=Math.max(60,Math.min(180,Math.round(v)));sheet.querySelector('#mbBpmVal').textContent=s.bpm;sheet.querySelector('#mbBpmRng').value=s.bpm;H.changed();syncTop()};
    sheet.querySelector('#mbBpmRng').oninput=e=>upd(+e.target.value);
    sheet.querySelectorAll('[data-bd]').forEach(b=>b.onclick=()=>{vib(5);upd(s.bpm+(+b.dataset.bd))});
    sheet.querySelector('#mbTap').onclick=()=>{
      vib(8);const now=performance.now();tapT=tapT.filter(t=>now-t<2000);tapT.push(now);
      if(tapT.length>=2){const avg=(tapT[tapT.length-1]-tapT[0])/(tapT.length-1);upd(60000/avg)}
    };
  }else if(kind==='pat'){
    const btns=MON.map((m,i)=>`<button type="button" class="mb-sh-pill${s.cur===i?' on':''}" data-mp="${i}" style="flex:1 0 21%">${m}</button>`).join('');
    sheet.innerHTML=head('Mönster & Uppspelning')+`
      <div class="mb-sh-sec">Välj mönster</div>
      <div class="mb-sh-row">${btns}</div>
      <div class="mb-sh-sec">Spela</div>
      <div class="mb-sh-row">
        <button type="button" class="mb-sh-pill${!s.songOn?' on':''}" id="mbPM0" style="flex:1">Valt mönster</button>
        <button type="button" class="mb-sh-pill${s.songOn?' on':''}" id="mbPM1" style="flex:1">Hela låten</button>
      </div>`;
    sheet.querySelectorAll('[data-mp]').forEach(b=>b.onclick=()=>{H.setPat(+b.dataset.mp);closeSh();render()});
    sheet.querySelector('#mbPM0').onclick=()=>{if(s.songOn)H.toggleSongOn();closeSh();render()};
    sheet.querySelector('#mbPM1').onclick=()=>{if(!s.songOn)H.toggleSongOn();closeSh();render()};
  }else if(kind==='pad'){
    const info=window.PPSynt?.padInfo?PPSynt.padInfo(padSp):null;
    const isRl=info?.module==='rostklipp';
    const banks=(info?.banks||[]).map(b=>`<button type="button" class="mb-sh-card${!isRl&&info?.bank===b.id?' on':''}" data-psrc="bank:${esc(b.id)}">${esc(b.name)}<small>16 färdiga ljud</small></button>`).join('');
    sheet.innerHTML=head('Välj ljud för pad-spår '+(padSp-3))+`
      <div class="mb-sh-sec">Spela in själv</div>
      <div class="mb-sh-grid" style="grid-template-columns:1fr"><button type="button" class="mb-sh-card${isRl?' on':''}" data-psrc="rostklipp">🎤 Röstloop<small>Spela in röst/ljud → delas automatiskt på padsen</small></button></div>
      <div class="mb-sh-sec">Färdiga ljudpaket</div>
      <div class="mb-sh-grid">${banks}</div>`;
    sheet.querySelectorAll('[data-psrc]').forEach(b=>b.onclick=()=>{vib(6);window.PPSynt?.setPadSource(padSp,b.dataset.psrc);closeSh();renderPads()});
  }else if(kind==='sound'){
    const list=(window.PPSyntLjud?PPSyntLjud.sounds:[]).filter(x=>x.module!=='samplepaket'&&x.module!=='rostklipp');
    const trIdx=window.PPSynt?PPSynt.selectedTrack():1, curId=s.synth?.tracks?.[trIdx]?.soundId;
    const cards=list.map(x=>`<button type="button" class="mb-sh-card${x.id===curId?' on':''}" data-sid="${esc(x.id)}">${esc(x.name)}<small>${esc(x.category)}</small></button>`).join('');
    sheet.innerHTML=head('Välj instrument / kassett')+`<div class="mb-sh-grid">${cards}</div>`;
    sheet.querySelectorAll('[data-sid]').forEach(b=>b.onclick=()=>{H.setSound(trIdx,b.dataset.sid);vib(6);closeSh();renderSpela()});
  }else if(kind==='mer'){
    const tons=TON.map((t,i)=>`<button type="button" class="mb-sh-pill${s.key===i?' on':''}" data-tk="${i}">${t}</button>`).join('');
    const scs=['Glad','Lugn','Mystisk'].map((n,i)=>`<button type="button" class="mb-sh-pill${s.scale===i?' on':''}" data-ts="${i}">${n}</button>`).join('');
    sheet.innerHTML=head('Studio & Inställningar')+`
      <div class="mb-sh-sec">Tonart</div><div class="mb-sh-row">${tons}</div>
      <div class="mb-sh-sec">Känsla / Skala</div><div class="mb-sh-row">${scs}</div>
      <div class="mb-sh-sec">🖐 Spela med händerna</div>
      <div class="mb-sh-grid">
        <button type="button" class="mb-sh-card" id="mbMLuftGitarr">🎸 Luftgitarr<small>Strängar & gnistor</small></button>
        <button type="button" class="mb-sh-card" id="mbMRitPiano">🎨 Ritpiano<small>Rita toner i luften</small></button>
        <button type="button" class="mb-sh-card" id="mbMGestSynt">🙌 Gestsynt<small>2-hands ackord</small></button>
      </div>
      <div class="mb-sh-sec">Verktyg</div>
      <div class="mb-sh-grid">
        <button type="button" class="mb-sh-card" id="mbMMix">🎚️ Mixer<small>Volym & EQ</small></button>
        <button type="button" class="mb-sh-card" id="mbMUndo">↶ Ångra<small>Senaste steget</small></button>
        <button type="button" class="mb-sh-card" id="mbMSpara">💾 Spara<small>I webbläsaren</small></button>
        <button type="button" class="mb-sh-card" id="mbMMp3">⬇ Ladda ner MP3<small>Exportera ljudfil</small></button>
        <button type="button" class="mb-sh-card" id="mbMDela">🔗 Dela länk<small>Kopiera adress</small></button>
        <button type="button" class="mb-sh-card" id="mbMDator">🖥 Datorvy<small>Full studio-panel</small></button>
      </div>`;
    sheet.querySelectorAll('[data-tk]').forEach(b=>b.onclick=()=>{s.key=+b.dataset.tk;H.changed();openSh('mer')});
    sheet.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>{s.scale=+b.dataset.ts;H.changed();openSh('mer')});
    sheet.querySelector('#mbMLuftGitarr').onclick=()=>{closeSh();window.PPSyntHand?PPSyntHand.valj('luftgitarr'):window.PPLuftGitarr?.open()};
    sheet.querySelector('#mbMRitPiano').onclick=()=>{closeSh();window.PPSyntHand?PPSyntHand.valj('ritpiano'):window.PPRitPiano?.open()};
    sheet.querySelector('#mbMGestSynt').onclick=()=>{closeSh();window.PPSyntHand?PPSyntHand.valj('gestsynt'):window.PPGestSynt?.open()};
    sheet.querySelector('#mbMMix').onclick=()=>{closeSh();document.getElementById('bMixer')?.click()};
    sheet.querySelector('#mbMUndo').onclick=()=>{document.getElementById('bUndo')?.click();closeSh();render()};
    sheet.querySelector('#mbMSpara').onclick=()=>{document.getElementById('bTopSpara')?.click();closeSh()};
    sheet.querySelector('#mbMMp3').onclick=()=>{document.getElementById('bTopMp3')?.click();closeSh()};
    sheet.querySelector('#mbMDela').onclick=()=>{document.getElementById('bDela')?.click();closeSh()};
    sheet.querySelector('#mbMDator').onclick=()=>{try{sessionStorage.setItem('ml-vy-pref','dator')}catch(_){}closeSh();sattLage(false)};
  }
  sheet.querySelector('#mbShX').onclick=closeSh;
}

function syncPadSteps(){
  if(!aktiv||!root||vy!=='pads')return;
  const info=window.PPSynt?.padInfo?PPSynt.padInfo(padSp):null;
  const stWrap=root.querySelector('.mb-psteps');if(!info||!stWrap)return;
  const pSteps=info.steps||[], cells=stWrap.querySelectorAll('.mb-pst');
  for(let k=0;k<16;k++){
    const gi=padViewBar*16+k, n=pSteps[gi], on=n!==null&&n!==undefined;
    if(cells[k]){cells[k].classList.toggle('on',on);cells[k].textContent=on?((n-48)&15)+1:'';cells[k].dataset.pst=gi}
  }
  const clr=root.querySelector('#mbPadClr');
  if(clr)clr.classList.toggle('has',pSteps.some(n=>n!==null&&n!==undefined));
}

function render(){
  if(!aktiv||!root)return;
  syncTop();
  if(vy==='trummor')renderTrummor();
  else if(vy==='spela')renderSpela();
  else if(vy==='pads')renderPads();
  else if(vy==='loop')renderLoop();
  else if(vy==='lat')renderLat();
}

function markStep(k,barTxt){
  if(!aktiv||!root)return;
  lastStep=k;
  const tv=root.querySelector('#mbTakt');if(tv&&barTxt)tv.textContent=barTxt.replace(/\s+/g,'');
  if(vy==='trummor'&&drumMode==='steg'){
    root.querySelectorAll('.mb-step.nu').forEach(b=>b.classList.remove('nu'));
    const el=root.querySelector(`.mb-step[data-ds="${k}"]`);if(el)el.classList.add('nu');
  }else if(vy==='spela'&&spelaMode==='rulle'){
    root.querySelectorAll('.mb-rcell.nu').forEach(b=>b.classList.remove('nu'));
    root.querySelectorAll(`.mb-rcell[data-rk="${k}"]`).forEach(b=>b.classList.add('nu'));
  }else if(vy==='pads'){
    const stWrap=root.querySelector('.mb-psteps');
    if(stWrap){
      stWrap.querySelectorAll('.mb-pst.nu').forEach(b=>b.classList.remove('nu'));
      const cells=stWrap.querySelectorAll('.mb-pst');
      if(cells[k])cells[k].classList.add('nu');
    }
  }
}

window.PPMobil={
  mount(host){
    H=host;bygg();
    // Lägg in "📱 Mobilvy"-knapp i datorns MER-panel så man kan växla tillbaka
    const visaEl=document.getElementById('ldVisa');
    if(visaEl&&!document.getElementById('bMobVy')){
      const g=document.createElement('div');g.className='grupp';
      g.innerHTML='<button class="lilla" id="bMobVy" type="button">📱 MOBILVY</button><span class="l">Layout</span>';
      visaEl.appendChild(g);
      g.querySelector('#bMobVy').onclick=()=>{try{sessionStorage.setItem('ml-vy-pref','mobil')}catch(_){}document.getElementById('merpan').hidden=true;document.getElementById('ldbd').hidden=true;sattLage(true)};
    }
    const upd=()=>sattLage(villMobil());
    mq.addEventListener('change',upd);
    mqLand.addEventListener('change',()=>{if(aktiv&&vy==='spela')renderSpela()});
    upd();
  },
  sync(){if(aktiv)render()},
  syncPads(){if(aktiv&&vy==='pads')renderPads()},
  syncPadSteps,
  step:markStep,
  active:()=>aktiv
};
})();

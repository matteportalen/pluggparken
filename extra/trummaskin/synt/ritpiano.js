/* 🎨 RITPIANO (rita toner i luften i helskärm) för Musiklabbet (dec 2026):
   Spegelvänd helskärmskamera som pianorulle. En svepande playhead-linje loopar i Musiklabbets BPM
   (och synkar exakt om beatet spelar). Nyp tumme + pekfinger (eller dra med mus/finger) för att
   rita glödande linjer i luften; när playhead korsar linjerna spelas tonerna polyfoniskt.
   Allt körs lokalt via /lib/mediapipe (numHands: 1). Ingen bild sparas eller skickas. */
(()=>{'use strict';
const LIB='/lib/mediapipe';
const KEYS=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const SCALES=[
  {id:'pent',n:'Pentatonisk',iv:[0,2,4,7,9]},
  {id:'dur',n:'Dur',iv:[0,2,4,5,7,9,11]},
  {id:'moll',n:'Moll',iv:[0,2,3,5,7,8,10]},
  {id:'krom',n:'Kromatisk',iv:[0,1,2,3,4,5,6,7,8,9,10,11]}
];
const SOUNDS=[
  {id:'ep',n:'Elpiano',type:'triangle',type2:'sine',det:3,cut:3600,att:.012,rel:.34,retrig:false,pluck:false},
  {id:'warm',n:'Varm synt',type:'sawtooth',type2:'sawtooth',det:8,cut:2100,att:.028,rel:.36,retrig:false,pluck:false},
  {id:'bell',n:'Klocka',type:'sine',type2:'triangle',det:2,cut:6400,att:.006,rel:.58,retrig:true,pluck:true},
  {id:'pluck',n:'Pluck',type:'sawtooth',type2:'triangle',det:6,cut:3400,att:.005,rel:.24,retrig:true,pluck:true},
  {id:'arkad',n:'Arkad 8-bit',type:'square',type2:'square',det:5,cut:3200,att:.008,rel:.2,retrig:false,pluck:false},
  {id:'pad',n:'Drömpad',type:'sawtooth',type2:'triangle',det:14,cut:1500,att:.12,rel:.65,retrig:false,pluck:false}
];
const MOBIL=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent);

// Nyp-trösklar (aspect-korrigerade, med hysteres och 2-bilders start/släpp-bekräftelse)
const NYP_PA=.30,NYP_AV=.44,NYP_IN_BILDER=2,SLAPP_BILDER=2,MAX_VOICES=8;
const MARGIN_L=56,MARGIN_R=16,MARGIN_T=72,MARGIN_B=68;

let ov=null,vid=null,cvs=null,isOpen=false;
let keyIdx=0,scaleIdx=0,sndIdx=0,bars=2,glideMode=false,playing=true;
let lm=null,laddar=null,strom=null,raf=0,senast=-1,tvingaCPU=false,felN=0,camOk=false;

// Ritade streck: varje streck = {id, pts:[{x,y}]} där x,y är normaliserade [0..1] i notytan
let strokes=[],nextStrokeId=1,curHandStroke=null,curPtrStroke=null,activePtrId=null;
let handPinch=false,pinchInFrames=0,releaseFrames=0,handPt=null,handSeenTs=0;
let smoothX=0,smoothY=0,hasSmooth=false;

// Playhead + visuella träffpulser
let phase=0,prevPhase=0,lastFrameTs=0,pulses=[],activeHits=[];

// Ljudmotor (polyfonisk med delad eko-rymd)
let ac=null,bus=null,filt=null,delay=null,delayFb=null,delayWet=null,ana=null,anaBuf=null;
const voices=new Map(); // voiceKey -> {o1,o2,g,f,midi,freq,strokeId,y,lastTs}

function api(){return window.MPTrummaskin||{}}
function handApi(){return (window.MPTrummaskin&&window.MPTrummaskin.hand)||{}}
function getBpm(){const b=api().S&&api().S.bpm;return (typeof b==='number'&&b>=40&&b<=240)?b:100}
function loopDurSec(){return (240/getBpm())*bars}

/* ---------- Skala & tonhöjd ---------- */
function buildNotes(){
  const iv=SCALES[scaleIdx].iv;
  const base=48+keyIdx; // C3..B3 + 2 oktaver upp
  const out=[];
  for(let oct=0;oct<2;oct++){
    for(const s of iv){
      const m=base+oct*12+s;
      out.push({midi:m,name:midiName(m),root:s===0});
    }
  }
  out.push({midi:base+24,name:midiName(base+24),root:true});
  return out;
}
function midiName(m){
  const nm=KEYS[((m%12)+12)%12];
  const oct=Math.floor(m/12)-1;
  return nm+oct;
}
function yToPitch(y,notes){
  const cy=Math.max(0,Math.min(1,y));
  const inv=1-cy; // 0 = längst ner, 1 = högst upp
  const lo=notes[0].midi,hi=notes[notes.length-1].midi;
  if(glideMode){
    const mf=lo+inv*(hi-lo);
    const freq=440*Math.pow(2,(mf-69)/12);
    return{midi:Math.round(mf),freq,name:midiName(Math.round(mf)),snapY:cy};
  }
  const idx=Math.max(0,Math.min(notes.length-1,Math.round(inv*(notes.length-1))));
  const n=notes[idx];
  const freq=440*Math.pow(2,(n.midi-69)/12);
  const snapY=1-idx/(notes.length-1);
  return{midi:n.midi,freq,name:n.name,snapY};
}

/* ---------- Ljudmotor ---------- */
function ensureAudio(){
  const m=api();
  if(m.hand&&m.hand.startaLjud)m.hand.startaLjud();
  const c=m.ctx;
  if(!c)return null;
  if(c.state==='suspended'){try{c.resume()}catch(_){}}
  if(ac===c&&bus)return c;
  ac=c;
  filt=c.createBiquadFilter();filt.type='lowpass';filt.frequency.value=4800;filt.Q.value=.7;
  bus=c.createGain();bus.gain.value=.34;

  // Mjukt tempo-synkat eko för fyllig rymd
  delay=c.createDelay(2.0);delay.delayTime.value=Math.min(1.5,(60/getBpm())*.75);
  delayFb=c.createGain();delayFb.gain.value=.28;
  delayWet=c.createGain();delayWet.gain.value=.24;
  const df=c.createBiquadFilter();df.type='lowpass';df.frequency.value=2600;
  bus.connect(delay);delay.connect(df);df.connect(delayFb);delayFb.connect(delay);df.connect(delayWet);

  ana=c.createAnalyser();ana.fftSize=128;anaBuf=new Uint8Array(ana.frequencyBinCount);
  filt.connect(bus);
  bus.connect(ana);delayWet.connect(ana);
  ana.connect(m.master||c.destination);
  return c;
}

function updateDelayTime(){
  if(!delay||!ac)return;
  const dt=Math.min(1.5,(60/getBpm())*.75);
  delay.delayTime.setTargetAtTime(dt,ac.currentTime,.08);
}

function startVoice(key,pitch,strokeId,y){
  const c=ensureAudio();if(!c)return;
  if(voices.size>=MAX_VOICES){
    // Stjäl äldsta rösten så det aldrig hackar eller distar
    let oldestK=null,oldestT=Infinity;
    for(const [k,v] of voices){if(v.startTs<oldestT){oldestT=v.startTs;oldestK=k}}
    if(oldestK!=null)stopVoice(oldestK,.05);
  }
  const snd=SOUNDS[sndIdx]||SOUNDS[0];
  const now=c.currentTime+.005;
  const o1=c.createOscillator(),o2=c.createOscillator();
  const vf=c.createBiquadFilter(),g=c.createGain();
  o1.type=snd.type;o2.type=snd.type2||snd.type;
  o1.frequency.setValueAtTime(pitch.freq,now);
  o2.frequency.setValueAtTime(snd.id==='bell'?pitch.freq*2:pitch.freq,now);
  if(snd.det){o1.detune.setValueAtTime(-snd.det,now);o2.detune.setValueAtTime(snd.det,now)}

  vf.type='lowpass';vf.Q.value=snd.pluck?2.2:1.0;
  if(snd.pluck){
    vf.frequency.setValueAtTime(Math.min(9000,snd.cut*2.2),now);
    vf.frequency.exponentialRampToValueAtTime(Math.max(420,snd.cut*.38),now+.24);
  }else{
    vf.frequency.setValueAtTime(snd.cut,now);
  }

  const pk=snd.id==='pad'?.19:snd.id==='arkad'?.13:.2;
  g.gain.setValueAtTime(.0001,now);
  g.gain.exponentialRampToValueAtTime(pk,now+snd.att);
  if(snd.pluck){
    g.gain.exponentialRampToValueAtTime(pk*.32,now+snd.att+.22);
  }

  o1.connect(vf);o2.connect(vf);vf.connect(g);g.connect(filt);
  o1.start(now);o2.start(now);
  voices.set(key,{o1,o2,vf,g,midi:pitch.midi,freq:pitch.freq,strokeId,y,startTs:performance.now(),sndId:snd.id});
}

function updateVoice(key,pitch,y){
  const v=voices.get(key);if(!v||!ac)return;
  const snd=SOUNDS[sndIdx]||SOUNDS[0];
  const now=ac.currentTime;
  if(!glideMode&&v.midi!==pitch.midi&&snd.retrig){
    // Percussiva ljud (Klocka, Pluck) får ett mjukt nytt anslag när kurvan byter ton
    stopVoice(key,.08);
    startVoice(key,pitch,v.strokeId,y);
    return;
  }
  const tau=glideMode?.022:.014;
  v.o1.frequency.setTargetAtTime(pitch.freq,now,tau);
  v.o2.frequency.setTargetAtTime(snd.id==='bell'?pitch.freq*2:pitch.freq,now,tau);
  v.midi=pitch.midi;v.freq=pitch.freq;v.y=y;
}

function stopVoice(key,relOverride){
  const v=voices.get(key);if(!v)return;
  voices.delete(key);
  if(!ac)return;
  const snd=SOUNDS[sndIdx]||SOUNDS[0];
  const rel=relOverride!=null?relOverride:snd.rel;
  const now=ac.currentTime;
  try{
    v.g.gain.cancelScheduledValues(now);
    v.g.gain.setValueAtTime(Math.max(.0001,v.g.gain.value),now);
    v.g.gain.exponentialRampToValueAtTime(.0001,now+rel);
    v.o1.stop(now+rel+.04);
    v.o2.stop(now+rel+.04);
  }catch(_){}
}

function stopAllVoices(rel){
  for(const k of Array.from(voices.keys()))stopVoice(k,rel??.12);
}

/* ---------- Korsningar mellan playhead och ritade streck ---------- */
function findIntersections(u,notes){
  const hits=[];
  for(const st of strokes){
    const pts=st.pts;
    if(!pts.length)continue;
    if(pts.length===1){
      if(Math.abs(pts[0].x-u)<.012){
        const p=yToPitch(pts[0].y,notes);
        hits.push({strokeId:st.id,x:u,y:pts[0].y,pitch:p});
      }
      continue;
    }
    const localYs=[];
    for(let i=0;i<pts.length-1;i++){
      const a=pts[i],b=pts[i+1];
      const minX=Math.min(a.x,b.x),maxX=Math.max(a.x,b.x);
      if(u>=minX&&u<=maxX){
        const dx=b.x-a.x;
        let y;
        if(Math.abs(dx)<1e-5){y=(a.y+b.y)*.5}
        else{const t=(u-a.x)/dx;y=a.y+t*(b.y-a.y)}
        // Undvik dubbla träffar på exakt samma punkt (delat hörn mellan segment)
        if(!localYs.some(ly=>Math.abs(ly-y)<.025)){
          localYs.push(y);
          hits.push({strokeId:st.id,x:u,y,pitch:yToPitch(y,notes)});
        }
      }
    }
  }
  return hits;
}

function syncVoicesWithHits(hits,wrapped){
  if(wrapped){
    // Nytt varv: släpp hållna röster så nya toner får ett fräscht anslag vid varvstart
    stopAllVoices(.1);
  }
  const usedKeys=new Set();
  const unmatched=[];

  // Matcha varje träff mot befintlig röst på samma streck med närmaste y
  for(const h of hits){
    let bestK=null,bestD=.16;
    for(const [k,v] of voices){
      if(usedKeys.has(k)||v.strokeId!==h.strokeId)continue;
      const d=Math.abs(v.y-h.y);
      if(d<bestD){bestD=d;bestK=k}
    }
    if(bestK!=null){
      usedKeys.add(bestK);
      updateVoice(bestK,h.pitch,h.y);
    }else{
      unmatched.push(h);
    }
  }

  // Stoppa röster som playhead har lämnat
  for(const k of Array.from(voices.keys())){
    if(!usedKeys.has(k))stopVoice(k);
  }

  // Starta nya röster för nya korsningar
  for(const h of unmatched){
    const key=h.strokeId+':'+Math.round(h.y*1000)+':'+Math.random().toString(36).slice(2,6);
    startVoice(key,h.pitch,h.strokeId,h.y);
    pulses.push({x:h.x,y:h.y,t:0,name:h.pitch.name});
  }
}

/* ---------- UI ---------- */
function buildUI(){
  if(ov)return;
  ov=document.createElement('div');
  ov.className='rp-ov';ov.id='pp-ritpiano';ov.hidden=true;
  ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Ritpiano i helskärm');
  ov.innerHTML=`
    <video class="rp-vid" id="rpVid" playsinline muted></video>
    <div class="rp-shade"></div>
    <canvas class="rp-cvs" id="rpCvs"></canvas>

    <div class="rp-top">
      <div class="rp-bar">
        <button type="button" class="rp-btn on" id="rpPlay" aria-pressed="true" title="Starta eller pausa playhead">⏸ Pausa</button>
        <button type="button" class="rp-btn beat" id="rpBeat" aria-pressed="false" title="Starta eller stoppa Musiklabbets beat">🥁 Beat</button>
        <span class="rp-sep" aria-hidden="true"></span>
        <select class="rp-sel" id="rpKey" aria-label="Tonart">${KEYS.map((k,i)=>`<option value="${i}">${k}</option>`).join('')}</select>
        <select class="rp-sel" id="rpScale" aria-label="Skala">${SCALES.map((s,i)=>`<option value="${i}">${s.n}</option>`).join('')}</select>
        <button type="button" class="rp-btn mode" id="rpGlide" aria-pressed="false" title="Växla mellan ren skala och steglöst glid">Snäpp</button>
        <select class="rp-sel" id="rpSnd" aria-label="Ljud">${SOUNDS.map((s,i)=>`<option value="${i}">${s.n}</option>`).join('')}</select>
        <button type="button" class="rp-btn" id="rpBars" title="Byt längd på loopen">2 takter</button>
        <span class="rp-sep" aria-hidden="true"></span>
        <button type="button" class="rp-btn" id="rpUndo" title="Ångra senaste strecket" disabled>↶<span class="rp-lbl"> Ångra</span></button>
        <button type="button" class="rp-btn danger" id="rpClear" title="Rensa alla streck" disabled>🗑<span class="rp-lbl"> Rensa</span></button>
      </div>
      <div class="rp-topright">
        <div class="rp-meter" id="rpMeter" aria-hidden="true">${Array.from({length:7},(_,i)=>`<i class="${i>=5?'hi':''}"></i>`).join('')}</div>
        <button type="button" class="rp-x" id="rpClose" aria-label="Stäng ritpiano (Esc)">✕</button>
      </div>
    </div>

    <div class="rp-hud">
      <div class="rp-notes" id="rpNotes"></div>
      <div class="rp-tip" id="rpTip"><b>🤏 Nyp tumme + pekfinger</b> för att rita · eller dra med mus/finger</div>
    </div>

    <div class="rp-msg" id="rpMsg" hidden></div>
  `;
  document.body.appendChild(ov);
  vid=ov.querySelector('#rpVid');
  cvs=ov.querySelector('#rpCvs');

  ov.querySelector('#rpClose').onclick=close;
  ov.querySelector('#rpPlay').onclick=()=>{
    ensureAudio();
    playing=!playing;
    if(!playing)stopAllVoices(.1);
    syncButtons();
  };
  ov.querySelector('#rpBeat').onclick=()=>{
    ensureAudio();
    const bs=handApi().beatSync?.();
    if(!bs)return;
    if(bs.playing)bs.stop();
    else{bs.start();playing=true;}
    syncButtons();
  };
  ov.querySelector('#rpKey').onchange=e=>{keyIdx=+e.target.value;e.target.blur()};
  ov.querySelector('#rpScale').onchange=e=>{scaleIdx=+e.target.value;e.target.blur()};
  ov.querySelector('#rpSnd').onchange=e=>{sndIdx=+e.target.value;stopAllVoices(.08);e.target.blur()};
  ov.querySelector('#rpGlide').onclick=()=>{
    glideMode=!glideMode;
    syncButtons();
  };
  ov.querySelector('#rpBars').onclick=()=>{
    bars=bars===2?1:2;
    syncButtons();
  };
  ov.querySelector('#rpUndo').onclick=()=>{
    if(!strokes.length)return;
    const rem=strokes.pop();
    for(const [k,v] of Array.from(voices.entries())){if(v.strokeId===rem.id)stopVoice(k,.06)}
    syncButtons();
  };
  ov.querySelector('#rpClear').onclick=()=>{
    strokes=[];curHandStroke=null;curPtrStroke=null;pulses=[];
    stopAllVoices(.08);
    syncButtons();
  };

  // Mus/pek-ritning direkt på canvasen (alltid tillgängligt som komplement/reserv)
  cvs.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.pointerType==='mouse')return;
    ensureAudio();
    const pt=screenToGrid(e.clientX,e.clientY);
    if(!pt)return;
    activePtrId=e.pointerId;
    cvs.setPointerCapture(e.pointerId);
    curPtrStroke={id:nextStrokeId++,pts:[pt]};
    strokes.push(curPtrStroke);
    syncButtons();
    e.preventDefault();
  });
  cvs.addEventListener('pointermove',e=>{
    if(!curPtrStroke||e.pointerId!==activePtrId)return;
    const pt=screenToGrid(e.clientX,e.clientY);
    if(!pt)return;
    addPoint(curPtrStroke,pt);
    e.preventDefault();
  });
  const endPtr=e=>{
    if(e.pointerId!==activePtrId)return;
    curPtrStroke=null;activePtrId=null;
  };
  cvs.addEventListener('pointerup',endPtr);
  cvs.addEventListener('pointercancel',endPtr);

  document.addEventListener('keydown',e=>{
    if(!isOpen)return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}
    else if(e.key===' '&&!e.target.closest('select,button')){e.preventDefault();ov.querySelector('#rpPlay').click();}
    else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();ov.querySelector('#rpUndo').click();}
  },true);

  syncButtons();
}

function syncButtons(){
  if(!ov)return;
  const pBtn=ov.querySelector('#rpPlay');
  pBtn.textContent=playing?'⏸ Pausa':'▶ Spela';
  pBtn.classList.toggle('on',playing);
  pBtn.setAttribute('aria-pressed',String(playing));

  const bs=handApi().beatSync?.();
  const bBtn=ov.querySelector('#rpBeat');
  if(bs){
    bBtn.hidden=false;
    bBtn.classList.toggle('on',!!bs.playing);
    bBtn.setAttribute('aria-pressed',String(!!bs.playing));
    bBtn.textContent=bs.playing?'🥁 Beat PÅ':'🥁 Beat';
  }else{
    bBtn.hidden=true;
  }

  const gBtn=ov.querySelector('#rpGlide');
  gBtn.textContent=glideMode?'〜 Glid':'♯ Snäpp';
  gBtn.classList.toggle('on',glideMode);
  gBtn.setAttribute('aria-pressed',String(glideMode));

  ov.querySelector('#rpBars').textContent=bars===1?'1 takt':'2 takter';
  ov.querySelector('#rpUndo').disabled=!strokes.length;
  ov.querySelector('#rpClear').disabled=!strokes.length;
}

function gridRect(){
  const W=innerWidth,H=innerHeight;
  const ml=W<520?42:MARGIN_L,mr=W<520?10:MARGIN_R;
  const bar=ov&&ov.querySelector('.rp-bar');
  const barB=bar?bar.getBoundingClientRect().bottom:0;
  const mt=Math.max(W<520?84:MARGIN_T,barB?Math.ceil(barB)+14:0);
  const mb=W<520?76:MARGIN_B;
  return{x:ml,y:mt,w:Math.max(80,W-ml-mr),h:Math.max(120,H-mt-mb),W,H};
}

function screenToGrid(cx,cy){
  const r=gridRect();
  const x=(cx-r.x)/r.w,y=(cy-r.y)/r.h;
  if(x<-0.04||x>1.04||y<-0.06||y>1.06)return null;
  return{x:Math.max(0,Math.min(1,x)),y:Math.max(0,Math.min(1,y))};
}

function addPoint(stroke,pt){
  const last=stroke.pts[stroke.pts.length-1];
  if(!last||Math.hypot(pt.x-last.x,pt.y-last.y)>.008){
    stroke.pts.push(pt);
  }
}

/* ---------- MediaPipe Hand Landmarker ---------- */
async function loadModel(){
  if(lm)return lm;
  if(laddar)return laddar;
  laddar=(async()=>{
    if(!window.Vision){
      await new Promise((ok,fel)=>{
        const sc=document.createElement('script');
        sc.src=LIB+'/vision_bundle.js';
        sc.onload=ok;sc.onerror=()=>fel(new Error('Kunde inte ladda handmodellen'));
        document.head.appendChild(sc);
      });
    }
    const v=window.Vision;
    const fs=await v.FilesetResolver.forVisionTasks(LIB+'/wasm');
    const opt=del=>({
      baseOptions:{modelAssetPath:LIB+'/hand_landmarker.task',delegate:del},
      runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.5,minHandPresenceConfidence:.5,minTrackingConfidence:.5
    });
    const ord=MOBIL||tvingaCPU?['CPU']:['GPU','CPU'];let err;
    for(const d of ord){try{lm=await v.HandLandmarker.createFromOptions(fs,opt(d));return lm}catch(e){err=e}}
    throw err||new Error('Handmodellen kunde inte startas');
  })();
  laddar.catch(()=>{laddar=null});
  return laddar;
}

/* Mappa en kamerapunkt (0..1) till skärmpixlar genom exakt samma object-fit:cover + scaleX(-1) som <video> */
function camToScreen(p){
  const vw=(vid&&vid.videoWidth)||640,vh=(vid&&vid.videoHeight)||480;
  const W=innerWidth,H=innerHeight;
  const sc=Math.max(W/vw,H/vh);
  const ox=(W-vw*sc)*.5,oy=(H-vh*sc)*.5;
  return{x:ox+(1-p.x)*vw*sc,y:oy+p.y*vh*sc,vw,vh};
}

function processHand(hands){
  const now=performance.now();
  if(!hands||!hands.length){
    if(now-handSeenTs>220){
      handPt=null;hasSmooth=false;pinchInFrames=0;
      if(handPinch){handPinch=false;curHandStroke=null;releaseFrames=0}
    }
    return;
  }
  handSeenTs=now;
  const h=hands[0];
  const vw=(vid&&vid.videoWidth)||640,vh=(vid&&vid.videoHeight)||480;
  const aspect=vw/vh;
  const distA=(a,b)=>Math.hypot((a.x-b.x)*aspect,a.y-b.y);
  // Handstorlek: största av handlängd (0→9) och handbredd (5→17) så den är stabil även när handen vinklas
  const handScale=Math.max(distA(h[0],h[9]),distA(h[5],h[17])*1.15,1e-3);
  const pinchRatio=distA(h[4],h[8])/handScale;

  // Exakt skärmposition för tumme (4), pekfinger (8) och mittpunkten dem emellan
  const tSc=camToScreen(h[4]),iSc=camToScreen(h[8]);
  const rawX=(tSc.x+iSc.x)*.5,rawY=(tSc.y+iSc.y)*.5;

  // Adaptiv utjämning: lugn vid stilla hand, snabb respons vid snabba drag
  if(!hasSmooth){smoothX=rawX;smoothY=rawY;hasSmooth=true}
  else{
    const mv=Math.hypot(rawX-smoothX,rawY-smoothY);
    const alpha=Math.max(.25,Math.min(.78,.22+mv*.016));
    smoothX+=alpha*(rawX-smoothX);
    smoothY+=alpha*(rawY-smoothY);
  }

  if(!handPinch){
    if(pinchRatio<NYP_PA){
      pinchInFrames++;
      if(pinchInFrames>=NYP_IN_BILDER){
        handPinch=true;pinchInFrames=0;releaseFrames=0;
        ensureAudio();
        const gp=screenToGrid(smoothX,smoothY);
        if(gp){
          curHandStroke={id:nextStrokeId++,pts:[gp]};
          strokes.push(curHandStroke);
          syncButtons();
        }
      }
    }else{
      pinchInFrames=0;
    }
  }else{
    if(pinchRatio>NYP_AV){
      releaseFrames++;
      if(releaseFrames>=SLAPP_BILDER){
        handPinch=false;curHandStroke=null;releaseFrames=0;
      }
    }else{
      releaseFrames=0;
      const gp=screenToGrid(smoothX,smoothY);
      if(gp){
        if(!curHandStroke){curHandStroke={id:nextStrokeId++,pts:[gp]};strokes.push(curHandStroke);syncButtons();}
        else addPoint(curHandStroke,gp);
      }
    }
  }
  const closeness=Math.max(0,Math.min(1,1-(pinchRatio-NYP_PA)/.42));
  handPt={x:smoothX,y:smoothY,tx:tSc.x,ty:tSc.y,ix:iSc.x,iy:iSc.y,pinch:handPinch,closeness,pinchRatio};
}

/* ---------- Rendering ---------- */
function drawSmoothStroke(g,pts,r){
  if(!pts.length)return;
  g.beginPath();
  const x0=r.x+pts[0].x*r.w,y0=r.y+pts[0].y*r.h;
  if(pts.length===1){
    g.arc(x0,y0,4,0,Math.PI*2);
    return;
  }
  g.moveTo(x0,y0);
  for(let i=1;i<pts.length-1;i++){
    const xc=r.x+pts[i].x*r.w,yc=r.y+pts[i].y*r.h;
    const xn=r.x+pts[i+1].x*r.w,yn=r.y+pts[i+1].y*r.h;
    g.quadraticCurveTo(xc,yc,(xc+xn)*.5,(yc+yn)*.5);
  }
  const last=pts[pts.length-1];
  g.lineTo(r.x+last.x*r.w,r.y+last.y*r.h);
}

function render(notes,dt){
  if(!cvs)return;
  const r=gridRect();
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const W=Math.round(r.W*dpr),H=Math.round(r.H*dpr);
  if(cvs.width!==W||cvs.height!==H){cvs.width=W;cvs.height=H}
  const g=cvs.getContext('2d');
  g.setTransform(dpr,0,0,dpr,0,0);
  g.clearRect(0,0,r.W,r.H);

  // 1. Subtila lodräta taktslagslinjer
  const beats=bars*4;
  for(let i=0;i<=beats;i++){
    const x=r.x+(i/beats)*r.w;
    g.strokeStyle=i%4===0?'rgba(255,255,255,.16)':'rgba(255,255,255,.06)';
    g.lineWidth=i%4===0?1.2:1;
    g.beginPath();g.moveTo(x,r.y);g.lineTo(x,r.y+r.h);g.stroke();
  }

  // 2. Vågräta notlinjer + tonnamn i vänsterkanten
  const showEvery=notes.length>18?2:1;
  g.font='800 11px ui-monospace,monospace';
  g.textAlign='right';g.textBaseline='middle';
  for(let i=0;i<notes.length;i++){
    const n=notes[i];
    const y=r.y+(1-i/(notes.length-1))*r.h;
    g.strokeStyle=n.root?'rgba(168,255,62,.24)':'rgba(255,255,255,.08)';
    g.lineWidth=n.root?1.2:1;
    g.beginPath();g.moveTo(r.x,y);g.lineTo(r.x+r.w,y);g.stroke();

    if(n.root||i%showEvery===0){
      const lit=activeHits.some(h=>h.pitch.midi===n.midi);
      g.fillStyle=lit?'#ff6ec7':n.root?'rgba(214,255,138,.92)':'rgba(210,220,240,.58)';
      g.fillText(n.name,r.x-8,y);
    }
  }

  // 3. Ritade neongröna linjer (yttre glöd + mjuk tub + vit kärna)
  g.lineCap='round';g.lineJoin='round';
  for(const st of strokes){
    if(!st.pts.length)continue;
    const isHit=activeHits.some(h=>h.strokeId===st.id);

    // Yttre glöd
    g.save();
    g.shadowColor=isHit?'rgba(195,255,75,.95)':'rgba(155,255,48,.7)';
    g.shadowBlur=isHit?22:14;
    g.strokeStyle=isHit?'rgba(182,255,64,.95)':'rgba(154,242,46,.82)';
    g.lineWidth=isHit?10:8;
    drawSmoothStroke(g,st.pts,r);
    g.stroke();
    g.restore();

    // Ljus kärna
    g.strokeStyle=isHit?'#ffffff':'#ebffb8';
    g.lineWidth=3.2;
    drawSmoothStroke(g,st.pts,r);
    g.stroke();
  }

  // 4. Svepande playhead-linje (magenta/rosa med glöd)
  const px=r.x+phase*r.w;
  g.save();
  g.shadowColor='rgba(255,46,151,.95)';
  g.shadowBlur=18;
  g.strokeStyle='#ff3b9a';
  g.lineWidth=2.6;
  g.beginPath();g.moveTo(px,r.y-8);g.lineTo(px,r.y+r.h+8);g.stroke();
  g.restore();

  // 5. Träffpunkter där playhead korsar streck just nu
  for(const h of activeHits){
    const hx=r.x+h.x*r.w,hy=r.y+h.y*r.h;
    g.save();
    const grad=g.createRadialGradient(hx,hy,2,hx,hy,26);
    grad.addColorStop(0,'rgba(255,255,255,1)');
    grad.addColorStop(.32,'rgba(255,64,166,.95)');
    grad.addColorStop(1,'rgba(255,46,151,0)');
    g.fillStyle=grad;
    g.beginPath();g.arc(hx,hy,26,0,Math.PI*2);g.fill();
    g.fillStyle='#ffffff';
    g.beginPath();g.arc(hx,hy,6,0,Math.PI*2);g.fill();
    g.restore();
  }

  // 6. Expanderande ring-pulser vid nya anslag
  for(let i=pulses.length-1;i>=0;i--){
    const p=pulses[i];
    p.t+=dt;
    if(p.t>.42){pulses.splice(i,1);continue}
    const k=p.t/.42;
    const hx=r.x+p.x*r.w,hy=r.y+p.y*r.h;
    g.strokeStyle=`rgba(255,110,199,${(1-k)*.85})`;
    g.lineWidth=2.5*(1-k)+.8;
    g.beginPath();g.arc(hx,hy,10+k*32,0,Math.PI*2);g.stroke();
  }

  // 7. Hand-markör (tumme + pekfinger + mätlinje + nyp-ring som drar ihop sig)
  if(handPt){
    g.save();
    const cl=handPt.closeness||0;
    if(!handPt.pinch){
      // Tunn mätlinje mellan tumme och pekfinger som lyser upp när de närmar sig
      g.strokeStyle=cl>.45?`rgba(168,255,62,${.35+cl*.55})`:'rgba(255,255,255,.32)';
      g.lineWidth=1.5+cl*1.2;
      g.beginPath();g.moveTo(handPt.tx,handPt.ty);g.lineTo(handPt.ix,handPt.iy);g.stroke();
    }
    g.fillStyle=handPt.pinch?'#dfff9e':'rgba(255,255,255,.82)';
    g.beginPath();g.arc(handPt.tx,handPt.ty,4.5,0,Math.PI*2);g.fill();
    g.beginPath();g.arc(handPt.ix,handPt.iy,4.5,0,Math.PI*2);g.fill();

    if(handPt.pinch){
      g.shadowColor='rgba(168,255,62,.95)';g.shadowBlur=16;
      g.fillStyle='#a8ff3e';
      g.beginPath();g.arc(handPt.x,handPt.y,10.5,0,Math.PI*2);g.fill();
      g.fillStyle='#fff';
      g.beginPath();g.arc(handPt.x,handPt.y,4.5,0,Math.PI*2);g.fill();
    }else{
      const rad=16-cl*5;
      g.strokeStyle=cl>.5?`rgba(168,255,62,${.65+cl*.35})`:'rgba(255,255,255,.82)';
      g.lineWidth=2.2;
      g.beginPath();g.arc(handPt.x,handPt.y,rad,0,Math.PI*2);g.stroke();
      const gp=screenToGrid(handPt.x,handPt.y);
      if(gp){
        const pt=yToPitch(gp.y,notes);
        g.font='800 11px ui-monospace,monospace';
        g.textAlign='left';g.textBaseline='middle';
        g.fillStyle='rgba(255,255,255,.9)';
        g.fillText(pt.name,handPt.x+rad+6,handPt.y);
      }
    }
    g.restore();
  }
}

function updateHUD(){
  if(!ov)return;
  // Nivåmätare
  const barsEl=ov.querySelectorAll('#rpMeter i');
  if(barsEl.length){
    let lvl=0;
    if(ana&&anaBuf&&voices.size){
      ana.getByteTimeDomainData(anaBuf);
      let s=0;for(let i=0;i<anaBuf.length;i++){const v=(anaBuf[i]-128)/128;s+=v*v}
      lvl=Math.min(1,Math.sqrt(s/anaBuf.length)*4.5);
    }
    const lit=Math.round(lvl*barsEl.length);
    barsEl.forEach((b,i)=>b.classList.toggle('on',i<lit));
  }

  // Aktiva toner som chips
  const nEl=ov.querySelector('#rpNotes');
  if(nEl){
    const names=[...new Set(activeHits.map(h=>h.pitch.name))];
    const html=names.map(n=>`<span class="rp-chip">${n}</span>`).join('');
    if(nEl.dataset.h!==html){nEl.dataset.h=html;nEl.innerHTML=html}
  }
}

/* ---------- Huvudloop ---------- */
function loop(ts){
  if(!isOpen)return;
  const dt=lastFrameTs?Math.min(.1,(ts-lastFrameTs)/1000):.016;
  lastFrameTs=ts;

  // Handdetektering
  if(lm&&vid&&vid.readyState>=2&&vid.currentTime!==senast){
    senast=vid.currentTime;
    try{
      const res=lm.detectForVideo(vid,performance.now());
      felN=0;
      processHand(res?.landmarks||[]);
    }catch(_){
      felN++;
      if(felN>=5&&!tvingaCPU){tvingaCPU=true;lm=null;laddar=null;loadModel().catch(()=>{});}
    }
  }

  updateDelayTime();

  // Playhead-position: synka exakt med Musiklabbets beat om det spelar
  const bs=handApi().beatSync?.();
  const dur=loopDurSec();
  let wrapped=false;
  if(bs&&bs.playing&&api().ctx){
    const elapsed=Math.max(0,api().ctx.currentTime-bs.t0);
    const nextP=(elapsed%dur)/dur;
    wrapped=nextP<prevPhase-.4;
    prevPhase=phase;phase=nextP;
    if(!playing){playing=true;syncButtons();}
  }else if(playing){
    const nextP=(phase+dt/dur)%1;
    wrapped=nextP<phase;
    prevPhase=phase;phase=nextP;
  }

  // Uppdatera beat-knapp om beatet stoppades utifrån
  const bBtn=ov?.querySelector('#rpBeat');
  if(bBtn&&bs&&bBtn.classList.contains('on')!==!!bs.playing)syncButtons();

  const notes=buildNotes();
  if(playing){
    activeHits=findIntersections(phase,notes);
    syncVoicesWithHits(activeHits,wrapped);
  }else{
    activeHits=[];
  }

  render(notes,dt);
  updateHUD();
  raf=requestAnimationFrame(loop);
}

/* ---------- Öppna / stäng ---------- */
async function open(){
  buildUI();
  if(isOpen)return;
  isOpen=true;lastFrameTs=0;senast=-1;handPt=null;handPinch=false;hasSmooth=false;
  curHandStroke=null;curPtrStroke=null;pulses=[];activeHits=[];

  const S=api().S;
  if(S&&typeof S.key==='number'){keyIdx=S.key%12;ov.querySelector('#rpKey').value=keyIdx;}
  ov.hidden=false;
  document.documentElement.style.overflow='hidden';
  syncButtons();

  const msg=ov.querySelector('#rpMsg');
  msg.hidden=false;msg.textContent='Startar kamera och handmodell…';
  ensureAudio();

  // Starta ritloopen direkt så mus/finger fungerar omedelbart
  raf=requestAnimationFrame(loop);

  camOk=false;
  try{
    strom=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
    vid.muted=true;vid.playsInline=true;vid.srcObject=strom;
    try{await vid.play()}catch(_){}
    camOk=true;
  }catch(e){
    msg.textContent='Kameran är avstängd – du kan ändå rita direkt med mus eller finger!';
    setTimeout(()=>{if(isOpen&&!camOk)msg.hidden=true},2800);
    return;
  }

  msg.textContent='Laddar handmodellen…';
  try{
    await loadModel();
    if(isOpen)msg.hidden=true;
  }catch(_){
    msg.textContent='Handmodellen kunde inte starta – rita med mus eller finger i stället!';
    setTimeout(()=>{if(isOpen)msg.hidden=true},3000);
  }
}

function close(){
  if(!isOpen)return;
  isOpen=false;
  if(raf){cancelAnimationFrame(raf);raf=0}
  stopAllVoices(.1);
  handPt=null;handPinch=false;curHandStroke=null;curPtrStroke=null;
  if(strom){strom.getTracks().forEach(t=>t.stop());strom=null}
  if(vid)vid.srcObject=null;
  if(ov)ov.hidden=true;
  document.documentElement.style.overflow='';
}

document.addEventListener('visibilitychange',()=>{if(document.hidden&&isOpen)close()});

window.PPRitPiano={
  open,close,isOpen:()=>isOpen,
  _test:{
    buildUI,buildNotes,yToPitch,findIntersections,processHand,camToScreen,
    get handPt(){return handPt},
    get strokes(){return strokes},
    set strokes(v){strokes=v;syncButtons()},
    openMock:()=>{
      buildUI();isOpen=true;ov.hidden=false;ov.querySelector('#rpMsg').hidden=true;
      lastFrameTs=0;syncButtons();
      if(!raf)raf=requestAnimationFrame(loop);
    }
  }
};
})();

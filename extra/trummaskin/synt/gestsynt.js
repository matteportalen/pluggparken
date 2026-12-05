/* 🙌 GESTSYNT (2 händer i helskärm) för Musiklabbet (dec 2026):
   Vänster hand väljer ackordgrad (I–VII: 1–5 fingrar + 🤘 VI + 🤟 VII) och Moll/Dur (lutning).
   Höger hand väljer färgning/omvändning (1=Grund, 2=1:a omv, 3=Maj7, 4=Dom7) + höjd (oktav & filter).
   Allt kör lokalt via /lib/mediapipe (numHands: 2). Ingen kamerabild sparas eller skickas. */
(()=>{'use strict';
const LIB='/lib/mediapipe';
const KEYS=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const MAJ_SEMI=[0,2,4,5,7,9,11];
const ROM=['I','II','III','IV','V','VI','VII'];
const L_EM=['☝️','✌️','🤟','🖐️','✋','🤘','🤟'];
const SOUNDS=[
  {id:'warm',n:'Varm synt',type:'sawtooth',det:8,cut:1800,att:.08,rel:.55},
  {id:'ep',n:'Elpiano',type:'triangle',det:3,cut:3200,att:.015,rel:.65},
  {id:'pad',n:'Drömpad',type:'sawtooth',det:14,cut:1200,att:.28,rel:.95},
  {id:'str',n:'Stråkar',type:'sawtooth',det:11,cut:2600,att:.22,rel:.75},
  {id:'bell',n:'Klocka',type:'sine',det:2,cut:6000,att:.01,rel:.9},
  {id:'ssaw',n:'Supersaw',type:'sawtooth',det:18,cut:4400,att:.03,rel:.45}
];
const MOBIL=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent);

let ov=null,vid=null,cvs=null,isOpen=false,guideOn=true;
let keyIdx=9,sndIdx=0; // default A + Varm synt
let lm2=null,laddar=null,strom=null,raf=0,senast=-1,tvingaCPU=false,felN=0;

// Ljudmotor (mjuk polyfonisk ackordsynt)
let ac=null,bus=null,filt=null,ana=null,anaBuf=null,activeOscs=[];
let curSig='',candSig='',candCount=0,lastHandTs=0;

function ensureAudio(){
  const m=window.MPTrummaskin;
  if(m&&m.hand&&m.hand.startaLjud)m.hand.startaLjud();
  const c=m&&m.ctx;
  if(!c)return null;
  if(c.state==='suspended'){try{c.resume()}catch(_){}}
  if(ac===c&&bus)return c;
  ac=c;
  filt=c.createBiquadFilter();filt.type='lowpass';filt.frequency.value=2200;filt.Q.value=1.1;
  bus=c.createGain();bus.gain.value=.36;
  ana=c.createAnalyser();ana.fftSize=128;anaBuf=new Uint8Array(ana.frequencyBinCount);
  filt.connect(bus);bus.connect(ana);ana.connect(m.master||c.destination);
  return c;
}

function stopNotes(rel){
  const c=ac,now=c?c.currentTime:0;
  activeOscs.forEach(({o,g})=>{
    try{
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(Math.max(.0001,g.gain.value),now);
      g.gain.exponentialRampToValueAtTime(.0001,now+(rel||.25));
      o.stop(now+(rel||.25)+.04);
    }catch(_){}
  });
  activeOscs=[];
}

function playChord(deg,isMinor,voicing,high){
  const c=ensureAudio();if(!c)return;
  const snd=SOUNDS[sndIdx]||SOUNDS[0];
  const rootMidi=48+keyIdx+MAJ_SEMI[deg]+(high?12:0);
  const third=isMinor?3:4;
  let iv=[0,third,7];
  if(voicing===1)iv=[third,7,12];        // 1:a omvändning
  else if(voicing===2)iv=[0,third,7,11]; // Maj7
  else if(voicing===3)iv=[0,third,7,10]; // Dom7

  stopNotes(Math.min(.28,snd.rel*.5));
  const now=c.currentTime+.01;
  const notes=[rootMidi-12,...iv.map(x=>rootMidi+x)];
  notes.forEach((m,ix)=>{
    const freq=440*Math.pow(2,(m-69)/12);
    const dets=ix===0?[0]:[-snd.det,snd.det];
    dets.forEach(d=>{
      const o=c.createOscillator(),g=c.createGain();
      o.type=ix===0?'sine':snd.type;
      o.frequency.setValueAtTime(freq,now);
      if(d)o.detune.setValueAtTime(d,now);
      const pk=(ix===0?.32:.22)/dets.length;
      g.gain.setValueAtTime(.0001,now);
      g.gain.exponentialRampToValueAtTime(pk,now+snd.att);
      o.connect(g);g.connect(filt);o.start(now);
      activeOscs.push({o,g});
    });
  });
}

function chordName(deg,isMinor,voicing){
  const root=KEYS[(keyIdx+MAJ_SEMI[deg])%12];
  const m=isMinor?'m':'';
  const ext=voicing===2?'maj7':voicing===3?'7':voicing===1?'/3':'';
  return root+m+ext;
}

// Finger-analys från MediaPipes 21 punkter
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function fingerState(h){
  const d0=i=>dist(h[0],h[i]);
  const idx=d0(8)>d0(6)*1.12;
  const mid=d0(12)>d0(10)*1.12;
  const rng=d0(16)>d0(14)*1.12;
  const pnk=d0(20)>d0(18)*1.12;
  const thb=dist(h[4],h[17])>dist(h[3],h[17])*1.08;
  return{thb,idx,mid,rng,pnk,cnt:(idx?1:0)+(mid?1:0)+(rng?1:0)+(pnk?1:0)};
}

function parseLeft(h){
  const f=fingerState(h);
  let deg=-1;
  if(f.idx&&!f.mid&&!f.rng&&f.pnk&&f.thb)deg=6;      // 🤟 VII
  else if(f.idx&&!f.mid&&!f.rng&&f.pnk)deg=5;        // 🤘 VI
  else if(f.cnt===4&&f.thb)deg=4;                    // ✋ V (5 fingrar)
  else if(f.cnt===4)deg=3;                           // 🖐️ IV (4 fingrar)
  else if(f.idx&&f.mid&&f.rng&&!f.pnk)deg=2;         // III (3 fingrar)
  else if(f.idx&&f.mid&&!f.rng&&!f.pnk)deg=1;        // ✌️ II (2 fingrar)
  else if(f.idx&&!f.mid&&!f.rng&&!f.pnk)deg=0;       // ☝️ I (1 finger)
  // Lutning (spegelvänd: x ökar åt vänster i spegelbilden -> (1-x) ökar åt höger)
  const dx=(1-h[9].x)-(1-h[0].x),dy=h[0].y-h[9].y;
  const tilt=Math.atan2(dx,Math.max(.02,dy));
  // Standard diatonisk moll/dur om rak hand, lutning vänster = Moll, lutning höger = Dur
  const diatMinor=[1,2,5,6].includes(deg);
  const isMinor=tilt<-.18?true:tilt>.18?false:diatMinor;
  return{deg,isMinor,tilt};
}

function parseRight(h){
  const f=fingerState(h);
  let voicing=0;
  if(f.cnt>=4)voicing=3;           // Dom 7
  else if(f.cnt===3)voicing=2;     // Maj 7
  else if(f.cnt===2)voicing=1;     // 1st inv
  else voicing=0;                  // Root
  const y=h[9].y;                  // 0 = högst upp, 1 = längst ner
  const high=y<0.45;
  return{voicing,high,y};
}

function buildUI(){
  if(ov)return;
  ov=document.createElement('div');
  ov.className='gs-ov';ov.id='pp-gestsynt';ov.hidden=true;
  ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Gestsynt i helskärm');
  ov.innerHTML=`
    <video class="gs-vid" id="gsVid" playsinline muted></video>
    <canvas class="gs-cvs" id="gsCvs"></canvas>
    <div class="gs-shade"></div>

    <div class="gs-top">
      <div class="gs-ctrl">
        <select class="gs-sel" id="gsKey" aria-label="Tonart">${KEYS.map((k,i)=>`<option value="${i}"${i===keyIdx?' selected':''}>${k}</option>`).join('')}</select>
        <select class="gs-sel" id="gsSnd" aria-label="Ljud">${SOUNDS.map((s,i)=>`<option value="${i}">${s.n}</option>`).join('')}</select>
        <button type="button" class="gs-gbtn" id="gsGbtn">Dölj guide</button>
      </div>
      <div class="gs-topright">
        <div class="gs-meter" id="gsMeter" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i class="${i<2?'hi':''}"></i>`).join('')}</div>
        <button type="button" class="gs-x" id="gsClose" aria-label="Stäng gestsynt (Esc)">✕</button>
      </div>
    </div>

    <div class="gs-guides" id="gsGuides">
      <div class="gs-card">
        <h4>Vänster hand</h4>
        <div class="gs-list" id="gsLeftList"></div>
        <div class="gs-foot">
          <div class="gs-pill" id="gsMin">↖ Moll</div>
          <div class="gs-pill" id="gsMaj">↗ Dur</div>
        </div>
      </div>
      <div class="gs-card">
        <h4>Höger hand</h4>
        <div class="gs-list" id="gsRightList">
          <div class="gs-row" data-rv="0"><span class="em">☝️</span><span>Grund</span></div>
          <div class="gs-row" data-rv="1"><span class="em">✌️</span><span>1:a omv</span></div>
          <div class="gs-row" data-rv="2"><span class="em">🤟</span><span>Maj 7</span></div>
          <div class="gs-row" data-rv="3"><span class="em">🖐️</span><span>Dom 7</span></div>
        </div>
        <div class="gs-foot">
          <div class="gs-pill" id="gsLow">↓ Låg</div>
          <div class="gs-pill" id="gsHigh">↑ Hög</div>
        </div>
      </div>
    </div>

    <div class="gs-hud">
      <div class="gs-chord" id="gsChord"></div>
      <div class="gs-bars" id="gsBars"><i></i><i></i><i></i><i></i></div>
      <div class="gs-sub" id="gsSub">Håll upp vänster hand (1–5 fingrar) för ackord</div>
    </div>

    <div class="gs-msg" id="gsMsg" hidden></div>
  `;
  document.body.appendChild(ov);
  vid=ov.querySelector('#gsVid');
  cvs=ov.querySelector('#gsCvs');

  ov.querySelector('#gsClose').onclick=close;
  ov.querySelector('#gsKey').onchange=e=>{keyIdx=+e.target.value;renderLeftList();curSig='';};
  ov.querySelector('#gsSnd').onchange=e=>{sndIdx=+e.target.value;curSig='';};
  ov.querySelector('#gsGbtn').onclick=()=>{
    guideOn=!guideOn;
    ov.querySelector('#gsGuides').classList.toggle('off',!guideOn);
    ov.querySelector('#gsGbtn').textContent=guideOn?'Dölj guide':'Visa guide';
  };
  document.addEventListener('keydown',e=>{
    if(isOpen&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}
  },true);
  renderLeftList();
}

function renderLeftList(){
  const el=ov?.querySelector('#gsLeftList');if(!el)return;
  el.innerHTML=[6,5,4,3,2,1,0].map(d=>{
    const nm=KEYS[(keyIdx+MAJ_SEMI[d])%12];
    return `<div class="gs-row" data-ld="${d}"><span><b>${nm}</b><small>${ROM[d]}</small></span><span class="em">${L_EM[d]}</span></div>`;
  }).join('');
}

async function loadModel(){
  if(lm2)return lm2;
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
      runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.45,minHandPresenceConfidence:.45,minTrackingConfidence:.45
    });
    const ord=MOBIL||tvingaCPU?['CPU']:['GPU','CPU'];let err;
    for(const d of ord){try{lm2=await v.HandLandmarker.createFromOptions(fs,opt(d));return lm2}catch(e){err=e}}
    throw err||new Error('Handmodellen kunde inte startas');
  })();
  laddar.catch(()=>{laddar=null});
  return laddar;
}

function drawLandmarks(hands){
  if(!cvs)return;
  const dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(innerWidth*dpr),H=Math.round(innerHeight*dpr);
  if(cvs.width!==W||cvs.height!==H){cvs.width=W;cvs.height=H}
  const g=cvs.getContext('2d');
  g.clearRect(0,0,W,H);
  hands.forEach((h,hi)=>{
    g.fillStyle=hi===0?'rgba(242,183,7,.85)':'rgba(76,195,255,.85)';
    [0,4,8,12,16,20].forEach(i=>{
      const x=(1-h[i].x)*W,y=h[i].y*H;
      g.beginPath();g.arc(x,y,5*dpr,0,Math.PI*2);g.fill();
    });
  });
}

function updateMeter(){
  const bars=ov?.querySelectorAll('#gsMeter i');if(!bars)return;
  let lvl=0;
  if(ana&&anaBuf&&activeOscs.length){
    ana.getByteTimeDomainData(anaBuf);
    let sum=0;for(let i=0;i<anaBuf.length;i++){const v=(anaBuf[i]-128)/128;sum+=v*v}
    lvl=Math.min(1,Math.sqrt(sum/anaBuf.length)*4.2);
  }
  const lit=Math.round(lvl*bars.length);
  bars.forEach((b,i)=>b.classList.toggle('on',bars.length-1-i<lit));
}

function processHands(hands){
  if(!ov)return;
  drawLandmarks(hands);
  // Sortera vänster och höger utifrån spegelvänd skärmposition (x störst i kamera = vänster på skärmen)
  let leftH=null,rightH=null;
  if(hands.length===1){
    if(hands[0][0].x>=0.5)leftH=hands[0];else rightH=hands[0];
  }else if(hands.length>=2){
    const s=[...hands].sort((a,b)=>b[0].x-a[0].x);
    leftH=s[0];rightH=s[1];
  }

  const L=leftH?parseLeft(leftH):null;
  const R=rightH?parseRight(rightH):{voicing:0,high:false,y:.55};

  // Uppdatera höger-filter live utifrån handhöjd
  if(filt&&ac&&rightH){
    const bright=Math.max(0,Math.min(1,1-R.y));
    const cut=550*Math.pow(12,bright);
    filt.frequency.setTargetAtTime(cut,ac.currentTime,.04);
  }

  // Highlighta guide-rader
  ov.querySelectorAll('#gsLeftList [data-ld]').forEach(r=>r.classList.toggle('on',!!L&&+r.dataset.ld===L.deg));
  ov.querySelector('#gsMin').classList.toggle('on',!!L&&L.deg>=0&&L.isMinor);
  ov.querySelector('#gsMaj').classList.toggle('on',!!L&&L.deg>=0&&!L.isMinor);
  ov.querySelectorAll('#gsRightList [data-rv]').forEach(r=>r.classList.toggle('on',!!rightH&&+r.dataset.rv===R.voicing));
  ov.querySelector('#gsLow').classList.toggle('on',!!rightH&&!R.high);
  ov.querySelector('#gsHigh').classList.toggle('on',!!rightH&&R.high);

  if(L&&L.deg>=0){
    lastHandTs=performance.now();
    const sig=`${L.deg}:${L.isMinor?1:0}:${R.voicing}:${R.high?1:0}:${keyIdx}:${sndIdx}`;
    if(sig===candSig)candCount++;else{candSig=sig;candCount=1;}
    if(candCount>=2&&sig!==curSig){
      curSig=sig;
      playChord(L.deg,L.isMinor,R.voicing,R.high);
      const nm=chordName(L.deg,L.isMinor,R.voicing);
      ov.querySelector('#gsChord').textContent=nm;
      ov.querySelector('#gsSub').textContent=`${ROM[L.deg]} · ${L.isMinor?'Moll':'Dur'} · ${R.high?'Hög':'Låg'}`;
      const nBars=R.voicing>=2?4:3;
      ov.querySelectorAll('#gsBars i').forEach((b,i)=>b.classList.toggle('on',i<nBars));
    }
  }else if(curSig&&performance.now()-lastHandTs>280){
    curSig='';candSig='';candCount=0;
    stopNotes(.35);
    ov.querySelector('#gsChord').textContent='';
    ov.querySelector('#gsSub').textContent='Håll upp vänster hand (1–5 fingrar) för ackord';
    ov.querySelectorAll('#gsBars i').forEach(b=>b.classList.remove('on'));
  }
}

function loop(){
  if(!isOpen)return;
  updateMeter();
  if(lm2&&vid&&vid.readyState>=2&&vid.currentTime!==senast){
    senast=vid.currentTime;
    try{
      const res=lm2.detectForVideo(vid,performance.now());
      felN=0;
      processHands(res?.landmarks||[]);
    }catch(_){
      felN++;
      if(felN>=5&&!tvingaCPU){tvingaCPU=true;lm2=null;laddar=null;loadModel().catch(()=>{});}
    }
  }
  raf=requestAnimationFrame(loop);
}

async function open(){
  buildUI();
  if(isOpen)return;
  isOpen=true;curSig='';candSig='';candCount=0;
  const S=window.MPTrummaskin?.S;
  if(S&&typeof S.key==='number'){keyIdx=S.key%12;ov.querySelector('#gsKey').value=keyIdx;renderLeftList();}
  ov.hidden=false;
  document.documentElement.style.overflow='hidden';
  const msg=ov.querySelector('#gsMsg');
  msg.hidden=false;msg.textContent='Startar kamera och 2-handsmodell…';
  try{
    ensureAudio();
    strom=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
    vid.muted=true;vid.playsInline=true;vid.srcObject=strom;
    try{await vid.play()}catch(_){}
  }catch(e){
    msg.textContent='Kameran kunde inte startas ('+(e?.name||e?.message||'behörighet')+'). Tryck ✕ för att stänga.';
    return;
  }
  msg.textContent='Laddar 2-handsmodellen…';
  try{
    await loadModel();
    msg.hidden=true;
    raf=requestAnimationFrame(loop);
  }catch(e){
    msg.textContent='Handmodellen kunde inte startas på den här enheten ('+(e?.message||'okänt fel')+'). Tryck ✕ för att stänga.';
  }
}

function close(){
  if(!isOpen)return;
  isOpen=false;curSig='';candSig='';candCount=0;
  if(raf){cancelAnimationFrame(raf);raf=0}
  stopNotes(.15);
  if(strom){strom.getTracks().forEach(t=>t.stop());strom=null}
  if(vid)vid.srcObject=null;
  if(ov)ov.hidden=true;
  document.documentElement.style.overflow='';
}

document.addEventListener('visibilitychange',()=>{if(document.hidden&&isOpen)close()});

window.PPGestSynt={open,close,isOpen:()=>isOpen,_test:{buildUI,processHands,parseLeft,parseRight,chordName,openMock:()=>{buildUI();isOpen=true;ov.hidden=false;ov.querySelector('#gsMsg').hidden=true;}}};
})();

/* ⚡ LUFTGITARR (2 händer i helskärm) för Musiklabbet (dec 2026):
   Inspirerad av virtuella luftsträngar med gnistor:
   - SOLO (1 STRÄNG): spänn en glödande sträng mellan vänster och höger hand (nyp).
     Längden styr tonhöjden (kort = ljus, lång = mörk). Knäpp/svep eller nyp för att spela!
   - STRÄNGAR (4 ST): 4 glödande strängar spänns mellan händernas fingertoppar (med notnamn).
     Svep eller nyp över en sträng för gnistor och distad elgitarr / ren / akustisk.
   Funkar även med 1 hand eller mus/touch om kameran är av.
   Kör helt lokalt via /lib/mediapipe (numHands: 2). Ingen bild sparas eller skickas. */
(()=>{'use strict';
const LIB='/lib/mediapipe';
const KEYS=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const SCALES=[
  {id:'pent',n:'Pentatonisk',iv:[0,3,5,7,10]},
  {id:'moll',n:'Moll',iv:[0,2,3,5,7,8,10]},
  {id:'dur',n:'Dur',iv:[0,2,4,5,7,9,11]},
  {id:'blues',n:'Blues',iv:[0,3,5,6,7,10]}
];
const SOUNDS=[
  {id:'rock',n:'🔥 Rock (Dist)'},
  {id:'clean',n:'⚡ Ren elgitarr'},
  {id:'acoustic',n:'🎸 Akustisk'}
];
const HAND_CONNS=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const FINGERTIPS=[8,12,16,20]; // pek, lång, ring, lillfinger
const MOBIL=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent);
const REDUCE=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const MAX_VOICES=6,NYP_PA=.33,NYP_AV=.48;

let ov=null,vid=null,cvs=null,hit=null,msgEl=null,noteEl=null,hintEl=null;
let isOpen=false,camOk=false;
let mode='solo'; // 'solo' | 'strings'
let soundId='rock';
let keyIdx=9,scaleIdx=0,snapScale=true; // default A pentatonisk (rockvänlig!)
let lm2=null,laddar=null,strom=null,raf=0,senast=-1,tvingaCPU=false,felN=0;

// Ljudmotor
let ac=null,masterGain=null,rockIn=null,cleanIn=null,activeVoices=[];

// Hand- och strängläge
let lastHands=[],prevHandPts=[],pinchStates=[false,false],soloLastPluck=0,lastFrameTs=0;
let soloStr={ax:0,ay:0,bx:0,by:0,amp:0,phase:0,freq:220,midi:57,active:false,glow:0,pluckT:.5};
let strState=[0,1,2,3].map(()=>({amp:0,phase:0,glow:0,lastHit:0,pluckT:.5,ax:0,ay:0,bx:0,by:0,midi:52}));
let sparks=[];
let ptrDown=false,ptrId=null,ptrX=0,ptrY=0,ptrPrevX=0,ptrPrevY=0;
let lastNotePop=0,curNoteText='—';

const midiToFreq=m=>440*Math.pow(2,(m-69)/12);
const midiName=m=>KEYS[((m%12)+12)%12]+(Math.floor(m/12)-1);
const chordLabel=m=>soundId==='rock'?KEYS[((m%12)+12)%12]+'5':midiName(m);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

function scaleNotes(baseMidi,count){
  const iv=SCALES[scaleIdx].iv,out=[];
  for(let i=0;i<count;i++){
    const oct=Math.floor(i/iv.length),deg=i%iv.length;
    out.push(baseMidi+keyIdx+oct*12+iv[deg]);
  }
  return out;
}

function quantizeMidi(rawMidi){
  if(!snapScale)return rawMidi;
  const iv=SCALES[scaleIdx].iv;
  const rel=rawMidi-keyIdx;
  const oct=Math.floor(rel/12);
  let best=iv[0],bestD=99;
  for(let o=oct-1;o<=oct+1;o++){
    for(const st of iv){
      const cand=o*12+st;
      const d=Math.abs(cand-rel);
      if(d<bestD){bestD=d;best=cand}
    }
  }
  return Math.round(keyIdx+best);
}

/* ---------- Ljudmotor: Rock (Dist powerchord), Ren elgitarr & Akustisk (Karplus-Strong) ---------- */
function makeDistCurve(amount){
  const n=1024,curve=new Float32Array(n);
  for(let i=0;i<n;i++){
    const x=i*2/n-1;
    // Asymmetric tube-like soft clipping for warm guitar grit
    curve[i]=x>=0?Math.tanh(x*amount*1.12):Math.tanh(x*amount*.95);
  }
  return curve;
}

function ensureAudio(){
  const m=window.MPTrummaskin;
  if(m&&m.hand&&m.hand.startaLjud)m.hand.startaLjud();
  const c=m&&m.ctx;
  if(!c)return null;
  if(c.state==='suspended'){try{c.resume()}catch(_){}}
  if(ac===c&&masterGain)return c;
  ac=c;

  masterGain=c.createGain();
  masterGain.gain.value=.46;
  masterGain.connect(m.master||c.destination);

  // Gemensam slapback-delay (bred livekänsla)
  const delay=c.createDelay(.5);
  delay.delayTime.value=.19;
  const fb=c.createGain();fb.gain.value=.24;
  const dlp=c.createBiquadFilter();dlp.type='lowpass';dlp.frequency.value=2600;
  const dwet=c.createGain();dwet.gain.value=.22;
  delay.connect(dlp);dlp.connect(fb);fb.connect(delay);dlp.connect(dwet);dwet.connect(masterGain);

  // Rock-förstärkarkedja: overdrive -> mid presence -> kabinett lågpass
  rockIn=c.createGain();rockIn.gain.value=.9;
  const shaper=c.createWaveShaper();shaper.curve=makeDistCurve(7.5);shaper.oversample='2x';
  const preHp=c.createBiquadFilter();preHp.type='highpass';preHp.frequency.value=95;
  const mid=c.createBiquadFilter();mid.type='peaking';mid.frequency.value=1350;mid.Q.value=1.2;mid.gain.value=4.5;
  const cab=c.createBiquadFilter();cab.type='lowpass';cab.frequency.value=3400;cab.Q.value=.9;
  const rockOut=c.createGain();rockOut.gain.value=.34;
  rockIn.connect(preHp);preHp.connect(shaper);shaper.connect(mid);mid.connect(cab);cab.connect(rockOut);
  rockOut.connect(masterGain);rockOut.connect(delay);

  // Ren / akustisk kedja
  cleanIn=c.createGain();cleanIn.gain.value=.85;
  const body=c.createBiquadFilter();body.type='peaking';body.frequency.value=220;body.Q.value=1.1;body.gain.value=3;
  const cleanOut=c.createGain();cleanOut.gain.value=.95;
  cleanIn.connect(body);body.connect(cleanOut);
  cleanOut.connect(masterGain);cleanOut.connect(delay);

  return c;
}

function stopOldestVoices(){
  while(activeVoices.length>=MAX_VOICES){
    const v=activeVoices.shift();
    try{v.stop()}catch(_){}
  }
}

function stopAllVoices(){
  while(activeVoices.length){
    const v=activeVoices.pop();
    try{v.stop()}catch(_){}
  }
}

function makeKSBuffer(c,freq,durSec,damp,bright){
  const sr=c.sampleRate;
  const N=Math.max(2,Math.round(sr/Math.max(55,Math.min(1800,freq))));
  const len=Math.max(N+1,Math.floor(sr*durSec));
  const buf=c.createBuffer(1,len,sr);
  const data=buf.getChannelData(0);
  // Burst of filtered noise (plektrum-anslag)
  let prev=0;
  for(let i=0;i<N;i++){
    const raw=Math.random()*2-1;
    prev=prev*(1-bright)+raw*bright;
    data[i]=prev;
  }
  for(let i=N;i<len;i++){
    data[i]=damp*.5*(data[i-N]+data[i-N+1]);
  }
  return buf;
}

function playGuitar(midi,vel=.85){
  const c=ensureAudio();if(!c)return;
  stopOldestVoices();
  const now=c.currentTime+.005;
  const freq=midiToFreq(midi);
  const v={stop:()=>{}};

  if(soundId==='rock'){
    // Powerchord: grundton + kvint (+ svag oktav) + plektrumklick
    const g=c.createGain();
    g.gain.setValueAtTime(.0001,now);
    g.gain.exponentialRampToValueAtTime(.55*vel,now+.008);
    g.gain.exponentialRampToValueAtTime(.28*vel,now+.16);
    g.gain.exponentialRampToValueAtTime(.0001,now+1.45);
    g.connect(rockIn);

    const ratios=[1,1.4983,2];
    const gains=[.62,.46,.22];
    const oscs=[];
    ratios.forEach((rat,i)=>{
      const o=c.createOscillator();
      const og=c.createGain();
      o.type=i===0?'sawtooth':'triangle';
      o.frequency.setValueAtTime(freq*rat*(1+(Math.random()-.5)*.004),now);
      // Slight pick attack pitch chirp
      o.frequency.setValueAtTime(freq*rat*1.018,now);
      o.frequency.exponentialRampToValueAtTime(freq*rat,now+.028);
      og.gain.value=gains[i];
      o.connect(og);og.connect(g);
      o.start(now);o.stop(now+1.5);
      oscs.push(o);
    });

    // Kort plektrum-brus
    const nb=c.createBuffer(1,Math.floor(c.sampleRate*.03),c.sampleRate);
    const nd=nb.getChannelData(0);
    for(let i=0;i<nd.length;i++)nd[i]=(Math.random()*2-1)*(1-i/nd.length);
    const ns=c.createBufferSource();ns.buffer=nb;
    const nbp=c.createBiquadFilter();nbp.type='bandpass';nbp.frequency.value=2200;nbp.Q.value=1.2;
    const ng=c.createGain();ng.gain.value=.35*vel;
    ns.connect(nbp);nbp.connect(ng);ng.connect(g);
    ns.start(now);

    v.stop=()=>{
      try{
        const t=c.currentTime;
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(Math.max(.0001,g.gain.value),t);
        g.gain.exponentialRampToValueAtTime(.0001,t+.06);
        oscs.forEach(o=>{try{o.stop(t+.07)}catch(_){}});
      }catch(_){}
    };
  }else{
    // Karplus-Strong plockad sträng (ren elgitarr eller akustisk)
    const isClean=soundId==='clean';
    const dur=isClean?2.1:1.65;
    const damp=isClean?.996:.991;
    const bright=isClean?.82:.52;
    const src=c.createBufferSource();
    src.buffer=makeKSBuffer(c,freq,dur,damp,bright);
    const lp=c.createBiquadFilter();
    lp.type='lowpass';
    lp.frequency.setValueAtTime(isClean?5200:2800,now);
    lp.frequency.exponentialRampToValueAtTime(isClean?1600:900,now+1.1);
    const g=c.createGain();
    g.gain.setValueAtTime(.68*vel,now);
    g.gain.exponentialRampToValueAtTime(.0001,now+dur);
    src.connect(lp);lp.connect(g);g.connect(cleanIn);
    src.start(now);

    v.stop=()=>{
      try{
        const t=c.currentTime;
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(Math.max(.0001,g.gain.value),t);
        g.gain.exponentialRampToValueAtTime(.0001,t+.06);
        src.stop(t+.07);
      }catch(_){}
    };
  }

  activeVoices.push(v);
  setNoteUI(midi);
}

function setNoteUI(midi){
  curNoteText=chordLabel(midi);
  if(noteEl){
    noteEl.textContent=curNoteText;
    noteEl.classList.add('pop');
    lastNotePop=performance.now();
  }
}

/* ---------- Gnistor ---------- */
function spawnSparks(x,y,count,col){
  if(REDUCE)count=Math.min(count,4);
  for(let i=0;i<count;i++){
    const a=Math.random()*Math.PI*2;
    const spd=1.8+Math.random()*7.5;
    sparks.push({
      x,y,
      vx:Math.cos(a)*spd,
      vy:Math.sin(a)*spd-1.2,
      life:1,
      decay:.024+Math.random()*.03,
      size:1.5+Math.random()*2.8,
      col:col||(Math.random()<.45?'#fff8e6':Math.random()<.7?'#ffb347':'#ff6a2b')
    });
  }
  if(sparks.length>260)sparks.splice(0,sparks.length-260);
}

function pluckSolo(mx,my,midi,vel=.9){
  soloStr.amp=Math.min(46,24+vel*22);
  soloStr.glow=1;
  soloStr.midi=midi;
  soloStr.freq=midiToFreq(midi);
  soloStr.pluckT=Math.max(.18,Math.min(.82,.5+(Math.random()-.5)*.2));
  soloLastPluck=performance.now();
  spawnSparks(mx,my,soundId==='rock'?28:18,soundId==='clean'?'#9be8ff':null);
  playGuitar(midi,vel);
}

function pluckStringIdx(idx,mx,my,vel=.85){
  const s=strState[idx];if(!s)return;
  const now=performance.now();
  if(now-s.lastHit<115)return;
  s.lastHit=now;
  s.amp=Math.min(34,18+vel*16);
  s.glow=1;
  s.pluckT=.5;
  spawnSparks(mx,my,soundId==='rock'?24:14,soundId==='clean'?'#9be8ff':null);
  playGuitar(s.midi,vel);
}

/* ---------- Kamera & MediaPipe (numHands: 2) ---------- */
function ladda(){
  if(lm2)return Promise.resolve(lm2);
  if(laddar)return laddar;
  laddar=(async()=>{
    if(!window.Vision)await new Promise((ok,fel)=>{
      const sc=document.createElement('script');sc.src=LIB+'/vision_bundle.js';sc.onload=ok;sc.onerror=()=>fel(new Error('lib'));document.head.appendChild(sc);
    });
    const v=window.Vision;
    const fil=await v.FilesetResolver.forVisionTasks(LIB+'/wasm');
    const opt=d=>({baseOptions:{modelAssetPath:LIB+'/hand_landmarker.task',delegate:d},runningMode:'VIDEO',numHands:2,
      minHandDetectionConfidence:.55,minHandPresenceConfidence:.45,minTrackingConfidence:.45});
    const ordning=MOBIL||tvingaCPU?['CPU']:['GPU','CPU'];let fel;
    for(const d of ordning){try{lm2=await v.HandLandmarker.createFromOptions(fil,opt(d));felN=0;return lm2}catch(e){fel=e}}
    throw fel;
  })();
  laddar.catch(()=>{laddar=null});
  return laddar;
}

function toScreenPt(p,W,H){
  if(!vid||!vid.videoWidth||!vid.videoHeight)return{x:(1-p.x)*W,y:p.y*H};
  const vw=vid.videoWidth,vh=vid.videoHeight;
  const sc=Math.max(W/vw,H/vh);
  const ox=(vw*sc-W)/2,oy=(vh*sc-H)/2;
  return{x:(1-p.x)*vw*sc-ox,y:p.y*vh*sc-oy};
}

function isPinching(h,wasPinch){
  const nyp=dist(h[4],h[8])/(dist(h[0],h[9])||1e-3);
  return nyp<(wasPinch?NYP_AV:NYP_PA);
}

/* ---------- Geometri-hjälpare ---------- */
function ptToSegDist(px,py,ax,ay,bx,by){
  const dx=bx-ax,dy=by-ay,len2=dx*dx+dy*dy||1;
  let t=((px-ax)*dx+(py-ay)*dy)/len2;
  t=Math.max(0,Math.min(1,t));
  const cx=ax+t*dx,cy=ay+t*dy;
  return{d:Math.hypot(px-cx,py-cy),cx,cy,t};
}

/* ---------- Rita glödande vibrerande sträng ---------- */
function drawGlowString(g,ax,ay,bx,by,amp,phase,glow,label,colCore,colGlow){
  const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1;
  const nx=-dy/len,ny=dx/len;
  const steps=32;

  const tracePath=()=>{
    g.beginPath();
    for(let i=0;i<=steps;i++){
      const t=i/steps;
      const env=Math.sin(t*Math.PI);
      const wave=Math.sin(phase)*env*amp*(1+.18*Math.sin(t*Math.PI*3));
      const x=ax+dx*t+nx*wave;
      const y=ay+dy*t+ny*wave;
      if(i===0)g.moveTo(x,y);else g.lineTo(x,y);
    }
  };

  g.save();
  g.lineCap='round';
  // Yttre glöd
  g.shadowBlur=16+glow*24;
  g.shadowColor=colGlow;
  g.strokeStyle=colGlow;
  g.lineWidth=3.5+glow*5.5;
  g.globalAlpha=.42+glow*.48;
  tracePath();g.stroke();

  // Vitglödgad kärna
  g.shadowBlur=6+glow*10;
  g.shadowColor=colCore;
  g.strokeStyle=colCore;
  g.lineWidth=1.6+glow*2.2;
  g.globalAlpha=.92;
  tracePath();g.stroke();
  g.restore();

  // Notnamn i mitten av strängen
  if(label){
    const mx=(ax+bx)/2+nx*18,my=(ay+by)/2+ny*18;
    g.save();
    g.font='800 12px ui-monospace,"Inter",monospace';
    g.textAlign='center';g.textBaseline='middle';
    const tw=g.measureText(label).width+12;
    g.fillStyle='rgba(10,12,20,.72)';
    g.beginPath();g.roundRect(mx-tw/2,my-10,tw,20,6);g.fill();
    g.strokeStyle=colGlow;g.globalAlpha=.55+glow*.4;g.lineWidth=1;g.stroke();
    g.globalAlpha=1;g.fillStyle='#fff6e0';
    g.fillText(label,mx,my+.5);
    g.restore();
  }
}

function drawHandSkeleton(g,pts){
  g.save();
  g.strokeStyle='rgba(255,220,165,.34)';
  g.lineWidth=1.5;
  for(const [a,b] of HAND_CONNS){
    g.beginPath();g.moveTo(pts[a].x,pts[a].y);g.lineTo(pts[b].x,pts[b].y);g.stroke();
  }
  for(let i=0;i<pts.length;i++){
    const isTip=i===4||i===8||i===12||i===16||i===20;
    g.fillStyle=isTip?'#fff':'rgba(255,190,110,.7)';
    g.beginPath();g.arc(pts[i].x,pts[i].y,isTip?4.2:2,0,Math.PI*2);g.fill();
  }
  g.restore();
}

/* ---------- Huvudloop ---------- */
function tick(ts){
  if(!isOpen)return;
  raf=requestAnimationFrame(tick);
  const dt=Math.min(.05,Math.max(.004,(ts-(lastFrameTs||ts))/1000));
  lastFrameTs=ts;

  const dpr=devicePixelRatio||1,W=cvs.clientWidth||innerWidth,H=cvs.clientHeight||innerHeight;
  if(cvs.width!==Math.round(W*dpr)||cvs.height!==Math.round(H*dpr)){cvs.width=Math.round(W*dpr);cvs.height=Math.round(H*dpr)}
  const g=cvs.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);

  // Handspårning
  if(camOk&&lm2&&vid&&vid.readyState>=2&&vid.currentTime!==senast){
    senast=vid.currentTime;
    try{
      const res=lm2.detectForVideo(vid,ts);
      lastHands=(res&&res.landmarks)||[];
      felN=0;
    }catch(e){
      felN++;
      if(felN>=5&&!tvingaCPU){tvingaCPU=true;lm2=null;laddar=null;ladda().catch(()=>{});}
    }
  }

  const colCore=soundId==='clean'?'#f0fbff':soundId==='acoustic'?'#fff6df':'#fff4e0';
  const colGlow=soundId==='clean'?'#38bdf8':soundId==='acoustic'?'#f59e0b':'#ff7a18';
  const notes4=scaleNotes(52,4);

  const screenHands=lastHands.map(h=>h.map(p=>toScreenPt(p,W,H)));
  // Sortera vänster till höger på skärmen
  screenHands.sort((a,b)=>a[0].x-b[0].x);
  screenHands.forEach(pts=>drawHandSkeleton(g,pts));

  // Uppdatera dämpning
  soloStr.amp*=Math.pow(.04,dt);
  soloStr.glow=Math.max(0,soloStr.glow-dt*2.4);
  soloStr.phase+=dt*(38+soloStr.midi*.45);
  strState.forEach(s=>{
    s.amp*=Math.pow(.035,dt);
    s.glow=Math.max(0,s.glow-dt*2.8);
    s.phase+=dt*(42+s.midi*.4);
  });

  if(mode==='solo'){
    let ax,ay,bx,by,hasTwo=false,pinchTriggered=false;
    if(screenHands.length>=2){
      hasTwo=true;
      const L=screenHands[0],R=screenHands[1];
      ax=(L[4].x+L[8].x)/2;ay=(L[4].y+L[8].y)/2;
      bx=(R[4].x+R[8].x)/2;by=(R[4].y+R[8].y)/2;

      const pL=isPinching(lastHands[0],pinchStates[0]);
      const pR=isPinching(lastHands[1],pinchStates[1]);
      if((pL&&!pinchStates[0])||(pR&&!pinchStates[1]))pinchTriggered=true;
      pinchStates[0]=pL;pinchStates[1]=pR;

      // Rörelsehastighet (snabb vertikal rörelse knäpper strängen)
      if(prevHandPts[0]&&prevHandPts[1]){
        const vL=Math.hypot(ax-prevHandPts[0].x,ay-prevHandPts[0].y)/dt;
        const vR=Math.hypot(bx-prevHandPts[1].x,by-prevHandPts[1].y)/dt;
        if((vL>720||vR>720)&&ts-soloLastPluck>160)pinchTriggered=true;
      }
      prevHandPts=[{x:ax,y:ay},{x:bx,y:by}];
    }else if(screenHands.length===1){
      const H0=screenHands[0];
      const py=(H0[4].y+H0[8].y)/2;
      ax=W*.12;ay=py;bx=W*.88;by=py;
      const p0=isPinching(lastHands[0],pinchStates[0]);
      if(p0&&!pinchStates[0])pinchTriggered=true;
      pinchStates[0]=p0;pinchStates[1]=false;
      prevHandPts=[{x:(H0[4].x+H0[8].x)/2,y:py}];
    }else{
      // Reservläge (mus / touch): sträng tvärs över mitten
      ax=W*.1;ay=H*.52;bx=W*.9;by=H*.52;
      prevHandPts=[];pinchStates=[false,false];
    }

    soloStr.ax=ax;soloStr.ay=ay;soloStr.bx=bx;soloStr.by=by;
    const len=Math.hypot(bx-ax,by-ay);
    const normLen=Math.max(0,Math.min(1,(len-W*.1)/(W*.65)));
    // Kort sträng = hög ton, lång sträng = låg ton
    const rawMidi=hasTwo?(76-normLen*28):(76-Math.max(0,Math.min(1,ay/H))*28);
    const midi=quantizeMidi(rawMidi);
    soloStr.midi=midi;

    if(pinchTriggered){
      pluckSolo((ax+bx)/2,(ay+by)/2,midi,.9);
    }

    // Rita ankarpunkter vid händerna
    [[ax,ay],[bx,by]].forEach(([x,y])=>{
      g.save();g.fillStyle=colCore;g.shadowBlur=14;g.shadowColor=colGlow;
      g.beginPath();g.arc(x,y,5+soloStr.glow*4,0,Math.PI*2);g.fill();g.restore();
    });
    drawGlowString(g,ax,ay,bx,by,soloStr.amp,soloStr.phase,soloStr.glow,
      chordLabel(midi),colCore,colGlow);
  }else{
    // STRÄNGAR (4 st): mellan vänster & höger hands fingertoppar (eller tvärs över skärmen)
    for(let i=0;i<4;i++){
      let ax,ay,bx,by;
      if(screenHands.length>=2){
        const tip=FINGERTIPS[i];
        ax=screenHands[0][tip].x;ay=screenHands[0][tip].y;
        bx=screenHands[1][tip].x;by=screenHands[1][tip].y;
      }else{
        const y=H*(.30+i*.145);
        ax=W*.12;ay=y;bx=W*.88;by=y;
      }
      const s=strState[i];
      s.ax=ax;s.ay=ay;s.bx=bx;s.by=by;s.midi=notes4[i];
      drawGlowString(g,ax,ay,bx,by,s.amp,s.phase,s.glow,
        chordLabel(s.midi),colCore,colGlow);

      // Om bara 1 hand syns: låt pekfingret svepa över strängarna
      if(screenHands.length===1){
        const fx=screenHands[0][8].x,fy=screenHands[0][8].y;
        const hitInfo=ptToSegDist(fx,fy,ax,ay,bx,by);
        if(hitInfo.d<24)pluckStringIdx(i,hitInfo.cx,hitInfo.cy,.82);
      }
    }
    // Med 2 händer: knytnäve / nyp eller snabb rörelse slår an närmaste sträng
    if(screenHands.length>=2){
      screenHands.forEach((pts,hi)=>{
        const fx=pts[8].x,fy=pts[8].y;
        const was=pinchStates[hi],nowP=isPinching(lastHands[hi],was);
        const prev=prevHandPts[hi];
        const spd=prev?Math.hypot(fx-prev.x,fy-prev.y)/dt:0;
        if((nowP&&!was)||spd>680){
          // Slå an strängen närmast nypet/fingret
          let bestI=0,bestD=999,bestPt={cx:fx,cy:fy};
          for(let i=0;i<4;i++){
            const s=strState[i];
            const info=ptToSegDist(fx,fy,s.ax,s.ay,s.bx,s.by);
            if(info.d<bestD){bestD=info.d;bestI=i;bestPt=info}
          }
          if(bestD<140)pluckStringIdx(bestI,bestPt.cx,bestPt.cy,.9);
        }
        pinchStates[hi]=nowP;
        prevHandPts[hi]={x:fx,y:fy};
      });
    }
  }

  // Rita & uppdatera gnistor
  for(let i=sparks.length-1;i>=0;i--){
    const sp=sparks[i];
    sp.x+=sp.vx;sp.y+=sp.vy;sp.vy+=.18;sp.life-=sp.decay;
    if(sp.life<=0){sparks.splice(i,1);continue}
    g.save();
    g.globalAlpha=Math.max(0,sp.life);
    g.fillStyle=sp.col;
    g.shadowBlur=10;g.shadowColor=sp.col;
    g.beginPath();g.arc(sp.x,sp.y,sp.size*sp.life,0,Math.PI*2);g.fill();
    g.restore();
  }

  if(noteEl&&noteEl.classList.contains('pop')&&ts-lastNotePop>140){
    noteEl.classList.remove('pop');
  }
}

/* ---------- Mus / touch ---------- */
function handlePointerMove(x,y){
  if(!ptrDown)return;
  if(mode==='strings'){
    for(let i=0;i<4;i++){
      const s=strState[i];
      const d=ptToSegDist(x,y,s.ax,s.ay,s.bx,s.by);
      const pd=ptToSegDist(ptrPrevX,ptrPrevY,s.ax,s.ay,s.bx,s.by);
      if(d.d<24||((y-s.ay)*(ptrPrevY-s.ay)<0)){
        pluckStringIdx(i,d.cx,d.cy,.88);
      }else if(pd.d>28&&d.d<28){
        pluckStringIdx(i,d.cx,d.cy,.85);
      }
    }
  }
  ptrPrevX=x;ptrPrevY=y;
}

/* ---------- UI & livscykel ---------- */
function updateHint(){
  if(!hintEl)return;
  hintEl.textContent=mode==='solo'
    ?'Spänn mellan händerna (längd = ton) · Nyp/knäpp för gnistor · Klicka eller Mellanslag funkar också!'
    :'4 strängar mellan fingertopparna · Svep eller nyp för gnistor och ackord!';
}

function build(){
  if(ov)return;
  ov=document.createElement('div');
  ov.className='gt-ov';
  ov.hidden=true;
  ov.setAttribute('role','dialog');
  ov.setAttribute('aria-label','Luftgitarr');
  ov.innerHTML=`
    <video class="gt-vid" muted playsinline></video>
    <div class="gt-shade"></div>
    <div class="gt-hit"></div>
    <canvas class="gt-cvs"></canvas>
    <div class="gt-top">
      <div class="gt-group">
        <div class="gt-seg" role="group" aria-label="Spelläge">
          <button type="button" data-gtmode="solo" class="on">SOLO (1 STRÄNG)</button>
          <button type="button" data-gtmode="strings">STRÄNGAR (4 ST)</button>
        </div>
        <select class="gt-sel" id="gtSound" aria-label="Gitarrljud">${SOUNDS.map(s=>`<option value="${s.id}">${s.n}</option>`).join('')}</select>
        <select class="gt-sel" id="gtKey" aria-label="Tonart">${KEYS.map((k,i)=>`<option value="${i}"${i===keyIdx?' selected':''}>${k}</option>`).join('')}</select>
        <select class="gt-sel" id="gtScale" aria-label="Skala">${SCALES.map((s,i)=>`<option value="${i}"${i===scaleIdx?' selected':''}>${s.n}</option>`).join('')}</select>
        <button type="button" class="gt-btn on" id="gtSnap" title="Snäpp tonerna till skalan">SNÄPP</button>
      </div>
      <button type="button" class="gt-x" id="gtClose" aria-label="Stäng luftgitarr" title="Stäng (Esc)">✕</button>
    </div>
    <div class="gt-hud">
      <div class="gt-note" id="gtNote">—</div>
      <div class="gt-hint" id="gtHint"></div>
    </div>
    <div class="gt-msg" id="gtMsg" hidden></div>
  `;
  document.body.appendChild(ov);
  vid=ov.querySelector('.gt-vid');
  cvs=ov.querySelector('.gt-cvs');
  hit=ov.querySelector('.gt-hit');
  msgEl=ov.querySelector('#gtMsg');
  noteEl=ov.querySelector('#gtNote');
  hintEl=ov.querySelector('#gtHint');

  ov.querySelector('#gtClose').onclick=close;
  ov.querySelectorAll('[data-gtmode]').forEach(b=>{
    b.onclick=()=>{
      mode=b.dataset.gtmode;
      ov.querySelectorAll('[data-gtmode]').forEach(x=>x.classList.toggle('on',x.dataset.gtmode===mode));
      ov.querySelector('#gtSnap').hidden=mode!=='solo';
      updateHint();
    };
  });
  ov.querySelector('#gtSound').onchange=e=>{soundId=e.target.value;e.target.blur()};
  ov.querySelector('#gtKey').onchange=e=>{keyIdx=+e.target.value;e.target.blur()};
  ov.querySelector('#gtScale').onchange=e=>{scaleIdx=+e.target.value;e.target.blur()};
  ov.querySelector('#gtSnap').onclick=e=>{
    snapScale=!snapScale;
    e.currentTarget.classList.toggle('on',snapScale);
    e.currentTarget.textContent=snapScale?'SNÄPP':'GLID';
  };

  hit.addEventListener('pointerdown',e=>{
    ptrDown=true;ptrId=e.pointerId;ptrX=ptrPrevX=e.clientX;ptrPrevY=ptrY=e.clientY;
    try{hit.setPointerCapture(e.pointerId)}catch(_){}
    if(mode==='solo'){
      const W=cvs.clientWidth||innerWidth,H=cvs.clientHeight||innerHeight;
      const midi=quantizeMidi(76-Math.max(0,Math.min(1,e.clientY/H))*28);
      pluckSolo(e.clientX,e.clientY,midi,.9);
    }else{
      handlePointerMove(e.clientX,e.clientY);
    }
  });
  hit.addEventListener('pointermove',e=>{
    if(!ptrDown||e.pointerId!==ptrId)return;
    handlePointerMove(e.clientX,e.clientY);
  });
  const endPtr=()=>{ptrDown=false;ptrId=null};
  hit.addEventListener('pointerup',endPtr);
  hit.addEventListener('pointercancel',endPtr);

  updateHint();
}

function showMsg(txt){
  if(!msgEl)return;
  if(!txt){msgEl.hidden=true;return}
  msgEl.textContent=txt;msgEl.hidden=false;
}

async function startCam(){
  camOk=false;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
    showMsg('Ingen kamera tillgänglig — spela med mus eller touch!');
    setTimeout(()=>showMsg(''),2600);
    return;
  }
  showMsg('Startar kamera & handspårning …');
  try{
    const [s]=await Promise.all([
      navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false}),
      ladda()
    ]);
    if(!isOpen){s.getTracks().forEach(t=>t.stop());return}
    strom=s;vid.srcObject=s;await vid.play();
    camOk=true;showMsg('');
  }catch(e){
    if(!isOpen)return;
    showMsg('Kameran startade inte — du kan fortfarande spela med mus eller touch!');
    setTimeout(()=>showMsg(''),3200);
  }
}

function open(){
  build();
  // Hämta Musiklabbets tonart om den finns
  const m=window.MPTrummaskin;
  if(m&&m.hand&&typeof m.hand.tonart==='function'){
    const tk=m.hand.tonart();
    if(typeof tk==='number'){keyIdx=((tk%12)+12)%12;ov.querySelector('#gtKey').value=String(keyIdx)}
  }
  isOpen=true;ov.hidden=false;
  sparks=[];lastHands=[];prevHandPts=[];pinchStates=[false,false];lastFrameTs=0;senast=-1;
  ensureAudio();
  updateHint();
  startCam();
  if(!raf)raf=requestAnimationFrame(tick);
}

function close(){
  isOpen=false;cancelAnimationFrame(raf);raf=0;
  stopAllVoices();
  if(strom){strom.getTracks().forEach(t=>t.stop());strom=null}
  if(vid)vid.srcObject=null;
  camOk=false;lastHands=[];sparks=[];
  if(ov)ov.hidden=true;
}

document.addEventListener('keydown',e=>{
  if(!isOpen)return;
  if(e.key==='Escape'){e.stopPropagation();close();return}
  if(e.key===' '&&!e.repeat){
    e.preventDefault();
    const W=cvs.clientWidth||innerWidth,H=cvs.clientHeight||innerHeight;
    if(mode==='solo')pluckSolo(W/2,H*.52,soloStr.midi||57,.9);
    else{
      for(let i=0;i<4;i++)setTimeout(()=>isOpen&&pluckStringIdx(i,W*.5,H*(.30+i*.145),.82),i*45);
    }
  }
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&isOpen)close()});

window.PPLuftGitarr={
  open,close,
  _test:{
    get isOpen(){return isOpen},
    get mode(){return mode},
    get sound(){return soundId},
    get sparks(){return sparks.length},
    pluck:(i=0)=>{
      const W=cvs?cvs.clientWidth||800:800,H=cvs?cvs.clientHeight||600:600;
      if(mode==='solo')pluckSolo(W/2,H*.5,57,.9);
      else pluckStringIdx(i%4,W/2,H*(.3+i*.14),.9);
    }
  }
};
})();

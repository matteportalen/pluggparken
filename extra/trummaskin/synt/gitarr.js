/* ⚡ LUFTGITARR (spänn ut egna strängar i luften) för Musiklabbet (dec 2026):
   Spänn ut hur många glödande strängar du vill – de sitter kvar exakt där du drar dem!
   - Med händer (kamera):
     * NYP (tumme + pekfinger) med 1 hand: sätt startpunkt → dra ut → släpp för att spänna fast!
     * NYP med 2 händer samtidigt i BYGG-läge: spänn strängen direkt mellan händerna → släpp för att fästa!
     * ÖPPEN HAND (eller SPELA-läge): svep pekfingret över dina strängar för vibrerande våg, gnistor & ljud!
   - Med mus / touch:
     * I BYGG: dra för att spänna ut en ny sträng (längden = tonhöjden), släpp för att fästa.
     * I SPELA: svep/dra över strängarna för att spela dem!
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
const MOBIL=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent);
const REDUCE=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const MAX_VOICES=8,NYP_PA=.31,NYP_AV=.46,MIN_LEN_PX=42;

let ov=null,vid=null,cvs=null,hit=null,msgEl=null,noteEl=null,hintEl=null,countEl=null;
let isOpen=false,camOk=false;
let tool='build'; // 'build' (spänn ut + spela med öppen hand) | 'play' (bara spela)
let soundId='rock';
let keyIdx=9,scaleIdx=0,snapScale=true; // default A pentatonisk
let lm2=null,laddar=null,strom=null,raf=0,senast=-1,tvingaCPU=false,felN=0;

// Ljudmotor
let ac=null,masterGain=null,rockIn=null,cleanIn=null,activeVoices=[];

// Utspända strängar: {ax,ay,bx,by (normaliserade 0..1), midi, amp, phase, glow, lastHit, pluckT}
let strings=[];
// Pågående drag med mus/touch
let ptrDraft=null; // {ax,ay,bx,by}
// Pågående drag med händer: 1 hand nyp [0/1] eller 2-hands-brygga
let handPinch=[false,false];
let handDraft=[null,null]; // {ax,ay,bx,by} i skärmpixlar
let prevHandPts=[null,null];
let lastHands=[];

// Övrigt UI/FX
let sparks=[],lastFrameTs=0,lastNotePop=0;
let ptrDown=false,ptrId=null,ptrPrevX=0,ptrPrevY=0;

const midiToFreq=m=>440*Math.pow(2,(m-69)/12);
const midiName=m=>KEYS[((m%12)+12)%12]+(Math.floor(m/12)-1);
const chordLabel=m=>soundId==='rock'?KEYS[((m%12)+12)%12]+'5':midiName(m);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

function quantizeMidi(rawMidi){
  if(!snapScale)return Math.round(rawMidi);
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

// Kort sträng = hög ton, lång sträng = låg ton (normaliserat mot skärmens bredd/minsta dimension)
function midiFromLength(lenPx,W,H){
  const ref=Math.min(W,H);
  const norm=Math.max(0,Math.min(1,(lenPx-ref*.08)/(ref*.85)));
  const raw=79-norm*32; // ungefär G5 (kort) ner till C3 (lång)
  return quantizeMidi(raw);
}

/* ---------- Ljudmotor: Rock (Dist powerchord), Ren elgitarr & Akustisk (Karplus-Strong) ---------- */
function makeDistCurve(amount){
  const n=1024,curve=new Float32Array(n);
  for(let i=0;i<n;i++){
    const x=i*2/n-1;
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

  const delay=c.createDelay(.5);
  delay.delayTime.value=.19;
  const fb=c.createGain();fb.gain.value=.24;
  const dlp=c.createBiquadFilter();dlp.type='lowpass';dlp.frequency.value=2600;
  const dwet=c.createGain();dwet.gain.value=.22;
  delay.connect(dlp);dlp.connect(fb);fb.connect(delay);dlp.connect(dwet);dwet.connect(masterGain);

  rockIn=c.createGain();rockIn.gain.value=.9;
  const shaper=c.createWaveShaper();shaper.curve=makeDistCurve(7.5);shaper.oversample='2x';
  const preHp=c.createBiquadFilter();preHp.type='highpass';preHp.frequency.value=95;
  const mid=c.createBiquadFilter();mid.type='peaking';mid.frequency.value=1350;mid.Q.value=1.2;mid.gain.value=4.5;
  const cab=c.createBiquadFilter();cab.type='lowpass';cab.frequency.value=3400;cab.Q.value=.9;
  const rockOut=c.createGain();rockOut.gain.value=.34;
  rockIn.connect(preHp);preHp.connect(shaper);shaper.connect(mid);mid.connect(cab);cab.connect(rockOut);
  rockOut.connect(masterGain);rockOut.connect(delay);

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

function playGuitar(midi,vel=.88){
  const c=ensureAudio();if(!c)return;
  stopOldestVoices();
  const now=c.currentTime+.005;
  const freq=midiToFreq(midi);
  const v={stop:()=>{}};

  if(soundId==='rock'){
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
      const o=c.createOscillator(),og=c.createGain();
      o.type=i===0?'sawtooth':'triangle';
      o.frequency.setValueAtTime(freq*rat*1.018,now);
      o.frequency.exponentialRampToValueAtTime(freq*rat,now+.028);
      og.gain.value=gains[i];
      o.connect(og);og.connect(g);
      o.start(now);o.stop(now+1.5);
      oscs.push(o);
    });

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
  if(noteEl){
    noteEl.textContent=chordLabel(midi);
    noteEl.classList.add('pop');
    lastNotePop=performance.now();
  }
}

/* ---------- Gnistor & sträng-hantering ---------- */
function spawnSparks(x,y,count,col){
  if(REDUCE)count=Math.min(count,5);
  for(let i=0;i<count;i++){
    const a=Math.random()*Math.PI*2;
    const spd=1.8+Math.random()*7.5;
    sparks.push({
      x,y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd-1.2,
      life:1,decay:.022+Math.random()*.028,
      size:1.5+Math.random()*2.8,
      col:col||(Math.random()<.45?'#fff8e6':Math.random()<.7?'#ffb347':'#ff6a2b')
    });
  }
  if(sparks.length>320)sparks.splice(0,sparks.length-320);
}

function updateCount(){
  if(countEl)countEl.textContent=strings.length+' st';
}

function addStringPx(ax,ay,bx,by,W,H){
  const len=Math.hypot(bx-ax,by-ay);
  if(len<MIN_LEN_PX)return null;
  const midi=midiFromLength(len,W,H);
  const s={
    ax:ax/W,ay:ay/H,bx:bx/W,by:by/H,
    midi,amp:28,phase:0,glow:1,lastHit:performance.now(),pluckT:.5
  };
  strings.push(s);
  updateCount();
  spawnSparks(ax,ay,10);
  spawnSparks(bx,by,10);
  playGuitar(midi,.9);
  return s;
}

function pluckString(s,mx,my,vel=.88){
  const now=performance.now();
  if(now-s.lastHit<130)return;
  s.lastHit=now;
  s.amp=Math.min(38,20+vel*18);
  s.glow=1;
  spawnSparks(mx,my,soundId==='rock'?26:16,soundId==='clean'?'#9be8ff':null);
  playGuitar(s.midi,vel);
}

/* ---------- Geometri: korsning & avstånd mellan linjesegment ---------- */
function ptToSegDist(px,py,ax,ay,bx,by){
  const dx=bx-ax,dy=by-ay,len2=dx*dx+dy*dy||1;
  let t=((px-ax)*dx+(py-ay)*dy)/len2;
  t=Math.max(0,Math.min(1,t));
  const cx=ax+t*dx,cy=ay+t*dy;
  return{d:Math.hypot(px-cx,py-cy),cx,cy,t};
}

function segCross(p1x,p1y,p2x,p2y,ax,ay,bx,by){
  const d1=(bx-ax)*(p1y-ay)-(by-ay)*(p1x-ax);
  const d2=(bx-ax)*(p2y-ay)-(by-ay)*(p2x-ax);
  const d3=(p2x-p1x)*(ay-p1y)-(p2y-p1y)*(ax-p1x);
  const d4=(p2x-p1x)*(by-p1y)-(p2y-p1y)*(bx-p1x);
  return ((d1>0&&d2<0)||(d1<0&&d2>0))&&((d3>0&&d4<0)||(d3<0&&d4>0));
}

function checkSwipe(prevX,prevY,x,y,W,H,vel=.88){
  for(const s of strings){
    const ax=s.ax*W,ay=s.ay*H,bx=s.bx*W,by=s.by*H;
    const hitInfo=ptToSegDist(x,y,ax,ay,bx,by);
    const crossed=prevX!==null&&segCross(prevX,prevY,x,y,ax,ay,bx,by);
    if(crossed||hitInfo.d<20){
      pluckString(s,hitInfo.cx,hitInfo.cy,vel);
    }
  }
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

/* ---------- Rita glödande sträng & hand ---------- */
function drawGlowString(g,ax,ay,bx,by,amp,phase,glow,label,colCore,colGlow,dashed=false){
  const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1;
  const nx=-dy/len,ny=dx/len;
  const steps=28;

  const tracePath=()=>{
    g.beginPath();
    for(let i=0;i<=steps;i++){
      const t=i/steps;
      const env=Math.sin(t*Math.PI);
      const wave=dashed?0:Math.sin(phase)*env*amp*(1+.16*Math.sin(t*Math.PI*3));
      const x=ax+dx*t+nx*wave;
      const y=ay+dy*t+ny*wave;
      if(i===0)g.moveTo(x,y);else g.lineTo(x,y);
    }
  };

  g.save();
  g.lineCap='round';
  if(dashed)g.setLineDash([7,6]);
  g.shadowBlur=14+glow*24;
  g.shadowColor=colGlow;
  g.strokeStyle=colGlow;
  g.lineWidth=3.2+glow*5;
  g.globalAlpha=dashed?.72:(.46+glow*.46);
  tracePath();g.stroke();

  g.shadowBlur=5+glow*10;
  g.shadowColor=colCore;
  g.strokeStyle=colCore;
  g.lineWidth=1.5+glow*2;
  g.globalAlpha=.94;
  tracePath();g.stroke();
  g.restore();

  // Små glödande fästpunkter
  [[ax,ay],[bx,by]].forEach(([x,y])=>{
    g.save();
    g.fillStyle=colCore;g.shadowBlur=10;g.shadowColor=colGlow;
    g.beginPath();g.arc(x,y,dashed?5:3.8,0,Math.PI*2);g.fill();
    g.restore();
  });

  if(label){
    const mx=(ax+bx)/2+nx*17,my=(ay+by)/2+ny*17;
    g.save();
    g.font='800 11.5px ui-monospace,"Inter",monospace';
    g.textAlign='center';g.textBaseline='middle';
    const tw=g.measureText(label).width+11;
    g.fillStyle='rgba(10,12,20,.78)';
    g.beginPath();g.roundRect(mx-tw/2,my-9.5,tw,19,6);g.fill();
    g.strokeStyle=colGlow;g.globalAlpha=.6+glow*.4;g.lineWidth=1;g.stroke();
    g.globalAlpha=1;g.fillStyle='#fff6e0';
    g.fillText(label,mx,my+.5);
    g.restore();
  }
}

function drawHandSkeleton(g,pts){
  g.save();
  g.strokeStyle='rgba(255,220,165,.32)';
  g.lineWidth=1.5;
  for(const [a,b] of HAND_CONNS){
    g.beginPath();g.moveTo(pts[a].x,pts[a].y);g.lineTo(pts[b].x,pts[b].y);g.stroke();
  }
  for(let i=0;i<pts.length;i++){
    const isTip=i===4||i===8||i===12||i===16||i===20;
    g.fillStyle=isTip?'#fff':'rgba(255,190,110,.7)';
    g.beginPath();g.arc(pts[i].x,pts[i].y,isTip?4:1.9,0,Math.PI*2);g.fill();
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

  // Rita alla utspända strängar (de ligger alltid kvar exakt där man drog dem!)
  for(const s of strings){
    s.amp*=Math.pow(.035,dt);
    s.glow=Math.max(0,s.glow-dt*2.4);
    s.phase+=dt*(40+s.midi*.42);
    drawGlowString(g,s.ax*W,s.ay*H,s.bx*W,s.by*H,s.amp,s.phase,s.glow,chordLabel(s.midi),colCore,colGlow,false);
  }

  // Handhantering
  const screenHands=lastHands.map(h=>h.map(p=>toScreenPt(p,W,H)));
  screenHands.sort((a,b)=>a[0].x-b[0].x);
  screenHands.forEach(pts=>drawHandSkeleton(g,pts));

  // Spårning av upp till 2 händer
  for(let hi=0;hi<2;hi++){
    const pts=screenHands[hi];
    if(!pts){
      // Om en hand försvinner under ett nyp-drag, fäst strängen om den är tillräckligt lång
      if(handDraft[hi]){
        addStringPx(handDraft[hi].ax,handDraft[hi].ay,handDraft[hi].bx,handDraft[hi].by,W,H);
        handDraft[hi]=null;
      }
      handPinch[hi]=false;prevHandPts[hi]=null;
      continue;
    }
    const rawH=lastHands[hi];
    const pinchX=(pts[4].x+pts[8].x)/2,pinchY=(pts[4].y+pts[8].y)/2;
    const tipX=pts[8].x,tipY=pts[8].y;
    const wasP=handPinch[hi];
    const nowP=rawH?isPinching(rawH,wasP):false;

    if(tool==='build'){
      if(nowP&&!wasP){
        // Starta ny sträng!
        handDraft[hi]={ax:pinchX,ay:pinchY,bx:pinchX,by:pinchY,lastMidi:null,lastPlay:0};
      }else if(nowP&&handDraft[hi]){
        handDraft[hi].bx=pinchX;handDraft[hi].by=pinchY;
      }else if(!nowP&&wasP&&handDraft[hi]){
        // Släpp -> strängen spänns fast där man drog den!
        addStringPx(handDraft[hi].ax,handDraft[hi].ay,handDraft[hi].bx,handDraft[hi].by,W,H);
        handDraft[hi]=null;
      }else if(!nowP){
        // Öppen hand -> svep över befintliga strängar för att spela!
        const prev=prevHandPts[hi];
        checkSwipe(prev?prev.x:null,prev?prev.y:null,tipX,tipY,W,H,.9);
      }
    }else{
      // SPELA-läge: pekfingret spelar alltid strängarna
      const prev=prevHandPts[hi];
      checkSwipe(prev?prev.x:null,prev?prev.y:null,tipX,tipY,W,H,.9);
      if(handDraft[hi])handDraft[hi]=null;
    }

    handPinch[hi]=nowP;
    prevHandPts[hi]={x:tipX,y:tipY};
  }

  // Rita pågående hand-drag (streckad förhandsgranskning + tonnamn + förhandston vid tonbyte)
  for(let hi=0;hi<2;hi++){
    const dr=handDraft[hi];
    if(!dr)continue;
    const len=Math.hypot(dr.bx-dr.ax,dr.by-dr.ay);
    let lbl='Dra ut…';
    if(len>=MIN_LEN_PX){
      const m=midiFromLength(len,W,H);
      lbl=chordLabel(m);
      if(m!==dr.lastMidi&&ts-(dr.lastPlay||0)>65){
        dr.lastMidi=m;dr.lastPlay=ts;
        playGuitar(m,.6);
        spawnSparks(dr.bx,dr.by,6,soundId==='clean'?'#9be8ff':null);
      }
    }
    drawGlowString(g,dr.ax,dr.ay,dr.bx,dr.by,0,0,1,lbl,'#ffffff','#ffd166',true);
  }

  // Rita pågående mus-/touch-drag (spelar ny ton varje gång strängen byter ton!)
  if(ptrDraft){
    const len=Math.hypot(ptrDraft.bx-ptrDraft.ax,ptrDraft.by-ptrDraft.ay);
    let lbl='Dra ut…';
    if(len>=MIN_LEN_PX){
      const m=midiFromLength(len,W,H);
      lbl=chordLabel(m);
      if(m!==ptrDraft.lastMidi&&ts-(ptrDraft.lastPlay||0)>65){
        ptrDraft.lastMidi=m;ptrDraft.lastPlay=ts;
        playGuitar(m,.6);
        spawnSparks(ptrDraft.bx,ptrDraft.by,6,soundId==='clean'?'#9be8ff':null);
      }
    }
    drawGlowString(g,ptrDraft.ax,ptrDraft.ay,ptrDraft.bx,ptrDraft.by,0,0,1,lbl,'#ffffff','#ffd166',true);
  }

  // Gnistor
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

/* ---------- UI & livscykel ---------- */
function updateHint(){
  if(!hintEl)return;
  hintEl.textContent=tool==='build'
    ?'Nyp & dra ut egna strängar (längd = ton) · Släpp för att fästa · Öppen hand spelar!'
    :'Svep över dina utspända strängar för gnistor och ljud!';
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
        <div class="gt-seg" role="group" aria-label="Verktyg">
          <button type="button" data-gttool="build" class="on">✏️ SPÄNN</button>
          <button type="button" data-gttool="play">🔥 SPELA</button>
        </div>
        <select class="gt-sel" id="gtSound" aria-label="Gitarrljud">${SOUNDS.map(s=>`<option value="${s.id}">${s.n}</option>`).join('')}</select>
        <select class="gt-sel" id="gtKey" aria-label="Tonart">${KEYS.map((k,i)=>`<option value="${i}"${i===keyIdx?' selected':''}>${k}</option>`).join('')}</select>
        <select class="gt-sel" id="gtScale" aria-label="Skala">${SCALES.map((s,i)=>`<option value="${i}"${i===scaleIdx?' selected':''}>${s.n}</option>`).join('')}</select>
        <button type="button" class="gt-btn on" id="gtSnap" title="Snäpp tonerna till skalan">SNÄPP</button>
        <button type="button" class="gt-btn" id="gtUndo" title="Ta bort senaste strängen">↶ ÅNGRA</button>
        <button type="button" class="gt-btn" id="gtClear" title="Rensa alla strängar">🗑 RENSA</button>
        <span class="gt-btn" id="gtCount" style="display:inline-flex;align-items:center;pointer-events:none;opacity:.85">0 st</span>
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
  countEl=ov.querySelector('#gtCount');

  ov.querySelector('#gtClose').onclick=close;
  ov.querySelectorAll('[data-gttool]').forEach(b=>{
    b.onclick=()=>{
      tool=b.dataset.gttool;
      ov.querySelectorAll('[data-gttool]').forEach(x=>x.classList.toggle('on',x.dataset.gttool===tool));
      ptrDraft=null;handDraft=[null,null];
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
  ov.querySelector('#gtUndo').onclick=()=>{strings.pop();updateCount()};
  ov.querySelector('#gtClear').onclick=()=>{strings=[];updateCount()};

  // Mus / touch: dra ut nya strängar i SPÄNN, svep & spela i SPELA
  hit.addEventListener('pointerdown',e=>{
    ptrDown=true;ptrId=e.pointerId;ptrPrevX=e.clientX;ptrPrevY=e.clientY;
    try{hit.setPointerCapture(e.pointerId)}catch(_){}
    if(tool==='build'){
      ptrDraft={ax:e.clientX,ay:e.clientY,bx:e.clientX,by:e.clientY,lastMidi:null,lastPlay:0};
    }else{
      const W=cvs.clientWidth||innerWidth,H=cvs.clientHeight||innerHeight;
      checkSwipe(null,null,e.clientX,e.clientY,W,H,.9);
    }
  });
  hit.addEventListener('pointermove',e=>{
    if(!ptrDown||e.pointerId!==ptrId)return;
    if(tool==='build'&&ptrDraft){
      ptrDraft.bx=e.clientX;ptrDraft.by=e.clientY;
    }else{
      const W=cvs.clientWidth||innerWidth,H=cvs.clientHeight||innerHeight;
      checkSwipe(ptrPrevX,ptrPrevY,e.clientX,e.clientY,W,H,.9);
    }
    ptrPrevX=e.clientX;ptrPrevY=e.clientY;
  });
  const endPtr=()=>{
    if(tool==='build'&&ptrDraft){
      const W=cvs.clientWidth||innerWidth,H=cvs.clientHeight||innerHeight;
      addStringPx(ptrDraft.ax,ptrDraft.ay,ptrDraft.bx,ptrDraft.by,W,H);
      ptrDraft=null;
    }
    ptrDown=false;ptrId=null;
  };
  hit.addEventListener('pointerup',endPtr);
  hit.addEventListener('pointercancel',endPtr);

  updateHint();
  updateCount();
}

function showMsg(txt){
  if(!msgEl)return;
  if(!txt){msgEl.hidden=true;return}
  msgEl.textContent=txt;msgEl.hidden=false;
}

async function startCam(){
  camOk=false;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
    showMsg('Ingen kamera — dra för att spänna egna strängar!');
    setTimeout(()=>showMsg(''),2800);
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
    showMsg('Kameran startade inte — dra med mus/finger för att spänna egna strängar!');
    setTimeout(()=>showMsg(''),3200);
  }
}

function open(){
  build();
  const m=window.MPTrummaskin;
  if(m&&m.hand&&typeof m.hand.tonart==='function'){
    const tk=m.hand.tonart();
    if(typeof tk==='number'){keyIdx=((tk%12)+12)%12;ov.querySelector('#gtKey').value=String(keyIdx)}
  }
  isOpen=true;ov.hidden=false;
  sparks=[];lastHands=[];prevHandPts=[null,null];handPinch=[false,false];handDraft=[null,null];ptrDraft=null;lastFrameTs=0;senast=-1;
  ensureAudio();
  updateHint();
  updateCount();
  startCam();
  if(!raf)raf=requestAnimationFrame(tick);
}

function close(){
  isOpen=false;cancelAnimationFrame(raf);raf=0;
  stopAllVoices();
  if(strom){strom.getTracks().forEach(t=>t.stop());strom=null}
  if(vid)vid.srcObject=null;
  camOk=false;lastHands=[];sparks=[];ptrDraft=null;handDraft=[null,null];
  if(ov)ov.hidden=true;
}

document.addEventListener('keydown',e=>{
  if(!isOpen)return;
  if(e.key==='Escape'){e.stopPropagation();close();return}
  if(e.key===' '&&!e.repeat){
    e.preventDefault();
    const W=cvs.clientWidth||innerWidth,H=cvs.clientHeight||innerHeight;
    strings.forEach((s,i)=>setTimeout(()=>isOpen&&pluckString(s,((s.ax+s.bx)/2)*W,((s.ay+s.by)/2)*H,.85),i*55));
  }
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&isOpen)close()});

window.PPLuftGitarr={
  open,close,
  _test:{
    get isOpen(){return isOpen},
    get tool(){return tool},
    get count(){return strings.length},
    get sparks(){return sparks.length},
    add:(ax,ay,bx,by)=>{
      const W=cvs?cvs.clientWidth||800:800,H=cvs?cvs.clientHeight||600:600;
      return addStringPx(ax,ay,bx,by,W,H);
    },
    pluckAll:()=>{
      const W=cvs?cvs.clientWidth||800:800,H=cvs?cvs.clientHeight||600:600;
      strings.forEach(s=>pluckString(s,((s.ax+s.bx)/2)*W,((s.ay+s.by)/2)*H,.9));
    }
  }
};
})();

/* ⛶ LIVE-LOOPER i helskärm (dec 2026) — 4-kanals bords-looper för liggande mobil och dator,
   med kompakt 2-spalts TON & FX-panel per spår (🎛) direkt över mittenytan. */
(()=>{'use strict';
let host=null,ov=null,isOpen=false,rafId=0,fxTrack=-1;
const LTXT={tom:'TOM',vantar:'VÄNTAR',rec:'REC',loop:'LOOP',ovr:'OVERDUB'};
const FXPRE={ren:{echo:0,hall:0,flang:0,filt:0},drom:{echo:48,hall:74,flang:12,filt:-18},radio:{echo:10,hall:8,flang:0,filt:60},rymd:{echo:66,hall:82,flang:58,filt:12},vatten:{echo:24,hall:58,flang:22,filt:-72}};

const hasActiveFx=l=>!!(l.fx&&(l.fx.pitch||l.fx.rost||l.fx.rev||l.fx.tune||l.fx.echo||l.fx.hall||l.fx.flang||Math.abs(l.fx.filt||0)>3));

function mount(h){
  host=h;
  const voices=host.voices||['INGEN'];
  const tunes=host.tunes||['AV','MJUK','MEDEL','HÅRD'];
  ov=document.createElement('div');
  ov.className='ll-ov';ov.id='pp-looplive';ov.hidden=true;
  ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Live-looper i helskärm');
  ov.innerHTML=`
    <div class="ll-box" id="llBox">
      <div class="ll-top">
        <span class="ll-brand">LIVE <i>LS-4</i></span>
        <button type="button" class="ll-btn" id="llMic">🎤 MIK</button>
        <span class="ll-meter" aria-hidden="true"><i id="llMeter"></i></span>
        <button type="button" class="ll-btn play" id="llPlay">▶ PLAY</button>
        <span class="ll-bpm" id="llBpm">90 BPM</span>
        <button type="button" class="ll-btn" id="llMode" title="Växla mellan Håll inne (direkt) och I takt (4 slag nedräkning)">✋ HÅLL</button>
        <button type="button" class="ll-btn" id="llUndo" title="Ångra senaste">↶ ÅNGRA</button>
        <span class="ll-spacer"></span>
        <button type="button" class="ll-x" id="llClose" aria-label="Stäng live-looper (Esc)">✕</button>
      </div>
      <div class="ll-mid">
        <div class="ll-chs" id="llChs">
          ${[0,1,2,3].map(i=>`
            <div class="ll-ch" data-ll="${i}" style="--sk:${host.colors[i]}">
              <div class="ll-ch-head">
                <b data-llnm>L${i+1}</b>
                <span class="ll-ch-st" data-llst>TOM</span>
                <button type="button" class="ll-ch-fx" data-llfxopen title="Ton &amp; FX för spår ${i+1}">🎛</button>
                <button type="button" class="ll-ch-clr" data-llclr title="Töm spår">✕</button>
              </div>
              <div class="ll-ringwrap">
                <button type="button" class="ll-rec" data-llrec aria-label="Spela in spår ${i+1}"><span>●</span></button>
              </div>
              <canvas class="ll-wave" data-llcv></canvas>
              <div class="ll-bars" role="group" aria-label="Takter">
                ${[1,2,4].map(n=>`<button type="button" data-lln="${n}">${n}T</button>`).join('')}
              </div>
              <input type="range" class="ll-vol" data-llvol min="0" max="100" value="80" aria-label="Volym spår ${i+1}">
              <div class="ll-acts">
                <button type="button" data-llsolo title="Solo">S</button>
                <button type="button" data-llmute title="Tysta">M</button>
                <button type="button" data-llrate title="Byt fart (1× / 2× / ½×)">1×</button>
              </div>
            </div>`).join('')}
        </div>

        <div class="ll-fxpan" id="llFxPan" hidden role="region" aria-label="Ton och effekter för valt loopspår">
          <div class="ll-fxhead">
            <div class="ll-fxtabs" id="llFxTabs">
              ${[0,1,2,3].map(i=>`<button type="button" data-fxt="${i}" style="--sk:${host.colors[i]}">L${i+1}</button>`).join('')}
            </div>
            <button type="button" class="ll-fxdone" id="llFxDone">✓ KLAR</button>
          </div>
          <div class="ll-fxcols">
            <div class="ll-fxcol">
              <div class="ll-fxsrow">
                <div class="ll-pstep">
                  <button type="button" data-lps="-12">-12</button>
                  <button type="button" data-lpd="-1">−</button>
                  <button type="button" class="ll-pv" data-lps="0" id="llPv">0</button>
                  <button type="button" data-lpd="1">+</button>
                  <button type="button" data-lps="12">+12</button>
                </div>
                <button type="button" class="ll-rev" id="llRev" aria-pressed="false">⇄ BAKL</button>
              </div>
              <div class="ll-vgrid" id="llVgrid">
                ${voices.map((n,ri)=>`<button type="button" data-lv="${ri}">${n}</button>`).join('')}
              </div>
              <div class="ll-atrow">
                <div class="ll-seg" id="llAtStr">${tunes.map((n,ti)=>`<button type="button" data-lt="${ti}">${n}</button>`).join('')}</div>
                <div class="ll-seg" id="llAtMod">${['SKALA','MELODI','ACKORD'].map((n,mi)=>`<button type="button" data-lm="${mi}">${n}</button>`).join('')}</div>
              </div>
            </div>
            <div class="ll-fxcol">
              <div class="ll-pre" id="llPre">
                <button type="button" data-lp="ren">REN</button>
                <button type="button" data-lp="drom">✨ DRÖM</button>
                <button type="button" data-lp="radio">📻 RADIO</button>
                <button type="button" data-lp="rymd">🌌 RYMD</button>
                <button type="button" data-lp="vatten">🌊 VATTEN</button>
              </div>
              <div class="ll-sliders">
                <label><span>ECHO</span><input type="range" min="0" max="100" data-lfx="echo"><b data-lfxv="echo">0</b></label>
                <label><span>HALL</span><input type="range" min="0" max="100" data-lfx="hall"><b data-lfxv="hall">0</b></label>
                <label><span>FLANG</span><input type="range" min="0" max="100" data-lfx="flang"><b data-lfxv="flang">0</b></label>
                <label><span>FILTER</span><input type="range" min="-100" max="100" data-lfx="filt"><b data-lfxv="filt">0</b></label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="ll-fx" id="llFx" role="group" aria-label="Live-effekter">
        <button type="button" data-llfx="st8">⚡ 1/8</button>
        <button type="button" data-llfx="st16">⚡ 1/16</button>
        <button type="button" data-llfx="tape">📼 TAPE</button>
        <button type="button" data-llfx="filt">🌊 FILTER</button>
        <button type="button" data-llfx="echo">🌌 EKO</button>
      </div>
    </div>
  `;
  document.body.appendChild(ov);

  ov.querySelector('#llClose').onclick=close;
  ov.querySelector('#llMic').onclick=()=>{document.getElementById('bMic')?.click();sync()};
  ov.querySelector('#llPlay').onclick=()=>{document.getElementById('bStart')?.click();sync()};
  ov.querySelector('#llMode').onclick=()=>{host.setRecMode&&host.setRecMode(host.getRecMode&&host.getRecMode()==='hold'?'sync':'hold');sync()};
  ov.querySelector('#llUndo').onclick=()=>{document.getElementById('bUndo')?.click();sync()};
  ov.querySelector('#llFxDone').onclick=()=>openFx(-1);

  // Kanal-händelser (håll inne i HÅLL-läge, klick i I TAKT-läge)
  const chsEl=ov.querySelector('#llChs');
  chsEl.addEventListener('pointerdown',e=>{
    const rb=e.target.closest('[data-llrec]');if(!rb||e.button>0)return;
    if((host.getRecMode?host.getRecMode():'hold')!=='hold')return;
    const ch=rb.closest('.ll-ch');if(!ch)return;
    e.preventDefault();rb.setPointerCapture(e.pointerId);rb._hd=1;
    host.holdStart&&host.holdStart(+ch.dataset.ll);sync();
  });
  const llUp=e=>{
    const rb=e.target.closest&&e.target.closest('[data-llrec]');if(!rb||!rb._hd)return;
    rb._hd=0;const ch=rb.closest('.ll-ch');
    if(ch&&host.holdStop){host.holdStop(+ch.dataset.ll);sync();}
  };
  chsEl.addEventListener('pointerup',llUp);chsEl.addEventListener('pointercancel',llUp);
  chsEl.addEventListener('click',e=>{
    const ch=e.target.closest('.ll-ch');if(!ch)return;
    const i=+ch.dataset.ll;
    if(e.target.closest('[data-llfxopen]')){openFx(i);return}
    if(e.target.closest('[data-llrec]')){if((host.getRecMode?host.getRecMode():'hold')!=='hold'||e.detail===0){host.clickRec(i);sync();}return}
    if(e.target.closest('[data-llclr]')){host.clear(i);sync();return}
    if(e.target.closest('[data-llsolo]')){host.toggleSolo(i);sync();return}
    if(e.target.closest('[data-llmute]')){host.toggleMute(i);sync();return}
    if(e.target.closest('[data-llrate]')){host.cycleRate(i);sync();return}
    const nb=e.target.closest('[data-lln]');if(nb){host.setBars(i,+nb.dataset.lln);sync();return}
  });
  ov.querySelectorAll('[data-llvol]').forEach(el=>{
    const i=+el.closest('.ll-ch').dataset.ll;
    el.oninput=()=>host.setVol(i,+el.value);
  });

  // TON & FX-panel-händelser
  const pan=ov.querySelector('#llFxPan');
  pan.addEventListener('click',e=>{
    const tab=e.target.closest('[data-fxt]');if(tab){openFx(+tab.dataset.fxt);return}
    if(fxTrack<0)return;
    const l=host.LP[fxTrack];if(!l)return;
    const ps=e.target.closest('[data-lps]');if(ps){l.fx.pitch=+ps.dataset.lps;host.rebuild(fxTrack);syncFxPan();return}
    const pd=e.target.closest('[data-lpd]');if(pd){l.fx.pitch=Math.max(-12,Math.min(12,(l.fx.pitch||0)+ +pd.dataset.lpd));host.rebuild(fxTrack);syncFxPan();return}
    if(e.target.closest('#llRev')){l.fx.rev=!l.fx.rev;host.rebuild(fxTrack);syncFxPan();return}
    const lv=e.target.closest('[data-lv]');if(lv){l.fx.rost=+lv.dataset.lv;host.rebuild(fxTrack);syncFxPan();return}
    const lt=e.target.closest('[data-lt]');if(lt){l.fx.tune=+lt.dataset.lt;host.rebuild(fxTrack);syncFxPan();return}
    const lm=e.target.closest('[data-lm]');if(lm){l.fx.tmod=+lm.dataset.lm;if(l.fx.tmod&&!(l.fx.tune|0))l.fx.tune=3;host.rebuild(fxTrack);syncFxPan();return}
    const lp=e.target.closest('[data-lp]');if(lp&&FXPRE[lp.dataset.lp]){Object.assign(l.fx,FXPRE[lp.dataset.lp]);host.syncFx(fxTrack);syncFxPan();return}
  });
  pan.querySelectorAll('[data-lfx]').forEach(el=>{
    const k=el.dataset.lfx;
    el.oninput=()=>{
      if(fxTrack<0)return;
      const l=host.LP[fxTrack];if(!l)return;
      l.fx[k]=+el.value;
      const b=pan.querySelector(`[data-lfxv="${k}"]`);if(b)b.textContent=el.value;
      host.syncFx(fxTrack);
    };
  });

  // Håll-inne LIVE FX-pads
  ov.querySelectorAll('[data-llfx]').forEach(b=>{
    const k=b.dataset.llfx;let pid=null;
    const off=e=>{if(pid===null||(e&&e.pointerId!==pid))return;pid=null;b.classList.remove('on');host.liveFx(k,false)};
    b.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();pid=e.pointerId;b.setPointerCapture(pid);b.classList.add('on');host.liveFx(k,true)});
    b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('lostpointercapture',off);
  });

  document.addEventListener('keydown',e=>{
    if(!isOpen)return;
    if(e.key==='Escape'){
      e.preventDefault();e.stopImmediatePropagation();
      if(fxTrack>=0)openFx(-1);else close();
      return;
    }
    if(e.key===' '){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){document.getElementById('bStart')?.click();sync()}}
  },true);
}

function openFx(i){
  fxTrack=i;
  const pan=ov?.querySelector('#llFxPan');if(!pan)return;
  pan.hidden=fxTrack<0;
  if(fxTrack>=0)syncFxPan();
}

function syncFxPan(){
  if(fxTrack<0||!ov)return;
  const pan=ov.querySelector('#llFxPan'),l=host.LP[fxTrack];if(!pan||!l)return;
  pan.style.setProperty('--sk',host.colors[fxTrack]);
  pan.querySelectorAll('[data-fxt]').forEach((b,i)=>{
    b.textContent=host.LP[i].namn||('L'+(i+1));
    b.classList.toggle('on',i===fxTrack);
  });
  const pv=pan.querySelector('#llPv');if(pv)pv.textContent=(l.fx.pitch>0?'+':'')+(l.fx.pitch||0);
  pan.querySelector('#llRev').setAttribute('aria-pressed',String(!!l.fx.rev));
  pan.querySelectorAll('[data-lv]').forEach(b=>b.classList.toggle('on',+b.dataset.lv===(l.fx.rost|0)));
  pan.querySelectorAll('[data-lt]').forEach(b=>b.classList.toggle('on',+b.dataset.lt===(l.fx.tune|0)));
  pan.querySelectorAll('[data-lm]').forEach(b=>b.classList.toggle('on',+b.dataset.lm===(l.fx.tmod|0)));
  pan.querySelectorAll('[data-lfx]').forEach(el=>{
    const k=el.dataset.lfx,v=Math.round(l.fx[k]||0);
    if(document.activeElement!==el)el.value=v;
    const b=pan.querySelector(`[data-lfxv="${k}"]`);if(b)b.textContent=v;
  });
}

function drawWave(cv,l,col,now,playing){
  const dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(cv.clientWidth*dpr),H=Math.round(cv.clientHeight*dpr);
  if(!W||!H)return;
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const c=cv.getContext('2d');
  c.clearRect(0,0,W,H);c.fillStyle='#0a0c12';c.fillRect(0,0,W,H);
  c.fillStyle='rgba(255,255,255,.08)';c.fillRect(0,H/2,W,1);
  if(l.pk){
    const cols=l.pk.length/2,mid=H/2,amp=H*.44;
    let mx=.05;for(let i=1;i<l.pk.length;i+=2)mx=Math.max(mx,l.pk[i],-l.pk[i-1]);
    const sc=Math.min(7,1/mx);c.fillStyle=col;
    for(let x=0;x<W;x++){const ci=Math.min(cols-1,Math.floor(x/W*cols));const y1=mid-l.pk[ci*2+1]*amp*sc,y2=mid-l.pk[ci*2]*amp*sc;c.fillRect(x,y1,1,Math.max(1,y2-y1))}
  }
  if(l.rec&&l.rec.go){
    const x=Math.round(l.rec.w/Math.max(1,l.rec.len)*W);
    c.fillStyle='rgba(255,59,54,.25)';c.fillRect(0,0,x,H);
    c.fillStyle='#ff3b36';c.fillRect(x,0,2*dpr,H);
  }else if(l.layers.length&&playing&&l.dur){
    const r=l.rate||1,p=((((now-l.t0)*r)%l.dur)+l.dur)%l.dur/l.dur,x=Math.round(p*W);
    c.fillStyle='#fff';c.fillRect(x,0,2*dpr,H);
  }
}

function sync(){
  if(!ov||!isOpen)return;
  const S=host.state(),playing=host.playing(),solo=host.getSolo();
  ov.querySelector('#llMic').classList.toggle('on',!!document.getElementById('bMic')?.classList.contains('on'));
  const pb=ov.querySelector('#llPlay');pb.classList.toggle('on',playing);pb.textContent=playing?'■ STOPP':'▶ PLAY';
  ov.querySelector('#llBpm').textContent=(S.bpm||90)+' BPM';
  const mb=ov.querySelector('#llMode');if(mb&&host.getRecMode){const hd=host.getRecMode()==='hold';mb.textContent=hd?'✋ HÅLL':'⏱️ TAKT';mb.classList.toggle('on',hd);}

  host.LP.forEach(l=>{
    const ch=ov.querySelector(`.ll-ch[data-ll="${l.i}"]`);if(!ch)return;
    const st=l.rec&&l.rec.go?(l.rec.over?'ovr':'rec'):l.rec?'vantar':l.st;
    const tyst=l.mute||(solo>=0&&solo!==l.i);
    ch.classList.toggle('rec',st==='rec'||st==='ovr');
    ch.classList.toggle('vantar',st==='vantar');
    ch.classList.toggle('har',l.layers.length>0);
    ch.classList.toggle('muted',tyst&&l.layers.length>0);
    ch.querySelector('[data-llnm]').textContent=l.namn||('L'+(l.i+1));
    ch.querySelector('[data-llst]').textContent=(st==='loop'&&!playing)?'STOPP':LTXT[st];
    ch.querySelector('[data-llfxopen]').classList.toggle('on',hasActiveFx(l));
    const rb=ch.querySelector('[data-llrec]');
    rb.className='ll-rec '+(st==='vantar'?'vantar':st==='rec'?'rec':st==='ovr'?'ovr':st==='loop'?'loop':'');
    ch.querySelectorAll('[data-lln]').forEach(b=>b.classList.toggle('on',+b.dataset.lln===l.n));
    const v=ch.querySelector('[data-llvol]');if(document.activeElement!==v)v.value=l.vol;
    ch.querySelector('[data-llsolo]').classList.toggle('on',solo===l.i);
    ch.querySelector('[data-llmute]').classList.toggle('on',l.mute);
    const rt=ch.querySelector('[data-llrate]'),r=l.rate||1;
    rt.textContent=r===.5?'½×':r===2?'2×':'1×';rt.classList.toggle('fast',r!==1);
  });
}

function tick(){
  if(!isOpen)return;
  const c=host.ctx(),now=c?c.currentTime:0,S=host.state(),playing=host.playing();
  const mt=ov.querySelector('#llMeter');if(mt)mt.style.width=host.micMeter();
  host.LP.forEach(l=>{
    const ch=ov.querySelector(`.ll-ch[data-ll="${l.i}"]`);if(!ch)return;
    const rb=ch.querySelector('[data-llrec]'),sp=rb.querySelector('span');
    let deg=0,sym='●';
    if(l.rec&&!l.rec.go){const b=Math.ceil((l.rec.t-now)/(60/S.bpm));deg=((4-Math.max(1,Math.min(4,b))+1)/4)*360;sym=b<=4&&b>0?String(b):'…';}
    else if(l.rec&&l.rec.go){deg=(l.rec.w/Math.max(1,l.rec.len))*360;sym=l.rec.over?'+':'●';}
    else if(l.layers.length&&playing&&l.dur){const r=l.rate||1;deg=((((now-l.t0)*r)%l.dur)+l.dur)%l.dur/l.dur*360;sym='▶';}
    else if(l.layers.length){deg=360;sym='+';}
    rb.style.setProperty('--prog',deg.toFixed(1)+'deg');
    if(sp.textContent!==sym)sp.textContent=sym;
    if(fxTrack<0)drawWave(ch.querySelector('[data-llcv]'),l,host.colors[l.i],now,playing);
  });
  sync();
  rafId=requestAnimationFrame(tick);
}

function open(){
  if(!ov||isOpen)return;isOpen=true;ov.hidden=false;openFx(-1);
  document.documentElement.style.overflow='hidden';
  if(ov.requestFullscreen&&matchMedia('(pointer:coarse)').matches){try{ov.requestFullscreen().catch(()=>{})}catch{}}
  sync();
  rafId=requestAnimationFrame(tick);
}

function close(){
  if(!ov||!isOpen)return;isOpen=false;openFx(-1);ov.hidden=true;
  if(rafId){cancelAnimationFrame(rafId);rafId=0}
  ov.querySelectorAll('[data-llfx].on').forEach(b=>{b.classList.remove('on');host.liveFx(b.dataset.llfx,false)});
  document.documentElement.style.overflow='';
  if(document.fullscreenElement===ov){try{document.exitFullscreen().catch(()=>{})}catch{}}
}

window.PPLoopLive={mount,open,close,isOpen:()=>isOpen};
})();

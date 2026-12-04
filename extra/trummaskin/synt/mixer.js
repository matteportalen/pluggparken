/* Fader-mixer för Musiklabbet (dec 2026): lodräta reglage, VU-mätare, Mute, Solo och Effekter per kanal. */
(()=>{'use strict';
const CHANNELS=[
  {id:'dr',namn:'TRUMMOR',col:'#ff7b47',vu:'dr',rk:'tr',def:80},
  {id:'s0',namn:'BAS',col:'#4cc3ff',vu:'sy',rk:'sy',def:85},
  {id:'s1',namn:'LEAD',col:'#2fd6a4',vu:'sy',rk:'sy',def:85},
  {id:'ak',namn:'ACKORD',col:'#b580ff',vu:'me',rk:'ak',def:80},
  {id:'pa',namn:'PADS',col:'#ff6bb5',vu:'pd',rk:'pa',def:80},
  {id:'lo',namn:'LOOPAR',col:'#38c172',vu:'lo',rk:'l0',def:80},
  {id:'ma',namn:'MASTER',col:'#ffd24d',vu:'ma',rk:null,def:80,master:true}
];

let host=null,el=null;

function getVal(S,id){
  if(id==='ma')return S.master??80;
  if(id==='dr')return S.mix?.dr??80;
  if(id==='ak')return S.mix?.me??80;
  if(id==='lo')return S.mix?.lo??80;
  if(id==='pa')return S.pvol??80;
  if(id==='s0')return S.synth?.tracks?.[0]?.vol??85;
  if(id==='s1')return S.synth?.tracks?.[1]?.vol??85;
  return 80;
}
function setVal(S,id,v){
  v=Math.max(0,Math.min(100,Math.round(v)));
  if(id==='ma'){S.master=v;host.setMaster();}
  else if(id==='dr'){S.mix.dr=v;host.mixSatt();}
  else if(id==='ak'){S.mix.me=v;host.mixSatt();}
  else if(id==='lo'){S.mix.lo=v;host.mixSatt();}
  else if(id==='pa'){S.pvol=v;host.mixSatt();}
  else if(id==='s0'&&S.synth?.tracks?.[0]){S.synth.tracks[0].vol=v;}
  else if(id==='s1'&&S.synth?.tracks?.[1]){S.synth.tracks[1].vol=v;}
  host.changed();
}
function isMuted(S,id){
  if(id==='dr')return !!(S.mix&&S.mix.mDr);
  if(id==='ak')return !!(S.ack&&S.ack.mute);
  if(id==='pa')return !!(S.synth&&S.synth.padMute);
  if(id==='s0')return !!(S.synth?.tracks?.[0]?.mute);
  if(id==='s1')return !!(S.synth?.tracks?.[1]?.mute);
  if(id==='lo')return !!(S.mix&&S.mix.mLo);
  return false;
}
function toggleMute(S,id){
  if(id==='dr'){S.mix.mDr=!S.mix.mDr;}
  else if(id==='ak'){S.ack.mute=!S.ack.mute;}
  else if(id==='pa'){S.synth.padMute=!S.synth.padMute;}
  else if(id==='s0'&&S.synth?.tracks?.[0]){S.synth.tracks[0].mute=!S.synth.tracks[0].mute;}
  else if(id==='s1'&&S.synth?.tracks?.[1]){S.synth.tracks[1].mute=!S.synth.tracks[1].mute;}
  else if(id==='lo'){S.mix.mLo=!S.mix.mLo;}
  host.mixSatt();host.changed();
}
function toggleSolo(S,id){
  S.solo=S.solo===id?null:id;
  host.mixSatt();host.changed();
}

function mount(container,h){
  el=container;host=h;
  el.innerHTML=`
    <div class="mx-strips" id="mxStrips">
      ${CHANNELS.map(c=>`
        <div class="mx-ch${c.master?' master':''}" data-mxch="${c.id}" style="--mc:${c.col}">
          <span class="mx-name">${c.namn}</span>
          <div class="mx-body">
            <div class="mx-fader" data-mxf="${c.id}" role="slider" tabindex="0" aria-label="Volym ${c.namn}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${c.def}">
              <div class="mx-track"><div class="mx-fill" style="height:${c.def}%"></div></div>
              <div class="mx-thumb" style="bottom:${c.def}%"></div>
            </div>
            <div class="mx-vu" data-vu="${c.vu}" aria-hidden="true"><div class="mx-vufill"></div><div class="mx-vupeak"></div></div>
          </div>
          <span class="mx-val" data-mxv="${c.id}">${c.def}%</span>
          ${c.master?`<div class="mx-btns"><button type="button" data-mxreset title="Återställ alla reglar">↺</button></div>`:`
            <div class="mx-btns">
              <button type="button" class="m" data-mxm="${c.id}" title="Tysta ${c.namn}">M</button>
              <button type="button" class="s" data-mxs="${c.id}" title="Solo ${c.namn}">S</button>
            </div>
            <button type="button" class="mx-fxbtn" data-mxfx="${c.rk}" title="Effekter för ${c.namn}">🎛 <i></i></button>
          `}
        </div>
      `).join('')}
    </div>
    <div class="mx-eq">
      <label class="mx-eq-item"><span>BASTONER</span><input type="range" id="mxEqB" min="-100" max="100" value="0"><em id="mxEqBv">0</em></label>
      <label class="mx-eq-item"><span>DISKANT</span><input type="range" id="mxEqH" min="-100" max="100" value="0"><em id="mxEqHv">0</em></label>
    </div>
  `;

  // Fader-drag (mus, touch, piltangenter, dubbelklick)
  el.querySelectorAll('.mx-fader').forEach(f=>{
    const id=f.dataset.mxf,ch=CHANNELS.find(x=>x.id===id);
    const setFromY=cy=>{
      const r=f.getBoundingClientRect();
      const pct=Math.max(0,Math.min(100,Math.round((1-(cy-r.top)/r.height)*100)));
      setVal(host.state(),id,pct);
    };
    let pid=null;
    f.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();pid=e.pointerId;f.setPointerCapture(pid);f.focus({preventScroll:true});setFromY(e.clientY);});
    f.addEventListener('pointermove',e=>{if(pid===e.pointerId)setFromY(e.clientY);});
    const end=e=>{if(pid===e.pointerId)pid=null;};
    f.addEventListener('pointerup',end);f.addEventListener('pointercancel',end);
    f.addEventListener('dblclick',()=>setVal(host.state(),id,ch.def));
    f.addEventListener('keydown',e=>{
      const d=e.key==='ArrowUp'||e.key==='ArrowRight'?5:e.key==='ArrowDown'||e.key==='ArrowLeft'?-5:0;
      if(d){e.preventDefault();setVal(host.state(),id,getVal(host.state(),id)+d);}
    });
  });

  // Knappar
  el.addEventListener('click',e=>{
    const m=e.target.closest('[data-mxm]');if(m){toggleMute(host.state(),m.dataset.mxm);return;}
    const s=e.target.closest('[data-mxs]');if(s){toggleSolo(host.state(),s.dataset.mxs);return;}
    const fx=e.target.closest('[data-mxfx]');if(fx){host.openRack(fx.dataset.mxfx,fx);return;}
    if(e.target.closest('[data-mxreset]')){
      const S=host.state();
      S.master=80;S.mix={dr:80,me:80,lo:80,eb:0,eh:0};S.pvol=80;S.solo=null;
      if(S.synth?.tracks){S.synth.tracks[0].vol=85;S.synth.tracks[1].vol=85;S.synth.tracks[0].mute=false;S.synth.tracks[1].mute=false;S.synth.padMute=false;}
      if(S.ack)S.ack.mute=false;
      host.setMaster();host.mixSatt();host.changed();host.toast('Mixern återställd');
    }
  });

  // EQ-reglage
  const eb=el.querySelector('#mxEqB'),eh=el.querySelector('#mxEqH');
  eb.oninput=()=>{host.state().mix.eb=+eb.value;host.mixSatt();render();};
  eh.oninput=()=>{host.state().mix.eh=+eh.value;host.mixSatt();render();};
  eb.ondblclick=()=>{host.state().mix.eb=0;host.mixSatt();render();};
  eh.ondblclick=()=>{host.state().mix.eh=0;host.mixSatt();render();};
}

function render(){
  if(!el||!host)return;
  const S=host.state(),solo=S.solo||null;
  CHANNELS.forEach(c=>{
    const chEl=el.querySelector(`[data-mxch="${c.id}"]`);if(!chEl)return;
    const v=getVal(S,c.id);
    const f=chEl.querySelector('.mx-fader');
    if(f){
      f.setAttribute('aria-valuenow',Math.round(v));
      f.querySelector('.mx-fill').style.height=v+'%';
      f.querySelector('.mx-thumb').style.bottom=v+'%';
    }
    const vl=chEl.querySelector(`[data-mxv="${c.id}"]`);if(vl)vl.textContent=Math.round(v)+'%';
    if(!c.master){
      const mOn=isMuted(S,c.id),sOn=solo===c.id;
      chEl.classList.toggle('muted',mOn||(solo&&!sOn));
      const bm=chEl.querySelector('.m'),bs=chEl.querySelector('.s');
      if(bm){bm.classList.toggle('on',mOn);bm.setAttribute('aria-pressed',mOn);}
      if(bs){bs.classList.toggle('on',sOn);bs.setAttribute('aria-pressed',sOn);}
      const fx=chEl.querySelector('.mx-fxbtn');
      if(fx&&c.rk){
        const n=(S.rack&&S.rack[c.rk]?S.rack[c.rk]:[]).filter(x=>x&&x.on).length;
        fx.classList.toggle('har',n>0);
        fx.querySelector('i').textContent=n||'';
      }
    }
  });
  const eb=el.querySelector('#mxEqB'),eh=el.querySelector('#mxEqH');
  if(eb){const v=S.mix?.eb||0;eb.value=v;el.querySelector('#mxEqBv').textContent=(v>0?'+':'')+v;}
  if(eh){const v=S.mix?.eh||0;eh.value=v;el.querySelector('#mxEqHv').textContent=(v>0?'+':'')+v;}
}

window.PPMixer={mount,render};
})();

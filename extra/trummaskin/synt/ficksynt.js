/* Ficksynt-läge (⛶ FICKSYNT) för Musiklabbet (dec 2026):
   Helskärmssynt för både mobil och dator med 4×4 lysande skal-grid (multi-touch + tangentbord),
   piano och stor X/Y-effektplatta. */
(()=>{'use strict';
const NAMES=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const PAD_KEYS=['1','2','3','4','q','w','e','r','a','s','d','f','z','x','c','v'];
const PIANO_KEYS={z:0,s:1,x:2,d:3,c:4,v:5,g:6,b:7,h:8,n:9,j:10,m:11,',':12};
const noteNm=n=>NAMES[((n%12)+12)%12]+(Math.floor(n/12)-1);

let host=null,ov=null,isOpen=false,mode='grid',kbOff=0;
const ptrs=new Map(),kHeld=new Map();

function mount(h){
  host=h;
  ov=document.createElement('div');
  ov.className='fs-ov';
  ov.id='pp-ficksynt';
  ov.hidden=true;
  ov.setAttribute('role','dialog');
  ov.setAttribute('aria-label','Ficksynt i helskärm');
  ov.innerHTML=`
    <div class="fs-box" id="fsBox">
      <div class="fs-top">
        <div class="fs-tracks" id="fsTracks"></div>
        <div class="fs-trans">
          <button type="button" id="fsPlay" aria-label="Start/Stopp">▶</button>
          <button type="button" id="fsRec" aria-label="Spela in">●</button>
        </div>
        <span class="fs-sp"></span>
        <div class="fs-modes" id="fsModes" role="group" aria-label="Spelsätt">
          <button type="button" data-fsm="grid" class="on">GRID</button>
          <button type="button" data-fsm="piano">PIANO</button>
          <button type="button" data-fsm="platta">PLATTA</button>
        </div>
        <button type="button" class="fs-x" id="fsClose" aria-label="Stäng ficksynt (Esc)">✕</button>
      </div>
      <div class="fs-kasrow" id="fsKas"></div>
      <div class="fs-oled">
        <div class="fs-oled-info"><small id="fsTag"></small><b id="fsTitle"></b></div>
        <div class="fs-oled-nav">
          <button type="button" id="fsPrev" aria-label="Föregående ljud">◀</button>
          <button type="button" id="fsNext" aria-label="Nästa ljud">▶</button>
          <button type="button" id="fsOctM" title="En oktav ner">−8va</button>
          <button type="button" id="fsOctP" title="En oktav upp">+8va</button>
          <button type="button" class="fs-mut" id="fsMut" title="Mutera ljud">🎲</button>
        </div>
      </div>
      <div class="fs-macros" id="fsMacros">
        ${[['color','KLANG'],['cut','FILTER'],['motion','RÖRELSE'],['space','RYMD']].map(([k,l])=>`
          <label class="fs-mac"><span>${l}<em data-fsv="${k}">0</em></span><input type="range" min="0" max="100" data-fsk="${k}" aria-label="${l}"></label>
        `).join('')}
      </div>
      <div class="fs-stage" id="fsStage"></div>
    </div>
  `;
  document.body.appendChild(ov);

  ov.querySelector('#fsClose').onclick=close;
  ov.querySelector('#fsPlay').onclick=()=>{document.getElementById('bStart')?.click();syncTop()};
  ov.querySelector('#fsRec').onclick=()=>{document.getElementById('bRec')?.click();syncTop()};
  ov.querySelector('#fsPrev').onclick=()=>{document.getElementById('sy-sound-prev')?.click();render()};
  ov.querySelector('#fsNext').onclick=()=>{document.getElementById('sy-sound-next')?.click();render()};
  ov.querySelector('#fsMut').onclick=()=>{document.getElementById('sy-mutera')?.click();render()};
  ov.querySelector('#fsOctM').onclick=()=>{const t=curTrack();if(!t)return;t.oct=Math.max(-2,(t.oct||0)-1);host.changed();render()};
  ov.querySelector('#fsOctP').onclick=()=>{const t=curTrack();if(!t)return;t.oct=Math.min(2,(t.oct||0)+1);host.changed();render()};

  ov.querySelector('#fsModes').onclick=e=>{
    const b=e.target.closest('[data-fsm]');if(!b)return;
    releaseAll();mode=b.dataset.fsm;
    ov.querySelectorAll('#fsModes button').forEach(x=>x.classList.toggle('on',x.dataset.fsm===mode));
    renderStage();
  };
  ov.querySelector('#fsTracks').onclick=e=>{
    const b=e.target.closest('[data-fst]');if(!b)return;
    releaseAll();PPSynt.selectTrack(+b.dataset.fst);render();
  };
  ov.querySelector('#fsKas').onclick=e=>{
    const b=e.target.closest('[data-fskas]');if(!b)return;
    document.querySelector(`#sy-kassetter [data-kas="${b.dataset.fskas}"]`)?.click();
    render();
  };
  ov.querySelectorAll('[data-fsk]').forEach(inp=>{
    inp.oninput=()=>{
      const t=curTrack();if(!t)return;
      const k=inp.dataset.fsk,v=+inp.value;
      t.params[k]=v;
      const out=ov.querySelector(`[data-fsv="${k}"]`);if(out)out.textContent=v;
      const orig=document.querySelector(`#syntmaskin [data-param="${k}"]`);
      if(orig){orig.value=v;orig.oninput&&orig.oninput({target:orig});}
    };
  });

  // Tangentbord i ficksynt-läge (Esc stänger, 1-4/Q-R/A-F/Z-V spelar grid, Z-M spelar piano)
  document.addEventListener('keydown',e=>{
    if(!isOpen)return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const key=e.key.toLowerCase();
    if(key===' '){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){document.getElementById('bStart')?.click();syncTop();}return;}
    if(mode==='grid'){
      const pi=PAD_KEYS.indexOf(key);
      if(pi>=0){
        e.preventDefault();e.stopImmediatePropagation();
        if(!e.repeat&&!kHeld.has(key)){
          const el=ov.querySelector(`.fs-pad[data-pi="${pi}"]`);
          if(el){const n=+el.dataset.midi;kHeld.set(key,{n,el});el.classList.add('hit');PPSynt.preview(n,'fsk-'+key);}
        }
      }
    }else if(mode==='piano'&&key in PIANO_KEYS){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat&&!kHeld.has(key)){
        const n=60+kbOff*12+PIANO_KEYS[key];
        const el=ov.querySelector(`[data-midi="${n}"]`);
        kHeld.set(key,{n,el});el&&el.classList.add('hit');PPSynt.preview(n,'fsk-'+key);
      }
    }
  },true);
  document.addEventListener('keyup',e=>{
    if(!isOpen)return;
    const key=e.key.toLowerCase(),it=kHeld.get(key);
    if(it){kHeld.delete(key);it.el&&it.el.classList.remove('hit');PPSynt.release('fsk-'+key);}
  });
  addEventListener('resize',()=>{if(isOpen&&mode==='piano')renderStage()});
}

function curTrack(){const S=host.state(),i=PPSynt.selectedTrack();return S.synth?.tracks?.[i]}

function scaleNotes(){
  const S=host.state(),pcs=host.skala();
  const base=48+(S.key|0),out=[];
  if(pcs){
    for(let oct=0;oct<4&&out.length<16;oct++){
      for(const semi of pcs){
        const n=base+oct*12+semi;
        if(n<=84&&out.length<16)out.push(n);
      }
    }
  }else{
    for(let i=0;i<16;i++)out.push(Math.min(84,base+i));
  }
  // Lägg lägsta raden längst ner (som på en riktig grid-synt!)
  const rows=[];
  for(let r=0;r<4;r++)rows.unshift(out.slice(r*4,r*4+4));
  return rows.flat();
}

function syncTop(){
  if(!ov||!isOpen)return;
  const bp=document.getElementById('bStart'),br=document.getElementById('bRec');
  ov.querySelector('#fsPlay').classList.toggle('p',!!bp?.classList.contains('p'));
  ov.querySelector('#fsRec').classList.toggle('p',!!br?.classList.contains('p'));
}

function render(){
  if(!ov||!isOpen)return;
  const S=host.state(),t=curTrack(),L=window.PPSyntLjud;if(!t)return;
  const m=L.modules.find(x=>x.id===t.module)||L.modules[0],snd=L.soundFor(t);
  ov.querySelector('#fsBox').style.setProperty('--fc',m.color||'#4cc3ff');
  ov.querySelector('#fsTag').textContent=`${m.name} · ${m.tag} · OKT ${(t.oct||0)>=0?'+'+(t.oct||0):t.oct}`;
  ov.querySelector('#fsTitle').textContent=snd.name;
  // Spår
  const antal=S.synth?.antal||2,sel=PPSynt.selectedTrack(),tn=['BAS','LEAD','SPÅR 3','SPÅR 4'];
  const order=[1,0,2,3].filter(i=>i<antal);
  ov.querySelector('#fsTracks').innerHTML=order.map(i=>`<button type="button" data-fst="${i}" class="${i===sel?'on':''}">${tn[i]}</button>`).join('');
  // Kassetter
  const mods=L.modules.filter(x=>!['samplepaket','rostklipp'].includes(x.id));
  ov.querySelector('#fsKas').innerHTML=mods.map(x=>`<button type="button" class="fs-kas${x.id===t.module?' on':''}" data-fskas="${x.id}" style="--kc:${x.color}">${x.ikon||'🎛️'} ${x.name}</button>`).join('');
  // 4 rattar
  ['color','cut','motion','space'].forEach(k=>{
    const v=Math.round(t.params[k]??0);
    const inp=ov.querySelector(`[data-fsk="${k}"]`),out=ov.querySelector(`[data-fsv="${k}"]`);
    if(inp)inp.value=v;if(out)out.textContent=v;
  });
  syncTop();
  renderStage();
}

function renderStage(){
  const st=ov.querySelector('#fsStage');if(!st)return;
  const S=host.state(),t=curTrack();if(!t)return;
  if(mode==='grid'){
    const notes=scaleNotes();
    const keyPc=(S.key|0)%12;
    st.innerHTML=`<div class="fs-grid" id="fsGrid">${notes.map((n,pi)=>{
      const disp=n+(t.oct||0)*12,pc=((n%12)+12)%12,isRot=pc===keyPc;
      const roll=host.ackRoll?host.ackRoll(((n-S.key)%12+12)%12):'';
      return `<button type="button" class="fs-pad${isRot?' rot':''}${roll?' ct':''}" data-pi="${pi}" data-midi="${n}"><small>${PAD_KEYS[pi].toUpperCase()}</small><b>${noteNm(disp)}</b>${roll?`<i>${roll}</i>`:''}</button>`;
    }).join('')}</div>`;
    bindNoteSurface(st.querySelector('#fsGrid'),'.fs-pad');
  }else if(mode==='piano'){
    const wide=innerWidth>620;
    const octs=wide?2:1,start=60+(wide?0:kbOff*12);
    const whites=[],blacks=[];
    let wi=0;
    for(let o=0;o<octs;o++){
      [0,2,4,5,7,9,11].forEach(semi=>{whites.push({n:start+o*12+semi,wi:wi++})});
    }
    whites.push({n:start+octs*12,wi:wi++});
    const wCount=whites.length;
    for(let o=0;o<octs;o++){
      [[1,0],[3,1],[6,3],[8,4],[10,5]].forEach(([semi,pos])=>{
        const left=((o*7+pos+0.68)/wCount)*100;
        blacks.push({n:start+o*12+semi,left,w:(0.64/wCount)*100});
      });
    }
    st.innerHTML=`<div class="fs-piano-wrap"><div class="fs-piano" id="fsPiano">
      ${whites.map(w=>`<button type="button" class="fs-wk" data-midi="${w.n}">${noteNm(w.n+(t.oct||0)*12)}</button>`).join('')}
      ${blacks.map(b=>`<button type="button" class="fs-bk" data-midi="${b.n}" style="left:${b.left}%;width:${b.w}%">${noteNm(b.n+(t.oct||0)*12)}</button>`).join('')}
    </div></div>`;
    bindNoteSurface(st.querySelector('#fsPiano'),'[data-midi]');
  }else{
    st.innerHTML=`<div class="fs-xy-wrap">
      <div class="fs-xy" id="fsXy"><i class="fs-xy-dot" id="fsDot" hidden></i><span class="ly">EKO ↑</span><span class="lx">MÖRK ← → LJUS</span></div>
      <div class="fs-stamma"><button type="button" data-fsst="1">STAMMA 1/8</button><button type="button" data-fsst="2">STAMMA 1/16</button></div>
    </div>`;
    const xy=st.querySelector('#fsXy'),dot=st.querySelector('#fsDot');
    let pid=null;
    const upd=e=>{const r=xy.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,1-(e.clientY-r.top)/r.height));dot.hidden=false;dot.style.left=x*100+'%';dot.style.top=(1-y)*100+'%';host.platta.xy(x,y,false,'i')};
    xy.onpointerdown=e=>{if(e.button>0)return;e.preventDefault();pid=e.pointerId;xy.setPointerCapture(pid);host.platta.hall(true,'i');upd(e)};
    xy.onpointermove=e=>{if(e.pointerId===pid)upd(e)};
    const sl=e=>{if(e.pointerId!==pid)return;pid=null;dot.hidden=true;host.platta.xy(1,0,true,'i');host.platta.hall(false,'i')};
    xy.onpointerup=sl;xy.onpointercancel=sl;
    st.querySelectorAll('[data-fsst]').forEach(b=>{
      let sp=null;
      const av=e=>{if(sp===null||(e&&e.pointerId!==sp))return;sp=null;b.classList.remove('on');host.platta.stamma(0,'i');host.platta.hall(false,'i')};
      b.onpointerdown=e=>{e.preventDefault();sp=e.pointerId;b.setPointerCapture(sp);b.classList.add('on');host.platta.hall(true,'i');host.platta.stamma(+b.dataset.fsst,'i')};
      b.onpointerup=av;b.onpointercancel=av;b.onlostpointercapture=av;
    });
  }
}

function bindNoteSurface(surf,sel){
  const startHit=(id,el)=>{
    if(!el)return;
    const n=+el.dataset.midi;
    ptrs.set(id,{n,el});el.classList.add('hit');
    PPSynt.preview(n,'fsp-'+id);
  };
  const endHit=id=>{
    const it=ptrs.get(id);if(!it)return;
    ptrs.delete(id);it.el.classList.remove('hit');
    PPSynt.release('fsp-'+id);
  };
  surf.onpointerdown=e=>{
    if(e.button>0)return;
    const el=e.target.closest(sel);if(!el)return;
    e.preventDefault();surf.setPointerCapture(e.pointerId);
    startHit(e.pointerId,el);
  };
  surf.onpointermove=e=>{
    if(!ptrs.has(e.pointerId))return;
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest(sel);
    const cur=ptrs.get(e.pointerId);
    if(hit&&surf.contains(hit)&&hit!==cur.el){endHit(e.pointerId);startHit(e.pointerId,hit);}
  };
  surf.onpointerup=e=>endHit(e.pointerId);
  surf.onpointercancel=e=>endHit(e.pointerId);
}

function releaseAll(){
  ptrs.forEach((v,id)=>{v.el.classList.remove('hit');PPSynt.release('fsp-'+id)});ptrs.clear();
  kHeld.forEach((v,k)=>{v.el&&v.el.classList.remove('hit');PPSynt.release('fsk-'+k)});kHeld.clear();
}

function open(){
  if(!ov||isOpen)return;
  isOpen=true;ov.hidden=false;
  document.documentElement.style.overflow='hidden';
  if(ov.requestFullscreen&&matchMedia('(pointer:coarse)').matches){try{ov.requestFullscreen().catch(()=>{})}catch{}}
  render();
}
function close(){
  if(!ov||!isOpen)return;
  releaseAll();isOpen=false;ov.hidden=true;
  document.documentElement.style.overflow='';
  if(document.fullscreenElement===ov){try{document.exitFullscreen().catch(()=>{})}catch{}}
}

window.PPFicksynt={mount,open,close,isOpen:()=>isOpen,render};
})();

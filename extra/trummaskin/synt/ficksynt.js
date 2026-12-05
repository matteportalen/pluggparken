/* Hårdvaru-Ficksynt (⛶ FICKSYNT) för Musiklabbet (dec 2026):
   Matt-svart fick-synt med 4+4 runda vridrattar, blå retro-OLED-skärm, 2×5 funktionsknappar
   (KLANG, ENV, LFO, FX, ARP, MUTERA, SPARA, GRID, PLAY, REC) och 2-oktavs rundade kapsel-tangenter. */
(()=>{'use strict';
const NAMES=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const PAD_KEYS=['1','2','3','4','q','w','e','r','a','s','d','f','z','x','c','v'];
const PIANO_KEYS={z:0,s:1,x:2,d:3,c:4,v:5,g:6,b:7,h:8,n:9,j:10,m:11,',':12};
const noteNm=n=>NAMES[((n%12)+12)%12]+(Math.floor(n/12)-1);

const PAGES={
  klang:[['color','KLANG'],['cut','FILTER'],['res','RESONANS'],['space','RYMD']],
  env:[['attack','ATTACK'],['decay','DECAY'],['sustain','SUSTAIN'],['release','RELEASE']],
  lfo:[['motion','RÖRELSE'],['rate','FART'],['echo','EKO'],['space','RYMD']],
  fx:[['echo','EKO'],['space','RYMD'],['cut','FILTER'],['vol','VOLYM']]
};

let host=null,ov=null,box=null,inlineSlot=null,isOpen=false,pageKey='klang',showGrid=false,kbOff=0;
const ptrs=new Map(),kHeld=new Map();
const isInlineVisible=()=>!!(inlineSlot&&!isOpen&&!inlineSlot.hidden&&!inlineSlot.closest('[hidden],.sy-padlage'));
const isActive=()=>isOpen||isInlineVisible();

function makeKnob(el,opt){
  const upd=()=>{
    const v=opt.get(),f=Math.max(0,Math.min(1,(v-opt.min)/(opt.max-opt.min)));
    el.style.setProperty('--p',(f*270)+'deg');
    el.style.setProperty('--rot',(-135+f*270)+'deg');
    el.setAttribute('aria-valuenow',Math.round(v));
  };
  let drag=null;
  el.onpointerdown=e=>{
    if(e.button>0)return;e.preventDefault();el.setPointerCapture(e.pointerId);el.focus({preventScroll:true});
    drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,v0:opt.get(),pek:e.pointerType==='touch'};
  };
  el.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const delta=drag.pek?(e.clientX-drag.x0):(drag.y0-e.clientY);
    const nv=Math.max(opt.min,Math.min(opt.max,Math.round(drag.v0+delta*(opt.max-opt.min)/130)));
    if(nv!==opt.get()){opt.set(nv);upd();}
  };
  const end=e=>{if(drag&&e.pointerId===drag.id)drag=null;};
  el.onpointerup=end;el.onpointercancel=end;
  el.ondblclick=()=>{if(opt.reset!=null){opt.set(opt.reset);upd();}};
  el.onkeydown=e=>{
    const d=e.key==='ArrowUp'||e.key==='ArrowRight'?1:e.key==='ArrowDown'||e.key==='ArrowLeft'?-1:0;
    if(d){e.preventDefault();const step=Math.max(1,Math.round((opt.max-opt.min)/25));opt.set(Math.max(opt.min,Math.min(opt.max,opt.get()+d*step)));upd();}
  };
  return upd;
}

const leftUpds=[],rightUpds=[];

function mount(h){
  host=h;
  ov=document.createElement('div');
  ov.className='fs-ov';ov.id='pp-ficksynt';ov.hidden=true;
  ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Ficksynt i helskärm');
  ov.innerHTML=`
    <div class="fs-box" id="fsBox">
      <button type="button" class="fs-x" id="fsClose" aria-label="Stäng ficksynt (Esc)">✕</button>
      <div class="fs-deck">
        <div class="fs-left">
          <div class="fs-lknobs">
            <div class="fs-kwrap"><small>VOLYM</small><div class="fs-knob" id="fkVol" role="slider" tabindex="0" aria-label="Volym"><i></i></div></div>
            <div class="fs-kwrap"><small>SPÅR</small><div class="fs-knob" id="fkTrack" role="slider" tabindex="0" aria-label="Spår"><i></i></div></div>
            <div class="fs-kwrap"><small>KASSETT</small><div class="fs-knob" id="fkKas" role="slider" tabindex="0" aria-label="Kassett"><i></i></div></div>
            <div class="fs-kwrap"><small>LJUD</small><div class="fs-knob" id="fkSnd" role="slider" tabindex="0" aria-label="Ljud"><i></i></div></div>
          </div>
          <div class="fs-octrow">
            <button type="button" class="fs-mini" id="fsOctM">OCT −</button>
            <button type="button" class="fs-mini" id="fsOctP">OCT +</button>
          </div>
        </div>

        <div class="fs-screen">
          <div class="fs-sc-top"><span id="fsScTrack">LEAD</span><span class="fs-sc-expr" id="fsScExpr" hidden></span><span id="fsScOct">OCT 0</span></div>
          <div class="fs-sc-mid">
            <div class="fs-sc-kas" id="fsScKas">GLÖD</div>
            <div class="fs-sc-name" id="fsScName">Elpiano</div>
          </div>
          <div class="fs-sc-bars" id="fsScBars"></div>
        </div>

        <div class="fs-right">
          <div class="fs-rknobs">
            ${[0,1,2,3].map(i=>`<div class="fs-kwrap"><small data-rkl="${i}">KLANG</small><div class="fs-knob" data-rkn="${i}" role="slider" tabindex="0"><i></i></div></div>`).join('')}
          </div>
          <div class="fs-fgrid" id="fsFgrid">
            <button type="button" class="fs-fbtn on" data-fpg="klang">KLANG</button>
            <button type="button" class="fs-fbtn" data-fpg="env">ENV</button>
            <button type="button" class="fs-fbtn" data-fpg="lfo">LFO</button>
            <button type="button" class="fs-fbtn" data-fpg="fx">FX</button>
            <button type="button" class="fs-fbtn" id="fsArp">ARP</button>
            <button type="button" class="fs-fbtn mut" id="fsMut">🎲 MUT</button>
            <button type="button" class="fs-fbtn" id="fsSave">💾 SPARA</button>
            <button type="button" class="fs-fbtn" id="fsGridBtn">GRID</button>
            <button type="button" class="fs-fbtn play" id="fsPlay">▶ PLAY</button>
            <button type="button" class="fs-fbtn rec" id="fsRec">● REC</button>
          </div>
        </div>
      </div>

      <div class="fs-stage" id="fsStage"></div>
    </div>
  `;
  document.body.appendChild(ov);
  box=ov.querySelector('#fsBox');

  // Vänstra 4 rattar
  const mods=()=>window.PPSyntLjud.modules.filter(x=>!['samplepaket','rostklipp'].includes(x.id));
  const snds=()=>window.PPSyntLjud.sounds.filter(x=>!['samplepaket','rostklipp'].includes(x.id));

  leftUpds.push(makeKnob(box.querySelector('#fkVol'),{min:0,max:100,reset:85,
    get:()=>curTrack()?.vol??85,
    set:v=>{const t=curTrack();if(t){t.vol=v;host.changed();}}
  }));
  leftUpds.push(makeKnob(box.querySelector('#fkTrack'),{min:0,max:3,reset:1,
    get:()=>PPSynt.selectedTrack(),
    set:v=>{const max=(host.state().synth?.antal||2)-1;PPSynt.selectTrack(Math.min(max,v));render();}
  }));
  leftUpds.push(makeKnob(box.querySelector('#fkKas'),{min:0,max:Math.max(1,mods().length-1),reset:0,
    get:()=>{const t=curTrack();return Math.max(0,mods().findIndex(m=>m.id===t?.module))},
    set:v=>{const m=mods()[v];if(m){document.querySelector(`#sy-kassetter [data-kas="${m.id}"]`)?.click();render();}}
  }));
  leftUpds.push(makeKnob(box.querySelector('#fkSnd'),{min:0,max:Math.max(1,snds().length-1),reset:0,
    get:()=>{const t=curTrack();return Math.max(0,snds().findIndex(s=>s.id===t?.soundId))},
    set:v=>{const sl=document.getElementById('sy-sound-list');if(sl&&v<sl.options.length){sl.value=v;sl.dispatchEvent(new Event('change'));render();}}
  }));

  // Högra 4 rattar (styr aktiv sida: klang/env/lfo/fx)
  [0,1,2,3].forEach(i=>{
    const el=box.querySelector(`[data-rkn="${i}"]`);
    rightUpds.push(makeKnob(el,{min:0,max:100,reset:50,
      get:()=>{const k=PAGES[pageKey][i][0],t=curTrack();return Math.round(t?.params?.[k]??50)},
      set:v=>{
        const k=PAGES[pageKey][i][0],t=curTrack();if(!t)return;
        t.params[k]=v;
        const orig=document.querySelector(`#syntmaskin [data-param="${k}"]`);
        if(orig){orig.value=v;orig.oninput&&orig.oninput({target:orig});}
        renderBars();
      }
    }));
  });

  // Knappar
  box.querySelector('#fsClose').onclick=close;
  box.querySelector('#fsOctM').onclick=()=>{const t=curTrack();if(!t)return;t.oct=Math.max(-2,(t.oct||0)-1);host.changed();render()};
  box.querySelector('#fsOctP').onclick=()=>{const t=curTrack();if(!t)return;t.oct=Math.min(2,(t.oct||0)+1);host.changed();render()};
  box.querySelector('#fsMut').onclick=()=>{document.getElementById('sy-mutera')?.click();render()};
  box.querySelector('#fsSave').onclick=()=>{document.getElementById('sy-spara-ljud')?.click()};
  box.querySelector('#fsPlay').onclick=()=>{document.getElementById('bStart')?.click();syncTop()};
  box.querySelector('#fsRec').onclick=()=>{document.getElementById('bRec')?.click();syncTop()};
  box.querySelector('#fsArp').onclick=()=>{const t=curTrack();if(!t)return;t.arp=((t.arp||0)+1)%6;host.changed();render()};
  box.querySelector('#fsGridBtn').onclick=()=>{releaseAll();showGrid=!showGrid;render()};
  box.querySelector('#fsFgrid').addEventListener('click',e=>{
    const b=e.target.closest('[data-fpg]');if(!b)return;
    pageKey=b.dataset.fpg;render();
  });

  // Tangentbord i ficksynt-läge (både helskärm och inbäddad)
  document.addEventListener('keydown',e=>{
    if(!isActive())return;
    if(isOpen&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
    if(!isOpen&&(e.target.closest('select,textarea,input:not([type="range"]),[contenteditable="true"],#rackpan')||document.querySelector('#rackpan.open')))return;
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const key=e.key.toLowerCase();
    if(isOpen&&key===' '){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){document.getElementById('bStart')?.click();syncTop();}return;}
    if(showGrid){
      const pi=PAD_KEYS.indexOf(key);
      if(pi>=0){
        e.preventDefault();e.stopImmediatePropagation();
        if(!e.repeat&&!kHeld.has(key)){
          const el=box.querySelector(`.fs-pad[data-pi="${pi}"]`);
          if(el){const n=+el.dataset.midi;kHeld.set(key,{n,el});el.classList.add('hit');PPSynt.preview(n,'fsk-'+key);}
        }
      }
    }else if(key in PIANO_KEYS){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat&&!kHeld.has(key)){
        const n=60+kbOff*12+PIANO_KEYS[key];
        const el=box.querySelector(`[data-midi="${n}"]`);
        kHeld.set(key,{n,el});el&&el.classList.add('hit');PPSynt.preview(n,'fsk-'+key);
      }
    }
  },true);
  document.addEventListener('keyup',e=>{
    if(!isActive()&&!kHeld.size)return;
    const key=e.key.toLowerCase(),it=kHeld.get(key);
    if(it){kHeld.delete(key);it.el&&it.el.classList.remove('hit');PPSynt.release('fsk-'+key);}
  });
  addEventListener('resize',()=>{if(isActive())renderStage()});
  const endGlobal=e=>{if(ptrs.has(e.pointerId))endPtr(e.pointerId)};
  window.addEventListener('pointerup',endGlobal);
  window.addEventListener('pointercancel',endGlobal);
}

function curTrack(){const S=host.state(),i=PPSynt.selectedTrack();return S.synth?.tracks?.[i]}

function scaleNotes(){
  const S=host.state(),pcs=host.skala(),base=48+(S.key|0),out=[];
  if(pcs){for(let o=0;o<4&&out.length<16;o++)for(const s of pcs){const n=base+o*12+s;if(n<=84&&out.length<16)out.push(n);}}
  else{for(let i=0;i<16;i++)out.push(Math.min(84,base+i));}
  const rows=[];for(let r=0;r<4;r++)rows.unshift(out.slice(r*4,r*4+4));return rows.flat();
}

function syncTop(){
  if(!box||!isActive())return;
  box.querySelector('#fsPlay').classList.toggle('p',!!document.getElementById('bStart')?.classList.contains('p'));
  box.querySelector('#fsRec').classList.toggle('p',!!document.getElementById('bRec')?.classList.contains('p'));
}

function renderBars(){
  const t=curTrack(),bars=box?.querySelector('#fsScBars');if(!t||!bars)return;
  bars.innerHTML=PAGES[pageKey].map(([k,l])=>{
    const v=Math.round(t.params[k]??0);
    return `<div class="fs-sc-bar"><span><i style="height:${v}%"></i></span><b>${l.slice(0,4)}</b></div>`;
  }).join('');
}

function render(){
  if(!box||!isActive())return;
  const t=curTrack(),L=window.PPSyntLjud;if(!t)return;
  const m=L.modules.find(x=>x.id===t.module)||L.modules[0],snd=L.soundFor(t);
  box.style.setProperty('--fc',m.color||'#58c4ff');
  const tn=['BAS','LEAD','SPÅR 3','SPÅR 4'];
  box.querySelector('#fsScTrack').textContent=tn[PPSynt.selectedTrack()]||'LEAD';
  box.querySelector('#fsScOct').textContent='OCT '+((t.oct||0)>=0?'+'+(t.oct||0):t.oct);
  box.querySelector('#fsScKas').textContent=(m.ikon||'')+' '+m.name.toUpperCase();
  box.querySelector('#fsScName').textContent=snd.name;
  PAGES[pageKey].forEach(([,l],i)=>{const lb=box.querySelector(`[data-rkl="${i}"]`);if(lb)lb.textContent=l;});
  box.querySelectorAll('[data-fpg]').forEach(b=>b.classList.toggle('on',b.dataset.fpg===pageKey));
  box.querySelector('#fsArp').classList.toggle('on',!!t.arp);
  box.querySelector('#fsGridBtn').classList.toggle('on',showGrid);
  box.querySelector('#fsGridBtn').textContent=showGrid?'KAPSLAR':'GRID';
  leftUpds.forEach(u=>u());
  rightUpds.forEach(u=>u());
  renderBars();
  syncTop();
  renderStage();
}

function renderStage(){
  const st=box?.querySelector('#fsStage');if(!st)return;
  const S=host.state(),t=curTrack();if(!t)return;
  const keyPc=(S.key|0)%12;
  if(showGrid){
    const notes=scaleNotes();
    st.innerHTML=`<div class="fs-grid" id="fsGrid">${notes.map((n,pi)=>{
      const disp=n+(t.oct||0)*12,isRot=((n%12)+12)%12===keyPc;
      return `<button type="button" class="fs-pad${isRot?' rot':''}" data-pi="${pi}" data-midi="${n}"><small>${PAD_KEYS[pi].toUpperCase()}</small><b>${noteNm(disp)}</b></button>`;
    }).join('')}</div>`;
    bindNoteSurface(st.querySelector('#fsGrid'),'.fs-pad');
    return;
  }
  // Rundade kapsel-tangenter i 2 rader (2 oktaver på dator & liggande mobil, 1 oktav på smal stående mobil)
  const wide=innerWidth>560;
  const octs=wide?2:1,start=60+(wide?0:kbOff*12);
  const whites=[],blacks=[];
  for(let o=0;o<octs;o++){
    [0,2,4,5,7,9,11].forEach(semi=>whites.push(start+o*12+semi));
  }
  whites.push(start+octs*12);
  const wCount=whites.length;
  for(let o=0;o<octs;o++){
    [[1,0],[3,1],[6,3],[8,4],[10,5]].forEach(([semi,pos])=>{
      const left=((o*7+pos+0.55)/wCount)*100;
      const w=(0.82/wCount)*100;
      blacks.push({n:start+o*12+semi,left,w});
    });
  }
  st.innerHTML=`
    <div class="fs-caps" id="fsCaps">
      <div class="fs-cap-top">
        ${blacks.map(b=>{
          const disp=b.n+(t.oct||0)*12,isRot=((b.n%12)+12)%12===keyPc;
          return `<button type="button" class="fs-cap b${isRot?' rot':''}" data-midi="${b.n}" style="left:${b.left}%;width:${b.w}%">${noteNm(disp)}</button>`;
        }).join('')}
      </div>
      <div class="fs-cap-row">
        ${whites.map(n=>{
          const disp=n+(t.oct||0)*12,isRot=((n%12)+12)%12===keyPc;
          return `<button type="button" class="fs-cap w${isRot?' rot':''}" data-midi="${n}">${noteNm(disp)}</button>`;
        }).join('')}
      </div>
    </div>
  `;
  bindNoteSurface(st.querySelector('#fsCaps'),'.fs-cap');
}

function resetExpr(){
  const ind=box?.querySelector('#fsScExpr');if(ind){ind.hidden=true;ind.textContent='';}
  host?.platta?.xy(1,0,true,'i');
  host?.platta?.hall(false,'i');
}

function endPtr(id){
  const it=ptrs.get(id);if(!it)return;ptrs.delete(id);
  it.el.classList.remove('hit','expr');it.el.style.removeProperty('--ex');
  PPSynt.release('fsp-'+id);
  if(it.expr&&![...ptrs.values()].some(v=>v.expr))resetExpr();
}

function bindNoteSurface(surf,sel){
  const startHit=(id,el,y0)=>{if(!el)return;const n=+el.dataset.midi;ptrs.set(id,{n,el,y0:y0||0,expr:false});el.classList.add('hit');PPSynt.preview(n,'fsp-'+id);};
  surf.onpointerdown=e=>{if(e.button>0)return;const el=e.target.closest(sel);if(!el)return;e.preventDefault();surf.setPointerCapture(e.pointerId);startHit(e.pointerId,el,e.clientY);};
  surf.onpointermove=e=>{
    const cur=ptrs.get(e.pointerId);if(!cur)return;
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest(sel);
    if(hit&&surf.contains(hit)&&hit!==cur.el){
      const wasExpr=cur.expr;
      cur.el.classList.remove('hit','expr');cur.el.style.removeProperty('--ex');
      PPSynt.release('fsp-'+e.pointerId);
      startHit(e.pointerId,hit,e.clientY);
      if(wasExpr&&![...ptrs.values()].some(v=>v.expr))resetExpr();
      return;
    }
    // Vertikal uttryckskontroll: dra fingret/musen uppåt (eko + skimmer) eller nedåt (mörkare filter + wah)
    const dy=cur.y0-e.clientY;
    if(Math.abs(dy)>6||cur.expr){
      cur.expr=true;
      const t=Math.max(-1,Math.min(1,dy/68));
      const x=t<0?Math.max(.14,1+t*.86):Math.min(1,.78+t*.22);
      const y=t>0?t*.85:0;
      const q=4+Math.abs(t)*3.6;
      host?.platta?.hall(true,'i');
      host?.platta?.xy(x,y,false,'i',q);
      cur.el.classList.add('expr');
      cur.el.style.setProperty('--ex',Math.round((t*.5+.5)*100)+'%');
      const ind=box?.querySelector('#fsScExpr');
      if(ind){
        if(t>0.08){ind.hidden=false;ind.textContent='EKO ↑ '+Math.round(t*100)+'%';}
        else if(t<-0.08){ind.hidden=false;ind.textContent='FILTER ↓ '+Math.round(-t*100)+'%';}
        else{ind.hidden=true;}
      }
    }
  };
  surf.onpointerup=e=>endPtr(e.pointerId);surf.onpointercancel=e=>endPtr(e.pointerId);surf.onlostpointercapture=e=>endPtr(e.pointerId);
}

function releaseAll(){
  let hadExpr=false;
  ptrs.forEach((v,id)=>{if(v.expr)hadExpr=true;v.el.classList.remove('hit','expr');v.el.style.removeProperty('--ex');PPSynt.release('fsp-'+id)});ptrs.clear();
  kHeld.forEach((v,k)=>{v.el&&v.el.classList.remove('hit');PPSynt.release('fsk-'+k)});kHeld.clear();
  if(hadExpr)resetExpr();
}

function setInline(slot){
  inlineSlot=slot||null;
  if(!box||isOpen)return;
  if(inlineSlot){inlineSlot.appendChild(box);render();}
  else{releaseAll();ov.appendChild(box);}
}

function open(){
  if(!ov||!box||isOpen)return;releaseAll();isOpen=true;
  ov.appendChild(box);ov.hidden=false;
  document.documentElement.style.overflow='hidden';
  if(ov.requestFullscreen&&matchMedia('(pointer:coarse)').matches){try{ov.requestFullscreen().catch(()=>{})}catch{}}
  render();
}
function close(){
  if(!ov||!box||!isOpen)return;releaseAll();isOpen=false;ov.hidden=true;
  document.documentElement.style.overflow='';
  if(document.fullscreenElement===ov){try{document.exitFullscreen().catch(()=>{})}catch{}}
  if(inlineSlot){inlineSlot.appendChild(box);render();}
}

window.PPFicksynt={mount,open,close,setInline,isOpen:()=>isOpen,isActive,render};
})();

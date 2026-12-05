/* Hårdvaru-Ficksynt för Musiklabbet (dec 2026):
   Matt-svart fick-synt med 4+4 runda vridrattar, blå retro-OLED-skärm, 2×5 funktionsknappar
   (KLANG, ENV, LFO, FX, ARP, MUTERA, SPARA, GRID, PLAY, REC), rundade kapsel-tangenter
   med vertikal effektkontroll (EKO ↑ / FILTER ↓), samt TRUMMOR- och ACKORD-lägen på SPÅR-ratten. */
(()=>{'use strict';
const NAMES=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const PAD_KEYS=['1','2','3','4','q','w','e','r','a','s','d','f','z','x','c','v'];
const DRUM_KEYS=['a','s','d','f','g','h','j','k'];
const PIANO_KEYS={z:0,s:1,x:2,d:3,c:4,v:5,g:6,b:7,h:8,n:9,j:10,m:11,',':12};
const noteNm=n=>NAMES[((n%12)+12)%12]+(Math.floor(n/12)-1);

const PAGES={
  klang:[['color','KLANG'],['cut','FILTER'],['res','RESONANS'],['space','RYMD']],
  env:[['attack','ATTACK'],['decay','DECAY'],['sustain','SUSTAIN'],['release','RELEASE']],
  lfo:[['motion','RÖRELSE'],['rate','FART'],['echo','EKO'],['space','RYMD']],
  fx:[['echo','EKO'],['space','RYMD'],['cut','FILTER'],['vol','VOLYM']]
};
const DRUM_KITS=['STANDARD','808 / TRAP','TECHNO 909','LO-FI'];
const CHORD_SPICES=[{n:'REN',q:null},{n:'MAJ7',q:2},{n:'7',q:3},{n:'SUS4',q:4},{n:'ADD9',q:5}];

let host=null,ov=null,box=null,inlineSlot=null,isOpen=false;
let mode=1; // 0:BAS, 1:LEAD, 2:SPÅR 3, 3:SPÅR 4, 4:TRUMMOR, 5:ACKORD
let pageKey='klang',showGrid=false,kbOff=0,drumKit=0,lastDrum=0,chordSpice=0,chordOct=0;
const ptrs=new Map(),kHeld=new Map();
const isInlineVisible=()=>!!(inlineSlot&&!isOpen&&!inlineSlot.hidden&&!inlineSlot.closest('[hidden],.sy-padlage'));
const isActive=()=>isOpen||isInlineVisible();

function makeKnob(el,opt){
  const upd=()=>{
    const mn=typeof opt.min==='function'?opt.min():opt.min;
    const mx=Math.max(mn+1,typeof opt.max==='function'?opt.max():opt.max);
    const v=opt.get(),f=Math.max(0,Math.min(1,(v-mn)/(mx-mn)));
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
    const mn=typeof opt.min==='function'?opt.min():opt.min;
    const mx=Math.max(mn,typeof opt.max==='function'?opt.max():opt.max);
    const delta=drag.pek?(e.clientX-drag.x0):(drag.y0-e.clientY);
    const span=Math.max(1,mx-mn);
    const sens=span<=12?Math.max(18,120/span):130/span;
    const nv=Math.max(mn,Math.min(mx,Math.round(drag.v0+delta/sens)));
    if(nv!==opt.get()){opt.set(nv);upd();}
  };
  const end=e=>{if(drag&&e.pointerId===drag.id)drag=null;};
  el.onpointerup=end;el.onpointercancel=end;
  el.ondblclick=()=>{if(opt.reset!=null){opt.set(opt.reset);upd();}};
  el.onkeydown=e=>{
    const d=e.key==='ArrowUp'||e.key==='ArrowRight'?1:e.key==='ArrowDown'||e.key==='ArrowLeft'?-1:0;
    if(d){
      e.preventDefault();
      const mn=typeof opt.min==='function'?opt.min():opt.min;
      const mx=Math.max(mn,typeof opt.max==='function'?opt.max():opt.max);
      const step=Math.max(1,Math.round((mx-mn)/25));
      opt.set(Math.max(mn,Math.min(mx,opt.get()+d*step)));upd();
    }
  };
  return upd;
}

const leftUpds=[],rightUpds=[];
const synthMods=()=>window.PPSyntLjud.modules.filter(x=>!['samplepaket','rostklipp'].includes(x.id));
function curModSounds(t){
  const L=window.PPSyntLjud;
  return L.sounds.filter(s=>s.module===t.module);
}
function curTrack(){const S=host.state(),i=PPSynt.selectedTrack();return S.synth?.tracks?.[i]}

function selectModPreset(modId,presetIdx){
  const L=window.PPSyntLjud,list=L.sounds.filter(s=>s.module===modId);
  if(!list.length)return;
  const snd=list[((presetIdx%list.length)+list.length)%list.length];
  const fullIdx=L.sounds.findIndex(s=>s.id===snd.id);
  const sl=document.getElementById('sy-sound-list');
  if(sl&&fullIdx>=0&&fullIdx<sl.options.length){
    sl.value=fullIdx;sl.dispatchEvent(new Event('change'));
  }
}

function setMode(m){
  releaseAll();
  mode=Math.max(0,Math.min(5,m));
  if(mode<4){
    const S=host.state();
    if(S.synth&&(S.synth.antal||2)<=mode)S.synth.antal=mode+1;
    PPSynt.selectTrack(mode);
  }
  render();
}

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
            <div class="fs-kwrap"><small id="fkKasLbl">KASSETT</small><div class="fs-knob" id="fkKas" role="slider" tabindex="0" aria-label="Kassett"><i></i></div></div>
            <div class="fs-kwrap"><small id="fkSndLbl">LJUD</small><div class="fs-knob" id="fkSnd" role="slider" tabindex="0" aria-label="Ljud i kassett"><i></i></div></div>
          </div>
          <div class="fs-octrow">
            <button type="button" class="fs-mini" id="fsOctM">OCT −</button>
            <button type="button" class="fs-mini" id="fsOctP">OCT +</button>
          </div>
        </div>

        <div class="fs-screen">
          <div class="fs-sc-top"><button type="button" class="fs-sc-trk" id="fsScTrack" title="Klicka för att byta mellan BAS, LEAD, SPÅR 3–4, TRUMMOR och ACKORD">LEAD</button><span class="fs-sc-expr" id="fsScExpr" hidden></span><span id="fsScOct">OCT 0</span></div>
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
            <button type="button" class="fs-fbtn" id="fsUndo" title="Ångra senaste ändringen">↶ ÅNGRA</button>
            <button type="button" class="fs-fbtn mut" id="fsMut">🎲 MUT</button>
            <button type="button" class="fs-fbtn" id="fsSave">💾 SPARA</button>
            <button type="button" class="fs-fbtn" id="fsGridBtn">GRID</button>
            <button type="button" class="fs-fbtn play" id="fsPlay">▶ PLAY</button>
            <button type="button" class="fs-fbtn rec" id="fsRec">● REC</button>
            <button type="button" class="fs-fbtn clr" id="fsClear" title="Töm mönstret på detta spår">🗑 TÖM</button>
          </div>
        </div>
      </div>

      <div class="fs-stage" id="fsStage"></div>
    </div>
  `;
  document.body.appendChild(ov);
  box=ov.querySelector('#fsBox');

  // 1. VOLYM
  leftUpds.push(makeKnob(box.querySelector('#fkVol'),{min:0,max:100,reset:85,
    get:()=>{
      if(mode===4)return host.drums?.getFx().vol??85;
      if(mode===5)return host.state().mix?.ak??80;
      return curTrack()?.vol??85;
    },
    set:v=>{
      if(mode===4){host.drums?.setVol(v);renderBars();return;}
      if(mode===5){const S=host.state();if(S.mix)S.mix.ak=v;host.changed();renderBars();return;}
      const t=curTrack();if(t){t.vol=v;host.changed();}
    }
  }));

  // 2. SPÅR (0:BAS, 1:LEAD, 2:SPÅR 3, 3:SPÅR 4, 4:TRUMMOR, 5:ACKORD)
  leftUpds.push(makeKnob(box.querySelector('#fkTrack'),{min:0,max:5,reset:1,
    get:()=>mode,
    set:v=>setMode(v)
  }));

  // 3. KASSETT (bytar motor i synt, trumkit i TRUMMOR, ackordljud i ACKORD)
  leftUpds.push(makeKnob(box.querySelector('#fkKas'),{
    min:0,
    max:()=>mode===4?DRUM_KITS.length-1:mode===5?Math.max(1,(host.chords?.voices().length||1)-1):Math.max(1,synthMods().length-1),
    reset:0,
    get:()=>{
      if(mode===4)return drumKit;
      if(mode===5)return host.chords?.getVoice()||0;
      const t=curTrack();return Math.max(0,synthMods().findIndex(m=>m.id===t?.module));
    },
    set:v=>{
      if(mode===4){drumKit=v;host.drums?.setKit(v);host.drums?.hit(lastDrum);render();return;}
      if(mode===5){host.chords?.setVoice(v);render();return;}
      const m=synthMods()[v];
      if(m){selectModPreset(m.id,0);render();}
    }
  }));

  // 4. LJUD (bytar BARA variant INOM vald kassett / vald trumma / ackordkrydda)
  leftUpds.push(makeKnob(box.querySelector('#fkSnd'),{
    min:0,
    max:()=>{
      if(mode===4){const tr=host.drums?.tracks()[lastDrum];return Math.max(1,(tr?.max||1)-1);}
      if(mode===5)return CHORD_SPICES.length-1;
      const t=curTrack();return Math.max(1,(t?curModSounds(t).length:1)-1);
    },
    reset:0,
    get:()=>{
      if(mode===4){const tr=host.drums?.tracks()[lastDrum];return tr?tr.v%tr.max:0;}
      if(mode===5)return chordSpice;
      const t=curTrack();if(!t)return 0;
      const list=curModSounds(t);
      return Math.max(0,list.findIndex(s=>s.id===t.soundId));
    },
    set:v=>{
      if(mode===4){host.drums?.setVoice(lastDrum,v);render();return;}
      if(mode===5){chordSpice=v;render();return;}
      const t=curTrack();if(t){selectModPreset(t.module,v);render();}
    }
  }));

  // Högra 4 rattar (styr aktiv sida i synt, eller PUNCH/RUM/SWING/VOLYM i TRUMMOR)
  [0,1,2,3].forEach(i=>{
    const el=box.querySelector(`[data-rkn="${i}"]`);
    rightUpds.push(makeKnob(el,{min:0,max:()=>mode===4&&i===2?60:100,reset:50,
      get:()=>{
        if(mode===4){
          const fx=host.drums?.getFx()||{punch:45,rum:28,swing:0,vol:85};
          return [fx.punch,fx.rum,fx.swing,fx.vol][i];
        }
        const k=PAGES[pageKey][i][0],t=curTrack();return Math.round(t?.params?.[k]??50);
      },
      set:v=>{
        if(mode===4){
          if(i===0)host.drums?.fx(v,null,null);
          else if(i===1)host.drums?.fx(null,v,null);
          else if(i===2)host.drums?.fx(null,null,v);
          else host.drums?.setVol(v);
          renderBars();return;
        }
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
  box.querySelector('#fsScTrack').onclick=()=>setMode((mode+1)%6);
  box.querySelector('#fsOctM').onclick=()=>{
    if(mode===5){chordOct=Math.max(-1,chordOct-1);render();return;}
    const t=curTrack();if(!t)return;t.oct=Math.max(-2,(t.oct||0)-1);host.changed();render();
  };
  box.querySelector('#fsOctP').onclick=()=>{
    if(mode===5){chordOct=Math.min(1,chordOct+1);render();return;}
    const t=curTrack();if(!t)return;t.oct=Math.min(2,(t.oct||0)+1);host.changed();render();
  };
  box.querySelector('#fsMut').onclick=()=>{
    if(mode===4){
      const trs=host.drums?.tracks()||[];
      trs.forEach((tr,i)=>host.drums.setVoice(i,Math.floor(Math.random()*tr.max)));
      render();return;
    }
    document.getElementById('sy-mutera')?.click();render();
  };
  box.querySelector('#fsSave').onclick=()=>{document.getElementById('sy-spara-ljud')?.click()};
  box.querySelector('#fsPlay').onclick=()=>{document.getElementById('bStart')?.click();syncTop()};
  box.querySelector('#fsRec').onclick=()=>{document.getElementById('bRec')?.click();syncTop()};
  box.querySelector('#fsUndo').onclick=()=>{document.getElementById('bUndo')?.click();render()};
  box.querySelector('#fsClear').onclick=()=>{
    if(mode===4){host.drums?.clear(lastDrum);render();return;}
    if(mode<4){
      document.getElementById('sy-clear')?.click();
      const tn=['BAS','LEAD','SPÅR 3','SPÅR 4'];
      host.toast&&host.toast('Tömde '+(tn[mode]||'spåret')+' (↶ ångrar)');
      render();
    }
  };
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
    if(mode===4){
      const di=DRUM_KEYS.indexOf(key);
      if(di>=0){
        e.preventDefault();e.stopImmediatePropagation();
        if(!e.repeat){hitDrum(di);}
      }
      return;
    }
    if(mode===5){
      const ci=DRUM_KEYS.indexOf(key);
      if(ci>=0){
        e.preventDefault();e.stopImmediatePropagation();
        if(!e.repeat){box.querySelector(`.fs-chpad[data-ci="${ci}"]`)?.click();}
      }
      return;
    }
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

function hitDrum(i){
  lastDrum=i;
  host.drums?.hit(i);
  const el=box?.querySelector(`.fs-dpad[data-di="${i}"]`);
  if(el){el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),110);}
  const tr=host.drums?.tracks()[i];
  if(tr&&box){
    box.querySelector('#fsScName').textContent=`${tr.n} · ${tr.vn} (${(tr.v%tr.max)+1}/${tr.max})`;
    leftUpds[3]&&leftUpds[3]();
  }
}

function diatonicChords(){
  const S=host.state(),minor=S.scale===1;
  const base=minor?[[0,1],[2,1],[3,0],[5,1],[7,1],[8,0],[10,0],[0,3]]:[[0,0],[2,1],[4,1],[5,0],[7,0],[9,1],[11,1],[0,2]];
  const sp=CHORD_SPICES[chordSpice];
  return base.map(([st,q])=>[st,sp.q!=null?sp.q:q]);
}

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
  const bars=box?.querySelector('#fsScBars');if(!bars)return;
  if(mode===4){
    const fx=host.drums?.getFx()||{punch:45,rum:28,swing:0,vol:85};
    const items=[['PUNC',fx.punch],['RUM',fx.rum],['SWNG',Math.round(fx.swing/60*100)],['VOL',fx.vol]];
    bars.innerHTML=items.map(([l,v])=>`<div class="fs-sc-bar"><span><i style="height:${v}%"></i></span><b>${l}</b></div>`).join('');
    return;
  }
  const t=curTrack();if(!t)return;
  bars.innerHTML=PAGES[pageKey].map(([k,l])=>{
    const v=Math.round(t.params[k]??0);
    return `<div class="fs-sc-bar"><span><i style="height:${v}%"></i></span><b>${l.slice(0,4)}</b></div>`;
  }).join('');
}

function render(){
  if(!box||!isActive())return;
  if(mode<4)mode=PPSynt.selectedTrack();
  const L=window.PPSyntLjud,t=curTrack();
  const tn=['BAS','LEAD','SPÅR 3','SPÅR 4','🥁 TRUMMOR','🎹 ACKORD'];
  box.querySelector('#fsScTrack').textContent=tn[mode]||'LEAD';

  if(mode===4){
    box.style.setProperty('--fc','#ff7849');
    box.querySelector('#fkKasLbl').textContent='TRUMKIT';
    box.querySelector('#fkSndLbl').textContent='TRUMLJUD';
    box.querySelector('#fsScOct').textContent='8 SPÅR';
    box.querySelector('#fsScKas').textContent='🥁 '+DRUM_KITS[drumKit];
    const tr=host.drums?.tracks()[lastDrum];
    box.querySelector('#fsScName').textContent=tr?`${tr.n} · ${tr.vn} (${(tr.v%tr.max)+1}/${tr.max})`:'Trummaskin';
    ['PUNCH','RUM','SWING','VOLYM'].forEach((l,i)=>{const lb=box.querySelector(`[data-rkl="${i}"]`);if(lb)lb.textContent=l;});
  }else if(mode===5){
    box.style.setProperty('--fc','#f2b707');
    box.querySelector('#fkKasLbl').textContent='ACK-LJUD';
    box.querySelector('#fkSndLbl').textContent='KRYDDA';
    box.querySelector('#fsScOct').textContent='OCT '+(chordOct>=0?'+'+chordOct:chordOct);
    const v=host.chords?.voices()||['KEYS'];
    box.querySelector('#fsScKas').textContent='🎹 '+(v[host.chords?.getVoice()||0]||'KEYS');
    box.querySelector('#fsScName').textContent='Ackord · '+CHORD_SPICES[chordSpice].n;
    PAGES[pageKey].forEach(([,l],i)=>{const lb=box.querySelector(`[data-rkl="${i}"]`);if(lb)lb.textContent=l;});
  }else if(t){
    const m=L.modules.find(x=>x.id===t.module)||L.modules[0],snd=L.soundFor(t);
    const modList=curModSounds(t),ix=Math.max(0,modList.findIndex(s=>s.id===t.soundId));
    box.style.setProperty('--fc',m.color||'#58c4ff');
    box.querySelector('#fkKasLbl').textContent='KASSETT';
    box.querySelector('#fkSndLbl').textContent='LJUD';
    box.querySelector('#fsScOct').textContent='OCT '+((t.oct||0)>=0?'+'+(t.oct||0):t.oct);
    box.querySelector('#fsScKas').textContent=(m.ikon||'')+' '+m.name.toUpperCase();
    box.querySelector('#fsScName').textContent=`${snd.name} · ${ix+1}/${modList.length}`;
    PAGES[pageKey].forEach(([,l],i)=>{const lb=box.querySelector(`[data-rkl="${i}"]`);if(lb)lb.textContent=l;});
  }

  box.querySelectorAll('[data-fpg]').forEach(b=>b.classList.toggle('on',mode<4&&b.dataset.fpg===pageKey));
  box.querySelector('#fsArp').classList.toggle('on',mode<4&&!!t?.arp);
  box.querySelector('#fsGridBtn').classList.toggle('on',mode<4&&showGrid);
  box.querySelector('#fsGridBtn').textContent=showGrid?'KAPSLAR':'GRID';
  leftUpds.forEach(u=>u());
  rightUpds.forEach(u=>u());
  renderBars();
  syncTop();
  renderStage();
}

function renderStage(){
  const st=box?.querySelector('#fsStage');if(!st)return;
  if(mode===4){
    const trs=host.drums?.tracks()||[];
    st.innerHTML=`<div class="fs-dgrid">${trs.map((tr,i)=>`
      <button type="button" class="fs-dpad${i===lastDrum?' sel':''}" data-di="${i}" style="--dc:${tr.c}">
        <small>${DRUM_KEYS[i].toUpperCase()}</small>
        <b>${tr.n}</b>
        <span>${tr.vn}</span>
      </button>`).join('')}</div>`;
    st.querySelectorAll('.fs-dpad').forEach(b=>{
      b.onpointerdown=e=>{if(e.button>0)return;e.preventDefault();hitDrum(+b.dataset.di);st.querySelectorAll('.fs-dpad').forEach(x=>x.classList.toggle('sel',x===b));};
    });
    return;
  }
  if(mode===5){
    const chs=diatonicChords();
    const rom=['I','ii','iii','IV','V','vi','vii°','I+'];
    st.innerHTML=`<div class="fs-dgrid">${chs.map((c,i)=>`
      <button type="button" class="fs-chpad" data-ci="${i}">
        <small>${DRUM_KEYS[i].toUpperCase()} · ${rom[i]}</small>
        <b>${host.chords?.name(c)||''}</b>
        <span>${CHORD_SPICES[chordSpice].n}</span>
      </button>`).join('')}</div>`;
    st.querySelectorAll('.fs-chpad').forEach((b,i)=>{
      const play=()=>{host.chords?.play(chs[i],chordOct);b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),200);};
      b.onpointerdown=e=>{if(e.button>0)return;e.preventDefault();play();};
      b.onclick=e=>{if(e.detail===0)play();};
    });
    return;
  }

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

window.PPFicksynt={mount,open,close,setInline,setMode,isOpen:()=>isOpen,isActive,render};
})();

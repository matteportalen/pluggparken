/* Flerspårs-tidslinje (Playlist) för Musiklabbets LÅT-flik (dec 2026).
   Bygger separata spårrader (Trummor, Bas, Lead, Spår 3–4, Ackord, Pads, Loopar, Övergångar)
   med horisontell taktlinjal, del-markörer, Mute/Solo, klipp-förhandsvisning och glidande playhead. */
(()=>{'use strict';
const MONAM=['A','B','C','D','E','F','G','H'];
const FX_TYPER=[
  {k:'b',sym:'🚀',namn:'Build-up'},
  {k:'o',sym:'↗',namn:'Filter öppnar'},
  {k:'c',sym:'↘',namn:'Filter stänger'},
  {k:'i',sym:'◿',namn:'Tona in'},
  {k:'u',sym:'◺',namn:'Tona ut'}
];
const LANES_BAS=[
  {id:'dr',namn:'Trummor',ikon:'🥁',col:'#ff7b47',vy:'trummor'},
  {id:'s0',namn:'Bas',ikon:'🎸',col:'#4cc3ff',vy:'synt',tr:0},
  {id:'s1',namn:'Lead',ikon:'🎹',col:'#2fd6a4',vy:'synt',tr:1},
  {id:'s2',namn:'Spår 3',ikon:'✨',col:'#ffb84d',vy:'synt',tr:2,opt:3},
  {id:'s3',namn:'Spår 4',ikon:'✨',col:'#a7e055',vy:'synt',tr:3,opt:4},
  {id:'ak',namn:'Ackord',ikon:'🎼',col:'#b580ff',vy:'synt',bool:true},
  {id:'pa',namn:'Pads',ikon:'🔲',col:'#ff6bb5',vy:'pads'}
];

let host=null,el=null,fxVal='b',helpOpen=false,drag=null,cachedLw=158,cachedCw=34;

function ensureArr(S){
  if(S.arr)return S.arr;
  const base=S.song.slice();
  const harBas=S.synth?.tracks?.[0]?.notes?.some(a=>a.length);
  const harLead=S.synth?.tracks?.[1]?.notes?.some(a=>a.length);
  const harS2=S.synth?.tracks?.[2]?.notes?.some(a=>a.length);
  const harS3=S.synth?.tracks?.[3]?.notes?.some(a=>a.length);
  const harPa=S.synth?.tracks?.slice(4).some(t=>t.patterns.some(p=>p.some(n=>n!==null)))||S.smp?.some(Boolean)||S.spat?.some(a=>a.some(Boolean));
  S.arr={
    dr:base.slice(),
    s0:harBas?base.slice():Array(32).fill(-1),
    s1:harLead?base.slice():Array(32).fill(-1),
    s2:harS2?base.slice():Array(32).fill(-1),
    s3:harS3?base.slice():Array(32).fill(-1),
    ak:(S.ack&&S.ack.p>=0)?base.map(x=>x>=0?0:-1):Array(32).fill(-1),
    pa:harPa?base.slice():Array(32).fill(-1)
  };
  return S.arr;
}

function laneVal(S,id,bi){
  if(S.arr&&S.arr[id])return S.arr[id][bi];
  if(id==='ak')return S.song[bi]>=0?0:-1;
  return S.song[bi];
}

function isMuted(S,id){
  if(id==='dr')return !!(S.mix&&S.mix.mDr);
  if(id==='ak')return !!(S.ack&&S.ack.mute);
  if(id==='pa')return !!(S.synth&&S.synth.padMute);
  if(id[0]==='s'){const t=S.synth?.tracks?.[+id[1]];return !!(t&&t.mute);}
  if(id[0]==='l'){const l=host.LP()[+id[1]];return !!(l&&l.mute);}
  return false;
}

function toggleMute(S,id){
  if(id==='dr'){S.mix=S.mix||{dr:80,me:80,lo:80,eb:0,eh:0};S.mix.mDr=!S.mix.mDr;}
  else if(id==='ak'){S.ack.mute=!S.ack.mute;}
  else if(id==='pa'){S.synth.padMute=!S.synth.padMute;}
  else if(id[0]==='s'){const t=S.synth?.tracks?.[+id[1]];if(t)t.mute=!t.mute;}
  else if(id[0]==='l'){const l=host.LP()[+id[1]];if(l){l.mute=!l.mute;host.lpSync&&host.lpSync(l);}}
  host.changed();
}

function toggleSolo(S,id){
  S.solo=S.solo===id?null:id;
  host.changed();
}

function miniSVG(S,id,p){
  if(p<0)return '';
  let h='';
  if(id==='dr'){
    const d=host.monsterData(p);
    for(let i=0;i<d.length;i++){
      const s=d[i];
      for(let k=0;k<16;k+=2)if(s[k]==='x'||s[k+1]==='x')h+=`<rect x="${k*2}" y="${i*1.6}" width="3" height="1.3" rx=".5"/>`;
    }
  }else if(id[0]==='s'){
    const t=S.synth?.tracks?.[+id[1]],notes=t?.notes?.[p]||[];
    for(const q of notes){
      if(q[0]>=16)continue;
      const y=Math.max(0,Math.min(11,Math.round((76-q[2])/2.5)));
      h+=`<rect x="${q[0]*2}" y="${y}" width="${Math.max(2,Math.min(32-q[0]*2,q[1]*2-0.5))}" height="2" rx=".7"/>`;
    }
  }else if(id==='ak'){
    h='<rect x="1" y="3" width="30" height="2" rx="1"/><rect x="1" y="7" width="30" height="2" rx="1"/><rect x="1" y="11" width="30" height="2" rx="1"/>';
  }else if(id==='pa'){
    const trs=S.synth?.tracks?.slice(4)||[];
    trs.forEach((t,ti)=>{const pat=t.patterns?.[p]||[];for(let k=0;k<16;k++)if(pat[k]!==null)h+=`<rect x="${k*2}" y="${ti*3.2+1}" width="1.8" height="2.4" rx=".5"/>`});
  }
  return h?`<svg viewBox="0 0 32 14" preserveAspectRatio="none" aria-hidden="true">${h}</svg>`:'';
}

function mount(container,h){
  el=container;host=h;
  el.innerHTML=`
    <div class="pl-bar">
      <div class="pl-grp">
        <select class="sel" id="selLatStil" aria-label="Stil"><option value="slump">🎲 Slumpa stil</option></select>
        <button type="button" class="lilla gor" id="bGorLat">✨ GÖR EN LÅT</button>
      </div>
      <span class="pl-sep"></span>
      <div class="pl-grp">
        <button class="lilla on" id="bSlinga" type="button" aria-pressed="true">🔁 SLINGA</button>
        <button class="lilla" id="bDubbla" type="button" title="Kopiera hela låten en gång till direkt efter">⧉ DUBBLA</button>
        <button class="lilla" id="bTomLat" type="button">TÖM</button>
      </div>
      <span class="pl-sep"></span>
      <div class="pl-grp">
        <span class="pl-fxpick" id="plFxPick" title="Välj vilken övergång du målar på 🚀-raden">
          ${FX_TYPER.map(f=>`<button type="button" data-fxt="${f.k}" class="${f.k===fxVal?'on':''}" title="${f.namn}">${f.sym}</button>`).join('')}
        </span>
      </div>
      <span class="pl-sp"></span>
      <span class="pl-info" id="latInfo"></span>
      <button type="button" class="pl-helpbtn" id="plHelpBtn" aria-expanded="false" title="Visa tips om tidslinjen">i</button>
    </div>
    <div class="pl-helpbox" id="plHelpBox" hidden>
      Välj ett mönster (<b>A–H</b>) ovanför och tryck eller dra i en spårrad för att måla block. Tryck igen (eller högerklicka) för att radera. Klicka på ett spårnamn till vänster för att hoppa dit och redigera. <b>M</b> tystar spåret, <b>S</b> spelar bara det spåret (solo). Klicka på <b>🔁</b> på en del (Intro/Vers/Refräng) för att loopa just den delen medan du bygger!
    </div>
    <div class="pl-wrap" id="plWrap">
      <div class="pl-grid" id="plGrid">
        <div class="pl-delrow"><div class="pl-corner">DELAR</div><div class="pl-deltrack" id="plDelTrack"></div></div>
        <div class="pl-ruler"><div class="pl-corner">TAKT</div><div class="pl-rnums" id="plRnums">${Array.from({length:32},(_,i)=>`<div class="pl-rnum${i%4===0?' maj':''}" data-bi="${i}">${i+1}</div>`).join('')}</div></div>
        <div id="plLanes"></div>
        <div class="pl-ph" id="plPh"></div>
      </div>
    </div>
    <div id="latDel" hidden></div>
    <div id="lcells" hidden></div>
  `;

  el.querySelector('#plHelpBtn').onclick=()=>{
    helpOpen=!helpOpen;
    el.querySelector('#plHelpBox').hidden=!helpOpen;
    el.querySelector('#plHelpBtn').classList.toggle('on',helpOpen);
    el.querySelector('#plHelpBtn').setAttribute('aria-expanded',helpOpen);
  };
  el.querySelector('#plFxPick').onclick=e=>{
    const b=e.target.closest('[data-fxt]');if(!b)return;
    fxVal=b.dataset.fxt;
    el.querySelectorAll('#plFxPick button').forEach(x=>x.classList.toggle('on',x.dataset.fxt===fxVal));
  };

  // Klick på del-markörer (döpa om eller loopa)
  el.querySelector('#plDelTrack').addEventListener('click',e=>{
    const lp=e.target.closest('[data-delloop]');
    if(lp){host.toggleDelLoop(+lp.dataset.delloop);return;}
    const nm=e.target.closest('[data-delnm]');
    if(nm){host.renameDel(+nm.dataset.delnm);}
  });

  // Klick i vänsterspalt (hoppa till spår, Mute, Solo)
  el.querySelector('#plLanes').addEventListener('click',e=>{
    const m=e.target.closest('[data-plm]');if(m){toggleMute(host.state(),m.dataset.plm);return;}
    const s=e.target.closest('[data-pls]');if(s){toggleSolo(host.state(),s.dataset.pls);return;}
    const nm=e.target.closest('[data-plgo]');
    if(nm){
      const vy=nm.dataset.plgo,tr=nm.dataset.pltr;
      host.openLane(vy,tr!==''?+tr:null);
    }
  });

  // Måla / dra i celler + högerklick radera
  const lanesEl=el.querySelector('#plLanes');
  const cellOf=e=>{
    const target=document.elementFromPoint(e.clientX,e.clientY);
    const c=target&&target.closest&&target.closest('.pl-cell');
    return c?{id:c.dataset.lane,bi:+c.dataset.bi}:null;
  };
  const applyCell=(id,bi,erase)=>{
    const S=host.state();
    if(id==='fx'){
      const cur=host.fxGet(bi);
      const ny=erase?'.':fxVal;
      if(cur!==ny){host.fxSet(bi,ny);host.changed();}
      return;
    }
    if(id[0]==='l'){
      const l=+id[1],a=S.lsong[l].split('');
      const ny=erase?'.':'x';
      if(a[bi]!==ny){a[bi]=ny;S.lsong[l]=a.join('');host.changed();}
      return;
    }
    const arr=ensureArr(S);
    const cur=arr[id][bi];
    const ny=erase?-1:(id==='ak'?0:S.cur);
    if(cur!==ny){
      arr[id][bi]=ny;
      // Håll S.song synkad som reserv för äldre funktioner
      if(id==='dr'||S.song[bi]<0)S.song[bi]=ny>=0?ny:(['dr','s0','s1','s2','s3','pa'].map(k=>arr[k][bi]).find(x=>x>=0)??(arr.ak[bi]>=0?0:-1));
      host.changed();
    }
  };
  lanesEl.addEventListener('contextmenu',e=>{
    const c=e.target.closest('.pl-cell');
    if(!c)return;
    e.preventDefault();
    applyCell(c.dataset.lane,+c.dataset.bi,true);
  });
  lanesEl.addEventListener('pointerdown',e=>{
    const c=e.target.closest('.pl-cell');if(!c)return;
    if(e.button===2){e.preventDefault();applyCell(c.dataset.lane,+c.dataset.bi,true);return;}
    if(e.button>0)return;
    const id=c.dataset.lane,bi=+c.dataset.bi,S=host.state();
    let isSame=false;
    if(id==='fx')isSame=host.fxGet(bi)===fxVal;
    else if(id[0]==='l')isSame=S.lsong[+id[1]][bi]==='x';
    else{const v=laneVal(S,id,bi);isSame=id==='ak'?v>=0:v===S.cur;}
    if(e.pointerType==='touch'){
      drag={id,bi,erase:isSame,pid:e.pointerId,x:e.clientX,y:e.clientY,touch:true};
      return;
    }
    e.preventDefault();
    drag={id,bi,erase:isSame,pid:e.pointerId,touch:false};
    applyCell(id,bi,isSame);
  });
  document.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.pid)return;
    if(drag.touch){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>10)drag=null;
      return;
    }
    const c=cellOf(e);
    if(c&&c.id===drag.id)applyCell(c.id,c.bi,drag.erase);
  });
  const endDrag=e=>{
    if(!drag||e.pointerId!==drag.pid)return;
    const d=drag;drag=null;
    if(d.touch&&e.type==='pointerup')applyCell(d.id,d.bi,d.erase);
  };
  document.addEventListener('pointerup',endDrag);
  document.addEventListener('pointercancel',endDrag);
}

function render(){
  if(!el||!host)return;
  if(!el.hidden){const g=el.querySelector('#plGrid');if(g){const cs=getComputedStyle(g);cachedLw=parseFloat(cs.getPropertyValue('--lw'))||158;cachedCw=parseFloat(cs.getPropertyValue('--cw'))||34;}}
  const S=host.state(),len=host.songLen(),delLoop=host.delLoop(),delar=host.delarLista();

  // Del-markörer ovanför taktlinjalen
  const dt=el.querySelector('#plDelTrack');
  if(dt){
    dt.innerHTML=delar.map((d,idx)=>{
      const nm=d[3]||host.DELN[d[2]]||('Del '+(idx+1));
      const on=delLoop&&delLoop[0]===d[0]&&delLoop[1]===d[0]+d[1];
      return `<div class="pl-delchip d${d[2]}${on?' loopon':''}" style="left:calc(${d[0]} * var(--cw) + 2px);width:calc(${d[1]} * var(--cw) - 4px)"><span class="pl-dnamn" data-delnm="${idx}" title="Tryck för att byta namn">${nm}</span><button type="button" class="pl-dloop" data-delloop="${idx}" aria-pressed="${!!on}" title="Loopa bara denna del">🔁</button></div>`;
    }).join('');
  }

  // Spårrader
  const lanes=[];
  const antal=S.synth?.antal||2;
  LANES_BAS.forEach(L=>{if(!L.opt||antal>=L.opt)lanes.push(L);});
  const LP=host.LP(),LC=host.LC;
  LP.forEach((l,i)=>{
    lanes.push({id:'l'+i,namn:'Loop '+(i+1),ikon:'🎤',col:LC[i],vy:'loop',lp:true,tom:!l.layers.length});
  });
  lanes.push({id:'fx',namn:'Övergång',ikon:'🚀',col:'#ffd24d',fx:true});

  const lanesEl=el.querySelector('#plLanes');
  const solo=S.solo||null;
  let html='';
  for(const L of lanes){
    const muted=!L.fx&&(isMuted(S,L.id)||(solo&&solo!==L.id));
    const mOn=!L.fx&&isMuted(S,L.id);
    const sOn=!L.fx&&solo===L.id;
    const cls='pl-lane'+(muted?' muted':'')+(L.fx?' fx-lane':'')+(L.lp?' lp-lane'+(L.tom?' tom':''):'');
    html+=`<div class="${cls}" style="--lc:${L.col}"><div class="pl-head">`;
    if(L.fx){
      html+=`<span class="pl-name" style="cursor:default">${L.ikon} ${L.namn}</span>`;
    }else{
      html+=`<button type="button" class="pl-name" data-plgo="${L.vy}" data-pltr="${L.tr!=null?L.tr:''}" title="Öppna ${L.namn}">${L.ikon} ${L.namn}</button>`;
      html+=`<span class="pl-ms"><button type="button" class="m${mOn?' on':''}" data-plm="${L.id}" aria-pressed="${mOn}" title="Tysta ${L.namn}">M</button><button type="button" class="s${sOn?' on':''}" data-pls="${L.id}" aria-pressed="${sOn}" title="Solo ${L.namn}">S</button></span>`;
    }
    html+=`</div><div class="pl-cells">`;
    for(let bi=0;bi<32;bi++){
      const maj=bi%4===0?' maj':'';
      const outDel=delLoop&&(bi<delLoop[0]||bi>=delLoop[1]);
      const bort=((len>0&&bi>=len)||outDel)?' bort':'';
      if(L.fx){
        const f=host.fxGet(bi);
        const ft=FX_TYPER.find(x=>x.k===f);
        html+=`<button type="button" class="pl-cell${maj}${bort}" data-lane="fx" data-bi="${bi}" aria-label="Övergång takt ${bi+1}">${ft?`<div class="pl-fxclip ${ft.k}">${ft.sym}</div>`:''}</button>`;
      }else if(L.lp){
        const on=S.lsong[+L.id[1]][bi]==='x';
        const prevOn=bi>0&&S.lsong[+L.id[1]][bi-1]==='x';
        const nextOn=bi<31&&S.lsong[+L.id[1]][bi+1]==='x';
        html+=`<button type="button" class="pl-cell${maj}${bort}${on&&prevOn?' cl':''}${on&&nextOn?' cr':''}" data-lane="${L.id}" data-bi="${bi}" aria-label="${L.namn} takt ${bi+1}">${on?`<div class="pl-clip"><b>${!prevOn?L.namn:''}</b></div>`:''}</button>`;
      }else{
        const v=laneVal(S,L.id,bi);
        const on=v>=0;
        const prevSame=on&&bi>0&&laneVal(S,L.id,bi-1)===v;
        const nextSame=on&&bi<31&&laneVal(S,L.id,bi+1)===v;
        const lbl=L.bool?'♪':(MONAM[v]||'');
        const svg=on?miniSVG(S,L.id,v):'';
        html+=`<button type="button" class="pl-cell${maj}${bort}${prevSame?' cl':''}${nextSame?' cr':''}" data-lane="${L.id}" data-bi="${bi}" aria-label="${L.namn} takt ${bi+1}">${on?`<div class="pl-clip"><b>${!prevSame?lbl:''}</b>${svg}</div>`:''}</button>`;
      }
    }
    html+=`</div></div>`;
  }
  lanesEl.innerHTML=html;

  // Info & Slinga-knapp
  const info=el.querySelector('#latInfo');
  if(info)info.textContent=delLoop?`Loopar takt ${delLoop[0]+1}–${delLoop[1]}`:(len?len+' takter · '+Math.round(len*host.barDur())+' s':'Tom låt');
  const sl=el.querySelector('#bSlinga');
  if(sl){sl.setAttribute('aria-pressed',S.loop);sl.classList.toggle('on',S.loop);}
}

function mark(barIx,step){
  if(!el||el.hidden)return;
  const ph=el.querySelector('#plPh');
  el.querySelectorAll('.pl-rnum.nu').forEach(x=>x.classList.remove('nu'));
  if(barIx<0||barIx==null){if(ph)ph.style.display='none';return;}
  const rn=el.querySelector(`.pl-rnum[data-bi="${barIx}"]`);
  if(rn)rn.classList.add('nu');
  if(ph){
    const x=cachedLw+(barIx+(step||0)/16)*cachedCw;
    ph.style.display='block';
    ph.style.transform=`translateX(${x}px)`;
  }
}

window.PPLat={mount,render,mark,ensureArr,laneVal,FX_TYPER};
})();

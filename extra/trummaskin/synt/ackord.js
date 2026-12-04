/* Ackord-studio för Musiklabbet (dec 2026):
   - Fler genregångar (Pop, Lo-fi/Jazz, Neo-soul, Synthwave, Episk, Reggae, K-pop)
   - Röstföring (voice leading) & valbar rullning (strum)
   - Klickbara ackord-pads i tonarten + kryddknappar (Ren, 7, maj7, m7, sus4, add9)
   - Färgkodade ackordkort med romersk siffra och miniklaviatur
   - "🎹 Lägg i pianorulle" som skriver ackorden som riktiga noter på valt syntspår */
(()=>{'use strict';
const TONER=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
// Kvaliteter: 0 dur, 1 moll, 2 maj7, 3 m7, 4 dom7, 5 sus4, 6 add9
const ACKI=[[0,4,7],[0,3,7],[0,4,7,11],[0,3,7,10],[0,4,7,10],[0,5,7],[0,4,7,14]];
const ACKQN=['','m','maj7','m7','7','sus4','add9'];
const ACKQT=['dur','moll','maj7','moll 7','dominant 7','sus4','add9'];
const ACKROLL=[['R','3','5'],['R','3','5'],['R','3','5','7'],['R','3','5','7'],['R','3','5','7'],['R','4','5'],['R','3','5','9']];
const STRUM_NAMN=['TAJT','MJUK','STRUM'];
const STRUM_SEK=[0,0.016,0.036];

// 12 rika genregångar (de 7 första behåller exakt sina index för bakåtkompatibilitet!)
const ACKP=[
  ['Pop: I–V–vi–IV',[[0,0],[7,0],[9,1],[5,0]],0],
  ['Klassisk pop: vi–IV–I–V',[[9,1],[5,0],[0,0],[7,0]],0],
  ['50-tal: I–vi–IV–V',[[0,0],[9,1],[5,0],[7,0]],0],
  ['Hoppfull: I–IV–V–IV',[[0,0],[5,0],[7,0],[5,0]],0],
  ['Lugn: I–IV–vi–V',[[0,0],[5,0],[9,1],[7,0]],0],
  ['Sorgsen: i–VI–III–VII',[[0,1],[8,0],[3,0],[10,0]],1],
  ['Filmisk: i–VII–VI–VII',[[0,1],[10,0],[8,0],[10,0]],1],
  ['Lo-fi Jazz: ii7–V7–Imaj7–vi7',[[2,3],[7,4],[0,2],[9,3]],0],
  ['Neo-soul: IVmaj7–iii7–ii7–Imaj7',[[5,2],[4,3],[2,3],[0,2]],0],
  ['Synthwave: i–VI–VII–v',[[0,1],[8,2],[10,0],[7,1]],1],
  ['Episk: vi–IV–I–V (add9)',[[9,1],[5,2],[0,6],[7,5]],0],
  ['K-pop / Anime: IV–V–iii–vi',[[5,2],[7,0],[4,3],[9,1]],0]
];

// Tonartens 6 vanligaste diatoniska ackord för dur (scale 0) och moll (scale 1/2)
function diatoniska(scale){
  if(scale===1||scale===2){
    return [
      {semi:0,q:1,rom:'i'},{semi:3,q:0,rom:'III'},{semi:5,q:1,rom:'iv'},
      {semi:7,q:1,rom:'v'},{semi:8,q:0,rom:'VI'},{semi:10,q:0,rom:'VII'}
    ];
  }
  return [
    {semi:0,q:0,rom:'I'},{semi:2,q:1,rom:'ii'},{semi:4,q:1,rom:'iii'},
    {semi:5,q:0,rom:'IV'},{semi:7,q:0,rom:'V'},{semi:9,q:1,rom:'vi'}
  ];
}

function romAv(c,scale){
  const d=diatoniska(scale).find(x=>x.semi===c[0]);
  return d?d.rom:'';
}

/* Mjuk röstföring (voice leading): väljer omvändning nära center (midi ~60) så ackordbyten flyter mjukt */
function voiceChord(key,ch,center=60){
  const pc=(key+ch[0])%12,iv=ACKI[ch[1]]||ACKI[0];
  const notes=iv.map(x=>{
    let n=48+((pc+x)%12);
    while(n<center-6)n+=12;
    while(n>center+7)n-=12;
    return n;
  });
  return [...new Set(notes)].sort((a,b)=>a-b);
}

/* Miniklaviatur (1 oktav, C–B) som SVG där ackordets tonklasser lyser */
function miniPianoSVG(key,ch){
  const pc0=(key+ch[0])%12,iv=ACKI[ch[1]]||ACKI[0];
  const pcs=new Set(iv.map(x=>(pc0+x)%12));
  const whites=[0,2,4,5,7,9,11],blacks=[[1,0],[3,1],[6,3],[8,4],[10,5]];
  let h='';
  whites.forEach((p,i)=>{h+=`<rect class="w${pcs.has(p)?' on':''}" x="${i*14}" y="0" width="13.4" height="20" rx="1.5"/>`});
  blacks.forEach(([p,wi])=>{h+=`<rect class="b${pcs.has(p)?' on':''}" x="${wi*14+9.5}" y="0" width="8.5" height="12" rx="1.2"/>`});
  return `<svg class="ak-mini" viewBox="0 0 98 20" aria-hidden="true">${h}</svg>`;
}

/* Applicera krydda på ett diatoniskt ackord */
function kryddaQ(baseQ,spice){
  if(spice==='ren')return baseQ;
  if(spice==='7')return baseQ===1?3:4;
  if(spice==='maj7')return baseQ===1?3:2;
  if(spice==='sus4')return 5;
  if(spice==='add9')return 6;
  return baseQ;
}

let host=null,el=null,spice='ren',advOpen=false;

function mount(container,h){
  el=container;host=h;
  const ACKV=host.ACKV,ACKK=host.ACKK,BASSTIL=host.BASSTIL,ACKEG=ACKP.length;
  el.innerHTML=`
    <div class="ak-top">
      <b class="ak-title">🎼 ACKORD</b>
      <select class="sel" id="selAck" aria-label="Ackordgång">
        <option value="-1">Av</option>
        ${ACKP.map((q,i)=>`<option value="${i}">${q[0]}</option>`).join('')}
        <option value="${ACKEG}">✏️ Egna ackord</option>
      </select>
      <select class="sel" id="selAckK" aria-label="Komp">${ACKK.map((q,i)=>`<option value="${i}">${q[0]}</option>`).join('')}</select>
      <select class="sel" id="selAckV" aria-label="Klang">${ACKV.map((q,i)=>`<option value="${i}">${q[0]}</option>`).join('')}</select>
      <button type="button" class="lilla" id="bAckStrum" title="Rullning / anslag mellan ackordets toner">✨ MJUK</button>
      <button type="button" class="lilla ak-to-roll" id="bAckToRoll" title="Skriv in ackordföljden som riktiga noter i pianorullen på valt instrumentspår">🎹 LÄGG I PIANORULLE</button>
      <button type="button" class="lilla ak-mute" id="bAckM" title="Tysta ackorden" aria-label="Tysta ackorden">M</button>
      <button type="button" class="lilla ak-gear" id="bAckAdv" aria-expanded="false" title="Fler inställningar (bas, antal ackord, skriv text)">⚙</button>
    </div>
    <div class="ak-cards" id="ackrad"></div>
    <div class="ak-pads-wrap">
      <div class="ak-pads-head">
        <span id="akPadHint">ACKORD-PADS I TONARTEN · TRYCK FÖR ATT SPELA (ELLER VÄLJ EN TAKT OVAN FÖR ATT BYTA)</span>
        <div class="ak-spice" id="akSpice" role="group" aria-label="Ackordkrydda">
          <button type="button" data-sp="ren" class="on">Ren</button>
          <button type="button" data-sp="maj7">maj7</button>
          <button type="button" data-sp="7">7</button>
          <button type="button" data-sp="sus4">sus4</button>
          <button type="button" data-sp="add9">add9</button>
        </div>
      </div>
      <div class="ak-pads" id="akPads"></div>
    </div>
    <div class="ak-adv" id="akAdv" hidden>
      <div class="grupp"><div class="ackn"><button type="button" id="bAckMin" aria-label="Ett ackord färre">−</button><b id="ackN">4</b><button type="button" id="bAckPlus" aria-label="Ett ackord till">＋</button></div><span class="l">Antal ackord</span></div>
      <div class="grupp"><div class="kit" id="kitAckH" role="group" aria-label="Ackord per takt"><button type="button" data-h="1">1</button><button type="button" data-h="2">2</button></div><span class="l">Ackord / takt</span></div>
      <div class="grupp"><div class="kit"><button type="button" id="bAckB">BAS</button></div><span class="l">Inbyggd bas</span></div>
      <div class="grupp"><div class="kit" id="kitBm" role="group" aria-label="Basstil">${BASSTIL.map((n,i)=>`<button type="button" data-bm="${i}">${n}</button>`).join('')}</div><span class="l">Basstil</span></div>
      <div class="grupp"><div class="acktxt"><input id="ackTxt" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="C G Am F" aria-label="Skriv ackord"><button type="button" class="lilla" id="bAckTxt">LÄGG IN</button></div><span class="l">Skriv ackord</span></div>
      <div class="grupp"><div style="display:flex;align-items:center;gap:8px"><div class="knob liten" id="kAck" role="slider" tabindex="0" aria-label="Volym ackord"><div class="kap"></div></div></div><span class="l">Volym</span></div>
    </div>
  `;

  el.querySelector('#bAckAdv').onclick=()=>{
    advOpen=!advOpen;
    el.querySelector('#akAdv').hidden=!advOpen;
    el.querySelector('#bAckAdv').classList.toggle('on',advOpen);
    el.querySelector('#bAckAdv').setAttribute('aria-expanded',advOpen);
  };
  el.querySelector('#bAckStrum').onclick=()=>{
    const a=host.state().ack;
    a.st=((a.st??1)+1)%3;
    host.changed();host.ackPrev();
  };
  el.querySelector('#bAckToRoll').onclick=()=>skickaTillPianorulle();
  el.querySelector('#akSpice').onclick=e=>{
    const b=e.target.closest('[data-sp]');if(!b)return;
    spice=b.dataset.sp;
    el.querySelectorAll('#akSpice button').forEach(x=>x.classList.toggle('on',x.dataset.sp===spice));
    render();
  };
  el.querySelector('#akPads').addEventListener('click',e=>{
    const p=e.target.closest('.ak-pad');if(!p)return;
    const semi=+p.dataset.semi,q=+p.dataset.q;
    p.classList.add('hit');setTimeout(()=>p.classList.remove('hit'),150);
    const sel=host.ackSel();
    if(sel>=0){
      host.setChordAt(sel,[semi,q]);
    }else{
      host.playPreviewChord([semi,q]);
    }
  });
}

function skickaTillPianorulle(){
  const S=host.state(),a=S.ack;
  const pr=a.p>=0?host.ackPr(a):ACKP[0];
  const chords=pr[1],hh=host.ackH(a);
  const trIdx=window.PPSynt?PPSynt.selectedTrack():1;
  const t=S.synth?.tracks?.[trIdx];
  if(!t||trIdx>=PPSynt.PADSTART){host.toast('Välj ett instrumentspår (t.ex. LEAD eller SPÅR 3) först');return;}
  const bars=Math.min(4,Math.max(1,Math.ceil(chords.length/hh)));
  const nyLen=bars<=1?1:(bars<=2?2:4);
  const kk=host.ACKK[a.k%host.ACKK.length];
  const notes=[];
  for(let b=0;b<nyLen;b++){
    for(let h=0;h<hh;h++){
      const cIdx=(b*hh+h)%chords.length,ch=chords[cIdx];
      const vo=voiceChord(S.key,ch,60-(t.oct||0)*12);
      const startBase=b*16+(h===1?8:0);
      const span=hh===2?8:16;
      const hits=kk[1].filter(k=>k<span);
      const useHits=hits.length?hits:[0];
      useHits.forEach((hk,hi)=>{
        const nextK=hi+1<useHits.length?useHits[hi+1]:span;
        const dur=Math.max(1,Math.min(span-hk,Math.min(Math.round(kk[2]),nextK-hk)));
        vo.forEach(n=>{
          let nn=n;while(nn<36)nn+=12;while(nn>84)nn-=12;
          notes.push([startBase+hk,dur,nn,1,0.78]);
        });
      });
    }
  }
  t.len=nyLen;
  t.notes[S.cur]=window.PPRulle.rensaNoter(notes,nyLen,36,84);
  if(a.p>=0)a.mute=true; // Tysta separata ackord-kompet så det inte dubblas
  host.changed();
  host.toast('Ackorden ligger nu i pianorullen på '+(['BAS','LEAD','SPÅR 3','SPÅR 4'][trIdx]||'spåret')+'! (↶ ångrar)');
}

function render(){
  if(!el||!host)return;
  const S=host.state(),a=S.ack,sel=host.ackSel();
  const pr=a.p>=0?host.ackPr(a):null,hh=host.ackH(a);
  const selEl=el.querySelector('#selAck');if(selEl)selEl.value=a.p;
  const kEl=el.querySelector('#selAckK');if(kEl)kEl.value=a.k;
  const vEl=el.querySelector('#selAckV');if(vEl)vEl.value=a.v;
  const mEl=el.querySelector('#bAckM');if(mEl)mEl.classList.toggle('on',!!a.mute);
  const bEl=el.querySelector('#bAckB');if(bEl)bEl.classList.toggle('on',!!a.b);
  const stEl=el.querySelector('#bAckStrum');
  if(stEl)stEl.textContent='✨ '+STRUM_NAMN[(a.st??1)%3];

  const r=el.querySelector('#ackrad');
  if(r){
    const list=pr?pr[1]:[[0,0],[7,0],[9,1],[5,0]];
    r.innerHTML=list.map((c,i)=>{
      const nm=pr?host.ackNm(c):'–';
      const rom=pr?romAv(c,S.scale):'';
      const svg=pr?miniPianoSVG(S.key,c):'';
      return `<button type="button" class="ak-card${i===sel?' val':''}${!pr?' tom':''}" data-i="${i}" title="Tryck för att markera och byta med ackord-padsen nedan">
        <div class="ak-headrow"><span class="ak-sub">${host.ackLab(i,hh)}</span><span class="ak-rom">${rom}</span></div>
        <div class="ak-nm">${nm}</div>
        ${svg}
      </button>`;
    }).join('');
  }

  // Ackord-pads i tonarten
  const padsEl=el.querySelector('#akPads');
  if(padsEl){
    const dias=diatoniska(S.scale);
    padsEl.innerHTML=dias.map(d=>{
      const q=kryddaQ(d.q,spice);
      const nm=TONER[(S.key+d.semi)%12]+ACKQN[q];
      return `<button type="button" class="ak-pad" data-semi="${d.semi}" data-q="${q}"><b>${nm}</b><small>${d.rom}</small></button>`;
    }).join('');
  }
  const hint=el.querySelector('#akPadHint');
  if(hint){
    hint.textContent=sel>=0
      ? `VALD: TAKT ${sel+1} · TRYCK PÅ EN ACKORD-PAD NEDAN FÖR ATT BYTA`
      : 'ACKORD-PADS I TONARTEN · TRYCK FÖR ATT PROVSPELA (ELLER VÄLJ EN TAKT OVAN FÖR ATT BYTA)';
  }

  const nEl=el.querySelector('#ackN');if(nEl)nEl.textContent=pr?pr[1].length:'–';
  el.querySelectorAll('#kitAckH button').forEach(b=>b.classList.toggle('on',+b.dataset.h===hh));
  el.querySelectorAll('#kitBm button').forEach(b=>b.classList.toggle('on',+b.dataset.bm===(a.bm|0)));
  const ti=el.querySelector('#ackTxt');if(ti&&document.activeElement!==ti)ti.value=pr?pr[1].map(host.ackNm).join(' '):'';
}

window.PPAckord={mount,render,ACKP,ACKI,ACKQN,ACKQT,ACKROLL,STRUM_SEK,diatoniska,voiceChord,kryddaQ};
})();

/* Gemensamt för Sverigekartan, Europakartan och Världskartan (stilen står i kartor.css).
   <div data-kartor="sverige|europa|varlden"></div>  raden där man byter karta
   <div data-hem></div>  startsidans skal (data-hem="bred" när kartan är bredare än hög). MPKartor.hem() fyller i det. */
(function(){
  const $=id=>document.getElementById(id);
  const K=[['sverige','sverigekartan','Sverige','Sverigekartan'],['europa','europa','Europa','Europakartan'],['varlden','varlden','Världen','Världskartan']];
  document.querySelectorAll('[data-kartor]').forEach(d=>{const nu=d.dataset.kartor;
    d.innerHTML='<nav class="kval" aria-label="Byt karta">'+K.map(k=>k[0]===nu?`<h1 aria-label="${k[3]}">${k[2]}</h1>`:`<a href="../${k[1]}/">${k[2]}</a>`).join('')+'</nav>';});
  document.querySelectorAll('[data-hem]').forEach(d=>{d.innerHTML=`<div class="topic" id="topic"></div>
    <div class="hem ${d.dataset.hem}"><svg class="map" id="homeMap" aria-hidden="true"></svg><div class="parts" id="parts"></div>
    <div class="gor"><button class="ova" id="ovaKn"><svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" fill="currentColor"/></svg><span><b id="ovaB"></b><small id="ovaS"></small></span></button>
    <div class="tva" id="tva"></div><h2 class="fler" id="flerH">Fler sätt att öva</h2><div class="modes" id="modes"></div>
    <p class="note"><span id="homeNote"></span> <button class="linkbtn" id="srcBtn">Bilder och källor</button></p></div></div>`;});
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const RUNDA=10,NYA=4;
  window.MPKartor={
    /* o: amnen [[id,namn]], amne, delar [[id,namn,kan,antal]] eller fri (html) + friKlass, del, vad, ova [rubrik,text], tva [[läge,ikon,namn]], fler [[läge,ikon,namn,text]], har(läge) = stjärna (null = har ingen), note */
    hem(o){
      const stj=m=>{const h=o.har(m);return h===null||h===undefined?'':`<span class="st${h?' har':''}" role="img" aria-label="${h?'Stjärna':'Ingen stjärna än'}">★</span>`;},bred=!!document.querySelector('.hem.bred');
      $('topic').innerHTML=o.amnen.map(([k,n])=>`<button data-t="${k}" aria-pressed="${k===o.amne}">${n}</button>`).join('');
      $('parts').className='parts'+(o.delar?'':' '+o.friKlass);
      $('parts').innerHTML=o.delar?o.delar.map(([k,n,x,y])=>{const p=`<i style="--p:${x/y*100}%"></i>`;return`<button class="part" data-p="${k}" aria-pressed="${k===o.del}">`+(bred?`<span>${n}<small>${x}/${y}</small></span>${p}`:`<span>${n}</span>${p}<small>${x===y?'Alla '+y+' sitter':x+' av '+y+' '+o.vad}</small>`)+'</button>';}).join(''):o.fri;
      $('ovaB').textContent=o.ova[0];$('ovaS').textContent=o.ova[1];
      $('tva').innerHTML=o.tva.map(([m,ic,n])=>`<button data-m="${m}"><span aria-hidden="true">${ic}</span>${n}${stj(m)}</button>`).join('');
      $('modes').innerHTML=o.fler.map(([m,ic,n,t])=>`<button class="mode" data-m="${m}"><span class="ic" aria-hidden="true">${ic}</span><span><b>${n}</b><small>${t}</small></span>${stj(m)}</button>`).join('');
      $('flerH').hidden=$('modes').hidden=!o.fler.length;$('homeNote').textContent=o.note;},
    ovaText:(namn,x,y,vad,start)=>[(x===y?'Repetera ':x?'Fortsätt: ':'Öva ')+namn,x===y?`Du kan alla ${y}`:x?`Du kan ${x} av ${y} ${vad}`:start||'Några i taget, tills alla sitter'],
    /* Öva-motorn. Fyra nya i taget, en ny fylls på när en sitter (två rätt i rad), var fjärde fråga är repetition.
       Missade kommer tillbaka efter ett par frågor. Rundan är tio rätta svar och slutar aldrig med en miss som inte har kommit tillbaka.
       pool, varde(o) = rätt i rad, lage(värde) = frågans läge. Sidan räknar upp i vid rätt och anropar missa() vid fel. */
    ova({pool,varde,lage}){const sitter=o=>varde(o)>=2;
      return{pool,sitter,fore:pool.filter(sitter),miss:0,i:0,n:RUNDA,first:true,busy:false,queue:[],igen:[],tur:0,senast:[],antal:new Map(),missed:[],
        nasta(){if(this.i>=RUNDA&&!this.igen.length)return null;this.tur++;this.n=Math.max(RUNDA,this.i+this.igen.length);
          const j=this.i+this.igen.length>=RUNDA?0:this.igen.findIndex(x=>x.vid<=this.tur);let o,mode,again=false;
          if(j>=0&&this.igen[j]){const x=this.igen.splice(j,1)[0];o=x.o;mode=x.mode;again=true;}
          else{const fri=a=>a.filter(o=>!this.senast.includes(o)&&!this.igen.some(x=>x.o===o)),g=o=>this.antal.get(o)||0,minst=a=>shuffle(a.slice()).sort((a,b)=>g(a)-g(b))[0];
            const nya=fri(pool.filter(o=>!sitter(o)).slice(0,NYA)),gamla=fri(pool.filter(sitter));
            o=(gamla.length&&(!nya.length||this.tur%4===0)?minst(gamla):minst(nya))||minst(fri(pool))||minst(pool.filter(o=>o!==this.senast[0]));mode=lage(varde(o));}
          this.antal.set(o,(this.antal.get(o)||0)+1);this.senast=[o,...this.senast].slice(0,2);this.mode=mode;return{o,again,mode};},
        missa(mode){const n=this.t.N||this.t.n;if(!this.missed.includes(n))this.missed.push(n);this.igen.push({o:this.t,mode:mode||this.mode,vid:this.tur+3});}};},
    /* resultatet efter Öva. o: namn (delen, kan vara tom), x, y, vad, klar (rubrik när allt sitter), stj (nya stjärnor), vidare (nästa del) */
    resultat(g,o){const allt=o.x===o.y,nya=g.pool.filter(p=>g.sitter(p)&&!g.fore.includes(p)).map(p=>p.N||p.n);
      $('rTitle').textContent=allt?o.klar:nya.length?'Bra jobbat!':'Bra, fortsätt så!';$('rBig').textContent=`${o.x} av ${o.y}`;
      $('rSub').textContent=(nya.length?`Nya som sitter: ${nya.join(', ')}. `:`Så många ${o.vad} kan du${o.namn?' i '+o.namn:''}. `)+(o.stj?`Du fick ${o.stj===1?'en stjärna':'två stjärnor'}! `:'')+(!allt&&g.missed.length?`Öva mer på: ${g.missed.join(', ')}.`:'');
      $('rAgain').textContent=!allt?'Fortsätt öva':o.vidare?'Vidare: '+o.vidare:'Repetera igen';$('rAgain').classList.add('fram');$('rMap').toggleAttribute('hidden',false);},
    /* resultatet efter de andra spelen ser ut som förut */
    vanligt(){$('rAgain').textContent='Spela igen';$('rAgain').classList.remove('fram');$('rMap').toggleAttribute('hidden',true);},
    /* mobil: gör spelkartan så hög att alla svarsknappar ryms på skärmen. rita(svg) räknar om kartans utsnitt */
    passa(svg,rita){const o=$('opts');svg.style.height=svg.style.minHeight='';if(innerWidth<820&&o.children.length){const t=svg.getBoundingClientRect().top+scrollY;svg.style.minHeight=0;svg.style.height=Math.max(190,innerHeight-t-o.offsetHeight-22)+'px';}if(rita)rita(svg);}
  };
})();

/* Ämnessidor och menyer (stilen i amne.css). Sidor utan områden (Verktygslådan, Spelhörnan) får bara stjärnor och Fortsätt. <a class="fk" data-o="brak"> öppnar <section class="omr" data-o="brak">.
   Området står i adressen (matte/#brak), så att ← från en övning kommer tillbaka till rätt område och lärare kan länka dit. */
(function(){
  const am=document.querySelector('.am'),bas=location.pathname,omr=k=>[...am.querySelectorAll('.omr')].find(s=>s.dataset.o===k),falt=k=>[...am.querySelectorAll('.fk')].find(s=>s.dataset.o===k);
  const lugn=matchMedia('(prefers-reduced-motion: reduce)');let nu='',hemY=0;
  const iAdressen=()=>{const k=decodeURIComponent(location.hash.slice(1));return omr(k)?k:'';};
  function visa(k){if(!nu&&k)hemY=scrollY;nu=k;am.querySelectorAll('.omr').forEach(s=>s.classList.toggle('nu',s.dataset.o===k));
    document.body.classList.toggle('oppen',!!k);window.scrollTo(0,k?0:hemY);}
  function byt(k){if(k===nu)return;const f=!nu?falt(k):!k?falt(nu):null;
    if(!document.startViewTransition||lugn.matches||!f)return visa(k);
    const s=omr(k||nu).querySelector('.omrb'),g=f.querySelector('svg'),fore=nu?s:g,efter=nu?g:s;fore.style.viewTransitionName='falt';
    const t=document.startViewTransition(()=>{fore.style.viewTransitionName='';visa(k);efter.style.viewTransitionName='falt';});
    t.finished.finally(()=>{efter.style.viewTransitionName='';});}
  const fokus=()=>{const h=nu?omr(nu).querySelector('h2'):null;if(h){h.tabIndex=-1;h.style.outline='none';h.focus({preventScroll:true});}};
  function oppna(k){if(nu)history.replaceState(history.state,'',bas+'#'+k);else history.pushState({falt:1},'',bas+'#'+k);byt(k);setTimeout(fokus,60);if(window.Ljud&&Ljud.pop)Ljud.pop(3);}
  function stang(){const f=falt(nu);if(history.state&&history.state.falt)history.back();else{history.replaceState(null,'',bas);byt('');}setTimeout(()=>f.focus({preventScroll:true}),80);}
  addEventListener('popstate',()=>byt(iAdressen()));
  // byt område: länkar till de andra fälten längst ner
  am.querySelectorAll('.omr').forEach(s=>{const n=document.createElement('nav');n.className='byt';n.setAttribute('aria-label','Byt område');n.innerHTML='<b>Byt område</b>'+[...am.querySelectorAll('.fk')].filter(a=>a.dataset.o!==s.dataset.o).map(a=>`<a href="${a.getAttribute('href')}" data-o="${a.dataset.o}">${a.querySelector('b').textContent}</a>`).join('');s.append(n);
    const b=falt(s.dataset.o).querySelector('svg').cloneNode(true);b.classList.add('omrb');s.querySelector('.omr-h').append(b);});
  document.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;const t=e.target.closest&&e.target;
    const a=t.closest('.fk,.byt a');if(a){e.preventDefault();return oppna(a.dataset.o);}
    // sidhuvudets ← går först tillbaka till fälten
    if(t.closest('.omr .up')||(nu&&t.closest('.mph-bk'))){e.preventDefault();e.stopPropagation();return stang();}
    const v=t.closest('.am .visa');if(v){const p=am.classList.toggle('alla');v.setAttribute('aria-expanded',p);v.textContent=p?'Dölj listan':v.dataset.t;}},true);
  // stjärnor (bara när det finns några) och Fortsätt med den senaste övningen i ämnet
  function framsteg(){const S=window.MPStjarnorFor,nyckel=a=>{if(a.dataset.s)return a.dataset.s;const p=a.getAttribute('href').replace(/\/$/,'').split('/').pop();return p==='spel'?'spelhornan':p;},sum={};
    const lapp=(e,n)=>{let s=e.querySelector('.stj');if(!n){if(s)s.remove();return;}if(!s){s=document.createElement('span');s.className='stj';e.append(s);}s.textContent='⭐ '+n;s.setAttribute('aria-label',n+(n===1?' stjärna':' stjärnor'));};
    if(S)am.querySelectorAll('.ov').forEach(a=>{const n=S(nyckel(a))||0,o=a.closest('.omr');lapp(a,n);if(o)sum[o.dataset.o]=(sum[o.dataset.o]||0)+n;});
    am.querySelectorAll('.fk').forEach(f=>lapp(f,sum[f.dataset.o]));
    let sen=[];try{sen=JSON.parse(localStorage.getItem('mp-senast')||'[]');}catch(e){}
    const x=sen.map(s=>s&&s.u&&[...am.querySelectorAll('.ov')].find(a=>a.getAttribute('href')===s.u)).find(Boolean),k=am.querySelector('.forts');
    if(k)k.hidden=!x;if(k&&x){k.href=x.getAttribute('href');k.querySelector('b').textContent=x.querySelector('b').textContent;}}
  addEventListener('pageshow',framsteg);framsteg();
  if(am.querySelector('.omr'))visa(iAdressen());
})();

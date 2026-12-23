/* Listad ämnessida (lista.css): "⭐ 5" på de rader där eleven har stjärnor, inget på de andra. Laddas efter huvud.js. */
(function(){
  function stj(){document.querySelectorAll('.lista a.card').forEach(a=>{
    const k=a.getAttribute('href').split('/').filter(Boolean).pop(),n=window.MPStjarnorFor?MPStjarnorFor(k==='spel'?'spelhornan':k):0;
    let e=a.querySelector('.stj');if(!n){e&&e.remove();return;}
    if(!e){e=document.createElement('span');e.className='stj';a.querySelector('.txt').after(e);}
    e.textContent='⭐ '+n;e.setAttribute('aria-label',n+(n===1?' stjärna':' stjärnor'));});}
  stj();addEventListener('pageshow',e=>{if(e.persisted)stj();});
})();

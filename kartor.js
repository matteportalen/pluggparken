/* Byt karta: Sverige, Europa och Världen överst på de tre kartsidorna. Sidan har <div data-kartor="sverige|europa|varlden"></div> där raden ska stå. */
(function(){
  var K=[['sverige','sverigekartan','Sverige','Sverigekartan'],['europa','europa','Europa','Europakartan'],['varlden','varlden','Världen','Världskartan']];
  var st=document.createElement('style');
  st.textContent='.kval{display:flex;gap:clamp(14px,5vw,30px);align-items:baseline;margin:2px 0 8px}.kval h1,.kval a{margin:0;font-weight:800;line-height:1.1;min-height:48px;display:flex;align-items:center;text-decoration:none}.kval h1{font-size:clamp(1.9rem,8.4vw,2.7rem);color:var(--ink)}.kval a{font-size:clamp(1.15rem,5vw,1.5rem);color:var(--muted)}.kval a:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:8px}@media(hover:hover){.kval a:hover{color:var(--ink)}}';
  document.head.appendChild(st);
  document.querySelectorAll('[data-kartor]').forEach(function(d){var nu=d.getAttribute('data-kartor');
    d.innerHTML='<nav class="kval" aria-label="Byt karta">'+K.map(function(k){return k[0]===nu?'<h1 aria-label="'+k[3]+'">'+k[2]+'</h1>':'<a href="../'+k[1]+'/">'+k[2]+'</a>';}).join('')+'</nav>';});
})();

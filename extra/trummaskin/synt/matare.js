/* Nivåmätare (VU) i Mixern + live aktivitetsprickar på flikarna.
   Kopplas bara till live AudioContext (aldrig OfflineAudioContext). */
(function(){
  const STYLE = `
    .styr .kit.vy button{position:relative}
    .tab-dot{position:absolute;top:5px;right:6px;width:7px;height:7px;border-radius:50%;background:#39e58c;box-shadow:0 0 8px rgba(57,229,140,.85);opacity:0;transform:scale(.6);transition:opacity .12s,transform .12s;pointer-events:none}
    .tab-dot.on{opacity:1;transform:scale(1)}
    .vu-wrap{display:flex;align-items:center;gap:6px;margin-top:4px;width:100%}
    .vu-bar{flex:1;height:8px;min-width:52px;border-radius:999px;background:#161a24;border:1px solid rgba(255,255,255,.16);overflow:hidden;position:relative}
    .mixrad .vu-bar{flex:none;width:58px;min-width:58px;height:7px;margin-top:4px}
    .vu-bar.stor{height:12px;min-width:120px}
    .vu-fill{height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#2fd67c 0%,#ffd24d 72%,#ff595e 94%);transition:width 55ms linear}
    .vu-peak{position:absolute;top:0;bottom:0;width:3px;background:#fff;opacity:.85;left:0%;transition:left 90ms linear}
  `;
  let injected = false;
  let boundCtx = null;
  let analysers = null;
  let buf = null;
  let raf = 0;
  let hostFn = null;
  const ui = { dots: {}, bars: {} };
  const peaks = {};

  function addStyle(){
    if (injected) return;
    injected = true;
    const s = document.createElement('style');
    s.textContent = STYLE;
    document.head.appendChild(s);
  }

  function makeBar(stor){
    const b = document.createElement('div');
    b.className = 'vu-bar' + (stor ? ' stor' : '');
    b.setAttribute('aria-hidden', 'true');
    const f = document.createElement('div'); f.className = 'vu-fill';
    const p = document.createElement('div'); p.className = 'vu-peak';
    b.append(f, p);
    return { el: b, fill: f, peak: p };
  }

  function mountUI(){
    addStyle();
    // Aktivitetsprickar på flikarna
    const tabMap = { dr: 'vyT', sy: 'vyS', pd: 'vyP', lo: 'vyLoop' };
    for (const [k, id] of Object.entries(tabMap)) {
      const btn = document.getElementById(id);
      if (btn && !btn.querySelector('.tab-dot')) {
        const d = document.createElement('i');
        d.className = 'tab-dot';
        d.setAttribute('aria-hidden', 'true');
        btn.appendChild(d);
        ui.dots[k] = d;
      }
    }
    // Lodräta VU-mätare i nya fader-mixern (.mx-vu[data-vu])
    document.querySelectorAll('.mx-vu[data-vu]').forEach(el => {
      const k = el.dataset.vu;
      if (!ui.bars[k]) ui.bars[k] = [];
      if (Array.isArray(ui.bars[k]) && !ui.bars[k].some(x => x.el === el)) {
        ui.bars[k].push({ el, fill: el.querySelector('.mx-vufill'), peak: el.querySelector('.mx-vupeak'), vert: true });
      }
    });
  }

  function ensureAnalysers(){
    const info = hostFn && hostFn();
    if (!info || !info.ctx || !info.master) return false;
    if (typeof OfflineAudioContext !== 'undefined' && info.ctx instanceof OfflineAudioContext) return false;
    if (boundCtx === info.ctx && analysers) return true;
    boundCtx = info.ctx;
    analysers = {};
    buf = new Uint8Array(256);
    const makeA = node => {
      if (!node) return null;
      const a = boundCtx.createAnalyser();
      a.fftSize = 256;
      a.smoothingTimeConstant = 0.65;
      try { node.connect(a); } catch (e) { return null; }
      return a;
    };
    analysers.ma = makeA(info.comp || info.master);
    analysers.dr = makeA(info.drumBus);
    analysers.me = makeA(info.melBus);
    analysers.lo = makeA(info.loopBus);
    analysers.pd = makeA(info.pdBus);
    analysers.sy = makeA(info.synBus);
    return true;
  }

  function levelOf(a){
    if (!a || !buf) return 0;
    a.getByteTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) {
      const v = (buf[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / buf.length);
    return Math.min(1, rms * 2.8);
  }

  function tick(){
    raf = requestAnimationFrame(tick);
    const info = hostFn && hostFn();
    const mixOpen = !document.getElementById('mixpan')?.hidden;
    if (!info || !info.ctx || info.ctx.state !== 'running') {
      // Nollställ mjukt om pausat
      for (const d of Object.values(ui.dots)) d.classList.remove('on');
      if (mixOpen) {
        for (const list of Object.values(ui.bars)) {
          (Array.isArray(list) ? list : [list]).forEach(b => {
            if (b.vert) { b.fill.style.height = '0%'; b.peak.style.bottom = '0%'; }
            else { b.fill.style.width = '0%'; b.peak.style.left = '0%'; }
          });
        }
      }
      return;
    }
    if (!ensureAnalysers()) return;

    // Kontrollera flik-aktivitet även när mixern är stängd
    const lv = {};
    for (const k of ['ma', 'dr', 'me', 'lo', 'pd', 'sy']) {
      lv[k] = levelOf(analysers[k]);
      peaks[k] = Math.max(lv[k], (peaks[k] || 0) * 0.94);
    }
    // INSTRUMENT-fliken lyser om antingen synten eller ackorden låter
    const instLv = Math.max(lv.sy, lv.me);
    if (ui.dots.dr) ui.dots.dr.classList.toggle('on', lv.dr > 0.035);
    if (ui.dots.sy) ui.dots.sy.classList.toggle('on', instLv > 0.035);
    if (ui.dots.pd) ui.dots.pd.classList.toggle('on', lv.pd > 0.035);
    if (ui.dots.lo) ui.dots.lo.classList.toggle('on', lv.lo > 0.035);

    if (mixOpen) {
      for (const k of ['ma', 'dr', 'me', 'lo', 'pd', 'sy']) {
        const list = ui.bars[k];
        if (!list) continue;
        const pct = Math.round(lv[k] * 100);
        const pk = Math.min(97, Math.round((peaks[k] || 0) * 100));
        (Array.isArray(list) ? list : [list]).forEach(b => {
          if (b.vert) { b.fill.style.height = pct + '%'; b.peak.style.bottom = pk + '%'; }
          else { b.fill.style.width = pct + '%'; b.peak.style.left = pk + '%'; }
        });
      }
    }
  }

  window.PPMetrar = {
    mount(getInfo){
      hostFn = getInfo;
      mountUI();
      if (!raf) raf = requestAnimationFrame(tick);
    },
    refreshUI: mountUI
  };
})();

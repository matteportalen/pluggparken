// Smedjan: här blir gnistorna till kraftrunor och bättre svärd. Man smider själv genom att slå på städet.
import { ritaSvard, effekt, ritaFx, ritaPose, bakgrund } from './varld.js?v=3';
import { READY } from '../../../lib/pixelfx/core/index.js';
import * as slag from '../../../lib/pixelfx/fx/impacts/hit-spark.js';
import * as samla from '../../../lib/pixelfx/fx/pickups/collect-burst.js';
export const VAROR = [
  { id: 'd', pris: 6, namn: 'Dubbelt', ikon: '5<i>dubbelt</i>', text: 'Gör en runa dubbelt så stor. 5 blir 10.' },
  { id: 's2', pris: 12, namn: 'Glödsvärdet', svard: 2, text: 'Rätt på första försöket ger 1 extra gnista.' },
  { id: 'h', pris: 15, namn: 'Hälften', ikon: '8<i>hälften</i>', text: 'Gör en jämn runa hälften så stor. 8 blir 4.' },
  { id: 's3', pris: 18, namn: 'Stjärnsvärdet', svard: 3, kraver: 's2', text: 'Rätt på första försöket ger 2 extra gnistor.' },
  { id: 'e', pris: 20, namn: 'En till', ikon: '6<i>en till</i>', text: 'Gör en runa ett steg större. 6 blir 7.' }
];
export const svardniva = har => har.includes('s3') ? 3 : har.includes('s2') ? 2 : 1;
export function smedja({ host, bild, har, gnistor, kop, stang, ljud, las, stilla }) {
  const oppnad = performance.now(); let vald = null, slagna = 0, t = 0, sist = 0, slar = 9, raf = 0, fx = [], bg = null, S = 3, VW = 200, VH = 90, dpr = 1; const tangent = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); klart(); stang(); } }, klart = () => { removeEventListener('keydown', tangent, true); cancelAnimationFrame(raf); ro.disconnect(); };
  host.innerHTML = `<div class="rad"><button class="rund" id="smUt" aria-label="Lämna smedjan">✕</button><div class="mal"><i aria-hidden="true">⚒️</i><div id="smT">Smedjan</div></div><b class="kassa" id="smK"></b></div><div class="smscen"><canvas id="smC" role="img" aria-label="Smeden vid städet"></canvas></div><div class="smlista" id="smL"></div>`;
  const $ = s => host.querySelector(s), cv = $('#smC'), ctx = cv.getContext('2d'), lag = document.createElement('canvas'), L = lag.getContext('2d');
  function matt() { const r = cv.parentNode.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return; dpr = Math.min(3, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr; S = Math.max(1, Math.round(Math.min(cv.height / 88, Math.max(cv.height / 130, cv.width / 330)))); VW = lag.width = Math.ceil(cv.width / S); VH = lag.height = Math.ceil(cv.height / S); bg = bakgrund(bild, Math.max(150, Math.ceil(VW / 2))); }
  function lista(fokus) {
    $('#smK').textContent = `🔥 ${gnistor()}`; $('#smK').setAttribute('aria-label', `${gnistor()} gnistor`);
    if (vald) { $('#smT').textContent = vald.namn; $('#smL').innerHTML = slagna < 3 ? `<div class="smid"><p>Slå på städet!</p><div class="steg">${[0, 1, 2].map(i => `<s class="${i < slagna ? 'k' : ''}"></s>`).join('')}</div><button class="kn" id="smS">🔨 Slå!</button></div>` : `<div class="smid"><p><b>${vald.namn} är klar!</b><br>${vald.text}</p><button class="kn" id="smO">Fortsätt</button></div>`; const s = $('#smS'), o = $('#smO'); if (s) { s.onclick = sla; s.focus({ preventScroll: true }); } if (o) { const nar = performance.now(); o.onclick = () => { if (performance.now() - nar < 500) return; vald = null; lista('.vara button'); }; o.focus({ preventScroll: true }); } return; }
    $('#smT').textContent = 'Smedjan';
    $('#smL').innerHTML = '<p class="smtips">Gnistor hittar du på banorna. Rätt på första försöket med en kraftruna ger en till.</p>' + VAROR.map(v => { const mitt = har().includes(v.id), last = v.kraver && !har().includes(v.kraver), fattas = v.pris - gnistor(); return `<article class="vara ${mitt ? 'min' : ''}"><div class="vik ${v.svard ? 'sv' : ''}">${v.ikon || `<canvas width="17" height="38" data-sv="${v.svard}" aria-hidden="true"></canvas>`}</div><div class="vt"><b>${v.namn}</b><p>${v.text}</p></div><button class="rund liten" data-las="${v.id}" aria-label="Läs upp ${v.namn}">🔊</button>${mitt ? '<span class="pris klar">✓ Din</span>' : last ? '<span class="pris">Glödsvärdet först</span>' : `<button class="kn pris" data-kop="${v.id}" ${fattas > 0 ? 'disabled' : ''} aria-label="Smid ${v.namn} för ${v.pris} gnistor">🔥 ${v.pris}</button>`}</article>`; }).join('');
    host.querySelectorAll('[data-las]').forEach(b => b.onclick = () => { const v = VAROR.find(x => x.id === b.dataset.las); las(`${v.namn}. ${v.text}`); });
    host.querySelectorAll('[data-kop]').forEach(b => b.onclick = () => { const v = VAROR.find(x => x.id === b.dataset.kop); if (performance.now() - oppnad < 500 || !kop(v)) return; vald = v; slagna = 0; ljud('relic'); $('#smL').scrollTop = 0; lista(); });
    host.querySelectorAll('[data-sv]').forEach(c => { const g = c.getContext('2d'); ritaSvard(g, +c.dataset.sv); });
    if (fokus) (host.querySelector(fokus + ':not(:disabled)') || $('#smUt')).focus({ preventScroll: true });
  }
  const X = () => Math.round(VW * .5), G = () => VH - 16;
  function sla() { if (!vald || slagna > 2 || slar < .3) return; slar = 0; setTimeout(() => { if (!host.isConnected || host.hidden || !vald) return; slagna++; ljud(slagna < 3 ? 'hit' : 'bell'); fx.push({ f: effekt(slagna < 3 ? slag : samla), x: X() + 2, y: G() - 20, t: 0 }); lista(); }, stilla ? 0 : 190); }
  cv.onpointerdown = sla;
  function rita(n) {
    raf = requestAnimationFrame(rita); const d = sist ? Math.min(.05, (n - sist) / 1000) : 0; sist = n; t += d; slar += d; if (!bg) return; const g = G(), x = X(), P = (a, b, w, h, c) => { L.fillStyle = c; L.fillRect(Math.round(a), Math.round(b), w, h); };
    L.fillStyle = '#14101f'; L.fillRect(0, 0, VW, VH); const b0 = Math.round(g - bg.height * .755); L.drawImage(bg, Math.round((VW - bg.width) * .62), b0); P(0, g, VW, VH - g, '#241b2b'); P(0, g, VW, 1, '#6b5a52'); for (let i = 0; i < VW; i += 19) P(i + (i % 2) * 6, g + 6, 11, 1, '#3a2c3a');
    L.globalCompositeOperation = 'lighter'; const gl = L.createRadialGradient(x, g - 18, 2, x, g - 18, 60); gl.addColorStop(0, '#ff9a3d'); gl.addColorStop(1, 'transparent'); L.globalAlpha = vald ? .55 : .25; L.fillStyle = gl; L.fillRect(x - 60, g - 78, 120, 90); L.globalAlpha = 1; L.globalCompositeOperation = 'source-over';
    P(x - 9, g - 9, 18, 9, '#100c18'); P(x - 8, g - 8, 16, 8, '#6b4a34'); P(x - 5, g - 13, 10, 5, '#2b303d'); P(x - 15, g - 19, 30, 7, '#100c18'); P(x - 14, g - 18, 28, 5, '#59627a'); P(x - 14, g - 18, 28, 1, '#aeb9cc'); if (vald) { P(x - 7, g - 20, 15, 2, '#ffd98a'); P(x - 6, g - 21, 13, 1, '#ff8b3d'); }
    const u = Math.min(1, slar / .19), upp = slar < .5 ? (u < 1 ? -1.9 + u * 2.3 : .4) : -1.35 + (stilla ? 0 : Math.sin(t * 2.4) * .1);
    ritaPose(L, { ...READY, weapon: 'hammer', sa: upp, fx: 12, fy: slar < .5 ? -32 + u * 14 : -23, bx: 4, by: -22, crouch: slar < .5 ? 2 + u * 3 : 2 }, x + 31, g, -1, true); ritaPose(L, { ...READY, weapon: 'sword', sa: -1.1, crouch: 1, fx: 8, fy: -18, bx: -4, by: -23 }, x - 44, g, 1, false, svardniva(har()));
    for (const q of fx) { q.f.update(d); q.t += d; ritaFx(L, q.f, q.x, q.y); } fx = fx.filter(q => q.t < 1); ctx.imageSmoothingEnabled = false; ctx.drawImage(lag, 0, 0, VW * S, VH * S);
  }
  const ro = new ResizeObserver(matt); ro.observe(cv.parentNode); $('#smUt').onclick = () => { klart(); stang(); }; addEventListener('keydown', tangent, true); matt(); lista('.vara button'); raf = requestAnimationFrame(rita);
}

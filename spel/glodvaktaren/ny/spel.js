import { MODES, uppgift, prova, solutions, nyckel, fraga, KRAFT, kanKraft, medKraft, antal, hallen, last, knepFor, utanKnep, NYTT } from './smid.js?v=4';
import { bilder, bakgrund, mark, fyr, effekt, ritaFx, ritaPose, skold, hash, UPP } from './varld.js?v=3';
import { skapaLiv } from './liv.js?v=1';
import { VAROR, svardniva, smedja } from './smedja.js?v=3';
import { poseAt, READY } from '../../../lib/pixelfx/core/index.js';
import * as campfire from '../../../lib/pixelfx/fx/fire/campfire.js';
import * as slash from '../../../lib/pixelfx/fx/melee/sword-slash.js';
import * as slem from '../../../lib/pixelfx/fx/critters/slime.js';
import * as gnista from '../../../lib/pixelfx/fx/impacts/hit-spark.js';
import * as parad from '../../../lib/pixelfx/fx/impacts/parry.js';
import * as samla from '../../../lib/pixelfx/fx/pickups/collect-burst.js';
import * as glodvag from '../../../lib/pixelfx/fx/arcane/mana-burst.js';

const $ = id => document.getElementById(id), KEY = 'pluggparken-glodvaktaren-ny-v1', stilla = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FART = Math.max(1, Math.min(4, Number(new URLSearchParams(location.search).get('fart')) || 1)); // bara för testerna: samma fysik, fler steg per bild
const LAGE = { plus: ['3 + 4', 'Tal till 20'], hundra: ['30 + 15', 'Tal till 100'], tabell: ['3 · 4', 'Tabell 2–5'], stor: ['7 · 8', 'Tabell 6–10'] };
let data = { mode: 'plus', stars: {}, gnistor: 0, smitt: [], sett: [] };
try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'), g = JSON.parse(localStorage.getItem('mattespel-glodvaktaren-v1') || 'null'), m = r?.mode || g?.mode; if (MODES.includes(m)) data.mode = m; if (r?.stars && typeof r.stars === 'object' && !Array.isArray(r.stars)) data.stars = r.stars; data.gnistor = Math.max(0, Math.min(9999, Math.floor(Number(r?.gnistor) || 0))); if (Array.isArray(r?.smitt)) data.smitt = VAROR.map(v => v.id).filter(id => r.smitt.includes(id)); if (Array.isArray(r?.sett)) data.sett = Object.keys(NYTT).filter(k => r.sett.includes(k)); } catch { }
const spara = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { } };
const stj = (n, m = data.mode) => Math.max(0, Math.min(3, Number(data.stars[m]?.[n]) || 0));
const ljud = k => window.Ljud?.glod?.(k);

// ---- banorna. x i världspixlar. Varje händelse stoppar riddaren tills den är löst.
const BANOR = [
  { namn: 'Skogsstigen', tema: 'skog', land: 'skog', langd: 1010, steg: [[0, 0], [330, 14], [440, 0], [722, 16], [760, 30], [815, 12], [912, 0]], hal: [560, 622], gnistor: [250, 372, 480, 640, 725, 785, 860], hoga: [408, 660, 846], bild: 'forest-landscape-v2',
    hand: [{ typ: 'prat', x: 232, vem: 'smed', mal: ['🔨', 'Gå till smeden'], text: 'Skogens fyr har slocknat. Ta mitt svärd! Varje fiende har ett tal på skölden. Ladda svärdet med lika mycket och hugg.' }, { typ: 'fiende', art: 'slem', x: 512, slag: ['latt'], mal: ['🟢', 'Slå sönder skölden'] }, { typ: 'bro', x: 560, mal: ['🌉', 'Laga bron'] }, { typ: 'fiende', art: 'krabba', x: 690, slag: ['vanlig', 'vanlig'], mal: ['🦀', 'Stoppa rostkrabban'] }, { typ: 'fiende', art: 'larv', x: 884, slag: ['vanlig', 'vanlig'], mal: ['🐛', 'Stoppa skugglarven'] }, { typ: 'mal', art: 'gruva', x: 960, mal: ['⛏️', 'Gå in i gruvan'] }], slut: 'Vägen till gruvan är fri!' },
  { namn: 'Gruvan', tema: 'gruva', land: 'berg', langd: 1060, steg: [[0, 0], [150, 16], [330, 0], [584, 14], [610, 28], [680, 0], [905, 14]], hal: [440, 502], gnistor: [120, 200, 360, 530, 585, 645, 850], hoga: [285, 545, 720], bild: 'mine-landscape-v2',
    hand: [{ typ: 'fiende', art: 'larv', x: 290, slag: ['kyl'], mal: ['🐛', 'Något nytt i gruvan!'], nytt: 1 }, { typ: 'bro', x: 440, mal: ['🌉', 'Laga bron'] }, { typ: 'fiende', art: 'krabba', x: 555, slag: ['kyl', 'vanlig'], mal: ['🦀', 'Stoppa rostkrabban'] }, { typ: 'fiende', art: 'slem', x: 830, slag: ['kyl', 'kyl'], mal: ['🟢', 'Slå sönder sköldarna'] }, { typ: 'mal', art: 'kista', x: 985, mal: ['🔥', 'Ta glöden i kistan'] }], slut: 'Du hittade fyrens glöd!' },
  { namn: 'Skogsfyren', tema: 'skog', land: 'skog', langd: 1040, spegla: 1, ton: '#1a103a55', steg: [[0, 0], [260, 14], [320, 28], [390, 0], [622, 14]], hal: [430, 492], gnistor: [110, 180, 290, 355, 520, 640, 700], hoga: [235, 400, 560], bild: 'pass-landscape-v2',
    hand: [{ typ: 'fiende', art: 'krabba', x: 210, slag: ['vanlig', 'kyl'], mal: ['🦀', 'Stoppa rostkrabban'] }, { typ: 'bro', x: 430, mal: ['🌉', 'Laga bron'] }, { typ: 'fiende', art: 'larv', x: 590, slag: ['vanlig'], mal: ['🐛', 'Stoppa skugglarven'] }, { typ: 'fiende', art: 'vaktare', x: 830, slag: ['tva', 'minns', 'tva', 'minns'], mal: ['🗿', 'Befria stenväktaren'], text: 1 }, { typ: 'mal', art: 'fyr', x: 965, mal: ['🔥', 'Tänd fyren'] }], slut: 'Skogens fyr brinner igen!' }
];

// ---- bild
const cv = $('varld'), ctx = cv.getContext('2d'), lag = document.createElement('canvas'), L = lag.getContext('2d'); let S = 3, VW = 300, VH = 200, GY = 150, dpr = 1, B = null, bg = null, G = null, raf = 0, sist = 0;
const RIDDARE = { ...READY, weapon: 'sword', sa: -.85, crouch: 1, fx: 3, fy: -16, bx: -4, by: -23 }, GARD = { ...READY, weapon: 'sword', sa: -.95, crouch: 3, fx: 12, fy: -21, bx: 9, by: -23 };
function matt() {
  const r = $('duk').getBoundingClientRect(); if (r.width < 10 || r.height < 10) return; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  S = Math.max(2, Math.round(Math.max(cv.height / 325, Math.min(cv.height / 165, cv.width / 185)))); if (cv.height / S < 150) S--; VW = Math.ceil(cv.width / S); VH = Math.ceil(cv.height / S); lag.width = VW; lag.height = VH; GY = VH - Math.round(Math.min(46, VH * .2));
  if (G) { const h = Math.ceil(GY / .79); bg = bakgrund(B.land[G.b.land], h, G.b.spegla, G.b.ton); }
}
new ResizeObserver(() => { matt(); if (G) rita(); }).observe($('duk'));

const hojd = x => { let h = 0; for (const [a, b] of G.b.steg) if (x >= a) h = b; return h; };
const golv = x => (!G.bro && x >= G.b.hal[0] && x < G.b.hal[1]) ? -200 : hojd(x);
const handelse = () => G.hand[G.i];

// ---- start och banval
function ljudknapp() { const p = window.Ljud?.on !== false; document.querySelectorAll('.ljudk').forEach(b => { b.textContent = p ? '🔔' : '🔕'; b.setAttribute('aria-pressed', p); }); }
document.querySelectorAll('.ljudk').forEach(b => b.onclick = () => { window.Ljud?.set?.(window.Ljud.on === false); if (window.Ljud?.on === false) window.Ljud.glodStop?.(); else if (G) window.Ljud?.glodScene?.('forest'); ljudknapp(); });
let menyT = -1e4; $('start').addEventListener('click', e => { if (performance.now() - menyT < 500) { e.preventDefault(); e.stopPropagation(); } }, true); // dubbeltryck på ✕ ska inte träffa länken under
function meny() {
  if ($('start').hidden) menyT = performance.now();
  cancelAnimationFrame(raf); G = null; tyst(); window.Ljud?.glodStop?.(); $('spel').hidden = true; $('smedja').hidden = true; $('slut').hidden = true; $('brasa').hidden = true; $('start').hidden = false; ljudknapp();
  $('val').innerHTML = MODES.map(m => `<button data-m="${m}" aria-pressed="${m === data.mode}">${LAGE[m][0]}<small>${LAGE[m][1]}</small></button>`).join('');
  $('val').querySelectorAll('button').forEach(b => b.onclick = () => { data.mode = b.dataset.m; spara(); ljud('tick'); meny(); $('val').querySelector(`[data-m=${data.mode}]`).focus({ preventScroll: true }); });
  $('tillSm').innerHTML = `⚒️ Smedjan <span>🔥 ${data.gnistor}</span>`; $('tillSm').onclick = () => oppnaSmedja(meny); $('tillSm').classList.toggle('lockar', rad()); 
  const nasta = BANOR.findIndex((b, i) => !stj(i));
  $('banor').innerHTML = BANOR.map((b, i) => `<button data-b="${i}" class="${i === nasta ? 'nasta' : ''}" aria-label="Bana ${i + 1}, ${b.namn}, ${stj(i)} av 3 stjärnor"><i style="background-image:url(../bilder/${b.bild}.webp)"></i><b>${i + 1}. ${b.namn}</b><span><em>${'★'.repeat(stj(i))}</em>${'★'.repeat(3 - stj(i))}</span></button>`).join('');
  $('banor').querySelectorAll('button').forEach(b => b.onclick = () => borja(+b.dataset.b));
}
const rad = () => VAROR.some(v => !data.smitt.includes(v.id) && v.pris <= data.gnistor && (!v.kraver || data.smitt.includes(v.kraver)));
let laddar = false; async function laddat() {
  if (B) return true; if (laddar) return false; laddar = true; const bort = () => document.querySelectorAll('.laddfel').forEach(e => e.remove()); bort(); $('banor').insertAdjacentHTML('beforebegin', '<p class="ingress laddfel" role="status">Laddar …</p>'); window.Ljud?.glodWarm?.();
  try { B = await bilder(); bort(); return true; } catch { bort(); $('banor').insertAdjacentHTML('beforebegin', '<p class="ingress laddfel" role="alert">Bilderna kunde inte laddas. Kolla nätet och prova igen.</p>'); return false; } finally { laddar = false; }
}
async function oppnaSmedja(sedan) {
  if (!await laddat()) return; cancelAnimationFrame(raf); G = null; tyst(); $('start').hidden = true; $('spel').hidden = true; $('slut').hidden = true; $('brasa').hidden = true; $('smedja').hidden = false;
  smedja({ host: $('smedja'), bild: B.land.inne, har: () => data.smitt, gnistor: () => data.gnistor, ljud, las, stilla, stang: () => { tyst(); $('smedja').hidden = true; sedan(); },
    kop: v => { if (data.smitt.includes(v.id) || data.gnistor < v.pris || (v.kraver && !data.smitt.includes(v.kraver))) return false; data.gnistor -= v.pris; data.smitt.push(v.id); spara(); return true; } });
}
async function borja(n) {
  if (!await laddat()) return;
  const b = BANOR[n];
  G = { n, b, i: 0, hand: b.hand.map(h => ({ ...h, slag: h.slag && [...h.slag], klar: false, x0: h.x })), hx: 34, hy: 0, vy: 0, dir: 1, ga: 0, tx: null, hopp: null, lage: 'ga', bro: false, t: 0, cam: 0, fel: 0, aterkom: [], svit: 0, glod: 0, bonus: 0, kraft: {}, laddad: null, pop: [], tagna: new Set(), fx: [], bitar: [], skak: 0, anim: null, eld: effekt(campfire), fyrT: 0,
    gn: [...b.gnistor.map(x => ({ x, d: 20 })), ...b.hoga.map(x => ({ x, d: 66 }))], mark: mark(b.langd, x => { let h = 0; for (const [a, c] of b.steg) if (x >= a) h = c; return h; }, b.tema, b.hal) };
  G.hand.forEach(h => { if (h.art === 'slem') h.fx = effekt(slem, { hop: 12 }); }); G.eld.update(.5); G.liv = skapaLiv({ G, B, hojd, hash, ljud, mal, stilla, burst: (x, y) => G.fx.push({ f: effekt(samla), x, y }) });
  $('start').hidden = true; $('smedja').hidden = true; $('slut').hidden = true; $('brasa').hidden = true; $('spel').hidden = false; $('bank').hidden = true; matt(); mal(); window.Ljud?.glodScene?.('forest'); cv.focus({ preventScroll: true }); IN.clear(); sist = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(snurra);
}
function mal() { const h = handelse(); if (!h) return; $('malI').textContent = h.mal[0]; $('malT').textContent = h.mal[1]; $('steg').innerHTML = G.hand.map((_, i) => `<s class="${i < G.i ? 'k' : ''}"></s>`).join('') + `<span class="gn">🔥 ${G.glod + G.bonus}</span>`; }

// ---- uppläsning, bara på tryck
const tyst = () => { try { speechSynthesis.cancel(); } catch { } };
function las(t) { if (!('speechSynthesis' in window)) return; tyst(); const u = new SpeechSynthesisUtterance(t.replace(/−/g, ' minus ').replace(/·/g, ' gånger ').replace(/=/g, ' är lika med ')); u.lang = 'sv-SE'; const v = speechSynthesis.getVoices().find(v => /^sv/i.test(v.lang)); if (v) u.voice = v; u.rate = .92; speechSynthesis.speak(u); }
$('malL').onclick = () => { if (G) las(G.lage === 'tank' ? fraga(G.upp) : handelse()?.mal[1] || ''); }; $('ut').onclick = meny;

// ---- smidesbänken
function bank(visa) { if ($('bank').hidden === !visa) return; $('bank').hidden = !visa; matt(); }
function prat(h) {
  G.lage = 'prat'; bank(true); $('bi').innerHTML = `<div class="fr"><p>${h.text}</p><button class="rund" id="lasP" aria-label="Läs upp">🔊</button></div><div class="gor"><button class="kn" id="ok">Jag är redo!</button></div>`; window.Ljud?.glodTalk?.(true, 40);
  $('lasP').onclick = () => { window.Ljud?.glodTalkStop?.(); las(h.text); }; $('ok').onclick = () => { ljud('relic'); G.fx.push({ f: effekt(samla), x: G.hx, y: G.hy + 20 }); vidare(); }; $('ok').focus({ preventScroll: true });
}
function nyUppgift() {
  const h = handelse(), slag = h.typ === 'bro' ? 'bro' : h.slag[0]; let u;
  if (slag === 'minns') u = { ...G.upp, minns: G.sistaNyckel };
  else if (typeof slag === 'object') u = slag; // en tidigare missad uppgift som kommer tillbaka
  else { const k = h.typ === 'fiende' && slag !== 'latt' && !h.nytt && (h.art === 'larv' || !h.knept) ? knepFor(h.art, data.mode, slag) : null; h.knept = true; u = uppgift(data.mode, slag, [G.upp?.label], k); } // första fienden och gruvans nya räknesätt är utan knep
  const k = u.knep?.typ; G.nytt = NYTT[k] && !data.sett.includes(k) ? NYTT[k] + ' ' : ''; if (G.nytt) { data.sett.push(k); spara(); }
  G.upp = u; G.kraft = {}; G.laddad = null; G.eff = u; G.val = last(u); G.miss = 0; G.tips = null; G.bar = null; G.kort = null; G.lage = 'tank'; bank(true); ritaBank();
}
const kortast = t => Math.min(...solutions(t).filter(p => nyckel(t, p) !== t.minns).map(p => p.length)); // så många rutor visas: färre går inte
function ritaBank(fokus) {
  const t = G.upp, res = G.kort, bro = t.slag === 'bro', sista = !!res?.ok;
  const krav = antal(t), klo = hallen(t), vald = i => last(t).includes(i) ? `<span class="tal fylld last">${t.tiles[i].label}<small>låst</small></span>` : `<button class="tal fylld ${t.op === 'cool' ? 'kall' : ''}" data-av="${i}" aria-label="Ta bort ${t.tiles[i].label}${G.kraft[i] ? ', ' + KRAFT[G.kraft[i]] : ''}">${t.tiles[i].label}${G.kraft[i] ? `<small>${KRAFT[G.kraft[i]]}</small>` : ''}</button>`;
  const har = ['d', 'h', 'e'].filter(k => data.smitt.includes(k)); let eq = G.val.map(vald), plats = Math.max(eq.length, kortast(t)); while (eq.length < plats) eq.push('<span class="tal">?</span>'); if (t.op === 'cool') eq = [`<span class="tal varm">${t.start}</span>`, ...eq.map(e => e)];
  const h = handelse(), start = G.miss || res ? '' : h.nytt ? '<b>Nytt!</b> ' : G.nytt && `<b>${G.nytt}</b>`;
  $('bi').innerHTML = `<div class="fr ${res && !res.info ? (sista ? 'ratt' : 'fel') : ''}"><div class="fq"><p aria-live="polite">${res ? (sista ? '✓ ' : '') + res.text : start + fraga(t)}</p>${G.bar ? stapel(G.eff, G.bar) : ''}</div><button class="rund" id="lasU" aria-label="Läs upp uppgiften">🔊</button></div>
  <div class="eq">${eq.join(t.op === 'mul' ? '<span>·</span>' : t.op === 'cool' ? '' : '<span>+</span>')}<span>${sista ? '=' : '→'}</span><span class="tal mals">${t.skylt || t.label}</span></div>
  <div class="runor ${t.op === 'cool' ? 'kall' : ''} ${t.op === 'grp' ? 'sma' : ''}">${t.tiles.map((x, i) => `<button data-r="${i}" class="${G.val.includes(i) ? 'vald' : ''} ${G.tips === i ? 'tips' : ''} ${klo === i ? 'halls' : ''}" ${klo === i ? 'aria-disabled="true"' : ''} aria-label="Runa ${x.label}${klo === i ? ', krabban håller den' : ''}">${x.label}${klo === i ? '<small>🦀</small>' : ''}</button>`).join('')}</div>
  ${har.length ? `<div class="kraft">${har.map(k => `<button data-k="${k}" aria-pressed="${G.laddad === k || Object.values(G.kraft).includes(k)}" class="${G.laddad === k ? 'laddad' : ''}">✦ ${KRAFT[k]}</button>`).join('')}</div>` : ''}
  <div class="gor"><button class="rund" id="hjalp" aria-label="Tips">💡</button><button class="kn" id="hugg" ${G.val.length >= (krav || 1) && !sista ? '' : 'disabled'}>${bro ? 'Lägg plankorna' : 'Hugg!'}</button></div>`;
  $('bi').querySelectorAll('[data-r]').forEach(b => b.onclick = () => valj(+b.dataset.r)); $('bi').querySelectorAll('[data-av]').forEach(b => b.onclick = () => avvalj(+b.dataset.av)); $('bi').querySelectorAll('[data-k]').forEach(b => b.onclick = () => krafta(b.dataset.k)); $('hugg').onclick = hugg; $('hjalp').onclick = () => { if (G.lage !== 'tank') return; if (G.val.length && prova(medKraft(G.upp, G.kraft), G.val).ok) { G.kort = { ok: false, info: true, text: `Det stämmer. Tryck på ${bro ? 'Lägg plankorna' : 'Hugg'}!` }; G.bar = null; return ritaBank('#hugg'); } tips(); if (G.tips !== null && !G.missad) { G.fel++; G.missad = true; } ritaBank('#hjalp'); }; $('lasU').onclick = () => las(res ? res.text : (G.miss ? '' : G.nytt) + fraga(t));
  if (fokus) $('bi').querySelector(fokus)?.focus({ preventScroll: true }); matt();
}
// stapeln visar efter ett fel hur mycket som fattas eller blev för mycket
function stapel(t, p) {
  const v = p.map(i => t.tiles[i].v), s = t.op === 'mul' ? v[0] * v[1] : v.reduce((a, b) => a + b, 0), d = (a, b, k = '') => `<div class="${k}" style="left:${a / M * 100}%;width:${(b - a) / M * 100}%"></div>`; let M, ut = '', m = t.target;
  if (t.op === 'cool') { M = Math.max(t.start, s); const kvar = t.start - s; if (kvar > 0) ut += d(0, Math.min(kvar, t.start)); let x = t.start; for (const b of v) { ut += d(Math.max(0, x - b), x, 'bort'); x = Math.max(0, x - b); } }
  else { M = Math.max(m, s); let x = 0; const delar = t.op === 'mul' ? Array(v[0]).fill(v[1]) : v; for (const b of delar) { if (x < m && x + b > m) ut += d(x, m) + d(m, x + b, 'over'); else ut += d(x, x + b, x >= m ? 'over' : ''); x += b; } if (s < m) ut += d(s, m, 'lucka'); }
  return `<div class="stapel" aria-hidden="true">${ut}<u style="left:${m / M * 100}%"></u></div>`;
}
function valj(i) { if (G?.lage !== 'tank' || !Number.isInteger(i) || i < 0 || i >= G.upp.tiles.length) return; if (G.val.includes(i)) return avvalj(i); if (i === hallen(G.upp)) { G.kort = { ok: false, info: true, text: `Krabban håller ${G.upp.tiles[i].label}. Prova utan den!` }; G.bar = null; G.nyp = .5; ljud('strain'); return ritaBank(`[data-r="${i}"]`); } if (antal(G.upp) && G.val.length === antal(G.upp)) return; G.val.push(i); if (G.laddad && kanKraft(G.upp, i, G.laddad)) { G.kraft = { ...G.kraft, [i]: G.laddad }; G.laddad = null; } { const led = G.styr && !Object.keys(G.kraft).length && solutions(G.upp).some(p => nyckel(G.upp, p) !== G.upp.minns && G.val.every(j => p.includes(j))); G.tips = null; if (led) tips(); else G.styr = false; } G.kort = null; G.bar = null; ljud('latch'); ritaBank('#hugg'); }
function avvalj(i) { if (G?.lage !== 'tank' || last(G.upp).includes(i)) return; G.val = G.val.filter(x => x !== i); { const { [i]: _, ...kvar } = G.kraft; G.kraft = kvar; } G.kort = null; G.bar = null; ljud('tick'); ritaBank(`[data-r="${i}"]`); }
function krafta(k) { // på den senast valda runan, eller på nästa om ingen är vald. Tryck igen tar bort den. En gång per sköld.
  if (G?.lage !== 'tank') return; G.kort = null; G.bar = null; const pa = Object.keys(G.kraft).find(i => G.kraft[i] === k);
  if (pa !== undefined) { const { [pa]: _, ...kvar } = G.kraft; G.kraft = kvar; } else if (G.laddad === k) G.laddad = null;
  else { const i = [...G.val].reverse().find(i => !G.kraft[i] && !last(G.upp).includes(i)); if (i === undefined) G.laddad = k; else if (kanKraft(G.upp, i, k)) { G.kraft = { ...G.kraft, [i]: k }; ljud('ember'); } else G.kort = { ok: false, text: `${G.upp.op === 'grp' ? G.upp.tiles[i].label : G.upp.tiles[i].v} går inte att dela på hälften här. Välj en jämn runa.` }; }
  ritaBank(`[data-k="${k}"]`);
}
function tips() { if (Object.keys(G.kraft).length) { G.kraft = {}; G.val = last(G.upp); } G.laddad = null; // lyser på nästa runa i en lösning som passar det som redan är valt
  const t = G.upp, L = solutions(t).filter(p => nyckel(t, p) !== t.minns).sort((a, b) => a.length - b.length), passar = () => L.find(p => G.val.every(i => p.includes(i)) && p.length > G.val.length); let s = passar(); G.styr = true;
  if (!s && !L.some(p => p.length === G.val.length && G.val.every(i => p.includes(i)))) { G.val = last(t); s = passar(); } G.tips = s ? s.find(i => !G.val.includes(i)) : null; G.kort = null; G.bar = null;
}
function hugg() {
  if (G?.lage !== 'tank' || !G.val.length) return; const t = G.upp; G.eff = medKraft(t, G.kraft); const r = prova(G.eff, G.val); if (r.tom) return; G.svar = [...G.val]; G.kort = r; G.lage = 'anim'; tyst(); G.anim = { t: 0, ok: r.ok, r, gjort: 0 }; G.dir = 1;
  if (r.ok) ritaBank(); else $('hugg').disabled = true; if (t.slag === 'bro') ljud('lift'); else ljud('swing');
}
function efterHugg() {
  const a = G.anim, h = handelse(), t = G.upp; G.anim = null;
  if (!a.ok) { G.miss++; G.styr = false; if (!a.r.upprepning) { G.fel++; G.missad = true; } G.svit = 0; G.lage = 'tank'; G.bar = a.r.upprepning ? null : [...G.svar]; G.kort = a.r; if (a.r.upprepning) { G.val = []; G.kraft = {}; } if (G.miss >= 2 && hallen(t) >= 0) { G.kort = { ...a.r, text: `${a.r.text} Krabban släpper ${t.tiles[t.knep.i].label}.` }; G.upp = { ...t, knep: { ...t.knep, slappt: true } }; G.bitar.push(...skarvor(h.x - 23, hojd(h.x) + 20, ['#c7d1de', '#69768f', '#ffc14d'], 12)); ljud('latch'); } if (G.miss >= 2) { G.missad = true; const k = G.kort, b = G.bar; tips(); G.kort = k; G.bar = b; } ritaBank(); return; }
  { const b = G.missad ? 0 : svardniva(data.smitt) - 1 + (Object.keys(G.kraft).length ? 1 : 0); if (b) { G.bonus += b; G.pop.push({ x: h.x, y: hojd(h.x) + (h.typ === 'bro' ? 40 : hog(h) + 50), s: `+${b}`, t: 0 }); ljud('relic'); mal(); } }
  G.styr = false; if (!G.missad) G.svit++; else if (!t.igen && t.slag !== 'bro' && !t.minns && t.slag !== 'tva') G.aterkom.push({ ...utanKnep(t), igen: true, minns: undefined }); G.missad = false; G.sistaNyckel = nyckel(G.eff, G.svar);
  if (h.typ === 'bro') return vidare(); h.slag.shift();
  if (t.knep?.typ === 'dela') { if (typeof h.slag[0] === 'string') h.slag.shift(); h.slag.unshift(...t.knep.delar); h.delad = true; ljud('slime'); } if (!h.slag.length && sistaVanliga(h) && G.aterkom.length && (h.extra || 0) < 2) { h.extra = (h.extra || 0) + 1; h.slag.push(G.aterkom.shift()); } if (h.delad) h.delt = 0; if (h.slag.length) return nyUppgift();
  h.dod = .001; if (h.art === 'vaktare') { ljud('chain'); ljud('stone'); } else ljud(h.art === 'slem' ? 'slime' : 'fall'); G.fx.push({ f: effekt(samla), x: h.x, y: hojd(h.x) + 16 }); vidare();
}
const sistaVanliga = n => n.typ === 'fiende' && n.art !== 'vaktare' && !G.hand.slice(G.hand.indexOf(n) + 1).some(h => h.typ === 'fiende' && h.art !== 'vaktare');
function vidare() {
  handelse().klar = true; G.i++; G.lage = 'ga'; G.tx = null; G.upp = G.upp && null; bank(false); mal(); cv.focus({ preventScroll: true });
  const n = handelse(); if (!n) return; // missade uppgifter kommer tillbaka som extra sköldar hos banans sista vanliga fiende
  if (sistaVanliga(n)) { const u = G.aterkom.splice(0, 2); n.extra = u.length; n.slag.push(...u); }
  G.nasta = G.t;
}
function mot(h) { // riddaren är framme vid nästa händelse
  G.tx = null; if (h.typ === 'prat') return prat(h); if (h.typ === 'mal') return framme(h); G.upp = null; G.sistaNyckel = null; if (h.typ === 'fiende') ljud(h.art === 'slem' ? 'slime' : h.art === 'vaktare' ? 'stone' : 'strain'); nyUppgift();
}
function framme(h) { G.lage = 'mal'; G.anim = { t: 0 }; ljud(h.art === 'gruva' ? 'door' : h.art === 'kista' ? 'latch' : 'ember'); }
function klar() {
  G.lage = 'klar'; const s = G.fel <= 1 ? 3 : G.fel <= 4 ? 2 : 1, forr = stj(G.n), fick = G.glod + G.bonus; data.gnistor = Math.min(9999, data.gnistor + fick); data.stars[data.mode] = { ...(data.stars[data.mode] || {}), [G.n]: Math.max(s, forr) }; spara(); ljud('bell'); const n = G.n, sist = n === BANOR.length - 1;
  $('slut').innerHTML = `<div class="kort"><div class="stj" role="img" aria-label="${s} av 3 stjärnor"><em>${'★'.repeat(s)}</em>${'★'.repeat(3 - s)}</div><h2 id="slutH">${G.b.slut}</h2><p class="fick">🔥 +${fick} gnistor <small>Du har ${data.gnistor}</small></p>${s < 3 ? '<p>Färre missar ger fler stjärnor.</p>' : ''}${rad() ? '<button class="kn" id="sS">⚒️ Till smedjan</button>' : ''}<button class="kn ${rad() ? 'lugn' : ''}" id="sN">${sist ? 'Till banorna' : 'Nästa bana'}</button><button class="kn lugn" id="sI">Spela igen</button>${sist ? '' : '<button class="kn lugn" id="sB">Till banorna</button>'}</div>`; $('slut').hidden = false;
  const oppnad = performance.now(), f = (id, g) => $(id) && ($(id).onclick = () => { if (performance.now() - oppnad > 600) g(); }); f('sN', () => sist ? meny() : borja(n + 1)); f('sI', () => borja(n)); f('sS', () => oppnaSmedja(sist ? meny : () => borja(n + 1))); f('sB', meny); ($('sS') || $('sN')).focus({ preventScroll: true }); if (G.fel === 0) konfetti();
}
$('slut').addEventListener('keydown', e => { if (e.key === 'Tab') { const b = [...$('slut').querySelectorAll('button')], i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); } });
function konfetti() { if (stilla) return; const c = $('brasa'), g = c.getContext('2d'); c.hidden = false; c.width = innerWidth; c.height = innerHeight; const b = Array.from({ length: 110 }, () => ({ x: Math.random() * c.width, y: c.height + Math.random() * 200, v: 160 + Math.random() * 320, s: 4 + Math.random() * 6, f: ['#ffc14d', '#ff8b3d', '#fff0c0', '#58c98a'][Math.floor(Math.random() * 4)], p: Math.random() * 6 })); let t0 = 0; const st = performance.now(); (function kor(t) { if (c.hidden) return; const d = Math.min(.05, (t - (t0 || t)) / 1000); t0 = t; g.clearRect(0, 0, c.width, c.height); for (const q of b) { q.y -= q.v * d; q.x += Math.sin(t / 300 + q.p) * 1.4; g.globalAlpha = Math.max(0, Math.min(1, q.y / c.height * 1.6)); g.fillStyle = q.f; g.fillRect(q.x, q.y, q.s, q.s); } if (t - st < 4500) requestAnimationFrame(kor); else c.hidden = true; })(st); }

// ---- styrning: tryck eller håll där riddaren ska gå. Tangenter: pilar/AD, uppåt/mellanslag hoppar.
const IN = new Set(); let pek = null;
function peka(e) { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * dpr / S + G.cam, y = GY - (e.clientY - r.top) * dpr / S; G.tx = Math.max(12, Math.min(G.b.langd - 12, x)); const s = G.gn.find((g, i) => g.d > 40 && !G.tagna.has(i) && Math.abs(g.x - x) < 16 && Math.abs(hojd(g.x) + g.d - y) < 24); G.hopp = s ? s.x : null; if (s) G.tx = s.x; G.rort = true; }
cv.addEventListener('pointerdown', e => { if (G?.lage !== 'ga') return; e.preventDefault(); cv.focus({ preventScroll: true }); pek = e.pointerId; try { cv.setPointerCapture(pek); } catch { } peka(e); { const r = cv.getBoundingClientRect(), f = G.liv.tryck((e.clientX - r.left) * dpr / S + G.cam, GY - (e.clientY - r.top) * dpr / S, 25 * dpr / S); if (f !== null) { G.tx = f; G.hopp = null; } } G.ring = { x: G.tx, t: 0 }; });
cv.addEventListener('pointermove', e => { if (e.pointerId === pek && G?.lage === 'ga') pekPos = e; }); let pekPos = null; for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { pek = null; pekPos = null; }); cv.addEventListener('contextmenu', e => e.preventDefault());
const TANG = { ArrowLeft: 'v', a: 'v', A: 'v', ArrowRight: 'h', d: 'h', D: 'h' };
addEventListener('keydown', e => {
  if (!G || !$('slut').hidden || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape') return meny();
  if (G.lage === 'tank') { if (e.repeat) return; if (/^[1-9]$/.test(e.key)) valj(+e.key - 1); else if (e.key === 'Backspace' && G.val.length) { e.preventDefault(); avvalj(G.val.at(-1)); } return; }
  if (G.lage !== 'ga' || (e.key === ' ' && document.activeElement?.closest('.rad'))) return; if (TANG[e.key]) { e.preventDefault(); IN.add(TANG[e.key]); G.tx = null; G.rort = true; } else if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) { e.preventDefault(); if (!e.repeat && !G.liv.tangent()) hoppa(38); }
});
addEventListener('keyup', e => { if (TANG[e.key]) IN.delete(TANG[e.key]); }); addEventListener('blur', () => { IN.clear(); pek = null; }); document.addEventListener('visibilitychange', () => { IN.clear(); if (document.hidden) { tyst(); window.Ljud?.glodStop?.(); } else if (G) window.Ljud?.glodScene?.('forest'); });

// ---- tiden går
const GRAV = 620; function hoppa(h) { if (G.vy === 0 && G.hy <= golv(G.hx) + .5) { G.vy = Math.sqrt(2 * GRAV * h); ljud('softstep'); } }
function stopp(h) { return h.typ === 'bro' ? h.x - 20 : h.typ === 'mal' ? h.x - (h.art === 'gruva' ? 0 : 40) : h.typ === 'prat' ? h.x - 34 : h.x - (h.art === 'vaktare' ? 78 : 62); }
function steg(dt) {
  G.t += dt; const h = handelse(); if (pekPos) peka(pekPos);
  let v = 0; if (G.lage === 'ga') { v = (IN.has('h') ? 1 : 0) - (IN.has('v') ? 1 : 0); if (!v && G.tx !== null) { const d = G.tx - G.hx; if (Math.abs(d) < 3) { G.tx = null; if (G.hopp !== null) { hoppa(52); G.hopp = null; } } else v = Math.sign(d); } }
  if (v) { G.dir = v; const f = golv(G.hx + v * 10); if (f > G.hy + 2) hoppa(f - G.hy + 9); let nx = G.hx + v * 92 * dt; if (golv(nx + v * 4) > G.hy + 1.5) nx = G.hx; nx = Math.max(12, Math.min(G.b.langd - 12, nx)); if (h && nx >= stopp(h)) { nx = stopp(h); } if (Math.floor(G.ga) !== Math.floor(G.ga + dt * 3.2) && !G.vy) ljud('softstep'); G.ga += dt * 3.2; G.hx = nx; } else G.ga = 0;
  G.liv.steg(dt);
  const f = golv(G.hx); G.vy -= GRAV * dt; G.hy += G.vy * dt; if (G.hy <= f) { if (G.vy < -200) ljud('land'); G.hy = f; G.vy = 0; }
  if (G.lage === 'ga' && h && G.hx >= stopp(h) - .5 && G.vy === 0) mot(h);
  G.gn.forEach((g, i) => { if (!G.tagna.has(i) && Math.abs(g.x - G.hx) < 15 && Math.abs(hojd(g.x) + g.d - (G.hy + 24)) < 26) { G.tagna.add(i); G.glod++; mal(); ljud('relic'); G.bitar.push(...skarvor(g.x, hojd(g.x) + g.d, ['#ffc14d', '#fff0c0'], 7)); } });
  const a = G.anim; if (a) { a.t += dt; if (G.lage === 'mal') { if (h.art === 'fyr') G.fyrT = Math.max(0, a.t - .5); if (!a.gjort && a.t > .5) { a.gjort = 1; if (h.art === 'fyr') { ljud('ember'); G.skak = .3; G.fx.push({ f: effekt(glodvag), x: h.x, y: hojd(h.x) + 104 }); } if (h.art === 'kista') { ljud('ember'); h.oppen = 1; G.fx.push({ f: effekt(samla), x: h.x, y: hojd(h.x) + 24 }); } } if (a.t > (h.art === 'fyr' ? 2.6 : 1.5)) { G.anim = null; G.i++; klar(); } } else if (G.lage === 'anim') hugganim(a, h); }
  G.nyp = Math.max(0, (G.nyp || 0) - dt); for (const q of G.hand) { if (q.dod) q.dod += dt; if (q.delad) q.delt += dt; if (q.fx && !stilla) q.fx.update(dt); q.traff = Math.max(0, (q.traff || 0) - dt); }
  if (!stilla) G.eld.update(dt); for (const q of G.fx) q.f.update(dt); G.fx = G.fx.filter(q => (q.t = (q.t || 0) + dt) < 1.1); for (const q of G.bitar) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= 420 * dt; } G.bitar = G.bitar.filter(q => q.t < .9); for (const q of G.pop) q.t += dt; G.pop = G.pop.filter(q => q.t < 1.2); G.skak = Math.max(0, G.skak - dt); if (G.ring && (G.ring.t += dt) > .5) G.ring = null;
  const strid = ['tank', 'anim'].includes(G.lage) && h, m = strid ? (stopp(h) + (h.typ === 'bro' ? G.b.hal[1] : h.x)) / 2 - VW / 2 : G.lage === 'mal' || G.lage === 'klar' || G.lage === 'prat' ? G.hx + 25 - VW / 2 : G.hx - VW * (G.dir > 0 ? .36 : .56), mk = Math.max(0, Math.min(Math.max(0, G.b.langd - VW), m)); G.cam += (mk - G.cam) * Math.min(1, dt * (stilla ? 60 : 4.5)); if (G.t < .1) G.cam = mk;
}
const skarvor = (x, y, f, n) => Array.from({ length: stilla ? 0 : n }, (_, i) => ({ x, y, vx: (Math.random() - .5) * 190, vy: 40 + Math.random() * 130, s: 1 + i % 3, f: f[i % f.length], t: 0 }));
function hugganim(a, h) {
  if (G.upp.slag === 'bro') { if (!a.gjort && a.t > .55) { a.gjort = 1; ljud(a.ok ? 'mechanism' : 'break'); if (a.ok) G.bro = true; } if (a.t > (a.ok ? 1.5 : 1.3)) efterHugg(); return; }
  if (!a.gjort && a.t > .34) { a.gjort = 1; const y = hojd(h.x) + 22; if (a.ok) { ljud('hit'); ljud('break'); h.traff = .45; G.skak = .16; G.bitar.push(...skarvor(h.x, y + hog(h) + 8, ['#c7d1de', '#3f4c68', '#ffc14d'], 26)); G.fx.push({ f: effekt(G.svit >= 2 ? glodvag : gnista), x: h.x - 8, y }); } else { ljud('parry'); G.fx.push({ f: effekt(parad), x: h.x - 22, y }); h.slar = 1; } }
  if (a.t > (a.ok ? 1.15 : 1.0)) { h.slar = 0; efterHugg(); }
}
const hog = h => h.art === 'vaktare' ? 14 : 40;

// ---- rita
function rita() {
  if (!G || !bg) return; const sk = G.skak && !stilla ? Math.round((Math.random() - .5) * 4) : 0, cam = Math.round(G.cam) + sk, lyft = Math.round(Math.max(0, 157 - GY) * Math.min(1, G.fyrT * 2)), Y = y => Math.round(GY - y) + lyft, X = x => Math.round(x - cam), P = (x, y, w, h, f) => { L.fillStyle = f; L.fillRect(x, y, w, h); };
  L.fillStyle = '#0d1420'; L.fillRect(0, 0, VW, VH); const w = bg.width, off = Math.round(G.cam * .32) + Math.round(w * .12);
  for (let k = Math.floor(off / w); k * w - off < VW; k++) { L.save(); L.translate(k * w - off, 0); if (k & 1) { L.translate(w, 0); L.scale(-1, 1); } L.drawImage(bg, 0, 0); L.restore(); }
  const sprite = (b, x, y, spegel) => { if (spegel) { L.save(); L.translate(X(x), 0); L.scale(-1, 1); L.drawImage(b, -Math.round(b.width / 2), Y(y) - b.height + 2); L.restore(); } else L.drawImage(b, X(x) - Math.round(b.width / 2), Y(y) - b.height + 2); };
  const sken = (x, y, r, f, a) => { const g = L.createRadialGradient(X(x), Y(y), 1, X(x), Y(y), r); g.addColorStop(0, f); g.addColorStop(1, 'transparent'); L.globalCompositeOperation = 'lighter'; L.globalAlpha = a; L.fillStyle = g; L.fillRect(X(x) - r, Y(y) - r, r * 2, r * 2); L.globalAlpha = 1; L.globalCompositeOperation = 'source-over'; };
  if (G.n === 0) sprite(B.smedja, 130, 0); const slutm = G.hand.at(-1); if (slutm.art === 'gruva') sprite(B.gruva, slutm.x, hojd(slutm.x)); if (slutm.art === 'fyr') { fyr(L, X(slutm.x), Y(hojd(slutm.x)), G.fyrT); }
  const vy = { L, P, X, Y, VW, VH, GY, cam }; G.liv.bak(vy); L.drawImage(G.mark, -cam, Y(UPP)); G.liv.mitt(vy);
  // hålet och bron
  const [h0, h1] = G.b.hal, hb = h1 - h0, hy = Y(hojd(h0 - 1)); for (const x of [h0 - 5, h1 + 2]) { P(X(x) - 1, hy - 13, 6, 14, '#100c18'); P(X(x), hy - 12, 4, 12, '#8a6a4a'); P(X(x), hy - 12, 1, 12, '#c79a68'); }
  const planka = (x, w2, dy = 0, i = 0) => { P(X(x), hy + dy, w2, 6, '#100c18'); P(X(x) + 1, hy + 1 + dy, w2 - 2, 4, i % 2 ? '#8a6040' : '#a3734a'); P(X(x) + 1, hy + 1 + dy, w2 - 2, 1, '#d8a26a'); P(X(x) + 2, hy + 3 + dy, 1, 1, '#33241c'); P(X(x) + w2 - 3, hy + 3 + dy, 1, 1, '#33241c'); };
  const brodel = (t, val, a) => { const v = val.map(i => t.tiles[i].v), d = t.op === 'mul' ? Array(v[0]).fill(v[1]) : v; let x = h0; const s = d.reduce((p, q) => p + q, 0); d.forEach((n, i) => { const w2 = n / t.target * hb, in0 = Math.min(1, a.t / .5 * d.length - i); if (in0 > 0 && x < VW + cam) planka(x, Math.max(3, Math.round(w2) - 1), a.ok ? -Math.round((1 - in0) * 18) : a.t > .6 && s < t.target ? Math.round((a.t - .6) ** 2 * 260) : -Math.round((1 - in0) * 18) - (s > t.target ? 3 : 0), i); x += w2; }); };
  if (G.upp?.slag === 'bro' && G.lage === 'anim') brodel(G.eff, G.svar, G.anim); else if (G.bro) for (let i = 0; i < 6; i++)planka(h0 + i * hb / 6, Math.ceil(hb / 6) - 1, 0, i);
  if (G.n === 0) { sken(56, 12, 60, '#ff9a3d', .35); ritaFx(L, G.eld, X(56), Y(0), 1); ritaPose(L, { ...READY, weapon: 'hammer', sa: -1.2 + (stilla ? 0 : Math.sin(G.t * 3) * .12), fx: 13, fy: -22, bx: -6, by: -22, crouch: 2 }, X(232), Y(0), -1, true); }
  if (slutm.art === 'fyr' && G.fyrT) { const y = hojd(slutm.x) + 98; sken(slutm.x, y + 14, Math.min(170, 40 + G.fyrT * 130), '#ffae45', .7); ritaFx(L, G.eld, X(slutm.x), Y(y), 1); }
  if (slutm.art === 'kista') { sprite(slutm.oppen ? B.kista2 : B.kista, slutm.x, hojd(slutm.x)); sken(slutm.x, hojd(slutm.x) + 14, 46, '#ffae45', slutm.oppen ? .75 : .25); }
  // gnistor
  G.gn.forEach((g, i) => { if (G.tagna.has(i)) return; const x = X(g.x), y = Y(hojd(g.x) + g.d + (stilla ? 0 : Math.sin(G.t * 3 + i) * 2)); if (x < -20 || x > VW + 20) return; sken(g.x, hojd(g.x) + g.d, 14, '#ffb040', .5); for (let k = -4; k <= 4; k++) { const b = 4 - Math.abs(k); P(x - (b >> 1) - (b & 1), y + k, b + 1 + (b & 1 ? 1 : 0) - (b & 1), 1, k < 0 ? '#ffe9a8' : '#ffb13d'); } P(x - 1, y - 1, 2, 2, '#fff'); });
  // fiender
  for (const h of G.hand) {
    if (h.typ !== 'fiende') continue; const a = G.anim && handelse() === h ? G.anim : null, nara = handelse() === h && ['tank', 'anim'].includes(G.lage); let x = h.x + (h.slar ? -Math.sin(Math.min(1, (a.t - .34) / .5) * Math.PI) * 24 : 0) + (h.traff ? Math.sin(h.traff * 60) * 2 : 0), y = hojd(h.x);
    if (h.art === 'vaktare' && h.dod) { sprite(B.fri, x + Math.min(34, h.dod * 30), y); continue; }
    if (h.dod > .6) continue; L.globalAlpha = h.dod ? 1 - h.dod / .6 : 1; if (h.delad) { const [p0, p1] = delplats(h); if (!h.dod) { L.globalAlpha = a?.ok && a.gjort ? Math.max(0, 1 - (a.t - .34) / .3) : 1; litenSlem(X(x + p0), Y(y), G.t); L.globalAlpha = 1; if (vantar(h)) litenSlem(X(h.x + p1), Y(y), G.t + .7); } } else if (h.art === 'slem') ritaFx(L, h.fx, X(x), Y(y), 1); else if (h.art === 'vaktare') sprite(B.vaktare, x, y + (nara && !stilla ? Math.round(Math.sin(G.t * 2)) : 0)); else sprite(B[h.art][h.slar ? 2 : nara && hallen(G.upp) >= 0 ? 1 : nara && (G.t % 2.4) < .5 && !stilla ? 1 : 0], x, y); L.globalAlpha = 1;
  }
  // riddaren
  let hx = G.hx, pose = RIDDARE; const a = G.lage === 'anim' && G.upp.slag !== 'bro' ? G.anim : null; if (a) { const mitt = handelse().x - (handelse().art === 'vaktare' ? 44 : 30), fram = Math.min(1, a.t / .22), bak = Math.max(0, Math.min(1, (a.t - .6) / .35)); hx += (mitt - hx) * (fram - bak * 1) - (!a.ok && a.t > .36 && a.t < .6 ? 6 : 0); pose = a.t < .62 ? poseAt(slash.act.poses, -.3 + a.t * .95) : GARD; }
  else if (G.lage === 'tank' && G.upp.slag !== 'bro') pose = GARD; else if (G.ga) { const s = Math.sin(G.ga * Math.PI), c = Math.cos(G.ga * Math.PI); pose = { ...RIDDARE, lean: 3, crouch: 2 + Math.abs(s), ffx: s * 8, fbx: -s * 8, ffy: -4 - Math.max(0, c) * 5 + 4, fby: -4 - Math.max(0, -c) * 5 + 4, bx: -s * 8, by: -20 }; } if (G.vy) pose = { ...RIDDARE, crouch: 4, ffx: 6, fbx: -5, ffy: -6, fby: -2, bx: -9, by: -28 }; if (!a) pose = G.liv.pose(pose);
  L.fillStyle = '#0006'; if (!G.vy) L.fillRect(X(hx) - 10, Y(G.hy), 20, 2); const ladd = ['tank', 'anim'].includes(G.lage) ? G.val.length : 0; if (ladd) sken(hx + 8, G.hy + 26, 26 + ladd * 6, G.upp.op === 'cool' ? '#5ec8ff' : '#ffae45', .28 + ladd * .1); { const n = svardniva(data.smitt); if (n > 1) sken(hx + G.dir * 14, G.hy + 34, 24, n > 2 ? '#5fd9f5' : '#ff8b3d', .4); ritaPose(L, pose, X(hx), Y(G.hy), G.dir, false, n); }
  const h = handelse(); if (h?.typ === 'fiende' && ['tank', 'anim'].includes(G.lage) && !(G.anim?.ok && G.anim.gjort)) skoldar(h, X, Y);
  for (const q of G.bitar) P(X(q.x), Y(q.y), q.s, q.s, q.f); for (const q of G.fx) ritaFx(L, q.f, X(q.x), Y(q.y)); G.liv.fram(vy);
  if (G.ring) { const r = 4 + G.ring.t * 22; L.strokeStyle = '#ffe9a8'; L.globalAlpha = 1 - G.ring.t * 2; L.beginPath(); L.ellipse(X(G.ring.x) + .5, Y(hojd(G.ring.x)) + 1, r, r * .35, 0, 0, 7); L.stroke(); L.globalAlpha = 1; }
  ctx.imageSmoothingEnabled = false; ctx.drawImage(lag, 0, 0, VW * S, VH * S); skrift(h, cam);
}
// Knepen i bilden. Mossglimten blir två små (den andra väntar bakom), krabban håller en runa i klon, larven visar tre hål eller den låsta runan.
const vantar = h => h.slag[1]?.knep?.typ === 'del' && h.slag[1].knep.nr === 1, delplats = h => { const u = stilla ? 1 : Math.min(1, h.delt / .45), e = 1 - (1 - u) ** 2; return vantar(h) ? [16 - 16 * e, 16 + 21 * e] : [h.slag[0]?.knep?.nr ? 37 - 37 * e : 0, 0]; };
function litenSlem(x, y, t) {
  const f = stilla ? 0 : (t % 1.6) / 1.6, u = f > .6 ? (f - .6) / .4 : 0, upp = Math.round(Math.sin(u * Math.PI) * 6), H = u ? 15 : f > .48 ? 12 : 14, W = 230 / H, P = (a, b, w, h, c) => { L.fillStyle = c; L.fillRect(x + a, y - upp - b, w, h); }; L.fillStyle = '#1f8f4f'; L.fillRect(x - 10, y - 1, 20, 1);
  for (let k = -1; k <= H; k++) { const v = Math.max(0, (k - H * .35) / (H * .65)), w = k < 0 ? 7 : Math.round(W / 2 * Math.sqrt(Math.max(0, 1 - v * v))); if (k === H) { P(-3, k + 1, 6, 1, '#061412'); break; } P(-w - 1, k + 1, 2 * w + 2, 1, '#061412'); if (k < 0) continue; P(-w, k + 1, 2 * w, 1, k < 2 ? '#a6f06a' : k > H * .75 ? '#47c752' : '#1f8f4f'); P(-w + 1, k + 1, Math.max(0, 2 * w - 4), 1, k < 1 ? '#a6f06a' : '#47c752'); }
  P(-5, H - 2, 2, 1, '#f0ffd2'); P(-6, H - 3, 1, 2, '#f0ffd2'); for (const e of [-4, 2]) { P(e, 9, 2, 4, '#061412'); P(e, 9, 1, 1, '#f0ffd2'); } P(-1, 5, 2, 1, '#0b2f2b');
}
function knepbild(h) { // den fasthållna runan: var den ritas och vad som står på den
  const k = G.upp.knep, i = hallen(G.upp) >= 0 ? k.i : last(G.upp)[0]; if (i === undefined) return null; const s = G.upp.tiles[i].label, klo = k.typ === 'klo', w = Math.max(17, s.length * 6 + 3); return { s, x: h.x - (klo ? 24 - (w - 17 >> 1) : 0) + (G.nyp && !stilla ? Math.round(Math.sin(G.nyp * 50) * 2) : 0), y: hojd(h.x) + (klo ? 35 : 43), w, klo };
}
function skoldar(h, X, Y) {
  const y = hojd(h.x) + hog(h) + 40, vant = vantar(h); if (vant) { L.globalAlpha = .75; skold(L, X(h.x) + 37, Y(y), G.upp.op === 'cool'); L.globalAlpha = 1; } skold(L, X(h.x), Y(y), G.upp.op === 'cool');
  const b = knepbild(h), R = (x, y, w, h, f) => { L.fillStyle = f; L.fillRect(x, y, w, h); };
  if (b) { const x = X(b.x) - (b.w >> 1), t = Y(b.y); R(x - 1, t - 1, b.w + 2, 16, '#100c18'); R(x, t, b.w, 14, b.klo ? '#69768f' : '#6a4fb0'); R(x, t, b.w, 1, b.klo ? '#aeb9cc' : '#b59cf0'); R(x, t + 12, b.w, 2, b.klo ? '#3f4a60' : '#3d2b73'); }
  if (G.upp.knep?.typ === 'tre') for (let i = 0; i < 3; i++) { const x = X(h.x) - 17 + i * 12, t = Y(y) + 34, p = i < G.val.length; R(x, t, 10, 10, '#100c18'); R(x + 1, t + 1, 8, 8, '#8d6df0'); R(x + 2, t + 2, 6, 6, p ? '#ffc14d' : '#1b1430'); if (p) R(x + 3, t + 3, 2, 2, '#fff0c0'); }
  for (let i = vant ? 2 : 1; i < h.slag.length; i++) { const x = X(h.x) + (vant ? -32 : 24), Yy = Y(y) + 2 + (i - (vant ? 2 : 1)) * 11; L.fillStyle = '#100c18'; L.fillRect(x - 1, Yy - 1, 9, 9); L.fillStyle = '#c7d1de'; L.fillRect(x, Yy, 7, 5); L.fillRect(x + 1, Yy + 5, 5, 1); L.fillRect(x + 2, Yy + 6, 3, 1); L.fillStyle = '#3f4c68'; L.fillRect(x + 1, Yy + 1, 5, 3); } }
// det enda som inte är pixlar: talen, i läsbart typsnitt
function skrift(h, cam) {
  const T = (s, x, y, st, f = '#fff', k = '#100c18') => { ctx.font = `700 ${st * S}px "Baloo 2",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = S * 2; ctx.strokeStyle = k; ctx.strokeText(s, x * S, y * S); ctx.fillStyle = f; ctx.fillText(s, x * S, y * S); }, Y = y => GY - y;
  if (G.lage === 'ga' && h) { // en studsande pil: över målet, eller i kanten om det är utanför bilden
    const mx = h.typ === 'bro' ? (G.b.hal[0] + G.b.hal[1]) / 2 : h.x, x = mx - cam, ut = x > VW - 14 || x < 14, st = stilla ? 0 : Math.sin(G.t * 5) * 2, px = ut ? (x < 14 ? 13 : VW - 13) : x, py = ut ? GY - 62 : Y(hojd(mx) + ({ gruva: 96, fyr: 128, vaktare: 92 }[h.art] || 60)) + st; ctx.save(); ctx.translate((px + (ut ? st : 0)) * S, py * S); if (ut) ctx.rotate(x < 14 ? Math.PI / 2 : -Math.PI / 2); ctx.beginPath(); for (const [i, p] of [[-4, -9], [4, -9], [4, -1], [9, -1], [0, 9], [-9, -1], [-4, -1]].entries()) ctx[i ? 'lineTo' : 'moveTo'](p[0] * S, p[1] * S); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = S * 2.5; ctx.strokeStyle = '#100c18'; ctx.stroke(); ctx.fillStyle = '#ffc14d'; ctx.fill(); ctx.restore();
    if (!G.rort && G.n === 0) T('Tryck dit du vill gå', VW / 2, Math.max(16, VH * .16), Math.min(11, VW / 15), '#ffe9a8');
  }
  for (const q of G.pop) { ctx.globalAlpha = Math.min(1, (1.2 - q.t) * 2); T(`🔥${q.s}`, Math.max(20, Math.min(VW - 20, q.x - cam)), Y(q.y + q.t * 18), 14, '#ffe9a8'); ctx.globalAlpha = 1; }
  if (!['tank', 'anim'].includes(G.lage) || !h) return; const t = G.upp;
  if (h.typ === 'fiende' && !(G.anim?.ok && G.anim.gjort)) T(t.skylt || t.label, Math.round(h.x - cam), Y(hojd(h.x) + hog(h) + 23), (t.skylt || t.label).length > 3 ? 11 : 17);
  if (h.typ === 'fiende' && !(G.anim?.ok && G.anim.gjort)) { const b = knepbild(h); if (b) T(b.s, Math.round(b.x - cam), Y(b.y) + 7, 11); if (vantar(h)) { const s = h.slag[1].skylt || h.slag[1].label; T(s, Math.round(h.x - cam) + 37, Y(hojd(h.x) + hog(h) + 23), s.length > 3 ? 11 : 15, '#d5dce0'); } }
  if (h.typ === 'bro' && !(G.anim?.ok && G.anim.gjort)) { const x = (G.b.hal[0] + G.b.hal[1]) / 2 - cam, y = Y(hojd(G.b.hal[0] - 1)); T(`${t.target} m`, x, y - 24, 14); ctx.fillStyle = '#ffe9a8'; ctx.fillRect((G.b.hal[0] - cam) * S, (y - 12) * S, (G.b.hal[1] - G.b.hal[0]) * S, S); for (const q of G.b.hal) ctx.fillRect((q - cam - .5) * S, (y - 15) * S, S, 7 * S); }
}
function snurra(t) { if (!G) return; const dt = sist ? Math.min(.05, (t - sist) / 1000) : 0; sist = t; for (let i = 0; i < FART && G; i++) steg(dt); if (!G) return; rita(); raf = requestAnimationFrame(snurra); }

window.GlodNy = { klar: true, borja, state: () => G && ({ bana: G.n, lage: G.lage, x: G.hx, y: G.hy, i: G.i, antal: G.hand.length, upp: G.upp && { ...G.upp }, val: [...(G.val || [])], tips: G.tips, fel: G.fel, glod: G.glod, bonus: G.bonus, kraft: { ...G.kraft }, nytt: G.nytt, art: handelse()?.art, slag: handelse()?.slag?.length, fynd: G.liv.fynd.map(f => ({ typ: f.typ, x: f.x, y: f.y + f.h / 2, n: f.n, tagen: f.tagen })), tagna: G.gn.filter((g, i) => G.tagna.has(i)).map(g => g.x) }), skarm: (x, y) => { const r = cv.getBoundingClientRect(); return { x: r.left + (x - G.cam) * S / dpr, y: r.top + (GY - hojd(x) - y) * S / dpr }; }, losning: () => { const t = G.upp; return solutions(t).find(p => nyckel(t, p) !== t.minns)?.filter(i => !last(t).includes(i)); }, data: () => structuredClone(data) };
document.fonts?.load('700 20px "Baloo 2"'); meny();

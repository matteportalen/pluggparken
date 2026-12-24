// Matten i Smid ditt hugg: uppgifter där eleven bygger ett tal av runor. Ingen DOM här, så att den kan testas för sig.
// En uppgift: {op, target, start, unit, label, tiles:[{v,label}], krav}
//   add  runorna läggs ihop till target          grp  runor "5 · 6" och "2 · 6" läggs ihop till "7 · 6" (v = antal grupper)
//   cool runorna dras från start till target     mul  två runor multipliceras till target
// Fiendens knep, t.knep: {typ:'klo', i} krabban håller runa i · {typ:'tre'} larven vill ha exakt tre runor · {typ:'las', i} larven har låst
//   faktorn i · {typ:'dela', delar:[t, t]} sköldarna när mossglimten delat sig · {typ:'del', nr, hel, delar} en av dem
export const MODES = ['plus', 'hundra', 'tabell', 'stor'];
const NAMN = { 2: 'tvåor', 3: 'treor', 4: 'fyror', 5: 'femmor', 6: 'sexor', 7: 'sjuor', 8: 'åttor', 9: 'nior', 10: 'tior' };
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[R(0, a.length - 1)];
const blanda = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const sum = a => a.reduce((x, y) => x + y, 0);

// alla sätt att lösa uppgiften, som listor med runornas platser
export function solutions(t) {
  const ut = [], n = t.tiles.length;
  for (let m = 1; m < 1 << n; m++) { const p = []; for (let i = 0; i < n; i++) if (m >> i & 1) p.push(i); if (ratt(t, p)) ut.push(p); }
  return ut;
}
export const nyckel = (t, p) => p.map(i => t.tiles[i].v).sort((a, b) => b - a).join('|');
const varde = (t, p) => { const v = p.map(i => t.tiles[i].v); return t.op === 'mul' ? v[0] * v[1] : t.op === 'cool' ? t.start - sum(v) : sum(v); };
export const antal = t => t.op === 'mul' ? 2 : t.knep?.typ === 'tre' ? 3 : 0; // så många runor måste det vara, 0 = valfritt
export const hallen = t => t.knep?.typ === 'klo' && !t.knep.slappt ? t.knep.i : -1; // runan som krabban håller
export const last = t => t.knep?.typ === 'las' ? [t.knep.i] : []; // runan som alltid ligger i svärdet
const ratt = (t, p) => (!antal(t) || p.length === antal(t)) && !p.includes(hallen(t)) && last(t).every(i => p.includes(i)) && varde(t, p) === t.target;

export function visa(t, p) {
  const v = p.map(i => t.tiles[i].v);
  return t.op === 'cool' ? [t.start, ...v].join(' − ') : t.op === 'mul' ? v.join(' · ') : t.op === 'grp' ? p.map(i => t.tiles[i].label).join(' + ') : v.join(' + ');
}
export function prova(t, p) {
  if (t.op === 'mul' && p.length !== 2) return { ok: false, tom: true, text: 'Välj två runor.' };
  if (antal(t) && p.length !== antal(t)) return { ok: false, tom: true, text: 'Larven vill ha exakt tre runor.' };
  const s = varde(t, p), d = t.target - s, ut = visa(t, p);
  if (!d) {
    if (t.minns && t.minns === nyckel(t, p)) return { ok: false, upprepning: true, s, d, text: `Rätt tal, men väktaren minns ${ut}. Hitta ett annat sätt!` };
    return { ok: true, s, d, text: t.op === 'grp' ? `${ut} = ${t.label} = ${t.target * t.unit}` : `${ut} = ${t.target}` };
  }
  if (t.op === 'cool') return { ok: false, s, d, text: s < 0 ? `Du tog bort för mycket. Svärdet har bara ${t.start}.` : d < 0 ? `${ut} = ${s}. Ta bort ${-d} till.` : `${ut} = ${s}. Du tog bort ${d} för mycket.` };
  if (t.op === 'grp') { const k = n => `${n} ${n === 1 ? NAMN[t.unit].replace(/or$/, 'a') : NAMN[t.unit]}`; return { ok: false, s, d, text: `Du har ${k(s)}. ${d > 0 ? `Det fattas ${k(d)}.` : `Det är ${k(-d)} för mycket.`}` }; }
  const lik = p.length > 1 ? `${ut} = ${s}.` : `Du har ${s}.`;
  return { ok: false, s, d, text: `${lik} ${d > 0 ? `Det fattas ${d}.` : `Det är ${-d} för mycket.`}` };
}

const bygg = (op, target, tal, extra = {}) => ({ op, target, tiles: blanda(tal).map(v => ({ v, label: op === 'cool' ? '−' + v : op === 'grp' ? `${v} · ${extra.unit}` : String(v) })), label: String(target), ...extra, ...(op === 'grp' ? { skylt: String(target * extra.unit) } : {}) });
function fyll(tal, n, ny) { const a = [...tal]; let varv = 0; while (a.length < n && varv++ < 300) { const v = ny(); if (v > 0 && !a.includes(v)) a.push(v); } return a; }

function adderaPlus(latt, tvaSatt) {
  const target = latt ? R(6, 10) : R(11, 20), n = latt ? 4 : tvaSatt ? 6 : 5;
  const a = R(Math.max(1, target - 10), Math.min(10, target - 1)), tal = [a];
  let rest = target - a; if (!latt && rest > 4 && Math.random() < .5) { const b = R(1, rest - 1); tal.push(b, rest - b); } else tal.push(rest);
  return bygg('add', target, fyll(new Set(tal).size < tal.length ? [] : tal, n, () => R(1, latt ? Math.min(9, target - 1) : 10)));
}
function adderaHundra(latt, tvaSatt) {
  if (!latt && !tvaSatt && Math.random() < .7) { // tiotalsövergång: 38 + 27, med lockbeten som är tio fel
    const e = R(2, 9), f = R(10 - e, 9), x = R(1, 6), y = R(1, 8 - x), a = x * 10 + e, b = y * 10 + f; return bygg('add', a + b, a === b ? [a] : fyll([a, b], 5, () => pick([a + 10, a - 10, b + 10, b - 10, R(1, 9)])));
  }
  const tio = R(latt ? 2 : 3, 9) * 10, en = R(1, 9), target = tio + en, a = R(1, tio / 10 - 1) * 10, tal = latt || Math.random() < .5 ? [a, tio - a + en] : [a, tio - a, en];
  const n = latt ? 4 : tvaSatt ? 6 : 5;
  return bygg('add', target, fyll(new Set(tal).size < tal.length ? [] : tal, n, () => pick([R(1, 9), R(1, 9) * 10, target - R(1, 8) * 10, a + R(1, 9)])));
}
function kyl(mode) {
  const h = mode === 'hundra', start = h ? R(41, 99) : R(11, 20), bort = h ? R(12, start - 12) : R(3, Math.min(13, start - 3)), target = start - bort;
  const a = h ? (Math.floor(bort / 10) * 10 || R(1, bort - 1)) : R(1, bort - 1), tal = a === bort ? [a] : [a, bort - a];
  return bygg('cool', target, fyll(new Set(tal).size < tal.length ? [] : tal, 5, () => h ? pick([R(1, 9), R(1, 5) * 10]) : R(1, 9)), { start });
}
const tva = { tabell: [12, 18, 20, 24, 30, 40], stor: [18, 24, 30, 40] };
function multiplicera(mode, latt, tvaSatt) {
  if (tvaSatt) {
    const target = pick(tva[mode]), f = []; for (let i = 2; i <= 10; i++) if (target % i === 0 && target / i >= 2 && target / i <= 10) f.push(i);
    return bygg('mul', target, fyll(f.slice(0, 6), 6, () => R(2, 10)));
  }
  const a = mode === 'tabell' ? R(2, 5) : R(6, 10), b = latt ? R(2, 5) : R(3, 10);
  return bygg('mul', a * b, a === b ? (latt ? [a] : [a, ...fyll([a], 4, () => R(2, 10))]) : fyll([a, b], latt ? 4 : 5, () => R(2, 10)));
}
function grupper(mode) {
  const unit = mode === 'tabell' ? R(2, 5) : R(6, 9), target = R(6, 9), a = pick([5, 5, R(2, target - 1)]), b = target - a;
  return bygg('grp', target, a === b ? [a] : fyll([a, b], 5, () => R(1, 6)), { unit, label: `${target} · ${unit}`, grupp: NAMN[unit] });
}

// Knep: vilket som passar fienden, och uppgifter där knepet spelar roll men alltid går att klara utan kraftrunor.
const faktorer = m => m === 'tabell' || m === 'stor';
export const knepFor = (art, mode, slag) => art === 'krabba' ? 'klo' : art === 'slem' ? 'dela' : art === 'larv' ? (faktorer(mode) && slag !== 'kyl' ? 'las' : 'tre') : null;
export const utanKnep = t => ({ ...t, knep: undefined });
const bytt = (t, tal) => bygg(t.op, t.target, tal, t.op === 'cool' ? { start: t.start } : t.op === 'grp' ? { unit: t.unit, label: t.label, grupp: t.grupp } : {});
const annan = (t, mode) => t.op === 'grp' ? R(1, 6) : mode === 'hundra' ? pick([R(1, 9), R(1, 9) * 10]) : R(1, t.op === 'cool' ? 9 : 10);
function tvaVagar(t, mode) { // a + b + c blir talet, och a + b finns också som en egen runa: en väg med två runor och en med tre
  const h = t.op === 'cool' ? t.start - t.target : t.target, tio = Math.floor(h / 10) * 10, en = h - tio; let c = R(1, h - 1), a;
  if (mode !== 'hundra' || t.op === 'grp') a = R(1, h - c); else if (en && tio >= 30 && Math.random() < .6) { c = en; a = R(1, tio / 10 - 1) * 10; } else if (en > 2 && tio) { c = tio; a = R(1, en - 1); } else { c = Math.min(tio, h - 3); a = R(1, h - c - 1); }
  const b = h - a - c, tal = [a, b, c, a + b], max = mode === 'plus' && t.op !== 'grp' ? 10 : 99; return b > 0 && new Set(tal).size === 4 && tal.every(v => v <= max) ? bytt(t, fyll(tal, 5, () => annan(t, mode))) : null;
}
function delUppgift(t, mode, n, f) { // en mindre sköld med talet n, i samma räknesätt
  if (t.op === 'mul') { const p = [n / f, f]; return p[0] === p[1] ? null : bygg('mul', n, fyll(p, 5, () => R(2, 10))); }
  const start = t.op === 'cool' ? (mode === 'hundra' ? R(n + 12, 99) : R(n + 3, 20)) : 0, h = t.op === 'cool' ? start - n : n, tio = mode === 'hundra' && t.op !== 'grp' ? Math.floor((h - 1) / 10) * 10 : 0, a = tio || R(1, h - 1);
  return a === h - a ? null : bytt({ ...t, target: n, start, label: t.op === 'grp' ? `${n} · ${t.unit}` : String(n) }, fyll([a, h - a], 5, () => annan(t, mode)));
}
function delar(t, mode) { // talet delas i två: tiotal och ental när det går, annars två olika delar. Faktorn f är gemensam i multiplikation.
  let a, b, f = 1; const n = t.target;
  if (t.op === 'mul') { const [x, y] = solutions(t)[0].map(i => t.tiles[i].v), [p, q] = x > 4 && (y < 5 || Math.random() < .5) ? [x, y] : [y, x]; if (p < 5) return null; f = q; a = R(2, p - 2) * q; b = p * q - a; }
  else { if (n < 7) return null; const tio = Math.floor(n / 10) * 10; a = mode === 'hundra' && t.op !== 'grp' && n - tio > 2 ? tio : R(3, n - 3); b = n - a; }
  if (a === b) return null; if (a < b) [a, b] = [b, a];
  const ut = [a, b].map(v => { for (let i = 0; i < 60; i++) { const u = delUppgift(t, mode, v, f); if (u && haller(u, 5)) return { ...u, slag: t.slag }; } return null; }); if (!ut[0] || !ut[1]) return null;
  const namn = ut.map(u => u.label); return ut.map((u, nr) => ({ ...u, knep: { typ: 'del', nr, hel: t.label, delar: namn } }));
}
function medKnep(t, mode, typ) { // null om knepet inte går att använda på just den här uppgiften
  const alla = (u, i) => solutions({ ...u, knep: { typ: 'klo', i } }).length;
  if (typ === 'dela') { const d = delar(t, mode); return d && { ...t, knep: { typ, delar: d } }; }
  if (typ === 'las') return t.op === 'mul' ? { ...t, knep: { typ, i: pick(pick(solutions(t))) } } : null;
  const u = t.op === 'mul' ? t : tvaVagar(t, mode); if (!u || !haller(u, 5)) return null;
  if (typ === 'tre') { const v = { ...u, slag: t.slag, knep: { typ } }; return t.op !== 'mul' && solutions(v).length ? v : null; }
  const s = solutions(u), bra = u.tiles.map((_, i) => i).filter(i => s.some(p => p.includes(i)) && alla(u, i)); // utan runan försvinner ett sätt, men ett annat finns kvar
  return bra.length ? { ...u, slag: t.slag, knep: { typ, i: pick(bra) } } : null;
}
function haller(t, n, slag) { // rätt antal runor, minst en lösning, aldrig en ensam runa och inte för många sätt
  if (t.tiles.length !== n || t.tiles.some(x => x.v === t.target)) return false;
  const s = solutions(t), olika = new Set(s.map(p => nyckel(t, p))).size; return s.length > 0 && !s.some(p => p.length === 1) && (slag === 'tva' ? olika > 1 : olika < 6);
}

// slag: 'latt' (första uppgiften), 'vanlig', 'kyl' (gruvans nya sak), 'bro', 'tva' (två olika sätt). Slumpar tills uppgiften håller.
export function uppgift(mode, slag, inte = [], knep = null) {
  const mult = faktorer(mode), latt = slag === 'latt';
  for (let i = 0; i < 5000; i++) {
    const t = slag === 'kyl' ? (mult ? grupper(mode) : kyl(mode)) : mult ? multiplicera(mode, latt, slag === 'tva') : mode === 'hundra' ? adderaHundra(latt, slag === 'tva') : adderaPlus(latt, slag === 'tva');
    if (inte.includes(t.label) || !haller(t, latt ? 4 : slag === 'tva' ? 6 : 5, slag)) continue;
    if (knep && new Set(t.tiles.map(x => x.v)).size < t.tiles.length) continue; const u = knep ? medKnep({ ...t, slag }, mode, knep) : { ...t, slag }; if (u) return u;
  }
  throw Error('Ingen uppgift: ' + mode + ' ' + slag + ' ' + knep);
}
// Första gången ett knep dyker upp förklaras det med en kort mening.
export const NYTT = { klo: 'Nytt knep!', tre: 'Larven vill ha exakt tre runor!', las: 'Nytt knep!', del: 'Mossglimten delade sig!' };
export function fraga(t) {
  const k = t.knep, x = k && t.tiles[k.i]?.label;
  if (k?.typ === 'klo' && !k.slappt) return t.op === 'cool' ? `Svärdet har ${t.start}, men skölden är ${t.target}. Krabban håller ${x}. Ta bort andra runor så att det blir ${t.target}.` : t.op === 'grp' ? `Krabban håller ${x}. Bygg ${t.skylt} av ${t.grupp} utan den.` : t.op === 'mul' ? `Krabban håller ${x}. Välj två andra tal som blir ${t.target} när du multiplicerar dem.` : `Krabban håller ${x}. Välj andra runor som blir ${t.target} tillsammans.`;
  if (k?.typ === 'tre') return t.op === 'cool' ? `Svärdet har ${t.start}, men skölden är ${t.target}. Ta bort med exakt tre runor.` : t.op === 'grp' ? `Skölden är ${t.skylt}. Bygg ${t.skylt} av ${t.grupp} med exakt tre runor.` : `Skölden är ${t.target}. Välj exakt tre runor som blir ${t.target} tillsammans.`;
  if (k?.typ === 'las') return `Larven har låst ${x}. Vilket tal fattas? ${x} · ? = ${t.target}`;
  if (k?.typ === 'del') return (k.nr ? 'Nu den andra delen. ' : `${k.hel} = ${k.delar.join(' + ')}. `) + (t.op === 'cool' ? `Svärdet har ${t.start}. Ta bort så att det blir ${t.target}.` : t.op === 'grp' ? `Bygg ${t.skylt} av ${t.grupp}.` : t.op === 'mul' ? `Välj två tal som blir ${t.target} när du multiplicerar dem.` : `Välj runor som blir ${t.target} tillsammans.`);
  if (t.slag === 'bro') return t.op === 'mul' ? `Hålet är ${t.target} meter. Hur många plankor, och hur långa? Välj två tal.` : `Hålet är ${t.target} meter. Välj plankor som blir ${t.target} tillsammans.`;
  if (t.minns) return `Samma sköld igen, ${t.label}. Hitta ett annat sätt!`;
  if (t.op === 'cool') return `Svärdet har ${t.start}, men skölden är ${t.target}. Ta bort så att det blir ${t.target}.`;
  if (t.op === 'grp') return `Skölden är ${t.skylt}. Bygg ${t.skylt} av ${t.grupp}.`;
  if (t.op === 'mul') return `Skölden är ${t.target}. Välj två tal som blir ${t.target} när du multiplicerar dem.`;
  return `Skölden är ${t.target}. Välj runor som blir ${t.target} tillsammans.`;
}

// Kraftrunor från smedjan: ändrar en vald runa. d dubbelt, h hälften (bara jämna), e en till. kraft = {plats: 'd'|'h'|'e'}
export const KRAFT = { d: 'dubbelt', h: 'hälften', e: 'en till' };
export const kanKraft = (t, i, k) => i !== hallen(t) && !last(t).includes(i) && (k !== 'h' || t.tiles[i].v % 2 === 0); // inte på runor som fienden håller fast
export function medKraft(t, kraft = {}) { // samma uppgift, men med runornas nya värden: all rättning går på den
  return { ...t, tiles: t.tiles.map((x, i) => { const k = kraft[i]; if (!k || !kanKraft(t, i, k)) return x; const v = k === 'd' ? x.v * 2 : k === 'h' ? x.v / 2 : x.v + 1; return { v, label: t.op === 'cool' ? '−' + v : t.op === 'grp' ? `${v} · ${t.unit}` : String(v) }; }) };
}

// Matten i Smid ditt hugg: uppgifter där eleven bygger ett tal av runor. Ingen DOM här, så att den kan testas för sig.
// En uppgift: {op, target, start, unit, label, tiles:[{v,label}], krav}
//   add  runorna läggs ihop till target          grp  runor "5 · 6" och "2 · 6" läggs ihop till "7 · 6" (v = antal grupper)
//   cool runorna dras från start till target     mul  två runor multipliceras till target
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
const ratt = (t, p) => (t.op !== 'mul' || p.length === 2) && varde(t, p) === t.target;

export function visa(t, p) {
  const v = p.map(i => t.tiles[i].v);
  return t.op === 'cool' ? [t.start, ...v].join(' − ') : t.op === 'mul' ? v.join(' · ') : t.op === 'grp' ? p.map(i => t.tiles[i].label).join(' + ') : v.join(' + ');
}
export function prova(t, p) {
  if (t.op === 'mul' && p.length !== 2) return { ok: false, tom: true, text: 'Välj två runor.' };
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

const bygg = (op, target, tal, extra = {}) => ({ op, target, tiles: blanda(tal).map(v => ({ v, label: op === 'cool' ? '−' + v : op === 'grp' ? `${v} · ${extra.unit}` : String(v) })), label: String(target), ...extra });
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
  return bygg('grp', target, a === b ? [a] : fyll([a, b], 5, () => R(1, 6)), { unit, label: `${target} · ${unit}`, skylt: String(target * unit), grupp: NAMN[unit] });
}

// slag: 'latt' (första uppgiften), 'vanlig', 'kyl' (gruvans nya sak), 'bro', 'tva' (två olika sätt). Slumpar tills uppgiften håller.
export function uppgift(mode, slag, inte = []) {
  const mult = mode === 'tabell' || mode === 'stor', latt = slag === 'latt';
  for (let i = 0; i < 5000; i++) {
    const t = slag === 'kyl' ? (mult ? grupper(mode) : kyl(mode)) : mult ? multiplicera(mode, latt, slag === 'tva') : mode === 'hundra' ? adderaHundra(latt, slag === 'tva') : adderaPlus(latt, slag === 'tva');
    const antal = latt ? 4 : slag === 'tva' ? 6 : 5;
    if (t.tiles.length !== antal || inte.includes(t.label) || t.tiles.some(x => x.v === t.target)) continue;
    const s = solutions(t), olika = new Set(s.map(p => nyckel(t, p))); if (!s.length || s.some(p => p.length === 1)) continue;
    if (slag === 'tva' ? olika.size < 2 : olika.size > 5) continue;
    return { ...t, slag };
  }
  throw Error('Ingen uppgift: ' + mode + ' ' + slag);
}
export function fraga(t) {
  if (t.slag === 'bro') return t.op === 'mul' ? `Hålet är ${t.target} meter. Hur många plankor, och hur långa? Välj två tal.` : `Hålet är ${t.target} meter. Välj plankor som blir ${t.target} tillsammans.`;
  if (t.minns) return `Samma sköld igen, ${t.label}. Hitta ett annat sätt!`;
  if (t.op === 'cool') return `Svärdet har ${t.start}, men skölden är ${t.target}. Ta bort så att det blir ${t.target}.`;
  if (t.op === 'grp') return `Skölden är ${t.skylt}. Bygg ${t.skylt} av ${t.grupp}.`;
  if (t.op === 'mul') return `Skölden är ${t.target}. Välj två tal som blir ${t.target} när du multiplicerar dem.`;
  return `Skölden är ${t.target}. Välj runor som blir ${t.target} tillsammans.`;
}

// Kraftrunor från smedjan: ändrar en vald runa. d dubbelt, h hälften (bara jämna), e en till. kraft = {plats: 'd'|'h'|'e'}
export const KRAFT = { d: 'dubbelt', h: 'hälften', e: 'en till' };
export const kanKraft = (t, i, k) => k !== 'h' || t.tiles[i].v % 2 === 0;
export function medKraft(t, kraft = {}) { // samma uppgift, men med runornas nya värden: all rättning går på den
  return { ...t, tiles: t.tiles.map((x, i) => { const k = kraft[i]; if (!k || !kanKraft(t, i, k)) return x; const v = k === 'd' ? x.v * 2 : k === 'h' ? x.v / 2 : x.v + 1; return { v, label: t.op === 'cool' ? '−' + v : t.op === 'grp' ? `${v} · ${t.unit}` : String(v) }; }) };
}

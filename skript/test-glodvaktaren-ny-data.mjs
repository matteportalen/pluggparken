// Matten i Glödväktarens provversion: varje uppgift går att lösa, hjälptexten stämmer och ingen ensam runa är svaret.
import assert from 'node:assert/strict';
import { MODES, uppgift, solutions, nyckel, prova, fraga, medKraft, kanKraft, utanKnep, knepFor, antal, hallen, last, NYTT } from '../spel/glodvaktaren/ny/smid.js';
const ord = t => assert(!/undefined|NaN|×|\*/.test(t), t);
for (const mode of MODES) for (const slag of ['latt', 'vanlig', 'kyl', 'bro', 'tva']) {
  const mult = mode === 'tabell' || mode === 'stor', max = mode === 'plus' ? 20 : 100, mal = new Set();
  for (let i = 0; i < 1500; i++) {
    const t = uppgift(mode, slag), s = solutions(t), v = t.tiles.map(x => x.v); mal.add(t.label);
    assert(s.length, 'olöslig'); assert(new Set(v).size === v.length || (t.op === 'mul' && new Set(v).size === v.length - 1 && v.some((x, i) => v.indexOf(x) !== i && x * x === t.target)), 'dubbla runor'); assert(s.every(p => p.length > 1));
    assert(v.every(x => Number.isInteger(x) && x > 0)); if (!mult) assert(t.target > 0 && t.target <= max && (t.start || 0) <= max);
    assert.equal(t.op, slag === 'kyl' ? (mult ? 'grp' : 'cool') : mult ? 'mul' : 'add');
    if (t.op === 'mul') assert(mode === 'tabell' ? s.some(p => p.some(k => v[k] <= 5)) : slag === 'tva' || s.some(p => p.some(k => v[k] >= 6)));
    for (const p of s) { const r = prova(t, p); assert(r.ok); ord(r.text); } ord(fraga(t));
    if (slag === 'tva') { const t2 = { ...t, minns: nyckel(t, s[0]) }; assert(prova(t2, s[0]).upprepning); assert(s.some(p => prova(t2, p).ok), 'inget andra sätt'); ord(fraga(t2)); }
    for (const k of 'dhe') for (const i of [0, 1]) { // kraftrunor: rätt värde, rätt text och ingen halva av udda tal
      const m = medKraft(t, { [i]: k }), x = v[i]; assert.equal(kanKraft(t, i, k), k !== 'h' || x % 2 === 0); assert.equal(m.tiles[i].v, !kanKraft(t, i, k) ? x : k === 'd' ? 2 * x : k === 'h' ? x / 2 : x + 1);
      const r = prova(m, [0, 1]); ord(r.text); if (!r.ok) assert.equal(t.target - r.s, r.d); assert.equal(t.tiles[i].v, x, 'originalet ändras inte');
    }
    const p = [0, 1], r = prova(t, p); ord(r.text); assert.equal(r.ok, s.some(q => q.join() === '0,1'));
    if (!r.ok) assert.equal(t.target - r.s, r.d);
  }
  assert(mal.size >= 4, `för lite variation: ${mode} ${slag} ${mal.size}`);
}
// Knepen: alltid lösbara utan kraftrunor, och de gör skillnad
for (const mode of MODES) for (const slag of ['vanlig', 'kyl']) for (const typ of ['klo', 'tre', 'las', 'dela']) {
  const mult = mode === 'tabell' || mode === 'stor', mul = mult && slag === 'vanlig'; if (typ === 'las' ? !mul : typ === 'tre' && mul) continue; const mal = new Set(), max = mode === 'plus' ? 20 : 100;
  for (let i = 0; i < 400; i++) {
    const t = uppgift(mode, slag, [], typ), s = solutions(t), fri = utanKnep(t), alla = solutions(fri), v = t.tiles.map(x => x.v); mal.add(t.label); assert.equal(t.knep.typ, typ); assert.equal(t.slag, slag);
    const kolla = u => { const s = solutions(u); assert(s.length, 'olöslig'); assert.equal(u.tiles.length, 5); assert.equal(new Set(u.tiles.map(x => x.v)).size, 5); assert(u.tiles.every(x => Number.isInteger(x.v) && x.v > 0 && x.v < 100)); assert(s.every(p => p.length > 1)); for (const p of s) { const r = prova(u, p); assert(r.ok); ord(r.text); } ord(fraga(u)); assert(fraga(u).length < 100, fraga(u)); if (u.start) assert(u.target > 0 && u.start <= max); };
    kolla(t); kolla(fri); assert(alla.length >= s.length);
    if (typ === 'klo') { const h = hallen(t); assert(s.every(p => !p.includes(h))); assert(alla.some(p => p.includes(h)), 'krabban håller en runa som ingen saknar'); assert(!kanKraft(t, h, 'd')); const slappt = { ...t, knep: { ...t.knep, slappt: true } }; assert.equal(solutions(slappt).length, alla.length); assert.equal(hallen(slappt), -1); assert(!/Krabban/.test(fraga(slappt))); }
    if (typ === 'tre') { assert.equal(antal(t), 3); assert(s.every(p => p.length === 3)); assert(alla.some(p => p.length === 2), 'två runor hade räckt'); assert(prova(t, alla.find(p => p.length === 2)).tom); }
    if (typ === 'las') { const [l] = last(t); assert(s.every(p => p.includes(l) && p.length === 2)); assert(!kanKraft(t, l, 'e')); assert.equal(t.target % v[l], 0); }
    if (typ === 'dela') { const [a, b] = t.knep.delar; kolla(a); kolla(b); assert.equal(a.target + b.target, t.target); assert.equal(a.op, t.op); assert.notEqual(a.label, b.label); assert(fraga(a).startsWith(`${t.label} = ${a.label} + ${b.label}`)); if (t.unit) assert(a.unit === t.unit && b.unit === t.unit); if (mul) for (const u of [a, b]) assert(solutions(u).length); }
  }
  assert(mal.size >= 3, `för lite variation: ${mode} ${slag} ${typ} ${mal.size}`); console.log(mode, slag, typ, mal.size, 'olika tal, t.ex.', fraga(uppgift(mode, slag, [], typ)));
}
assert.equal(knepFor('vaktare', 'plus', 'tva'), null); assert.equal(knepFor('larv', 'stor', 'vanlig'), 'las'); assert.equal(knepFor('larv', 'stor', 'kyl'), 'tre'); assert.equal(knepFor('larv', 'plus', 'vanlig'), 'tre'); Object.values(NYTT).forEach(ord);
console.log('Uppgifterna i provversionen OK');

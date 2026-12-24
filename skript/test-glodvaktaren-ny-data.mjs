// Matten i Glödväktarens provversion: varje uppgift går att lösa, hjälptexten stämmer och ingen ensam runa är svaret.
import assert from 'node:assert/strict';
import { MODES, uppgift, solutions, nyckel, prova, fraga, medKraft, kanKraft } from '../spel/glodvaktaren/ny/smid.js';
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
console.log('Uppgifterna i provversionen OK');

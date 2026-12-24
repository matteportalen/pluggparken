// Fiendernas knep i Glödväktarens provversion, med riktiga tryck: krabban håller, larven kräver tre eller låser en runa, mossglimten delar sig.
//   node skript/test-glodvaktaren-ny-knep.cjs [mobil|liggande|dator] [räknesätt …]      SHOT=mapp sparar bilder
const { chromium } = require('playwright'), assert = require('node:assert/strict'), [form = 'mobil', ...ml] = process.argv.slice(2), modes = ml.length ? ml : ['plus', 'tabell'], shot = process.env.SHOT, KEY = 'pluggparken-glodvaktaren-ny-v1';
const F = { mobil: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, liggande: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, dator: { viewport: { width: 1280, height: 800 } } }[form], URL_ = (process.env.BASE_URL || 'http://127.0.0.1:8765') + '/spel/glodvaktaren/ny/?fart=4';
const stopp = setTimeout(() => { console.error('Tog för lång tid'); process.exit(2); }, 110000), st = p => p.evaluate(() => GlodNy.state()), text = p => p.locator('.fr p').textContent();
async function bana(b, mode, n) {
  const c = await b.newContext({ ...F, reducedMotion: n === 2 ? 'reduce' : 'no-preference' }), p = await c.newPage(), fel = [], sedda = new Set(); p.on('pageerror', e => fel.push(e.message)); p.setDefaultTimeout(10000);
  await p.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [KEY, JSON.stringify({ mode, stars: {}, gnistor: 0, smitt: ['d', 'e'] })]); await p.goto(URL_); await p.waitForFunction(() => window.GlodNy?.klar); await p.click(`[data-b="${n}"]`); await p.waitForFunction(() => GlodNy.state());
  const bild = x => shot && p.screenshot({ path: `${shot}/knep-${form}-${mode}-${n + 1}-${x}.png` }), r = (i, force = false) => p.click(`[data-r="${i}"]`, { force }), hojd = () => p.evaluate(() => document.querySelector('#duk').getBoundingClientRect().height);
  const hugg = async () => { await p.click('#hugg'); await p.waitForFunction(() => GlodNy.state().lage !== 'tank'); await p.waitForFunction(() => GlodNy.state().lage !== 'anim'); };
  const val = (s, ratt) => { const { tiles, op, target, start, knep: k } = s.upp, krav = op === 'mul' ? 2 : k?.typ === 'tre' ? 3 : 0; for (let m = 1; m < 32; m++) { const q = [0, 1, 2, 3, 4].filter(i => m >> i & 1), v = q.map(i => tiles[i].v), x = op === 'mul' ? v[0] * v[1] : op === 'cool' ? start - v.reduce((a, b) => a + b) : v.reduce((a, b) => a + b); if (q.length > 1 && (!krav || q.length === krav) && (k?.typ !== 'klo' || k.slappt || !q.includes(k.i)) && (k?.typ !== 'las' || q.includes(k.i)) && (x === target) === ratt) return q; } };
  for (const slut = Date.now() + 90000; Date.now() < slut;) {
    const s = await st(p); if (s.lage === 'klar') break; if (s.lage === 'prat') { await p.click('#ok'); continue; } if (s.lage === 'ga') { const q = await p.locator('#varld').boundingBox(); await p.mouse.click(q.x + q.width * .9, q.y + q.height * .72); await p.waitForTimeout(150); continue; } if (s.lage !== 'tank') { await p.waitForTimeout(80); continue; }
    const extra = s.val.filter(i => s.upp.knep?.typ !== 'las' || i !== s.upp.knep.i); if (extra.length) { await p.click(`[data-av="${extra[0]}"]`); continue; } // gå-trycket kan ha landat på en runa när bänken fälldes ut
    const k = s.upp.knep, typ = k?.typ, ny = typ && !sedda.has(typ + (k.nr ?? '')); if (typ) sedda.add(typ + (k.nr ?? ''));
    if (ny) {
      const h = await hojd(); if (typ !== 'dela' && !k.nr) { assert(s.nytt && (await text(p)).startsWith(s.nytt), 'knepet förklaras första gången'); assert((await p.evaluate(() => GlodNy.data())).sett.includes(typ)); } await p.waitForTimeout(500); await bild(typ + (k.nr ?? ''));
      if (typ === 'klo') {
        await r(k.i, true); let e = await st(p); assert.deepEqual([e.val, e.fel], [[], s.fel], 'att trycka på krabbans runa är inget fel'); assert.match(await text(p), /Krabban håller/); assert.equal(await p.locator('.fr.fel').count(), 0); await bild('klo-tryck');
        await p.click(`[data-k=d]`); await r(k.i, true); assert.deepEqual((await st(p)).kraft, {}); await p.click(`[data-k=d]`);
        for (let m = 0; m < 2; m++) { for (const i of val(s, false)) await r(i); assert(!(await st(p)).upp.knep.slappt); await hugg(); if (!m) for (const i of (await st(p)).val) await p.click(`[data-av="${i}"]`); assert.equal(await hojd(), h, 'bilden hoppar inte'); }
        e = await st(p); assert(e.upp.knep.slappt); assert.equal(e.upp.label, s.upp.label); assert.match(await text(p), /Krabban släpper/); assert.equal(await p.locator('.halls').count(), 0); await bild('klo-slappt'); for (const i of e.val) await p.click(`[data-av="${i}"]`); await r(k.i); assert.deepEqual((await st(p)).val, [k.i]); await p.click(`[data-av="${k.i}"]`);
      }
      if (typ === 'tre') { const q = val(s, false); await r(q[0]); await r(q[1]); assert(await p.locator('#hugg').isDisabled(), 'två runor räcker inte'); await r(q[2]); await bild('tre-valda'); await r([0, 1, 2, 3, 4].find(i => !q.includes(i))); assert.equal((await st(p)).val.length, 3); for (const i of q) await p.click(`[data-av="${i}"]`); }
      if (typ === 'las') { assert.deepEqual(s.val, [k.i]); assert.equal(await p.locator(`[data-av="${k.i}"]`).count(), 0); await p.keyboard.press('Backspace'); await p.keyboard.press(String(k.i + 1)); assert.deepEqual((await st(p)).val, [k.i]); await p.click('[data-k=d]'); assert.deepEqual((await st(p)).kraft, {}, 'kraftrunan rör inte den låsta'); await p.click('[data-k=d]'); }
      assert.equal(await hojd(), h);
    } else if (typ) assert.equal(s.nytt, '', 'förklaras bara en gång');
    // lös resten med bara 💡, så att tipsen klarar knepen
    if (typ && ny) { for (let v = 0; v < 6; v++) { let e = await st(p); if (val(e, true) && await p.evaluate(async () => { const m = await import('./smid.js'), s = GlodNy.state(); return m.solutions(s.upp).some(q => q.length === s.val.length && q.every(i => s.val.includes(i))); })) break; if (e.tips === null) { await p.click('#hjalp'); e = await st(p); } assert(Number.isInteger(e.tips), 'tipset pekar på en runa'); await r(e.tips); } if (typ === 'tre') await bild('tre-klar'); }
    else for (const i of await p.evaluate(() => GlodNy.losning())) await r(i);
    const forut = s.slag; await hugg(); const e = await st(p);
    if (typ === 'dela') { assert.equal(e.slag, forut); assert.deepEqual([e.upp.knep.typ, e.upp.label], ['del', k.delar[0].label]); assert.equal(e.upp.target + k.delar[1].target, s.upp.target); await p.waitForTimeout(80); await bild('delar-sig'); }
    if (typ === 'del' && !k.nr) assert.equal(e.upp.label, k.delar[1]); if (typ === 'klo' && e.lage === 'tank') assert(e.upp.knep?.typ !== 'klo', 'krabban släpper efter ett rätt hugg');
  }
  const s = await st(p); assert.equal(s.lage, 'klar'); assert.deepEqual(fel, []); await p.reload(); await p.waitForFunction(() => window.GlodNy?.klar); assert.deepEqual((await p.evaluate(() => GlodNy.data())).sett.length, 2); await c.close(); console.log(form, mode, 'bana', n + 1, 'knep OK:', [...sedda].join(' '));
}
(async () => { const b = await chromium.launch(); try { for (const m of modes) await Promise.all([0, 1, 2].map(n => bana(b, m, n))); } finally { clearTimeout(stopp); await b.close(); } })().catch(e => { console.error(e); process.exit(1); });

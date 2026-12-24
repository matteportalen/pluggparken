// Spelar Glödväktarens provversion med riktiga tryck. Alla banor och räknesätt körs samtidigt, en del per process:
//   node skript/test-glodvaktaren-ny.cjs [mobil|dator|liggande] [räknesätt …]      SHOT=mapp sparar bilder
const { chromium } = require('playwright'), assert = require('node:assert/strict');
const [form = 'mobil', ...ml] = process.argv.slice(2), modes = ml.length ? ml : ['plus', 'hundra', 'tabell', 'stor'], shot = process.env.SHOT, URL_ = (process.env.BASE_URL || 'http://127.0.0.1:8765') + '/spel/glodvaktaren/ny/?fart=3';
const F = { mobil: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }, liggande: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, dator: { viewport: { width: 1280, height: 800 } } }[form];
const st = p => p.evaluate(() => GlodNy.state()), stopp = setTimeout(() => { console.error('Tog för lång tid'); process.exit(2); }, 170000);
async function bana(b, mode, n) {
  const c = await b.newContext(F), p = await c.newPage(), fel = []; p.setDefaultTimeout(15000); p.on('pageerror', e => fel.push(e.message)); let nr = 0; const bild = async x => shot && await p.screenshot({ path: `${shot}/${form}-${mode}-${n + 1}-${String(nr++).padStart(2, '0')}-${x}.png` });
  const gammal = JSON.stringify({ mode: 'tabell', stars: { plus: 3 } }); await p.addInitScript(([g]) => { if (!localStorage.getItem('mattespel-glodvaktaren-v1')) localStorage.setItem('mattespel-glodvaktaren-v1', g); }, [gammal]);
  await p.goto(URL_); await p.waitForFunction(() => window.GlodNy?.klar); assert.equal((await p.evaluate(() => GlodNy.data())).mode, 'tabell', 'tar över räknesättet från spelet'); await p.click(`[data-m=${mode}]`); if (!n) await bild('start');
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.click(`[data-b="${n}"]`); await p.waitForFunction(() => GlodNy.state()); await p.waitForTimeout(500); await bild('ga');
  let hoppat = false, missat = 0, forra = ''; const slut = Date.now() + 150000;
  while (Date.now() < slut) {
    const s = await st(p); if (s.lage === 'klar') break;
    if (n === 2 && s.i === 1 && form !== 'dator' && !hoppat) { hoppat = true; await p.waitForTimeout(500); const q = await p.evaluate(() => GlodNy.skarm(235, 66)); await p.touchscreen.tap(q.x, q.y); await p.waitForFunction(() => GlodNy.state().tagna.includes(235), null, { timeout: 6000 }); continue; }
    if (s.lage === 'ga') { const r = await p.locator('#varld').boundingBox(), x = r.x + r.width * .9, y = r.y + r.height * .72; if (form === 'dator') { await p.keyboard.down('ArrowRight'); await p.waitForFunction(() => GlodNy.state().lage !== 'ga', null, { timeout: 20000 }); await p.keyboard.up('ArrowRight'); } else { await p.touchscreen.tap(x, y); await p.waitForTimeout(250); } }
    else if (s.lage === 'prat') { await bild('prat'); await p.click('#ok'); }
    else if (s.lage === 'tank') {
      const typ = s.upp.slag + s.i, over = await p.evaluate(() => { const B = document.querySelector('#bank').getBoundingClientRect(), D = document.querySelector('#duk').getBoundingClientRect(), k = [...document.querySelectorAll('#bank button')].filter(b => !b.classList.contains('vald')).map(b => b.getBoundingClientRect()); return { ute: B.bottom > innerHeight + 1 || k.some(r => r.bottom > innerHeight + 1 || r.right > innerWidth + 1), liten: k.some(r => r.width < 48 || r.height < 42), duk: D.height, hojd: B.height, krock: !(B.top >= D.bottom - 1 || B.left >= D.right - 1) }; });
      assert(!over.ute && !over.liten && !over.krock && over.duk > 180, 'layout ' + JSON.stringify(over)); if (typ !== forra) { await p.waitForTimeout(500); await bild(s.upp.slag); }
      const ratt = await p.evaluate(() => GlodNy.losning()); assert(ratt, 'uppgiften går att lösa');
      if (missat < 2 && typ !== forra) { // först fel med flit: förklaring, ingen straffruta, runorna ligger kvar
        const cand = [[0, 1], [0, 2], [1, 2], [0, 3]]; const f = await p.evaluate(c => { const t = GlodNy.state().upp, v = p => { const a = p.map(i => t.tiles[i].v); return t.op === 'mul' ? a[0] * a[1] : t.op === 'cool' ? t.start - a[0] - a[1] : a[0] + a[1]; }; return c.find(p => v(p) !== t.target); }, cand);
        for (const i of f) await p.click(`[data-r="${i}"]`); await p.click('#hugg'); await p.waitForFunction(() => GlodNy.state().lage === 'tank'); const e = await st(p); assert.equal(e.fel, s.fel + 1); assert.equal(e.upp.label, s.upp.label); assert.match(await p.locator('.fr p').textContent(), /fattas|för mycket|Ta bort|bara/); assert(Math.abs(await p.evaluate(() => document.querySelector('#duk').getBoundingClientRect().height) - over.duk) < 2, 'bilden får inte hoppa när hjälpen visas'); await bild('fel'); for (const i of f) await p.click(`[data-av="${i}"]`); missat++; forra = typ; continue;
      }
      if (s.upp.minns) { // väktaren godtar inte samma uppdelning igen, och det räknas inte som miss
        const samma = s.upp.minns.split('|').map(v => s.upp.tiles.findIndex(x => x.v === +v)); for (const i of samma) await p.click(`[data-r="${i}"]`); await p.click('#hugg'); await p.waitForFunction(() => GlodNy.state().lage === 'tank'); assert.match(await p.locator('.fr p').textContent(), /minns/); const e = await st(p); assert.equal(e.fel, s.fel); assert.equal(e.slag, s.slag); await bild('minns');
      }
      forra = typ; if (form === 'dator') { for (const i of ratt) await p.keyboard.press(String(i + 1)); await p.keyboard.press('Enter'); } else { for (const i of ratt) await p.click(`[data-r="${i}"]`); await p.click('#hugg'); }
      await p.waitForFunction(() => GlodNy.state().lage !== 'tank'); await p.waitForTimeout(120); if (nr < 14) await bild('hugg'); await p.waitForFunction(() => GlodNy.state().lage !== 'anim');
    } else await p.waitForTimeout(150);
  }
  const s = await st(p); assert.equal(s.lage, 'klar', 'banan går att klara: ' + JSON.stringify(s)); assert.equal(s.fel, 2); await p.waitForTimeout(700); await bild('klar'); const d = await p.evaluate(() => GlodNy.data()); assert.equal(d.stars[mode][n], 2);
  assert.equal(await p.evaluate(() => localStorage.getItem('mattespel-glodvaktaren-v1')), gammal, 'det gamla spelets framsteg är orörda'); await p.locator('#slut button').last().click(); await p.waitForFunction(() => !GlodNy.state() || GlodNy.state().lage === 'ga'); assert.deepEqual(fel, []); await c.close(); console.log(`${form} ${mode} bana ${n + 1} OK, gnistor ${s.glod}`);
}
(async () => { const b = await chromium.launch(); try { for (const m of modes) await Promise.all([0, 1, 2].map(n => bana(b, m, n))); } finally { clearTimeout(stopp); await b.close(); } })().catch(e => { console.error(e); process.exit(1); });

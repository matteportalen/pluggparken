// Glödväktaren på sajten: kortet i Spelhörnan, gamla adressen, stjärnor från både gamla och nya spelet, och kontots sammanslagning.
const { chromium } = require('playwright'), assert = require('node:assert/strict'), BAS = process.env.BASE_URL || 'http://127.0.0.1:8765', GAMMAL = 'mattespel-glodvaktaren-v1', NY = 'pluggparken-glodvaktaren-ny-v1';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 900 } }), fel = []; p.on('pageerror', e => fel.push(e.message)); p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(BAS)) fel.push(r.url()); });
  try {
    await p.goto(BAS + '/spel/'); const kort = p.locator('a[href="glodvaktaren/"]'); assert.equal(await kort.count(), 1); await kort.click(); await p.waitForFunction(() => window.GlodNy?.klar); await p.click('.topp a'); await p.waitForURL(/\/spel\/$/);
    await p.goto(BAS + '/spel/glodvaktaren/ny/'); await p.waitForFunction(() => window.GlodNy?.klar); assert(p.url().endsWith('/spel/glodvaktaren/'));
    const nu = () => p.evaluate(() => MPStjarnor()), start = async () => { await p.goto(BAS + '/'); await p.waitForFunction(() => window.MPStjarnor); return [await nu(), Number(await p.textContent('#sStars'))]; };
    assert.deepEqual(await start(), [0, 0]); await p.evaluate(([g, n]) => { localStorage.setItem(g, JSON.stringify({ mode: 'hundra', stars: { plus: 3, tabell: 2 }, campaigns: {} })); localStorage.setItem(n, JSON.stringify({ mode: 'plus', stars: { plus: { 0: 3, 1: 1 }, stor: { 2: 2 } }, gnistor: 9, smitt: ['d'], sett: ['klo'] })); }, [GAMMAL, NY]);
    assert.deepEqual(await start(), [11, 11], 'gamla 5 + nya 6 stjärnor, lika i sidhuvudet och på startsidan'); assert.equal(await p.evaluate(() => MPStjarnorFor('glodvaktaren')), 11);
    const m = await p.evaluate(n => { const s = o => ({ [n]: JSON.stringify(o) }); return { ut: JSON.parse(MPKonto.merge(s({ mode: 'plus', stars: { plus: { 0: 3, 1: 1 } }, gnistor: 4, smitt: ['d', 's2'], sett: ['klo'] }), s({ mode: 'stor', stars: { plus: { 0: 1, 1: 2 }, stor: { 2: 2 } }, gnistor: 9, smitt: ['h'], sett: ['tre'] }))[n]), med: MPKonto.PKEYS.includes(n) }; }, NY);
    assert(m.med); assert.deepEqual(m.ut, { mode: 'plus', stars: { plus: { 0: 3, 1: 2 }, stor: { 2: 2 } }, gnistor: 9, smitt: ['d', 's2', 'h'], sett: ['klo', 'tre'] }); assert.deepEqual(fel, []); console.log('Glödväktaren på sajten OK');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });

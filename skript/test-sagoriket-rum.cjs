// Hemliga källaren (sex världar) och Stjärndimensionen (tolv): rummen startar och ritas utan fel, kistan står på golvet och öppnas, alla mynt och juveler går att ta och ligger fritt,
// en testspelare tar sig till portalen i källaren, och man kommer tillbaka till sin bana med rätt bakgrund. SHOT_DIR=mapp sparar bilder.
const { chromium } = require('playwright'), assert = require('node:assert/strict'), BAS = process.env.BASE_URL || 'http://127.0.0.1:8765', UT = process.env.SHOT_DIR;
const jobb = [...['skog', 'oken', 'is', 'spok', 'djungel', 'uppfinn'].map(v => ['kallare', v]), ...['skog', 'oken', 'is', 'moln', 'spok', 'jul', 'rymd', 'godis', 'nyar', 'djungel', 'uppfinn', 'malar'].map(v => ['stjarna', v])];
(async () => {
  const b = await chromium.launch(), fel = [];
  const kor = async () => { while (jobb.length) { const [typ, v] = jobb.shift(), mobil = jobb.length % 3 === 0, p = await b.newPage({ viewport: mobil ? { width: 390, height: 844 } : { width: 1000, height: 600 } });
    p.on('pageerror', e => fel.push(typ + ' ' + v + ': ' + e.stack)); await p.goto(BAS + `/spel/sagoriket/?${typ}=${v}`); await p.waitForFunction(() => window.MPSaga && MPSaga.lv() && MPSaga.lv().rum); await p.waitForTimeout(300);
    const r = await p.evaluate(typ => { MPSaga.manuell = true; const L = () => MPSaga.lv(), P = MPSaga.p(), I = MPSaga.in, lv = L(), T = 64, ut = { fel: [] }, rum = lv.rum, fore = P.poang;
      lv.mynt.forEach(m => { if ('#=W'.includes(lv.grid[Math.round(m.y)][m.x])) ut.fel.push('mynt i vägg ' + [m.x, m.y]); });
      if (rum.kista) { const c = Math.floor(rum.kista.x / T), y = Math.round(rum.kista.y / T); if (lv.grid[y][c] !== '#' || lv.grid[y - 1][c] !== '.') ut.fel.push('kistan står inte på golvet'); }
      const n = lv.mynt.length; lv.mynt.forEach(m => { P.x = m.x * T + 32; P.y = m.y * T + 60; P.vx = P.vy = 0; MPSaga.steg(1); });
      MPSaga.steg(1); ut.kvar = lv.mynt.filter(m => !m.tagen).length; ut.klar = !!rum.klar; ut.n = n; ut.poang = P.poang - fore; ut.kvarIRum = L() === lv;
      if (L() !== lv) return ut;
      if (typ === 'kallare') { for (const satt of [0, 1]) { if (L() !== lv) break; P.x = 2.5 * T; P.y = 9 * T; P.vx = P.vy = 0; let k = 0; // två spelsätt: hoppa när det tar stopp, eller hoppa hela tiden
          while (L() === lv && k++ < 60 * 12) { const m = rum.kista.oppen ? lv.returPortal.x : rum.kista.x; I.h = P.x < m - 10; I.v = P.x > m + 10; I.u = satt ? P.mark && k % 7 < 5 && Math.abs(P.x - m) > 90 : k % 40 < 14 && (I.u || Math.abs(P.vx) < 40); MPSaga.steg(1); } }
        I.h = I.v = I.u = false; ut.oppen = rum.kista.oppen > 0; }
      else { // går att ta sig igenom med vanliga hopp: hoppa vid kanter, dubbelhopp när det sjunker, flera försök med olika takt
        ut.forsok = 0; for (; ut.forsok < 40 && L() === lv; ut.forsok++) { P.x = 2 * T; P.y = 9 * T - 1; P.vx = P.vy = 0; let k = 0; const takt = 20 + ut.forsok * 3, vila = ut.forsok * 7; MPSaga.steg(vila);
          while (L() === lv && k++ < 60 * 12) { const x = P.x, kant = P.mark && lv.grid[Math.min(11, Math.floor((P.y + 8) / T))][Math.floor((x + 40) / T)] === '.'; I.h = P.x < lv.returPortal.x; I.v = !I.h; const nu = kant || (P.mark && k % takt === 0) || (!P.mark && P.vy > 120 && P.y > 6.5 * T); I.uT = nu && !I.u; I.u = nu || (I.u && P.vy < 0); if (P.y > 11.5 * T) break; MPSaga.steg(1); } I.h = I.v = I.u = false; } }
      ut.tillbaka = L() !== lv && !L().rum && L().V.dim !== true; return ut; }, typ);
    await p.waitForTimeout(150); assert.deepEqual(r.fel, [], typ + ' ' + v); assert(r.kvarIRum && r.kvar === 0 && r.klar, typ + ' ' + v + ' ' + JSON.stringify(r)); assert(r.tillbaka, typ + ' ' + v + ': portalen leder inte tillbaka'); if (typ === 'kallare') assert(r.oppen, v + ': kistan öppnas inte');
    if (UT) { await p.goto(BAS + `/spel/sagoriket/?${typ}=${v}`); await p.waitForTimeout(500); await p.evaluate(typ => { const P = MPSaga.p(); P.x = (typ === 'kallare' ? 13 : 12) * 64; P.y = 5 * 64; document.getElementById('tips').style.display = 'none'; MPSaga.steg(20); MPSaga.manuell = true; }, typ); await p.waitForTimeout(400); await p.screenshot({ path: `${UT}/${typ}-${v}.png` }); }
    console.log(typ, v, mobil ? 'mobil' : 'dator', r.n + ' skatter', r.poang + ' p', r.forsok ? 'försök ' + r.forsok : ''); await p.close(); } };
  try { await Promise.all([kor(), kor(), kor(), kor()]); assert.deepEqual(fel, []); console.log('Källaren och Stjärndimensionen OK'); } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });

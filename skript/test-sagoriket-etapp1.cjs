// Robot- och mekaniktest för Sagoriket Etapp 1 (Sagoskogen, Ökenriket, Isriket)
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
const OUT = process.env.SHOT_DIR || "/tmp/saga_etapp1_shots";
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = [];
  page.on("pageerror", e => errs.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text()); });

  await page.goto(BASE + "/spel/sagoriket/", { waitUntil: "load" });
  await page.waitForFunction(() => window.MPSaga);

  // 1. Verifiera att alla 24 banor i skog, oken, is bygger utan fel och har mål + portar
  const byggOk = await page.evaluate(() => {
    MPSaga.manuell = true;
    const res = [];
    for (const vid of ["skog", "oken", "is"]) {
      for (let nr = 0; nr < 8; nr++) {
        MPSaga.start(vid, nr);
        const lv = MPSaga.lv();
        if (!lv || !lv.mal || lv.portar.length < 2) throw new Error(`Trasig bana ${vid}-${nr+1}`);
        MPSaga.steg(5);
        res.push(`${vid}-${nr+1}:${lv.cols}col`);
      }
    }
    return res.length;
  });
  console.log("1. Alla 24 banor byggda OK:", byggOk);

  // 2. Testa Studs-baggen i Sagoskogen bana 4 (nr=3): studs ovanifrån + trollstavsknuff
  const baggeRes = await page.evaluate(() => {
    MPSaga.manuell = true;
    MPSaga.start("skog", 3);
    const lv = MPSaga.lv(), p = MPSaga.p();
    const b = lv.fiender.find(f => f.studsB);
    if (!b) throw new Error("Ingen Studs-bagge på Sagoskogen bana 4");
    const x0 = b.x;
    // Skjut trollstaven mot baggen
    p.x = b.x - 110; p.y = b.y; p.riktning = 1; p.cool = 0;
    MPSaga.in.m = true; MPSaga.in.mFor = false;
    MPSaga.steg(1);
    MPSaga.in.m = false;
    MPSaga.steg(30);
    const knuffad = b.x > x0 + 25 && !b.trollad;
    // Hoppa ovanpå baggen och kolla jättestuds
    p.x = b.x; p.y = b.y - 52; p.vx = 0; p.vy = 220; p.mark = false;
    MPSaga.steg(6);
    const studsade = p.vy < -900 && !b.trollad;
    return { knuffad, studsade, vy: Math.round(p.vy), dx: Math.round(b.x - x0) };
  });
  console.log("2. Studs-baggen:", baggeRes);
  if (!baggeRes.knuffad || !baggeRes.studsade) throw new Error("Studs-bagge fail: " + JSON.stringify(baggeRes));

  // Skärmbild på Studs-baggen (Sagoskogen bana 4)
  await page.evaluate(() => {
    MPSaga.start("skog", 3);
    const lv = MPSaga.lv(), p = MPSaga.p(), b = lv.fiender.find(f => f.studsB);
    p.x = b.x - 120; p.y = b.y; p.riktning = 1;
    MPSaga.steg(2);
  });
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(OUT, "01-studsbagge-desktop.png") });

  // 3. Testa hemlig lövficka i Sagoskogen bana 2 (nr=1)
  const fickaRes = await page.evaluate(() => {
    MPSaga.manuell = true;
    MPSaga.start("skog", 1);
    const lv = MPSaga.lv(), p = MPSaga.p();
    const h = (lv.falska || [])[0];
    if (!h) throw new Error("Ingen hemlig ficka på Sagoskogen bana 2");
    p.x = h.x + h.w / 2; p.y = h.y + h.h;
    MPSaga.steg(25);
    return { upptackt: h.upptackt, alpha: Number(h.a.toFixed(2)) };
  });
  console.log("3. Hemlig ficka:", fickaRes);
  if (!fickaRes.upptackt || fickaRes.alpha > 0.35) throw new Error("Hemlig ficka fail: " + JSON.stringify(fickaRes));

  // Skärmbild på Kronväg + hemlig ficka (Sagoskogen bana 2)
  await page.evaluate(() => {
    MPSaga.start("skog", 1);
    const lv = MPSaga.lv(), p = MPSaga.p(), h = lv.falska[0];
    p.x = h.x - 90; p.y = h.y + h.h; p.riktning = 1;
    for (let i = 0; i < 40; i++) MPSaga.steg(1);
  });
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(OUT, "02-kronvag-ficka-desktop.png") });

  // 4. Testa Rusaren + sprucket stenblock i Ökenriket bana 3 (nr=2)
  const rusRes = await page.evaluate(() => {
    MPSaga.manuell = true;
    MPSaga.start("oken", 2);
    const lv = MPSaga.lv(), p = MPSaga.p();
    const r = lv.fiender.find(f => f.rus);
    if (!r) throw new Error("Ingen Rusare på Ökenriket bana 3");
    const cFore = lv.grid.flat().filter(x => x === "c").length;
    if (cFore === 0) throw new Error("Inga spruckna block på Ökenriket bana 3");
    // Ställ spelaren till höger om Rusaren (mellan Rusaren och spruckna väggen), hoppa sedan upp på plattformen ovanför så Rusaren krossar väggen!
    p.x = r.x + 150; p.y = r.y;
    MPSaga.steg(20); // Rusaren upptäcker och stampar (lage 1)
    const laddade = r.lage === 1;
    // Flytta spelaren upp på plattformen ovanför så den inte blir träffad under rusningen
    p.y = r.y - 220; p.vy = 0;
    MPSaga.steg(90); // Rusaren rusar åt höger och krossar muren!
    const cEfter = lv.grid.flat().filter(x => x === "c").length;
    return { laddade, cFore, cEfter, krossad: cEfter < cFore };
  });
  console.log("4. Rusaren + sprucket block:", rusRes);
  if (!rusRes.laddade || !rusRes.krossad) throw new Error("Rusare fail: " + JSON.stringify(rusRes));

  // Skärmbild på Rusaren som stampar (!) framför spruckna muren
  await page.evaluate(() => {
    MPSaga.start("oken", 2);
    const lv = MPSaga.lv(), p = MPSaga.p(), r = lv.fiender.find(f => f.rus);
    p.x = r.x + 140; p.y = r.y; p.riktning = -1;
    MPSaga.steg(18);
  });
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(OUT, "03-rusare-desktop.png") });

  // 5. Testa Härm-grodan i Isriket bana 3 (nr=2)
  const grodaRes = await page.evaluate(() => {
    MPSaga.manuell = true;
    MPSaga.start("is", 2);
    const lv = MPSaga.lv(), p = MPSaga.p();
    const g = lv.fiender.find(f => f.groda);
    if (!g) throw new Error("Ingen Härm-groda på Isriket bana 3");
    p.x = g.x - 140; p.y = g.y; p.mark = true; p.vy = 0;
    MPSaga.in.u = true; MPSaga.in.uT = true;
    MPSaga.steg(2);
    MPSaga.in.u = false;
    const hoppade = !g.mark && g.vy < -400;
    return { hoppade, gvy: Math.round(g.vy) };
  });
  console.log("5. Härm-grodan:", grodaRes);
  if (!grodaRes.hoppade) throw new Error("Härm-groda fail: " + JSON.stringify(grodaRes));

  // Skärmbild på Härm-grodan i luften samtidigt som spelaren!
  await page.evaluate(() => {
    MPSaga.start("is", 2);
    const lv = MPSaga.lv(), p = MPSaga.p(), g = lv.fiender.find(f => f.groda);
    p.x = g.x - 140; p.y = g.y; p.mark = true; p.vy = 0; p.riktning = 1;
    MPSaga.in.u = true; MPSaga.in.uT = true;
    MPSaga.steg(10);
    MPSaga.in.u = false;
  });
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(OUT, "04-harmgroda-desktop.png") });

  // 6. Liggande mobil (844x390) på Rusaren i Ökenriket
  await page.setViewportSize({ width: 844, height: 390 });
  await page.evaluate(() => {
    MPSaga.start("oken", 2);
    const lv = MPSaga.lv(), p = MPSaga.p(), r = lv.fiender.find(f => f.rus);
    p.x = r.x + 140; p.y = r.y; p.riktning = -1;
    MPSaga.steg(18);
  });
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(OUT, "05-rusare-mobil.png") });

  if (errs.length) {
    console.error("KONSOLFEL:", errs);
    process.exit(1);
  }
  console.log("ALLT OK! Skärmbilder i:", OUT);
  await browser.close();
})();

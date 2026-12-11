// Test för Sagoriket Omgång B: Spökriket, Julriket, Rymdriket & Godisriket
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
const OUT = process.env.SHOT_DIR || "/tmp/saga_omgangB_shots";
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = [];
  page.on("pageerror", e => errs.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text()); });

  await page.goto(BASE + "/spel/sagoriket/", { waitUntil: "load" });
  await page.waitForFunction(() => window.MPSaga);

  // 1. Alla 32 banor i spok, jul, rymd, godis bygger utan fel och har malRing
  const antal = await page.evaluate(() => {
    MPSaga.manuell = true;
    let n = 0;
    for (const vid of ["spok", "jul", "rymd", "godis"]) {
      for (let nr = 0; nr < 8; nr++) {
        MPSaga.start(vid, nr);
        const lv = MPSaga.lv();
        if (!lv || !lv.mal || !lv.malRing) throw new Error(`Trasig bana ${vid}-${nr+1}`);
        MPSaga.steg(4);
        n++;
      }
    }
    return n;
  });
  console.log("1. Alla 32 banor byggda OK:", antal);

  // 2. Spökriket: Lykt-ande + Lyktfest
  const spokRes = await page.evaluate(() => {
    MPSaga.start("spok", 1);
    const lv = MPSaga.lv(), p = MPSaga.p(), la = lv.fiender.find(f => f.lyktA);
    if (!la) throw new Error("Ingen Lykt-ande i Spökriket bana 2");
    p.x = la.x; p.y = la.y; p.vy = 20;
    MPSaga.steg(2);
    const lyftVy = Math.round(p.vy);
    const kr = lv.kristaller[0];
    p.x = kr.x * 64 + 32; p.y = kr.y * 64 + 40;
    MPSaga.steg(15);
    return { lyftVy, magi: lv.magi && lv.magi.typ };
  });
  console.log("2. Spökriket:", spokRes);
  if (spokRes.lyftVy > -600 || spokRes.magi !== "lyktfest") throw new Error("Spökriket fail: " + JSON.stringify(spokRes));

  // Skärmbild på Lykt-anden i Spökriket bana 2
  await page.evaluate(() => {
    MPSaga.start("spok", 1);
    const lv = MPSaga.lv(), p = MPSaga.p(), la = lv.fiender.find(f => f.lyktA);
    p.x = la.x - 100; p.y = 9 * 64; p.riktning = 1;
    MPSaga.steg(5);
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "01-spok-lyktande-desktop.png") });

  // 3. Julriket: Jul-ren + Julregn
  const julRes = await page.evaluate(() => {
    MPSaga.start("jul", 1);
    const lv = MPSaga.lv(), p = MPSaga.p(), ren = lv.plankor.find(m => m.ren);
    if (!ren) throw new Error("Ingen Jul-ren i Julriket bana 2");
    const kr = lv.kristaller[0];
    p.x = kr.x * 64 + 32; p.y = kr.y * 64 + 40;
    MPSaga.steg(15);
    return { ren: !!ren, magi: lv.magi && lv.magi.typ };
  });
  console.log("3. Julriket:", julRes);
  if (julRes.magi !== "julregn") throw new Error("Julriket fail: " + JSON.stringify(julRes));

  // Skärmbild på Jul-renen
  await page.evaluate(() => {
    MPSaga.start("jul", 1);
    const lv = MPSaga.lv(), p = MPSaga.p(), ren = lv.plankor.find(m => m.ren);
    p.x = ren.x + ren.w / 2; p.y = ren.y; p.vy = 0;
    MPSaga.steg(10);
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "02-jul-ren-desktop.png") });

  // 4. Rymdriket (Sväv-drönare + Kometsurf) & Godisriket (Gelé-bulle + Sockerstuds)
  const rgRes = await page.evaluate(() => {
    MPSaga.start("rymd", 1);
    const lvr = MPSaga.lv(), pr = MPSaga.p(), dr = lvr.plankor.find(m => m.dron), krr = lvr.kristaller[0];
    pr.x = krr.x * 64 + 32; pr.y = krr.y * 64 + 40; MPSaga.steg(15);
    const rymdMagi = lvr.magi && lvr.magi.typ;
    MPSaga.start("godis", 2);
    const lvg = MPSaga.lv(), pg = MPSaga.p(), gb = lvg.fiender.find(f => f.geleB), krg = lvg.kristaller[0];
    pg.x = gb.x; pg.y = gb.y - 50; pg.vy = 200; pg.mark = false; MPSaga.steg(4);
    const geleVy = Math.round(pg.vy);
    pg.x = krg.x * 64 + 32; pg.y = krg.y * 64 + 40; MPSaga.steg(15);
    return { dron: !!dr, rymdMagi, geleVy, godisMagi: lvg.magi && lvg.magi.typ };
  });
  console.log("4. Rymd & Godis:", rgRes);
  if (!rgRes.dron || rgRes.rymdMagi !== "komet" || rgRes.geleVy > -1000 || rgRes.godisMagi !== "socker") throw new Error("Rymd/Godis fail: " + JSON.stringify(rgRes));

  // Skärmbild på Gelé-bullen i Godisriket (liggande mobil)
  await page.setViewportSize({ width: 844, height: 390 });
  await page.evaluate(() => {
    MPSaga.start("godis", 1);
    const lv = MPSaga.lv(), p = MPSaga.p(), gb = lv.fiender.find(f => f.geleB);
    p.x = gb.x - 110; p.y = gb.y; p.riktning = 1;
    MPSaga.steg(5);
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "03-godis-gelebulle-mobil.png") });

  if (errs.length) {
    console.error("KONSOLFEL:", errs);
    process.exit(1);
  }
  console.log("ALLT OK! Skärmbilder i:", OUT);
  await browser.close();
})();

// Test för Sagoriket Etapp 2: Önskekristaller & Sagomagi (Takthopp, Ökenhjord, Ballong-sväv)
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
const OUT = process.env.SHOT_DIR || "/tmp/saga_etapp2_shots";
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = [];
  page.on("pageerror", e => errs.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text()); });

  await page.goto(BASE + "/spel/sagoriket/", { waitUntil: "load" });
  await page.waitForFunction(() => window.MPSaga);

  // 1. Verifiera att alla 6 utvalda banor har rätt Önskekristall
  const banor = await page.evaluate(() => {
    MPSaga.manuell = true;
    const par = [["skog",2,"takt"],["skog",5,"takt"],["oken",1,"hjord"],["oken",5,"hjord"],["is",1,"svav"],["is",6,"svav"]];
    return par.map(([vid, nr, typ]) => {
      MPSaga.start(vid, nr);
      const kr = (MPSaga.lv().kristaller || [])[0];
      if (!kr || kr.typ !== typ) throw new Error(`Saknar kristall ${typ} på ${vid}-${nr+1}`);
      return `${vid}-${nr+1}:${kr.typ}`;
    });
  });
  console.log("1. Alla 6 kristallbanor OK:", banor.join(", "));

  // 2. Takthopp (Sagoskogen bana 3 & bana 6) + koll att inga musikplattor överlappar med terräng/plattformar
  const taktRes = await page.evaluate(() => {
    const checkBana = nr => {
      MPSaga.start("skog", nr);
      const lv = MPSaga.lv(), p = MPSaga.p(), kr = lv.kristaller[0];
      p.x = kr.x * 64 + 32; p.y = kr.y * 64 + 40;
      MPSaga.steg(45);
      const pls = lv.plankor.filter(x => x.taktPl);
      const krockar = pls.filter(pl => {
        const c0 = Math.floor(pl.x0 / 64), r0 = Math.round(pl.y0 / 64);
        for (let cc = c0; cc <= c0 + 2; cc++) {
          if (lv.grid[r0][cc] !== "." || (r0 > 0 && lv.grid[r0 - 1][cc] !== ".")) return true;
        }
        return false;
      }).length;
      return { nr: nr + 1, typ: lv.magi && lv.magi.typ, taktPl: pls.length, krockar, mynt: lv.magi ? lv.magi.mynt.length : 0, noter: lv.magi ? lv.magi.noter.length : 0 };
    };
    const b6 = checkBana(5);
    const b3 = checkBana(2);
    return { b3, b6 };
  });
  console.log("2. Takthopp:", taktRes);
  if (taktRes.b3.taktPl < 3 || taktRes.b3.krockar > 0 || taktRes.b6.taktPl < 3 || taktRes.b6.krockar > 0) throw new Error("Takthopp krock/fail: " + JSON.stringify(taktRes));
  // Panorera lite höger så vi ser flera musikplattor i skärmbilden
  await page.evaluate(() => { const lv = MPSaga.lv(), p = MPSaga.p(); const pl = lv.plankor.find(x => x.taktPl); if (pl) { p.x = pl.x0 + 64; p.y = pl.y0; } for (let i = 0; i < 30; i++) MPSaga.steg(1); });
  await page.waitForTimeout(140);
  await page.screenshot({ path: path.join(OUT, "01-takthopp-desktop.png") });

  // 3. Ökenhjord (Ökenriket bana 2) + studsa på ryggen
  const hjordRes = await page.evaluate(() => {
    MPSaga.start("oken", 1);
    const lv = MPSaga.lv(), p = MPSaga.p(), kr = lv.kristaller[0];
    p.x = kr.x * 64 + 32; p.y = kr.y * 64 + 40;
    MPSaga.steg(35);
    const m = lv.magi;
    const d = m.hjord[0];
    // Landning ovanpå djurets rygg -> ska studsa högt!
    p.x = d.x; p.y = d.y - 45; p.vy = 180; p.mark = false;
    const pFore = p.poang;
    MPSaga.steg(3);
    return { typ: m.typ, antal: m.hjord.length, studsVy: Math.round(p.vy), bonus: p.poang - pFore };
  });
  console.log("3. Ökenhjord:", hjordRes);
  if (hjordRes.typ !== "hjord" || hjordRes.antal !== 4 || hjordRes.studsVy > -650 || hjordRes.bonus < 25) throw new Error("Ökenhjord fail: " + JSON.stringify(hjordRes));
  await page.waitForTimeout(140);
  await page.screenshot({ path: path.join(OUT, "02-okenhjord-desktop.png") });

  // 4. Ballong-sväv (Isriket bana 7)
  const svavRes = await page.evaluate(() => {
    MPSaga.start("is", 6);
    const lv = MPSaga.lv(), p = MPSaga.p(), kr = lv.kristaller[0];
    p.x = kr.x * 64 + 32; p.y = kr.y * 64 + 40;
    MPSaga.steg(15);
    // Hoppa och håll hopp i luften -> låg tyngdkraft + ballong!
    p.mark = true; p.vy = 0;
    MPSaga.in.u = true; MPSaga.in.uT = true;
    MPSaga.steg(24);
    MPSaga.in.u = false;
    return { typ: lv.magi && lv.magi.typ, y: Math.round(p.y), vy: Math.round(p.vy) };
  });
  console.log("4. Ballong-sväv:", svavRes);
  if (svavRes.typ !== "svav" || svavRes.y > 420) throw new Error("Ballong-sväv fail: " + JSON.stringify(svavRes));
  await page.waitForTimeout(140);
  await page.screenshot({ path: path.join(OUT, "03-ballongsvav-desktop.png") });

  // 5. Liggande mobil (844x390) på Ökenhjord
  await page.setViewportSize({ width: 844, height: 390 });
  await page.evaluate(() => {
    MPSaga.start("oken", 1);
    const lv = MPSaga.lv(), p = MPSaga.p(), kr = lv.kristaller[0];
    p.x = kr.x * 64 + 32; p.y = kr.y * 64 + 40;
    MPSaga.steg(38);
  });
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(OUT, "04-okenhjord-mobil.png") });

  if (errs.length) {
    console.error("KONSOLFEL:", errs);
    process.exit(1);
  }
  console.log("ALLT OK! Skärmbilder i:", OUT);
  await browser.close();
})();

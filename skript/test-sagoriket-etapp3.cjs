// Test för Sagoriket Etapp 3: Svävande Stjärnring vid mål, pratande småfigurer & förvånade fiender
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
const OUT = process.env.SHOT_DIR || "/tmp/saga_etapp3_shots";
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = [];
  page.on("pageerror", e => errs.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text()); });

  await page.goto(BASE + "/spel/sagoriket/", { waitUntil: "load" });
  await page.waitForFunction(() => window.MPSaga);

  // 1. Testa pratande blomma + Stjärnring vid målet i Sagoskogen bana 2
  const ringRes = await page.evaluate(() => {
    MPSaga.manuell = true;
    MPSaga.start("skog", 1);
    const lv = MPSaga.lv(), p = MPSaga.p();
    if (!lv.malRing) throw new Error("Ingen malRing på Sagoskogen bana 2");
    if (!lv.pratar || lv.pratar.length < 2) throw new Error("För få pratande figurer på Sagoskogen bana 2");
    // Gå fram till pratande blomman före målet så bubblan öppnas
    const pr = lv.pratar[lv.pratar.length - 1];
    p.x = pr.x - 40; p.y = pr.y;
    for (let i = 0; i < 30; i++) MPSaga.steg(1);
    const bubblaA = Number(pr.a.toFixed(2));
    return { bubblaA, ringX: Math.round(lv.malRing.x), pratar: lv.pratar.length };
  });
  console.log("1. Pratblomma + Stjärnring före mål:", ringRes);
  if (ringRes.bubblaA < 0.7) throw new Error("Pratbubbla öppnades inte: " + JSON.stringify(ringRes));
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT, "01-malring-pratblomma-desktop.png") });

  // Hoppa genom Stjärnringen -> +100 p!
  const tagRes = await page.evaluate(() => {
    const lv = MPSaga.lv(), p = MPSaga.p(), mr = lv.malRing;
    const fore = p.poang;
    p.x = mr.x; p.y = mr.y + 20; p.vy = -120; p.mark = false;
    MPSaga.steg(4);
    return { tagen: mr.tagen, bonus: p.poang - fore };
  });
  console.log("2. Stjärnring tagen:", tagRes);
  if (!tagRes.tagen || tagRes.bonus < 100) throw new Error("Stjärnring fail: " + JSON.stringify(tagRes));

  // 3. Testa pratande blomma före hemlig ficka (Sagoskogen bana 2) + förvånad fiende
  const forvRes = await page.evaluate(() => {
    MPSaga.start("skog", 1);
    const lv = MPSaga.lv(), p = MPSaga.p();
    const f = lv.fiender.find(e => !e.flyg && !e.studsB);
    if (!f) throw new Error("Ingen gående fiende");
    p.x = f.x; p.y = f.y - 80; p.mark = false; p.vy = -100;
    MPSaga.steg(3);
    return { forv: Number((f.forv || 0).toFixed(2)) };
  });
  console.log("3. Förvånad fiende (!):", forvRes);
  if (forvRes.forv <= 0) throw new Error("Fiende blev inte förvånad: " + JSON.stringify(forvRes));

  // 4. Liggande mobil (844x390) med pratkaktus + Stjärnring i Ökenriket bana 5
  await page.setViewportSize({ width: 844, height: 390 });
  await page.evaluate(() => {
    MPSaga.start("oken", 4);
    const lv = MPSaga.lv(), p = MPSaga.p();
    const pr = lv.pratar[lv.pratar.length - 1];
    p.x = pr.x - 30; p.y = pr.y;
    for (let i = 0; i < 30; i++) MPSaga.steg(1);
  });
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT, "02-oken-malring-mobil.png") });

  if (errs.length) {
    console.error("KONSOLFEL:", errs);
    process.exit(1);
  }
  console.log("ALLT OK! Skärmbilder i:", OUT);
  await browser.close();
})();

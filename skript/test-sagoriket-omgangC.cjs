// Test för Sagoriket Omgång C: Nyårsriket, Djungelriket, Uppfinnarriket & Målarriket
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
const OUT = process.env.SHOT_DIR || "/tmp/saga_omgangC_shots";
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = [];
  page.on("pageerror", e => errs.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text()); });

  await page.goto(BASE + "/spel/sagoriket/", { waitUntil: "load" });
  await page.waitForFunction(() => window.MPSaga);

  // 1. Alla 32 banor i nyar, djungel, uppfinn, malar bygger utan fel och har malRing
  const antal = await page.evaluate(() => {
    MPSaga.manuell = true;
    let n = 0;
    for (const vid of ["nyar", "djungel", "uppfinn", "malar"]) {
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

  // 2. Testa varelser + Önskekristaller i alla 4 världar (inkl. Regnbågspenseln i Målarriket!)
  const res = await page.evaluate(() => {
    // Nyårsriket
    MPSaga.start("nyar", 1);
    const lvn = MPSaga.lv(), pn = MPSaga.p(), bal = lvn.plankor.find(m => m.ballong), krn = lvn.kristaller[0];
    pn.x = krn.x * 64 + 32; pn.y = krn.y * 64 + 40; MPSaga.steg(15);
    const nyarMagi = lvn.magi && lvn.magi.typ;
    // Djungelriket
    MPSaga.start("djungel", 1);
    const lvd = MPSaga.lv(), pd = MPSaga.p(), sk = lvd.fiender.find(f => f.skoldP), krd = lvd.kristaller[0];
    pd.x = sk.x; pd.y = sk.y - 50; pd.vy = 200; pd.mark = false; MPSaga.steg(4);
    const skoldVy = Math.round(pd.vy);
    pd.x = krd.x * 64 + 32; pd.y = krd.y * 64 + 40; MPSaga.steg(15);
    const djMagi = lvd.magi && lvd.magi.typ;
    // Uppfinnarriket
    MPSaga.start("uppfinn", 1);
    const lvu = MPSaga.lv(), pu = MPSaga.p(), vagn = lvu.plankor.find(m => m.vagn), kru = lvu.kristaller[0];
    pu.x = kru.x * 64 + 32; pu.y = kru.y * 64 + 40; MPSaga.steg(15);
    const upMagi = lvu.magi && lvu.magi.typ;
    // Målarriket: Studs-svamp + Regnbågspensel som målar plattor i luften!
    MPSaga.start("malar", 1);
    const lvm = MPSaga.lv(), pm = MPSaga.p(), sv = lvm.fiender.find(f => f.svamp), krm = lvm.kristaller[0];
    pm.x = krm.x * 64 + 32; pm.y = krm.y * 64 + 40; MPSaga.steg(6);
    pm.y = 4 * 64; pm.vy = 140; pm.mark = false; MPSaga.steg(12);
    const malade = lvm.plankor.filter(p => p.penselPl).length;
    return { bal: !!bal, nyarMagi, skoldVy, djMagi, vagn: !!vagn, upMagi, svamp: !!sv, malMagi: lvm.magi && lvm.magi.typ, malade };
  });
  console.log("2. Omgång C mekaniker:", res);
  if (!res.bal || res.nyarMagi !== "fyrverkeri" || res.skoldVy > -900 || res.djMagi !== "papegoja" || !res.vagn || res.upMagi !== "turbo" || !res.svamp || res.malMagi !== "pensel" || res.malade < 1) {
    throw new Error("Omgång C fail: " + JSON.stringify(res));
  }

  // Skärmbild 1: Målarriket med Studs-svampen & färgkritan
  await page.evaluate(() => {
    MPSaga.start("malar", 1);
    const lv = MPSaga.lv(), p = MPSaga.p(), sv = lv.fiender.find(f => f.svamp);
    p.x = sv.x - 100; p.y = sv.y; p.riktning = 1;
    MPSaga.steg(5);
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "01-malar-svamp-desktop.png") });

  // Skärmbild 2: Djungelriket med Djungel-sköldpaddan & lilla apan (liggande mobil)
  await page.setViewportSize({ width: 844, height: 390 });
  await page.evaluate(() => {
    MPSaga.start("djungel", 1);
    const lv = MPSaga.lv(), p = MPSaga.p(), sk = lv.fiender.find(f => f.skoldP);
    p.x = sk.x - 100; p.y = sk.y; p.riktning = 1;
    MPSaga.steg(5);
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "02-djungel-skoldpadda-mobil.png") });

  if (errs.length) {
    console.error("KONSOLFEL:", errs);
    process.exit(1);
  }
  console.log("ALLT OK! Skärmbilder i:", OUT);
  await browser.close();
})();

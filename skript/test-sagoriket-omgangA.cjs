// Test för Sagoriket Omgång A: Havsriket, Molnriket & Vulkanriket
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
const OUT = process.env.SHOT_DIR || "/tmp/saga_omgangA_shots";
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = [];
  page.on("pageerror", e => errs.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text()); });

  await page.goto(BASE + "/spel/sagoriket/", { waitUntil: "load" });
  await page.waitForFunction(() => window.MPSaga);

  // 1. Alla 24 banor i hav, moln, vulkan bygger utan fel och har malRing
  const antal = await page.evaluate(() => {
    MPSaga.manuell = true;
    let n = 0;
    for (const vid of ["hav", "moln", "vulkan"]) {
      for (let nr = 0; nr < 8; nr++) {
        MPSaga.start(vid, nr);
        const lv = MPSaga.lv();
        if (!lv || !lv.mal || !lv.malRing) throw new Error(`Trasig bana ${vid}-${nr+1}`);
        MPSaga.steg(5);
        n++;
      }
    }
    return n;
  });
  console.log("1. Alla 24 banor byggda OK:", antal);

  // 2. Havsriket: Studs-manet + Delfin-följe + korallficka
  const havRes = await page.evaluate(() => {
    MPSaga.start("hav", 1);
    const lv = MPSaga.lv(), p = MPSaga.p();
    const j = lv.fiender.find(f => f.manet);
    if (!j) throw new Error("Ingen Studs-manet i Havsriket bana 2");
    const hjFore = p.hjartan;
    p.x = j.x; p.y = j.y; p.vy = 40;
    MPSaga.steg(2);
    const studsVy = Math.round(p.vy), skadad = p.hjartan < hjFore;
    // Delfin-följe i bana 3
    MPSaga.start("hav", 2);
    const lv3 = MPSaga.lv(), p3 = MPSaga.p(), kr = lv3.kristaller[0];
    if (!kr || kr.typ !== "delfin") throw new Error("Ingen delfinkristall i Havsriket bana 3");
    p3.x = kr.x * 64 + 32; p3.y = kr.y * 64 + 40;
    MPSaga.steg(25);
    return { studsVy, skadad, delfiner: lv3.magi ? lv3.magi.hjord.length : 0 };
  });
  console.log("2. Havsriket:", havRes);
  if (havRes.studsVy > -400 || havRes.skadad || havRes.delfiner !== 3) throw new Error("Havsriket fail: " + JSON.stringify(havRes));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, "01-hav-delfiner-desktop.png") });

  // 3. Molnriket: Moln-får + trollstavs-boost + Regnbågssurf
  const molnRes = await page.evaluate(() => {
    MPSaga.start("moln", 1);
    const lv = MPSaga.lv(), p = MPSaga.p();
    const far = lv.plankor.find(m => m.far);
    if (!far) throw new Error("Inget Moln-får i Molnriket bana 2");
    p.x = far.x - 70; p.y = far.y + 30; p.riktning = 1; p.cool = 0;
    MPSaga.in.m = true; MPSaga.in.mFor = false;
    MPSaga.steg(1); MPSaga.in.m = false;
    MPSaga.steg(25);
    const boosted = far.boost > 0;
    // Regnbågssurf kristall
    const kr = lv.kristaller[0];
    if (!kr || kr.typ !== "surf") throw new Error("Ingen surf-kristall i Molnriket bana 2");
    p.x = kr.x * 64 + 32; p.y = kr.y * 64 + 40;
    MPSaga.steg(20);
    return { boosted, surf: lv.magi && lv.magi.typ, taktPl: lv.plankor.filter(m => m.taktPl).length };
  });
  console.log("3. Molnriket:", molnRes);
  if (!molnRes.boosted || molnRes.surf !== "surf") throw new Error("Molnriket fail: " + JSON.stringify(molnRes));
  // Skärmbild på Moln-fåret
  await page.evaluate(() => {
    MPSaga.start("moln", 1);
    const lv = MPSaga.lv(), p = MPSaga.p(), far = lv.plankor.find(m => m.far);
    p.x = far.x + far.w / 2; p.y = far.y; p.vy = 0;
    MPSaga.steg(10);
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "02-moln-far-desktop.png") });

  // 4. Vulkanriket: Glöd-bagge + Eld-uppvind (lavan vilar!)
  const vulkRes = await page.evaluate(() => {
    MPSaga.start("vulkan", 2);
    const lv = MPSaga.lv(), p = MPSaga.p();
    const b = lv.fiender.find(f => f.glodB);
    if (!b) throw new Error("Ingen Glöd-bagge i Vulkanriket bana 3");
    p.x = b.x; p.y = b.y - 50; p.vy = 200; p.mark = false;
    MPSaga.steg(5);
    const baggeVy = Math.round(p.vy);
    // Eld-uppvind i bana 2
    MPSaga.start("vulkan", 1);
    const lv2 = MPSaga.lv(), p2 = MPSaga.p(), kr = lv2.kristaller[0];
    if (!kr || kr.typ !== "uppvind") throw new Error("Ingen uppvind-kristall i Vulkanriket bana 2");
    p2.x = kr.x * 64 + 32; p2.y = kr.y * 64 + 40;
    MPSaga.steg(10);
    lv2.lava.gar = 1; lv2.lava.t = 5;
    const lavaFore = lv2.lava.y;
    MPSaga.steg(40);
    const lavaStilla = lv2.lava.y === lavaFore;
    return { baggeVy, uppvind: lv2.magi && lv2.magi.typ, lavaStilla };
  });
  console.log("4. Vulkanriket:", vulkRes);
  if (vulkRes.baggeVy > -900 || vulkRes.uppvind !== "uppvind" || !vulkRes.lavaStilla) throw new Error("Vulkanriket fail: " + JSON.stringify(vulkRes));

  // Skärmbild i Vulkanriket på Glöd-baggen (dator + liggande mobil)
  await page.evaluate(() => {
    MPSaga.start("vulkan", 2);
    const lv = MPSaga.lv(), p = MPSaga.p(), b = lv.fiender.find(f => f.glodB);
    p.x = b.x - 80; p.y = b.y; p.riktning = 1;
    MPSaga.steg(5);
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "03-vulkan-glodbagge-desktop.png") });

  await page.setViewportSize({ width: 844, height: 390 });
  await page.evaluate(() => {
    MPSaga.start("hav", 1);
    const lv = MPSaga.lv(), p = MPSaga.p(), j = lv.fiender.find(f => f.manet);
    p.x = j.x - 110; p.y = j.y; p.riktning = 1;
    MPSaga.steg(5);
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "04-hav-manet-mobil.png") });

  if (errs.length) {
    console.error("KONSOLFEL:", errs);
    process.exit(1);
  }
  console.log("ALLT OK! Skärmbilder i:", OUT);
  await browser.close();
})();

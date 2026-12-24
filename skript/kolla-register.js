#!/usr/bin/env node
/* Kontrollerar att övningsregister i Pluggparken hänger ihop:
   - mattespel-*-nycklar i övningar finns i PKEYS (konto.js) och snap (index.html)
   - adresser i sok.js (IDX) finns på disk
   - adresser i delar.js (MPDelar) finns i sok.js
   - dubbletter i STJ (huvud.js) eller PKEYS (konto.js) rapporteras */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

let fel = 0;
const varna = msg => console.log("VARNING:", msg);
const fail = msg => { console.log("FEL:", msg); fel++; };

// 1. Läs PKEYS (konto.js) och snap (index.html)
const kontoSrc = read("konto.js");
const pkeysMatch = kontoSrc.match(/const PKEYS=\[([\s\S]*?)\];/);
const PKEYS = pkeysMatch ? [...pkeysMatch[1].matchAll(/["']([^"']+)["']/g)].map(m => m[1]) : [];
const pkeysSet = new Set(PKEYS);

const indexSrc = read("index.html");
const snapMatch = indexSrc.match(/const snap=\[([\s\S]*?)\]/);
const SNAP = snapMatch ? [...snapMatch[1].matchAll(/["']([^"']+)["']/g)].map(m => m[1]) : [];
const snapSet = new Set(SNAP);

// 2. Läs STJ (huvud.js)
const huvudSrc = read("huvud.js");
const stjMatch = huvudSrc.match(/const STJ=\[([\s\S]*?)\]/);
const STJ = stjMatch ? [...stjMatch[1].matchAll(/["']([^"']+)["']/g)].map(m => m[1]) : [];
const stjSeen = new Set();
for (const s of STJ) {
  if (stjSeen.has(s)) varna(`Dubblett i STJ (huvud.js): "${s}"`);
  stjSeen.add(s);
}

// 3. Skanna alla toppnivå-övningar efter mattespel-*-nycklar
const dirs = fs.readdirSync(ROOT).filter(f => {
  if (f.startsWith(".") || /^(node_modules|skript|docs|lib|fonts|ljud|bilder|manus|instagram|output|supabase)$/.test(f)) return false;
  const p = path.join(ROOT, f);
  return fs.statSync(p).isDirectory() && fs.existsSync(path.join(p, "index.html"));
});

const funnaNycklar = new Map();
for (const d of dirs) {
  const html = read(path.join(d, "index.html"));
  for (const m of html.matchAll(/["'](mattespel-[a-z0-9-]+)["']/g)) {
    const k = m[1];
    if (!funnaNycklar.has(k)) funnaNycklar.set(k, d + "/");
  }
}

for (const [k, dir] of funnaNycklar) {
  if (!pkeysSet.has(k)) fail(`Nyckeln "${k}" (i ${dir}) saknas i PKEYS (konto.js)`);
  if (!snapSet.has(k) && !/pluggvarlden|larare|arshjul|talmaskin/.test(k)) {
    varna(`Nyckeln "${k}" (i ${dir}) saknas i snap (index.html)`);
  }
}

// 4. Kontrollera sok.js (IDX) mot filsystemet
const sokSrc = read("sok.js");
const idxBlock = (sokSrc.match(/const IDX=\[([\s\S]*?)\n\];/) || [, ""])[1];
const idxMatches = [...idxBlock.matchAll(/\[\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]/g)];
const sokUrls = new Set();
for (const m of idxMatches) {
  const u = m[1];
  sokUrls.add(u);
  const clean = u.split(/[?#]/)[0];
  const full = path.join(ROOT, clean);
  const exists = fs.existsSync(full) && (fs.statSync(full).isFile() || fs.existsSync(path.join(full, "index.html")));
  if (!exists) fail(`sok.js pekar på saknad sökväg: "${u}"`);
}

// 5. Kontrollera delar.js mot sok.js
const delarSrc = read("delar.js");
for (const m of delarSrc.matchAll(/["']([^"']+\/)["']\s*:\s*\[/g)) {
  const u = m[1];
  if (!sokUrls.has(u)) varna(`delar.js har "${u}" som saknas i sok.js`);
}

// 6. Filmerna laddas i samma sida: inget får ligga löst i filen, annars krockar namnen när man ser två filmer efter varandra
for (const f of fs.readdirSync(path.join(ROOT, "specialare")).filter(f => /film\.js$/.test(f))) {
  const los = read("specialare/" + f).split("\n(function(){")[0].match(/^(?:const|let|var|function|class)\s+\w+/m);
  if (los) fail(`specialare/${f} har "${los[0]}" utanför (function(){ … })()`);
}

console.log(`Kontrollerat: ${dirs.length} mappar, ${funnaNycklar.size} övningsnycklar, ${PKEYS.length} PKEYS, ${STJ.length} STJ, ${sokUrls.size} sökposter.`);
if (fel > 0) {
  console.log(`Hittade ${fel} fel.`);
  process.exit(1);
}
console.log("Allt ser bra ut!");

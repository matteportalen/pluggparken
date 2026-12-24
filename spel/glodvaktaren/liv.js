// Livet mellan striderna: valfria fynd att trycka på, djur, löv och droppar, damm under stövlarna.
// Rör varken uppgifter eller fiender. Allt ritas i världens pixelrutnät med färdiga småbilder, inga toningar per bildruta.
// Fynden är desamma varje gång, max 4 gnistor per bana, så att smedjans priser håller. x i världspixlar, y är underkanten över marken.
const PLATS = [
  { fynd: [{ typ: 'stubbe', x: 300, n: 1 }, { typ: 'sten', x: 786, n: 2 }], flock: [384, 652, 734] },
  { fynd: [{ typ: 'kristall', x: 176, n: 1 }, { typ: 'sten', x: 652, n: 2 }], flock: [122, 352, 626] },
  { fynd: [{ typ: 'stubbe', x: 84, n: 1 }, { typ: 'kista', x: 672, n: 3 }], flock: [126, 338, 512, 726] }
];
const FORM = { stubbe: [30, 25, 0], kristall: [25, 27, 0], sten: [18, 12, -23], kista: [34, 28, 0] }, NARA = 26, MORK = '#100c18';
const duk = (w, h, rita) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); rita((x, y, b, d, f) => { g.fillStyle = f; g.fillRect(x, y, b, d); }, g); return c; };
const karta = (rader, farg) => duk(rader[0].length, rader.length, P => rader.forEach((r, y) => [...r].forEach((c, x) => farg[c] && P(x, y, 1, 1, farg[c]))));

const stubbe = () => duk(30, 25, P => {
  for (let y = 5; y < 25; y++) { const w = y < 20 ? 20 : 20 + (y - 19) * 2, x = 15 - w / 2; P(x - 1, y, w + 2, 1, MORK); for (let i = 0; i < w; i++) P(x + i, y, 1, 1, i < 2 ? '#a3734a' : i > w - 4 ? '#4a3026' : (i * 7 + (y >> 2)) % 5 < 2 ? '#5f3f2e' : '#7d5638'); }
  for (const [y, x, w] of [[1, 8, 14], [2, 5, 20], [3, 4, 22], [4, 4, 22], [5, 5, 20], [6, 8, 14]]) P(x, y, w, 1, MORK); for (const [y, x, w] of [[2, 8, 14], [3, 5, 20], [4, 5, 20], [5, 8, 14]]) P(x, y, w, 1, '#d8a870'); P(10, 3, 9, 1, '#a3734a'); P(9, 4, 2, 1, '#a3734a'); P(18, 4, 3, 1, '#a3734a'); P(13, 4, 4, 1, '#8a5a34');
  for (const [x, y, w] of [[10, 11, 8], [9, 12, 10], [8, 13, 12], [8, 14, 12], [8, 15, 12], [8, 16, 12], [9, 17, 10], [10, 18, 8]]) P(x, y, w, 1, MORK); P(9, 19, 10, 1, '#a3734a');
  for (let x = 4; x < 13; x++) { P(x, 2 + (x < 7 ? 1 : 0), 1, 1, '#b4d65a'); P(x, 3 + (x < 7 ? 1 : 0), 1, 1 + (x * 5) % 4, '#86b545'); } P(5, 7, 1, 4, '#578a3c'); P(8, 6, 1, 3, '#578a3c'); P(2, 22, 5, 1, '#86b545'); P(23, 23, 5, 1, '#578a3c');
});
const kristall = () => duk(25, 27, P => { // tre spetsar, den i mitten störst
  for (const [cx, topp, b] of [[5, 13, 3], [20, 10, 3], [12, 0, 5]]) for (let y = topp; y < 27; y++) { const w = Math.min(b, Math.floor((y - topp) * .8)); P(cx - w - 1, y, w * 2 + 3, 1, MORK); if (y > topp) { P(cx - w, y, w * 2 + 1, 1, '#3fb3c4'); P(cx - w, y, Math.max(1, w), 1, '#8feaf2'); P(cx + Math.max(1, w - 1), y, w > 2 ? 2 : 1, 1, '#2a7f96'); if (w > 2) P(cx - 1, y, 1, 1, '#e6fdff'); } }
});
const TEMA = { skog: { sten: ['#aab4ba', '#7f8a92', '#4f5866'], damm: ['#c9b48c', '#9a8a68'] }, gruva: { sten: ['#a3abc9', '#7a82a3', '#4b5270'], damm: ['#aebfd0', '#74889c'] } };
const losSten = f => duk(18, 12, P => { P(1, 0, 16, 12, MORK); P(0, 1, 18, 10, MORK); P(2, 2, 14, 8, f[1]); P(2, 1, 13, 1, f[0]); P(1, 2, 1, 7, f[0]); P(3, 9, 13, 1, f[2]); P(15, 3, 1, 6, f[2]); P(6, 3, 1, 2, f[2]); P(7, 5, 2, 1, f[2]); P(9, 6, 1, 2, f[2]); });
const FAGEL = { k: MORK, b: '#5a94d4', d: '#3466aa', o: '#e8783a', g: '#f0b030', v: '#eaf6ff', m: '#c49abb', n: '#8d6596', h: '#e8cfe0' };
const sitter = [['.....kkk.', 'kk..kbbbk', 'kdkkbbvkg', '.kddbbok.', '..kddook.', '...kkkk..', '....k.k..'], ['.........', '.kk.kkk..', 'kddkbbbk.', '.kddbbvkg', '..kddook.', '...kkkk..', '....k.k..']];
const flyger = [['...kk....', '..kbbk...', '..kbbkkk.', 'kkkddbbbk', 'kdddbbvkg', '.kkkdook.', '....kkk..'], ['.........', '.....kkk.', 'kkkkkbbbk', 'kdddddvkg', '.kkddook.', '..kddk...', '...kk....']];
const fladder = [['kk.......kk', 'knk.k.k.knk', 'knnkkkkknnk', '.knnmhmnnk.', '..kknmnkk..', '....kkk....'], ['...........', '...k...k...', '.kkkkkkkkk.', 'knnnmhmnnnk', 'knkknmnkknk', 'kk..kkk..kk']];
let BILD = null; const bygg = () => BILD ||= { stubbe: stubbe(), kristall: kristall(), sten: { skog: losSten(TEMA.skog.sten), gruva: losSten(TEMA.gruva.sten) }, sitter: sitter.map(r => karta(r, FAGEL)), flyger: flyger.map(r => karta(r, FAGEL)), fladder: fladder.map(r => karta(r, FAGEL)), ljus: ['#a8d818', '#ffa030', '#38b8d8'].map(f => duk(15, 15, P => { for (let y = 0; y < 15; y++)for (let x = 0; x < 15; x++) { const d = Math.hypot(x - 7, y - 7); if (d < 5.6) P(x, y, 1, 1, f + (d < 1.6 ? 'a0' : d < 3.3 ? '48' : '1c')); } })) };

export function skapaLiv({ G, B, hojd, hash, ljud, mal, burst, stilla }) {
  const A = bygg(), skog = G.b.tema === 'skog', T = TEMA[G.b.tema], plats = PLATS[G.n] || { fynd: [], flock: [] }; let vill = null, duns = 0, luft = false, fart = 0, fot = 0, korn = [], glod = [], t = 0;
  const fynd = plats.fynd.map(f => ({ ...f, w: FORM[f.typ][0], h: FORM[f.typ][1], y: FORM[f.typ][2], tagen: false, t: 0, skak: 0 }));
  const flockar = stilla ? [] : plats.flock.map((x, k) => ({ x, t: -1, dir: 1, djur: [0, 1, 2].slice(0, 2 + (k + G.n) % 2).map(i => ({ dx: i * 13 - 12 + Math.floor(hash(x, i) * 5), s: hash(x, i + 9) })) }));
  const damm = (n, x, y, kraft) => { if (!stilla) for (let i = 0; i < n; i++) korn.push({ x: x + (Math.random() - .5) * 12, y: y + 1, vx: (i % 2 ? 1 : -1) * (8 + Math.random() * 26) * kraft, vy: 8 + Math.random() * 22 * kraft, t: 0, l: .28 + Math.random() * .25, f: T.damm[i % 2] }); };
  const skrams = (f, dir) => { if (f.t < 0) { f.t = 0; f.dir = dir; } };
  function oppna(f) {
    f.tagen = true; f.t = 0; vill = null; G.tx = null; G.hopp = null; if (Math.abs(f.x - G.hx) > 4) G.dir = Math.sign(f.x - G.hx); G.glod += f.n; mal(); const y = hojd(f.x) + f.y + f.h; G.pop.push({ x: f.x, y: y + (f.typ === 'sten' ? 46 : 16), s: `+${f.n}`, t: 0 }); ljud(f.typ === 'sten' ? 'stone' : f.typ === 'kista' ? 'latch' : 'relic'); if (f.typ !== 'kristall') ljud('relic');
    if (stilla) return; for (let i = 0; i < f.n; i++) glod.push({ x: f.x + (i - (f.n - 1) / 2) * 15, y: y + 22, x0: f.x, y0: y - f.h / 2, t: -i * .12 }); if (f.typ === 'kista') burst(f.x, y - 8); if (f.typ === 'sten') damm(6, f.x, y - f.h, 1);
  }
  return {
    fynd,
    // Ett tryck i världen. Träffar det ett fynd skakar det till och riddaren går dit; svaret är platsen han ska gå till.
    tryck(x, y, r) {
      vill = null; if (!stilla) for (const f of flockar) if (skog && Math.abs(f.x - x) < 20 && Math.abs(hojd(f.x) + 5 - y) < r) skrams(f, Math.sign(f.x - G.hx) || 1);
      const f = fynd.find(f => !f.tagen && Math.abs(f.x - x) < Math.max(r, f.w / 2 + 3) && Math.abs(hojd(f.x) + f.y + f.h / 2 - y) < Math.max(r, f.h / 2 + 3)); if (!f) return null; vill = f; f.skak = .35; ljud('tick'); return f.x;
    },
    // Hopptangenten bredvid ett fynd öppnar det i stället.
    tangent() { const f = fynd.find(f => !f.tagen && Math.abs(f.x - G.hx) < NARA); if (f) oppna(f); return !!f; },
    steg(dt) {
      t += dt; duns = Math.max(0, duns - dt); if (vill && G.lage === 'ga' && !G.vy && Math.abs(vill.x - G.hx) < NARA) oppna(vill); else if (G.lage !== 'ga') vill = null;
      for (const f of fynd) { if (f.tagen) f.t += dt; f.skak = Math.max(0, f.skak - dt); }
      if (G.vy) { if (!luft && G.vy > 0) damm(3, G.hx, G.hy, .7); luft = true; fart = G.vy; } else if (luft) { luft = false; const k = Math.min(1, -fart / 260); if (k > .25) { duns = .06 + k * .1; damm(Math.round(2 + k * 7), G.hx, G.hy, .6 + k); } }
      const s = Math.floor(G.ga); if (G.ga && s !== fot && !G.vy) damm(2, G.hx - G.dir * 5, G.hy, .5); fot = s; if (stilla) return;
      for (const q of korn) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 3 * dt; q.vy -= 60 * dt; } korn = korn.filter(q => q.t < q.l);
      for (const q of glod) { q.t += dt; const u = Math.min(1, q.t / .3), v = Math.max(0, Math.min(1, (q.t - .5) / .3)) ** 2; q.px = (q.x0 + (q.x - q.x0) * u) * (1 - v) + G.hx * v; q.py = (q.y0 + (q.y - q.y0) * (1 - (1 - u) ** 2)) * (1 - v) + (G.hy + 22) * v; } glod = glod.filter(q => q.t < .8);
      for (const f of flockar) { if (f.t >= 0) f.t += dt; else if (G.lage === 'ga' && Math.abs(f.x - G.hx) < (skog ? 40 : 60)) skrams(f, G.dir); }
    },
    // Riddaren: huk vid landning, andra ben på väg ner, lugna andetag när han står still.
    pose(p) { if (G.vy < 0) return { ...p, crouch: 2, ffx: 4, fbx: -7, ffy: -1, fby: -5, bx: -10, by: -31 }; const d = duns ? Math.ceil(duns * 30) : !stilla && !G.vy && !G.ga && G.lage === 'ga' && Math.sin(t * 2.4) > .2 ? 1 : 0; return d ? { ...p, crouch: (p.crouch || 0) + d } : p; },
    // Bakom marken: löv i skogen, droppar i gruvan.
    bak({ L, P, VW, GY, cam }) {
      if (stilla) return;
      if (skog) for (let i = 0; i < Math.min(11, 3 + VW / 45); i++) { const v = 13 + hash(i, 1) * 10, hh = GY + 14, y = (hash(i, 2) * hh + t * v) % hh, b = VW + 40, x = ((hash(i, 3) * b + Math.sin(t * .9 + i * 2) * 13 - t * 6 - cam * .8) % b + b) % b - 20, s = Math.floor(t * 3 + i) % 3; P(Math.round(x), Math.round(y - 6), s === 1 ? 1 : 3, s === 1 ? 3 : 2, ['#86b545', '#578a3c', '#b4d65a'][i % 3]); if (s !== 1) P(Math.round(x) + (s ? 3 : -1), Math.round(y - 6) + (s ? 0 : 1), 1, 1, '#34603a'); }
      else for (let i = Math.floor(cam / 74); i * 74 < cam + VW; i++) { const X = i * 74 + Math.floor(hash(i, 21) * 60); if (X > G.b.hal[0] - 4 && X < G.b.hal[1] + 4) continue; const T0 = 2.4 + hash(i, 22) * 2.2, u = (t + hash(i, 23) * 5) % T0, topp = Math.min(150, GY - hojd(X) - 6), fall = topp - 310 * u * u, x = X - cam, y = GY - hojd(X); if (fall > 0) { P(x, Math.round(y - fall) - 3, 1, 3, '#7fcfe6'); P(x, Math.round(y - fall), 1, 1, '#e6fdff'); } else { const s = u - Math.sqrt(topp / 310); if (s < .24) { const d = 1 + Math.round(s * 22), h = Math.round(Math.sin(s / .24 * Math.PI) * 4) + 1; P(x - d, y - h, 1, 1, '#bff3ff'); P(x + d, y - h, 1, 1, '#bff3ff'); if (s < .1) P(x - 1, y - 1, 3, 1, '#7fcfe6'); } } }
    },
    // Framför marken men bakom riddaren: fynden och fåglar på marken.
    mitt({ L, P, X, Y, VW }) {
      for (const f of fynd) {
        const x = X(f.x) - (f.w >> 1) + (f.skak && !stilla ? Math.round(Math.sin(f.skak * 50) * 1.6) : 0), y = Y(hojd(f.x) + f.y) - f.h + (f.y ? 0 : 1); if (x < -50 || x > VW + 20) continue;
        if (f.typ === 'stubbe') { L.drawImage(A.stubbe, x, y); if (!f.tagen) { P(x + 12, y + 14, 5, 3, '#c2611c'); P(x + 13, y + 14, 3, 2, '#ffc14d'); L.drawImage(A.ljus[1], x + 7, y + 7); } }
        if (f.typ === 'kristall') { L.drawImage(A.kristall, x, y); if (f.tagen && f.t < .7 && !stilla) { L.globalCompositeOperation = 'lighter'; L.globalAlpha = 1 - f.t / .7; L.drawImage(A.kristall, x, y); L.globalCompositeOperation = 'source-over'; const r = 8 + Math.round(f.t * 40); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; P(Math.round(x + 12 + Math.cos(a) * r), Math.round(y + 13 + Math.sin(a) * r * .8), 2, 2, '#c8fbff'); } L.globalAlpha = 1; } }
        if (f.typ === 'sten') { if (f.tagen) { P(x + 1, y, 16, 12, '#07060c'); P(x, y + 1, 18, 10, '#07060c'); P(x + 1, y + 11, 16, 1, T.sten[2]); const d = f.t * f.t * 190; if (!stilla && d < 90) L.drawImage(A.sten[G.b.tema], x + Math.round(Math.min(1, f.t * 4) * 5), y + Math.round(d)); } else { L.drawImage(A.sten[G.b.tema], x, y); P(x + 3, y + 11, 11, 1, '#c2611c'); P(x + 6, y + 11, 5, 1, '#ffc14d'); P(x + 17, y + 4, 1, 5, '#c2611c'); P(x, y + 6, 1, 3, '#8a3f1c'); } }
        if (f.typ === 'kista') { const b = f.tagen ? B.kista2 : B.kista; L.drawImage(b, X(f.x) - (b.width >> 1) + (x - X(f.x) + (f.w >> 1)), Y(hojd(f.x)) - b.height + 2); }
        if (!f.tagen) { const u = stilla ? .25 : (t + f.x * .013) % 2.8; if (u < .5) { const r = Math.round(Math.sin(u * 2 * Math.PI) * 4), gx = x + Math.round(f.w * .72), gy = y + 3; P(gx - r, gy, r * 2 + 1, 1, '#ffe9a8'); P(gx, gy - r, 1, r * 2 + 1, '#ffe9a8'); P(gx, gy, 1, 1, '#fff'); } }
      }
      if (skog) for (const f of flockar) if (f.t < 0) for (const d of f.djur) { const x = X(f.x + d.dx); if (x < -9 || x > VW) continue; const b = A.sitter[(t * 1.7 + d.s * 5) % 3 < .45 ? 1 : 0], y = Y(hojd(f.x + d.dx)) - 8; if (d.s > .5) L.drawImage(b, x - 4, y); else { L.save(); L.translate(x + 5, y); L.scale(-1, 1); L.drawImage(b, 0, 0); L.restore(); } }
    },
    // Framför allt: flygande djur, eldflugor eller glitter, damm och gnistor på väg till riddaren.
    fram({ L, P, X, Y, VW, VH, GY, cam }) {
      if (stilla) return;
      for (const f of flockar) if (f.t >= 0 && f.t < 3) for (const d of f.djur) {
        const u = f.t - d.s * .22; let x, y, dir = f.dir, b; if (skog) { if (u < 0) { x = f.x + d.dx; y = hojd(x) + 3; } else { x = f.x + d.dx + dir * u * (62 + d.s * 40); y = hojd(f.x) + 3 + u * (70 + d.s * 34) + u * u * 26; } b = A.flyger[Math.floor((f.t + d.s) * 11) % 2]; }
        else { if (u < 0) continue; dir = -f.dir; const v = u / 2.1; if (v > 1) continue; x = f.x + f.dir * (120 + d.dx * 1.6 - v * 330); y = hojd(f.x) + 74 + d.s * 26 + (2 * v - 1) ** 2 * Math.max(90, GY - 60) + Math.sin(u * 9 + d.s * 6) * 4; b = A.fladder[Math.floor((f.t + d.s) * 9) % 2]; }
        const sx = X(x), sy = Y(y) - 4; if (sx < -12 || sx > VW + 12 || sy < -10) continue; if (dir < 0) { L.save(); L.translate(sx + 5, sy); L.scale(-1, 1); L.drawImage(b, 0, 0); L.restore(); } else L.drawImage(b, sx - 5, sy);
      }
      L.globalCompositeOperation = 'lighter'; const n = Math.min(15, 4 + Math.floor(VW / 28)), bredd = VW + 30; for (let i = 0; i < n; i++) { const ljus = Math.sin(t * (.9 + hash(i, 31) * .8) + i * 2.3); if (ljus < 0) continue; const x = Math.round(((hash(i, 32) * bredd + Math.sin(t * .5 + i) * 16 - cam) % bredd + bredd) % bredd - 15), y = Math.round(GY - 26 - hash(i, 33) * Math.min(150, VH * .6) + Math.sin(t * .8 + i * 1.7) * 9); L.globalAlpha = Math.min(1, ljus * 1.6); L.drawImage(A.ljus[skog ? 0 : 2], x - 7, y - 7); P(x, y, 1, 1, skog ? '#e8ff90' : '#c8fbff'); if (skog) P(x, y + 1, 1, 1, '#b8e040'); }
      L.globalCompositeOperation = 'source-over'; for (const q of korn) { const s = q.t < q.l * .5 ? 2 : 1; L.globalAlpha = .75 * (1 - q.t / q.l); P(X(q.x), Y(q.y) - s, s, s, q.f); } L.globalAlpha = 1;
      for (const q of glod) if (q.t > 0) { const x = X(q.px), y = Y(q.py); L.drawImage(A.ljus[1], x - 7, y - 7); P(x - 1, y - 3, 2, 7, '#ffb13d'); P(x - 2, y - 1, 4, 3, '#ffe9a8'); P(x - 1, y, 2, 1, '#fff'); }
    }
  };
}

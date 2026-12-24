// Världen i ett enda pixelrutnät: allt ritas i låg upplösning och förstoras lika mycket, så att figurer, mark och bilder hör ihop.
import { createFrame, clearFrame, createFx, composite, posed, toHex } from '../../../lib/pixelfx/core/index.js';
export const hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + 31.7) * 43758.5453; return x - Math.floor(x); };
const duk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const las = src => new Promise((ok, nej) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = () => nej(Error(src)); i.src = '../bilder/' + src; });

// Målad bild → pixelfigur: skär tätt kring figuren, krymp till höjden h, få nivåer per färg och mörk kontur.
// Behåll bara den största sammanhängande figuren (rutorna i bildarken har lösa rester från grannen).
function storst(d, w, h) {
  const nr = new Int32Array(w * h); let bast = 0, bn = 0, n = 0; for (let s = 0; s < nr.length; s++) { if (nr[s] || d[s * 4 + 3] <= 60) continue; const k = [s]; let a = 0; nr[s] = ++n; while (k.length) { const p = k.pop(), x = p % w; a++; for (const q of [x && p - 1, x < w - 1 && p + 1, p - w, p + w]) if (q !== false && q >= 0 && q < nr.length && !nr[q] && d[q * 4 + 3] > 60) { nr[q] = n; k.push(q); } } if (a > bast) { bast = a; bn = n; } }
  for (let i = 0; i < nr.length; i++)if (nr[i] !== bn) d[i * 4 + 3] = 0;
}
function pixla(img, ruta, h, ljus = 1.12, ton = [1, 1, 1]) { // ton: färgstyrka per kanal, så att fienderna syns mot marken
  const [rx, ry, rw, rh] = ruta, a = duk(rw / 4, rh / 4), x = a.getContext('2d', { willReadFrequently: true }); x.drawImage(img, rx, ry, rw, rh, 0, 0, a.width, a.height);
  const D = x.getImageData(0, 0, a.width, a.height), d = D.data; storst(d, a.width, a.height); let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
  for (let j = 0; j < a.height; j++)for (let i = 0; i < a.width; i++)if (d[(j * a.width + i) * 4 + 3] > 60) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  const w = Math.round((x1 - x0 + 1) / (y1 - y0 + 1) * h), b = duk(w + 2, h + 2), g = b.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(img, rx + x0 * 4, ry + y0 * 4, (x1 - x0 + 1) * 4, (y1 - y0 + 1) * 4, 1, 1, w, h);
  const m = g.getImageData(0, 0, b.width, b.height), p = m.data, W = b.width, fyll = new Uint8Array(W * b.height);
  for (let i = 0; i < fyll.length; i++) { fyll[i] = p[i * 4 + 3] > 120 ? 1 : 0; for (let k = 0; k < 3; k++)p[i * 4 + k] = Math.min(255, Math.round((p[i * 4 + k] * ljus * ton[k] + 6) / 15) * 15); p[i * 4 + 3] = fyll[i] * 255; }
  for (let i = 0; i < fyll.length; i++)if (!fyll[i] && ((i % W && fyll[i - 1]) || (i % W < W - 1 && fyll[i + 1]) || fyll[i - W] || fyll[i + W])) { p[i * 4] = 16; p[i * 4 + 1] = 12; p[i * 4 + 2] = 24; p[i * 4 + 3] = 255; }
  g.putImageData(m, 0, 0); return b;
}
export async function bilder() {
  const [fi, ch, lo, gruva, smedja, fri, skog, berg, inne] = await Promise.all(['depth-enemies-v1.webp', 'depth-characters-v1.webp', 'depth-loot-v1.webp', 'entrance-mine-v1.webp', 'forge-exterior-v2.webp', 'depth-guardian-free-v1.webp', 'forest-landscape-v2.webp', 'mine-landscape-v2.webp', 'forge-landscape-v2.webp'].map(las));
  const hel = i => [0, 0, i.width, i.height], c = (i, k, r, K, Rr) => [k * i.width / K, r * i.height / Rr, i.width / K, i.height / Rr];
  return {
    krabba: [30, 34, 28].map((h, k) => pixla(fi, c(fi, k, 0, 3, 2), h, 1.6, [1.35, .85, .6])), larv: [24, 33, 28].map((h, k) => pixla(fi, c(fi, k, 1, 3, 2), h, 1.7, [1.05, .85, 1.45])),
    vaktare: pixla(ch, [ch.width * .5985, 0, ch.width * .4015, ch.height], 78), fri: pixla(fri, hel(fri), 104), kista: pixla(lo, c(lo, 0, 0, 2, 2), 28), kista2: pixla(lo, c(lo, 1, 0, 2, 2), 36), gruva: pixla(gruva, hel(gruva), 84), smedja: pixla(smedja, hel(smedja), 104), land: { skog, berg, inne }
  };
}
export function bakgrund(img, h, spegla, ton) {
  const b = duk(h * 2, h), g = b.getContext('2d'); g.imageSmoothingQuality = 'high'; if (spegla) { g.translate(b.width, 0); g.scale(-1, 1); } g.drawImage(img, 0, 0, b.width, h); if (ton) { g.fillStyle = ton; g.fillRect(0, 0, b.width, h); } return b;
}

// Marken: höjder ur banans trappsteg, mossa eller kristallsten överst, murade stenar i jorden, mörkare neråt.
const TEMA = { skog: { topp: ['#b4d65a', '#86b545', '#578a3c', '#34603a'], jord: ['#3a2b40', '#2c2033', '#1f1727', '#15101c'], sten: ['#7f8a92', '#5c6673', '#414a59'] }, gruva: { topp: ['#8fb7c4', '#64899c', '#46647c', '#33495f'], jord: ['#2b2c43', '#212236', '#181928', '#10111c'], sten: ['#69708f', '#4b5270', '#373c56'] } };
export const DJUP = 96, UPP = 44;
export function mark(langd, hojd, tema, hal) {
  const T = TEMA[tema], b = duk(langd, DJUP + UPP), g = b.getContext('2d'), px = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  const jord = g.createImageData(b.width, b.height), rgb = T.jord.map(f => [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16)));
  const ihal = x => hal && x >= hal[0] && x < hal[1];
  for (let x = 0; x < langd; x++) { if (ihal(x)) continue; const t = UPP - hojd(x), D = b.height - t; for (let y = 0; y < D; y++) { const n = y / 74 + (hash(x >> 1, y >> 1) - .5) * .2, f = rgb[Math.max(0, Math.min(3, Math.floor(n * 4)))], i = ((t + y) * b.width + x) * 4; jord.data[i] = f[0]; jord.data[i + 1] = f[1]; jord.data[i + 2] = f[2]; jord.data[i + 3] = 255; } }
  g.putImageData(jord, 0, 0);
  // stenar i förband, urtag där slumpen vill
  for (let r = 0; r < 9; r++)for (let k = -1; k < langd / 17 + 1; k++) {
    const v = hash(k, r + 50); if (v > .62) continue; const w = 10 + Math.floor(hash(k, r) * 6), h = 7 + Math.floor(hash(r, k) * 3), x = k * 17 + (r % 2) * 8, y = r * 11 + 10, m = Math.min(hojd(x), hojd(x + w)), t = UPP - m + y; if (ihal(x - 1) || ihal(x + w + 1) || t + h > b.height || Math.abs(hojd(x) - hojd(x + w)) > 0) continue;
    const d = Math.min(2, Math.floor(r / 3)); g.globalAlpha = r > 5 ? .35 : r > 3 ? .6 : .9; px(x, t + 1, w, h - 2, T.sten[Math.min(2, d + 1)]); px(x + 1, t, w - 2, h, T.sten[Math.min(2, d + 1)]); px(x + 1, t, w - 3, 1, T.sten[d]); px(x, t + 1, 1, h - 3, T.sten[d]); px(x + 1, t + h - 1, w - 2, 1, T.jord[2]); px(x + 3 + Math.floor(v * 9), t + 3, 2, 1, T.sten[2]); g.globalAlpha = 1;
  }
  for (let x = 0; x < langd; x++) {
    if (ihal(x)) continue; const H = hojd(x), t = UPP - H, hang = 3 + Math.floor(hash(x >> 1, 7) * 4) + (hash(x >> 2, 9) > .8 ? 5 : 0);
    px(x, t, 1, 1, T.topp[0]); px(x, t + 1, 1, 2, T.topp[hash(x, 3) > .3 ? 1 : 2]); px(x, t + 3, 1, hang - 2, T.topp[2]); px(x, t + hang, 1, 2, T.topp[3]);
    if (tema === 'skog' && hash(x, 5) > .55) px(x, t - 1 - Math.floor(hash(x, 6) * 3), 1, 3, T.topp[hash(x, 8) > .5 ? 1 : 2]);
    for (const s of [-1, 1]) if (hojd(x + s) < H || ihal(x + s)) { const ned = ihal(x + s) ? b.height : H - hojd(x + s); px(x, t + 4, 1, ned, T.jord[3]); px(x - s, t + 5, 1, ned - 2, T.sten[2]); }
  }
  for (let x = 14; x < langd - 14; x += 23) { // ormbunkar, svampar, kristaller
    const v = hash(x, 11), X = x + Math.floor(v * 12), H = hojd(X), t = UPP - H; if (ihal(X - 6) || ihal(X + 6) || hojd(X - 6) !== H || hojd(X + 6) !== H) continue;
    if (tema === 'gruva') { if (v > .6) { const h = 6 + Math.floor(hash(x, 12) * 9); for (let i = 0; i < h; i++) { const w = i < 3 ? i + 1 : 4; px(X - (w >> 1), t - h + i, w, 1, '#3fb3c4'); px(X - (w >> 1), t - h + i, 1, 1, '#c8fbff'); } px(X + 3, t - 4, 2, 4, '#2a7f96'); } }
    else if (v > .5) for (let i = -5; i <= 5; i++) { const y = Math.round(9 - i * i * .22 - Math.abs(i) * .4); px(X + i, t - Math.max(1, y - Math.abs(i)), 1, 2, i % 2 ? '#578a3c' : '#86b545'); if (!(i % 2)) px(X + i, t - Math.max(1, y - Math.abs(i)) + 2, 1, 2, '#34603a'); }
    else if (v > .36) { px(X, t - 4, 2, 4, '#d9c9a3'); px(X - 2, t - 6, 6, 2, '#d9793f'); px(X - 1, t - 7, 4, 1, '#f2b06a'); }
  }
  return b;
}
export function fyr(g, x, y, F = 0) { // stentorn med eldskål
  const P = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
  for (let r = 0; r < 12; r++) { const w = 36 - r, Y = -7 - r * 7; P(-w / 2 - 1, Y, w + 2, 8, '#100c18'); for (let k = 0; k < 3; k++) { const bw = Math.floor(w / 3); const s = Math.floor(hash(r, k) * 3); P(-w / 2 + k * bw + (r % 2), Y + 1, bw - 1, 6, ['#5b6579', '#4b5468', '#667187'][s]); P(-w / 2 + k * bw + (r % 2), Y + 1, bw - 1, 1, '#8b97a8'); } }
  P(-24, -92, 48, 7, '#100c18'); P(-23, -91, 46, 4, '#7a8598'); P(-23, -91, 46, 1, '#b5c0cc'); P(-16, -100, 32, 9, '#100c18'); P(-14, -99, 28, 6, '#8a5a34'); P(-14, -99, 28, 1, '#d39a55'); P(-5, -26, 10, 26, '#100c18'); P(-4, -24, 8, 24, F ? '#6b3a1c' : '#1b1726');
}

const N = 256, OX = 128, OY = 200, ram = createFrame(N, N), fc = duk(N, N), fg = fc.getContext('2d'), fp = new ImageData(N, N), hex = new Map(), smedfarg = new Map(), brun = c => { const [r, g, b] = c.match(/\w\w/g).map(v => parseInt(v, 16)); return `rgb(${Math.min(255, r * 1.02) | 0},${g * .72 | 0},${b * .5 | 0})`; };
export const effekt = (mod, o = {}) => createFx(mod, { x: OX, y: OY, ...o });
export function ritaFx(g, f, x, y, spar) { // spar: eld och slem ritas om 15 gånger i sekunden, annars bara ut (de är dyra). Utanför bild kostar inget.
  if (x < -90 || x > g.canvas.width + 90) return;
  if (spar) { const nu = performance.now(); if (!f._duk || nu - f._nar > 66) { f._duk ||= duk(N, N); f._nar = nu; const c = f._duk.getContext('2d'); clearFrame(ram); f.draw(ram); composite(ram, fp.data); c.putImageData(fp, 0, 0); } g.drawImage(f._duk, Math.round(x - OX), Math.round(y - OY)); return; }
  clearFrame(ram); f.draw(ram); composite(ram, fp.data); fg.putImageData(fp, 0, 0); g.drawImage(fc, Math.round(x - OX), Math.round(y - OY)); }
export function ritaPose(g, pose, x, y, dir = 1, smed = false, svard = 1) { const r = posed(pose); x = Math.round(x); y = Math.round(y); for (let i = 0; i < r.n; i++) { const c = r.color[i]; if (!hex.has(c)) { hex.set(c, toHex(c) === '#f53cd1' ? '#868995' : toHex(c)); smedfarg.set(c, brun(toHex(c))); } const h = hex.get(c), k = KLINGA[h]; g.fillStyle = k && svard > 1 ? k[svard - 2] : smed ? smedfarg.get(c) : h; g.fillRect(x + (dir < 0 ? -r.xs[i] - 1 : r.xs[i]), y + r.ys[i], 1, 1); } }
// klingans tre färger: [glödsvärdet, stjärnsvärdet]
const KLINGA = { '#ffffff': ['#fff1b0', '#e6fbff'], '#e8edf6': ['#ffa53d', '#5fd9f5'], '#68748f': ['#c2411c', '#5a5fd0'] };
export function ritaSvard(g, niva) { // svärdet i smedjans lista, 17 × 38
  const [a, b, c] = ['#ffffff', '#e8edf6', '#68748f'].map(f => niva > 1 ? KLINGA[f][niva - 2] : f), P = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  for (let y = 0; y < 25; y++) { const w = y < 1 ? 1 : y < 3 ? 3 : 5; P(8 - (w >> 1) - 1, y + 1, w + 2, 1, '#100c18'); P(8 - (w >> 1), y + 1, w, 1, c); P(8 - (w >> 1), y + 1, Math.max(1, w - 2), 1, b); if (y > 2) P(7, y + 1, 1, 1, a); } P(8, 0, 1, 1, '#100c18');
  P(1, 25, 15, 5, '#100c18'); P(2, 26, 13, 3, '#b8862a'); P(2, 26, 13, 1, '#ffd84a'); P(6, 29, 5, 6, '#100c18'); P(7, 29, 3, 5, '#7a3a24'); P(5, 33, 7, 5, '#100c18'); P(6, 34, 5, 3, '#ffd84a');
}
export function skold(g, x, y, varm) { // 34 bred, 36 hög, mitten i x
  for (let i = 0; i < 37; i++) { const w = i < 20 ? 34 : Math.round(34 * Math.sqrt(Math.max(0, 1 - ((i - 20) / 17) ** 2))); if (w < 2) continue; const X = Math.round(x - w / 2), Y = Math.round(y + i); g.fillStyle = '#100c18'; g.fillRect(X - 1, Y, w + 2, 1); g.fillStyle = i < 1 || i > 34 ? '#100c18' : '#c7d1de'; g.fillRect(X, Y, w, 1); if (i > 2 && w > 6) { g.fillStyle = varm ? '#6b3040' : i < 16 ? '#3f4c68' : '#35405a'; g.fillRect(X + 2, Y, w - 4, 1); } }
}

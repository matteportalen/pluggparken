/* Genererar en helt fristående, interaktiv HTML-resedagbok med karta, Wrapped-statistik, tidslinje och PDF-utskrift. */
(() => {
  'use strict';

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtSek(n) {
    const val = Math.round(Number(n) || 0);
    return val.toLocaleString('sv-SE') + ' kr';
  }

  function fmtDateShort(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' });
  }

  function fmtDateLong(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  function computeStats(sorted, categories) {
    const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));
    const totalSek = sorted.reduce((s, p) => s + (Number(p.sek) || 0), 0);
    const days = Array.from(new Set(sorted.map((p) => p.dateStr).filter(Boolean))).sort();
    const dayCount = Math.max(1, days.length);
    const avgPerDay = totalSek / dayCount;

    const byDay = {};
    const byCat = {};
    let drinksCount = 0;
    let maxItem = null;
    let minItem = null;

    for (const p of sorted) {
      const sek = Number(p.sek) || 0;
      if (p.dateStr) byDay[p.dateStr] = (byDay[p.dateStr] || 0) + sek;
      const cid = p.category || 'ovrigt';
      if (!byCat[cid]) {
        const meta = catMap[cid] || { id: cid, label: cid, icon: '📦' };
        byCat[cid] = { ...meta, total: 0, count: 0 };
      }
      byCat[cid].total += sek;
      byCat[cid].count += 1;
      if (cid === 'kaffe' || cid === 'dryck') drinksCount += 1;
      if (!maxItem || sek > (Number(maxItem.sek) || 0)) maxItem = p;
      if (!minItem || sek < (Number(minItem.sek) || 0)) minItem = p;
    }

    let maxDay = null;
    for (const [d, sum] of Object.entries(byDay)) {
      if (!maxDay || sum > maxDay.sum) maxDay = { dateStr: d, sum };
    }

    const catBreakdown = Object.values(byCat).sort((a, b) => b.total - a.total);
    const pinnedCount = sorted.filter(
      (p) => p.location && Number.isFinite(Number(p.location.lat)) && Number.isFinite(Number(p.location.lng))
    ).length;

    const dateRange = days.length === 0
      ? ''
      : days.length === 1
        ? fmtDateLong(days[0])
        : `${fmtDateShort(days[0])} – ${fmtDateShort(days[days.length - 1])}`;

    return {
      totalSek,
      days,
      dayCount,
      avgPerDay,
      drinksCount,
      maxItem,
      minItem,
      maxDay,
      catBreakdown,
      pinnedCount,
      dateRange
    };
  }

  function buildDiaryHtml({ title, purchases, categories }) {
    const tripTitle = (title || 'Min resa').trim() || 'Min resa';
    const sorted = [...(purchases || [])].sort((a, b) => {
      const ka = `${a.dateStr || ''}T${a.timeStr || '00:00'}`;
      const kb = `${b.dateStr || ''}T${b.timeStr || '00:00'}`;
      if (ka !== kb) return ka.localeCompare(kb);
      return (a.ts || 0) - (b.ts || 0);
    });

    const stats = computeStats(sorted, categories);
    const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));

    const dayTotals = {};
    for (const p of sorted) {
      dayTotals[p.dateStr] = (dayTotals[p.dateStr] || 0) + (Number(p.sek) || 0);
    }

    const maxCatTotal = stats.catBreakdown.length ? stats.catBreakdown[0].total : 1;
    const catBarsHtml = stats.catBreakdown.map((c) => {
      const pct = Math.max(4, Math.round((c.total / Math.max(1, maxCatTotal)) * 100));
      const share = stats.totalSek > 0 ? Math.round((c.total / stats.totalSek) * 100) : 0;
      return `
        <div class="cat-bar-row">
          <div class="cat-bar-label"><span>${esc(c.icon)} ${esc(c.label)}</span><strong>${esc(fmtSek(c.total))} <em>(${share}%)</em></strong></div>
          <div class="cat-bar-track"><div class="cat-bar-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join('');

    const itemImages = (p) => {
      if (!p) return [];
      if (Array.isArray(p.images) && p.images.length) {
        return p.images.filter((s) => typeof s === 'string' && s.length > 0);
      }
      return p.imageDataUrl ? [p.imageDataUrl] : [];
    };

    const mappedData = sorted
      .filter((p) => p.location && Number.isFinite(Number(p.location.lat)) && Number.isFinite(Number(p.location.lng)))
      .map((p, idx) => {
        const cat = catMap[p.category] || { label: 'Övrigt', icon: '📦' };
        const imgs = itemImages(p);
        return {
          idx: idx + 1,
          dateStr: p.dateStr || '',
          timeStr: p.timeStr || '',
          note: p.note || cat.label,
          catIcon: cat.icon,
          catLabel: cat.label,
          sek: Math.round(Number(p.sek) || 0),
          orig: p.currency && p.currency !== 'SEK' ? `${p.amount} ${p.currency}` : '',
          lat: Number(p.location.lat),
          lng: Number(p.location.lng),
          locLabel: p.location.label || `${Number(p.location.lat).toFixed(4)}, ${Number(p.location.lng).toFixed(4)}`,
          img: imgs[0] || ''
        };
      });

    const daysGrouped = [];
    const seenDays = new Map();
    for (const p of sorted) {
      const d = p.dateStr || '';
      if (!seenDays.has(d)) {
        const entry = { dateStr: d, items: [] };
        seenDays.set(d, entry);
        daysGrouped.push(entry);
      }
      seenDays.get(d).items.push(p);
    }

    const timelineHtml = daysGrouped.map((g, i) => {
      const cards = g.items.map((p) => {
        const cat = catMap[p.category] || { label: 'Övrigt', icon: '📦' };
        const showOrig = p.currency && p.currency !== 'SEK';
        const origText = showOrig
          ? `${Number(p.amount).toLocaleString('sv-SE', { maximumFractionDigits: 2 })} ${p.currency}`
          : '';
        const hasLoc = p.location && Number.isFinite(Number(p.location.lat)) && Number.isFinite(Number(p.location.lng));
        const pinHtml = hasLoc
          ? `<a class="pin" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.location.lat},${p.location.lng}`)}" target="_blank" rel="noopener">📍 ${esc(p.location.label || 'Google Maps')}</a>`
          : '';
        const imgs = itemImages(p);
        const baseCap = `${p.note || cat.label} — ${fmtSek(p.sek)}`;
        const photoHtml = imgs.length
          ? `<div class="card-photo" data-full="${esc(imgs[0])}" data-cap="${esc(imgs.length > 1 ? `${baseCap} (Bild 1 av ${imgs.length})` : baseCap)}"><img src="${imgs[0]}" alt="${esc(p.note || cat.label)}">${imgs.length > 1 ? `<span class="photo-badge">1 / ${imgs.length}</span>` : ''}</div>`
            + (imgs.length > 1
              ? `<div class="card-thumbs">${imgs.slice(1).map((src, ti) => `<button type="button" class="card-thumb" data-full="${esc(src)}" data-cap="${esc(`${baseCap} (Bild ${ti + 2} av ${imgs.length})`)}"><img src="${src}" alt="${esc(`${p.note || cat.label} bild ${ti + 2}`)}"></button>`).join('')}</div>`
              : '')
          : `<div class="card-photo placeholder">${esc(cat.icon)}</div>`;
        return `
          <article class="card">
            ${photoHtml}
            <div class="card-body">
              <div class="card-top">
                <div class="card-title">${esc(p.note || cat.label)}</div>
                <div class="card-price">
                  <strong>${esc(fmtSek(p.sek))}</strong>
                  ${origText ? `<span>${esc(origText)}</span>` : ''}
                </div>
              </div>
              <div class="card-meta">
                <span class="badge">${esc(cat.icon)} ${esc(cat.label)}</span>
                ${p.timeStr ? `<span>${esc(p.timeStr)}</span>` : ''}
                ${pinHtml}
              </div>
            </div>
          </article>
        `;
      }).join('');
      return `
        <section class="day-sec">
          <div class="day-head">
            <div>
              <span class="day-num">Dag ${i + 1}</span>
              <h2>${esc(fmtDateLong(g.dateStr) || 'Resedag')}</h2>
            </div>
            <div class="day-sum">${esc(fmtSek(dayTotals[g.dateStr] || 0))}</div>
          </div>
          <div class="cards">${cards}</div>
        </section>
      `;
    }).join('');

    const jsonData = JSON.stringify(mappedData).replace(/</g, '\\u003c');
    const daysJson = JSON.stringify(stats.days.map((d, i) => ({ dateStr: d, label: `Dag ${i + 1} · ${fmtDateShort(d)}` }))).replace(/</g, '\\u003c');

    return `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(tripTitle)} — Resedagbok</title>
<style>
  :root {
    --bg: #F4F7FB;
    --card: #FFFFFF;
    --ink: #162244;
    --muted: #5C6B8A;
    --line: #DCE4F2;
    --navy: #1D2B53;
    --teal: #0E5E75;
    --accent: #0E9F6E;
    --amber: #F2B707;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--ink);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, system-ui, sans-serif;
    line-height: 1.45;
  }
  .wrap { max-width: 920px; margin: 0 auto; padding: 0 18px 64px; }
  .cover {
    background: linear-gradient(145deg, var(--navy) 0%, var(--teal) 100%);
    color: #fff;
    padding: 46px 24px 36px;
    border-radius: 0 0 32px 32px;
    margin-bottom: 24px;
    box-shadow: 0 12px 32px rgba(29, 43, 83, 0.2);
  }
  .cover-inner { max-width: 920px; margin: 0 auto; }
  .eyebrow { font-size: 12px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; opacity: 0.8; }
  .cover h1 { margin: 8px 0 6px; font-size: clamp(32px, 6vw, 50px); line-height: 1.05; letter-spacing: -0.02em; }
  .cover-date { font-size: 17px; opacity: 0.9; font-weight: 600; margin-bottom: 22px; }
  .cover-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; }
  .cstat { background: rgba(255,255,255,0.14); border-radius: 16px; padding: 14px 16px; backdrop-filter: blur(4px); }
  .cstat span { display: block; font-size: 12px; opacity: 0.82; }
  .cstat strong { display: block; font-size: 24px; margin-top: 2px; font-variant-numeric: tabular-nums; }
  .actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 20px; }
  .btn {
    border: 0; border-radius: 999px; padding: 11px 20px; font: inherit; font-weight: 800; font-size: 14px;
    cursor: pointer; background: var(--accent); color: #fff; box-shadow: 0 4px 14px rgba(14,159,110,0.35);
  }
  .panel {
    background: var(--card); border: 1px solid var(--line); border-radius: 22px;
    padding: 20px; margin-bottom: 22px; box-shadow: 0 4px 16px rgba(22,34,68,0.05);
  }
  .panel h2 { margin: 0 0 14px; font-size: 20px; }
  .wrapped-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 18px; }
  .wcard { background: #F8FAFE; border: 1px solid var(--line); border-radius: 16px; padding: 14px; }
  .wcard .wlbl { font-size: 12px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
  .wcard .wval { font-size: 20px; font-weight: 800; margin-top: 4px; color: var(--ink); }
  .wcard .wsub { font-size: 13px; color: var(--muted); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cat-bar-row { margin-bottom: 10px; }
  .cat-bar-label { display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 4px; }
  .cat-bar-label em { font-style: normal; color: var(--muted); font-weight: 600; font-size: 12px; }
  .cat-bar-track { height: 10px; border-radius: 999px; background: #EAF0F9; overflow: hidden; }
  .cat-bar-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--accent), #10B981); }

  /* Map */
  .map-chips { display: flex; gap: 7px; overflow-x: auto; padding-bottom: 10px; }
  .mchip {
    flex-shrink: 0; border: 1.5px solid var(--line); background: #fff; color: var(--muted);
    border-radius: 999px; padding: 7px 13px; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer;
  }
  .mchip.active { background: var(--navy); border-color: var(--navy); color: #fff; }
  .map-wrap { position: relative; height: 420px; border-radius: 18px; overflow: hidden; background: #E5ECF5; touch-action: none; cursor: grab; user-select: none; }
  .map-wrap.dragging { cursor: grabbing; }
  .map-tiles, .map-svg, .map-pins { position: absolute; inset: 0; }
  .map-tile { position: absolute; width: 256px; height: 256px; pointer-events: none; -webkit-user-drag: none; }
  .map-svg { width: 100%; height: 100%; pointer-events: none; z-index: 3; }
  .map-pins { z-index: 5; pointer-events: none; }
  .mpin {
    position: absolute; transform: translate(-50%, -100%); pointer-events: auto; cursor: pointer;
    background: var(--navy); color: #fff; border: 2px solid #fff; border-radius: 999px;
    min-width: 28px; height: 28px; padding: 0 7px; font-size: 12px; font-weight: 800;
    display: inline-flex; align-items: center; justify-content: center;
    box-shadow: 0 3px 8px rgba(0,0,0,0.28);
  }
  .mpin.active { background: var(--accent); transform: translate(-50%, -112%) scale(1.12); z-index: 9; }
  .map-ctrls { position: absolute; right: 10px; top: 10px; z-index: 12; display: flex; flex-direction: column; gap: 6px; }
  .mctrl {
    border: 1px solid rgba(220,228,242,0.9); background: rgba(255,255,255,0.96); color: var(--ink);
    border-radius: 11px; height: 36px; min-width: 36px; padding: 0 10px; font: inherit; font-weight: 800;
    font-size: 14px; cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,0.16);
  }
  .map-attr { position: absolute; left: 8px; bottom: 8px; z-index: 12; background: rgba(255,255,255,0.86); padding: 2px 7px; border-radius: 6px; font-size: 11px; color: var(--muted); text-decoration: none; }
  .map-popup {
    display: none; margin-top: 12px; background: #F8FAFE; border: 1px solid var(--line);
    border-radius: 16px; padding: 12px; gap: 12px; align-items: center;
  }
  .map-popup.show { display: flex; }
  .map-popup img, .map-popup .pop-ph { width: 68px; height: 68px; border-radius: 12px; object-fit: cover; flex-shrink: 0; background: #EAF0F9; display: grid; place-items: center; font-size: 28px; }
  .map-popup .pop-body { flex: 1; min-width: 0; }
  .map-popup .pop-title { font-weight: 800; font-size: 16px; }
  .map-popup .pop-meta { font-size: 13px; color: var(--muted); margin-top: 2px; }
  .map-popup a { display: inline-block; margin-top: 6px; color: #1D4ED8; font-weight: 700; font-size: 13px; text-decoration: none; }

  /* Timeline */
  .day-sec { margin-bottom: 28px; }
  .day-head { display: flex; justify-content: space-between; align-items: flex-end; padding: 0 4px 10px; border-bottom: 2px solid var(--line); margin-bottom: 14px; }
  .day-num { font-size: 11px; font-weight: 800; color: var(--accent); text-transform: uppercase; letter-spacing: 0.08em; }
  .day-head h2 { margin: 2px 0 0; font-size: 22px; }
  .day-head h2::first-letter { text-transform: uppercase; }
  .day-sum { font-size: 20px; font-weight: 800; color: var(--navy); font-variant-numeric: tabular-nums; }
  .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 20px; overflow: hidden; box-shadow: 0 4px 14px rgba(22,34,68,0.05); display: flex; flex-direction: column; break-inside: avoid; }
  .card-photo { position: relative; width: 100%; height: 210px; background: #EDF2FA; overflow: hidden; cursor: zoom-in; }
  .card-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .card-photo.placeholder { display: grid; place-items: center; font-size: 54px; cursor: default; }
  .photo-badge { position: absolute; right: 10px; bottom: 10px; background: rgba(15, 23, 42, 0.78); color: #fff; font-size: 11px; font-weight: 800; padding: 4px 9px; border-radius: 999px; }
  .card-thumbs { display: flex; gap: 6px; padding: 8px 10px 0; overflow-x: auto; }
  .card-thumb { flex: 0 0 60px; width: 60px; height: 60px; border: 0; padding: 0; border-radius: 10px; overflow: hidden; background: #EDF2FA; cursor: zoom-in; }
  .card-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .card-body { padding: 14px; display: flex; flex-direction: column; gap: 8px; }
  .card-top { display: flex; justify-content: space-between; gap: 10px; align-items: flex-start; }
  .card-title { font-weight: 800; font-size: 17px; line-height: 1.25; }
  .card-price { text-align: right; flex-shrink: 0; font-variant-numeric: tabular-nums; }
  .card-price strong { display: block; color: var(--accent); font-size: 17px; }
  .card-price span { display: block; color: var(--muted); font-size: 12px; font-weight: 600; }
  .card-meta { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 12.5px; color: var(--muted); }
  .badge { background: var(--bg); padding: 3px 9px; border-radius: 999px; font-weight: 700; color: var(--ink); }
  .pin { background: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE; padding: 3px 9px; border-radius: 999px; font-weight: 700; text-decoration: none; }

  .lightbox { position: fixed; inset: 0; background: rgba(10,15,30,0.96); display: none; flex-direction: column; align-items: center; justify-content: center; padding: 60px 16px 24px; z-index: 90; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
  .lightbox.open { display: flex; }
  .lightbox img { max-width: 100%; max-height: 76vh; border-radius: 14px; transition: transform 0.2s ease; }
  .lightbox p { color: #fff; font-weight: 700; margin: 12px 0 0; text-align: center; }
  .lightbox .lb-count { position: fixed; top: 20px; left: 16px; background: rgba(255,255,255,0.16); color: #fff; padding: 6px 12px; border-radius: 999px; font-size: 13px; font-weight: 800; }
  .lightbox .lb-close { position: fixed; top: 16px; right: 16px; width: 44px; height: 44px; border-radius: 50%; border: 0; background: rgba(255,255,255,0.2); color: #fff; font-size: 20px; cursor: pointer; z-index: 92; }
  .lightbox .lb-nav { position: fixed; top: 50%; transform: translateY(-50%); width: 44px; height: 44px; border-radius: 50%; border: 0; background: rgba(255,255,255,0.16); color: #fff; font-size: 28px; line-height: 1; cursor: pointer; z-index: 92; display: grid; place-items: center; }
  .lightbox .lb-prev { left: 10px; }
  .lightbox .lb-next { right: 10px; }
  .lightbox .lb-nav.hidden { display: none; }

  .footer { text-align: center; color: var(--muted); font-size: 13px; margin-top: 32px; }

  @media print {
    body { background: #fff; }
    .cover { border-radius: 18px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .actions, .map-ctrls, .map-chips, .lightbox { display: none !important; }
    .panel, .card { box-shadow: none; break-inside: avoid; }
    .cards { grid-template-columns: repeat(2, 1fr); }
    .card-photo { height: 150px; }
    .cat-bar-fill, .mpin, .pin { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
</style>
</head>
<body>
  <header class="cover">
    <div class="cover-inner">
      <div class="eyebrow">Resedagbok</div>
      <h1>${esc(tripTitle)}</h1>
      <div class="cover-date">${esc(stats.dateRange || 'Sparat minne')}</div>
      <div class="cover-stats">
        <div class="cstat"><span>Totalt handlat</span><strong>${esc(fmtSek(stats.totalSek))}</strong></div>
        <div class="cstat"><span>Snitt per dag</span><strong>${esc(fmtSek(stats.avgPerDay))}</strong></div>
        <div class="cstat"><span>Antal köp</span><strong>${sorted.length} st</strong></div>
        <div class="cstat"><span>Kaffe &amp; dryck</span><strong>${stats.drinksCount} ☕🥤</strong></div>
      </div>
      <div class="actions">
        <button class="btn" type="button" onclick="window.print()">🖨️ Skriv ut / Spara som PDF</button>
      </div>
    </div>
  </header>

  <main class="wrap">
    <section class="panel">
      <h2>Resan i siffror</h2>
      <div class="wrapped-grid">
        ${stats.maxItem ? `<div class="wcard"><div class="wlbl">💸 Dyraste köpet</div><div class="wval">${esc(fmtSek(stats.maxItem.sek))}</div><div class="wsub">${esc(stats.maxItem.note || (catMap[stats.maxItem.category] || {}).label || '')}</div></div>` : ''}
        ${stats.minItem ? `<div class="wcard"><div class="wlbl">🪙 Billigaste köpet</div><div class="wval">${esc(fmtSek(stats.minItem.sek))}</div><div class="wsub">${esc(stats.minItem.note || (catMap[stats.minItem.category] || {}).label || '')}</div></div>` : ''}
        ${stats.maxDay ? `<div class="wcard"><div class="wlbl">🔥 Dyraste dagen</div><div class="wval">${esc(fmtSek(stats.maxDay.sum))}</div><div class="wsub">${esc(fmtDateLong(stats.maxDay.dateStr))}</div></div>` : ''}
        <div class="wcard"><div class="wlbl">📍 Platser på kartan</div><div class="wval">${stats.pinnedCount} st</div><div class="wsub">${stats.dayCount} ${stats.dayCount === 1 ? 'resedag' : 'resedagar'}</div></div>
      </div>
      ${catBarsHtml}
    </section>

    ${mappedData.length ? `
    <section class="panel" id="mapSection">
      <h2>Resekarta &amp; rutt</h2>
      <div class="map-chips" id="dayChips"></div>
      <div class="map-wrap" id="mapWrap">
        <div class="map-tiles" id="mapTiles"></div>
        <svg class="map-svg" id="mapSvg"></svg>
        <div class="map-pins" id="mapPins"></div>
        <div class="map-ctrls">
          <button class="mctrl" type="button" id="mZoomIn">+</button>
          <button class="mctrl" type="button" id="mZoomOut">−</button>
          <button class="mctrl" type="button" id="mLayer">🛰️</button>
          <button class="mctrl" type="button" id="mFit" title="Visa alla">⌖</button>
        </div>
        <a class="map-attr" id="mapAttr" href="https://www.esri.com/" target="_blank" rel="noopener">© Esri World Street Map</a>
      </div>
      <div class="map-popup" id="mapPopup"></div>
    </section>` : ''}

    ${timelineHtml || '<section class="panel"><p>Inga köp registrerade ännu.</p></section>'}

    <footer class="footer">Skapad med Resekassa · ${esc(new Date().toLocaleDateString('sv-SE'))}</footer>
  </main>

  <div class="lightbox" id="lb">
    <div class="lb-count" id="lbCount"></div>
    <button class="lb-close" type="button" id="lbClose" aria-label="Stäng">✕</button>
    <button class="lb-nav lb-prev" type="button" id="lbPrev" aria-label="Föregående">‹</button>
    <button class="lb-nav lb-next" type="button" id="lbNext" aria-label="Nästa">›</button>
    <img id="lbImg" alt="">
    <p id="lbCap"></p>
  </div>

<script>
(() => {
  const lb = document.getElementById('lb');
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCap');
  const lbCount = document.getElementById('lbCount');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const lbPhotos = Array.from(document.querySelectorAll('.card-photo[data-full], .card-thumb[data-full]'));
  let lbIdx = 0;

  function showLb(i) {
    if (!lbPhotos.length) return;
    lbIdx = (i + lbPhotos.length) % lbPhotos.length;
    const el = lbPhotos[lbIdx];
    lbImg.style.transition = 'none';
    lbImg.style.transform = 'translateX(0)';
    lbImg.src = el.dataset.full;
    lbCap.textContent = el.dataset.cap || '';
    lbCount.textContent = (lbIdx + 1) + ' / ' + lbPhotos.length;
    const many = lbPhotos.length > 1;
    lbPrev.classList.toggle('hidden', !many);
    lbNext.classList.toggle('hidden', !many);
    lb.classList.add('open');
  }

  lbPhotos.forEach((el, i) => {
    el.addEventListener('click', () => showLb(i));
  });
  lbPrev.onclick = (e) => { e.stopPropagation(); showLb(lbIdx - 1); };
  lbNext.onclick = (e) => { e.stopPropagation(); showLb(lbIdx + 1); };
  document.getElementById('lbClose').onclick = () => lb.classList.remove('open');
  lb.onclick = (e) => { if (e.target === lb) lb.classList.remove('open'); };

  let sx = 0, dx = 0, sw = false;
  lb.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || lbPhotos.length < 2) return;
    sw = true; sx = e.clientX; dx = 0; lbImg.style.transition = 'none';
  });
  lb.addEventListener('pointermove', (e) => {
    if (!sw) return; dx = e.clientX - sx; lbImg.style.transform = 'translateX(' + dx + 'px)';
  });
  const endSw = () => {
    if (!sw) return; sw = false; lbImg.style.transition = 'transform 0.2s ease';
    if (Math.abs(dx) > 60) showLb(lbIdx + (dx < 0 ? 1 : -1));
    else lbImg.style.transform = 'translateX(0)';
    dx = 0;
  };
  lb.addEventListener('pointerup', endSw);
  lb.addEventListener('pointercancel', endSw);
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'ArrowRight') showLb(lbIdx + 1);
    if (e.key === 'ArrowLeft') showLb(lbIdx - 1);
    if (e.key === 'Escape') lb.classList.remove('open');
  });

  const ALL_PINS = ${jsonData};
  const DAYS = ${daysJson};
  if (!ALL_PINS.length) return;

  const TILE = 256;
  const LAYERS = {
    street: { url: (z,x,y) => 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/' + z + '/' + y + '/' + x, attr: '© Esri World Street Map', toggle: '🛰️', maxZ: 18 },
    sat: { url: (z,x,y) => 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' + z + '/' + y + '/' + x, attr: '© Esri World Imagery', toggle: '🗺️', maxZ: 18 }
  };
  const st = { lat: ALL_PINS[0].lat, lng: ALL_PINS[0].lng, z: 13, layer: 'street', day: 'all', selected: null, dragging: false, sx: 0, sy: 0, wx: 0, wy: 0 };

  const toW = (lat, lng, z) => {
    const s = TILE * Math.pow(2, z);
    const cl = Math.max(-85.0511, Math.min(85.0511, lat));
    const sr = Math.sin(cl * Math.PI / 180);
    return { x: ((lng + 180) / 360) * s, y: (0.5 - Math.log((1 + sr) / (1 - sr)) / (4 * Math.PI)) * s };
  };
  const toLL = (x, y, z) => {
    const s = TILE * Math.pow(2, z);
    let lng = (x / s) * 360 - 180;
    const n = Math.PI - (2 * Math.PI * y) / s;
    const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    return { lat: Math.max(-85.0511, Math.min(85.0511, lat)), lng };
  };
  const activePins = () => st.day === 'all' ? ALL_PINS : ALL_PINS.filter((p) => p.dateStr === st.day);

  const wrap = document.getElementById('mapWrap');
  const tilesHost = document.getElementById('mapTiles');
  const svg = document.getElementById('mapSvg');
  const pinsHost = document.getElementById('mapPins');
  const popup = document.getElementById('mapPopup');

  function fitBounds() {
    const pts = activePins();
    if (!pts.length) return;
    if (pts.length === 1) { st.lat = pts[0].lat; st.lng = pts[0].lng; st.z = 16; render(); return; }
    const lats = pts.map((p) => p.lat), lngs = pts.map((p) => p.lng);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
    st.lat = (minLat + maxLat) / 2;
    st.lng = (minLng + maxLng) / 2;
    const w = wrap.clientWidth || 600, h = wrap.clientHeight || 420;
    let bestZ = 3;
    for (let z = 17; z >= 3; z--) {
      const a = toW(maxLat, minLng, z), b = toW(minLat, maxLng, z);
      if (Math.abs(b.x - a.x) < w - 80 && Math.abs(b.y - a.y) < h - 80) { bestZ = z; break; }
    }
    st.z = bestZ;
    render();
  }

  function showPopup(p) {
    st.selected = p ? p.idx : null;
    if (!p) { popup.classList.remove('show'); return; }
    const ph = p.img ? '<img src="' + p.img + '" alt="">' : '<div class="pop-ph">' + p.catIcon + '</div>';
    popup.innerHTML = ph + '<div class="pop-body"><div class="pop-title">' + p.idx + '. ' + p.note.replace(/</g,'&lt;') + '</div><div class="pop-meta">' + p.sek + ' kr' + (p.orig ? ' (' + p.orig + ')' : '') + ' · ' + p.locLabel.replace(/</g,'&lt;') + '</div><a href="https://www.google.com/maps/search/?api=1&query=' + p.lat + ',' + p.lng + '" target="_blank" rel="noopener">Öppna i Google Maps ↗</a></div>';
    popup.classList.add('show');
    renderPinsOnly();
  }

  function renderPinsOnly() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    const c = toW(st.lat, st.lng, st.z);
    const tx0 = c.x - w / 2, ty0 = c.y - h / 2;
    const pts = activePins();
    const coords = pts.map((p) => { const pw = toW(p.lat, p.lng, st.z); return { p, x: pw.x - tx0, y: pw.y - ty0 }; });

    if (coords.length > 1) {
      const d = coords.map((o, i) => (i ? 'L' : 'M') + o.x.toFixed(1) + ',' + o.y.toFixed(1)).join(' ');
      svg.innerHTML = '<path d="' + d + '" fill="none" stroke="#1D2B53" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round" opacity="0.72"/>';
    } else {
      svg.innerHTML = '';
    }

    pinsHost.innerHTML = '';
    coords.forEach((o) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mpin' + (st.selected === o.p.idx ? ' active' : '');
      b.style.left = o.x + 'px';
      b.style.top = o.y + 'px';
      b.textContent = o.p.idx;
      b.onclick = (e) => { e.stopPropagation(); showPopup(o.p); };
      pinsHost.appendChild(b);
    });
  }

  function render() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    const L = LAYERS[st.layer];
    const maxT = Math.pow(2, st.z);
    const c = toW(st.lat, st.lng, st.z);
    const tx0 = c.x - w / 2, ty0 = c.y - h / 2;
    const sx = Math.floor(tx0 / TILE), ex = Math.floor((tx0 + w) / TILE);
    const sy = Math.max(0, Math.floor(ty0 / TILE)), ey = Math.min(maxT - 1, Math.floor((ty0 + h) / TILE));
    const need = new Set();
    for (let y = sy; y <= ey; y++) {
      for (let x = sx; x <= ex; x++) {
        const wx = ((x % maxT) + maxT) % maxT;
        const k = st.layer + '_' + st.z + '_' + wx + '_' + y;
        need.add(k);
        let img = tilesHost.querySelector('[data-k="' + k + '"]');
        if (!img) {
          img = document.createElement('img');
          img.className = 'map-tile'; img.dataset.k = k; img.alt = ''; img.draggable = false;
          img.src = L.url(st.z, wx, y);
          tilesHost.appendChild(img);
        }
        img.style.left = Math.round(x * TILE - tx0) + 'px';
        img.style.top = Math.round(y * TILE - ty0) + 'px';
      }
    }
    tilesHost.querySelectorAll('.map-tile').forEach((im) => { if (!need.has(im.dataset.k)) im.remove(); });
    document.getElementById('mLayer').textContent = L.toggle;
    document.getElementById('mapAttr').textContent = L.attr;
    renderPinsOnly();
  }

  const chips = document.getElementById('dayChips');
  const addChip = (val, label) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mchip' + (st.day === val ? ' active' : '');
    b.textContent = label;
    b.onclick = () => {
      st.day = val;
      chips.querySelectorAll('.mchip').forEach((c) => c.classList.remove('active'));
      b.classList.add('active');
      showPopup(null);
      fitBounds();
    };
    chips.appendChild(b);
  };
  addChip('all', 'Alla dagar (' + ALL_PINS.length + ')');
  DAYS.forEach((d) => {
    const count = ALL_PINS.filter((p) => p.dateStr === d.dateStr).length;
    if (count) addChip(d.dateStr, d.label + ' (' + count + ')');
  });

  document.getElementById('mZoomIn').onclick = () => { if (st.z < 18) { st.z++; render(); } };
  document.getElementById('mZoomOut').onclick = () => { if (st.z > 3) { st.z--; render(); } };
  document.getElementById('mLayer').onclick = () => { st.layer = st.layer === 'street' ? 'sat' : 'street'; render(); };
  document.getElementById('mFit').onclick = fitBounds;

  wrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.map-ctrls') || e.target.closest('.mpin') || e.target.closest('.map-attr')) return;
    st.dragging = true; st.sx = e.clientX; st.sy = e.clientY;
    const ww = toW(st.lat, st.lng, st.z); st.wx = ww.x; st.wy = ww.y;
    wrap.classList.add('dragging'); wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointermove', (e) => {
    if (!st.dragging) return;
    const ll = toLL(st.wx - (e.clientX - st.sx), st.wy - (e.clientY - st.sy), st.z);
    st.lat = ll.lat; st.lng = ll.lng; render();
  });
  const endD = () => { st.dragging = false; wrap.classList.remove('dragging'); };
  wrap.addEventListener('pointerup', endD);
  wrap.addEventListener('pointercancel', endD);
  window.addEventListener('resize', render);

  fitBounds();
  if (ALL_PINS.length) showPopup(ALL_PINS[0]);
})();
</script>
</body>
</html>`;
  }

  window.ResekassaDagbok = { buildDiaryHtml, computeStats };
})();

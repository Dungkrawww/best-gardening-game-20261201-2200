// All canvas drawing for Sunvale Garden: soil, plants, HUD, calendar and overlays.
// Art is drawn in code; there are no image assets.
'use strict';

const FONT = '"Trebuchet MS", Verdana, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, r, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, s, x, y, size, color, align, bold) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

/** Draw one crop at a growth stage, centred at (cx, cy) with the given size. */
function drawPlant(ctx, crop, stage, cx, cy, size) {
  const s = size;
  if (stage === 0) {
    // Seeds: three dots pressed into the soil.
    ctx.fillStyle = '#5d3f24';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, cy + 6, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // Stem.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.45);
  ctx.lineTo(cx, cy - s * (stage >= 3 ? 0.25 : 0.1));
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = crop.leaf;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * s * 0.22, cy + s * 0.18, s * 0.2, s * 0.09, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 1) return; // sprout: stem and leaves only
  if (stage === 2) {
    // Growing: a second pair of leaves, taller stem.
    ctx.beginPath();
    ctx.ellipse(cx - s * 0.26, cy - s * 0.05, s * 0.18, s * 0.08, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + s * 0.26, cy - s * 0.05, s * 0.18, s * 0.08, 0.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const topY = cy - s * 0.38;
  if (stage === 3) {
    // Budding: a closed bud.
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.ellipse(cx, topY, s * 0.14, s * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.core;
    ctx.beginPath();
    ctx.ellipse(cx, topY, s * 0.06, s * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Mature: the crop's own fruit or flower.
  if (crop.id === 'sunpetal') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * s * 0.22, topY + Math.sin(a) * s * 0.22, s * 0.13, s * 0.07, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.core;
    ctx.beginPath();
    ctx.arc(cx, topY, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'emberoot') {
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.ellipse(cx, topY + s * 0.08, s * 0.2, s * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.core;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.1, topY - s * 0.12);
    ctx.lineTo(cx, topY - s * 0.3);
    ctx.lineTo(cx + s * 0.1, topY - s * 0.12);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'moonmelon') {
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(cx, topY + s * 0.05, s * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.core;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, topY + s * 0.05, s * 0.15, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.fillStyle = '#f4e9c8';
    ctx.beginPath();
    ctx.arc(cx - s * 0.08, topY - s * 0.02, s * 0.05, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Dewberry: a cluster of berries.
    for (const [dx, dy, r] of [[-9, 2, 7], [9, 2, 7], [0, -6, 8], [-4, 10, 6], [5, 10, 6]]) {
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.arc(cx + dx, topY + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.core;
      ctx.beginPath();
      ctx.arc(cx + dx - 2, topY + dy - 2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Small crop icon for seed cards and the basket. */
function drawCropIcon(ctx, crop, x, y, size) {
  drawPlant(ctx, crop, 4, x, y + size * 0.1, size * 0.62);
}

/** A watering can, drawn at (x, y) with the given scale. */
function drawCan(ctx, x, y, scale, waterFrac) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5b8bc0';
  ctx.strokeStyle = '#3a6390';
  ctx.lineWidth = 2;
  // Body.
  roundRect(ctx, -18, -8, 36, 26, 6);
  ctx.fill();
  ctx.stroke();
  // Spout.
  ctx.beginPath();
  ctx.moveTo(16, 2);
  ctx.lineTo(30, -8);
  ctx.lineTo(34, -4);
  ctx.lineTo(20, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Handle.
  ctx.beginPath();
  ctx.arc(-18, 5, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  // Water level window.
  ctx.fillStyle = '#dff0ff';
  ctx.fillRect(-13, 12 - 16 * waterFrac, 26, 16 * waterFrac);
  ctx.restore();
}

/** The 40-day season calendar strip. */
function drawCalendar(ctx, state) {
  const cal = LAYOUT.calendar;
  const season = seasonOf(state.day);
  const cellW = cal.w / YEAR_DAYS;
  for (let d = 1; d <= YEAR_DAYS; d += 1) {
    const s = seasonOf(d);
    const cx = cal.x + (d - 1) * cellW;
    ctx.fillStyle = d < state.day ? SEASON_COLORS[SEASONS.indexOf(s)] : '#efe3c8';
    ctx.strokeStyle = d === state.day ? '#b3541e' : '#cbb27f';
    ctx.lineWidth = d === state.day ? 2.5 : 1;
    roundRect(ctx, cx + 1, cal.y + 2, cellW - 2, 22, 3);
    ctx.fill();
    ctx.stroke();
  }
  // Season labels under each block of ten.
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 4; i += 1) {
    const cx = cal.x + (i * 10 + 5) * cellW;
    ctx.fillStyle = SEASONS[i] === season ? '#b3541e' : '#7a5a34';
    ctx.fillText(SEASONS[i], cx, cal.y + 34);
  }
  text(ctx, `${season} · Day ${dayInSeason(state.day)}/10`, cal.x + cal.w + 12, cal.y + 13, 14, '#4a3220', 'left', true);
}

/** One garden bed: soil, crop, moisture bar and stage label. */
function drawBed(ctx, state, index) {
  const r = bedRect(index);
  const bed = state.beds[index];
  const hovered = state.hover.bed === index;
  // Soil.
  ctx.fillStyle = hovered ? '#96683c' : '#8a5a33';
  ctx.strokeStyle = hovered ? '#f6c453' : '#5d3f24';
  ctx.lineWidth = hovered ? 3 : 2;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.stroke();
  // Soil rows.
  ctx.strokeStyle = 'rgba(93,63,36,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + (r.h * i) / 4);
    ctx.lineTo(r.x + r.w - 10, r.y + (r.h * i) / 4);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  if (bed.crop) {
    const crop = CROPS[bed.crop];
    const stage = stageOf(crop, bed.progress);
    drawPlant(ctx, crop, stage, cx, r.y + r.h * 0.52, 62);
    text(ctx, `${crop.name} · ${STAGE_NAMES[stage]}`, cx, r.y + 16, 13, '#ffe9c4', 'center', true);
    if (stage === 4) {
      text(ctx, 'READY — click to harvest!', cx, r.y + r.h - 24, 12, '#ffe14d', 'center', true);
    }
    // Growth bar.
    const frac = Math.min(1, bed.progress / crop.growDays);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, r.x + 14, r.y + r.h - 14, r.w - 28, 7, 3);
    ctx.fill();
    ctx.fillStyle = stage === 4 ? '#f6c453' : '#8fbc5a';
    roundRect(ctx, r.x + 14, r.y + r.h - 14, (r.w - 28) * frac, 7, 3);
    ctx.fill();
  } else {
    text(ctx, bed.moisture > 0 ? 'Tilled · moist' : 'Empty bed', cx, r.y + r.h / 2 - 6, 13, '#e8d3ae', 'center', true);
    text(ctx, 'Click to plant', cx, r.y + r.h / 2 + 14, 12, '#d9c193', 'center');
  }
  // Moisture bar (blue) along the bed's bottom edge.
  if (bed.moisture > 0) {
    ctx.fillStyle = 'rgba(70,130,200,0.9)';
    roundRect(ctx, r.x + 14, r.y + r.h - 6, (r.w - 28) * (bed.moisture / 100), 4, 2);
    ctx.fill();
  }
}

function drawLeftPanel(ctx, state) {
  const p = LAYOUT.leftPanel;
  panel(ctx, p, '#fff8e7', '#c9a86a');
  text(ctx, 'TOOLS', p.x + p.w / 2, p.y + 18, 15, '#7a5a34', 'center', true);
  const rects = leftPanelRects();
  // Watering can card.
  const canSelected = state.tool === 'can';
  panel(ctx, rects.can, canSelected ? '#ffe9a8' : '#f3e6c8', canSelected ? '#b3541e' : '#c9a86a');
  drawCan(ctx, rects.can.x + rects.can.w / 2, rects.can.y + 34, 1.15, state.can.water / state.can.cap);
  text(ctx, 'Watering Can', rects.can.x + rects.can.w / 2, rects.can.y + 76, 14, '#4a3220', 'center', true);
  text(ctx, `Water ${state.can.water}/${state.can.cap}  ·  Key 5`, rects.can.x + rects.can.w / 2, rects.can.y + 96, 12, '#7a5a34', 'center');
  text(ctx, canSelected ? 'IN HAND' : 'click to select', rects.can.x + rects.can.w / 2, rects.can.y + 116, 12, canSelected ? '#b3541e' : '#7a5a34', 'center', canSelected);
  // Well button.
  panel(ctx, rects.well, '#dceefb', '#7fa8c9');
  text(ctx, 'Refill at the Well  (R)', rects.well.x + rects.well.w / 2, rects.well.y + 22, 13, '#2f5d7a', 'center', true);
  // End Day button.
  panel(ctx, rects.endDay, '#f6c453', '#b3541e');
  text(ctx, 'End Day  (Space)', rects.endDay.x + rects.endDay.w / 2, rects.endDay.y + 28, 16, '#4a3220', 'center', true);
  // Mute.
  panel(ctx, rects.mute, '#f3e6c8', '#c9a86a');
  text(ctx, state.muted ? 'Sound: off  (M)' : 'Sound: on  (M)', rects.mute.x + rects.mute.w / 2, rects.mute.y + 18, 12, '#4a3220', 'center');
  // Goal.
  text(ctx, 'Goal: earn all you can', p.x + p.w / 2, p.y + 356, 12, '#7a5a34', 'center', true);
  text(ctx, 'before the Day 40', p.x + p.w / 2, p.y + 374, 12, '#7a5a34', 'center', true);
  text(ctx, 'Harvest Festival!', p.x + p.w / 2, p.y + 392, 12, '#7a5a34', 'center', true);
  text(ctx, `Earned so far: ${state.earned}c`, p.x + p.w / 2, p.y + 420, 13, '#4a3220', 'center', true);
}

function drawRightPanel(ctx, state) {
  const p = LAYOUT.rightPanel;
  panel(ctx, p, '#fff8e7', '#c9a86a');
  text(ctx, 'HARVEST BASKET', p.x + p.w / 2, p.y + 18, 15, '#7a5a34', 'center', true);
  const season = seasonOf(state.day);
  let totalValue = 0;
  let y = p.y + 52;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const n = state.harvest[id];
    const price = sellPrice(crop, season);
    totalValue += n * price;
    drawCropIcon(ctx, crop, p.x + 30, y - 6, 34);
    text(ctx, crop.name, p.x + 52, y, 13, '#4a3220', 'left', true);
    text(ctx, `× ${n}`, p.x + 150, y, 13, '#4a3220', 'left');
    text(ctx, `${price}c`, p.x + p.w - 14, y, 13, season === crop.thrive ? '#b3541e' : '#7a5a34', 'right', season === crop.thrive);
    if (season === crop.thrive) text(ctx, '★ +50% today!', p.x + 52, y + 16, 11, '#b3541e', 'left');
    y += 46;
  }
  text(ctx, `Basket value: ${totalValue} coins`, p.x + p.w / 2, p.y + 240, 13, '#4a3220', 'center', true);
  const rects = rightPanelRects();
  panel(ctx, rects.sellAll, totalValue > 0 ? '#8fbc5a' : '#e5dcc4', totalValue > 0 ? '#5d8f3e' : '#c9a86a');
  text(ctx, `Sell All  (S) — ${totalValue}c`, rects.sellAll.x + rects.sellAll.w / 2, rects.sellAll.y + 24, 14, totalValue > 0 ? '#fff' : '#7a5a34', 'center', true);
  text(ctx, 'Season bonus:', p.x + p.w / 2, p.y + 340, 12, '#7a5a34', 'center', true);
  const thriving = CROP_ORDER.find((id) => CROPS[id].thrive === season);
  text(ctx, `${CROPS[thriving].name} thrives in ${season}`, p.x + p.w / 2, p.y + 360, 12, '#b3541e', 'center', true);
  const struggling = CROP_ORDER.find((id) => CROPS[id].struggle === season);
  if (struggling) text(ctx, `${CROPS[struggling].name} grows slowly`, p.x + p.w / 2, p.y + 380, 12, '#7a5a34', 'center');
  text(ctx, 'Watered soil stays moist', p.x + p.w / 2, p.y + 410, 12, '#7a5a34', 'center');
  text(ctx, 'for two days — plan ahead!', p.x + p.w / 2, p.y + 428, 12, '#7a5a34', 'center');
}

function drawSeedBar(ctx, state) {
  const bar = LAYOUT.seedBar;
  panel(ctx, bar, '#fff8e7', '#c9a86a');
  text(ctx, 'SEED POUCH — click a seed to plant it, click + to buy one', bar.x + 14, bar.y + 18, 13, '#7a5a34', 'left', true);
  const rects = seedCardRects();
  for (let i = 0; i < 4; i += 1) {
    const id = CROP_ORDER[i];
    const crop = CROPS[id];
    const r = rects[i];
    const selected = state.tool === id;
    panel(ctx, r, selected ? '#ffe9a8' : '#f3e6c8', selected ? '#b3541e' : '#c9a86a');
    drawCropIcon(ctx, crop, r.x + 30, r.y + 34, 44);
    text(ctx, `${i + 1} · ${crop.name}`, r.x + 58, r.y + 18, 14, '#4a3220', 'left', true);
    text(ctx, `Seeds: ${state.seeds[id]}  ·  Buy ${crop.seedCost}c`, r.x + 58, r.y + 40, 12, '#7a5a34', 'left');
    text(ctx, crop.blurb, r.x + 58, r.y + 62, 12, '#7a5a34', 'left');
    const buy = seedBuyRect(r);
    panel(ctx, buy, state.coins >= crop.seedCost ? '#8fbc5a' : '#e5dcc4', '#5d8f3e');
    text(ctx, '+', buy.x + buy.w / 2, buy.y + buy.h / 2 + 1, 18, state.coins >= crop.seedCost ? '#fff' : '#7a5a34', 'center', true);
    if (selected) text(ctx, 'SELECTED', r.x + r.w - 8, r.y + 68, 11, '#b3541e', 'right', true);
  }
  // Hints, right of the seed cards.
  const hx = bar.x + bar.w - 288;
  text(ctx, 'How to play', hx, bar.y + 48, 13, '#7a5a34', 'left', true);
  text(ctx, '1-4 seeds · 5 can · Space end day', hx, bar.y + 68, 12, '#4a3220', 'left');
  text(ctx, 'S sell all · R refill can · M sound', hx, bar.y + 88, 12, '#4a3220', 'left');
}

/** Dim the scene and show a centred message panel. */
function drawOverlay(ctx, title, lines, footnote) {
  ctx.fillStyle = 'rgba(40,28,12,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const r = overlayRect();
  panel(ctx, r, '#fff8e7', '#b3541e');
  text(ctx, title, r.x + r.w / 2, r.y + 40, 22, '#4a3220', 'center', true);
  let y = r.y + 92;
  for (const line of lines) {
    text(ctx, line, r.x + r.w / 2, y, 15, '#4a3220', 'center');
    y += 30;
  }
  if (footnote) {
    text(ctx, footnote, r.x + r.w / 2, r.y + r.h - 40, 13, '#b3541e', 'center', true);
  }
}

/** Paint the whole game for the current state. */
function drawGame(ctx, state) {
  // Warm sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#fdf3d0');
  sky.addColorStop(0.55, '#f7ead0');
  sky.addColorStop(1, '#e8d9ae');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const season = seasonOf(state.day);
  if (season === 'Winter') {
    ctx.fillStyle = 'rgba(190,215,235,0.25)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  // Sun.
  ctx.fillStyle = '#f6c453';
  ctx.beginPath();
  ctx.arc(1210, 30, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(246,196,83,0.35)';
  ctx.beginPath();
  ctx.arc(1210, 30, 30, 0, Math.PI * 2);
  ctx.fill();
  // Top bar.
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(VIEW_W, 56);
  ctx.stroke();
  text(ctx, 'Sunvale Garden', 20, 30, 26, '#4a3220', 'left', true);
  text(ctx, `Day ${state.day} / 40`, 250, 30, 18, '#7a5a34', 'left', true);
  text(ctx, `${state.coins} coins`, 1160, 30, 20, '#b3541e', 'right', true);
  drawCalendar(ctx, state);
  drawLeftPanel(ctx, state);
  for (let i = 0; i < BED_COUNT; i += 1) drawBed(ctx, state, i);
  drawRightPanel(ctx, state);
  drawSeedBar(ctx, state);
  // Message line.
  text(ctx, state.message, 20, 712, 13, '#4a3220', 'left');
  // Watering can following the mouse when it is the tool in hand.
  if (state.tool === 'can' && state.hover.x >= 0 && state.screen === 'play') {
    drawCan(ctx, state.hover.x + 26, state.hover.y + 10, 0.9, state.can.water / state.can.cap);
  }
  // Particles and floating text.
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
    text(ctx, f.text, f.x, f.y - f.age * 40, 16, f.color, 'center', true);
  }
  ctx.globalAlpha = 1;
  // Overlays.
  if (state.screen === 'summary' && state.summary) {
    const lines = [...state.summary.lines];
    if (state.summary.seasonChanged) lines.push(state.summary.seasonChanged);
    drawOverlay(ctx, state.summary.title, lines, 'Click anywhere to keep gardening');
  } else if (state.screen === 'yearend' && state.yearEnd) {
    drawOverlay(ctx, 'Harvest Festival — Year Complete!', state.yearEnd.lines, 'Press R to start a new year');
  }
}

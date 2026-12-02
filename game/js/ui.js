// Layout: where every panel, bed and button lives on the 1280x720 canvas.
// render.js draws these rects; main.js hit-tests them. One source of truth.
'use strict';

const VIEW_W = 1280;
const VIEW_H = 720;

const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 56 },
  calendar: { x: 330, y: 62, w: 620, h: 42 },
  leftPanel: { x: 16, y: 112, w: 180, h: 448 },
  beds: { x: 212, y: 112, w: 812, h: 448, cols: BED_COLS, rows: BED_ROWS, gap: 12 },
  rightPanel: { x: 1040, y: 112, w: 224, h: 448 },
  seedBar: { x: 16, y: 576, w: 1248, h: 128 },
};

function bedRect(index) {
  const b = LAYOUT.beds;
  const col = index % b.cols;
  const row = Math.floor(index / b.cols);
  const cw = (b.w - (b.cols - 1) * b.gap) / b.cols;
  const ch = (b.h - (b.rows - 1) * b.gap) / b.rows;
  return { x: b.x + col * (cw + b.gap), y: b.y + row * (ch + b.gap), w: cw, h: ch };
}

function bedCenter(index) {
  const r = bedRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function bedAt(x, y) {
  for (let i = 0; i < BED_COUNT; i += 1) {
    if (pointInRect(x, y, bedRect(i))) return i;
  }
  return -1;
}

/** Rects inside the left tool panel, in order: can card, well button, end-day button, mute. */
function leftPanelRects() {
  const p = LAYOUT.leftPanel;
  return {
    can: { x: p.x + 10, y: p.y + 34, w: p.w - 20, h: 132 },
    well: { x: p.x + 10, y: p.y + 176, w: p.w - 20, h: 44 },
    endDay: { x: p.x + 10, y: p.y + 232, w: p.w - 20, h: 56 },
    mute: { x: p.x + 10, y: p.y + 300, w: p.w - 20, h: 36 },
  };
}

/** Rects of the four seed cards along the bottom bar. */
function seedCardRects() {
  const bar = LAYOUT.seedBar;
  const gap = 12;
  const cw = (bar.w - 300 - 3 * gap) / 4;
  const rects = [];
  for (let i = 0; i < 4; i += 1) {
    rects.push({ x: bar.x + i * (cw + gap), y: bar.y + 30, w: cw, h: 88 });
  }
  return rects;
}

/** The "+" buy button on a seed card. */
function seedBuyRect(cardRect) {
  return { x: cardRect.x + cardRect.w - 44, y: cardRect.y + 8, w: 36, h: 28 };
}

/** Rects inside the right harvest panel. */
function rightPanelRects() {
  const p = LAYOUT.rightPanel;
  return {
    sellAll: { x: p.x + 12, y: p.y + 268, w: p.w - 24, h: 48 },
  };
}

/** Centre panel rect for the day summary / year-end overlay. */
function overlayRect() {
  return { x: 360, y: 150, w: 560, h: 400 };
}

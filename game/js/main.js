// Sunvale Garden — boot, input and the one loop.
// ?shot=1..4 stages a screenshot scene instead of running the loop, paints it twice
// and sets window.__shotReady. Otherwise the game runs live from its mid-game start.
'use strict';

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const diagEl = document.getElementById('diag');

let state = createGarden();

// Report page errors into the DOM so a headless check can see them.
window.addEventListener('error', (event) => {
  diagEl.textContent = `PAGE ERROR: ${event.message}`;
});

function announce(message) {
  statusEl.textContent = message;
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

function playSound(kind) {
  if (state.muted) return;
  ensureAudio();
  if (sfx[kind]) sfx[kind]();
}

/** Handle a click (or tap) at canvas coordinates. */
function handleClick(x, y) {
  ensureAudio();
  // Overlays eat the click first.
  if (state.screen === 'summary') {
    state.screen = 'play';
    state.summary = null;
    announce('Playing.');
    return;
  }
  if (state.screen === 'yearend') return;
  // Seed cards and their buy buttons.
  const cards = seedCardRects();
  for (let i = 0; i < 4; i += 1) {
    const buy = seedBuyRect(cards[i]);
    if (pointInRect(x, y, buy)) {
      if (buySeed(state, CROP_ORDER[i])) playSound('buy');
      else playSound('error');
      return;
    }
    if (pointInRect(x, y, cards[i])) {
      state.tool = CROP_ORDER[i];
      say(state, `${CROPS[CROP_ORDER[i]].name} selected — click an empty bed to plant it.`);
      return;
    }
  }
  // Left panel: can, well, end day, mute.
  const lp = leftPanelRects();
  if (pointInRect(x, y, lp.can)) {
    state.tool = 'can';
    say(state, 'Watering can in hand — click a planted bed to water it.');
    return;
  }
  if (pointInRect(x, y, lp.well)) {
    if (refillCan(state)) playSound('water');
    return;
  }
  if (pointInRect(x, y, lp.endDay)) {
    endDay(state);
    playSound('day');
    return;
  }
  if (pointInRect(x, y, lp.mute)) {
    state.muted = !state.muted;
    say(state, state.muted ? 'Sound off.' : 'Sound on.');
    return;
  }
  // Right panel: sell all.
  if (pointInRect(x, y, rightPanelRects().sellAll)) {
    const earned = sellAll(state);
    if (earned > 0) playSound('coin');
    else playSound('error');
    return;
  }
  // Beds: context action by tool.
  const bedIndex = bedAt(x, y);
  if (bedIndex >= 0) {
    const bed = state.beds[bedIndex];
    const c = bedCenter(bedIndex);
    if (bed.crop && stageOf(CROPS[bed.crop], bed.progress) === 4) {
      const cropName = CROPS[bed.crop].name;
      if (harvestBed(state, bedIndex)) {
        burst(state, c.x, c.y, '#8fbc5a', 16, 70);
        floatText(state, c.x, c.y - 20, `+1 ${cropName}`, '#4a3220');
        playSound('harvest');
      }
      return;
    }
    if (state.tool === 'can') {
      if (waterBed(state, bedIndex)) {
        burst(state, c.x, c.y - 10, '#5b9bd5', 14, 50);
        playSound('water');
      } else playSound('error');
      return;
    }
    if (CROPS[state.tool]) {
      if (plantSeed(state, bedIndex)) {
        burst(state, c.x, c.y + 20, '#8a5a33', 10, 40);
        playSound('plant');
      } else playSound('error');
      return;
    }
  }
}

canvas.addEventListener('click', (event) => {
  const p = canvasPos(event);
  handleClick(p.x, p.y);
});

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPos(event);
  state.hover.x = p.x;
  state.hover.y = p.y;
  state.hover.bed = bedAt(p.x, p.y);
});

canvas.addEventListener('mouseleave', () => {
  state.hover = { x: -1, y: -1, bed: -1 };
});

window.addEventListener('keydown', (event) => {
  if (event.key >= '1' && event.key <= '4') {
    state.tool = CROP_ORDER[Number(event.key) - 1];
    say(state, `${CROPS[state.tool].name} selected — click an empty bed to plant it.`);
  } else if (event.key === '5' || event.key.toLowerCase() === 'c') {
    state.tool = 'can';
    say(state, 'Watering can in hand — click a planted bed to water it.');
  } else if (event.key === ' ') {
    event.preventDefault();
    if (state.screen === 'summary') {
      state.screen = 'play';
      state.summary = null;
    } else if (state.screen === 'play') {
      endDay(state);
      playSound('day');
    }
  } else if (event.key.toLowerCase() === 's') {
    const earned = sellAll(state);
    if (earned > 0) playSound('coin');
  } else if (event.key.toLowerCase() === 'r') {
    if (state.screen === 'yearend') {
      state = newYear(state);
    } else if (refillCan(state)) playSound('water');
  } else if (event.key.toLowerCase() === 'm') {
    state.muted = !state.muted;
    say(state, state.muted ? 'Sound off.' : 'Sound on.');
  }
});

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    drawGame(ctx, state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      // Diagnostics for headless checks: readiness plus every resource the page loaded.
      const resources = performance.getEntriesByType('resource').map((r) => r.name);
      diagEl.textContent = `SHOT READY ${name} | resources: ${resources.length} | ${resources.join(' | ')}`;
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    tickEffects(state, dt);
    drawGame(ctx, state);
  }
  announce('Sunvale Garden. Pick a seed or the watering can, then click a bed.');
  requestAnimationFrame(frame);
}

if (shotParam) runShot(shotParam);
else runGame();

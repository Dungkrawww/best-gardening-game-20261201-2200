// Garden state: beds, soil moisture, seeds, harvest, coins and the day cycle.
// One state object holds everything; the rules here never touch the canvas.
'use strict';

const BED_COLS = 4;
const BED_ROWS = 3;
const BED_COUNT = BED_COLS * BED_ROWS;
const CAN_CAPACITY = 10;
const MOISTURE_DRAIN_PER_DAY = 50;
const YEAR_DAYS = 40;
const START_COINS = 60;

/** A fresh garden: a few beds already growing so the first screen is alive. */
function createGarden() {
  const state = {
    day: 8,
    coins: 132,
    earned: 0,
    harvested: 0,
    tool: 'can',
    can: { water: 7, cap: CAN_CAPACITY },
    seeds: { sunpetal: 4, emberoot: 3, moonmelon: 2, dewberry: 1 },
    harvest: { sunpetal: 2, emberoot: 1, moonmelon: 0, dewberry: 0 },
    beds: [],
    particles: [],
    floaters: [],
    message: 'Welcome to Sunvale Garden! Pick a seed (1-4) or the can (5), then click a bed.',
    messageAge: 0,
    summary: null, // { title, lines[] } shown after End Day
    yearEnd: null, // { lines[] } shown after day 40
    screen: 'play', // 'play' | 'summary' | 'yearend'
    muted: false,
    hover: { x: -1, y: -1, bed: -1 },
  };
  for (let i = 0; i < BED_COUNT; i += 1) state.beds.push({ crop: null, progress: 0, moisture: 0 });
  // A lived-in default: beds at several stages, some moist, some dry.
  const preset = [
    { crop: 'sunpetal', progress: 2, moisture: 80 },
    { crop: 'sunpetal', progress: 0.7, moisture: 60 },
    { crop: 'emberoot', progress: 2.4, moisture: 40 },
    { crop: null, progress: 0, moisture: 90 },
    { crop: 'moonmelon', progress: 1.2, moisture: 70 },
    { crop: 'dewberry', progress: 0.2, moisture: 0 },
    { crop: 'sunpetal', progress: 1.3, moisture: 50 },
    { crop: null, progress: 0, moisture: 0 },
    { crop: 'emberoot', progress: 3, moisture: 30 },
    { crop: 'moonmelon', progress: 2.8, moisture: 60 },
    { crop: null, progress: 0, moisture: 70 },
    { crop: 'dewberry', progress: 3.6, moisture: 40 },
  ];
  for (let i = 0; i < BED_COUNT; i += 1) {
    state.beds[i].crop = preset[i].crop;
    state.beds[i].progress = preset[i].progress;
    state.beds[i].moisture = preset[i].moisture;
  }
  return state;
}

/** Add a short-lived particle burst at a point. */
function burst(state, x, y, color, count, spread) {
  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const s = 20 + Math.random() * (spread || 60);
    state.particles.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30,
      life: 0.6 + Math.random() * 0.4, age: 0, color, size: 2 + Math.random() * 3,
    });
  }
  if (state.particles.length > 240) state.particles.splice(0, state.particles.length - 240);
}

/** Add floating text that rises and fades. */
function floatText(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color: color || '#4a3220', age: 0, life: 1.2 });
  if (state.floaters.length > 24) state.floaters.shift();
}

function say(state, message) {
  state.message = message;
  state.messageAge = 0;
}

/** Plant the selected seed in an empty bed. Returns true when something happened. */
function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.crop) return false;
  const tool = state.tool;
  if (!CROPS[tool]) return false;
  if (state.seeds[tool] <= 0) {
    say(state, `No ${CROPS[tool].name} seeds left — buy more below (click +).`);
    return false;
  }
  state.seeds[tool] -= 1;
  bed.crop = tool;
  bed.progress = 0;
  say(state, `Planted ${CROPS[tool].name}. Water it with the can (5) so it grows!`);
  return true;
}

/** Water a planted bed with the can. Returns true when something happened. */
function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  if (bed.moisture >= 100) {
    say(state, 'That bed is already soaked.');
    return false;
  }
  if (state.can.water <= 0) {
    say(state, 'The can is empty — click the well to refill it.');
    return false;
  }
  state.can.water -= 1;
  bed.moisture = 100;
  say(state, `Watered the ${CROPS[bed.crop].name}. Soil will stay moist for two days.`);
  return true;
}

/** Harvest a mature crop into the basket. Returns true when something happened. */
function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  const crop = CROPS[bed.crop];
  if (stageOf(crop, bed.progress) < 4) return false;
  state.harvest[bed.crop] += 1;
  state.harvested += 1;
  bed.crop = null;
  bed.progress = 0;
  bed.moisture = Math.max(0, bed.moisture - 20);
  say(state, `Harvested a ${crop.name}! Sell it from the basket on the right.`);
  return true;
}

/** Buy one seed of a type for coins. */
function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) {
    say(state, `Not enough coins for a ${crop.name} seed (costs ${crop.seedCost}). Sell some harvest first!`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  say(state, `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`);
  return true;
}

/** Sell the whole harvest basket at today's prices. Returns coins earned. */
function sellAll(state) {
  const season = seasonOf(state.day);
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id];
    if (n > 0) {
      total += n * sellPrice(CROPS[id], season);
      count += n;
      state.harvest[id] = 0;
    }
  }
  if (count === 0) {
    say(state, 'The basket is empty — harvest a mature crop first.');
    return 0;
  }
  state.coins += total;
  state.earned += total;
  say(state, `Sold ${count} crops for ${total} coins${seasonBonusNote(season)}`);
  return total;
}

function seasonBonusNote(season) {
  const thriving = CROP_ORDER.filter((id) => CROPS[id].thrive === season);
  return thriving.length > 0 ? ` — ${CROPS[thriving[0]].name} pays +50% in ${season}!` : '.';
}

/** Refill the watering can at the well (free). */
function refillCan(state) {
  if (state.can.water >= state.can.cap) {
    say(state, 'The can is already full.');
    return false;
  }
  state.can.water = state.can.cap;
  say(state, 'Can refilled at the well. Ten splashes ready.');
  return true;
}

/** Advance one day: crops grow by moisture and season, soil dries, the calendar moves. */
function endDay(state) {
  const season = seasonOf(state.day);
  const grown = [];
  const matured = [];
  for (let i = 0; i < BED_COUNT; i += 1) {
    const bed = state.beds[i];
    if (!bed.crop) continue;
    const crop = CROPS[bed.crop];
    const before = stageOf(crop, bed.progress);
    bed.progress += growthRate(crop, season, bed.moisture);
    bed.moisture = Math.max(0, bed.moisture - MOISTURE_DRAIN_PER_DAY);
    const after = stageOf(crop, bed.progress);
    if (after > before) {
      if (after === 4) matured.push(crop.name);
      else grown.push(crop.name);
    }
  }
  const lines = [];
  if (matured.length > 0) lines.push(`${matured.length} crop${matured.length > 1 ? 's' : ''} ripened: ${matured.join(', ')} — ready to harvest!`);
  if (grown.length > 0) lines.push(`${grown.length} crop${grown.length > 1 ? 's' : ''} grew a stage: ${grown.join(', ')}.`);
  const dry = state.beds.filter((b) => b.crop && b.moisture <= 0).length;
  if (dry > 0) lines.push(`${dry} bed${dry > 1 ? 's are' : ' is'} dry — water them or growth slows to a crawl.`);
  if (lines.length === 0) lines.push('A quiet day in the garden. Nothing grew — check the dry beds.');
  const finishedDay = state.day;
  state.day += 1;
  if (state.day > YEAR_DAYS) {
    state.yearEnd = {
      lines: [
        `You earned ${state.earned} coins this year and harvested ${state.harvested} crops.`,
        `Coins in pocket: ${state.coins}.`,
        'The Harvest Festival is over — press R to start a new year in Sunvale.',
      ],
    };
    state.screen = 'yearend';
    say(state, 'Year complete! The Harvest Festival has come and gone.');
    return;
  }
  const nextSeason = seasonOf(state.day);
  state.summary = {
    title: `Day ${finishedDay} complete — now Day ${state.day} of ${seasonOf(state.day)}`,
    lines,
    seasonChanged: nextSeason !== season ? `A new season begins: ${nextSeason}! ${CROPS[CROP_ORDER.find((id) => CROPS[id].thrive === nextSeason)].name} now thrives here.` : null,
  };
  state.screen = 'summary';
  say(state, `Day ${finishedDay} done. ${matured.length > 0 ? matured.length + ' crop(s) ripened!' : 'Click to keep gardening.'}`);
}

/** Restart a fresh year, keeping the same garden layout rules. */
function newYear(state) {
  const fresh = createGarden();
  fresh.day = 1;
  fresh.coins = START_COINS;
  fresh.earned = 0;
  fresh.harvested = 0;
  fresh.seeds = { sunpetal: 6, emberoot: 4, moonmelon: 2, dewberry: 1 };
  fresh.harvest = { sunpetal: 0, emberoot: 0, moonmelon: 0, dewberry: 0 };
  for (let i = 0; i < BED_COUNT; i += 1) fresh.beds[i] = { crop: null, progress: 0, moisture: 0 };
  fresh.message = 'A new year in Sunvale! Plant your first seeds.';
  return fresh;
}

/** Advance particles and floating text by dt seconds. */
function tickEffects(state, dt) {
  for (const p of state.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 140 * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const f of state.floaters) f.age += dt;
  state.floaters = state.floaters.filter((f) => f.age < f.life);
  state.messageAge += dt;
}

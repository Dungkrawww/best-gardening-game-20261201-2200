// Crops of Sunvale Garden: definitions, growth stages and season effects.
// Every crop has its own schedule, water need, price and a season it loves.
// Names, colours and shapes are original to this game.
'use strict';

/** Days in one season; four seasons make a 40-day year. */
const DAYS_PER_SEASON = 10;
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
const SEASON_COLORS = ['#7fae56', '#f6c453', '#d98a4b', '#8fb8d8'];

/** Crop catalogue, in the order the seed bar shows them. */
const CROPS = {
  sunpetal: {
    id: 'sunpetal', name: 'Sunpetal', seedCost: 4, sell: 12,
    growDays: 2, waterPerDay: 1, thrive: 'Summer', struggle: 'Winter',
    petal: '#f6c453', core: '#e07b39', leaf: '#5d8f3e',
    blurb: 'Quick gold. Loves Summer.',
  },
  emberoot: {
    id: 'emberoot', name: 'Emberoot', seedCost: 7, sell: 20,
    growDays: 3, waterPerDay: 1, thrive: 'Spring', struggle: 'Summer',
    petal: '#e2725b', core: '#a03d2d', leaf: '#6b9e4a',
    blurb: 'Steady. Loves Spring rain.',
  },
  moonmelon: {
    id: 'moonmelon', name: 'Moonmelon', seedCost: 10, sell: 30,
    growDays: 4, waterPerDay: 2, thrive: 'Autumn', struggle: 'Spring',
    petal: '#9fc98a', core: '#5d8f3e', leaf: '#4c7a35',
    blurb: 'Big and pale. Loves Autumn',
  },
  dewberry: {
    id: 'dewberry', name: 'Dewberry', seedCost: 14, sell: 45,
    growDays: 5, waterPerDay: 2, thrive: 'Winter', struggle: 'Autumn',
    petal: '#8a6fc0', core: '#5b3f8f', leaf: '#4e7a45',
    blurb: 'Frost-kissed. Loves Winter',
  },
};
const CROP_ORDER = ['sunpetal', 'emberoot', 'moonmelon', 'dewberry'];

/** Season of a day number (1-based). */
function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % 4];
}

/** Day within its season (1-based). */
function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Growth rate for one day: thriving season grows half again as fast, struggling season half as fast. */
function growthRate(crop, season, moisture) {
  if (moisture <= 0) return 0.25; // dry soil still lets a little dew growth through
  if (season === crop.thrive) return 1.5;
  if (season === crop.struggle) return 0.5;
  return 1;
}

/** Sell price of one unit of a crop in a season: the thriving season pays half again as much. */
function sellPrice(crop, season) {
  return season === crop.thrive ? Math.ceil(crop.sell * 1.5) : crop.sell;
}

/** Growth stage 0..4 from progress: 0 seed, 1 sprout, 2 growing, 3 budding, 4 mature. */
function stageOf(crop, progress) {
  if (progress >= crop.growDays) return 4;
  const f = progress / crop.growDays;
  if (f <= 0) return 0;
  if (f < 0.34) return 1;
  if (f < 0.67) return 2;
  return 3;
}

const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Budding', 'Mature'];

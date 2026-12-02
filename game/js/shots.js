// Screenshot scenes behind ?shot=1..4. Each one sets the real game state to a
// representative moment (beds at several stages, can in hand, stocked inventories,
// calendar visible), then the page paints it and sets window.__shotReady.
'use strict';

function setBed(state, index, crop, progress, moisture) {
  state.beds[index] = { crop, progress, moisture };
}

/** Put the game in the named scene. Any unknown name is the mid-game default. */
function stageShot(name, state) {
  state.screen = 'play';
  state.summary = null;
  state.yearEnd = null;
  state.tool = 'can';
  state.particles = [];
  state.floaters = [];
  if (name === '2') {
    // Spring, day 3: fresh planting, one bed mid-watering.
    state.day = 3;
    state.coins = 48;
    state.earned = 12;
    state.seeds = { sunpetal: 5, emberoot: 3, moonmelon: 2, dewberry: 1 };
    state.harvest = { sunpetal: 1, emberoot: 0, moonmelon: 0, dewberry: 0 };
    state.can.water = 8;
    setBed(state, 0, 'sunpetal', 0.4, 100);
    setBed(state, 1, 'sunpetal', 0, 100);
    setBed(state, 2, 'emberoot', 0.3, 80);
    setBed(state, 3, null, 0, 90);
    setBed(state, 4, 'moonmelon', 0, 100);
    setBed(state, 5, null, 0, 0);
    setBed(state, 6, 'sunpetal', 0.9, 60);
    setBed(state, 7, 'emberoot', 0, 0);
    setBed(state, 8, null, 0, 70);
    setBed(state, 9, 'dewberry', 0.1, 50);
    setBed(state, 10, null, 0, 0);
    setBed(state, 11, 'sunpetal', 0.2, 40);
    state.hover = { x: 560, y: 300, bed: 1 };
    burst(state, 560, 300, '#5b9bd5', 14, 50);
    state.message = 'Watering the new Sunpetal seeds — moist soil keeps them growing.';
    return;
  }
  if (name === '3') {
    // Autumn, day 24: harvest time — many mature crops, a full basket.
    state.day = 24;
    state.coins = 486;
    state.earned = 412;
    state.harvested = 18;
    state.seeds = { sunpetal: 1, emberoot: 1, moonmelon: 0, dewberry: 1 };
    state.harvest = { sunpetal: 8, emberoot: 5, moonmelon: 4, dewberry: 2 };
    state.can.water = 4;
    setBed(state, 0, 'moonmelon', 4, 30);
    setBed(state, 1, 'sunpetal', 2, 20);
    setBed(state, 2, 'moonmelon', 4, 40);
    setBed(state, 3, 'emberoot', 3, 10);
    setBed(state, 4, 'dewberry', 4.2, 60);
    setBed(state, 5, 'sunpetal', 2, 0);
    setBed(state, 6, 'moonmelon', 4, 50);
    setBed(state, 7, 'emberoot', 3, 0);
    setBed(state, 8, 'sunpetal', 2, 70);
    setBed(state, 9, 'dewberry', 5, 40);
    setBed(state, 10, 'emberoot', 3, 30);
    setBed(state, 11, 'moonmelon', 3.4, 20);
    state.hover = { x: 640, y: 250, bed: 0 };
    state.message = 'Moonmelon pays +50% in Autumn — harvest them now and sell the full basket!';
    return;
  }
  if (name === '4') {
    // Winter, day 33: the day-end summary, with frost-hardy Dewberry thriving.
    state.day = 33;
    state.coins = 352;
    state.earned = 298;
    state.harvested = 12;
    state.seeds = { sunpetal: 2, emberoot: 2, moonmelon: 1, dewberry: 3 };
    state.harvest = { sunpetal: 1, emberoot: 2, moonmelon: 1, dewberry: 4 };
    state.can.water = 6;
    setBed(state, 0, 'dewberry', 5, 50);
    setBed(state, 1, 'dewberry', 3.2, 40);
    setBed(state, 2, 'sunpetal', 1.1, 20);
    setBed(state, 3, 'emberoot', 2.6, 30);
    setBed(state, 4, 'dewberry', 5, 60);
    setBed(state, 5, null, 0, 80);
    setBed(state, 6, 'moonmelon', 2.4, 10);
    setBed(state, 7, 'dewberry', 4.4, 50);
    setBed(state, 8, 'sunpetal', 0.6, 0);
    setBed(state, 9, 'emberoot', 3, 40);
    setBed(state, 10, null, 0, 60);
    setBed(state, 11, 'dewberry', 2.2, 30);
    state.summary = {
      title: 'Day 32 complete — now Day 33 of Winter',
      lines: [
        '2 crops ripened: Dewberry, Dewberry — ready to harvest!',
        '3 crops grew a stage: Dewberry, Emberoot, Moonmelon.',
        '1 bed is dry — water it or growth slows to a crawl.',
        'A new season begins: Winter! Dewberry now thrives here.',
      ],
      seasonChanged: null,
    };
    state.screen = 'summary';
    state.hover = { x: -1, y: -1, bed: -1 };
    state.message = 'Day 32 done. 2 crop(s) ripened! Click to keep gardening.';
    return;
  }
  // Shot 1 (and the default): Summer, day 12 — the fullest mid-game garden.
  state.day = 12;
  state.coins = 214;
  state.earned = 156;
  state.harvested = 7;
  state.seeds = { sunpetal: 4, emberoot: 3, moonmelon: 2, dewberry: 2 };
  state.harvest = { sunpetal: 3, emberoot: 2, moonmelon: 1, dewberry: 0 };
  state.can.water = 7;
  setBed(state, 0, 'sunpetal', 2, 80);
  setBed(state, 1, 'sunpetal', 0.7, 60);
  setBed(state, 2, 'emberoot', 2.4, 40);
  setBed(state, 3, 'moonmelon', 1.1, 70);
  setBed(state, 4, 'dewberry', 1.8, 50);
  setBed(state, 5, 'sunpetal', 0, 90);
  setBed(state, 6, 'moonmelon', 4, 30);
  setBed(state, 7, 'emberoot', 3, 40);
  setBed(state, 8, 'sunpetal', 1.3, 60);
  setBed(state, 9, 'moonmelon', 2.8, 20);
  setBed(state, 10, null, 0, 70);
  setBed(state, 11, 'dewberry', 3.6, 0);
  state.hover = { x: 700, y: 330, bed: 6 };
  state.message = 'Summer sun! Sunpetal thrives and pays +50% — water the dry beds.';
}

# Sunvale Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Dungkrawww/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Dungkrawww/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A 2D gardening game. Tend 12 beds through a 40-day year of four seasons:
plant original crops, keep the soil moist with your watering can, harvest
at the right moment, and sell at the season's best price before the Day 40
Harvest Festival.

## How to play

- **Goal:** earn all you can before the Day 40 Harvest Festival.
- **Plant:** click a seed in the seed pouch (keys 1-4), then click a tilled
  bed. Four crops — Sunpetal, Emberoot, Moonmelon, Dewberry — grow on
  different schedules and pay different prices.
- **Water:** the watering can (key 5) holds 10 units; refill free at the
  well (R). Watered soil stays moist about two days, and dry soil grows
  at a quarter pace — moisture carries between days.
- **Harvest:** crops ripen through five visible stages (seed, sprout,
  growing, budding, mature). Click a mature crop to drop it in the
  harvest basket, then sell all (S) at the day's prices.
- **Seasons:** each season boosts one crop (+50% sell price) and slows
  another. The 40-cell calendar on screen shows where the year stands.
- **End Day:** Space ends the day with a summary of what ripened and
  grew. A new season begins every 10 days.
- **Controls:** mouse to plant/water/harvest/buy; 1-4 seeds, 5 can,
  Space end day, S sell all, R refill, M mute.

## Run it

Serve the `game/` folder with any static HTTP server and open
`game/index.html` in a desktop browser. No network request is made; the
game is plain static files (vanilla canvas + WebAudio, no library).

```bash
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

## Files

- `game/` — the playable game (index.html + css/ + js/ modules, one job
  per file)
- `screenshots/` — 4 screenshots, one per season (summer, spring, autumn,
  winter)
- `main.ts` — the make.fun entrypoint (copies game/ + screenshots/ to
  /output and writes dossier.json)
- `vendor/makefun-game.ts` — the kit's dossier library (unchanged)

## License

MIT. See LICENSE.

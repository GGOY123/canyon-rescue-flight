# canyon-rescue-flight

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/GGOY123/canyon-rescue-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/GGOY123/canyon-rescue-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

Canyon Rescue Flight — thread 6 glowing gates down a sunset canyon, drop a rescue beacon by the stranded camp, then land on the mesa strip. Chase view over red-rock walls and a river, big lit ALT/SPD/HDG instruments, throttle/bank/pitch with stall, fuel and hull decisions.

## Run it

```sh
python3 -m http.server 8000 --directory game
# open http://localhost:8000 — Enter to fly
```

Controls: W/S throttle, A/D bank, arrow keys pitch, mouse steer, Shift boost, Space drop beacon, P pause, R restart. Deterministic screenshot states: `?shot=cover|title|landing|win&seed=7`. Headless model tests: `node tests/sim-test.mjs`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>

# makefun-point-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/fariddesu/makefun-point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/fariddesu/makefun-point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Saltglass Beacon** is an original offline point-and-click adventure game built for desktop Chrome with vanilla HTML5 Canvas, modular ES scripts, and Web Audio foley.

## Story & Puzzle Chain

A winter gale has snuffed the lantern of Shoalkeep Tower while a midnight convoy approaches the reef. As tide-runner **Nira**, explore the painted lantern room alongside **Keeper Oren** (who remembers what you inspect, try, and solve):

1. **Gather both tools** into your satchel: take the **Amber Oil** from the **Oil Shelf** and the **Brass Reed** from the **Chart Desk**.
2. **Thaw the manifold**: pour **Amber Oil** into the **Copper Burner** to melt the sea-frost sealing the acoustic pipes and the **Chime Lock**.
3. **Unlock the prism shutter**: sound the **Brass Reed** at the warmed **Chime Lock** (trying it while frozen yields a dull thud that Keeper Oren remembers and explains).
4. **Restore the light**: raise the **Beacon Crown** shutter to sweep the golden-teal Saltglass Beacon across the storm and guide the fleet home.

## Controls

- **Left-Click**: Walk anywhere on the stone floor, or walk up and interact with any hotspot (Take, Talk, Use).
- **Right-Click** (or press `L`): Look closely at any hotspot or satchel item — descriptions evolve as the room warms and unlocks.
- **Satchel (`1` / `2`)**: Click an item slot (or press `1` / `2`) to equip it, then click a hotspot. Press `Esc` to unequip.
- **Keyboard**: `Tab` cycles hotspots, `Enter` / `Space` interacts, `H` toggles How to Play, `M` mutes sound, `R` restarts.

## Run it

```sh
npx http-server game -p 8080
# or with Node 22:
node serve.ts
```

Then open `http://127.0.0.1:8080` in desktop Chrome.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

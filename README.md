# emberbanner-tactics

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ruzley/emberbanner-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ruzley/emberbanner-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Emberbanner — Tactics of the Ashen Vale**: a complete, original turn-based tactics campaign that plays offline in a desktop browser from its own files. Lead six heroes — banner knight, longbow archer, ember mage, dawn cleric, vale lancer and shieldwarden — through three linked battles against the ashen host: rout the raiders at the ford, seize the bell fort, and face the Ashen Warlord beyond the emberfields. Terrain changes the plan (forests and ruins grant cover, hills extend archer range, forts heal, emberfields burn), every blow is previewed in a combat forecast with damage, hit, crit, follow-ups and counterattacks, abilities combo (Rally, Piercing Shot, Fireball, Greater Mend, Lance Rush + Canto, Shield Wall), heroes gain levels that carry between battles, and the enemy AI weighs expected damage, kills, counter risk and ground before it strikes.

![The bridge fight: movement range and combat forecast](screenshots/01-bridge-forecast.jpg)

## Run it

Serve the `game/` folder with any static file server and open it in a desktop browser (Chrome works great), for example:

```sh
node serve.ts   # then open http://localhost:8080
```

No build step and no network beyond your own machine: every sprite is drawn with canvas paths and every sound is synthesized with WebAudio.

```sh
node main.ts   # hands game/ + screenshots/ + dossier.json to the output folder
```

## How to play

- **Click a hero** — blue tiles are where they can move; the dotted line previews the path and its cost. After moving, pick **Attack**, an **Ability**, **Mend**, **Wait**, or **Undo Move**.
- **Hover a foe** in range to see the **combat forecast**: damage, hit %, crit %, follow-up strikes (SPD +4 doubles) and the counterattack, including lethal warnings.
- **Terrain matters**: pinewood/ruins +2 DEF and avoid, hills give archers +1 range, forts heal 5 HP a turn, shallows are slow and exposed, emberfields burn for 3.
- **G** toggles the enemy **danger zone**; **Tab** cycles heroes; **E** ends the turn; arrows/WASD + Enter play by keyboard; **M** mutes; **R** restarts the battle.
- Win fast with nobody fallen for **three stars**. Levels and experience carry through the campaign; wounds mend between battles. Normal and Hard difficulties.

![Fireball targeting over the clustered host](screenshots/02-fireball.jpg)
![Enemy phase in the ruins, danger zone lit](screenshots/03-enemy-phase.jpg)
![Victory over the Warlord](screenshots/04-victory.jpg)

## What's inside

- `game/index.html` + `game/src/` — the game, split by job: `data.js` (classes, heroes, scenarios), `board.js` (pathfinding, ranges, danger zone), `combat.js` (forecasts, growth), `ai.js` (enemy planning), `engine.js` (turn flow, abilities, phases), `sprites.js` and `terrain-art.js` (canvas artwork), `render.js` (board, overlays, effects), `ui.js` (panel, forecast, screens), `input.js` (mouse and keyboard), `audio.js` (synthesized sound).
- `main.ts` — Node 22 entrypoint that hands in the game with `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game running.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>

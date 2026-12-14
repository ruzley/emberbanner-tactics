# emberbanner-tactics

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ruzley/emberbanner-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ruzley/emberbanner-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Emberbanner — Tactics of the Ashen Vale**: a complete, original turn-based tactics campaign that plays offline in a desktop browser from its own files. Lead six heroes — banner knight, longbow archer, ember mage, dawn cleric, vale lancer and shieldwarden — through three linked battles against the ashen host: rout the raiders at the ford, seize the bell fort, and face the Ashen Warlord beyond the emberfields. Terrain changes the plan (forests and ruins grant cover, hills extend archer range, forts heal, emberfields burn), every blow is previewed in a combat forecast with damage, hit, crit, follow-ups and counterattacks, abilities combo (Rally, Piercing Shot, Fireball, Greater Mend, Lance Rush + Canto, Shield Wall), kills, crits and mends fill **Banner Momentum** until you spend it on a **Banner Surge** (+3 ATK and +1 MOV for every hero that turn), heroes gain levels that carry between battles, and the enemy AI weighs expected damage, kills, counter risk and ground before it strikes — its Ashen Shaman mends her wounded host instead of attacking, and its Ember Golem scorches heroes who stand beside it.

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
- **Banner Momentum** (top bar) fills on kills (+25), crits (+15) and mends (+12). At 100/100 press **B** or the glowing **Banner Surge** button: every hero gains **+3 ATK and +1 MOV** until your next turn, counterattacks included. The meter refills while a Surge runs, ready to spend again next turn.
- **New foes**: the **Ashen Shaman** (battles II–III) mends her most wounded ally for 9 HP instead of attacking — silence her first; the **Ember Golem** (battle III) is a slow slag wall (DEF 9) whose emberhide scorches adjacent heroes for 2 HP each enemy phase — magic cracks it.
- **G** toggles the enemy **danger zone**; **Tab** cycles heroes; **E** ends the turn; arrows/WASD + Enter play by keyboard; **M** mutes; **R** restarts the battle.
- Win fast with nobody fallen for **three stars**. Levels and experience carry through the campaign; wounds mend between battles. Normal and Hard difficulties.

![Fireball targeting over the clustered host](screenshots/02-fireball.jpg)
![Enemy phase in the ruins, danger zone lit](screenshots/03-enemy-phase.jpg)
![Victory over the Warlord](screenshots/04-victory.jpg)

## What's inside

- `game/index.html` + `game/src/` — the game, split by job: `data.js` (classes, heroes, scenarios), `board.js` (pathfinding, ranges, danger zone), `combat.js` (forecasts, growth), `ai.js` (enemy planning, shaman mending), `engine.js` (turn flow, abilities, Banner Momentum/Surge, phases), `sprites.js` and `terrain-art.js` (canvas artwork), `render.js` (board, overlays, effects), `ui.js` (panel, forecast, screens), `input.js` (mouse and keyboard), `audio.js` (synthesized sound).
- `main.ts` — Node 22 entrypoint that hands in the game with `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game running.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>

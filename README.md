# makefun-fishing-game

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/jis987/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/jis987/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Lantern Lake — The Dusk Catch.** A complete original fishing game on a lantern-lit lake at dusk, drawn in cross-section so you can watch the fish. You are the keeper on the dock: aim a cast, charge its power, and throw the bobber far into deep water where rarer shadows swim. A fish circles, nibbles, then bites — strike on the **!**, then work the reel keeping line tension in the green while the fish surges: too tight snaps the line, too slack shakes the hook free. Eight species from Ember Minnow to the legendary Old Lantern King fill your catch log before night falls.

## Run it

```sh
node serve.ts
# then open http://127.0.0.1:18082 in desktop Chrome
```

Or serve `game/` with any static HTTP server and open `game/index.html`. No build step, no network requests, no install.

## Play

- **Mouse / ↑ ↓** — aim the cast (the dotted arc previews it; farther = deeper = rarer)
- **Hold SPACE or mouse** — charge cast power, **release** to throw
- **Wait** — a shadow gathers under the bobber and nibbles…
- **Press on !** — strike! Too early or too late and it is gone
- **Hold to reel** — tension rises; **release** to ease it. Keep the needle in the green, ease off when it surges
- **L** catch log · **H** help · **P** pause · **M** mute · **R** restart the dusk

Scoring: each species has base points scaled by weight, and consecutive catches build a combo multiplier. The log records every species, count and personal-best weight; the day lasts 3:00 and ends with a keeper's grade from D to S. Sounds — cast whoosh, splashes, reel clicks, strain, catch jingles and a dusk pad — are synthesized live with WebAudio; all art is drawn on canvas.

## Layout

- `game/index.html` — the page (canvas + module script)
- `game/style.css` — dusk-lake page chrome
- `game/src/main.js` — game state, cast/bite/reel loop, input, scoring, demo scenes
- `game/src/fish.js` — eight species, depth/rarity tables, free-swimming fish
- `game/src/render.js` — sky, water, dock, angler, fish art, HUD, tension gauge, screens
- `game/src/audio.js` — synthesized WebAudio effects and pad
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — four real renders of the game

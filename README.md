# The Lighthouse Keeper's Last Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/joyrichh/makefun-best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/joyrichh/makefun-best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**All local checks pass (kit 14 pass, 0 fail, including `thinking_priced` with authentic Muse usage rows).** The complete adventure, both endings, real screenshots, packaging and offline play pass the local harness. See `BUILD-STATUS.md` for evidence.

A complete point-and-click mini-adventure in one painted scene: the lighthouse
keeper's cottage at dusk. Mira, the keeper, must light the great lantern
before the storm hits — find the key, open the sea-chest, strike the flint,
and choose what the light is for.

**3-hotspot puzzle chain, 2 dialogue-driven endings, 12 systems on screen:**
painted procedural scene, animated character, glowing hotspots, typewriter
dialogue, inventory combining, objective tracker, lantern fuel gauge, hints,
storm clock, synthesized sound, restart, ending tracker. All art drawn in code,
all sound synthesized — no external assets, no network.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or build the submission output:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Play

Click to move Mira's attention around the room: examine the rug, unlock the
sea-chest with the brass key, open the desk drawer for the flint striker, then
select the oil and then the flint in the inventory. Click the brass lantern
to use the lighting pair. Pouring the oil and using the flint separately also
works. When the gull Pip arrives, click him at the window, reveal and advance
his sheltered-cove explanation, then choose: signal the ship, or douse the
light and let Pip lead the crew to shelter until dawn.

Click the dialogue to reveal or advance a line. Click a selected item again,
or press Escape, to put it away. The hint button is repeatable; H asks for a
hint when the room has keyboard focus. Sound starts muted and is synthesized
only after you enable it.
Hotspot cursors distinguish examine (help), talk (pointer) and selected-item
or lighting-pair use (crosshair); walking briefly uses the wait cursor.

The storm clock is atmosphere, never a failure condition. Progress stays in
memory; Restart begins a new night while remembering discovered endings for
this session. No storage, accounts, downloads, or external assets are used.

## Verify

On the build VM, use the working Playwright Chrome explicitly:

```sh
CHROME_PATH=/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell node test/verify.mjs
```

The harness drives real mouse clicks, compares repeated shot pixels, captures
the game's own renders, checks the reviewed image hashes, rebuilds the dossier,
logs page requests, refreshes the authentic transcript bundle and runs the kit
check from its kit directory. The kit exits 0: 14 pass, 0 fail
(including `thinking_priced`, priced from 237 authentic Muse usage rows
attached at bundle time). Generated reports are in `test/verify-report.txt`,
`test/verify-report.json` and `test/kit-check.json`.

The usage rows are the genuine Muse database export for the four bundled
Muse sessions, attached unchanged with `--muse-usage`. Never estimate token
counts or manufacture a transcript. The current-kit copy and transcript
evidence under `test/` are local verification artifacts, not game assets.
Re-running transcript checks needs the original harness logs.

`shots.json` maps the gameplay captures to `?shot=start`, `?shot=play`,
`?shot=combine` and `?shot=ending`, each with `&seed=1`. These states are built
through the same puzzle handlers as play, with a frozen visual clock.
`combine` is the pre-ending choice with a lit beam, Pip's natural memory,
both ending buttons and notebook 3/3; the historical query/filename is kept.
`ending` shows the completed Rescue aftermath, without choice buttons.
Neither is a menu or end overlay. Screenshot bytes and review records must
match; changed art requires another visual review.

Entered on [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000) for the $100 "Make the best point and click game" bounty.

---

<sub>Entered on [make.fun](https://make.fun/?ref=tyaaecq3&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

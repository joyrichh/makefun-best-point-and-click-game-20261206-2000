# Review fixes verified — transcript pricing still blocked

Repaired the existing adventure in place following the independent Hermes
review. The puzzle order is unchanged: rug → key → chest → oil → drawer →
flint → lantern → Pip → choice. Opening the drawer early and sequential
oil-then-flint use remain supported usability paths, not newly gated steps.

This is a build-only handoff. Nothing was committed, pushed or submitted.
Changes stay inside `entry/`; parent contracts, kit files, license and original
prompt are unchanged. README badges/bounty link and repository submission
preparation remain deliberately deferred. No external assets or network
downloads were added or used; the kit runs with `MAKEFUN_OFFLINE=1` against
the existing cached kit, not a newly fetched copy.

## Continuation fix results

Resumed the interrupted fix round without rebuilding the game. The stopped
agent's choice gating was already implemented and passed the resumed real-click
chain before further edits. Its raw-count memory line, old combination shot
and generic cursors were still unfinished; those three items are now complete.

| Original fix | Status | Implementation and verification evidence |
| --- | --- | --- |
| 1. Gate the ending choices | **DONE** — preserved and reverified | `game/src/state.js:50`, `game/src/state.js:59`, `game/src/dialogue.js:20`, `game/src/puzzle.js:171`; browser trace in `test/chain.mjs:53` |
| 2. Natural Pip memory | **DONE** | `game/src/puzzle.js:112`; browser assertions in `test/chain.mjs:72`, `test/chain.mjs:125`, `test/chain.mjs:149`; additional few-mistake cases in `test/chain.mjs:156` |
| 3. Shot 3 becomes the unchosen choice state | **DONE** | `game/src/shots.js:22`, `shots.json:6`; state/pixel checks in `test/shots.mjs:35`, frame/button checks in `test/capture.mjs:85`, viewed-image hashes in `test/visual-review.json:6` |
| 4. Action-specific cursors | **DONE** | `game/src/hotspots.js:54`; computed browser cursor checks in `test/cursors.mjs:7`; full verifier integration in `test/verify.mjs:115` |

The gating trace is the same for Rescue and Quiet Night:

1. Talk to Pip after lighting: `choice=false`, `choicePending=true`,
   `ending=null`; both buttons are hidden and disabled. Attempts to click
   either disabled button leave the ending unset. The direct puzzle handler
   also refuses a pending choice (`test/chain.mjs:181`).
2. First dialogue click reveals the full sheltered-cove explanation; the
   rendered text equals the entire line. Both buttons remain hidden/disabled.
3. Second dialogue click advances past that explanation to Pip's memory:
   `choice=true`, `choicePending=false`; both buttons become visible/enabled,
   and `ending` is still null. Only choosing a button then sets the ending.

`test/chain-results.json` retains both before/reveal/advance traces, exact
memory sentences and complete real-click sequences. The shot constructor
uses the same handlers and `advanceDialogue`, not a separate choice bypass.

## End-to-end evidence

The final `test/verify.mjs` run writes its complete output to
`test/verify-report.txt` and structured evidence to `test/verify-report.json`.
It includes choice gating, natural memory, action cursors, readability,
walking and audio assertions, not just the original state checks.

- Runtime: Node **v26.14.0**; Google Chrome for Testing **159.0.8154.6**.
- Boot: **PASS**, **6** responsive hotspots, **0** console errors,
  **3** distinct repeatable hints; sound, restart and dialogue advance work.
- Puzzle: **PASS**, **2** endings through real mouse clicks; **7** targeted
  wrong combinations answer without losing required items. Paired and
  sequential lighting both work. Storm time and fuel never block completion.
- Choice gating: **PASS**, **2** ending traces; choices remain hidden and
  disabled through the full cove explanation, then enable on advance. Early
  attempts do not choose an ending; both endings remain reachable.
- Pip: **PASS**, a window-first click trace recalls the ship/window and
  examined chest/rug/drawer with natural **once** wording. Real browser
  traces verify **0**, **1** and **7** mistakes; handler tests also cover
  **2** and **3**. No digits or combination-bookkeeping words occur in the
  memory sentences. Restart clears the pre-light memories.
- Walk: **PASS**, **500 ms** configured tween; **520 ms** observed across
  **29** sampled frames. Examine/use state changes wait until arrival,
  Mira's hitbox follows her, and restart cancels an unfinished interaction.
- Audio: **PASS**, distinct rain and randomized fire-crackle buffer sources,
  **2** synthesized discovery chime notes, all routed through the mute gain.
  Unmuting does not duplicate ambience.
- Cursors: **PASS**, examine uses **help**, talk uses **pointer**, selected
  item or lighting-pair use uses **crosshair**, walking uses **wait**.
  Browser-computed styles update for Pip's arrival, selection/pairing,
  deselection and restart; no custom cursor assets or gameplay changes.
- Shot determinism: **PASS**, **4** states × **2** loads, identical complete
  state and rendered pixels. All shot positions are settled, not mid-walk.
- Screenshots: **4** original **1280×800** Chrome renders, each below
  **262144 bytes**, all opened with `view_image`, all pure gameplay.
  `test/visual-review.json` binds honest per-image observations to their new
  SHA-256 hashes; the verifier rejects changed renders.
- Cover: **4** labelled hotspots, painted Mira, complete dialogue,
  **2** inventory objects, **0** menu/end overlays, **12** visible UI categories.
- Program: **PASS**, `main.ts` exits **0**, writes `out/dossier.json`, copies
  `out/game/` and `out/screenshots/`, and byte-matches the library rebuild.
- Offline: **PASS**, **65** local requests logged, **0** external requests.
- Cached kit **0.1.0+kit.146**: **13 pass, 1 fail, 6 skip, 5 submission-only**.
  Only **`thinking_priced`** fails. Kit and verifier honestly exit **1**;
  this is not a clean 13/13 result.

## Reviewed narrative states

| File / shot | Bytes | What is actually visible |
| --- | ---: | --- |
| `screenshots/1-cover.jpg` / `start` | 160803 | Preparation, Mira, open chest with raised lid and visible cloth-lined interior, four larger tags, oil + flint, notebook 2/3 |
| `screenshots/2-examine.jpg` / `play` | 156133 | Key discovery: Mira beside the prominently folded/lifted rug, brass key highlighted in inventory, chest visibly closed/locked, discovery line, notebook 0/3 |
| `screenshots/3-combine.jpg` / `combine` | 167622 | Unchosen choice: lit lantern and beam, Pip's complete natural rug/drawer memory, both ending buttons, notebook 3/3, tracker 0/2, one unselected flint |
| `screenshots/4-ending.jpg` / `ending` | 162027 | Completed Rescue: lit lantern and beam, angled ship with answering lamp and curved wake, Pip's aftermath, notebook 3/3, The Rescue discovered with tracker 1/2, no choice buttons |

The historical `2-examine.jpg` filename contains discovery, not the old
chest-examine state. The historical `3-combine.jpg` filename and `combine`
query now contain the choice, not the old unlit lighting pair. Its first
capture attempt passed; repeated loads and the final verifier also produced
identical state and pixels, so no fallback was needed. All four screenshots
were recaptured and opened with `view_image` in this continuation. Images 1,
2 and 4 retain their previous bytes; only image 3 has a changed hash.

Open chest art is visible in the preparation, choice and aftermath shots
and uses the same renderer as live examination. Its lid rises well above
the body, and lid bands do not cover the opening.
The harness checks open/closed lid pixels, lifted/settled rug pixels, lit
lantern/beam brightness and changed ship pixels as well as narrative flags.
The choice image visibly shows both “Signal the ship” and “Keep the quiet
night” beside Pip's complete two-line memory. Its ship has no Rescue
answering lamp/wake, and both endings are still undiscovered. Image 4 keeps
the completed Rescue, changed ship and no choice buttons. No image has a
menu, end screen or other covering overlay.

## Readability at judge width

`test/readability.mjs` measures computed fonts at **1280×800**, then divides
by **1280 / 768**. It also checks the actual **768×480** layout at scale **0.6**.
Dialogue containment is checked for every submitted shot and Pip's longest
tested memory line with choice buttons present.

| Text | Base px | Effective px at 768 wide |
| --- | ---: | ---: |
| Hotspot tags | 16 | 9.6 |
| Dialogue | 24 | 14.4 |
| General / storm eyebrow | 15 | 9.0 |
| Masthead eyebrow | 13.5 | 8.1 |
| Panel, speaker and inventory eyebrows | 12 | 7.2 |
| Ending statuses | 12 | 7.2 |

These are at least **50%** larger than their previous base sizes (hotspots
increase **60%**). The dialogue panel is taller to accommodate wrapping;
the scene is slightly shorter, and Pip's tag is below rather than over the
rescued ship. The figures are measured effective pixels, not a claim that
all small sidebar text is as large as the main dialogue.

## Pip, walking and sound

`state.js` retains unique rug/chest/drawer/window examinations and wrong
item-to-item or item-to-hotspot combinations before lighting. Invalid flint
use on a dry wick counts too. Mere item selection and successful uses do
not count as mistakes; post-light interactions do not rewrite that history.

The exact natural memory lines retained by the browser traces are:

**0 mistakes**, also visible in the choice screenshot:

> A ship is in trouble beyond the reef. I saw you check the rug and the
> drawer. Not a fumble; you know this old light.

**1 mistake**, with the window examined first:

> You saw that ship through the window. I saw you check the sea-chest, the
> rug and the drawer. You fumbled once, but found your spark.

**7 mistakes**:

> A ship is in trouble beyond the reef. I saw you check the drawer and the
> rug. Several false starts, but you found your spark.

Two or three mistakes use “A few wrong pairings, but you found your spark.”
Examined objects are joined as a natural list; the underlying remembered
count is still retained for state evidence, never printed in Pip's dialogue.
The cove explanation now precedes the memory and must be advanced before
either ending is enabled. After choosing Rescue, the ending shot talks to
him again to show his real aftermath line:

> Their answering lamp is getting closer. Every soul aboard will see the
> harbour tonight.

Live hotspot clicks start a smooth **500 ms** canvas walk, with stepping legs
and body bob, before running the existing examine/use handler. Inventory,
hint and choice controls cannot change an in-flight action. Sound and
restart remain usable. Deterministic shot construction skips real-time
travel and renders only settled positions.

Audio now separates continuous **4-second**, **1500 Hz low-pass** rain from
a **7-second** fire source of randomized **3–27 ms** bursts, **45–245 ms**
apart, filtered through **1800 Hz high-pass / 6500 Hz low-pass** stages.
Browser tests inspect the real WebAudio graph and sampled buffers: crackle
has sparse impulses and a sharper timbre than rain. Chimes remain synthesized;
every path reaches the same master mute gain. No audio files are loaded.

## Click traces and cover categories

The original shared real-click chain remains:

`rug → key → chest → drawer → oil → flint → lantern → window → advance → advance`

Then `rescue` gives `ending=rescue, lit=true, pip=true`, or `quiet` gives
`ending=quiet, lit=false, pip=true`. Restart remembers both discoveries for
this visit. The extra memory trace begins with window and chest examination,
then follows the same puzzle, adding one wrong oil-on-rug attempt before
lighting. `test/chain-results.json` records the clicks and exact lines.

The cover's 12 visible UI categories are cosmetic storm clock; sound toggle;
in-memory progress/restart; painted animated cottage; labelled hotspots;
clickable Mira; objective notebook; lantern fuel gauge; ending tracker;
repeatable hints; typewriter dialogue; click-click inventory. These are
visible categories, not a claim of 12 independent deep gameplay systems.

## Remaining gap and exact evidence

**`test/kit-check.json:138` — `thinking_priced`: four Muse app sessions carry
zero usage rows; at least one genuine database usage row is required.**
The parent must supply its real Muse database usage export at bundle time.
Those records cannot be derived from the session JSONL files, and inventing
them would be false evidence. This repair does not attempt to fix pricing.

The existing genuine sessions and instructions remain bundled in
`test/transcripts.tar.gz`; `test/session-sources.json` retains their source
paths. At submission preparation, rerun with `MAKEFUN_MUSE_USAGE_FILE` set
to the parent's unchanged real export; `test/kit.mjs` passes it to the kit's
`--muse-usage` flag. No gameplay rebuild is needed.

Badges/bounty link, public repository ownership, committed/pushed candidate
and submission checks remain outside this build-only task, not passed or
repaired here. Runtime evidence is the host Node version above, not a claim
of production Node 22 container execution. The optional gitleaks executable
is absent; the kit uses built-in transcript redaction only. No requested
gameplay fix remains blocked.

## Reproduce

From this entry directory:

```sh
CHROME_PATH=/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell node test/verify.mjs
MAKEFUN_OUTPUT_DIR=out node main.ts
node serve.ts
```

Entry directory:
`/home/hatch/workspace/makefun/new-bounties/best-point-and-click-game-20261206-2000/entry`.

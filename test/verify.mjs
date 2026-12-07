import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { entry, launch, browserPath } from './browser.mjs';
import { verifyCore } from './core.mjs';
import { verifyChain } from './chain.mjs';
import { verifyShots, hash } from './shots.mjs';
import { captureShots, systemNames } from './capture.mjs';
import { verifyOffline } from './offline.mjs';
import { verifyKit } from './kit.mjs';
import { verifyReadability } from './readability.mjs';
import { verifyWalk } from './walk.mjs';
import { verifyAudio } from './audio.mjs';
import { verifyCursors } from './cursors.mjs';
import { buildDossier } from '../vendor/makefun-game.ts';

const requiredChrome = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
assert.equal(process.env.CHROME_PATH, requiredChrome, `Run with CHROME_PATH=${requiredChrome}`);
const chromeVersion = spawnSync(browserPath, ['--version'], { encoding: 'utf8' });
assert.equal(chromeVersion.status, 0);
const versions = { node: process.version, chrome: chromeVersion.stdout.trim() };

function verifyProgram() {
  const result = spawnSync(process.execPath, ['main.ts'], {
    cwd: entry, env: { ...process.env, MAKEFUN_OUTPUT_DIR: 'out' }, encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stdout + result.stderr, /refused|refusal/i);
  const output = join(entry, 'out');
  const dossierBytes = readFileSync(join(output, 'dossier.json'));
  const dossier = JSON.parse(dossierBytes.toString('utf8'));
  assert.ok(statSync(join(output, 'game')).isDirectory());
  assert.ok(statSync(join(output, 'screenshots')).isDirectory());
  assert.equal(dossier.schema, 'makefun/dossier/v1');
  assert.equal(dossier.images.length, 4);
  assert.equal(hash(dossierBytes), hash(buildDossier(output, {
    text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000,
  })));
  const copied = [];
  function compare(relative) {
    for (const name of readdirSync(join(entry, relative))) {
      const path = join(relative, name);
      if (statSync(join(entry, path)).isDirectory()) compare(path);
      else {
        assert.equal(hash(readFileSync(join(entry, path))), hash(readFileSync(join(output, path))));
        copied.push(path);
      }
    }
  }
  compare('game'); compare('screenshots');
  return { exit: result.status, dossier: 'out/dossier.json', images: dossier.images.length, copiedFiles: copied.length, libraryRebuildMatches: true };
}

function verifyVisualReviews(captures) {
  const review = JSON.parse(readFileSync(join(entry, 'test', 'visual-review.json'), 'utf8'));
  for (const capture of captures) {
    const image = review.images.find(image => image.file === capture.file);
    assert.ok(image?.observed.length > 30, `Open and review ${capture.file} with view_image before accepting it`);
    assert.equal(capture.sha256, image.sha256, `Changed render: visually review ${capture.file} again, then update its review hash`);
    assert.equal(hash(readFileSync(join(entry, 'screenshots', capture.file))), image.sha256);
  }
  return { viewed: captures.length, method: review.method };
}

const browser = await launch();
let core;
let chain;
let shots;
let captures;
let visual;
let program;
let offline;
let readability;
let walk;
let audio;
let cursors;
try {
  core = await verifyCore(browser);
  chain = await verifyChain(browser);
  readability = await verifyReadability(browser);
  walk = await verifyWalk(browser);
  audio = await verifyAudio(browser);
  cursors = await verifyCursors(browser);
  shots = await verifyShots(browser);
  captures = await captureShots(browser);
  visual = verifyVisualReviews(captures);
  program = verifyProgram();
  offline = await verifyOffline(browser);
  assert.deepEqual(browser.errors, []);
} finally { await browser.close(); }

const kit = await verifyKit();
assert.deepEqual(readFileSync(join(entry, 'vendor', 'makefun-game.ts')), readFileSync(join(kit.kit, 'starter', 'vendor', 'makefun-game.ts')));
const unexpected = kit.failed.filter(check => check !== 'thinking_priced');
const cover = captures.find(capture => capture.name === 'start');
const systems = cover.systems.map(system => systemNames[system]);
const commonClicks = chain.sequences[0].sequence.slice(0, -1).map(step => step.click
  .replace('#hotspot-', '')
  .replace(/\[data-item="(.+)"\]/, '$1')
  .replace('#advance', 'advance'));
const reportLines = [
  'LAST LIGHT — END-TO-END VERIFICATION',
  `Runtime: Node ${versions.node}; ${versions.chrome}.`,
  `Boot: OK; ${core.hotspots} responsive hotspots; ${core.errors} console errors; ${core.hintLines} repeatable hints.`,
  `Chain: OK; ${chain.endings.length} endings; ${chain.wrongCombinations} wrong combinations answered; pair + sequential lighting.`,
  `Clicks: ${commonClicks.join(' → ')} → rescue | quiet.`,
  `Results: ${chain.sequences.map(run => `${run.result.ending}(lit=${run.result.lit}, Pip=${run.result.pip})`).join('; ')}; restart remembers both.`,
  `Storm: ${chain.stormNeverBlocks ? 'OK; elapsed time and fuel never block completion.' : 'FAILED'}`,
  `Choice gating: OK; ${chain.choiceTraces.length} ending traces; buttons hidden + disabled through the cove explanation; advance enables both; early choices do nothing.`,
  'Pip memory: OK; window-first ship + object recall; natural no-fumble / once / few / several wording for 0, 1, 2, 3 and 7 mistakes; no digits or combination bookkeeping.',
  `Walk: OK; ${walk.configuredMs}ms tween (${walk.durationMs}ms observed, ${walk.sampledFrames} frames); examine/use resolve on arrival; restart cancels.`,
  `Audio: OK; separate rain + randomized crackle sources; ${audio.chimes} chime notes; shared mute silences all layers.`,
  `Cursors: OK; examine=${cursors.examine}; talk=${cursors.talk}; item/pair use=${cursors.use}; walking=${cursors.walking}; Pip arrival, deselect and restart verified.`,
  `Readability at 768px: ${readability.fonts.map(font => `${font.name} ${font.effective768}px`).join('; ')}.`,
  `Shots: OK; ${shots.length} states × ${shots[0].repeatLoads} loads; identical state + pixels; ${visual.viewed} visually reviewed.`,
  ...captures.map(capture => `  ${capture.file}: ${capture.bytes} bytes (limit ${256 * 1024}); gameplay only.`),
  `Cover: ${cover.hotspots.length} labelled hotspots; Mira + dialogue + ${cover.inventory.length} inventory objects; ${cover.overlayCount} menu/end overlays.`,
  'Shot coverage: preparation; lifted rug + highlighted key + locked chest; lit choice + Pip memory + both buttons + notebook 3/3 + tracker 0/2, no ending; completed Rescue + beam/turning ship + Pip aftermath + tracker 1/2, no choices.',
  `Dossier: OK; main.ts exit ${program.exit}; ${program.dossier}; game/ + screenshots/; library rebuild byte-matches.`,
  `Offline: OK; ${offline.localRequests} local requests logged; ${offline.externalRequests} external requests.`,
  `Kit ${kit.kitVersion}: ${kit.counts.pass ?? 0} pass, ${kit.counts.fail ?? 0} fail, ${kit.counts.skip ?? 0} skip, ${kit.counts.submission ?? 0} submission-only; exit ${kit.exit}.`,
  `Kit failures: ${kit.failed.join(', ') || 'none'}.`,
  ...(kit.failed.includes('thinking_priced') ? ['Gap: authentic Muse usage rows are missing; parent must attach the real database export, then rerun.'] : []),
  `Cover systems (${systems.length}): ${systems.join('; ')}.`,
  `Entry: ${entry}`,
  `Status: ${unexpected.length ? 'BLOCKED' : kit.ok ? 'ALL CHECKS PASS' : 'GAME PASS / KIT PRICING BLOCKED'}; build only, not submitted.`,
];
const report = { versions, core, chain, readability, walk, audio, cursors, shots, captures, visual, program, offline, kit, systems, unexpected };
writeFileSync(join(entry, 'test', 'verify-report.json'), JSON.stringify(report, null, 2) + '\n');
writeFileSync(join(entry, 'test', 'verify-report.txt'), reportLines.join('\n') + '\n');
console.log(reportLines.join('\n'));
process.exitCode = kit.exit || (unexpected.length ? 1 : 0);

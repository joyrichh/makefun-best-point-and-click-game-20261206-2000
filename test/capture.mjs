import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { entry, launch } from './browser.mjs';
import { manifest, settle, hash } from './shots.mjs';

export const systemNames = {
  scene: 'painted animated cottage', character: 'clickable Mira', hotspots: 'labelled hotspots',
  dialogue: 'typewriter dialogue', inventory: 'click-click inventory', objectives: 'objective notebook',
  fuel: 'lantern fuel gauge', hints: 'repeatable hints', storm: 'cosmetic storm clock',
  sound: 'synthesized sound toggle', restart: 'in-memory progress / restart', endings: 'ending tracker',
};

export async function inspectFrame(client) {
  return client.evaluate(`(() => {
    const visible = element => {
      const bounds = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return bounds.width > 0 && bounds.height > 0 && bounds.x >= 0 && bounds.y >= 0
        && bounds.right <= innerWidth + 1 && bounds.bottom <= innerHeight + 1
        && style.opacity !== '0' && style.visibility !== 'hidden' && style.display !== 'none';
    };
    const canvas = document.querySelector('#scene');
    const state = window.lastLight.snapshot();
    const dialogueBounds = document.querySelector('#dialogue-text').getBoundingClientRect();
    const advanceBounds = document.querySelector('#advance').getBoundingClientRect();
    const cueBounds = document.querySelector('#dialogue-cue').getBoundingClientRect();
    const context = canvas.getContext('2d');
    const probe = (left, top, width, height) => {
      const pixels = context.getImageData(left, top, width, height).data;
      const colors = new Set(); let light = 0; let samples = 0;
      for (let index = 0; index < pixels.length; index += 28) {
        colors.add([pixels[index] >> 3, pixels[index + 1] >> 3, pixels[index + 2] >> 3].join(','));
        light += (pixels[index] + pixels[index + 1] + pixels[index + 2]) / 3; samples += 1;
      }
      return { colors: colors.size, light: Math.round(light / samples) };
    };
    return {
      state,
      systems: [...document.querySelectorAll('[data-system]')].filter(visible).map(element => element.dataset.system),
      hotspots: [...document.querySelectorAll('.hotspot:not(.character)')].filter(element => visible(element) && visible(element.querySelector('.tag'))).map(element => element.dataset.id),
      inventory: [...document.querySelectorAll('[data-item]')].filter(visible).map(element => element.dataset.item),
      dialogue: document.querySelector('#dialogue-text').textContent,
      dialogueVisible: visible(document.querySelector('#advance')),
      dialogueFits: dialogueBounds.bottom <= advanceBounds.bottom && cueBounds.bottom <= advanceBounds.bottom && dialogueBounds.right <= advanceBounds.right,
      choices: !document.querySelector('#choices').hidden && [...document.querySelectorAll('#choices button')].every(visible),
      choiceButtons: [...document.querySelectorAll('#choices button')].map(button => ({ id: button.id, disabled: button.disabled, visible: visible(button) })),
      objectiveRows: document.querySelectorAll('#objectives li').length,
      completedObjectives: document.querySelectorAll('#objectives li.done').length,
      endingCount: document.querySelector('#ending-count').textContent,
      rescueDiscovered: document.querySelector('#ending-rescue').classList.contains('found'),
      overlayCount: document.querySelectorAll('dialog[open], [role="dialog"], [role="menu"], .end-screen, .title-screen').length,
      canvas: { scene: probe(0, 0, 1200, 600), mira: probe(Math.round(state.mira.x * 1.2 - 50), Math.round((state.mira.y - 143) * 1.2), 101, 242), lantern: probe(979, 264, 50, 56), sea: probe(660, 204, 80, 16), raisedLid: probe(681, 350, 144, 47), rug: probe(268, 474, 135, 50), ship: probe(604, 214, 143, 73) },
      viewport: { width: innerWidth, height: innerHeight },
    };
  })()`);
}

export async function captureShots(browser) {
  mkdirSync(join(entry, 'screenshots'), { recursive: true });
  const results = [];
  for (const shot of manifest.shots) {
    await browser.client.load(browser.url + shot.query);
    await settle(browser.client);
    const frame = await inspectFrame(browser.client);
    assert.ok(frame.hotspots.length >= 3);
    assert.equal(frame.dialogueVisible, true);
    assert.equal(frame.dialogueFits, true, `Dialogue must fit at the larger type size: ${shot.name}`);
    assert.equal(frame.dialogue, frame.state.line);
    assert.equal(frame.overlayCount, 0);
    assert.equal(frame.objectiveRows, 3);
    assert.ok(frame.canvas.scene.colors > 100);
    assert.ok(frame.canvas.mira.colors > 40);
    if (shot.name === 'start') {
      assert.deepEqual(frame.inventory, ['oil', 'flint']);
      assert.ok(frame.systems.includes('character'));
      assert.ok(frame.systems.length >= 8);
    }
    if (shot.name === 'play') {
      assert.deepEqual(frame.inventory, ['key']);
      assert.equal(frame.state.chestOpen, false);
      assert.equal(frame.state.rugLifted, true);
    }
    if (shot.name === 'combine') {
      assert.equal(frame.state.lit, true);
      assert.equal(frame.state.pip, true);
      assert.equal(frame.state.choice, true);
      assert.equal(frame.state.choicePending, false);
      assert.equal(frame.state.ending, null);
      assert.deepEqual(frame.state.endings, []);
      assert.equal(frame.choices, true);
      assert.deepEqual(frame.choiceButtons.map(button => button.id), ['choose-rescue', 'choose-quiet']);
      assert.ok(frame.choiceButtons.every(button => button.visible && !button.disabled));
      assert.match(frame.dialogue, /the rug and the drawer.*Not a fumble/);
      assert.doesNotMatch(frame.dialogue, /\d|combinations?/i);
      assert.equal(frame.completedObjectives, 3);
      assert.equal(frame.endingCount, '0 / 2');
      assert.equal(frame.rescueDiscovered, false);
    }
    if (shot.name === 'ending') {
      assert.equal(frame.state.lit, true);
      assert.equal(frame.state.pip, true);
      assert.equal(frame.choices, false);
      assert.equal(frame.state.ending, 'rescue');
      assert.equal(frame.completedObjectives, 3);
      assert.equal(frame.endingCount, '1 / 2');
      assert.equal(frame.rescueDiscovered, true);
    }
    const screenshot = await browser.client.send('Page.captureScreenshot', { format: 'jpeg', quality: 88, fromSurface: true });
    const bytes = Buffer.from(screenshot.data, 'base64');
    assert.ok(bytes.length <= 256 * 1024, `${shot.file} exceeds the screenshot cap`);
    writeFileSync(join(entry, 'screenshots', shot.file), bytes);
    results.push({ name: shot.name, file: shot.file, bytes: bytes.length, sha256: hash(bytes), ...frame });
  }
  const preparation = results.find(shot => shot.name === 'start').canvas;
  const choice = results.find(shot => shot.name === 'combine').canvas;
  const aftermath = results.find(shot => shot.name === 'ending').canvas;
  for (const lit of [choice, aftermath]) {
    assert.ok(lit.lantern.light > preparation.lantern.light, 'The lit lantern must visibly brighten');
    assert.ok(lit.sea.light > preparation.sea.light, 'The beam must visibly brighten the window');
  }
  const discovery = results.find(shot => shot.name === 'play').canvas;
  assert.notDeepEqual(preparation.raisedLid, discovery.raisedLid, 'Open and closed chest lids must render differently');
  assert.notDeepEqual(preparation.rug, discovery.rug, 'The lifted rug must visibly differ from the settled rug');
  assert.notDeepEqual(choice.ship, aftermath.ship, 'The rescued ship must visibly turn and answer the beam');
  assert.deepEqual(browser.errors, []);
  writeFileSync(join(entry, 'test', 'capture-results.json'), JSON.stringify(results, null, 2) + '\n');
  return results;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await launch();
  try {
    const results = await captureShots(browser);
    for (const shot of results) console.log(`CAPTURE PASS: ${shot.file}, ${shot.bytes} bytes; ${shot.hotspots.length} usable hotspot labels; dialogue + painted Mira; no overlays.`);
    console.log(`COVER SYSTEMS (${results[0].systems.length}): ${results[0].systems.map(system => systemNames[system]).join('; ')}.`);
  } finally { await browser.close(); }
}

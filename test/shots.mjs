import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { entry, launch } from './browser.mjs';

export const manifest = JSON.parse(readFileSync(join(entry, 'shots.json'), 'utf8'));
export const hash = bytes => createHash('sha256').update(bytes).digest('hex');

export async function settle(client) {
  await client.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 8, y: 790 });
  await client.evaluate('document.fonts.ready.then(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))');
}

export async function verifyShots(browser) {
  const results = [];
  for (const shot of manifest.shots) {
    const renders = [];
    for (const repeat of [0, 1]) {
      await browser.client.load(browser.url + shot.query);
      await settle(browser.client);
      const state = await browser.client.evaluate('window.lastLight.snapshot()');
      assert.equal(state.shot, shot.name);
      assert.equal(state.seed, 1);
      assert.equal(state.walk, null, 'Screenshot states must be settled, never mid-walk');
      if (shot.name === 'play') {
        assert.equal(state.rugLifted, true);
        assert.equal(state.chestOpen, false);
        assert.equal(state.drawerOpen, false);
        assert.equal(state.selected, 'key');
        assert.deepEqual(state.inventory, ['key']);
        assert.match(state.line, /key.*lifted rug.*still locked/i);
      }
      if (shot.name === 'combine') {
        assert.equal(state.lit, true);
        assert.equal(state.pip, true);
        assert.equal(state.choice, true);
        assert.equal(state.choicePending, false);
        assert.equal(state.ending, null);
        assert.deepEqual(state.endings, []);
        assert.equal(state.paired, false);
        assert.deepEqual(state.inventory, ['flint']);
        assert.ok(state.speaker.startsWith('PIP'));
        assert.match(state.line, /the rug and the drawer.*Not a fumble/);
        assert.doesNotMatch(state.line, /\d|combinations?/i);
      }
      if (shot.name === 'ending') {
        assert.equal(state.ending, 'rescue');
        assert.deepEqual(state.endings, ['rescue']);
        assert.equal(state.choice, false);
        assert.ok(state.speaker.startsWith('PIP'));
      }
      const screenshot = await browser.client.send('Page.captureScreenshot', { format: 'png' });
      renders[repeat] = { state, pixels: hash(Buffer.from(screenshot.data, 'base64')) };
    }
    assert.deepEqual(renders[0], renders[1], `Nondeterministic shot: ${shot.name}`);
    results.push({ name: shot.name, ...renders[0], repeatLoads: renders.length });
  }
  assert.deepEqual(browser.errors, []);
  writeFileSync(join(entry, 'test', 'shot-states.json'), JSON.stringify(results, null, 2) + '\n');
  return results;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await launch();
  try {
    const shots = await verifyShots(browser);
    console.log(`SHOTS PASS: ${shots.map(shot => `${shot.name} × ${shot.repeatLoads}`).join(', ')}; identical state + rendered pixels.`);
  } finally { await browser.close(); }
}

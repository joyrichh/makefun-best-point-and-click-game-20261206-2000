import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { entry, launch, pause } from './browser.mjs';

export async function verifyWalk(browser) {
  const { client } = browser;
  const read = () => client.evaluate('window.lastLight.snapshot()');
  await client.load(browser.url);
  const before = await read();
  const started = await client.evaluate('performance.now()');
  await client.click('#hotspot-rug', { settle: false });
  const moving = await read();
  assert.equal(moving.walk.id, 'rug');
  assert.equal(moving.walk.duration, .5);
  assert.equal(moving.hasKey, false);
  assert.equal(moving.revision, before.revision);
  const frames = await client.evaluate(`new Promise(resolve => {
    const frames = [];
    function sample() {
      const state = window.lastLight.snapshot();
      frames.push({ time: performance.now(), mira: state.mira, walking: Boolean(state.walk), hasKey: state.hasKey, revision: state.revision });
      if (state.walk) requestAnimationFrame(sample);
      else resolve(frames);
    }
    sample();
  })`);
  const durationMs = Math.round(frames.at(-1).time - started);
  assert.ok(durationMs >= 400 && durationMs <= 800, `Expected a 500ms walk, measured ${durationMs}ms`);
  assert.ok(frames.filter(frame => frame.walking).length >= 8);
  assert.ok(new Set(frames.map(frame => Math.round(frame.mira.x))).size >= 8);
  assert.ok(Math.abs(frames[0].mira.x - frames.at(-1).mira.x) > 40);
  for (const frame of frames.filter(frame => frame.walking)) {
    assert.equal(frame.hasKey, false);
    assert.equal(frame.revision, before.revision);
  }
  let state = await read();
  assert.deepEqual(state.mira, { x: 285, y: 381 });
  assert.equal(state.hasKey, true);
  const hitboxX = await client.evaluate('parseFloat(document.querySelector("#hotspot-mira").style.left) * 10');
  assert.equal(hitboxX, state.mira.x);
  await client.click('[data-item="key"]');
  await client.click('#hotspot-chest', { settle: false });
  state = await read();
  assert.equal(state.walk.id, 'chest');
  assert.equal(state.chestOpen, false);
  assert.deepEqual(state.inventory, ['key']);
  await client.waitForIdle();
  state = await read();
  assert.equal(state.chestOpen, true);
  assert.deepEqual(state.inventory, ['oil']);
  await client.click('#hotspot-drawer', { settle: false });
  await client.click('#restart');
  await pause(600);
  state = await read();
  assert.equal(state.walk, null);
  assert.equal(state.drawerOpen, false);
  assert.deepEqual(state.inventory, []);
  assert.deepEqual(state.mira, before.mira);
  const result = { durationMs, configuredMs: 500, sampledFrames: frames.length, deferredExamine: true, deferredUse: true, restartCancels: true, hitboxFollows: true, frames };
  writeFileSync(join(entry, 'test', 'walk-results.json'), JSON.stringify(result, null, 2) + '\n');
  return result;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await launch();
  try {
    const result = await verifyWalk(browser);
    console.log(`WALK PASS: ${result.durationMs}ms, ${result.sampledFrames} sampled frames; examine/use deferred until arrival; moving hitbox; restart cancels.`);
  } finally { await browser.close(); }
}

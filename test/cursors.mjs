import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { entry, launch } from './browser.mjs';

export async function verifyCursors(browser) {
  const { client } = browser;
  const read = () => client.evaluate(`Object.fromEntries([...document.querySelectorAll('.hotspot')].map(button => [button.dataset.id, {
    action: button.dataset.action, cursor: getComputedStyle(button).cursor,
  }]))`);
  const expectUse = cursors => assert.ok(Object.values(cursors).every(cursor => cursor.action === 'use' && cursor.cursor === 'crosshair'));
  await client.load(browser.url);
  const opening = await read();
  assert.deepEqual(opening.rug, { action: 'examine', cursor: 'help' });
  assert.deepEqual(opening.window, { action: 'examine', cursor: 'help' });
  assert.deepEqual(opening.mira, { action: 'talk', cursor: 'pointer' });
  await client.load(browser.url + '?shot=start&seed=1');
  await client.click('[data-item="oil"]');
  const selected = await read();
  expectUse(selected);
  await client.click('[data-item="flint"]');
  const paired = await read();
  expectUse(paired);
  await client.click('#hotspot-lantern', { settle: false });
  const walking = await read();
  assert.ok(Object.values(walking).every(cursor => cursor.cursor === 'wait'));
  await client.waitForIdle();
  const lit = await read();
  assert.deepEqual(lit.window, { action: 'talk', cursor: 'pointer' });
  assert.deepEqual(lit.lantern, { action: 'examine', cursor: 'help' });
  await client.click('[data-item="flint"]');
  const selectedAtPip = await read();
  expectUse(selectedAtPip);
  await client.click('[data-item="flint"]');
  const cleared = await read();
  assert.deepEqual(cleared.window, lit.window);
  await client.click('#restart');
  const restarted = await read();
  assert.deepEqual(restarted.window, opening.window);
  assert.deepEqual(browser.errors, []);
  const result = { examine: 'help', talk: 'pointer', use: 'crosshair', walking: 'wait', opening, selected, paired, lit, selectedAtPip, cleared, restarted };
  writeFileSync(join(entry, 'test', 'cursor-results.json'), JSON.stringify(result, null, 2) + '\n');
  return result;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await launch();
  try {
    const result = await verifyCursors(browser);
    console.log(`CURSORS PASS: examine=${result.examine}; talk=${result.talk}; selected item or pair=${result.use}; walking=${result.walking}; Pip arrival, clearing and restart update immediately.`);
  } finally { await browser.close(); }
}

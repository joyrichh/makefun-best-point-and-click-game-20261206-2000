import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { launch } from './browser.mjs';

export async function verifyCore(browser) {
  await browser.client.load(browser.url);
  assert.deepEqual(browser.errors, []);
  const hotspots = await browser.client.evaluate('document.querySelectorAll(".hotspot").length');
  const systems = await browser.client.evaluate('window.lastLight.visibleSystems().length');
  assert.equal(hotspots, 6);
  assert.equal(systems, 12);
  await browser.client.click('#advance');
  assert.equal(await browser.client.evaluate('document.querySelector("#dialogue-text").textContent'), await browser.client.evaluate('window.lastLight.snapshot().line'));
  for (const target of ['rug', 'chest', 'drawer', 'lantern', 'mira', 'window']) {
    const before = await browser.client.evaluate('window.lastLight.snapshot().revision');
    await browser.client.click(`#hotspot-${target}`);
    const after = await browser.client.evaluate('window.lastLight.snapshot()');
    assert.ok(after.line.length > 20);
    assert.ok(after.revision > before);
    assert.equal(after.attention, target);
  }
  const hints = [];
  for (const turn of [1, 2, 3, 4]) {
    await browser.client.click('#hint');
    assert.equal(await browser.client.evaluate('window.lastLight.snapshot().hints'), turn);
    hints.push(await browser.client.evaluate('window.lastLight.snapshot().line'));
  }
  assert.equal(new Set(hints).size, 3);
  assert.equal(hints[0], hints.at(-1));
  await browser.client.click('#sound');
  assert.equal(await browser.client.evaluate('window.lastLight.snapshot().sound'), true);
  await browser.client.click('#sound');
  assert.equal(await browser.client.evaluate('window.lastLight.snapshot().sound'), false);
  await browser.client.click('#restart');
  assert.equal(await browser.client.evaluate('window.lastLight.snapshot().hints'), 0);
  assert.deepEqual(browser.errors, []);
  return { hotspots, systems, hintLines: new Set(hints).size, errors: browser.errors.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await launch();
  try {
    const result = await verifyCore(browser);
    console.log(`CORE PASS: server, rendered scene, ${result.hotspots} responsive hotspots, ${result.systems} UI systems, hint, mute, restart; zero console errors.`);
  } finally { await browser.close(); }
}

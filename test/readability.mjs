import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { entry, launch } from './browser.mjs';
import { settle } from './shots.mjs';

export async function verifyReadability(browser) {
  const { client } = browser;
  await client.load(browser.url + '?shot=start&seed=1');
  await settle(client);
  const fonts = await client.evaluate(`(() => {
    const selectors = {
      hotspot: '#hotspot-rug .tag', dialogue: '#dialogue-text',
      eyebrow: '.storm-block .eyebrow', mastheadEyebrow: '.wordmark .eyebrow',
      panelEyebrow: '.section-heading .eyebrow', speakerEyebrow: '#speaker',
      inventoryEyebrow: '.inventory-title .eyebrow', endingStatus: '.ending-status',
    };
    return Object.entries(selectors).map(([name, selector]) => {
      const base = parseFloat(getComputedStyle(document.querySelector(selector)).fontSize);
      return { name, selector, base, effective768: Math.round(base / (1280 / 768) * 100) / 100 };
    });
  })()`);
  const minimums = { hotspot: 15, dialogue: 24, eyebrow: 15, mastheadEyebrow: 13.5, panelEyebrow: 12, speakerEyebrow: 12, inventoryEyebrow: 12, endingStatus: 12 };
  for (const font of fonts) assert.ok(font.base >= minimums[font.name], `${font.name} must increase by at least 50%`);
  await client.send('Emulation.setDeviceMetricsOverride', { width: 768, height: 480, deviceScaleFactor: 1, mobile: false });
  try {
    await settle(client);
    const scale = await client.evaluate('document.querySelector("#game").getBoundingClientRect().width / 1280');
    assert.equal(scale, .6);
    const visibleTags = await client.evaluate('[...document.querySelectorAll(".hotspot:not(.character) .tag")].every(element => { const bounds = element.getBoundingClientRect(); return bounds.left >= 0 && bounds.right <= innerWidth && bounds.bottom <= innerHeight; })');
    assert.equal(visibleTags, true);
  } finally {
    await client.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await settle(client);
  }
  const result = { viewport: { width: 1280, height: 800 }, coverWidth: 768, fonts, scaledLayoutFits: true };
  writeFileSync(join(entry, 'test', 'readability-results.json'), JSON.stringify(result, null, 2) + '\n');
  return result;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await launch();
  try {
    const result = await verifyReadability(browser);
    console.log(`READABILITY PASS (768px): ${result.fonts.map(font => `${font.name} ${font.effective768}px`).join('; ')}.`);
  } finally { await browser.close(); }
}

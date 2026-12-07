import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { entry, launch } from './browser.mjs';
import { manifest } from './shots.mjs';

export async function verifyOffline(browser) {
  const start = browser.requests.length;
  await browser.client.send('Network.setCacheDisabled', { cacheDisabled: true });
  for (const query of ['', ...manifest.shots.map(shot => shot.query)]) {
    await browser.client.load(browser.url + query);
  }
  await browser.client.click('#sound');
  await browser.client.click('#sound');
  await browser.client.click('#restart');
  const requests = browser.requests.slice(start);
  const external = requests.filter(url => !url.startsWith('data:') && new URL(url).origin !== new URL(browser.url).origin);
  assert.deepEqual(external, []);
  assert.ok(requests.length > 0, 'The offline check must observe actual page requests');
  assert.deepEqual(browser.errors, []);
  const result = { localRequests: requests.length, externalRequests: external.length, requests, external };
  writeFileSync(join(entry, 'test', 'network-log.json'), JSON.stringify(result, null, 2) + '\n');
  return result;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await launch();
  try {
    const result = await verifyOffline(browser);
    console.log(`OFFLINE PASS: ${result.localRequests} local requests logged; ${result.externalRequests} external requests.`);
  } finally { await browser.close(); }
}

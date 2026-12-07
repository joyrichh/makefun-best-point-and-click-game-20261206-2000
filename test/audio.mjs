import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { entry, launch, pause } from './browser.mjs';

export async function verifyAudio(browser) {
  const { client } = browser;
  await client.load(browser.url);
  await client.evaluate(`(() => {
    const NativeAudioContext = window.AudioContext;
    const probe = window.audioProbe = { sources: [], gains: [], filters: [], oscillators: [], connections: [] };
    function track(node, collection) {
      probe[collection].push(node);
      const connect = node.connect;
      node.connect = function(...args) { probe.connections.push({ from: node, to: args[0] }); return connect.apply(node, args); };
      return node;
    }
    window.AudioContext = class extends NativeAudioContext {
      createBufferSource() { return track(super.createBufferSource(), 'sources'); }
      createGain() { return track(super.createGain(), 'gains'); }
      createBiquadFilter() { return track(super.createBiquadFilter(), 'filters'); }
      createOscillator() { return track(super.createOscillator(), 'oscillators'); }
    };
  })()`);
  await client.click('#sound');
  await pause(450);
  const layers = await client.evaluate(`(() => {
    const probe = window.audioProbe;
    return probe.sources.map(source => {
      const samples = source.buffer.getChannelData(0);
      const windowSize = Math.floor(source.buffer.sampleRate * .01);
      let energy = 0; let differences = 0; let silent = 0; let windows = 0;
      for (let offset = 0; offset < samples.length; offset += windowSize) {
        let peak = 0;
        for (let index = offset; index < Math.min(offset + windowSize, samples.length); index += 1) {
          energy += samples[index] ** 2;
          if (index) differences += (samples[index] - samples[index - 1]) ** 2;
          peak = Math.max(peak, Math.abs(samples[index]));
        }
        windows += 1;
        if (peak < .0001) silent += 1;
      }
      const filters = [];
      let node = source; let reachesMaster = false;
      for (let depth = 0; depth < 8; depth += 1) {
        node = probe.connections.find(connection => connection.from === node)?.to;
        if (!node) break;
        if (probe.filters.includes(node)) filters.push({ type: node.type, frequency: node.frequency.value });
        if (node === probe.gains[0]) { reachesMaster = true; break; }
      }
      return { duration: source.buffer.duration, loop: source.loop, rms: Math.sqrt(energy / samples.length), roughness: Math.sqrt(differences / energy), silentWindowFraction: silent / windows, filters, reachesMaster };
    });
  })()`);
  assert.equal(layers.length, 2, 'Rain and fire must have distinct buffer sources');
  const [rain, fire] = layers;
  assert.equal(rain.duration, 4);
  assert.equal(fire.duration, 7);
  for (const layer of layers) {
    assert.equal(layer.loop, true);
    assert.equal(layer.reachesMaster, true);
    assert.ok(layer.rms > 0);
  }
  assert.deepEqual(rain.filters, [{ type: 'lowpass', frequency: 1500 }]);
  assert.deepEqual(fire.filters, [{ type: 'highpass', frequency: 1800 }, { type: 'lowpass', frequency: 6500 }]);
  assert.ok(rain.silentWindowFraction < .01);
  assert.ok(fire.silentWindowFraction > .5, 'Fire must be irregular bursts, not another continuous rain loop');
  assert.ok(fire.roughness > rain.roughness * 3, 'Crackle needs a sharper timbre than the rain');
  const enabledGain = await client.evaluate('window.audioProbe.gains[0].gain.value');
  assert.ok(enabledGain > .3);
  await client.click('#hotspot-rug');
  const chimes = await client.evaluate(`(() => {
    const probe = window.audioProbe;
    return { count: probe.oscillators.length, reachesMaster: probe.oscillators.every(oscillator => {
      const envelope = probe.connections.find(connection => connection.from === oscillator)?.to;
      return probe.connections.some(connection => connection.from === envelope && connection.to === probe.gains[0]);
    }) };
  })()`);
  assert.ok(chimes.count >= 2);
  assert.equal(chimes.reachesMaster, true);
  await client.click('#sound');
  await pause(750);
  const mutedGain = await client.evaluate('window.audioProbe.gains[0].gain.value');
  assert.ok(mutedGain < .0001, `Mute must silence rain, fire and chimes: ${mutedGain}`);
  await client.click('#sound');
  assert.equal(await client.evaluate('window.audioProbe.sources.length'), 2, 'Unmuting must not duplicate ambience');
  await client.click('#sound');
  const result = { layers, chimes: chimes.count, enabledGain, mutedGain, sharedMaster: true, unmuteDoesNotDuplicate: true };
  writeFileSync(join(entry, 'test', 'audio-results.json'), JSON.stringify(result, null, 2) + '\n');
  return result;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await launch();
  try {
    const result = await verifyAudio(browser);
    console.log(`AUDIO PASS: separate rain + randomized crackle sources, different filters/timbres/rates; ${result.chimes} chime notes; shared mute silences all layers.`);
  } finally { await browser.close(); }
}

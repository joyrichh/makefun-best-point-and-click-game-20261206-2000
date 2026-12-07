import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, entry } from './browser.mjs';
import { createState, advanceTime, advanceDialogue } from '../game/src/state.js';
import { interactHotspot, interactItem, chooseEnding } from '../game/src/puzzle.js';

export async function verifyChain(browser) {
  const { client } = browser;
  const sequences = [];
  const choiceTraces = [];
  let wrongCombinations = 0;
  let zeroMistakesLine;
  const assertNaturalMemory = line => assert.doesNotMatch(line, /\d|combinations?/i);
  const read = () => client.evaluate('window.lastLight.snapshot()');
  const readChoice = () => client.evaluate(`(() => ({
    line: window.lastLight.snapshot().line,
    shown: document.querySelector('#dialogue-text').textContent,
    hidden: document.querySelector('#choices').hidden,
    buttons: [...document.querySelectorAll('#choices button')].map(button => ({
      id: button.id, disabled: button.disabled, visible: button.getBoundingClientRect().width > 0,
    })),
    ending: window.lastLight.snapshot().ending,
  }))()`);
  const click = async (selector, record) => {
    await client.click(selector);
    const state = await read();
    record?.push({ click: selector, inventory: state.inventory, paired: state.paired, oiled: state.oiled, lit: state.lit, pip: state.pip, ending: state.ending, line: state.line });
    return state;
  };
  await client.load(browser.url);
  for (const ending of ['rescue', 'quiet']) {
    const record = [];
    let state = await click('#hotspot-rug', record);
    assert.deepEqual(state.inventory, ['key']);
    state = await click('[data-item="key"]', record);
    state = await click('#hotspot-chest', record);
    assert.equal(state.chestOpen, true);
    assert.deepEqual(state.inventory, ['oil']);
    state = await click('#hotspot-drawer', record);
    assert.deepEqual(state.inventory, ['oil', 'flint']);
    state = await click('[data-item="oil"]', record);
    state = await click('[data-item="flint"]', record);
    assert.equal(state.paired, true);
    state = await click('#hotspot-lantern', record);
    assert.equal(state.oiled, true);
    assert.equal(state.lit, true);
    assert.equal(state.pip, true);
    assert.ok(state.fuel > 0);
    assert.equal(state.choice, false);
    state = await click('#hotspot-window', record);
    assert.equal(state.choice, false);
    assert.equal(state.choicePending, true);
    assert.ok(state.speaker.startsWith('PIP'));
    assert.match(state.line, /sheltered cove until dawn/);
    const beforeExplanation = await readChoice();
    assert.equal(beforeExplanation.hidden, true);
    assert.ok(beforeExplanation.buttons.every(button => button.disabled && !button.visible));
    assert.doesNotMatch(beforeExplanation.shown, /sheltered cove/);
    await client.evaluate(`document.querySelector('#choose-rescue').click(); document.querySelector('#choose-quiet').click()`);
    assert.equal((await read()).ending, null);
    await click('#advance', record);
    const explanationShown = await readChoice();
    assert.equal(explanationShown.shown, explanationShown.line);
    assert.equal(explanationShown.hidden, true);
    assert.ok(explanationShown.buttons.every(button => button.disabled && !button.visible));
    state = await click('#advance', record);
    assert.equal(state.queue.length, 0);
    assert.equal(state.choice, true);
    assert.equal(state.choicePending, false);
    assert.match(state.line, /the rug and the drawer.*Not a fumble/);
    assertNaturalMemory(state.line);
    zeroMistakesLine = state.line;
    assert.doesNotMatch(state.line, /through the window/);
    const afterAdvance = await readChoice();
    assert.equal(afterAdvance.hidden, false);
    assert.ok(afterAdvance.buttons.every(button => !button.disabled && button.visible));
    choiceTraces.push({ ending, beforeExplanation, explanationShown, afterAdvance });
    state = await click(`#choose-${ending}`, record);
    assert.equal(state.ending, ending);
    assert.equal(state.lit, ending === 'rescue');
    assert.ok(state.endings.includes(ending));
    assert.equal(await client.evaluate('document.querySelector("#choices").hidden'), true);
    sequences.push({ ending, sequence: record, result: state });
    state = await click('#restart');
    assert.equal(state.ending, null);
    assert.deepEqual(state.inventory, []);
    assert.ok(state.endings.includes(ending));
  }
  assert.deepEqual((await read()).endings, ['rescue', 'quiet']);
  await click('#hotspot-drawer');
  await click('#hotspot-rug');
  await click('[data-item="key"]');
  const wrongTargets = ['rug', 'drawer', 'lantern', 'mira', 'window'];
  for (const target of wrongTargets) {
    const before = await read();
    const state = await click(`#hotspot-${target}`);
    assert.ok(state.line.length > 25);
    assert.ok(state.revision > before.revision);
    assert.deepEqual(state.inventory, before.inventory);
    wrongCombinations += 1;
  }
  let state = await click('[data-item="flint"]');
  assert.match(state.line, /do not fit/);
  wrongCombinations += 1;
  state = await click('#hotspot-lantern');
  assert.equal(state.lit, false);
  assert.match(state.line, /dry wick/);
  wrongCombinations += 1;
  await click('[data-item="flint"]');
  await click('[data-item="key"]');
  await click('#hotspot-chest');
  await click('[data-item="oil"]');
  state = await click('#hotspot-lantern');
  assert.equal(state.oiled, true);
  assert.equal(state.lit, false);
  await click('[data-item="flint"]');
  state = await click('#hotspot-lantern');
  assert.equal(state.lit, true);
  assert.equal(state.wrongCombinations, wrongCombinations);
  state = await click('#hotspot-window');
  await click('#advance');
  state = await click('#advance');
  assert.match(state.line, /the rug.*Several false starts/);
  assertNaturalMemory(state.line);
  const sevenMistakesLine = state.line;
  await click('#restart');
  assert.deepEqual((await read()).examined, []);
  assert.equal((await read()).wrongCombinations, 0);
  const memoryTrace = [];
  await click('#hotspot-window', memoryTrace);
  await click('#hotspot-chest', memoryTrace);
  await click('#hotspot-rug', memoryTrace);
  await click('[data-item="key"]', memoryTrace);
  await click('#hotspot-chest', memoryTrace);
  await click('#hotspot-drawer', memoryTrace);
  await click('[data-item="oil"]', memoryTrace);
  await click('#hotspot-rug', memoryTrace);
  await click('[data-item="flint"]', memoryTrace);
  await click('#hotspot-lantern', memoryTrace);
  const preTalk = await read();
  state = await click('#hotspot-window', memoryTrace);
  assert.deepEqual(state.examined, ['window', 'chest', 'rug', 'drawer']);
  assert.deepEqual(state.examined, preTalk.examined);
  assert.equal(state.wrongCombinations, 1);
  await click('#advance', memoryTrace);
  state = await click('#advance', memoryTrace);
  assert.match(state.line, /ship through the window/);
  assert.match(state.line, /the sea-chest.*the rug.*the drawer/);
  assert.match(state.line, /fumbled once.*found your spark/);
  assertNaturalMemory(state.line);
  await client.evaluate('window.lastLight.reveal()');
  assert.equal(await client.evaluate('document.querySelector("#dialogue-cue").getBoundingClientRect().bottom <= document.querySelector("#advance").getBoundingClientRect().bottom'), true);
  const memory = { windowFirst: true, examined: state.examined, wrongCombinations: state.wrongCombinations, line: state.line, zeroMistakesLine, sevenMistakesLine, sequence: memoryTrace };
  for (const mistakes of [2, 3]) {
    const few = createState();
    interactHotspot(few, 'rug');
    interactItem(few, 'key');
    for (let attempt = 0; attempt < mistakes; attempt += 1) interactHotspot(few, 'rug');
    interactHotspot(few, 'chest');
    interactHotspot(few, 'drawer');
    interactItem(few, 'oil');
    interactItem(few, 'flint');
    interactHotspot(few, 'lantern');
    interactHotspot(few, 'window');
    advanceDialogue(few);
    assert.equal(few.wrongCombinations, mistakes);
    assert.match(few.line, /A few wrong pairings/);
    assertNaturalMemory(few.line);
  }
  const late = createState();
  advanceTime(late, 86400);
  interactHotspot(late, 'rug'); interactItem(late, 'key'); interactHotspot(late, 'chest');
  interactHotspot(late, 'drawer'); interactItem(late, 'flint'); interactItem(late, 'oil');
  interactHotspot(late, 'lantern');
  advanceTime(late, 86400);
  assert.equal(late.lit, true);
  assert.ok(late.fuel > 0);
  interactHotspot(late, 'window');
  chooseEnding(late, 'rescue');
  assert.equal(late.ending, null);
  advanceDialogue(late);
  chooseEnding(late, 'rescue');
  assert.equal(late.ending, 'rescue');
  assert.deepEqual(browser.errors, []);
  const result = { endings: sequences.map(run => run.ending), sequences, choiceTraces, wrongCombinations, sequentialLighting: true, stormNeverBlocks: true, memory };
  writeFileSync(join(entry, 'test', 'chain-results.json'), JSON.stringify(result, null, 2) + '\n');
  return result;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await launch();
  try {
    const result = await verifyChain(browser);
    console.log(`CHAIN PASS: ${result.endings.join(' + ')}; ${result.wrongCombinations} wrong combinations answered; pair + sequential lighting; storm never blocks.`);
    console.log('CHOICE GATING PASS: both buttons hidden + disabled before the cove explanation; advancing past it enables both; early ending attempts do nothing.');
    console.log(`PIP MEMORY PASS: ${result.memory.line} Natural wording verified for 0, 1, 2, 3 and 7 mistakes; no digits or combination bookkeeping; restart clears observations.`);
    for (const run of result.sequences) console.log(`${run.ending}: ${run.sequence.map(step => step.click).join(' → ')} => ending=${run.result.ending}, lit=${run.result.lit}, pip=${run.result.pip}`);
  } finally { await browser.close(); }
}

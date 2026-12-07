export const openingLine = 'The sea is swallowing the path. I need oil, a spark… and a little courage.';

export function createState(endings = []) {
  return {
    inventory: [], selected: null, paired: false, hasKey: false, rugLifted: false, chestOpen: false,
    drawerOpen: false, oiled: false, lit: false, pip: false, choice: false, choicePending: false,
    ending: null, endings: [...endings], hints: 0, elapsed: 0, fuel: 0,
    speaker: 'MIRA · THE KEEPER', line: openingLine, queue: [], revision: 0,
    hover: null, attention: 'lantern', notice: '', sound: false, shot: null,
    examined: [], wrongCombinations: 0,
    mira: { x: 462, y: 385 }, walk: null,
  };
}

export function beginWalk(state, id, target) {
  if (state.walk) return;
  state.attention = id;
  state.walk = { id, from: { ...state.mira }, to: { ...target }, elapsed: 0, duration: .5 };
}

export function advanceWalk(state, seconds) {
  const walk = state.walk;
  if (!walk) return null;
  walk.elapsed = Math.min(walk.duration, walk.elapsed + seconds);
  const progress = walk.elapsed / walk.duration;
  const eased = progress * progress * (3 - 2 * progress);
  state.mira.x = walk.from.x + (walk.to.x - walk.from.x) * eased;
  state.mira.y = walk.from.y + (walk.to.y - walk.from.y) * eased;
  if (progress < 1) return null;
  state.walk = null;
  return walk.id;
}

export function rememberExamination(state, id) {
  if (!state.lit && !state.ending && ['rug', 'chest', 'drawer', 'window'].includes(id) && !state.examined.includes(id)) state.examined.push(id);
}

export function rememberWrongCombination(state) {
  if (!state.lit && !state.ending) state.wrongCombinations += 1;
}

export function objectives(state) {
  return [
    { done: state.chestOpen, label: 'Find the lantern oil', note: state.chestOpen ? 'The sea-chest gave up its secret.' : 'Somewhere safe. Somewhere locked.' },
    { done: state.drawerOpen, label: 'Find a willing spark', note: state.drawerOpen ? 'One old striker. Still a little fire.' : 'The desk remembers old routines.' },
    { done: state.lit || Boolean(state.ending), label: 'Bring back the light', note: state.ending === 'rescue' ? 'A ship is following us home.' : state.ending === 'quiet' ? 'A sheltered cove until dawn.' : state.lit ? 'Now choose what the light is for.' : 'Oil and flint belong together.' },
  ];
}

export function say(state, line, speaker = 'MIRA · THE KEEPER', queue = []) {
  state.choice = false;
  state.choicePending = false;
  state.line = line;
  state.speaker = speaker;
  state.queue = [...queue];
  state.revision += 1;
}

export function advanceDialogue(state) {
  if (!state.queue.length) return;
  state.line = state.queue.shift();
  state.revision += 1;
  if (state.choicePending) {
    state.choice = true;
    state.choicePending = false;
  }
}

export function give(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function snapshot(state) {
  return JSON.parse(JSON.stringify(state));
}

export function advanceTime(state, seconds) {
  state.elapsed += seconds;
  if (state.lit) state.fuel = Math.max(0.24, state.fuel - seconds * 0.0008);
}

export function offerHint(state) {
  const lines = [
    'My spare key has a habit of hiding beneath the woven rug. A brass key opens the sea-chest.',
    'There is oil in the sea-chest and a flint striker in the desk drawer. Select one, then the other.',
    'Oil and flint make a lighting pair. Use the pair on the brass lantern, then listen to Pip at the window.',
  ];
  say(state, lines[state.hints % lines.length], 'THE SEA · A GENTLE NUDGE');
  state.hints += 1;
}

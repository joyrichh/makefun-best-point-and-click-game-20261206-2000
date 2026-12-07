import { say, advanceDialogue } from './state.js';
import { interactHotspot, interactItem, chooseEnding } from './puzzle.js';
import { approachPosition } from './hotspots.js';

export function applyShot(state, parameters) {
  const name = parameters.get('shot');
  const times = { start: 132, play: 154, combine: 186, ending: 204 };
  if (!Object.hasOwn(times, name)) return;
  interactHotspot(state, 'rug');
  interactItem(state, 'key');
  if (name === 'play') {
    state.attention = 'rug';
    say(state, 'A brass key beneath the lifted rug! The sea-chest is still locked. This must be its key.');
  } else {
    interactHotspot(state, 'chest');
    interactHotspot(state, 'drawer');
    if (name === 'start') {
      state.attention = 'lantern';
      state.notice = 'Two small things between the sea and the dark.';
      say(state, 'Oil and a willing spark. Select the oil, then the flint — and bring them to the brass lantern.');
    } else {
      interactItem(state, 'oil');
      interactItem(state, 'flint');
      interactHotspot(state, 'lantern');
      interactHotspot(state, 'window');
      advanceDialogue(state);
      state.notice = 'Pip remembers · the light is yours to give';
      if (name === 'ending') {
        chooseEnding(state, 'rescue');
        interactHotspot(state, 'window');
        state.notice = 'The Rescue · the ship turns toward our light';
      }
    }
  }
  if (name !== 'start') state.mira = { ...approachPosition(state, state.attention) };
  state.shot = name;
  state.seed = Number(parameters.get('seed') ?? 1);
  state.elapsed = times[name];
}

import { advanceDialogue } from './state.js';

export function createDialogue(state, changed) {
  const text = document.querySelector('#dialogue-text');
  let lastRevision = -1;
  let letters = 0;
  let elapsed = 0;

  function update(delta, instantly = false) {
    if (lastRevision !== state.revision) {
      letters = 0;
      elapsed = 0;
      lastRevision = state.revision;
    }
    elapsed += delta;
    letters = instantly ? state.line.length : Math.min(state.line.length, Math.floor(elapsed * 47));
    text.textContent = state.line.slice(0, letters);
    document.querySelector('#speaker').textContent = state.speaker;
    document.querySelector('#speaker-initial').textContent = state.speaker.startsWith('PIP') ? 'P' : state.speaker.startsWith('THE SEA') ? '≈' : 'M';
    document.querySelector('#choices').hidden = !state.choice;
    for (const button of document.querySelectorAll('#choices button')) button.disabled = !state.choice || Boolean(state.walk);
    document.querySelector('#dialogue-cue').textContent = state.choice ? 'The light is yours to give. Choose →' : letters < state.line.length ? 'click to reveal the whole thought' : state.queue.length ? 'click to continue →' : state.ending ? 'The night remembers. Restart to find another way.' : 'click an object to follow the thought';
  }

  function advance() {
    if (letters < state.line.length) {
      elapsed = state.line.length;
      update(0, true);
    } else if (state.queue.length) {
      advanceDialogue(state);
      changed();
    } else {
      elapsed = state.line.length;
      update(0, true);
    }
  }

  document.querySelector('#advance').addEventListener('click', advance);
  return { update, advance, reveal: () => { elapsed = state.line.length; update(0, true); } };
}

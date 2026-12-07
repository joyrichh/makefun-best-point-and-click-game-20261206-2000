import { createState, objectives, say, snapshot, advanceTime, offerHint, beginWalk, advanceWalk } from './state.js';
import { createScene } from './scene.js';
import { mountHotspots, updateHotspots, approachPosition } from './hotspots.js';
import { createDialogue } from './dialogue.js';
import { renderInventory } from './inventory.js';
import { createAudio } from './audio.js';
import { interactHotspot, interactItem, chooseEnding } from './puzzle.js';
import { applyShot } from './shots.js';

const state = createState();
applyShot(state, new URLSearchParams(location.search));
const audio = createAudio();
const scene = createScene(document.querySelector('#scene'));
const dialogue = createDialogue(state, renderUI);
let lastFrame = performance.now();
let artTime = 0;

function activateHotspot(id) {
  if (state.walk) return;
  beginWalk(state, id, approachPosition(state, id));
  renderUI();
}

function activateItem(item) {
  if (state.walk) return;
  audio.chime(interactItem(state, item));
  renderUI();
}

function renderUI() {
  const game = document.querySelector('#game');
  if (state.shot) game.dataset.shot = state.shot;
  else delete game.dataset.shot;
  document.querySelector('.scene-frame').setAttribute('aria-busy', String(Boolean(state.walk)));
  document.querySelector('#advance').disabled = Boolean(state.walk);
  document.querySelector('#hint').disabled = Boolean(state.walk);
  for (const button of document.querySelectorAll('#choices button')) button.disabled = Boolean(state.walk);
  const tasks = objectives(state);
  document.querySelector('#objectives').replaceChildren(...tasks.map(task => {
    const item = document.createElement('li'); item.className = task.done ? 'done' : '';
    const check = document.createElement('span'); check.className = 'check'; check.textContent = task.done ? '✓' : '';
    const description = document.createElement('span'); description.textContent = task.label;
    const note = document.createElement('small'); note.textContent = task.note; description.append(note); item.append(check, description); return item;
  }));
  document.querySelector('#progress-label').textContent = `${tasks.filter(task => task.done).length} / 3 preparations`;
  document.querySelector('#fuel-fill').style.width = `${state.fuel * 100}%`;
  document.querySelector('#fuel-label').textContent = state.lit ? 'BURNING STEADY' : state.ending === 'quiet' ? 'RESTING' : state.oiled ? 'READY FOR A SPARK' : 'EMPTY';
  document.querySelector('#fuel-note').textContent = state.lit ? 'A small flame. A very long reach.' : state.ending === 'quiet' ? 'The ember waits for another night.' : state.oiled ? 'The oil is in. Only a spark remains.' : 'A little oil. A single spark.';
  document.querySelector('#ending-count').textContent = `${state.endings.length} / 2`;
  for (const ending of ['rescue', 'quiet']) {
    const row = document.querySelector(`#ending-${ending}`); row.classList.toggle('found', state.endings.includes(ending)); row.querySelector('.ending-status').textContent = state.endings.includes(ending) ? 'discovered ✓' : 'undiscovered';
  }
  document.querySelector('#hint-counter').textContent = state.hints ? `Hint ${(state.hints - 1) % 3 + 1} of 3 · ask again whenever you need.` : 'Three gentle hints, always available.';
  document.querySelector('#scene-notice').textContent = state.notice;
  document.querySelector('#scene-mood').textContent = state.ending === 'rescue' ? 'a light to bring them home' : state.ending === 'quiet' ? 'the sea keeps its stars' : state.lit ? 'a small defiance of the dark' : 'the last blue hour';
  document.querySelector('#sound').textContent = state.sound ? '♪ Sound on' : '♪ Sound off'; document.querySelector('#sound').setAttribute('aria-pressed', String(state.sound));
  document.querySelector('#session-label').textContent = state.ending ? `${state.ending === 'rescue' ? 'The Rescue' : 'The Quiet Night'} · remembered this visit` : 'Progress kept for this visit';
  renderInventory(state, activateItem); updateHotspots(state);
  dialogue.update(0, Boolean(state.shot));
}

mountHotspots(state, activateHotspot, id => {
  if (state.walk) return;
  state.hover = id;
  document.querySelector('#attention-label').textContent = id ? state.paired ? `Use lighting pair → ${id}` : state.selected ? `Use ${state.selected} → ${id}` : `Examine ${id === 'mira' ? 'Mira, the keeper' : id} ↗` : 'Click something that catches your eye ↗';
});

document.querySelector('#hint').addEventListener('click', () => { offerHint(state); renderUI(); });
document.querySelector('#sound').addEventListener('click', () => { state.sound = audio.toggle(); renderUI(); });
document.querySelector('#restart').addEventListener('click', () => {
  const remembered = [...state.endings]; const sound = state.sound;
  Object.assign(state, createState(remembered), { sound, revision: state.revision + 1 });
  renderUI();
});
for (const ending of ['rescue', 'quiet']) {
  document.querySelector(`#choose-${ending}`).addEventListener('click', () => { audio.chime(chooseEnding(state, ending)); renderUI(); });
}
document.addEventListener('keydown', event => {
  if (state.walk) return;
  if (event.key === 'Escape') { state.selected = null; state.paired = false; say(state, 'A breath. Everything is still here.'); renderUI(); }
  if (event.key.toLowerCase() === 'h' && event.target === document.body) { offerHint(state); renderUI(); }
});

function resize() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  document.querySelector('#game').style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', resize); resize(); renderUI();

function frame(now) {
  const delta = Math.min((now - lastFrame) / 1000, .1); lastFrame = now;
  if (!state.shot) { advanceTime(state, delta); artTime += delta; }
  const arrived = advanceWalk(state, delta);
  if (arrived) { audio.chime(interactHotspot(state, arrived)); renderUI(); }
  const miraHotspot = document.querySelector('#hotspot-mira');
  miraHotspot.style.left = `${state.mira.x / 10}%`;
  miraHotspot.style.top = `${(state.mira.y - 50) / 5}%`;
  const remaining = Math.max(0, 480 - Math.floor(state.elapsed));
  document.querySelector('#storm-clock').textContent = remaining ? `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}` : 'HERE';
  document.querySelector('#fuel-fill').style.width = `${state.fuel * 100}%`;
  dialogue.update(delta, Boolean(state.shot)); scene.render(state, state.shot ? 4.25 : artTime);
  requestAnimationFrame(frame);
}
window.lastLight = { ready: true, snapshot: () => snapshot(state), reveal: () => dialogue.reveal(), visibleSystems: () => [...document.querySelectorAll('[data-system]')].filter(element => element.getBoundingClientRect().width > 0).map(element => element.dataset.system) };
requestAnimationFrame(frame);

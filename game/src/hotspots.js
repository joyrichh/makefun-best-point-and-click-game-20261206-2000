export const hotspotDefinitions = [
  { id: 'rug', name: 'Woven rug', number: '01', x: 345, y: 427, width: 185, height: 58, line: 'The rug is worn thin where I stand to watch the sea. Something brass glints underneath.' },
  { id: 'chest', name: 'Sea-chest', number: '02', x: 648, y: 376, width: 156, height: 94, line: 'My sea-chest. Salt in every hinge, and good lamp oil under lock and key.' },
  { id: 'drawer', name: 'Desk drawer', number: '03', x: 851, y: 336, width: 137, height: 49, line: 'The desk drawer sticks in this weather. That is where I keep the old flint striker.' },
  { id: 'lantern', name: 'Brass lantern', number: '04', x: 835, y: 226, width: 95, height: 113, line: 'The lens is sound. This lantern needs oil and a flint spark, together.' },
  { id: 'mira', name: 'Mira, the keeper', x: 465, y: 329, width: 88, height: 181, character: true, line: 'Father called this the last light. Not because it dies. Because it stays when all the others go.' },
  { id: 'window', name: 'Talk to Pip', x: 580, y: 225, width: 80, height: 61, character: true, line: 'The North Reach. Beyond the reef, a ship waits for a light to follow.' },
];

export function approachPosition(state, id) {
  const positions = {
    rug: { x: 285, y: 381 }, chest: { x: 534, y: 381 },
    drawer: { x: 756, y: 382 }, lantern: { x: 777, y: 384 },
    window: { x: 457, y: 362 }, mira: state.mira,
  };
  return positions[id] ?? state.mira;
}

export function mountHotspots(state, activate, hover) {
  const root = document.querySelector('#hotspots');
  for (const hotspot of hotspotDefinitions) {
    const button = document.createElement('button');
    button.className = `hotspot${hotspot.character ? ' character' : ''}`;
    button.dataset.id = hotspot.id;
    button.id = `hotspot-${hotspot.id}`;
    button.style.left = `${hotspot.x / 10}%`;
    button.style.top = `${hotspot.y / 5}%`;
    button.style.width = `${hotspot.width / 10}%`;
    button.style.height = `${hotspot.height / 5}%`;
    button.setAttribute('aria-label', `Examine ${hotspot.name}`);
    if (hotspot.id === 'mira') button.dataset.system = 'character';
    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = `${hotspot.number ? `${hotspot.number} · ` : ''}${hotspot.name}`;
    button.append(tag);
    button.addEventListener('click', () => activate(hotspot.id));
    button.addEventListener('pointerenter', () => hover(hotspot.id));
    button.addEventListener('pointerleave', () => hover(null));
    button.addEventListener('focus', () => hover(hotspot.id));
    button.addEventListener('blur', () => hover(null));
    root.append(button);
  }
}

export function examineLine(id) {
  return hotspotDefinitions.find(hotspot => hotspot.id === id)?.line;
}

export function updateHotspots(state) {
  document.querySelector('#hotspot-window .tag').textContent = state.pip ? 'Talk to Pip' : 'The North Reach';
  document.querySelector('#hotspot-window').classList.toggle('pip-visible', state.pip);
  document.querySelector('#hotspot-window').classList.toggle('character', !state.pip);
  document.querySelector('#hotspot-window').setAttribute('aria-label', state.pip ? 'Talk to Pip the gull' : 'Examine the sea through the window');
  for (const hotspot of hotspotDefinitions) {
    const button = document.querySelector(`#hotspot-${hotspot.id}`);
    const action = state.selected || state.paired ? 'use' : hotspot.id === 'mira' || (hotspot.id === 'window' && state.pip) ? 'talk' : 'examine';
    button.dataset.action = action;
    button.style.cursor = state.walk ? 'wait' : { examine: 'help', talk: 'pointer', use: 'crosshair' }[action];
    button.disabled = Boolean(state.walk);
    button.title = state.paired ? `Use oil + flint on ${hotspot.name}` : state.selected ? `Use selected item on ${hotspot.name}` : action === 'talk' ? hotspot.id === 'window' ? 'Talk to Pip' : 'Talk to Mira, the keeper' : `Examine ${hotspot.name}`;
  }
}

export const itemInfo = {
  key: { name: 'Brass key', subtitle: 'the sea-chest’s secret' },
  oil: { name: 'Lantern oil', subtitle: 'a little borrowed sun' },
  flint: { name: 'Flint striker', subtitle: 'one willing spark' },
};

export function drawItem(context, item, centerX = 27, centerY = 27, scale = 1) {
  context.save();
  context.translate(centerX, centerY);
  context.scale(scale, scale);
  context.lineCap = 'round';
  if (item === 'key') {
    context.rotate(-0.55);
    context.strokeStyle = '#dcc07a'; context.lineWidth = 4;
    context.beginPath(); context.arc(-8, -3, 7, 0, Math.PI * 2); context.stroke();
    context.beginPath(); context.moveTo(-1, -3); context.lineTo(17, -3); context.lineTo(17, 3); context.moveTo(10, -3); context.lineTo(10, 2); context.stroke();
    context.strokeStyle = '#f5e0a7'; context.lineWidth = 1; context.beginPath(); context.arc(-8, -3, 5, 3.5, 5.8); context.stroke();
  } else if (item === 'oil') {
    const metal = context.createLinearGradient(-12, 0, 13, 0); metal.addColorStop(0, '#92885c'); metal.addColorStop(.5, '#dfce8c'); metal.addColorStop(1, '#727456');
    context.fillStyle = metal; context.fillRect(-11, -6, 22, 23); context.fillRect(-6, -12, 11, 6);
    context.strokeStyle = '#b5b884'; context.lineWidth = 3; context.beginPath(); context.moveTo(11, -2); context.lineTo(21, -11); context.lineTo(22, -16); context.stroke();
    context.strokeStyle = '#c1b37b'; context.lineWidth = 2; context.beginPath(); context.arc(-12, 4, 6, 1.5, 4.8); context.stroke();
    context.fillStyle = '#56614d'; context.fillRect(-7, 0, 14, 9); context.fillStyle = '#ded498'; context.font = '7px Georgia'; context.textAlign = 'center'; context.fillText('OIL', 0, 7);
  } else {
    context.rotate(-.4); context.fillStyle = '#a7b9af'; context.beginPath(); context.moveTo(-14, -5); context.lineTo(-2, -12); context.lineTo(10, -5); context.lineTo(6, 9); context.lineTo(-10, 11); context.closePath(); context.fill();
    context.fillStyle = '#637b75'; context.beginPath(); context.moveTo(-14, -5); context.lineTo(0, 0); context.lineTo(-10, 11); context.fill();
    context.strokeStyle = '#d7ae6c'; context.lineWidth = 4; context.beginPath(); context.arc(6, 6, 11, -.7, 2); context.stroke();
    context.fillStyle = '#f5d898'; context.beginPath(); context.moveTo(12, -14); context.lineTo(14, -20); context.lineTo(16, -14); context.lineTo(21, -13); context.lineTo(16, -10); context.lineTo(14, -5); context.lineTo(12, -11); context.lineTo(7, -12); context.fill();
  }
  context.restore();
}

export function renderInventory(state, activate) {
  const inventory = document.querySelector('#inventory');
  const signature = `${state.inventory.join(',')}|${state.selected}|${state.paired}`;
  if (inventory.dataset.signature === signature) return;
  inventory.dataset.signature = signature;
  inventory.replaceChildren();
  for (const item of state.inventory) {
    const button = document.createElement('button');
    button.className = `item${state.selected === item || (state.paired && ['oil', 'flint'].includes(item)) ? ' selected' : ''}${state.paired && ['oil', 'flint'].includes(item) ? ' paired' : ''}`;
    button.dataset.item = item;
    button.disabled = Boolean(state.walk);
    button.setAttribute('aria-label', `Select ${itemInfo[item].name}`);
    button.setAttribute('aria-pressed', String(state.selected === item || (state.paired && ['oil', 'flint'].includes(item))));
    const canvas = document.createElement('canvas'); canvas.width = 54; canvas.height = 54;
    drawItem(canvas.getContext('2d'), item);
    const label = document.createElement('span'); label.className = 'item-name'; label.textContent = itemInfo[item].name;
    const subtitle = document.createElement('small'); subtitle.className = 'item-subtitle'; subtitle.textContent = state.paired && ['oil', 'flint'].includes(item) ? 'lighting pair · ready to use' : itemInfo[item].subtitle;
    label.append(subtitle); button.append(canvas, label); button.addEventListener('click', () => activate(item)); inventory.append(button);
  }
  for (let slot = state.inventory.length; slot < 3; slot += 1) {
    const empty = document.createElement('span'); empty.className = 'empty-slot'; empty.textContent = '·'; empty.setAttribute('aria-label', 'Empty pocket'); inventory.append(empty);
  }
  document.querySelector('#selection-label').textContent = state.paired ? 'Oil + flint → brass lantern' : state.selected ? `${itemInfo[state.selected].name} → choose a target` : 'Nothing selected';
}

import { give, say, rememberExamination, rememberWrongCombination } from './state.js';
import { examineLine } from './hotspots.js';
import { itemInfo } from './inventory.js';

function clearSelection(state) {
  state.selected = null;
  state.paired = false;
}

function pourOil(state) {
  state.oiled = true;
  state.fuel = 1;
  state.inventory = state.inventory.filter(item => item !== 'oil');
  clearSelection(state);
}

function lightLantern(state) {
  if (!state.oiled) pourOil(state);
  clearSelection(state);
  state.lit = true;
  state.pip = true;
  state.notice = 'The last light lives. Someone is at the window…';
  say(state, 'There. A little borrowed sun. Is that Pip at the window?', 'MIRA · THE KEEPER', [
    'He only comes inland when the sea has something to say. I should talk to him.',
  ]);
  return 'light';
}

function useOnHotspot(state, id) {
  if (id === 'chest' && state.selected === 'key' && !state.chestOpen) {
    state.chestOpen = true;
    state.rugLifted = false;
    state.inventory = state.inventory.filter(item => item !== 'key');
    give(state, 'oil');
    clearSelection(state);
    state.notice = 'Sea-chest unlocked · lantern oil found';
    say(state, 'The key turns! Lamp oil, just where I left it. Now for the flint in the desk drawer.');
    return 'find';
  }
  if (id === 'lantern' && !state.lit && !state.ending) {
    if (state.paired && state.inventory.includes('oil') && state.inventory.includes('flint')) return lightLantern(state);
    if (state.selected === 'oil' && !state.oiled) {
      pourOil(state);
      state.notice = 'Reservoir filled · one spark to go';
      say(state, 'The wick drinks the oil. Now use the flint striker on the lantern.');
      return 'find';
    }
    if (state.selected === 'flint') {
      if (state.oiled) return lightLantern(state);
      rememberWrongCombination(state);
      say(state, 'A spark on a dry wick will not last. The lantern needs oil first, or oil and flint together.');
      return 'click';
    }
  }
  const target = id === 'mira' ? 'my coat' : id === 'window' ? 'the window' : `the ${id}`;
  rememberWrongCombination(state);
  const explanation = state.paired
    ? 'Oil and flint belong on the brass lantern, not here.'
    : state.selected === 'key'
      ? 'The brass key belongs in the sea-chest’s lock.'
      : state.selected === 'oil'
        ? 'The oil is for the lantern’s reservoir.'
        : state.lit
          ? 'The lantern is already burning. Pip has something to tell me.'
          : state.ending
            ? 'This night has its ending. Restart to try the other way.'
            : 'The flint needs an oiled lantern wick, not another surface.';
  say(state, `Not ${target}. ${explanation}`);
  return 'click';
}

export function interactHotspot(state, id) {
  state.attention = id;
  state.notice = '';
  if (state.selected || state.paired) return useOnHotspot(state, id);
  rememberExamination(state, id);
  if (id === 'rug') {
    if (!state.hasKey) {
      state.hasKey = true;
      state.rugLifted = true;
      give(state, 'key');
      state.notice = 'Found beneath the rug · brass key';
      say(state, 'A brass key, tucked beneath the rug. Select it in my pockets, then try the sea-chest.');
      return 'find';
    }
    say(state, 'Only dust beneath the rug now. The brass key was its one small secret.');
  } else if (id === 'chest') {
    say(state, state.chestOpen ? 'The sea-chest is open. Its oil is safe with me; nothing else is hiding inside.' : 'Locked tight. A brass key would persuade this sea-chest. Perhaps beneath the rug?');
  } else if (id === 'drawer') {
    if (!state.drawerOpen) {
      state.drawerOpen = true;
      give(state, 'flint');
      state.notice = 'Desk drawer opened · flint striker found';
      say(state, 'The old flint striker! Still a spark in it. Select the oil, then the flint to make a lighting pair.');
      return 'find';
    }
    say(state, 'The drawer is empty, but the flint striker is in my pockets. Nothing gets lost in this room.');
  } else if (id === 'lantern') {
    say(state, state.ending === 'quiet'
      ? 'The wick is cool. We chose the stars tonight; the oil will wait for tomorrow.'
      : state.lit
        ? 'Burning steady. The great light answers it across the water. Pip is waiting at the window.'
        : state.oiled
          ? 'The lantern is full of oil. Select the flint striker, then click the lantern for a spark.'
          : 'The lens is sound, but the wick is dry. Oil and flint together will bring back the light.');
  } else if (id === 'window' && state.pip) {
    if (state.ending) {
      say(state, state.ending === 'rescue'
        ? 'Their answering lamp is getting closer. Every soul aboard will see the harbour tonight.'
        : 'I led them to the sheltered cove. They will wait for dawn. Tonight, the stars keep watch.', 'PIP · GULL, MOSTLY RELIABLE');
    } else {
      const names = { rug: 'the rug', chest: 'the sea-chest', drawer: 'the drawer' };
      const objects = state.examined.filter(object => names[object]).map(object => names[object]);
      const ship = state.examined.includes('window') ? 'You saw that ship through the window.' : 'A ship is in trouble beyond the reef.';
      const recalled = objects.length > 1 ? `${objects.slice(0, -1).join(', ')} and ${objects.at(-1)}` : objects[0];
      const examined = recalled ? ` I saw you check ${recalled}.` : '';
      const mistakes = state.wrongCombinations === 0
        ? 'Not a fumble; you know this old light.'
        : state.wrongCombinations === 1
          ? 'You fumbled once, but found your spark.'
          : state.wrongCombinations < 4
            ? 'A few wrong pairings, but you found your spark.'
            : 'Several false starts, but you found your spark.';
      say(state, 'Signal the ship, or keep the quiet night? I can lead the crew to a sheltered cove until dawn. What shall it be?', 'PIP · GULL, MOSTLY RELIABLE', [
        `${ship}${examined} ${mistakes}`,
      ]);
      state.choicePending = true;
    }
  } else {
    say(state, examineLine(id) ?? 'Everything we need is here. The rug, chest, drawer and lantern each have a part to play.');
  }
  return 'click';
}

export function interactItem(state, item) {
  if (!state.inventory.includes(item)) {
    say(state, 'That pocket is empty. Nothing has been lost; look around the room.');
    return 'click';
  }
  if (state.paired) {
    state.paired = false;
    state.selected = item;
    say(state, `${itemInfo[item].name} selected on its own. Click it again to put it away, or choose a target.`);
  } else if (state.selected === item) {
    clearSelection(state);
    say(state, 'Back in my pocket, for the moment. Click an object to examine it.');
  } else if (state.selected && ['oil', 'flint'].every(required => [state.selected, item].includes(required))) {
    state.paired = true;
    state.selected = null;
    state.notice = 'Oil + flint · a lighting pair';
    say(state, 'Oil for the wick. Flint for the spark. A lighting pair! Now click the brass lantern.');
  } else if (state.selected) {
    const previous = itemInfo[state.selected].name;
    rememberWrongCombination(state);
    state.selected = item;
    say(state, `${previous} and ${itemInfo[item].name} do not fit together. The key opens the chest; oil and flint light the lantern. ${itemInfo[item].name} is selected now.`);
  } else {
    state.selected = item;
    say(state, item === 'key'
      ? 'Brass key selected. Now click the locked sea-chest.'
      : item === 'oil'
        ? 'Lantern oil selected. Click the flint to combine them, or pour the oil into the brass lantern.'
        : state.oiled
          ? 'Flint striker selected. The wick is ready; click the brass lantern.'
          : 'Flint striker selected. Click the oil to combine them. A dry wick needs oil before a spark.');
  }
  return 'click';
}

export function chooseEnding(state, ending) {
  if (state.choicePending) return 'click';
  if (!state.choice || !state.lit || state.ending || !['rescue', 'quiet'].includes(ending)) {
    say(state, state.ending ? 'The night remembers this choice. Restart to discover the other ending.' : 'First bring back the light, then talk to Pip at the window.');
    return 'click';
  }
  clearSelection(state);
  state.choice = false;
  state.ending = ending;
  if (!state.endings.includes(ending)) state.endings.push(ending);
  state.lit = ending === 'rescue';
  state.notice = ending === 'rescue' ? 'The Rescue · an answering light on the water' : 'The Quiet Night · a safe cove, a sky full of stars';
  say(state, ending === 'rescue'
    ? 'Three long flashes. An answering lamp! They have found the channel. Tonight, this last light brings them home.'
    : 'I lower the wick. Pip guides the crew into the sheltered cove. For one night, we leave the sea its stars.', 'MIRA · THE KEEPER', [
      ending === 'rescue'
        ? 'Father was right. A light is never small to someone who is lost. We can rest here, or restart for another night.'
        : 'No one is lost. No one is hurried. By dawn the storm will pass. We can rest here, or restart for another night.',
    ]);
  return 'light';
}

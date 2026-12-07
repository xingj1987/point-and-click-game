// Screenshot staging behind ?shot=cover|scene|puzzle|ending. Each scene
// plays the real rules forward through actions.js, so every frame is a
// state a player can truly reach, then parks Juno and the dialogue for
// the camera. The cover carries the whole game in one glance: painted
// harbor, Juno and Bram, the gull-nest puzzle, a dialogue line, and an
// inventory strip holding two objects.

import { performAction } from './actions.js';
import { giveItem } from './state.js';

function playTo(state, steps) {
  steps.forEach(([hotspot, item]) => performAction(state, hotspot, item || null));
}

export function stageShot(name, state) {
  if (name === 'scene') {
    playTo(state, [['bram'], ['crates'], ['cottage_door'], ['mantel']]);
    state.dialogue = {
      lines: [{ speaker: 'Juno', text: 'The logbook says it plainly: oil, polish, wind, light. In that order.' }],
      index: 0,
      choices: null,
    };
    state.selected = 'oilcan_empty';
    state.objective = 'Fill the oil can at the cottage barrel.';
    state.charX = 520;
    return { hoverId: 'barrel', cursorText: 'Use Empty Oil Can on Oil Barrel' };
  }
  if (name === 'puzzle') {
    playTo(state, [
      ['bram'], ['crates'], ['tidepool'], ['cottage_door'], ['barrel', 'oilcan_empty'],
      ['drawer'], ['mantel'], ['stove', 'matchbox'], ['stove'], ['cottage_exit'],
      ['bram', 'tea'], ['nest', 'driftwood'], ['lighthouse_door', 'brasskey'],
      ['reservoir', 'oilcan_full'], ['lens', 'cloth'],
    ]);
    state.dialogue = {
      lines: [{ speaker: 'Juno', text: 'Oil in, lens shining. Now the crank — three turns to wind the clockwork.' }],
      index: 0,
      choices: null,
    };
    state.selected = 'crank';
    state.charX = 900;
    return { hoverId: 'socket', cursorText: 'Use Crank Handle on Crank Socket' };
  }
  if (name === 'ending') {
    playTo(state, [
      ['bram'], ['crates'], ['tidepool'], ['tidepool'], ['cottage_door'], ['photo'],
      ['barrel', 'oilcan_empty'], ['drawer'], ['mantel'], ['stove', 'matchbox'], ['stove'],
      ['cottage_exit'], ['bram', 'tea'], ['nest', 'driftwood'], ['lighthouse_door', 'brasskey'],
      ['reservoir', 'oilcan_full'], ['lens', 'cloth'], ['socket', 'crank'],
      ['crankwheel'], ['crankwheel'], ['crankwheel'], ['wick', 'matchbox'],
    ]);
    state.dialogue = {
      lines: [{ speaker: 'Old Bram', text: 'There she goes. Safe as houses, thanks to a keeper in a yellow coat.' }],
      index: 0,
      choices: null,
    };
    if (!state.inventory.includes('cloth')) giveItem(state, 'cloth');
    state.charX = 700;
    return { hoverId: 'ferry', cursorText: 'Watch Distant Ferry' };
  }
  // cover: the harbor at dusk, mid-puzzle, everything on show
  playTo(state, [['bram'], ['crates'], ['tidepool']]);
  giveItem(state, 'oilcan_full');
  state.inventory = state.inventory.filter((id) => id !== 'oilcan_empty');
  state.selected = 'driftwood';
  state.dialogue = {
    lines: [{ speaker: 'Old Bram', text: 'Gulls steal anything shiny, Juno. Mind that nest — the key is up there.' }],
    index: 0,
    choices: null,
  };
  state.charX = 730;
  return { hoverId: 'nest', cursorText: 'Use Driftwood on Gull Nest' };
}

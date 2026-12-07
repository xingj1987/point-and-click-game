// Puzzle logic: every hotspot click and dialogue choice. Pure functions
// over the state object; the browser layer walks Juno to the hotspot,
// then calls performAction. Returns dialogue lines and sound events.

import { ENDING_LINES, INTRO_LINES, ITEMS, hotspotById } from './story.js';
import { giveItem, hasItem, objectiveFor, replaceItem, takeItem } from './state.js';

function lines(...entries) {
  return entries.map((e) => (typeof e === 'string' ? { speaker: 'Juno', text: e } : e));
}

function bram(text) {
  return { speaker: 'Old Bram', text };
}

function juno(text) {
  return { speaker: 'Juno', text };
}

function result(state, dialogue, events = []) {
  state.objective = objectiveFor(state);
  state.dialogue = dialogue.length ? { lines: dialogue, index: 0, choices: null } : null;
  return { dialogue, events };
}

function goToScene(state, sceneId, entryX) {
  state.scene = sceneId;
  state.charX = entryX;
  state.visits[sceneId] = (state.visits[sceneId] || 0) + 1;
  state.selected = null;
}

export function startDialogue(state) {
  return result(state, INTRO_LINES.slice(), ['wave']);
}

export function talkToBram(state) {
  const f = state.flags;
  const mem = state.bramMemory;
  mem.talks += 1;
  if (f.lampLit) {
    const extra = mem.tea
      ? bram('And Juno — that tea. Two sugars. You remembered. Keepers notice such things.')
      : bram('You lit her without so much as a cup of tea first. Efficient. Mara would have approved.');
    return result(state, [bram('There she goes. Safe as houses, thanks to a keeper in a yellow coat.'), extra, juno('Same time tomorrow, Bram. I will bring the tea first.')], ['chime']);
  }
  if (!f.metBram) {
    f.metBram = true;
    const opener = mem.lockedDoorFirst
      ? bram('Tried the lighthouse door already, did you? Locked tight. Gulls took the key up to their nest again.')
      : bram('Evening, Juno. You have the look of a keeper with a list.');
    return result(state, [
      opener,
      bram('The lamp is dry, the lens is fogged, and the crank handle has gone walkabout in my own cottage.'),
      juno('Oil, polish, wind, light. You taught me the order.'),
      bram('Then you know more than the ferry captain does. Start with the crates, and mind the gulls. They steal anything shiny.'),
    ], ['talk']);
  }
  const choices = [{ id: 'ask_lamp', label: 'Ask about the lamp' }];
  if (f.readPhoto && !mem.photo) choices.push({ id: 'ask_photo', label: 'Ask about the photograph' });
  if (hasItem(state, 'tea')) choices.push({ id: 'give_tea', label: 'Give Bram the tea' });
  choices.push({ id: 'leave', label: 'Back to work' });
  const greeting = mem.tea
    ? bram('That tea put the warmth back in my hands. What does the lamp need from us now?')
    : mem.askedLamp
      ? bram('Still dark up there, Juno. The ferry will not wait for either of us.')
      : bram('Well? Has the lamp confessed its troubles yet?');
  const out = result(state, [greeting], ['talk']);
  state.dialogue.choices = choices;
  return out;
}

export function chooseDialogue(state, choiceId) {
  const f = state.flags;
  const mem = state.bramMemory;
  if (choiceId === 'ask_lamp') {
    mem.askedLamp = true;
    return result(state, [
      bram('Oil in the reservoir, polish on the glass, three turns of the crank, then the wick. In that order, or the cold glass cracks.'),
      bram('The oil barrel and the crank live in my cottage. The key... the gulls have it. Shiny things travel upward around here.'),
    ], ['talk']);
  }
  if (choiceId === 'ask_photo') {
    mem.photo = true;
    return result(state, [
      juno('The photograph on your mantel. The woman by the lamp — that is Mara?'),
      bram('My sister. Keeper before me. She folded paper boats from ferry timetables while she waited for the light to turn.'),
      bram('Said a light you can see is a letter you can read. Light ours tonight, Juno, and the whole bay gets its letter.'),
    ], ['talk']);
  }
  if (choiceId === 'give_tea') {
    return giveTeaToBram(state);
  }
  return result(state, [juno('Back to work. The dark will not wait.')], ['step']);
}

function giveTeaToBram(state) {
  const f = state.flags;
  if (!hasItem(state, 'tea')) return result(state, [juno('I should brew him a cup first. The cottage stove, the kettle...')], ['deny']);
  takeItem(state, 'tea');
  f.teaGiven = true;
  state.bramMemory.tea = true;
  if (!f.gotCloth) {
    f.gotCloth = true;
    giveItem(state, 'cloth');
  }
  return result(state, [
    bram('Two sugars. You remembered. Forty years I have kept this light, and the small kindnesses are the ones that stay lit.'),
    bram('Here — my lens cloth. Soft as a moth wing. Polish the great lens with it, gentle circles. And Juno: the crank is in the chart drawer. I hid it from myself again.'),
  ], ['chime', 'pickup']);
}

function useItemOn(state, itemId, hotspotId) {
  const outcome = useItemOnInner(state, itemId, hotspotId);
  // A successful use puts the item away, so the next plain click is a
  // plain click again. A refused use keeps the item in hand for retry.
  if (!outcome.events.includes('deny')) state.selected = null;
  return outcome;
}

function useItemOnInner(state, itemId, hotspotId) {
  const f = state.flags;
  if (itemId === 'driftwood' && hotspotId === 'nest') {
    if (f.gotKey) return result(state, [juno('The nest is empty now, except for one very offended gull.')], ['gull']);
    f.gotKey = true;
    f.gullStartled = true;
    giveItem(state, 'brasskey');
    return result(state, [
      juno('Easy... easy... there. The brass key, right where Bram said shiny things travel.'),
      bram('Ha! The gulls charge rent in fish heads. You paid in patience instead.'),
    ], ['gull', 'pickup']);
  }
  if (itemId === 'oilcan_empty' && hotspotId === 'barrel') {
    f.filledCan = true;
    replaceItem(state, 'oilcan_empty', 'oilcan_full');
    return result(state, [juno('Glug, glug. Full to the brim. The lamp drinks first tonight.')], ['pour', 'pickup']);
  }
  if (itemId === 'matchbox' && hotspotId === 'stove') {
    if (f.stoveLit) return result(state, [juno('Already lit, and the kettle is singing.')], ['fire']);
    f.stoveLit = true;
    return result(state, [juno('One match, one stove, one kettle. Bram takes two sugars. I remember.')], ['fire']);
  }
  if (itemId === 'tea' && hotspotId === 'bram') return giveTeaToBram(state);
  if (itemId === 'brasskey' && hotspotId === 'lighthouse_door') {
    f.unlocked = true;
    goToScene(state, 'lamp', 180);
    return result(state, [juno('The key turns like it missed the lock. Up we go, promise with a roof.')], ['unlock', 'step']);
  }
  if (itemId === 'oilcan_full' && hotspotId === 'reservoir') {
    if (f.oilPoured) return result(state, [juno('The reservoir is full. More oil would only drown the wick.')], ['deny']);
    f.oilPoured = true;
    takeItem(state, 'oilcan_full');
    return result(state, [juno('Oil in. Step one of four: oil, polish, wind, light.')], ['pour']);
  }
  if (itemId === 'cloth' && hotspotId === 'lens') {
    if (f.lensClean) return result(state, [juno('The lens shines like a held breath. Enough polishing.')], ['chime']);
    f.lensClean = true;
    return result(state, [juno('Gentle circles... there. The fog lifts, and the whole bay looks back at me.')], ['polish']);
  }
  if (itemId === 'crank' && hotspotId === 'socket') {
    f.crankFitted = true;
    takeItem(state, 'crank');
    return result(state, [juno('The crank seats with a click older than I am. Three turns to wind the clockwork.')], ['unlock']);
  }
  if (itemId === 'matchbox' && hotspotId === 'wick') return lightWick(state);
  if (itemId === 'paperboat' && hotspotId === 'bram') {
    return result(state, [bram('A paper boat. Mara folded a hundred of those. Keep it, Juno. Some letters are for the keeper.')], ['talk']);
  }
  return result(state, [juno('That does not belong there. Bram would say: tools first, wishes second.')], ['deny']);
}

function lightWick(state) {
  const f = state.flags;
  if (!f.oilPoured) return result(state, [juno('A dry wick only smokes. Oil first — the logbook order exists for a reason.')], ['deny']);
  if (!f.lensClean) return result(state, [juno('Lighting a fogged lens would crack cold glass. Polish first.')], ['deny']);
  if (!f.crankFitted || f.crankTurns < 3) return result(state, [juno('The clockwork is not wound. Three turns of the crank, then the flame.')], ['deny']);
  f.lampLit = true;
  state.ended = true;
  goToScene(state, 'harbor', 620);
  const dialogue = ENDING_LINES.slice();
  if (state.bramMemory.tea) dialogue.push(bram('And thank you for the tea, keeper. Kindness is also a kind of oil.'));
  if (f.gotPaperBoat) dialogue.push(juno('I found one of Mara\'s paper boats in the tide pool. Tonight, the letter got delivered.'));
  return result(state, dialogue, ['lamp', 'chime', 'wave']);
}

export function performAction(state, hotspotId, itemId = null) {
  const f = state.flags;
  const spot = hotspotById(state.scene, hotspotId);
  if (!spot) return result(state, [], []);
  state.charX = spot.walkX;
  state.facing = spot.x + spot.w / 2 >= state.charX ? 1 : -1;
  if (itemId) return useItemOn(state, itemId, hotspotId);

  switch (hotspotId) {
    case 'bram':
      return talkToBram(state);
    case 'board': {
      f.readBoard = true;
      return result(state, [
        juno('Ferry timetable: last crossing midnight. Under it, Bram\'s handwriting: "Lamp dark since Tuesday. Keeper wanted."'),
        juno('Keeper wanted. Fine. Application accepted.'),
      ], ['paper']);
    }
    case 'crates': {
      if (!f.gotCan) {
        f.gotCan = true;
        giveItem(state, 'oilcan_empty');
        return result(state, [juno('Under the fish crates: Bram\'s oil can, empty and dented. The cottage barrel will fix that.')], ['pickup']);
      }
      return result(state, [juno('Fish crates, rope, and one crab with strong opinions. Nothing else to take.')], ['step']);
    }
    case 'tidepool': {
      if (!f.gotDriftwood) {
        f.gotDriftwood = true;
        giveItem(state, 'driftwood');
        return result(state, [juno('Driftwood, pale and longer than I am tall. Perfect for reaching things gulls think they own.')], ['pickup']);
      }
      if (!f.gotPaperBoat) {
        f.gotPaperBoat = true;
        giveItem(state, 'paperboat');
        return result(state, [juno('A paper boat, folded from a ferry timetable. Inside the hull, a name in pencil: Mara.')], ['pickup', 'wave']);
      }
      return result(state, [juno('The tide pool holds the sky for a moment, then lets it go.')], ['wave']);
    }
    case 'nest': {
      if (f.gotKey) return result(state, [juno('One gull, standing guard over an empty nest and a grudge.')], ['gull']);
      return result(state, [juno('Too high to reach by hand. Something long would help. The gull knows it, too.')], ['gull']);
    }
    case 'cottage_door': {
      goToScene(state, 'cottage', 1120);
      const line = state.visits.cottage <= 1
        ? juno('Bram\'s cottage smells of paraffin, tea, and forty years of weather.')
        : juno('Back inside. The kettle remembers me now.');
      return result(state, [line], ['step']);
    }
    case 'lighthouse_door': {
      if (f.unlocked) {
        goToScene(state, 'lamp', 180);
        return result(state, [juno('Up the iron stairs, where the promise keeps its roof.')], ['step']);
      }
      state.bramMemory.lockedDoorFirst = !f.metBram;
      return result(state, [juno('Locked. The keyhole is brass, and the key, Bram would say, has traveled upward.')], ['deny']);
    }
    case 'ferry': {
      return result(state, [juno(f.lampLit ? 'The ferry turns toward our light, steady as a sentence ending well.' : 'The ferry is a string of windows on the dark water, trusting a light that is not lit yet.')], ['wave']);
    }
    case 'barrel': {
      if (!f.gotCan) return result(state, [juno('A barrel of lamp oil. I need a can to carry it. The harbor crates might have one.')], ['step']);
      if (!f.filledCan) return result(state, [juno('Select the Empty Oil Can, then click the barrel. Pouring by wishing has never worked.')], ['deny']);
      return result(state, [juno('The barrel sighs in its sleep. The lamp has its share already.')], ['step']);
    }
    case 'drawer': {
      if (!f.gotCrank) {
        f.gotCrank = true;
        giveItem(state, 'crank');
        return result(state, [juno('Charts, twine, and — there it is. The crank handle, hiding from its own keeper.')], ['pickup']);
      }
      return result(state, [juno('Charts of the bay, folded soft as cloth. Every safe channel is penciled twice.')], ['paper']);
    }
    case 'stove': {
      if (!f.stoveLit) {
        if (!hasItem(state, 'matchbox')) return result(state, [juno('Cold iron. Bram keeps matches on the mantel, high and dry.')], ['deny']);
        return result(state, [juno('Select the Matchbox, then click the stove. One match is enough.')], ['deny']);
      }
      if (!f.gotTea && !f.teaGiven) {
        f.gotTea = true;
        giveItem(state, 'tea');
        return result(state, [juno('The kettle sings. One cup, two sugars, for a keeper who pretends he does not need looking after.')], ['pour', 'pickup']);
      }
      return result(state, [juno('The stove ticks as it cools. The cottage feels less empty with it lit.')], ['fire']);
    }
    case 'mantel': {
      if (!f.gotMatchbox) {
        f.gotMatchbox = true;
        giveItem(state, 'matchbox');
        return result(state, [juno('A matchbox with a lighthouse on the lid. Three matches rattle inside like tiny oars.')], ['pickup']);
      }
      return result(state, [juno('A clock, a shell, and a photograph I should look at properly.')], ['step']);
    }
    case 'photo': {
      f.readPhoto = true;
      return result(state, [
        juno('A young Bram, and a woman laughing beside the great lens. On the back, in pencil: "Mara, keeper, 1987."'),
        juno('I should ask Bram about her. Keepers keep photographs the way lighthouses keep light: on purpose.'),
      ], ['paper']);
    }
    case 'logbook': {
      f.readLog = true;
      const extra = f.teaGiven
        ? juno('Today\'s entry, in Bram\'s hand: "Juno brought tea. Lamp will follow." He wrote it before I even climbed the stairs.')
        : juno('Every entry ends the same way: "Light kept. Bay safe."');
      return result(state, [
        juno('The logbook, in Bram\'s careful hand: "Oil, polish, wind, light. In that order, or the cold glass cracks."'),
        extra,
      ], ['paper']);
    }
    case 'cottage_exit': {
      goToScene(state, 'harbor', 1060);
      return result(state, [juno('Back to the harbor steps. The ferry is closer, and so is midnight.')], ['step']);
    }
    case 'reservoir': {
      if (f.oilPoured) return result(state, [juno('Full and gleaming. Step one is done.')], ['step']);
      return result(state, [juno('The reservoir is dry as a held breath. Select the Full Oil Can, then click here.')], ['deny']);
    }
    case 'lens': {
      if (f.lensClean) return result(state, [juno('The lens turns my reflection into a small, brave keeper.')], ['chime']);
      if (!f.gotCloth) return result(state, [juno('Fogged glass. Bare hands would smear it worse. Bram has a lens cloth — and Bram likes tea.')], ['deny']);
      return result(state, [juno('Select the Lens Cloth, then click the lens. Gentle circles.')], ['deny']);
    }
    case 'socket': {
      if (!f.gotCrank) return result(state, [juno('An empty socket, square and patient. The crank handle is somewhere in the cottage.')], ['deny']);
      return result(state, [juno('Select the Crank Handle, then click the socket.')], ['deny']);
    }
    case 'crankwheel': {
      f.crankTurns = Math.min(3, f.crankTurns + 1);
      const words = ['One turn. The clockwork clears its throat.', 'Two turns. The lens begins its slow, stately nod.', 'Three turns. Wound tight and humming. Now the wick.'];
      return result(state, [juno(words[f.crankTurns - 1])], ['crank']);
    }
    case 'wick': {
      if (!hasItem(state, 'matchbox')) return result(state, [juno('The wick waits for a match. The cottage mantel keeps them.')], ['deny']);
      return result(state, [juno('Select the Matchbox, then click the wick. Oil, polish, wind... light.')], ['deny']);
    }
    case 'window': {
      return result(state, [juno(f.lampLit ? 'Our beam sweeps the bay, and every window on the ferry answers.' : 'From here the ferry looks close enough to wave at. It needs our light to find the channel.')], ['wave']);
    }
    case 'stairs': {
      goToScene(state, 'harbor', 330);
      return result(state, [juno('Down the iron stairs. The harbor air smells of salt and second chances.')], ['step']);
    }
    default:
      return result(state, [], []);
  }
}

export function examineItem(state, itemId) {
  const item = ITEMS[itemId];
  const text = item ? `${item.name}. ${item.blurb}` : 'Worth carrying. Everything here is.';
  return result(state, [juno(text)], ['paper']);
}

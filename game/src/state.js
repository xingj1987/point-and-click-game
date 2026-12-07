// Game state: flags, inventory, Bram's memory of what Juno did, and the
// localStorage save slots. Pure logic, no DOM: the Node harness imports
// this file directly.

export const SAVE_KEY = 'paper-lighthouse-save-v1';
export const AUTO_KEY = 'paper-lighthouse-auto-v1';

export function newGameState() {
  return {
    scene: 'harbor',
    charX: 300,
    facing: 1,
    inventory: [],
    selected: null,
    dialogue: null,
    objective: 'Talk to Old Bram on the harbor steps.',
    ended: false,
    playSeconds: 0,
    flags: {
      metBram: false,
      readBoard: false,
      gotCan: false,
      filledCan: false,
      gotDriftwood: false,
      gotKey: false,
      unlocked: false,
      gotMatchbox: false,
      stoveLit: false,
      gotTea: false,
      teaGiven: false,
      gotCloth: false,
      gotCrank: false,
      oilPoured: false,
      lensClean: false,
      crankFitted: false,
      crankTurns: 0,
      lampLit: false,
      readPhoto: false,
      readLog: false,
      gotPaperBoat: false,
      gullStartled: false,
    },
    // What Bram remembers. His dialogue reads these, so the order Juno
    // does things changes what he says back.
    bramMemory: { tea: false, photo: false, askedLamp: false, lockedDoorFirst: false, talks: 0 },
    visits: { harbor: 1, cottage: 0, lamp: 0 },
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function takeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selected === itemId) state.selected = null;
}

export function replaceItem(state, oldId, newId) {
  const index = state.inventory.indexOf(oldId);
  if (index >= 0) state.inventory[index] = newId;
  else giveItem(state, newId);
  if (state.selected === oldId) state.selected = newId;
}

export function serializeState(state) {
  return JSON.stringify({ version: 1, savedAt: Date.now(), state });
}

export function deserializeState(text) {
  if (!text) return null;
  try {
    const parsed = JSON.parse(text);
    if (!parsed || parsed.version !== 1 || !parsed.state) return null;
    const base = newGameState();
    const state = parsed.state;
    base.scene = state.scene || 'harbor';
    base.charX = Number(state.charX) || 300;
    base.facing = state.facing === -1 ? -1 : 1;
    base.inventory = Array.isArray(state.inventory) ? state.inventory.slice() : [];
    base.selected = state.selected || null;
    base.dialogue = null;
    base.objective = state.objective || base.objective;
    base.ended = Boolean(state.ended);
    base.playSeconds = Number(state.playSeconds) || 0;
    Object.assign(base.flags, state.flags || {});
    Object.assign(base.bramMemory, state.bramMemory || {});
    Object.assign(base.visits, state.visits || {});
    return base;
  } catch {
    return null;
  }
}

export function saveToStorage(storage, key, state) {
  storage.setItem(key, serializeState(state));
}

export function loadFromStorage(storage, key) {
  return deserializeState(storage.getItem(key));
}

export function objectiveFor(state) {
  const f = state.flags;
  if (f.lampLit) return 'The lamp is lit. Watch the ferry come home.';
  if (f.crankFitted) return 'Turn the crank three times, then light the wick.';
  if (f.oilPoured && f.lensClean) return 'Fit the crank handle to its socket.';
  if (state.scene === 'lamp' || f.unlocked) return 'In the lamp room: oil, polish, wind, light.';
  if (f.gotKey) return 'Unlock the lighthouse door with the brass key.';
  if (f.gotCloth && f.gotCrank && f.filledCan) return 'Find the lighthouse key. Gulls steal shiny things.';
  if (f.teaGiven) return 'Bram trusts you now. Gather what the lamp needs.';
  if (f.gotTea) return 'Take the tea to Old Bram before it cools.';
  if (f.stoveLit) return 'The kettle is singing. Pour Bram a cup of tea.';
  if (f.gotMatchbox) return 'Light the cottage stove with a match.';
  if (f.metBram) return 'The lamp needs oil, a polished lens, and its crank. Start in the cottage.';
  return 'Talk to Old Bram on the harbor steps.';
}

export function hintFor(state) {
  const f = state.flags;
  if (f.lampLit) return 'You did it. Talk to Bram, then choose Play Again or Title from the menu.';
  if (f.crankFitted && f.crankTurns < 3) return 'Click the crank. Three full turns wind the lens clockwork.';
  if (f.crankFitted) return 'Now light the wick with the matchbox. Oil, polish, wind, light.';
  if (f.oilPoured && f.lensClean && !f.gotCrank) return 'The crank handle is in the cottage chart drawer.';
  if (f.oilPoured && f.lensClean) return 'Select the Crank Handle, then click the crank socket.';
  if (f.unlocked && !f.oilPoured) return 'Select the Full Oil Can, then click the oil reservoir.';
  if (f.unlocked && !f.lensClean) return 'Select the Lens Cloth, then click the great lens.';
  if (f.gotKey && !f.unlocked) return 'Select the Brass Key, then click the lighthouse door.';
  if (!f.gotKey && f.gotDriftwood) return 'Select the Driftwood, then click the gull nest on the post.';
  if (!f.gotKey && f.metBram) return 'The tide pool holds driftwood. Gulls hoard shiny things in their nest.';
  if (!f.gotCloth && f.gotTea) return 'Select the Cup of Tea, then click Old Bram. He remembers kindness.';
  if (!f.stoveLit && f.gotMatchbox) return 'Select the Matchbox, then click the iron stove.';
  if (!f.gotMatchbox && f.metBram) return 'Search the cottage mantel shelf. Keepers keep matches high and dry.';
  if (!f.filledCan && f.gotCan) return 'Select the Empty Oil Can, then click the cottage oil barrel.';
  if (!f.gotCan && f.metBram) return 'Search the fish crates on the harbor steps.';
  if (!f.metBram) return 'Click Old Bram, the tall keeper with the lantern.';
  return 'Read the logbook in the cottage: oil, polish, wind, light.';
}

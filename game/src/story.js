// The Paper Lighthouse: story data. Scenes, hotspots, inventory items and
// the lines Juno and Old Bram say. Pure data, no DOM, so the Node harness
// can drive the same world the browser paints.

export const GAME_TITLE = 'The Paper Lighthouse';
export const GAME_TAGLINE = 'One dusk, one dark lamp, one ferry coming home.';

export const ITEMS = {
  oilcan_empty: { name: 'Empty Oil Can', blurb: 'Tin, dented, smelling faintly of paraffin. It wants filling.' },
  oilcan_full: { name: 'Full Oil Can', blurb: 'Heavy now, and sloshing. Enough to wake a lamp.' },
  driftwood: { name: 'Driftwood', blurb: 'Pale, salt-smooth, and longer than Juno is tall. Good for reaching.' },
  brasskey: { name: 'Brass Key', blurb: 'Warm from the gull nest. A tiny lighthouse is stamped on its bow.' },
  matchbox: { name: 'Matchbox', blurb: 'A lighthouse is printed on the lid. Three matches rattle inside.' },
  tea: { name: 'Cup of Tea', blurb: 'Strong, sweet, steaming. Bram takes it with two sugars; Juno remembered.' },
  cloth: { name: 'Lens Cloth', blurb: 'Soft as a moth wing. Bram folds it the same way every time.' },
  crank: { name: 'Crank Handle', blurb: 'Iron, with a wooden grip worn smooth by forty years of hands.' },
  paperboat: { name: 'Paper Boat', blurb: 'Folded from a ferry timetable. Someone wrote a name inside the hull.' },
};

// Hotspot rectangles are in the 1280x720 stage space. walkX is where Juno
// stands to use the hotspot; verb is the word the cursor label leads with.
export const SCENES = {
  harbor: {
    name: 'Harbor Steps',
    charY: 560,
    entryX: 300,
    hotspots: [
      { id: 'bram', label: 'Old Bram', verb: 'Talk to', x: 905, y: 300, w: 110, h: 240, walkX: 830 },
      { id: 'board', label: 'Notice Board', verb: 'Read', x: 430, y: 250, w: 150, h: 150, walkX: 500 },
      { id: 'crates', label: 'Fish Crates', verb: 'Search', x: 120, y: 430, w: 210, h: 110, walkX: 260 },
      { id: 'tidepool', label: 'Tide Pool', verb: 'Look in', x: 560, y: 540, w: 230, h: 90, walkX: 660 },
      { id: 'nest', label: 'Gull Nest', verb: 'Reach for', x: 700, y: 180, w: 110, h: 90, walkX: 730 },
      { id: 'cottage_door', label: "Keeper's Cottage", verb: 'Enter', x: 1045, y: 300, w: 150, h: 240, walkX: 1060 },
      { id: 'lighthouse_door', label: 'Lighthouse Door', verb: 'Open', x: 250, y: 180, w: 130, h: 260, walkX: 330 },
      { id: 'ferry', label: 'Distant Ferry', verb: 'Watch', x: 60, y: 210, w: 200, h: 90, walkX: 180 },
    ],
  },
  cottage: {
    name: "Keeper's Cottage",
    charY: 575,
    entryX: 1120,
    hotspots: [
      { id: 'barrel', label: 'Oil Barrel', verb: 'Use', x: 150, y: 380, w: 150, h: 190, walkX: 320 },
      { id: 'drawer', label: 'Chart Drawer', verb: 'Open', x: 430, y: 400, w: 190, h: 130, walkX: 520 },
      { id: 'stove', label: 'Iron Stove', verb: 'Light', x: 700, y: 360, w: 170, h: 200, walkX: 790 },
      { id: 'mantel', label: 'Mantel Shelf', verb: 'Search', x: 690, y: 250, w: 200, h: 70, walkX: 790 },
      { id: 'photo', label: 'Framed Photograph', verb: 'Look at', x: 960, y: 230, w: 140, h: 130, walkX: 1020 },
      { id: 'logbook', label: "Keeper's Logbook", verb: 'Read', x: 460, y: 330, w: 130, h: 70, walkX: 520 },
      { id: 'cottage_exit', label: 'Harbor Door', verb: 'Leave by', x: 1150, y: 300, w: 110, h: 260, walkX: 1130 },
    ],
  },
  lamp: {
    name: 'The Lamp Room',
    charY: 575,
    entryX: 180,
    hotspots: [
      { id: 'reservoir', label: 'Oil Reservoir', verb: 'Fill', x: 470, y: 430, w: 150, h: 140, walkX: 560 },
      { id: 'lens', label: 'Great Lens', verb: 'Polish', x: 560, y: 140, w: 320, h: 300, walkX: 720 },
      { id: 'socket', label: 'Crank Socket', verb: 'Fit', x: 920, y: 400, w: 130, h: 130, walkX: 900 },
      { id: 'crankwheel', label: 'The Crank', verb: 'Turn', x: 920, y: 400, w: 130, h: 130, walkX: 900 },
      { id: 'wick', label: 'Lamp Wick', verb: 'Light', x: 680, y: 330, w: 90, h: 110, walkX: 720 },
      { id: 'window', label: 'Lamp Room Window', verb: 'Look out', x: 1050, y: 150, w: 170, h: 220, walkX: 1040 },
      { id: 'stairs', label: 'Stairs Down', verb: 'Go down', x: 90, y: 380, w: 140, h: 200, walkX: 170 },
    ],
  },
};

export const INTRO_LINES = [
  { speaker: 'Juno', text: 'Dusk already. The ferry comes at midnight, and the lamp has been dark since Tuesday.' },
  { speaker: 'Juno', text: 'Bram says a lighthouse is just a promise with a roof. Tonight I keep the promise.' },
];

export const ENDING_LINES = [
  { speaker: 'Juno', text: 'There. Oil, polish, wind, light. The whole harbor just remembered the way home.' },
  { speaker: 'Old Bram', text: 'Look at her turn. That ferry has crossed this bay a thousand nights, and she still trusts our little light.' },
  { speaker: 'Old Bram', text: 'Mara folded paper boats from the timetable while she waited for me, years back. Said a light you can see is a letter you can read.' },
  { speaker: 'Juno', text: 'Then tonight the letter says: come home. The harbor is listening.' },
];

export function hotspotById(sceneId, hotspotId) {
  const scene = SCENES[sceneId];
  if (!scene) return null;
  return scene.hotspots.find((h) => h.id === hotspotId) || null;
}

export function visibleHotspots(state) {
  const scene = SCENES[state.scene];
  if (!scene) return [];
  return scene.hotspots.filter((h) => {
    if (h.id === 'crankwheel') return state.flags.crankFitted && !state.flags.lampLit;
    if (h.id === 'socket') return !state.flags.crankFitted;
    return true;
  });
}

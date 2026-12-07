// Boot and game loop: canvas rendering, Juno walking to hotspots before
// she uses them, menu and save wiring, and the ?shot= screenshot staging.

import { chooseDialogue, performAction, startDialogue } from './actions.js';
import { SoundBank } from './audio.js';
import { bindKeyboard, cursorLabel, cycleHotspot, pickHotspot, stagePoint } from './input.js';
import { STAGE_H, STAGE_W, renderScene } from './render.js';
import { ITEMS, SCENES } from './story.js';
import { AUTO_KEY, SAVE_KEY, hintFor, loadFromStorage, newGameState, saveToStorage } from './state.js';
import { stageShot } from './shots.js';
import { formatPlayTime, journalEntries, renderDialogue, renderInventory, showToast } from './ui.js';

const canvas = document.getElementById('stage');
canvas.width = STAGE_W;
canvas.height = STAGE_H;
const ctx = canvas.getContext('2d');

const els = {
  sceneName: document.getElementById('scene-name'),
  objective: document.getElementById('objective'),
  dialogueBox: document.getElementById('dialogue'),
  speaker: document.getElementById('speaker'),
  dialogueText: document.getElementById('dialogue-text'),
  choices: document.getElementById('choices'),
  continueHint: document.getElementById('continue-hint'),
  inventory: document.getElementById('inventory'),
  selectedInfo: document.getElementById('selected-info'),
  cursorTag: document.getElementById('cursor-tag'),
  toast: document.getElementById('toast'),
  title: document.getElementById('title-screen'),
  menu: document.getElementById('menu-screen'),
  help: document.getElementById('help-screen'),
  journal: document.getElementById('journal-screen'),
  journalList: document.getElementById('journal-list'),
  ending: document.getElementById('ending-screen'),
  endingStats: document.getElementById('ending-stats'),
  continueButton: document.getElementById('continue-button'),
  soundButton: document.getElementById('sound-button'),
  status: document.getElementById('status'),
};

const sound = new SoundBank();
let state = newGameState();
let displayX = state.charX;
let walkPhase = 0;
let hoverId = null;
let keyboardSpotId = null;
let pending = null;
let shotCursorText = '';
let playing = false;
let lastFrame = performance.now();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

function autosave() {
  if (!shotName) saveToStorage(window.localStorage, AUTO_KEY, state);
}

function refreshHud() {
  els.sceneName.textContent = SCENES[state.scene].name;
  els.objective.textContent = state.objective;
  els.status.textContent = `${SCENES[state.scene].name}. ${state.objective}`;
  renderInventory(state, els.inventory, selectItem, examineItem);
  if (state.selected) {
    const item = ITEMS[state.selected];
    els.selectedInfo.textContent = `${item.name}: ${item.blurb} Now click where to use it.`;
  } else if (state.inventory.length) {
    els.selectedInfo.textContent = 'Click an item to select it, then click a hotspot to use it there.';
  } else {
    els.selectedInfo.textContent = 'Brass glints mark what answers back. Click to walk there and act.';
  }
  renderDialogue(state, {
    box: els.dialogueBox,
    speaker: els.speaker,
    text: els.dialogueText,
    choices: els.choices,
    continueHint: els.continueHint,
  }, advanceDialogue, pickChoice);
}

function applyResult(outcome) {
  outcome.events.forEach((event) => sound.play(event));
  refreshHud();
  autosave();
}

function selectItem(itemId) {
  state.selected = itemId;
  sound.play('paper');
  refreshHud();
}

function examineItem(itemId) {
  const item = ITEMS[itemId];
  state.dialogue = { lines: [{ speaker: 'Juno', text: `${item.name}. ${item.blurb}` }], index: 0, choices: null };
  state.selected = null;
  sound.play('paper');
  refreshHud();
}

function advanceDialogue() {
  if (!state.dialogue) return;
  if (state.dialogue.index < state.dialogue.lines.length - 1) {
    state.dialogue.index += 1;
    sound.play('talk');
  } else {
    state.dialogue = null;
    if (state.ended) showEnding();
  }
  refreshHud();
}

function pickChoice(choiceId) {
  applyResult(chooseDialogue(state, choiceId));
}

function activateHotspot(spot) {
  if (!spot || state.dialogue) return;
  sound.ensure();
  sound.startAmbient();
  pending = { hotspotId: spot.id, itemId: state.selected };
  state.charX = spot.walkX;
  state.facing = spot.x + spot.w / 2 >= displayX ? 1 : -1;
  sound.play('step');
}

function finishPending() {
  if (!pending) return;
  const { hotspotId, itemId } = pending;
  pending = null;
  applyResult(performAction(state, hotspotId, itemId));
}

function showEnding() {
  const notes = [];
  if (state.bramMemory.tea) notes.push('Bram got his tea, two sugars');
  if (state.flags.gotPaperBoat) notes.push('Mara\'s paper boat was found');
  if (state.flags.readPhoto) notes.push('Mara\'s story was heard');
  els.endingStats.textContent = `Lamp lit in ${formatPlayTime(state.playSeconds)}. ${notes.length ? notes.join(' · ') + '.' : 'The bay is safe tonight.'}`;
  els.ending.hidden = false;
}

function startNewGame() {
  state = newGameState();
  displayX = state.charX;
  pending = null;
  playing = true;
  els.title.hidden = true;
  els.menu.hidden = true;
  els.ending.hidden = true;
  sound.ensure();
  sound.startAmbient();
  applyResult(startDialogue(state));
}

function continueGame() {
  const loaded = loadFromStorage(window.localStorage, AUTO_KEY) || loadFromStorage(window.localStorage, SAVE_KEY);
  if (!loaded) {
    showToast(els.toast, 'No saved game yet. Start a new evening.');
    return;
  }
  state = loaded;
  displayX = state.charX;
  playing = true;
  els.title.hidden = true;
  els.menu.hidden = true;
  els.ending.hidden = true;
  sound.ensure();
  sound.startAmbient();
  refreshHud();
  showToast(els.toast, 'Welcome back, keeper. The ferry is still coming.');
}

function openMenu() {
  if (shotName) return;
  els.menu.hidden = false;
}

function showHint() {
  state.dialogue = { lines: [{ speaker: 'Juno', text: hintFor(state) }], index: 0, choices: null };
  sound.play('chime');
  refreshHud();
}

canvas.addEventListener('mousemove', (event) => {
  const point = stagePoint(canvas, event);
  const spot = state.dialogue ? null : pickHotspot(state, point.x, point.y);
  hoverId = spot ? spot.id : null;
  keyboardSpotId = hoverId;
  const label = shotCursorText && shotName ? shotCursorText : cursorLabel(state, spot);
  if (label) {
    els.cursorTag.hidden = false;
    els.cursorTag.textContent = label;
    els.cursorTag.style.left = `${event.clientX + 16}px`;
    els.cursorTag.style.top = `${event.clientY + 18}px`;
    canvas.style.cursor = 'pointer';
  } else {
    els.cursorTag.hidden = true;
    canvas.style.cursor = 'default';
  }
});

canvas.addEventListener('mouseleave', () => {
  hoverId = null;
  els.cursorTag.hidden = true;
});

canvas.addEventListener('click', (event) => {
  if (!playing) return;
  if (state.dialogue) {
    const isLast = state.dialogue.index >= state.dialogue.lines.length - 1;
    if (!(isLast && state.dialogue.choices)) advanceDialogue();
    return;
  }
  const point = stagePoint(canvas, event);
  const spot = pickHotspot(state, point.x, point.y);
  if (spot) activateHotspot(spot);
  else {
    state.charX = Math.max(60, Math.min(1220, point.x));
    state.facing = point.x >= displayX ? 1 : -1;
    pending = null;
    sound.play('step');
  }
});

bindKeyboard({
  onMenu: () => { els.menu.hidden = !els.menu.hidden; },
  onHint: () => { if (playing) showHint(); },
  onMute: () => toggleSound(),
  onCycle: (direction) => {
    const spot = cycleHotspot(state, keyboardSpotId, direction);
    if (spot) {
      keyboardSpotId = spot.id;
      hoverId = spot.id;
      els.cursorTag.hidden = false;
      els.cursorTag.textContent = cursorLabel(state, spot);
      const rect = canvas.getBoundingClientRect();
      els.cursorTag.style.left = `${rect.left + (spot.x / STAGE_W) * rect.width}px`;
      els.cursorTag.style.top = `${rect.top + ((spot.y + spot.h) / STAGE_H) * rect.height}px`;
    }
  },
  onActivate: () => {
    if (!playing) return;
    if (state.dialogue) {
      const isLast = state.dialogue.index >= state.dialogue.lines.length - 1;
      if (!(isLast && state.dialogue.choices)) advanceDialogue();
      return;
    }
    if (keyboardSpotId) {
      const spot = pickHotspotById(keyboardSpotId);
      if (spot) activateHotspot(spot);
    }
  },
  onChoiceIndex: (index) => {
    if (state.dialogue && state.dialogue.choices && state.dialogue.choices[index]) {
      pickChoice(state.dialogue.choices[index].id);
    }
  },
});

function pickHotspotById(id) {
  const spots = SCENES[state.scene].hotspots;
  return spots.find((s) => s.id === id) || null;
}

function toggleSound() {
  const muted = sound.toggleMute();
  els.soundButton.textContent = muted ? 'Sound: Off' : 'Sound: On';
  showToast(els.toast, muted ? 'Sound off. The harbor holds its breath.' : 'Sound on. Waves, gulls, and clockwork.');
}

document.getElementById('start-button').addEventListener('click', startNewGame);
els.continueButton.addEventListener('click', continueGame);
document.getElementById('title-help-button').addEventListener('click', () => { els.help.hidden = false; });
document.getElementById('help-close').addEventListener('click', () => { els.help.hidden = true; });
document.getElementById('menu-button').addEventListener('click', openMenu);
document.getElementById('hint-button').addEventListener('click', showHint);
els.soundButton.addEventListener('click', toggleSound);
document.getElementById('journal-button').addEventListener('click', () => {
  els.journalList.innerHTML = '';
  journalEntries(state).forEach((entry) => {
    const li = document.createElement('li');
    li.textContent = entry;
    els.journalList.appendChild(li);
  });
  els.journal.hidden = false;
});
document.getElementById('journal-close').addEventListener('click', () => { els.journal.hidden = true; });
document.getElementById('menu-resume').addEventListener('click', () => { els.menu.hidden = true; });
document.getElementById('menu-save').addEventListener('click', () => {
  saveToStorage(window.localStorage, SAVE_KEY, state);
  showToast(els.toast, 'Saved. The lamp remembers where you left it.');
  els.menu.hidden = true;
});
document.getElementById('menu-load').addEventListener('click', () => {
  const loaded = loadFromStorage(window.localStorage, SAVE_KEY);
  if (!loaded) {
    showToast(els.toast, 'No manual save yet. Use Save first.');
    return;
  }
  state = loaded;
  displayX = state.charX;
  els.menu.hidden = true;
  refreshHud();
  showToast(els.toast, 'Loaded. Back to the harbor steps.');
});
document.getElementById('menu-restart').addEventListener('click', startNewGame);
document.getElementById('menu-help').addEventListener('click', () => { els.help.hidden = false; });
document.getElementById('menu-exit').addEventListener('click', () => {
  autosave();
  playing = false;
  els.menu.hidden = true;
  els.title.hidden = false;
  els.continueButton.disabled = false;
});
document.getElementById('ending-again').addEventListener('click', startNewGame);
document.getElementById('ending-title').addEventListener('click', () => {
  els.ending.hidden = true;
  playing = false;
  els.title.hidden = false;
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (playing && !state.ended) state.playSeconds += dt;
  const dx = state.charX - displayX;
  const moving = Math.abs(dx) > 4;
  if (moving) {
    const speed = 340 * dt;
    displayX += Math.sign(dx) * Math.min(Math.abs(dx), speed);
    walkPhase += dt * 11;
    state.facing = dx >= 0 ? 1 : -1;
  } else if (pending) {
    finishPending();
  }
  renderScene(ctx, state, now, hoverId, displayX, walkPhase, moving);
  window.requestAnimationFrame(frame);
}

if (shotName) {
  playing = true;
  els.title.hidden = true;
  const staged = stageShot(shotName, state);
  hoverId = staged.hoverId;
  shotCursorText = staged.cursorText;
  displayX = state.charX;
  refreshHud();
  const rect = canvas.getBoundingClientRect();
  const spot = pickHotspotById(staged.hoverId);
  if (spot) {
    els.cursorTag.hidden = false;
    els.cursorTag.textContent = staged.cursorText;
    els.cursorTag.style.left = `${rect.left + ((spot.x + spot.w * 0.4) / STAGE_W) * rect.width}px`;
    els.cursorTag.style.top = `${rect.top + ((spot.y + spot.h * 0.55) / STAGE_H) * rect.height}px`;
  }
} else {
  const hasSave = Boolean(loadFromStorage(window.localStorage, AUTO_KEY) || loadFromStorage(window.localStorage, SAVE_KEY));
  els.continueButton.disabled = !hasSave;
  refreshHud();
}
window.requestAnimationFrame(frame);

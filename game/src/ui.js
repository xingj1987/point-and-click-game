// Interface: dialogue box, inventory strip, objective line, cursor tag
// and toasts. DOM only; game rules live in actions.js.

import { ITEMS } from './story.js';

export function itemIconSvg(itemId) {
  const icons = {
    oilcan_empty: '<svg viewBox="0 0 48 48"><path d="M14 12h16l4 8v20H14z" fill="#9fb2c4" stroke="#31435f" stroke-width="3"/><path d="M30 12l8-6v8l-4 4" fill="#d9a441" stroke="#31435f" stroke-width="3"/></svg>',
    oilcan_full: '<svg viewBox="0 0 48 48"><path d="M14 12h16l4 8v20H14z" fill="#e8b93e" stroke="#31435f" stroke-width="3"/><path d="M30 12l8-6v8l-4 4" fill="#b33a2b" stroke="#31435f" stroke-width="3"/><circle cx="24" cy="28" r="5" fill="#31435f"/></svg>',
    driftwood: '<svg viewBox="0 0 48 48"><path d="M6 36L38 12" stroke="#d9c9a8" stroke-width="7" stroke-linecap="round"/><path d="M24 24l6-9" stroke="#d9c9a8" stroke-width="5" stroke-linecap="round"/></svg>',
    brasskey: '<svg viewBox="0 0 48 48"><circle cx="15" cy="24" r="8" fill="none" stroke="#e8b93e" stroke-width="5"/><path d="M22 24h18M34 24v8M40 24v6" stroke="#e8b93e" stroke-width="5" stroke-linecap="round"/></svg>',
    matchbox: '<svg viewBox="0 0 48 48"><rect x="8" y="16" width="32" height="20" rx="3" fill="#b33a2b" stroke="#31435f" stroke-width="3"/><rect x="13" y="21" width="22" height="7" fill="#f6e8c8"/><path d="M24 21v-6" stroke="#f6e8c8" stroke-width="3"/></svg>',
    tea: '<svg viewBox="0 0 48 48"><path d="M10 20h24v8a10 10 0 0 1-10 10h-4A10 10 0 0 1 10 28z" fill="#f6efdd" stroke="#31435f" stroke-width="3"/><path d="M34 22h4a5 5 0 0 1 0 10h-5" fill="none" stroke="#31435f" stroke-width="3"/><path d="M17 14c0-3 3-3 3-6M25 14c0-3 3-3 3-6" stroke="#9fb2c4" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
    cloth: '<svg viewBox="0 0 48 48"><path d="M10 14c8-5 20 5 28 0v20c-8 5-20-5-28 0z" fill="#dbeafe" stroke="#31435f" stroke-width="3"/><path d="M10 24c8-5 20 5 28 0" fill="none" stroke="#7fb0dd" stroke-width="3"/></svg>',
    crank: '<svg viewBox="0 0 48 48"><circle cx="16" cy="32" r="6" fill="#31435f"/><path d="M16 32L32 16" stroke="#e8b93e" stroke-width="6" stroke-linecap="round"/><circle cx="37" cy="12" r="6" fill="#8a5a2b" stroke="#31435f" stroke-width="3"/></svg>',
    paperboat: '<svg viewBox="0 0 48 48"><path d="M8 32h32l-6 8H14z" fill="#f6efdd" stroke="#31435f" stroke-width="3"/><path d="M24 32V12l12 20z" fill="#dbeafe" stroke="#31435f" stroke-width="3"/></svg>',
  };
  return icons[itemId] || icons.paperboat;
}

export function renderInventory(state, container, onSelect, onExamine) {
  container.innerHTML = '';
  if (!state.inventory.length) {
    const empty = document.createElement('div');
    empty.className = 'inv-empty';
    empty.textContent = 'Empty pockets. The harbor provides.';
    container.appendChild(empty);
    return;
  }
  state.inventory.forEach((itemId) => {
    const item = ITEMS[itemId];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'inv-slot' + (state.selected === itemId ? ' selected' : '');
    button.title = `${item.name} — click to select, click again to examine`;
    button.innerHTML = `${itemIconSvg(itemId)}<span>${item.name}</span>`;
    button.addEventListener('click', () => {
      if (state.selected === itemId) onExamine(itemId);
      else onSelect(itemId);
    });
    container.appendChild(button);
  });
}

export function renderDialogue(state, elements, onAdvance, onChoice) {
  const { box, speaker, text, choices, continueHint } = elements;
  if (!state.dialogue || !state.dialogue.lines.length) {
    box.hidden = true;
    return;
  }
  const line = state.dialogue.lines[state.dialogue.index];
  box.hidden = false;
  speaker.textContent = line.speaker;
  speaker.className = 'speaker ' + (line.speaker === 'Old Bram' ? 'bram' : 'juno');
  text.textContent = line.text;
  const isLast = state.dialogue.index >= state.dialogue.lines.length - 1;
  choices.innerHTML = '';
  if (isLast && state.dialogue.choices) {
    continueHint.hidden = true;
    state.dialogue.choices.forEach((choice, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice';
      button.textContent = `${i + 1}. ${choice.label}`;
      button.addEventListener('click', () => onChoice(choice.id));
      choices.appendChild(button);
    });
  } else {
    continueHint.hidden = false;
    continueHint.textContent = isLast ? 'Click to close ▸' : 'Click to continue ▸';
  }
  box.onclick = () => {
    if (!(isLast && state.dialogue.choices)) onAdvance();
  };
}

export function journalEntries(state) {
  const f = state.flags;
  const entries = ['Ferry: last crossing at midnight. The lamp must burn before then.'];
  if (f.metBram) entries.push('Bram: the lamp is dry, the lens fogged, the crank misplaced in his own cottage.');
  if (f.readLog) entries.push('Logbook rule: oil, polish, wind, light — in that order, or the cold glass cracks.');
  if (f.readPhoto) entries.push('Photograph: Mara, keeper before Bram, folded paper boats from ferry timetables.');
  if (state.bramMemory.tea) entries.push('Bram remembers: Juno brought tea, two sugars. He gave her the lens cloth.');
  if (f.gotKey) entries.push('Gulls hoard shiny things. The brass key traveled upward, as Bram said.');
  if (f.lampLit) entries.push('The lamp is lit. A light you can see is a letter you can read.');
  return entries;
}

export function showToast(element, message) {
  element.textContent = message;
  element.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => element.classList.remove('show'), 2600);
}

export function formatPlayTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

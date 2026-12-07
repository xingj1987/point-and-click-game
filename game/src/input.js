// Input: hotspot picking, cursor labels that say what answers back, and
// keyboard support (Tab cycles hotspots, Enter uses one, 1-4 pick
// dialogue choices, Esc opens the menu, H asks for a hint, M mutes).

import { ITEMS, visibleHotspots } from './story.js';

export function pickHotspot(state, x, y) {
  const spots = visibleHotspots(state);
  for (let i = spots.length - 1; i >= 0; i -= 1) {
    const s = spots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

export function cursorLabel(state, spot) {
  if (!spot) return '';
  if (state.selected) {
    const item = ITEMS[state.selected];
    return `Use ${item.name} on ${spot.label}`;
  }
  return `${spot.verb} ${spot.label}`;
}

export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  return { x, y };
}

export function cycleHotspot(state, currentId, direction) {
  const spots = visibleHotspots(state);
  if (!spots.length) return null;
  const index = spots.findIndex((s) => s.id === currentId);
  const next = spots[(index + direction + spots.length) % spots.length] || spots[0];
  return next;
}

export function bindKeyboard(handlers) {
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') handlers.onMenu();
    else if (event.key === 'h' || event.key === 'H') handlers.onHint();
    else if (event.key === 'm' || event.key === 'M') handlers.onMute();
    else if (event.key === 'Tab') {
      event.preventDefault();
      handlers.onCycle(event.shiftKey ? -1 : 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      handlers.onActivate();
    } else if (['1', '2', '3', '4'].includes(event.key)) {
      handlers.onChoiceIndex(Number(event.key) - 1);
    }
  });
}

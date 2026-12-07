// Entry point for The Saltglass Beacon: animation loop, pointer/keyboard input routing, and boot.

import { setSoundEnabled } from './audio.js';
import { handleStageClick, hitTestHotspot, stepCharacterMovement } from './interactions.js';
import { renderScene } from './painter.js';
import { HOTSPOTS, ITEMS } from './scene-data.js';
import { createInitialState, resetGameState, setDialogue, STAGE_HEIGHT, STAGE_WIDTH } from './state.js';
import { createHudController } from './ui.js';

const canvas = document.getElementById('scene-canvas');
const ctx = canvas.getContext('2d');
const state = createInitialState();
const hud = createHudController();

function clientToStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT,
  };
}

function selectSlot(slotIndex) {
  const entry = state.inventory[slotIndex];
  if (!entry) return;
  if (entry.status === 'used') {
    setDialogue(state, 'nira', `I already used the ${ITEMS[entry.id].name}—it did its job well.`, 'warm');
    return;
  }
  if (state.mode === 'look') {
    setDialogue(state, 'nira', ITEMS[entry.id].inspect, 'neutral');
    return;
  }
  state.selectedItemId = state.selectedItemId === entry.id ? null : entry.id;
  if (state.selectedItemId) {
    setDialogue(state, 'nira', `Equipped ${ITEMS[entry.id].name}. Click a hotspot to use it.`, 'neutral');
  }
}

function cycleKeyboardHotspot(direction = 1) {
  const ids = HOTSPOTS.map((spot) => spot.id);
  const currentIdx = ids.indexOf(state.pointer.keyboardFocusId);
  const nextIdx = (currentIdx + direction + ids.length) % ids.length;
  state.pointer.keyboardFocusId = ids[nextIdx];
  state.pointer.inside = false;
}

// Pointer controls
canvas.addEventListener('pointermove', (event) => {
  const pos = clientToStage(event);
  state.pointer.x = pos.x;
  state.pointer.y = pos.y;
  state.pointer.inside = true;
  state.pointer.keyboardFocusId = null;
  const spot = hitTestHotspot(pos.x, pos.y);
  state.pointer.hoveredHotspotId = spot ? spot.id : null;
  canvas.style.cursor = spot ? 'pointer' : 'crosshair';
});

canvas.addEventListener('pointerleave', () => {
  state.pointer.inside = false;
  state.pointer.hoveredHotspotId = null;
});

canvas.addEventListener('click', (event) => {
  if (state.helpOpen) return;
  const pos = clientToStage(event);
  handleStageClick(state, pos.x, pos.y, false);
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  if (state.helpOpen) return;
  const pos = clientToStage(event);
  handleStageClick(state, pos.x, pos.y, true);
});

// Inventory slot clicks
hud.els.slots.forEach((btn, idx) => {
  btn.addEventListener('click', () => selectSlot(idx));
  btn.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    const entry = state.inventory[idx];
    if (entry) setDialogue(state, 'nira', ITEMS[entry.id].inspect, 'neutral');
  });
});

// Toolbar & overlay buttons
hud.els.modeBtn.addEventListener('click', () => {
  state.mode = state.mode === 'use' ? 'look' : 'use';
});

hud.els.soundBtn.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  setSoundEnabled(state.soundEnabled);
});

hud.els.helpBtn.addEventListener('click', () => {
  state.helpOpen = !state.helpOpen;
});

hud.els.helpCloseBtn.addEventListener('click', () => {
  state.helpOpen = false;
});

hud.els.restartBtn.addEventListener('click', () => {
  resetGameState(state);
});

hud.els.playAgainBtn.addEventListener('click', () => {
  resetGameState(state);
});

hud.els.admireBtn.addEventListener('click', () => {
  state.victoryDismissed = true;
});

// Full keyboard accessibility
window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    event.preventDefault();
    cycleKeyboardHotspot(event.shiftKey ? -1 : 1);
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    const focusId = state.pointer.keyboardFocusId;
    if (focusId) {
      event.preventDefault();
      const spot = HOTSPOTS.find((s) => s.id === focusId);
      if (spot) handleStageClick(state, spot.rect.x + spot.rect.w / 2, spot.rect.y + spot.rect.h / 2, false);
    }
    return;
  }
  const key = event.key.toLowerCase();
  if (key === '1') selectSlot(0);
  else if (key === '2') selectSlot(1);
  else if (key === 'l') state.mode = state.mode === 'use' ? 'look' : 'use';
  else if (key === 'h') state.helpOpen = !state.helpOpen;
  else if (key === 'm') {
    state.soundEnabled = !state.soundEnabled;
    setSoundEnabled(state.soundEnabled);
  } else if (key === 'r') {
    resetGameState(state);
  } else if (key === 'escape') {
    state.selectedItemId = null;
    state.helpOpen = false;
    state.pointer.keyboardFocusId = null;
  }
});

// Expose read-only inspection helper for verification
window.__SALTGLASS__ = {
  getState: () => state,
  hotspots: HOTSPOTS.map((h) => ({ id: h.id, label: h.label, rect: h.rect })),
};

let prevTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - prevTime) / 1000);
  prevTime = now;

  state.time += dt;
  if (state.dialogue.pulse > 0) {
    state.dialogue.pulse = Math.max(0, state.dialogue.pulse - dt * 0.7);
  }
  for (let i = state.effects.length - 1; i >= 0; i--) {
    state.effects[i].age += dt;
    if (state.effects[i].age >= state.effects[i].duration) {
      state.effects.splice(i, 1);
    }
  }

  stepCharacterMovement(state, dt);
  renderScene(ctx, state);
  hud.sync(state, canvas);

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

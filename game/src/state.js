// Game state store for The Saltglass Beacon: inventory, puzzle flags, NPC memory, and character kinematics.

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 536;

export function createInitialState() {
  return {
    time: 0,
    mode: 'use', // 'use' | 'look'
    soundEnabled: true,
    helpOpen: false,
    victoryDismissed: false,

    // Puzzle state (story-ordered 3-step chain)
    flags: {
      oilCollected: false,
      reedCollected: false,
      burnerLit: false,
      chimeUnlocked: false,
      beaconLit: false,
    },

    // Stateful NPC memory — Keeper Oren remembers what Nira examined, tried, and solved
    memory: {
      talkedToOren: false,
      inspectedBeaconEarly: false,
      triedColdChime: false,
      triedUnreadyBeacon: false,
      triedOilOnChime: false,
      inspectedLogbook: false,
      actionsCount: 0,
    },

    // 2-slot inventory satchel ('amber_oil' and 'brass_reed')
    // Each slot holds null | { id, status: 'held' | 'used' }
    inventory: [null, null],
    selectedItemId: null,

    // Protagonist Nira kinematics
    player: {
      x: 332,
      y: 446,
      targetX: 332,
      targetY: 446,
      facing: 1, // 1 = right, -1 = left
      walking: false,
      walkPhase: 0,
      reachTimer: 0,
      pendingAction: null,
    },

    // Pointer & keyboard focus state
    pointer: {
      x: 640,
      y: 268,
      inside: false,
      hoveredHotspotId: null,
      keyboardFocusId: null,
    },

    // Active dialogue line shown in the bottom panel
    dialogue: {
      speaker: 'oren',
      name: 'KEEPER OREN',
      role: 'Shoalkeep Watch',
      text: 'The gale snuffed our lantern, Nira! Gather the Amber Oil and Brass Reed—then thaw the Copper Burner before the sea-frost wins.',
      mood: 'urgent',
      pulse: 1,
    },

    // Transient visual effects (sparks, acoustic ripples, floating feedback)
    effects: [],
  };
}

export function resetGameState(state) {
  const fresh = createInitialState();
  fresh.soundEnabled = state.soundEnabled;
  Object.assign(state, fresh);
  return state;
}

export function getPuzzleStep(state) {
  if (state.flags.beaconLit) {
    return { step: 3, total: 3, label: 'Step 3/3 · Beacon Lit', tone: 'lit' };
  }
  if (state.flags.chimeUnlocked) {
    return { step: 2, total: 3, label: 'Step 2/3 · Shutter Unlocked', tone: 'warm' };
  }
  if (state.flags.burnerLit) {
    return { step: 2, total: 3, label: 'Step 2/3 · Pipes Thawed', tone: 'warm' };
  }
  if (state.flags.oilCollected && state.flags.reedCollected) {
    return { step: 1, total: 3, label: 'Step 1/3 · Tools Ready', tone: 'warm' };
  }
  return { step: 0, total: 3, label: 'Step 0/3 · Gather Tools', tone: 'cold' };
}

export function countHeldItems(state) {
  return state.inventory.filter((slot) => slot && slot.status === 'held').length;
}

export function hasHeldItem(state, itemId) {
  return state.inventory.some((slot) => slot && slot.id === itemId && slot.status === 'held');
}

export function addInventoryItem(state, itemId) {
  if (state.inventory.some((slot) => slot && slot.id === itemId)) return false;
  const emptyIdx = state.inventory.findIndex((slot) => slot === null);
  if (emptyIdx === -1) return false;
  state.inventory[emptyIdx] = { id: itemId, status: 'held' };
  return true;
}

export function markInventoryItemUsed(state, itemId) {
  const slot = state.inventory.find((entry) => entry && entry.id === itemId);
  if (!slot) return false;
  slot.status = 'used';
  if (state.selectedItemId === itemId) {
    state.selectedItemId = null;
  }
  return true;
}

export function setDialogue(state, speaker, text, mood = 'neutral') {
  const meta =
    speaker === 'oren'
      ? { name: 'KEEPER OREN', role: 'Shoalkeep Watch' }
      : { name: 'NIRA', role: 'Tide-Runner' };
  state.dialogue = {
    speaker,
    name: meta.name,
    role: meta.role,
    text,
    mood,
    pulse: 1,
  };
}

export function spawnEffect(state, kind, x, y, color = '#ffcf6e') {
  state.effects.push({
    kind,
    x,
    y,
    color,
    age: 0,
    duration: kind === 'ripple' ? 1.3 : 0.95,
  });
}

// Point-and-click pathing, hotspot hit-testing, story-driven puzzle resolution, and dynamic cursor verbs.

import {
  playBeaconFanfare,
  playBrassChime,
  playBurnerIgnite,
  playDullThud,
  playFootstep,
  playPickupChime,
} from './audio.js';
import { FLOOR_BOUNDS, getHotspotById, getOrenDialogue, HOTSPOTS, ITEMS } from './scene-data.js';
import {
  addInventoryItem,
  hasHeldItem,
  markInventoryItemUsed,
  setDialogue,
  spawnEffect,
} from './state.js';

const WALK_SPEED = 360;
let stepSoundCooldown = 0;

export function hitTestHotspot(x, y) {
  // Check in reverse order so foreground NPC/props take priority if rectangles brush
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const spot = HOTSPOTS[i];
    const { rect } = spot;
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
      return spot;
    }
  }
  return null;
}

export function describeCursorAction(state, spot) {
  if (!spot) {
    if (state.selectedItemId) {
      const item = ITEMS[state.selectedItemId];
      return { icon: '✦', text: `Use ${item.name} on...`, look: false };
    }
    return { icon: '▸', text: 'Walk', look: false };
  }

  if (state.mode === 'look') {
    return { icon: '◎', text: `Look: ${spot.label}`, look: true };
  }

  if (state.selectedItemId) {
    const item = ITEMS[state.selectedItemId];
    return { icon: '✦', text: `Use ${item.name} → ${spot.label}`, look: false };
  }

  if (spot.id === 'keeper_oren') {
    return { icon: '❝', text: 'Talk: Keeper Oren', look: false };
  }
  if (spot.id === 'oil_shelf' && !state.flags.oilCollected) {
    return { icon: '◆', text: 'Take: Amber Oil', look: false };
  }
  if (spot.id === 'chart_desk' && !state.flags.reedCollected) {
    return { icon: '◆', text: 'Take: Brass Reed', look: false };
  }
  if (spot.id === 'beacon_crown' && state.flags.chimeUnlocked && !state.flags.beaconLit) {
    return { icon: '✦', text: 'Raise: Beacon Crown', look: false };
  }
  if (spot.id === 'copper_burner' && !state.flags.burnerLit && hasHeldItem(state, 'amber_oil')) {
    return { icon: '✦', text: 'Light: Copper Burner', look: false };
  }
  if (spot.id === 'chime_lock' && state.flags.burnerLit && !state.flags.chimeUnlocked && hasHeldItem(state, 'brass_reed')) {
    return { icon: '✦', text: 'Sound: Chime Lock', look: false };
  }
  return { icon: '◎', text: `Inspect: ${spot.label}`, look: true };
}

export function commandWalkTo(state, x, y, pendingAction = null) {
  const clampedX = Math.max(FLOOR_BOUNDS.minX, Math.min(FLOOR_BOUNDS.maxX, x));
  const clampedY = Math.max(FLOOR_BOUNDS.minY, Math.min(FLOOR_BOUNDS.maxY, y));
  state.player.targetX = clampedX;
  state.player.targetY = clampedY;
  state.player.pendingAction = pendingAction;

  const dx = clampedX - state.player.x;
  const dy = clampedY - state.player.y;
  if (Math.abs(dx) > 4) state.player.facing = dx >= 0 ? 1 : -1;

  if (Math.hypot(dx, dy) < 12) {
    state.player.walking = false;
    if (pendingAction) {
      state.player.pendingAction = null;
      executeHotspotAction(state, pendingAction.spotId, pendingAction.verb, pendingAction.itemId);
    }
  } else {
    state.player.walking = true;
  }
}

export function handleStageClick(state, x, y, forceLook = false) {
  const spot = hitTestHotspot(x, y);
  if (!spot) {
    // Clicking open floor cancels item selection or walks immediately
    if (forceLook) {
      setDialogue(
        state,
        'nira',
        state.flags.beaconLit
          ? 'Warm golden light bounces across every wet stone of Shoalkeep Tower.'
          : 'Rain drums against the lantern glass while the storm sea boils below.',
        'neutral',
      );
      return;
    }
    spawnEffect(state, 'walk', Math.max(FLOOR_BOUNDS.minX, Math.min(FLOOR_BOUNDS.maxX, x)), Math.max(FLOOR_BOUNDS.minY, Math.min(FLOOR_BOUNDS.maxY, y)), '#8bd4e6');
    commandWalkTo(state, x, y, null);
    return;
  }

  const verb = forceLook || state.mode === 'look' ? 'look' : 'use';
  const itemId = verb === 'use' ? state.selectedItemId : null;
  commandWalkTo(state, spot.standAt.x, spot.standAt.y, { spotId: spot.id, verb, itemId });
}

export function stepCharacterMovement(state, dt) {
  const { player } = state;
  if (player.reachTimer > 0) {
    player.reachTimer = Math.max(0, player.reachTimer - dt);
  }

  if (stepSoundCooldown > 0) stepSoundCooldown -= dt;

  if (!player.walking) return;

  const dx = player.targetX - player.x;
  const dy = player.targetY - player.y;
  const dist = Math.hypot(dx, dy);

  if (dist <= WALK_SPEED * dt + 2) {
    player.x = player.targetX;
    player.y = player.targetY;
    player.walking = false;
    if (player.pendingAction) {
      const action = player.pendingAction;
      player.pendingAction = null;
      executeHotspotAction(state, action.spotId, action.verb, action.itemId);
    }
    return;
  }

  const step = WALK_SPEED * dt;
  player.x += (dx / dist) * step;
  player.y += (dy / dist) * step;
  player.walkPhase += dt * 11;
  if (Math.abs(dx) > 2) player.facing = dx >= 0 ? 1 : -1;

  if (stepSoundCooldown <= 0) {
    playFootstep();
    stepSoundCooldown = 0.27;
  }
}

export function executeHotspotAction(state, spotId, verb, explicitItemId = null) {
  const spot = getHotspotById(spotId);
  if (!spot) return;

  // Face the hotspot when interacting
  const centerX = spot.rect.x + spot.rect.w / 2;
  if (Math.abs(centerX - state.player.x) > 8) {
    state.player.facing = centerX >= state.player.x ? 1 : -1;
  }

  state.memory.actionsCount += 1;

  if (verb === 'look') {
    setDialogue(state, 'nira', spot.getInspectText(state), 'neutral');
    return;
  }

  const itemId = explicitItemId ?? state.selectedItemId;

  // 1. Talking to Keeper Oren (or showing him an item)
  if (spot.id === 'keeper_oren') {
    if (itemId === 'amber_oil') {
      setDialogue(
        state,
        'oren',
        'Don’t hand that Amber Oil to me, Nira—pour it straight into the Copper Burner to thaw the pipes!',
        'warm',
      );
      return;
    }
    if (itemId === 'brass_reed') {
      setDialogue(
        state,
        'oren',
        state.flags.burnerLit
          ? 'The pipes are warm now! Sound that Brass Reed right into the Chime Lock vent.'
          : 'Keep that Brass Reed dry until you warm the Copper Burner—frost ruins the B-flat resonance.',
        'warm',
      );
      return;
    }
    const reply = getOrenDialogue(state);
    setDialogue(state, 'oren', reply.text, reply.mood);
    return;
  }

  // 2. Collecting Amber Oil from Oil Shelf
  if (spot.id === 'oil_shelf') {
    if (!state.flags.oilCollected) {
      state.flags.oilCollected = true;
      addInventoryItem(state, 'amber_oil');
      state.player.reachTimer = 0.35;
      playPickupChime();
      spawnEffect(state, 'spark', 124, 300, '#ffcf6e');
      if (state.flags.reedCollected) {
        const reply = getOrenDialogue(state);
        setDialogue(state, 'oren', reply.text, reply.mood);
      } else {
        setDialogue(
          state,
          'nira',
          'Got the Amber Oil—still warm through the glass. Now I should grab the Brass Reed or prime the Copper Burner.',
          'warm',
        );
      }
      return;
    }
    setDialogue(state, 'nira', spot.getInspectText(state), 'neutral');
    return;
  }

  // 3. Collecting Brass Reed from Chart Desk
  if (spot.id === 'chart_desk') {
    if (!state.flags.reedCollected) {
      state.flags.reedCollected = true;
      addInventoryItem(state, 'brass_reed');
      state.player.reachTimer = 0.35;
      playPickupChime();
      spawnEffect(state, 'spark', 1118, 306, '#ffe08a');
      if (state.flags.oilCollected) {
        const reply = getOrenDialogue(state);
        setDialogue(state, 'oren', reply.text, reply.mood);
      } else {
        setDialogue(
          state,
          'nira',
          'Took the Brass Reed stamped "Shoal B-Flat". Better grab the Amber Oil from the Oil Shelf before touching the frozen lock.',
          'warm',
        );
      }
      return;
    }
    setDialogue(state, 'nira', spot.getInspectText(state), 'neutral');
    return;
  }

  // 4. Puzzle Step 1: Pour Amber Oil into Copper Burner
  if (spot.id === 'copper_burner') {
    if (state.flags.burnerLit) {
      setDialogue(state, 'nira', spot.getInspectText(state), 'warm');
      return;
    }
    if (itemId === 'brass_reed') {
      playDullThud();
      setDialogue(
        state,
        'nira',
        'A Brass Reed won’t start a cold furnace. The Copper Burner needs fuel—like Amber Oil.',
        'neutral',
      );
      return;
    }
    if (itemId === 'amber_oil' || (!itemId && hasHeldItem(state, 'amber_oil'))) {
      state.flags.burnerLit = true;
      markInventoryItemUsed(state, 'amber_oil');
      state.player.reachTimer = 0.35;
      playBurnerIgnite();
      spawnEffect(state, 'spark', 382, 344, '#ffae3d');
      spawnEffect(state, 'ripple', 836, 310, '#ffcf6e');
      const reply = getOrenDialogue(state);
      setDialogue(state, 'oren', reply.text, reply.mood);
      return;
    }
    playDullThud();
    setDialogue(
      state,
      'nira',
      'The Copper Burner is stone cold and dry. I need fuel from the Oil Shelf to light it.',
      'neutral',
    );
    return;
  }

  // 5. Puzzle Step 2: Sound Brass Reed on thawed Chime Lock
  if (spot.id === 'chime_lock') {
    if (state.flags.chimeUnlocked) {
      setDialogue(state, 'nira', spot.getInspectText(state), 'warm');
      return;
    }
    if (itemId === 'amber_oil') {
      state.memory.triedOilOnChime = true;
      playDullThud();
      setDialogue(
        state,
        'oren',
        'Hold on! Pouring Amber Oil into an acoustic lock will gum the bells—use it in the Copper Burner instead!',
        'urgent',
      );
      return;
    }
    if (!state.flags.burnerLit) {
      state.memory.triedColdChime = true;
      playDullThud();
      setDialogue(
        state,
        'oren',
        itemId === 'brass_reed'
          ? 'Hear that dull thud? Sea-frost jams the Chime Lock! Light the Copper Burner with Amber Oil first so the pipes thaw.'
          : 'That Chime Lock is frozen shut. Warm the Copper Burner first, then ring it with the Brass Reed.',
        'urgent',
      );
      return;
    }
    if (itemId === 'brass_reed' || (!itemId && hasHeldItem(state, 'brass_reed'))) {
      state.flags.chimeUnlocked = true;
      markInventoryItemUsed(state, 'brass_reed');
      state.player.reachTimer = 0.35;
      playBrassChime();
      spawnEffect(state, 'ripple', 836, 310, '#7ce2b0');
      spawnEffect(state, 'spark', 640, 152, '#ffe08a');
      const reply = getOrenDialogue(state);
      setDialogue(state, 'oren', reply.text, reply.mood);
      return;
    }
    playDullThud();
    setDialogue(
      state,
      'nira',
      'The frost has melted off the Chime Lock vent—now I just need the Brass Reed from the Chart Desk to ring it.',
      'neutral',
    );
    return;
  }

  // 6. Puzzle Step 3 (Win): Raise Beacon Crown shutter
  if (spot.id === 'beacon_crown') {
    if (state.flags.beaconLit) {
      setDialogue(state, 'nira', spot.getInspectText(state), 'joy');
      return;
    }
    if (!state.flags.chimeUnlocked) {
      state.memory.triedUnreadyBeacon = true;
      playDullThud();
      setDialogue(
        state,
        'nira',
        state.flags.burnerLit
          ? 'The shutter lever is still pinned by the Chime Lock. One B-flat note from the Brass Reed should free it.'
          : 'The heavy prism shutters won’t budge—the frozen Chime Lock pins them down. I should thaw the Copper Burner first.',
        'neutral',
      );
      return;
    }
    state.flags.beaconLit = true;
    state.selectedItemId = null;
    state.victoryDismissed = false;
    state.player.reachTimer = 0.35;
    playBeaconFanfare();
    spawnEffect(state, 'ripple', 640, 152, '#ffe694');
    spawnEffect(state, 'spark', 640, 152, '#ffffff');
    const reply = getOrenDialogue(state);
    setDialogue(state, 'oren', reply.text, reply.mood);
  }
}

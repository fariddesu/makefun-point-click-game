// Story data, item catalog, scene hotspot layout, and Keeper Oren's memory-driven dialogue.

export const FLOOR_BOUNDS = {
  minX: 118,
  maxX: 1142,
  minY: 416,
  maxY: 486,
};

export const ITEMS = {
  amber_oil: {
    id: 'amber_oil',
    name: 'Amber Oil',
    subtitle: 'Warm storm-fuel',
    usedSubtitle: 'Burner lit ✓',
    inspect:
      'Refined pine-amber fuel in a ribbed glass flask. Still radiates a steady harbour warmth against my palm.',
  },
  brass_reed: {
    id: 'brass_reed',
    name: 'Brass Reed',
    subtitle: 'B-flat chime key',
    usedSubtitle: 'Lock opened ✓',
    inspect:
      'A hand-filed foghorn reed stamped "SHOAL B-FLAT". Blowing it should resonate with a warm brass wind-lock.',
  },
};

export const HOTSPOTS = [
  {
    id: 'oil_shelf',
    label: 'Oil Shelf',
    kind: 'pickup',
    rect: { x: 76, y: 274, w: 148, h: 146 },
    standAt: { x: 184, y: 446 },
    labelAnchor: { x: 148, y: 262 },
    isUsable(state) {
      return !state.flags.oilCollected;
    },
    isSolved(state) {
      return state.flags.oilCollected;
    },
    getInspectText(state) {
      if (!state.flags.oilCollected) {
        return 'A salt-weathered rack holding one glowing flask of Amber Oil beside the tower logbook.';
      }
      state.memory.inspectedLogbook = true;
      if (!state.flags.burnerLit) {
        return 'The tower logbook reads: "Never strike the Chime Lock while rimed with frost—warm the Copper Burner first."';
      }
      return 'The open logbook notes the shoal tone—B-flat—and warns that the storm fleet rounds the headland at midnight.';
    },
  },
  {
    id: 'copper_burner',
    label: 'Copper Burner',
    kind: 'puzzle',
    rect: { x: 300, y: 256, w: 164, h: 170 },
    standAt: { x: 392, y: 448 },
    labelAnchor: { x: 382, y: 244 },
    isUsable(state) {
      return !state.flags.burnerLit;
    },
    isSolved(state) {
      return state.flags.burnerLit;
    },
    getInspectText(state) {
      if (!state.flags.burnerLit) {
        return 'Cold copper pipes climb from this furnace straight to the Chime Lock, choked in crystalline sea-frost. It needs warm fuel.';
      }
      if (!state.flags.beaconLit) {
        return 'Amber flames roar inside the copper grate, sending steady heat up the pipes toward the Chime Lock.';
      }
      return 'The Copper Burner hums at full draw, feeding warm amber draft into the blazing lantern crown overhead.';
    },
  },
  {
    id: 'beacon_crown',
    label: 'Beacon Crown',
    kind: 'focal',
    rect: { x: 526, y: 36, w: 228, h: 248 },
    standAt: { x: 552, y: 446 },
    labelAnchor: { x: 640, y: 266 },
    isUsable(state) {
      return !state.flags.beaconLit;
    },
    isSolved(state) {
      return state.flags.beaconLit;
    },
    getInspectText(state) {
      if (!state.flags.chimeUnlocked) {
        state.memory.inspectedBeaconEarly = true;
        return 'The towering Saltglass Fresnel lens—dark behind heavy iron shutter plates pinned by the Chime Lock.';
      }
      if (!state.flags.beaconLit) {
        return 'The shutter bolts are free! Pull the brass release chain to raise the Saltglass Prism and light the sea.';
      }
      return 'The Saltglass Beacon blazes golden-teal across the gale—five distant trading ketches are already turning clear of the rocks.';
    },
  },
  {
    id: 'chime_lock',
    label: 'Chime Lock',
    kind: 'puzzle',
    rect: { x: 752, y: 246, w: 168, h: 168 },
    standAt: { x: 822, y: 446 },
    labelAnchor: { x: 836, y: 234 },
    isUsable(state) {
      return !state.flags.chimeUnlocked;
    },
    isSolved(state) {
      return state.flags.chimeUnlocked;
    },
    getInspectText(state) {
      if (!state.flags.burnerLit) {
        return 'An acoustic brass lock guarding the prism shutter, sealed thick with blue sea-frost. Cold metal will never ring true.';
      }
      if (!state.flags.chimeUnlocked) {
        return 'Warm steam from the Copper Burner melted the frost clean off the resonance vent. One true B-flat tone will spring its tumblers!';
      }
      return 'The brass tumblers sit wide open, ringing softly in sympathy with the unlocked Beacon Crown.';
    },
  },
  {
    id: 'chart_desk',
    label: 'Chart Desk',
    kind: 'pickup',
    rect: { x: 1030, y: 290, w: 178, h: 132 },
    standAt: { x: 1054, y: 454 },
    labelAnchor: { x: 1118, y: 278 },
    isUsable(state) {
      return !state.flags.reedCollected;
    },
    isSolved(state) {
      return state.flags.reedCollected;
    },
    getInspectText(state) {
      if (!state.flags.reedCollected) {
        return 'Harbour soundings pinned beneath a gleaming Brass Reed—tuned to Shoalkeep’s storm-chime frequency.';
      }
      return 'Tide charts show the jagged Saltglass Reef dead ahead of the midnight convoy. Every minute without light counts.';
    },
  },
  {
    id: 'keeper_oren',
    label: 'Keeper Oren',
    kind: 'npc',
    rect: { x: 926, y: 204, w: 106, h: 234 },
    standAt: { x: 890, y: 454 },
    labelAnchor: { x: 978, y: 190 },
    isUsable() {
      return true;
    },
    isSolved(state) {
      return state.flags.beaconLit;
    },
    getInspectText(state) {
      if (state.flags.beaconLit) {
        return 'Keeper Oren lowers his brass spyglass, grinning through salt spray as the convoy answers with signal flares.';
      }
      return 'Keeper Oren clutches his brass spyglass, watching the black horizon while keeping track of every move I make.';
    },
  },
];

export function getHotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id) ?? null;
}

export function getOrenDialogue(state) {
  const { flags, memory } = state;
  memory.talkedToOren = true;

  if (flags.beaconLit) {
    return {
      text: 'The Saltglass Beacon shines again! Every keel off Shoalkeep can read the channel—you saved the midnight fleet, Nira.',
      mood: 'joy',
    };
  }

  if (flags.chimeUnlocked) {
    return {
      text: 'I heard that B-flat ring clear up the dome! The shutter bolts are free—pull the Beacon Crown and light the sea!',
      mood: 'excited',
    };
  }

  if (flags.burnerLit) {
    if (memory.triedColdChime) {
      return {
        text: 'Now you see why I stopped you earlier! With the Copper Burner roaring, that frost is gone—try your Brass Reed on the Chime Lock now.',
        mood: 'warm',
      };
    }
    if (flags.reedCollected) {
      return {
        text: 'Fine work thawing the Copper Burner! Feel the heat in the pipes—now sound your Brass Reed at the Chime Lock.',
        mood: 'warm',
      };
    }
    return {
      text: 'Good blaze in the Copper Burner! Grab the Brass Reed off my Chart Desk next—the Chime Lock will ring true now.',
      mood: 'warm',
    };
  }

  if (memory.triedColdChime) {
    return {
      text: 'Told you that frozen Chime Lock would only thud! Pour Amber Oil into the Copper Burner first so the brass pipes thaw.',
      mood: 'urgent',
    };
  }

  if (memory.triedUnreadyBeacon) {
    return {
      text: 'No wonder the Beacon Crown wouldn’t budge—the shutter is still pinned! Thaw the Copper Burner, then ring the Chime Lock.',
      mood: 'urgent',
    };
  }

  if (flags.oilCollected && flags.reedCollected) {
    return {
      text: 'Both tools in hand, Nira! Prime the Copper Burner with Amber Oil first—only warm brass will answer the Brass Reed.',
      mood: 'warm',
    };
  }

  if (flags.oilCollected && !flags.reedCollected) {
    return {
      text: 'You’ve got the Amber Oil—good eye. Take the Brass Reed from my Chart Desk too, or light the Copper Burner right away.',
      mood: 'neutral',
    };
  }

  if (!flags.oilCollected && flags.reedCollected) {
    return {
      text: 'That Brass Reed opens the Chime Lock, Nira—but frost has it seized solid. Grab the Amber Oil on the Oil Shelf first.',
      mood: 'neutral',
    };
  }

  if (memory.inspectedBeaconEarly) {
    return {
      text: 'Saw you eyeing the dark lens. Grab the Amber Oil on the left shelf and the Brass Reed on my Chart Desk—we start at the Burner.',
      mood: 'urgent',
    };
  }

  return {
    text: 'The gale froze the pipes solid, Nira. Take the Amber Oil on the Oil Shelf and the Brass Reed by my charts—then thaw the Copper Burner.',
    mood: 'urgent',
  };
}

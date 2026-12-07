// Painterly HTML5 2D Canvas renderer for the Shoalkeep lantern-room scene, dynamic lighting, and hotspot affordances.

import { HOTSPOTS } from './scene-data.js';
import { STAGE_HEIGHT, STAGE_WIDTH } from './state.js';
import { drawKeeperOren, drawNira } from './characters.js';

const RAIN_DROPS = Array.from({ length: 72 }, (_, idx) => ({
  x: (idx * 73) % STAGE_WIDTH,
  y: (idx * 41) % 330,
  len: 14 + (idx % 4) * 5,
  speed: 280 + (idx % 5) * 45,
}));

export function renderScene(ctx, state) {
  const t = state.time;
  const warmLight = state.flags.beaconLit ? 1.0 : state.flags.burnerLit ? 0.58 : 0.08;

  ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

  drawStormWindowBackdrop(ctx, state, t, warmLight);
  drawTowerArchitecture(ctx, t, warmLight);
  drawConduitPipes(ctx, state, t);
  drawBeaconCrown(ctx, state, t);
  drawOilShelf(ctx, state, t);
  drawCopperBurner(ctx, state, t);
  drawChimeLock(ctx, state, t);
  drawChartDesk(ctx, state, t);

  // Depth-sorted characters (Keeper Oren & Nira)
  if (state.player.y < 446) {
    drawNira(ctx, state.player, t, warmLight);
    drawKeeperOren(ctx, state, t, warmLight);
  } else {
    drawKeeperOren(ctx, state, t, warmLight);
    drawNira(ctx, state.player, t, warmLight);
  }

  drawTransientEffects(ctx, state);
  drawHotspotAffordances(ctx, state, t);
  drawAmbientVignette(ctx, warmLight);
}

function drawStormWindowBackdrop(ctx, state, t, warmLight) {
  // Stormy coastal dusk sky behind the observatory windows
  const sky = ctx.createLinearGradient(0, 0, 0, 355);
  if (state.flags.beaconLit) {
    sky.addColorStop(0, '#10263b');
    sky.addColorStop(0.5, '#1d4459');
    sky.addColorStop(1, '#2f5d66');
  } else {
    sky.addColorStop(0, '#07131e');
    sky.addColorStop(0.55, '#11293a');
    sky.addColorStop(1, '#1c3e4f');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_WIDTH, 360);

  // Soft moon halo breaking through storm clouds on upper-left
  const moonGlow = ctx.createRadialGradient(255, 86, 12, 255, 86, 145);
  moonGlow.addColorStop(0, 'rgba(218, 240, 248, 0.34)');
  moonGlow.addColorStop(0.45, 'rgba(130, 189, 206, 0.14)');
  moonGlow.addColorStop(1, 'rgba(16, 38, 56, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(90, 0, 340, 240);

  // Painterly layered cloud puffs
  const cloudBands = [
    { x: 180, y: 78, rx: 165, ry: 34, a: 0.25 },
    { x: 470, y: 64, rx: 210, ry: 40, a: 0.2 },
    { x: 890, y: 84, rx: 220, ry: 42, a: 0.22 },
    { x: 1120, y: 72, rx: 165, ry: 32, a: 0.24 },
  ];
  for (const band of cloudBands) {
    ctx.fillStyle = `rgba(11, 25, 38, ${band.a})`;
    ctx.beginPath();
    ctx.ellipse(band.x + Math.sin(t * 0.12 + band.y) * 14, band.y, band.rx, band.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant Shoalkeep jagged basalt sea-stacks flanking the stormy bay
  ctx.fillStyle = state.flags.beaconLit ? '#102938' : '#091926';
  ctx.beginPath();
  ctx.moveTo(0, 246);
  ctx.lineTo(82, 246);
  ctx.lineTo(118, 206);
  ctx.lineTo(156, 224);
  ctx.lineTo(192, 246);
  ctx.lineTo(1062, 246);
  ctx.lineTo(1108, 212);
  ctx.lineTo(1152, 198);
  ctx.lineTo(1214, 228);
  ctx.lineTo(STAGE_WIDTH, 246);
  ctx.lineTo(STAGE_WIDTH, 260);
  ctx.lineTo(0, 260);
  ctx.closePath();
  ctx.fill();

  // Rolling sea-teal horizon waves
  ctx.fillStyle = state.flags.beaconLit ? '#163b4b' : '#0b202f';
  ctx.fillRect(0, 242, STAGE_WIDTH, 118);
  for (let row = 0; row < 4; row++) {
    const wy = 256 + row * 22;
    ctx.strokeStyle = row % 2 === 0 ? 'rgba(132, 206, 218, 0.24)' : 'rgba(255, 218, 145, 0.14)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= STAGE_WIDTH; x += 28) {
      const y = wy + Math.sin(x * 0.018 + t * (1.2 + row * 0.25) + row) * 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Distant harbour trading ketches (warm deck lights become vivid when the beacon shines!)
  const ships = [
    { x: 244, y: 248, scale: 0.9 },
    { x: 452, y: 242, scale: 0.72 },
    { x: 1005, y: 246, scale: 0.85 },
  ];
  for (const ship of ships) {
    ctx.save();
    ctx.translate(ship.x, ship.y + Math.sin(t * 1.9 + ship.x) * 2);
    ctx.scale(ship.scale, ship.scale);
    ctx.fillStyle = '#08141e';
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(18, 0);
    ctx.lineTo(12, 7);
    ctx.lineTo(-13, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0d1d2b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -18);
    ctx.stroke();
    // Ship lantern dot
    ctx.fillStyle = state.flags.beaconLit ? '#ffe69a' : 'rgba(255, 196, 112, 0.65)';
    ctx.beginPath();
    ctx.arc(0, -10, state.flags.beaconLit ? 3.5 : 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Blazing Saltglass Beacon volumetric ocean beam (when lit!)
  if (state.flags.beaconLit) {
    ctx.save();
    const sweep = Math.sin(t * 0.75) * 28;
    const beamLeft = ctx.createLinearGradient(640, 146, 0, 180 + sweep);
    beamLeft.addColorStop(0, 'rgba(255, 240, 178, 0.82)');
    beamLeft.addColorStop(0.45, 'rgba(255, 207, 110, 0.34)');
    beamLeft.addColorStop(1, 'rgba(124, 226, 200, 0.02)');
    ctx.fillStyle = beamLeft;
    ctx.beginPath();
    ctx.moveTo(620, 128);
    ctx.lineTo(0, 62 + sweep);
    ctx.lineTo(0, 272 + sweep);
    ctx.lineTo(620, 176);
    ctx.closePath();
    ctx.fill();

    const beamRight = ctx.createLinearGradient(640, 146, STAGE_WIDTH, 180 - sweep);
    beamRight.addColorStop(0, 'rgba(255, 240, 178, 0.82)');
    beamRight.addColorStop(0.45, 'rgba(255, 207, 110, 0.34)');
    beamRight.addColorStop(1, 'rgba(124, 226, 200, 0.02)');
    ctx.fillStyle = beamRight;
    ctx.beginPath();
    ctx.moveTo(660, 128);
    ctx.lineTo(STAGE_WIDTH, 62 - sweep);
    ctx.lineTo(STAGE_WIDTH, 272 - sweep);
    ctx.lineTo(660, 176);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Slanted storm rain streaks outside the glass
  ctx.strokeStyle = 'rgba(180, 225, 240, 0.24)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  for (const drop of RAIN_DROPS) {
    const ry = (drop.y + t * drop.speed) % 340;
    const rx = (drop.x - t * 65 + STAGE_WIDTH * 10) % STAGE_WIDTH;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + drop.len);
  }
  ctx.stroke();

  // Warm ambient bounce on clouds when burner/beacon is lit
  if (warmLight > 0.3) {
    const bounce = ctx.createRadialGradient(640, 200, 20, 640, 210, 520);
    bounce.addColorStop(0, `rgba(255, 204, 108, ${warmLight * 0.22})`);
    bounce.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = bounce;
    ctx.fillRect(0, 0, STAGE_WIDTH, 380);
  }
}

function drawTowerArchitecture(ctx, t, warmLight) {
  // Arched iron-mullioned observatory window ribs
  ctx.strokeStyle = '#1b2c38';
  ctx.lineWidth = 12;
  const pillars = [62, 294, 520, 760, 986, 1218];
  for (const px of pillars) {
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, 376);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(143, 195, 208, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + 5, 0);
    ctx.lineTo(px + 5, 376);
    ctx.stroke();
    ctx.strokeStyle = '#1b2c38';
    ctx.lineWidth = 12;
  }

  // Curved iron gallery arch & upper dome cornice
  ctx.fillStyle = '#0e1b26';
  ctx.fillRect(0, 0, STAGE_WIDTH, 26);
  ctx.strokeStyle = '#7f6233';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 27);
  ctx.lineTo(STAGE_WIDTH, 27);
  ctx.stroke();

  // Horizontal window mullion rail
  ctx.strokeStyle = '#192a36';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 186);
  ctx.lineTo(STAGE_WIDTH, 186);
  ctx.stroke();

  // Waist-high curved stone parapet wall
  const wallGrad = ctx.createLinearGradient(0, 344, 0, 412);
  wallGrad.addColorStop(0, warmLight > 0.45 ? '#354953' : '#243744');
  wallGrad.addColorStop(1, '#16242f');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 344, STAGE_WIDTH, 70);

  // Painted stone ashlar joints on parapet
  ctx.strokeStyle = 'rgba(7, 15, 22, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 378);
  ctx.lineTo(STAGE_WIDTH, 378);
  for (let x = 44; x < STAGE_WIDTH; x += 92) {
    ctx.moveTo(x, 344);
    ctx.lineTo(x, 378);
    ctx.moveTo(x + 46, 378);
    ctx.lineTo(x + 46, 414);
  }
  ctx.stroke();

  // Timber & brass sill cap
  ctx.fillStyle = '#5d4226';
  ctx.fillRect(0, 336, STAGE_WIDTH, 10);
  ctx.fillStyle = '#b48744';
  ctx.fillRect(0, 344, STAGE_WIDTH, 3);

  // Twin hanging brass bulkhead oil-sconces casting warm painterly anchor pools
  for (const sx of [62, 1218]) {
    const glow = ctx.createRadialGradient(sx, 208, 4, sx, 208, 86);
    glow.addColorStop(0, `rgba(255, 206, 112, ${0.42 + Math.sin(t * 5 + sx) * 0.04})`);
    glow.addColorStop(1, 'rgba(255, 180, 72, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 86, 122, 172, 172);

    ctx.fillStyle = '#9c712d';
    ctx.fillRect(sx - 6, 192, 12, 6);
    ctx.fillStyle = '#ffdf8e';
    ctx.beginPath();
    ctx.roundRect(sx - 7, 198, 14, 18, 4);
    ctx.fill();
    ctx.strokeStyle = '#3c2710';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // Flagstone lantern-room floor (walkable area)
  const floorGrad = ctx.createLinearGradient(0, 412, 0, STAGE_HEIGHT);
  floorGrad.addColorStop(0, warmLight > 0.45 ? '#2c3d46' : '#1b2b36');
  floorGrad.addColorStop(1, '#111c25');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 412, STAGE_WIDTH, STAGE_HEIGHT - 412);

  // Subtle floor stone perspective seams + gouache stone dabs
  ctx.strokeStyle = 'rgba(9, 17, 25, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 448);
  ctx.lineTo(STAGE_WIDTH, 448);
  ctx.moveTo(0, 492);
  ctx.lineTo(STAGE_WIDTH, 492);
  for (let x = -120; x <= STAGE_WIDTH + 120; x += 130) {
    ctx.moveTo(x, 412);
    ctx.lineTo(640 + (x - 640) * 1.24, STAGE_HEIGHT);
  }
  ctx.stroke();

  // Soft painterly highlights along flagstones
  ctx.fillStyle = warmLight > 0.45 ? 'rgba(255, 224, 162, 0.06)' : 'rgba(154, 212, 226, 0.05)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(90 + i * 138, 434 + (i % 2) * 34, 42, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm puddle of light on the stone floor beneath the Copper Burner and Beacon
  if (warmLight > 0.3) {
    const pool = ctx.createRadialGradient(410, 456, 15, 410, 456, 260);
    pool.addColorStop(0, `rgba(255, 186, 82, ${0.26 + Math.sin(t * 7) * 0.03})`);
    pool.addColorStop(1, 'rgba(255, 186, 82, 0)');
    ctx.fillStyle = pool;
    ctx.fillRect(100, 390, 620, 146);
  }
}

function drawConduitPipes(ctx, state, t) {
  const lit = state.flags.burnerLit;
  const unlocked = state.flags.chimeUnlocked;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Main copper conduit connecting Copper Burner -> Beacon Crown -> Chime Lock
  ctx.strokeStyle = lit ? '#c47933' : '#53737c';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(392, 286);
  ctx.lineTo(392, 224);
  ctx.lineTo(570, 224);
  ctx.lineTo(570, 254);
  ctx.moveTo(570, 224);
  ctx.lineTo(796, 224);
  ctx.lineTo(796, 282);
  ctx.stroke();

  // Inner metallic highlight
  ctx.strokeStyle = lit ? '#ffcb74' : '#96ccd9';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(392, 286);
  ctx.lineTo(392, 224);
  ctx.lineTo(796, 224);
  ctx.lineTo(796, 282);
  ctx.stroke();

  // Frost crystals on conduit when cold; rising heat shimmer beads when lit!
  if (!lit) {
    ctx.fillStyle = 'rgba(168, 232, 248, 0.85)';
    for (const fx of [432, 488, 548, 695, 748]) {
      ctx.beginPath();
      ctx.moveTo(fx, 217);
      ctx.lineTo(fx + 5, 229);
      ctx.lineTo(fx - 5, 229);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(255, 222, 138, 0.8)';
    for (let i = 0; i < 4; i++) {
      const p = ((t * 0.55 + i * 0.25) % 1);
      const px = 392 + p * 404;
      ctx.beginPath();
      ctx.arc(px, 224, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Secondary brass linkage from Chime Lock up to Beacon Crown shutter
  ctx.strokeStyle = unlocked ? '#f4c762' : '#5f6f78';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(824, 272);
  ctx.lineTo(824, 198);
  ctx.lineTo(724, 198);
  ctx.stroke();
  ctx.restore();
}

function drawBeaconCrown(ctx, state, t) {
  const cx = 640;
  const cy = 152;
  const unlocked = state.flags.chimeUnlocked;
  const lit = state.flags.beaconLit;

  ctx.save();

  // Stone & iron central pedestal column
  const colGrad = ctx.createLinearGradient(cx - 56, 236, cx + 56, 424);
  colGrad.addColorStop(0, '#304452');
  colGrad.addColorStop(0.5, '#1e2e39');
  colGrad.addColorStop(1, '#121d26');
  ctx.fillStyle = colGrad;
  ctx.fillRect(cx - 48, 246, 96, 174);
  ctx.strokeStyle = '#0a1219';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(cx - 48, 246, 96, 174);

  // Brass release wheel / lever on pedestal
  ctx.strokeStyle = unlocked ? '#ffcf6e' : '#7b8a91';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, 326, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, 326);
  ctx.lineTo(cx + (lit ? 22 : -18), lit ? 304 : 338);
  ctx.stroke();
  ctx.fillStyle = unlocked ? '#ffe08a' : '#8d9ca3';
  ctx.beginPath();
  ctx.arc(cx + (lit ? 22 : -18), lit ? 304 : 338, 6, 0, Math.PI * 2);
  ctx.fill();

  // Ornate brass dome cupola above the Fresnel lens
  ctx.fillStyle = '#3b595e';
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 94, 72);
  ctx.quadraticCurveTo(cx, 16, cx + 94, 72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Finial spire
  ctx.strokeStyle = '#e4b457';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 28);
  ctx.lineTo(cx, 44);
  ctx.stroke();

  // Saltglass Fresnel drum housing
  ctx.fillStyle = lit ? '#fff5c8' : '#17303e';
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(cx - 78, 74, 156, 156, 18);
  ctx.fill();
  ctx.stroke();

  // Concentric Saltglass Fresnel prism rings
  if (lit) {
    const core = ctx.createRadialGradient(cx, cy, 8, cx, cy, 88);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.4, '#ffe694');
    core.addColorStop(0.75, '#f5a631');
    core.addColorStop(1, 'rgba(92, 208, 198, 0.35)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, 70 + Math.sin(t * 5) * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const r of [24, 44, 62]) {
    ctx.strokeStyle = lit ? 'rgba(255, 255, 255, 0.75)' : 'rgba(139, 212, 230, 0.42)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Heavy iron storm-shutter plates (closed when locked, raised halfway when unlocked, wide open when lit!)
  if (!lit) {
    const gap = unlocked ? 44 : 4;
    ctx.fillStyle = '#243542';
    ctx.strokeStyle = '#0e1720';
    ctx.lineWidth = 2.5;
    // Left shutter
    ctx.fillRect(cx - 74, 78, 74 - gap, 148);
    ctx.strokeRect(cx - 74, 78, 74 - gap, 148);
    // Right shutter
    ctx.fillRect(cx + gap, 78, 74 - gap, 148);
    ctx.strokeRect(cx + gap, 78, 74 - gap, 148);

    // Brass shutter rivets & subtle moonlight sheen
    ctx.fillStyle = '#c89b4b';
    for (const ry of [94, 152, 208]) {
      ctx.beginPath();
      ctx.arc(cx - 62, ry, 2.5, 0, Math.PI * 2);
      ctx.arc(cx + 62, ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(154, 218, 236, 0.12)';
    ctx.fillRect(cx - 70, 82, 16, 140);

    // Subtle warm preview glow peeking through once unlocked
    if (unlocked) {
      const peek = ctx.createRadialGradient(cx, cy, 4, cx, cy, 48);
      peek.addColorStop(0, 'rgba(255, 224, 130, 0.78)');
      peek.addColorStop(1, 'rgba(255, 207, 110, 0)');
      ctx.fillStyle = peek;
      ctx.fillRect(cx - 46, 80, 92, 144);
    }
  }

  // Brass lower ring gallery
  ctx.fillStyle = '#9c712d';
  ctx.fillRect(cx - 90, 228, 180, 18);
  ctx.strokeStyle = '#221508';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 90, 228, 180, 18);

  ctx.restore();
}

function drawOilShelf(ctx, state, t) {
  ctx.save();
  // Heavy timber shelf & logbook alcove on far-left
  ctx.fillStyle = '#49311e';
  ctx.strokeStyle = '#1b1109';
  ctx.lineWidth = 2.4;
  ctx.fillRect(86, 326, 128, 92);
  ctx.strokeRect(86, 326, 128, 92);

  // Top ledge
  ctx.fillStyle = '#69472a';
  ctx.fillRect(78, 318, 144, 14);
  ctx.strokeRect(78, 318, 144, 14);

  // Open tower logbook on right side of shelf
  ctx.fillStyle = '#ebdcb9';
  ctx.beginPath();
  ctx.moveTo(154, 318);
  ctx.lineTo(208, 318);
  ctx.lineTo(212, 306);
  ctx.lineTo(158, 306);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#533920';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Glowing Amber Oil Flask (visible until collected!)
  if (!state.flags.oilCollected) {
    const pulse = 0.75 + Math.sin(t * 3.4) * 0.25;
    const glow = ctx.createRadialGradient(124, 298, 4, 124, 298, 36);
    glow.addColorStop(0, `rgba(255, 204, 92, ${0.7 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 190, 70, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(84, 260, 80, 74);

    ctx.fillStyle = '#ffbf3f';
    ctx.strokeStyle = '#fff0bc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(118, 282);
    ctx.lineTo(130, 282);
    ctx.lineTo(130, 290);
    ctx.quadraticCurveTo(142, 296, 138, 310);
    ctx.quadraticCurveTo(134, 318, 124, 318);
    ctx.quadraticCurveTo(114, 318, 110, 310);
    ctx.quadraticCurveTo(106, 296, 118, 290);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#7b4922';
    ctx.fillRect(120, 275, 8, 7);
  }
  ctx.restore();
}

function drawCopperBurner(ctx, state, t) {
  const lit = state.flags.burnerLit;
  ctx.save();

  // Iron claw feet
  ctx.fillStyle = '#18222a';
  ctx.fillRect(326, 396, 16, 26);
  ctx.fillRect(422, 396, 16, 26);

  // Hammered copper stove drum
  const bodyGrad = ctx.createLinearGradient(316, 286, 448, 404);
  if (lit) {
    bodyGrad.addColorStop(0, '#e89548');
    bodyGrad.addColorStop(0.5, '#b65e26');
    bodyGrad.addColorStop(1, '#632e13');
  } else {
    bodyGrad.addColorStop(0, '#6a838c');
    bodyGrad.addColorStop(0.5, '#465d68');
    bodyGrad.addColorStop(1, '#283842');
  }
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#14191e';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(318, 286, 128, 116, 18);
  ctx.fill();
  ctx.stroke();

  // Brass pressure gauge on top
  ctx.fillStyle = '#d4a142';
  ctx.beginPath();
  ctx.arc(352, 282, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f5ead1';
  ctx.beginPath();
  ctx.arc(352, 282, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? '#c43b1d' : '#2a5a6e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(352, 282);
  ctx.lineTo(352 + (lit ? 7 : -6), 282 + (lit ? -4 : 4));
  ctx.stroke();

  // Firebox grate window
  ctx.fillStyle = lit ? '#ffad33' : '#0e1922';
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(342, 320, 80, 56, 10);
  ctx.fill();
  ctx.stroke();

  if (lit) {
    // Roaring warm golden flame glow + flickering tongues
    const flameGlow = ctx.createRadialGradient(382, 348, 10, 382, 348, 125);
    flameGlow.addColorStop(0, 'rgba(255, 224, 128, 0.72)');
    flameGlow.addColorStop(0.45, 'rgba(240, 134, 42, 0.34)');
    flameGlow.addColorStop(1, 'rgba(240, 110, 24, 0)');
    ctx.fillStyle = flameGlow;
    ctx.fillRect(256, 230, 250, 220);

    for (let i = 0; i < 3; i++) {
      const fx = 360 + i * 22;
      const fh = 26 + Math.sin(t * 11 + i * 2.1) * 7;
      ctx.fillStyle = i === 1 ? '#fff4be' : '#ffcf5c';
      ctx.beginPath();
      ctx.moveTo(fx - 12, 374);
      ctx.quadraticCurveTo(fx - 4, 374 - fh, fx, 374 - fh - 10);
      ctx.quadraticCurveTo(fx + 6, 374 - fh, fx + 12, 374);
      ctx.closePath();
      ctx.fill();
    }

    // Rising embers
    ctx.fillStyle = '#ffe294';
    for (let e = 0; e < 6; e++) {
      const progress = (t * 0.9 + e * 0.17) % 1;
      const ex = 366 + Math.sin(t * 4 + e * 3) * 20;
      const ey = 324 - progress * 72;
      ctx.globalAlpha = 1 - progress;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    // Sea-frost rime covering cold burner
    ctx.strokeStyle = 'rgba(154, 228, 245, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(324, 304);
    ctx.lineTo(354, 314);
    ctx.lineTo(338, 334);
    ctx.moveTo(438, 312);
    ctx.lineTo(414, 326);
    ctx.lineTo(434, 344);
    ctx.stroke();
  }

  // Iron firebox bars
  ctx.strokeStyle = '#241812';
  ctx.lineWidth = 3;
  for (const bx of [362, 382, 402]) {
    ctx.beginPath();
    ctx.moveTo(bx, 322);
    ctx.lineTo(bx, 375);
    ctx.stroke();
  }
  ctx.restore();
}

function drawChimeLock(ctx, state, t) {
  const thawed = state.flags.burnerLit;
  const unlocked = state.flags.chimeUnlocked;
  ctx.save();

  // Stone acoustic plinth
  ctx.fillStyle = '#2b3d48';
  ctx.strokeStyle = '#0e1720';
  ctx.lineWidth = 2.4;
  ctx.fillRect(772, 346, 128, 74);
  ctx.strokeRect(772, 346, 128, 74);

  // Ornate brass chime-organ housing
  const brassGrad = ctx.createLinearGradient(776, 260, 896, 352);
  if (unlocked) {
    brassGrad.addColorStop(0, '#ffe399');
    brassGrad.addColorStop(0.5, '#d49a38');
    brassGrad.addColorStop(1, '#7c5216');
  } else if (thawed) {
    brassGrad.addColorStop(0, '#f0c46c');
    brassGrad.addColorStop(0.5, '#b88232');
    brassGrad.addColorStop(1, '#684517');
  } else {
    brassGrad.addColorStop(0, '#8cc8d6');
    brassGrad.addColorStop(0.5, '#54808e');
    brassGrad.addColorStop(1, '#2d4b58');
  }

  ctx.fillStyle = brassGrad;
  ctx.strokeStyle = '#18140d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(778, 266, 116, 86, 14);
  ctx.fill();
  ctx.stroke();

  // Three harmonic resonance bells on top
  for (let i = 0; i < 3; i++) {
    const bx = 804 + i * 32;
    const bh = i === 1 ? 30 : 22;
    ctx.fillStyle = unlocked ? '#ffe7a3' : thawed ? '#d8a447' : '#7eb6c4';
    ctx.fillRect(bx - 7, 266 - bh, 14, bh);
    ctx.strokeRect(bx - 7, 266 - bh, 14, bh);
  }

  // Central acoustic reed vent
  ctx.fillStyle = unlocked ? '#7ce2b0' : thawed ? '#261a0d' : '#bfeef8';
  ctx.beginPath();
  ctx.arc(836, 310, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1b140c';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  if (!thawed) {
    // Thick sea-frost icicles sealing the acoustic vent
    ctx.fillStyle = 'rgba(186, 240, 252, 0.9)';
    ctx.beginPath();
    ctx.moveTo(816, 294);
    ctx.lineTo(824, 326);
    ctx.lineTo(836, 304);
    ctx.lineTo(846, 330);
    ctx.lineTo(856, 294);
    ctx.closePath();
    ctx.fill();
  } else if (unlocked) {
    // Soft mint-gold harmonic ring pulsing when unlocked
    const ring = 22 + Math.sin(t * 4) * 5;
    ctx.strokeStyle = 'rgba(124, 226, 176, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(836, 310, ring, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Rising thaw steam wisps once burner is lit
    ctx.strokeStyle = 'rgba(255, 232, 186, 0.52)';
    ctx.lineWidth = 2;
    for (let s = 0; s < 3; s++) {
      const sy = 286 - ((t * 28 + s * 14) % 34);
      ctx.beginPath();
      ctx.arc(822 + s * 14, sy, 4, 0, Math.PI);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawChartDesk(ctx, state, t) {
  ctx.save();
  // Slanted navigator's chart desk on far-right
  ctx.fillStyle = '#4e331f';
  ctx.strokeStyle = '#1a1008';
  ctx.lineWidth = 2.4;
  ctx.fillRect(1042, 334, 156, 86);
  ctx.strokeRect(1042, 334, 156, 86);

  ctx.fillStyle = '#6c482b';
  ctx.beginPath();
  ctx.moveTo(1034, 334);
  ctx.lineTo(1206, 334);
  ctx.lineTo(1196, 316);
  ctx.lineTo(1044, 316);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rolled parchment reef chart
  ctx.fillStyle = '#efe2c2';
  ctx.fillRect(1062, 312, 114, 16);
  ctx.strokeStyle = '#5e4426';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(1062, 312, 114, 16);

  // Gleaming Brass Reed sitting on the chart until collected!
  if (!state.flags.reedCollected) {
    const pulse = 0.75 + Math.sin(t * 3.8 + 1) * 0.25;
    const glow = ctx.createRadialGradient(1118, 306, 4, 1118, 306, 38);
    glow.addColorStop(0, `rgba(255, 224, 130, ${0.72 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(1078, 270, 82, 70);

    ctx.save();
    ctx.translate(1118, 308);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#f2c154';
    ctx.strokeStyle = '#fff0c4';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-22, -4);
    ctx.lineTo(12, -5);
    ctx.lineTo(22, -10);
    ctx.lineTo(22, 10);
    ctx.lineTo(12, 5);
    ctx.lineTo(-22, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawTransientEffects(ctx, state) {
  for (const fx of state.effects) {
    const p = fx.age / fx.duration;
    if (p >= 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - p;
    if (fx.kind === 'ripple') {
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3 * (1 - p) + 1;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, 16 + p * 86, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'walk') {
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(fx.x, fx.y, 10 + p * 24, 4 + p * 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = fx.color;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + p * 0.8;
        const dist = 10 + p * 44;
        ctx.beginPath();
        ctx.arc(fx.x + Math.cos(ang) * dist, fx.y + Math.sin(ang) * dist, 3.2 * (1 - p), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

function drawHotspotAffordances(ctx, state, t) {
  const activeId = state.pointer.hoveredHotspotId || state.pointer.keyboardFocusId;
  const pulse = 0.55 + Math.sin(t * 3.4) * 0.45;

  for (const spot of HOTSPOTS) {
    const isHovered = activeId === spot.id;
    const usable = spot.isUsable(state);
    const solved = spot.isSolved(state);

    // Clear usable glow & dashed brass/gold affordance outline on interactive hotspots
    if (usable || isHovered) {
      const { x, y, w, h } = spot.rect;
      ctx.save();
      ctx.strokeStyle = isHovered
        ? '#ffe594'
        : spot.kind === 'npc'
          ? `rgba(145, 224, 238, ${0.42 + pulse * 0.25})`
          : `rgba(255, 207, 110, ${0.42 + pulse * 0.34})`;
      ctx.lineWidth = isHovered ? 3 : 2;
      ctx.setLineDash(isHovered ? [] : [8, 6]);
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 14);
      ctx.stroke();
      ctx.setLineDash([]);

      if (isHovered) {
        ctx.fillStyle = 'rgba(255, 214, 122, 0.11)';
        ctx.fill();
      }
      ctx.restore();
    }

    // Floating legible pill label for every hotspot (crisp even at thumbnail size!)
    const showLabel = usable || isHovered || spot.kind === 'puzzle' || spot.kind === 'focal' || spot.kind === 'npc';
    if (!showLabel) continue;

    const ax = spot.labelAnchor.x;
    const ay = spot.labelAnchor.y;
    const prefix = solved && spot.kind !== 'npc' ? '✓ ' : usable ? '◆ ' : '• ';
    const text = `${prefix}${spot.label}`;

    ctx.save();
    ctx.font = isHovered ? '700 14px "Trebuchet MS", sans-serif' : '700 13px "Trebuchet MS", sans-serif';
    const textW = ctx.measureText(text).width;
    const pillW = textW + 22;
    const pillH = 26;
    const px = Math.max(10, Math.min(STAGE_WIDTH - pillW - 10, ax - pillW / 2));
    const py = Math.max(8, ay - pillH / 2);

    ctx.fillStyle = isHovered
      ? 'rgba(24, 44, 58, 0.96)'
      : solved && spot.kind !== 'npc'
        ? 'rgba(13, 34, 34, 0.88)'
        : 'rgba(10, 21, 31, 0.9)';
    ctx.strokeStyle = isHovered
      ? '#ffe48f'
      : solved && spot.kind !== 'npc'
        ? '#7ce2b0'
        : usable
          ? 'rgba(242, 193, 84, 0.82)'
          : 'rgba(139, 212, 230, 0.4)';
    ctx.lineWidth = isHovered ? 2.2 : 1.5;

    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 999);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isHovered
      ? '#fff6db'
      : solved && spot.kind !== 'npc'
        ? '#aef0cf'
        : '#f7e9cc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, px + pillW / 2, py + pillH / 2 + 0.5);
    ctx.restore();
  }
}

function drawAmbientVignette(ctx, warmLight) {
  const vig = ctx.createRadialGradient(
    STAGE_WIDTH * 0.5,
    STAGE_HEIGHT * 0.46,
    STAGE_WIDTH * 0.28,
    STAGE_WIDTH * 0.5,
    STAGE_HEIGHT * 0.5,
    STAGE_WIDTH * 0.64,
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, warmLight > 0.8 ? 'rgba(6, 16, 24, 0.28)' : 'rgba(4, 10, 16, 0.48)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
}

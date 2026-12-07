// Painterly coastal gouache HTML5 2D Canvas renderer for The Saltglass Beacon.
// Features offscreen paper-grain texture, dry-brush storm vista, sculpted props, and diegetic rim-glow affordances.

import { HOTSPOTS } from './scene-data.js';
import { STAGE_HEIGHT, STAGE_WIDTH } from './state.js';
import { drawKeeperOren, drawNira } from './characters.js';

// Deterministic seeded generator so painterly brush strokes & grain never flicker
function makePrng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const RAIN_DROPS = (() => {
  const rand = makePrng(4091);
  return Array.from({ length: 88 }, () => ({
    x: rand() * STAGE_WIDTH,
    y: rand() * 340,
    len: 14 + rand() * 18,
    speed: 260 + rand() * 210,
    alpha: 0.14 + rand() * 0.18,
  }));
})();

const GLASS_DROPLETS = (() => {
  const rand = makePrng(7717);
  return Array.from({ length: 64 }, () => ({
    x: 24 + rand() * (STAGE_WIDTH - 48),
    y: 38 + rand() * 288,
    r: 1.2 + rand() * 2.1,
    streak: 4 + rand() * 11,
  }));
})();

const SKY_BRUSHES = (() => {
  const rand = makePrng(1913);
  return Array.from({ length: 42 }, () => ({
    x: rand() * STAGE_WIDTH,
    y: 20 + rand() * 195,
    rx: 55 + rand() * 110,
    ry: 10 + rand() * 22,
    rot: (rand() - 0.5) * 0.25,
    tone: rand(),
  }));
})();

const FLOOR_CRACKS = [
  [
    [136, 424],
    [164, 444],
    [154, 472],
    [182, 504],
  ],
  [
    [462, 418],
    [488, 439],
    [474, 464],
  ],
  [
    [712, 452],
    [746, 472],
    [734, 512],
  ],
  [
    [1048, 428],
    [1082, 454],
    [1116, 466],
    [1140, 496],
  ],
];

let gouacheGrainCanvas = null;
function getGouacheGrainCanvas() {
  if (gouacheGrainCanvas) return gouacheGrainCanvas;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const rand = makePrng(9001);
  // Subtle cold-press watercolor paper grain & dry-brush fibers
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const bright = rand() > 0.5;
    g.fillStyle = bright ? 'rgba(255, 246, 224, 0.055)' : 'rgba(6, 14, 22, 0.065)';
    g.fillRect(x, y, 1 + rand() * 2.4, 1 + rand() * 1.4);
  }
  for (let i = 0; i < 160; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 10 + rand() * 26;
    g.fillStyle = rand() > 0.5 ? 'rgba(240, 228, 198, 0.03)' : 'rgba(10, 22, 34, 0.035)';
    g.fillRect(x, y, w, 1.5);
  }
  gouacheGrainCanvas = c;
  return c;
}

export function renderScene(ctx, state) {
  const t = state.time;
  const warmLight = state.flags.beaconLit ? 1.0 : state.flags.burnerLit ? 0.58 : 0.1;
  const activeId = state.pointer.hoveredHotspotId || state.pointer.keyboardFocusId;

  ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

  drawStormWindowBackdrop(ctx, state, t, warmLight);
  drawTowerArchitecture(ctx, t, warmLight);
  drawConduitPipes(ctx, state, t);
  drawBeaconCrown(ctx, state, t, activeId === 'beacon_crown');
  drawOilShelf(ctx, state, t, activeId === 'oil_shelf');
  drawCopperBurner(ctx, state, t, activeId === 'copper_burner');
  drawChimeLock(ctx, state, t, activeId === 'chime_lock');
  drawChartDesk(ctx, state, t, activeId === 'chart_desk');

  // Depth-sorted characters with diegetic hover highlight for Keeper Oren
  const orenHovered = activeId === 'keeper_oren';
  if (state.player.y < 446) {
    drawNira(ctx, state.player, t, warmLight);
    drawKeeperOren(ctx, state, t, warmLight, orenHovered);
  } else {
    drawKeeperOren(ctx, state, t, warmLight, orenHovered);
    drawNira(ctx, state.player, t, warmLight);
  }

  drawTransientEffects(ctx, state);
  drawGouacheSurfacePass(ctx, warmLight);
  drawDiegeticGlintsAndLabels(ctx, state, t, activeId);
  drawAmbientVignette(ctx, warmLight);
}

function drawStormWindowBackdrop(ctx, state, t, warmLight) {
  const lit = state.flags.beaconLit;

  // Deep coastal dusk sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 355);
  if (lit) {
    sky.addColorStop(0, '#0e2438');
    sky.addColorStop(0.45, '#1d465b');
    sky.addColorStop(0.85, '#346670');
    sky.addColorStop(1, '#204552');
  } else {
    sky.addColorStop(0, '#06111c');
    sky.addColorStop(0.45, '#102638');
    sky.addColorStop(0.82, '#1a3b4d');
    sky.addColorStop(1, '#122a38');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_WIDTH, 360);

  // Dry-brush painterly storm sky washes
  ctx.save();
  for (const b of SKY_BRUSHES) {
    ctx.save();
    ctx.translate(b.x + Math.sin(t * 0.08 + b.y) * 8, b.y);
    ctx.rotate(b.rot);
    ctx.fillStyle =
      b.tone > 0.62
        ? lit
          ? 'rgba(130, 198, 206, 0.09)'
          : 'rgba(92, 152, 174, 0.075)'
        : 'rgba(6, 15, 24, 0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Moonlit break in storm clouds (upper-left)
  const moonGlow = ctx.createRadialGradient(236, 82, 8, 236, 82, 165);
  moonGlow.addColorStop(0, 'rgba(232, 248, 255, 0.42)');
  moonGlow.addColorStop(0.35, 'rgba(154, 212, 230, 0.18)');
  moonGlow.addColorStop(1, 'rgba(16, 38, 56, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(50, 0, 380, 250);

  // Billowing storm clouds with silver-teal moonlit rims
  const cloudBanks = [
    { x: 175, y: 92, rx: 148, ry: 30, rim: true },
    { x: 430, y: 66, rx: 185, ry: 36, rim: true },
    { x: 865, y: 78, rx: 196, ry: 38, rim: true },
    { x: 1120, y: 94, rx: 155, ry: 32, rim: false },
  ];
  for (const band of cloudBanks) {
    const cx = band.x + Math.sin(t * 0.11 + band.y) * 10;
    ctx.fillStyle = 'rgba(10, 22, 34, 0.52)';
    ctx.beginPath();
    ctx.ellipse(cx, band.y, band.rx, band.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    if (band.rim) {
      ctx.strokeStyle = lit ? 'rgba(255, 226, 162, 0.34)' : 'rgba(166, 224, 242, 0.28)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(cx, band.y - 3, band.rx * 0.88, band.ry * 0.84, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
  }

  // Far misty headland silhouette (atmospheric depth layer)
  ctx.fillStyle = lit ? 'rgba(24, 58, 72, 0.72)' : 'rgba(14, 34, 48, 0.75)';
  ctx.beginPath();
  ctx.moveTo(0, 246);
  ctx.lineTo(145, 212);
  ctx.lineTo(255, 224);
  ctx.lineTo(350, 246);
  ctx.lineTo(930, 246);
  ctx.lineTo(1042, 218);
  ctx.lineTo(1168, 202);
  ctx.lineTo(STAGE_WIDTH, 226);
  ctx.lineTo(STAGE_WIDTH, 255);
  ctx.lineTo(0, 255);
  ctx.closePath();
  ctx.fill();

  // Near jagged Shoalkeep basalt headland cliffs with moonlight/beacon ridge edge
  ctx.fillStyle = lit ? '#112936' : '#081622';
  ctx.beginPath();
  ctx.moveTo(0, 250);
  ctx.lineTo(54, 206);
  ctx.lineTo(98, 218);
  ctx.lineTo(136, 194);
  ctx.lineTo(188, 228);
  ctx.lineTo(222, 250);
  ctx.lineTo(1058, 250);
  ctx.lineTo(1098, 218);
  ctx.lineTo(1148, 190);
  ctx.lineTo(1196, 214);
  ctx.lineTo(1248, 198);
  ctx.lineTo(STAGE_WIDTH, 248);
  ctx.lineTo(STAGE_WIDTH, 260);
  ctx.lineTo(0, 260);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = lit ? 'rgba(255, 214, 128, 0.42)' : 'rgba(148, 212, 232, 0.25)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(54, 206);
  ctx.lineTo(98, 218);
  ctx.lineTo(136, 194);
  ctx.lineTo(188, 228);
  ctx.moveTo(1098, 218);
  ctx.lineTo(1148, 190);
  ctx.lineTo(1196, 214);
  ctx.stroke();

  // Churning stormy ocean horizon with painted swells & whitecaps
  const seaGrad = ctx.createLinearGradient(0, 246, 0, 355);
  seaGrad.addColorStop(0, lit ? '#184454' : '#0b2232');
  seaGrad.addColorStop(0.55, lit ? '#133544' : '#091b28');
  seaGrad.addColorStop(1, '#07141e');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, 246, STAGE_WIDTH, 114);

  for (let row = 0; row < 5; row++) {
    const wy = 256 + row * 19;
    // Deep swell shadow
    ctx.strokeStyle = 'rgba(4, 12, 20, 0.42)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let x = 0; x <= STAGE_WIDTH; x += 22) {
      const y = wy + Math.sin(x * 0.02 + t * (1.3 + row * 0.22) + row * 1.4) * (3 + row * 0.7);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Foaming whitecaps & golden beacon reflections on crests
    for (let cx = 28 + row * 41; cx < STAGE_WIDTH - 20; cx += 118) {
      const cy = wy - 2 + Math.sin(cx * 0.02 + t * (1.3 + row * 0.22) + row * 1.4) * (3 + row * 0.7);
      ctx.strokeStyle = lit
        ? cx > 200 && cx < 1080
          ? 'rgba(255, 228, 152, 0.52)'
          : 'rgba(182, 232, 240, 0.36)'
        : 'rgba(168, 224, 238, 0.3)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy + 1);
      ctx.quadraticCurveTo(cx, cy - 3.5, cx + 16, cy + 1);
      ctx.stroke();
    }
  }

  // Fuller coastal trading ketches with hulls, twin masts, billowing gaff sails, and lanterns
  const ships = [
    { x: 256, y: 266, scale: 1.0, dir: 1 },
    { x: 446, y: 255, scale: 0.78, dir: 1 },
    { x: 856, y: 258, scale: 0.82, dir: -1 },
    { x: 1020, y: 268, scale: 1.04, dir: -1 },
  ];
  for (const ship of ships) {
    const bob = Math.sin(t * 1.9 + ship.x * 0.03) * 2.2;
    const tilt = Math.sin(t * 1.5 + ship.x) * 0.04;
    ctx.save();
    ctx.translate(ship.x, ship.y + bob);
    ctx.rotate(tilt);
    ctx.scale(ship.scale * ship.dir, ship.scale);

    // Hull silhouette
    ctx.fillStyle = lit ? '#162834' : '#08131d';
    ctx.beginPath();
    ctx.moveTo(-26, -2);
    ctx.quadraticCurveTo(0, 3, 28, -4);
    ctx.lineTo(20, 8);
    ctx.lineTo(-20, 8);
    ctx.closePath();
    ctx.fill();

    // Billowing main & mizzen gaff sails
    ctx.fillStyle = lit ? 'rgba(242, 220, 174, 0.68)' : 'rgba(120, 158, 174, 0.34)';
    ctx.beginPath();
    ctx.moveTo(-4, -30);
    ctx.quadraticCurveTo(14, -18, 10, -4);
    ctx.lineTo(-4, -4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-14, -22);
    ctx.quadraticCurveTo(-2, -14, -6, -4);
    ctx.lineTo(-15, -4);
    ctx.closePath();
    ctx.fill();

    // Masts & bowsprit
    ctx.strokeStyle = lit ? '#40535e' : '#0f202e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-4, -33);
    ctx.moveTo(-15, 0);
    ctx.lineTo(-15, -24);
    ctx.moveTo(22, -2);
    ctx.lineTo(34, -8);
    ctx.stroke();

    // Golden highlight on hull & warm deck lantern when beacon illuminates the fleet
    if (lit) {
      ctx.strokeStyle = 'rgba(255, 226, 146, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-24, -2);
      ctx.quadraticCurveTo(0, 2, 26, -4);
      ctx.stroke();
    }
    ctx.fillStyle = lit ? '#fff0a8' : 'rgba(255, 198, 114, 0.78)';
    ctx.beginPath();
    ctx.arc(8, -6, lit ? 3.2 : 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Blazing Saltglass Beacon volumetric sweeping ocean beam (when lit!)
  if (lit) {
    ctx.save();
    const sweep = Math.sin(t * 0.72) * 26;
    const beamLeft = ctx.createLinearGradient(640, 148, 0, 185 + sweep);
    beamLeft.addColorStop(0, 'rgba(255, 246, 194, 0.86)');
    beamLeft.addColorStop(0.35, 'rgba(255, 212, 118, 0.42)');
    beamLeft.addColorStop(0.75, 'rgba(130, 224, 206, 0.16)');
    beamLeft.addColorStop(1, 'rgba(124, 226, 200, 0.02)');
    ctx.fillStyle = beamLeft;
    ctx.beginPath();
    ctx.moveTo(612, 116);
    ctx.lineTo(0, 56 + sweep);
    ctx.lineTo(0, 294 + sweep);
    ctx.lineTo(612, 184);
    ctx.closePath();
    ctx.fill();

    const beamRight = ctx.createLinearGradient(640, 148, STAGE_WIDTH, 185 - sweep);
    beamRight.addColorStop(0, 'rgba(255, 246, 194, 0.86)');
    beamRight.addColorStop(0.35, 'rgba(255, 212, 118, 0.42)');
    beamRight.addColorStop(0.75, 'rgba(130, 224, 206, 0.16)');
    beamRight.addColorStop(1, 'rgba(124, 226, 200, 0.02)');
    ctx.fillStyle = beamRight;
    ctx.beginPath();
    ctx.moveTo(668, 116);
    ctx.lineTo(STAGE_WIDTH, 56 - sweep);
    ctx.lineTo(STAGE_WIDTH, 294 - sweep);
    ctx.lineTo(668, 184);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Slanted storm rain streaks outside the observatory glass
  ctx.lineWidth = 1.3;
  for (const drop of RAIN_DROPS) {
    const ry = (drop.y + t * drop.speed) % 340;
    const rx = (drop.x - t * 72 + STAGE_WIDTH * 10) % STAGE_WIDTH;
    ctx.strokeStyle = `rgba(186, 228, 242, ${drop.alpha})`;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5.5, ry + drop.len);
    ctx.stroke();
  }

  // Subtle condensation beads & wet rivulets clinging to the window glass
  ctx.fillStyle = 'rgba(202, 236, 248, 0.2)';
  ctx.strokeStyle = 'rgba(182, 224, 238, 0.14)';
  ctx.lineWidth = 1;
  for (const d of GLASS_DROPLETS) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - 1, d.y - d.streak);
    ctx.stroke();
  }

  // Warm ambient bounce on sky & glass when burner or beacon is lit
  if (warmLight > 0.3) {
    const bounce = ctx.createRadialGradient(640, 196, 20, 640, 210, 560);
    bounce.addColorStop(0, `rgba(255, 204, 108, ${warmLight * 0.24})`);
    bounce.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = bounce;
    ctx.fillRect(0, 0, STAGE_WIDTH, 380);
  }
}

function drawTowerArchitecture(ctx, t, warmLight) {
  // Arched iron-mullioned observatory window bays with stone voussoir arches
  const pillars = [62, 294, 520, 760, 986, 1218];
  ctx.strokeStyle = '#15242f';
  ctx.lineWidth = 10;
  for (let i = 0; i < pillars.length - 1; i++) {
    const mid = (pillars[i] + pillars[i + 1]) / 2;
    const rad = (pillars[i + 1] - pillars[i]) / 2;
    ctx.beginPath();
    ctx.arc(mid, 92, rad, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(130, 180, 196, 0.14)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(mid, 94, rad - 5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.strokeStyle = '#15242f';
    ctx.lineWidth = 10;
  }

  // Riveted iron window mullions
  for (const px of pillars) {
    ctx.fillStyle = '#15232e';
    ctx.fillRect(px - 7, 0, 14, 344);
    ctx.fillStyle = warmLight > 0.45 ? 'rgba(244, 198, 124, 0.22)' : 'rgba(143, 195, 208, 0.16)';
    ctx.fillRect(px + 3, 0, 2.5, 344);
    ctx.fillStyle = '#2d404d';
    for (let ry = 46; ry < 330; ry += 56) {
      ctx.beginPath();
      ctx.arc(px, ry, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Horizontal window transom bar
  ctx.fillStyle = '#15232e';
  ctx.fillRect(0, 184, STAGE_WIDTH, 7);
  ctx.fillStyle = 'rgba(148, 202, 218, 0.16)';
  ctx.fillRect(0, 184, STAGE_WIDTH, 1.8);

  // Upper iron dome cornice
  ctx.fillStyle = '#0d1a24';
  ctx.fillRect(0, 0, STAGE_WIDTH, 25);
  ctx.fillStyle = '#8b6a35';
  ctx.fillRect(0, 24, STAGE_WIDTH, 3);

  // Waist-high carved ashlar stone parapet wall
  const wallGrad = ctx.createLinearGradient(0, 344, 0, 412);
  wallGrad.addColorStop(0, warmLight > 0.45 ? '#3b4e57' : '#263946');
  wallGrad.addColorStop(1, '#14212b');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 344, STAGE_WIDTH, 68);

  // Individual painted stone block tonal variation
  for (let row = 0; row < 2; row++) {
    const sy = 345 + row * 33;
    const offset = row * 46;
    for (let x = -46 + offset; x < STAGE_WIDTH; x += 92) {
      const shade = ((x * 13 + row * 7) % 19) / 19;
      ctx.fillStyle = shade > 0.5 ? 'rgba(255, 242, 212, 0.045)' : 'rgba(6, 13, 20, 0.14)';
      ctx.fillRect(x + 2, sy + 2, 88, 29);
    }
  }

  ctx.strokeStyle = 'rgba(7, 15, 22, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 378);
  ctx.lineTo(STAGE_WIDTH, 378);
  for (let x = 44; x < STAGE_WIDTH; x += 92) {
    ctx.moveTo(x, 344);
    ctx.lineTo(x, 378);
    ctx.moveTo(x + 46, 378);
    ctx.lineTo(x + 46, 412);
  }
  ctx.stroke();

  // Timber & hammered brass sill ledge
  ctx.fillStyle = '#5c4024';
  ctx.fillRect(0, 335, STAGE_WIDTH, 10);
  ctx.fillStyle = '#c4964c';
  ctx.fillRect(0, 343, STAGE_WIDTH, 3);

  // Twin hanging brass bulkhead oil-sconces casting warm pools
  for (const sx of [62, 1218]) {
    const glow = ctx.createRadialGradient(sx, 208, 4, sx, 208, 92);
    glow.addColorStop(0, `rgba(255, 210, 118, ${0.46 + Math.sin(t * 5 + sx) * 0.04})`);
    glow.addColorStop(0.5, 'rgba(240, 160, 62, 0.16)');
    glow.addColorStop(1, 'rgba(255, 180, 72, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 92, 116, 184, 184);

    ctx.fillStyle = '#9c712d';
    ctx.fillRect(sx - 7, 190, 14, 6);
    ctx.fillStyle = '#ffe59c';
    ctx.beginPath();
    ctx.roundRect(sx - 7, 196, 14, 19, 4);
    ctx.fill();
    ctx.strokeStyle = '#3c2710';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // Flagstone lantern-room floor
  const floorGrad = ctx.createLinearGradient(0, 412, 0, STAGE_HEIGHT);
  floorGrad.addColorStop(0, warmLight > 0.45 ? '#31424b' : '#1b2b36');
  floorGrad.addColorStop(0.55, warmLight > 0.45 ? '#22313b' : '#15222c');
  floorGrad.addColorStop(1, '#0e1820');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 412, STAGE_WIDTH, STAGE_HEIGHT - 412);

  // Perspective flagstone seams
  ctx.strokeStyle = 'rgba(7, 15, 22, 0.58)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 446);
  ctx.lineTo(STAGE_WIDTH, 446);
  ctx.moveTo(0, 490);
  ctx.lineTo(STAGE_WIDTH, 490);
  for (let x = -120; x <= STAGE_WIDTH + 120; x += 130) {
    ctx.moveTo(x, 412);
    ctx.lineTo(640 + (x - 640) * 1.24, STAGE_HEIGHT);
  }
  ctx.stroke();

  // Weathered flagstone cracks & wet specular highlights
  ctx.strokeStyle = 'rgba(6, 12, 18, 0.65)';
  ctx.lineWidth = 1.4;
  for (const crack of FLOOR_CRACKS) {
    ctx.beginPath();
    crack.forEach(([cx, cy], idx) => {
      if (idx === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
  }

  // Soft damp sheen pools along the wet flagstones
  const sheenSpots = [
    { x: 210, y: 468, rx: 68, ry: 12 },
    { x: 640, y: 472, rx: 112, ry: 16 },
    { x: 960, y: 478, rx: 82, ry: 13 },
  ];
  for (const s of sheenSpots) {
    const sheen = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, s.rx);
    sheen.addColorStop(0, warmLight > 0.5 ? 'rgba(255, 218, 138, 0.14)' : 'rgba(138, 206, 226, 0.1)');
    sheen.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.rx, s.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm puddle of hearth light beneath the lit Copper Burner
  if (warmLight > 0.3) {
    const pool = ctx.createRadialGradient(386, 452, 16, 386, 452, 260);
    pool.addColorStop(0, `rgba(255, 186, 82, ${0.3 + Math.sin(t * 7) * 0.03})`);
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
  ctx.strokeStyle = '#141f27';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(386, 270);
  ctx.lineTo(386, 222);
  ctx.lineTo(808, 222);
  ctx.lineTo(808, 264);
  ctx.stroke();

  ctx.strokeStyle = lit ? '#c97832' : '#53737c';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(386, 270);
  ctx.lineTo(386, 222);
  ctx.lineTo(808, 222);
  ctx.lineTo(808, 264);
  ctx.stroke();

  // Metallic specular ridge
  ctx.strokeStyle = lit ? '#ffd382' : '#a2d7e6';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(384, 268);
  ctx.lineTo(384, 220);
  ctx.lineTo(806, 220);
  ctx.lineTo(806, 262);
  ctx.stroke();

  // Brass coupling collars along pipe joints
  ctx.fillStyle = lit ? '#e4a644' : '#6f929e';
  for (const [jx, jy] of [
    [455, 213],
    [540, 213],
    [734, 213],
  ]) {
    ctx.fillRect(jx, jy, 10, 18);
    ctx.strokeStyle = '#161b20';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(jx, jy, 10, 18);
  }

  // Hanging crystalline icicles when cold; rising warm heat pulses when lit
  if (!lit) {
    ctx.fillStyle = 'rgba(180, 236, 250, 0.88)';
    for (const fx of [424, 488, 522, 704, 766]) {
      ctx.beginPath();
      ctx.moveTo(fx - 4, 228);
      ctx.lineTo(fx + 4, 228);
      ctx.lineTo(fx, 241 + (fx % 5));
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(255, 226, 146, 0.85)';
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.55 + i * 0.25) % 1;
      const px = 386 + p * 422;
      ctx.beginPath();
      ctx.arc(px, 222, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Brass mechanical linkage from Chime Lock up to Beacon Crown shutter
  ctx.strokeStyle = unlocked ? '#f4c762' : '#5f737d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(836, 254);
  ctx.lineTo(836, 198);
  ctx.lineTo(724, 198);
  ctx.stroke();
  ctx.restore();
}

function drawGear(ctx, x, y, r, teeth, angle, fill, stroke) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rad = i % 2 === 0 ? r + 3.5 : r - 1;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#13202a';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBeaconCrown(ctx, state, t, isHovered) {
  const cx = 640;
  const cy = 152;
  const unlocked = state.flags.chimeUnlocked;
  const lit = state.flags.beaconLit;
  const pulse = 0.55 + Math.sin(t * 3.1) * 0.45;
  const gearSpin = lit ? t * 1.1 : unlocked ? t * 0.35 : 0;

  ctx.save();

  // Subtle diegetic aura halo when hovered or unlocked
  if (isHovered || (unlocked && !lit)) {
    const aura = ctx.createRadialGradient(cx, cy, 42, cx, cy, 138);
    aura.addColorStop(0, isHovered ? 'rgba(255, 224, 132, 0.32)' : `rgba(255, 210, 118, ${0.14 + pulse * 0.1})`);
    aura.addColorStop(1, 'rgba(255, 207, 110, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(cx - 140, 14, 280, 260);
  }

  // Fluted cast-iron central pedestal column with bolted base plinth
  const colGrad = ctx.createLinearGradient(cx - 56, 240, cx + 56, 424);
  colGrad.addColorStop(0, '#374c5a');
  colGrad.addColorStop(0.42, '#213340');
  colGrad.addColorStop(0.82, '#142029');
  colGrad.addColorStop(1, '#263844');
  ctx.fillStyle = colGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 50, 244);
  ctx.lineTo(cx + 50, 244);
  ctx.lineTo(cx + 56, 418);
  ctx.lineTo(cx - 56, 418);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#091118';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Fluted vertical cast-iron grooves
  for (const fx of [-36, -20, 20, 36]) {
    ctx.strokeStyle = 'rgba(8, 15, 22, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + fx, 254);
    ctx.lineTo(cx + fx * 1.06, 408);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(164, 212, 228, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + fx + 2.5, 254);
    ctx.lineTo(cx + fx * 1.06 + 2.5, 408);
    ctx.stroke();
  }

  // Heavy stepped base plinth
  ctx.fillStyle = '#1b2934';
  ctx.fillRect(cx - 66, 410, 132, 14);
  ctx.strokeStyle = '#091118';
  ctx.strokeRect(cx - 66, 410, 132, 14);

  // Recessed arched clockwork gear bay inside pedestal
  ctx.fillStyle = '#0b141c';
  ctx.beginPath();
  ctx.roundRect(cx - 32, 294, 64, 96, [24, 24, 6, 6]);
  ctx.fill();
  ctx.strokeStyle = unlocked ? '#d9a441' : '#5d7380';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Interlocking brass clockwork gears
  drawGear(ctx, cx - 10, 326, 15, 9, gearSpin, unlocked ? '#d8a13e' : '#73858e', '#24180a');
  drawGear(ctx, cx + 12, 352, 12, 8, -gearSpin * 1.2 + 0.3, unlocked ? '#c48a2c' : '#5e707a', '#24180a');

  // Brass shutter release lever on pedestal front
  ctx.strokeStyle = unlocked ? '#ffe08a' : '#8da2ad';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 354);
  ctx.lineTo(cx + (lit ? 26 : -22), lit ? 330 : 368);
  ctx.stroke();
  ctx.fillStyle = unlocked ? '#ffe79e' : '#9eb2bd';
  ctx.beginPath();
  ctx.arc(cx + (lit ? 26 : -22), lit ? 330 : 368, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#221507';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Curved iron catwalk gallery rail beneath Fresnel cage
  ctx.fillStyle = '#8b6327';
  ctx.fillRect(cx - 96, 228, 192, 17);
  ctx.strokeStyle = '#201408';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 96, 228, 192, 17);
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 94, 214);
  ctx.lineTo(cx + 94, 214);
  for (let rx = -88; rx <= 88; rx += 22) {
    ctx.moveTo(cx + rx, 214);
    ctx.lineTo(cx + rx, 228);
  }
  ctx.stroke();

  // Ornate verdigris-copper cupola dome + spire finial
  const domeGrad = ctx.createLinearGradient(cx - 92, 32, cx + 92, 74);
  domeGrad.addColorStop(0, '#5a8789');
  domeGrad.addColorStop(0.45, '#35575d');
  domeGrad.addColorStop(1, '#1d343b');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 96, 74);
  ctx.quadraticCurveTo(cx, 12, cx + 96, 74);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = isHovered ? '#ffe594' : '#d4a142';
  ctx.lineWidth = isHovered ? 3.2 : 2.6;
  ctx.stroke();

  // Finial spire & weather ball
  ctx.strokeStyle = '#e8ba5e';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(cx, 18);
  ctx.lineTo(cx, 44);
  ctx.stroke();
  ctx.fillStyle = '#ffe18f';
  ctx.beginPath();
  ctx.arc(cx, 28, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Arched filigree Saltglass Fresnel crystal drum housing
  ctx.fillStyle = lit ? '#fff8d6' : '#132a38';
  ctx.beginPath();
  ctx.roundRect(cx - 80, 74, 160, 154, 18);
  ctx.fill();

  // Multifaceted Fresnel dioptric crystal glass rings (visible & reflective even while dark!)
  if (lit) {
    const core = ctx.createRadialGradient(cx, cy, 8, cx, cy, 90);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.36, '#ffea9e');
    core.addColorStop(0.72, '#f5a631');
    core.addColorStop(1, 'rgba(92, 208, 198, 0.4)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, 72 + Math.sin(t * 5) * 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Moonlight glass reflection on dark Fresnel prism facets
    const darkLens = ctx.createRadialGradient(cx - 20, cy - 22, 6, cx, cy, 78);
    darkLens.addColorStop(0, 'rgba(154, 224, 240, 0.34)');
    darkLens.addColorStop(0.6, 'rgba(42, 92, 114, 0.28)');
    darkLens.addColorStop(1, 'rgba(10, 24, 34, 0.9)');
    ctx.fillStyle = darkLens;
    ctx.beginPath();
    ctx.roundRect(cx - 76, 78, 152, 146, 14);
    ctx.fill();
  }

  // Concentric dioptric prism rings & diagonal glass facets
  for (const r of [20, 38, 56, 70]) {
    ctx.strokeStyle = lit ? 'rgba(255, 255, 255, 0.8)' : 'rgba(148, 218, 236, 0.42)';
    ctx.lineWidth = lit ? 2.8 : 2.1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = lit ? 'rgba(255, 255, 255, 0.45)' : 'rgba(170, 232, 246, 0.24)';
  ctx.lineWidth = 1.5;
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 20, cy + Math.sin(ang) * 20);
    ctx.lineTo(cx + Math.cos(ang) * 70, cy + Math.sin(ang) * 70);
    ctx.stroke();
  }

  // Heavy riveted storm-shutter doors (partially reveal prism facets even when closed via central viewing slit!)
  if (!lit) {
    const gap = unlocked ? 48 : 16;
    const leftGrad = ctx.createLinearGradient(cx - 76, 78, cx - gap, 226);
    leftGrad.addColorStop(0, '#314654');
    leftGrad.addColorStop(1, '#1b2b36');
    ctx.fillStyle = leftGrad;
    ctx.strokeStyle = '#0d1720';
    ctx.lineWidth = 2.2;
    ctx.fillRect(cx - 76, 78, 76 - gap, 148);
    ctx.strokeRect(cx - 76, 78, 76 - gap, 148);

    const rightGrad = ctx.createLinearGradient(cx + gap, 78, cx + 76, 226);
    rightGrad.addColorStop(0, '#1e2f3c');
    rightGrad.addColorStop(1, '#121f29');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(cx + gap, 78, 76 - gap, 148);
    ctx.strokeRect(cx + gap, 78, 76 - gap, 148);

    // Brass shutter rivets & diagonal bracing
    ctx.fillStyle = '#c89b4b';
    for (const ry of [94, 152, 208]) {
      ctx.beginPath();
      ctx.arc(cx - 64, ry, 2.5, 0, Math.PI * 2);
      ctx.arc(cx + 64, ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (unlocked) {
      const peek = ctx.createRadialGradient(cx, cy, 4, cx, cy, 56);
      peek.addColorStop(0, 'rgba(255, 228, 138, 0.85)');
      peek.addColorStop(1, 'rgba(255, 207, 110, 0)');
      ctx.fillStyle = peek;
      ctx.fillRect(cx - 50, 80, 100, 144);
    }
  }

  // Arched filigree iron lantern cage frame + contour-hugging rim lighting
  ctx.strokeStyle = isHovered
    ? '#ffe99e'
    : !lit
      ? unlocked
        ? `rgba(255, 214, 118, ${0.72 + pulse * 0.25})`
        : 'rgba(176, 228, 244, 0.72)'
      : '#f2c154';
  ctx.lineWidth = isHovered ? 4 : 3;
  ctx.beginPath();
  ctx.roundRect(cx - 80, 74, 160, 154, 18);
  ctx.stroke();

  // Faint moonlight edge highlight along left side of unlit tower (reads clearly at thumbnail size!)
  if (!lit) {
    ctx.strokeStyle = isHovered ? '#fff2be' : 'rgba(192, 238, 252, 0.68)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 94, 73);
    ctx.quadraticCurveTo(cx - 38, 36, cx - 2, 43);
    ctx.moveTo(cx - 80, 86);
    ctx.lineTo(cx - 80, 218);
    ctx.moveTo(cx - 50, 246);
    ctx.lineTo(cx - 56, 412);
    ctx.stroke();
  }

  // Arched filigree struts across the top of the cage (separate paths so no diagonal chord draws)
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx - 40, 96, 36, Math.PI, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 40, 96, 36, Math.PI * 1.15, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawOilShelf(ctx, state, t, isHovered) {
  const pulse = 0.55 + Math.sin(t * 3.4) * 0.45;
  ctx.save();

  // Soft diegetic rim glow when oil still waits or when hovered
  if (!state.flags.oilCollected || isHovered) {
    const aura = ctx.createRadialGradient(148, 332, 16, 148, 332, 92);
    aura.addColorStop(0, isHovered ? 'rgba(255, 222, 128, 0.28)' : `rgba(255, 204, 96, ${0.14 + pulse * 0.1})`);
    aura.addColorStop(1, 'rgba(255, 190, 70, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(56, 240, 184, 184);
  }

  // Tiered rustic wooden supply rack (back panel + two open shelves + diagonal side braces)
  ctx.fillStyle = '#332013';
  ctx.strokeStyle = isHovered ? '#ffe594' : '#180e07';
  ctx.lineWidth = isHovered ? 2.8 : 2.2;
  ctx.fillRect(84, 286, 130, 134);
  ctx.strokeRect(84, 286, 130, 134);

  // Side posts
  ctx.fillStyle = '#5a3b22';
  ctx.fillRect(80, 282, 12, 140);
  ctx.fillRect(206, 282, 12, 140);
  ctx.strokeStyle = '#1b1109';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(80, 282, 12, 140);
  ctx.strokeRect(206, 282, 12, 140);

  // Three tiered timber planks with painted wood grain
  for (const sy of [316, 366, 408]) {
    ctx.fillStyle = '#6c4729';
    ctx.fillRect(76, sy, 146, 11);
    ctx.strokeStyle = '#1b1109';
    ctx.strokeRect(76, sy, 146, 11);
    ctx.fillStyle = 'rgba(255, 224, 172, 0.14)';
    ctx.fillRect(78, sy + 1, 142, 2.5);
  }

  // Middle shelf: spare sea-glass & emerald-tinted oil bottles
  const spareBottles = [
    { x: 102, h: 26, w: 12, color: '#3b7c82' },
    { x: 120, h: 32, w: 13, color: '#4f8c6c' },
    { x: 139, h: 22, w: 11, color: '#6b538a' },
  ];
  for (const b of spareBottles) {
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.roundRect(b.x, 366 - b.h, b.w, b.h, [4, 4, 2, 2]);
    ctx.fill();
    ctx.strokeStyle = '#162026';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(b.x + 2.5, 366 - b.h + 4, 2, b.h - 9);
    ctx.fillStyle = '#8b572a';
    ctx.fillRect(b.x + 3, 366 - b.h - 4, b.w - 6, 4);
  }

  // Lower-right middle shelf: coiled hemp nautical rope
  ctx.strokeStyle = '#b9965c';
  ctx.lineWidth = 4.5;
  for (const r of [14, 10, 6]) {
    ctx.beginPath();
    ctx.ellipse(180, 354, r, r * 0.65, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5c4420';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(180, 354, 16, 10.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Top ledge right: open tower logbook with crimson ribbon bookmark
  ctx.fillStyle = '#f0e2c0';
  ctx.beginPath();
  ctx.moveTo(150, 316);
  ctx.lineTo(206, 316);
  ctx.lineTo(211, 302);
  ctx.lineTo(155, 302);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4f361e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#b53a2d';
  ctx.fillRect(178, 304, 3, 17);

  // Glowing Amber Oil Flask on top-left shelf (visible until collected!)
  if (!state.flags.oilCollected) {
    const glow = ctx.createRadialGradient(118, 296, 4, 118, 296, 38);
    glow.addColorStop(0, `rgba(255, 206, 94, ${0.78 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 190, 70, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(78, 258, 82, 74);

    ctx.fillStyle = '#ffbf3f';
    ctx.strokeStyle = '#fff2c2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(112, 280);
    ctx.lineTo(124, 280);
    ctx.lineTo(124, 288);
    ctx.quadraticCurveTo(136, 294, 132, 308);
    ctx.quadraticCurveTo(128, 316, 118, 316);
    ctx.quadraticCurveTo(108, 316, 104, 308);
    ctx.quadraticCurveTo(100, 294, 112, 288);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7b4922';
    ctx.fillRect(114, 273, 8, 7);
  }
  ctx.restore();
}

function drawCopperBurner(ctx, state, t, isHovered) {
  const lit = state.flags.burnerLit;
  const pulse = 0.55 + Math.sin(t * 3.5) * 0.45;
  ctx.save();

  // Diegetic warm rim glow when usable or hovered
  if (!lit || isHovered) {
    const aura = ctx.createRadialGradient(382, 344, 24, 382, 344, 108);
    aura.addColorStop(0, isHovered ? 'rgba(255, 224, 134, 0.34)' : `rgba(255, 200, 96, ${0.14 + pulse * 0.1})`);
    aura.addColorStop(1, 'rgba(255, 180, 68, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(274, 236, 216, 212);
  }

  // Curved cast-iron claw tripod legs + ash tray
  ctx.fillStyle = '#182129';
  ctx.strokeStyle = '#090e13';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(324, 396);
  ctx.quadraticCurveTo(316, 412, 310, 422);
  ctx.lineTo(334, 422);
  ctx.lineTo(342, 396);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(440, 396);
  ctx.quadraticCurveTo(448, 412, 454, 422);
  ctx.lineTo(430, 422);
  ctx.lineTo(422, 396);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lower iron ash pan
  ctx.fillStyle = '#202b34';
  ctx.fillRect(334, 398, 96, 10);
  ctx.strokeRect(334, 398, 96, 10);

  // Tapered hammered-copper cylindrical boiler body
  const bodyGrad = ctx.createLinearGradient(316, 294, 448, 400);
  if (lit) {
    bodyGrad.addColorStop(0, '#f0a254');
    bodyGrad.addColorStop(0.45, '#c26328');
    bodyGrad.addColorStop(1, '#632c10');
  } else {
    bodyGrad.addColorStop(0, '#7c969e');
    bodyGrad.addColorStop(0.45, '#4b646f');
    bodyGrad.addColorStop(1, '#263640');
  }
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(326, 298);
  ctx.lineTo(438, 298);
  ctx.lineTo(448, 398);
  ctx.lineTo(316, 398);
  ctx.closePath();
  ctx.fill();

  // Riveted domed copper hood + flue collar
  const hoodGrad = ctx.createLinearGradient(324, 266, 440, 300);
  if (lit) {
    hoodGrad.addColorStop(0, '#f4b56a');
    hoodGrad.addColorStop(0.6, '#b85b22');
    hoodGrad.addColorStop(1, '#6c3112');
  } else {
    hoodGrad.addColorStop(0, '#8ca8b2');
    hoodGrad.addColorStop(0.6, '#4f6a75');
    hoodGrad.addColorStop(1, '#2a3c47');
  }
  ctx.fillStyle = hoodGrad;
  ctx.beginPath();
  ctx.moveTo(322, 300);
  ctx.quadraticCurveTo(382, 250, 442, 300);
  ctx.closePath();
  ctx.fill();

  // Contour-hugging silhouette rim highlight (diegetic hover/usable affordance!)
  ctx.strokeStyle = isHovered
    ? '#ffe99e'
    : !lit
      ? `rgba(255, 212, 120, ${0.62 + pulse * 0.32})`
      : '#24140b';
  ctx.lineWidth = isHovered ? 3.5 : 2.5;
  ctx.beginPath();
  ctx.moveTo(316, 398);
  ctx.lineTo(326, 298);
  ctx.quadraticCurveTo(382, 252, 438, 298);
  ctx.lineTo(448, 398);
  ctx.closePath();
  ctx.stroke();

  // Hammered brass boiler straps & rivets
  ctx.fillStyle = lit ? '#e8b354' : '#7b949e';
  ctx.fillRect(324, 298, 116, 7);
  ctx.fillRect(318, 386, 128, 7);
  ctx.fillStyle = '#ffe29c';
  for (let rx = 332; rx <= 434; rx += 20) {
    ctx.beginPath();
    ctx.arc(rx, 301.5, 1.8, 0, Math.PI * 2);
    ctx.arc(rx, 389.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brass pressure gauge on hood left
  ctx.fillStyle = '#d4a142';
  ctx.strokeStyle = '#24160a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(342, 276, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f6ebd4';
  ctx.beginPath();
  ctx.arc(342, 276, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? '#c43b1d' : '#2a5a6e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(342, 276);
  ctx.lineTo(342 + (lit ? 6.5 : -6), 276 + (lit ? -4 : 4));
  ctx.stroke();

  // Arched cast-iron firebox grate door
  ctx.fillStyle = lit ? '#ff9f24' : '#0c161e';
  ctx.beginPath();
  ctx.moveTo(344, 378);
  ctx.lineTo(344, 336);
  ctx.quadraticCurveTo(382, 308, 420, 336);
  ctx.lineTo(420, 378);
  ctx.closePath();
  ctx.fill();

  if (lit) {
    // Roaring multi-tone flames & warm radiant hearth glow
    const flameGlow = ctx.createRadialGradient(382, 352, 10, 382, 352, 134);
    flameGlow.addColorStop(0, 'rgba(255, 228, 132, 0.78)');
    flameGlow.addColorStop(0.42, 'rgba(244, 134, 42, 0.36)');
    flameGlow.addColorStop(1, 'rgba(240, 110, 24, 0)');
    ctx.fillStyle = flameGlow;
    ctx.fillRect(248, 224, 268, 240);

    // Outer deep orange flame layer
    for (let i = 0; i < 3; i++) {
      const fx = 360 + i * 22;
      const fh = 30 + Math.sin(t * 10.5 + i * 1.9) * 8;
      ctx.fillStyle = '#f06a1d';
      ctx.beginPath();
      ctx.moveTo(fx - 13, 377);
      ctx.quadraticCurveTo(fx - 5, 377 - fh, fx, 377 - fh - 12);
      ctx.quadraticCurveTo(fx + 6, 377 - fh, fx + 13, 377);
      ctx.closePath();
      ctx.fill();
    }
    // Inner bright gold-white core tongues
    for (let i = 0; i < 3; i++) {
      const fx = 362 + i * 20;
      const fh = 22 + Math.sin(t * 13 + i * 2.4) * 6;
      ctx.fillStyle = i === 1 ? '#fff8cc' : '#ffda6b';
      ctx.beginPath();
      ctx.moveTo(fx - 8, 377);
      ctx.quadraticCurveTo(fx - 2, 377 - fh, fx, 377 - fh - 7);
      ctx.quadraticCurveTo(fx + 3, 377 - fh, fx + 8, 377);
      ctx.closePath();
      ctx.fill();
    }

    // Rising glowing embers
    ctx.fillStyle = '#ffe79c';
    for (let e = 0; e < 7; e++) {
      const p = (t * 0.92 + e * 0.14) % 1;
      const ex = 364 + Math.sin(t * 4.2 + e * 3) * 22;
      const ey = 328 - p * 76;
      ctx.globalAlpha = 1 - p;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    // Sea-frost crystal rime across cold copper stove
    ctx.fillStyle = 'rgba(176, 236, 250, 0.78)';
    ctx.beginPath();
    ctx.moveTo(324, 308);
    ctx.lineTo(352, 316);
    ctx.lineTo(334, 332);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(442, 312);
    ctx.lineTo(416, 326);
    ctx.lineTo(436, 344);
    ctx.closePath();
    ctx.fill();
  }

  // Arched cast-iron grate frame, vertical curved bars, and latch handle
  ctx.strokeStyle = '#20150f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(344, 378);
  ctx.lineTo(344, 336);
  ctx.quadraticCurveTo(382, 308, 420, 336);
  ctx.lineTo(420, 378);
  ctx.closePath();
  ctx.stroke();

  for (const bx of [362, 382, 402]) {
    ctx.beginPath();
    ctx.moveTo(bx, 324);
    ctx.lineTo(bx, 378);
    ctx.stroke();
  }
  ctx.fillStyle = '#d4a142';
  ctx.beginPath();
  ctx.arc(426, 356, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawChimeLock(ctx, state, t, isHovered) {
  const thawed = state.flags.burnerLit;
  const unlocked = state.flags.chimeUnlocked;
  const pulse = 0.55 + Math.sin(t * 3.3 + 0.8) * 0.45;
  ctx.save();

  // Diegetic golden rim aura when usable or hovered
  if (!unlocked || isHovered) {
    const aura = ctx.createRadialGradient(836, 306, 20, 836, 306, 102);
    aura.addColorStop(
      0,
      isHovered
        ? 'rgba(255, 224, 134, 0.34)'
        : thawed
          ? `rgba(255, 208, 108, ${0.18 + pulse * 0.12})`
          : `rgba(154, 224, 240, ${0.12 + pulse * 0.08})`,
    );
    aura.addColorStop(1, 'rgba(255, 200, 96, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(734, 206, 204, 204);
  }

  // Carved stone acoustic plinth with beveled cornice
  const plinthGrad = ctx.createLinearGradient(768, 348, 904, 422);
  plinthGrad.addColorStop(0, '#364b57');
  plinthGrad.addColorStop(1, '#1c2b35');
  ctx.fillStyle = plinthGrad;
  ctx.fillRect(772, 352, 128, 70);
  ctx.strokeStyle = '#0d161e';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(772, 352, 128, 70);
  ctx.fillStyle = '#475e6b';
  ctx.fillRect(764, 344, 144, 11);
  ctx.strokeRect(764, 344, 144, 11);

  // Five tiered flared brass resonator horns / organ pipes rising above housing
  const horns = [
    { x: 794, h: 20, w: 8 },
    { x: 814, h: 28, w: 9 },
    { x: 836, h: 36, w: 11 },
    { x: 858, h: 28, w: 9 },
    { x: 878, h: 20, w: 8 },
  ];
  for (const h of horns) {
    const hornGrad = ctx.createLinearGradient(h.x - h.w, 268 - h.h, h.x + h.w, 268);
    if (unlocked) {
      hornGrad.addColorStop(0, '#fff0b2');
      hornGrad.addColorStop(1, '#b87d24');
    } else if (thawed) {
      hornGrad.addColorStop(0, '#f2c56c');
      hornGrad.addColorStop(1, '#8c5d1c');
    } else {
      hornGrad.addColorStop(0, '#9bd4e2');
      hornGrad.addColorStop(1, '#446a78');
    }
    ctx.fillStyle = hornGrad;
    ctx.strokeStyle = isHovered ? '#ffe99e' : '#1b140c';
    ctx.lineWidth = isHovered ? 2.2 : 1.6;
    ctx.beginPath();
    ctx.moveTo(h.x - h.w * 0.55, 268);
    ctx.lineTo(h.x - h.w * 0.55, 268 - h.h + 7);
    ctx.lineTo(h.x - h.w * 0.9, 268 - h.h);
    ctx.lineTo(h.x + h.w * 0.9, 268 - h.h);
    ctx.lineTo(h.x + h.w * 0.55, 268 - h.h + 7);
    ctx.lineTo(h.x + h.w * 0.55, 268);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Tapered brass wind-organ housing with beveled side flanges
  const brassGrad = ctx.createLinearGradient(776, 264, 896, 348);
  if (unlocked) {
    brassGrad.addColorStop(0, '#ffe49c');
    brassGrad.addColorStop(0.5, '#d49a38');
    brassGrad.addColorStop(1, '#784e14');
  } else if (thawed) {
    brassGrad.addColorStop(0, '#f2c66e');
    brassGrad.addColorStop(0.5, '#ba8230');
    brassGrad.addColorStop(1, '#664215');
  } else {
    brassGrad.addColorStop(0, '#92cedb');
    brassGrad.addColorStop(0.5, '#558290');
    brassGrad.addColorStop(1, '#2b4956');
  }
  ctx.fillStyle = brassGrad;
  ctx.beginPath();
  ctx.moveTo(784, 266);
  ctx.lineTo(888, 266);
  ctx.lineTo(898, 344);
  ctx.lineTo(774, 344);
  ctx.closePath();
  ctx.fill();

  // Contour-hugging silhouette rim highlight (no dashed box!)
  ctx.strokeStyle = isHovered
    ? '#ffe99e'
    : !unlocked
      ? thawed
        ? `rgba(255, 218, 128, ${0.7 + pulse * 0.28})`
        : `rgba(176, 234, 248, ${0.58 + pulse * 0.3})`
      : '#261a0c';
  ctx.lineWidth = isHovered ? 3.5 : 2.5;
  ctx.stroke();

  // Side flange rivets
  ctx.fillStyle = thawed ? '#ffe59c' : '#c6eef8';
  for (const ry of [280, 306, 332]) {
    ctx.beginPath();
    ctx.arc(788, ry, 2, 0, Math.PI * 2);
    ctx.arc(884, ry, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Engraved tuning dial ring with tick marks & B-flat glyph
  ctx.strokeStyle = unlocked ? '#fff4c8' : thawed ? '#4a2f0e' : '#264450';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(836, 308, 25, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(836 + Math.cos(a) * 21, 308 + Math.sin(a) * 21);
    ctx.lineTo(836 + Math.cos(a) * 25, 308 + Math.sin(a) * 25);
    ctx.stroke();
  }

  // Central acoustic reed aperture
  ctx.fillStyle = unlocked ? '#7ce2b0' : thawed ? '#21160b' : '#c2f0fa';
  ctx.beginPath();
  ctx.arc(836, 308, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1b140c';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Small B-flat glyph etched above dial
  ctx.fillStyle = thawed ? '#35200a' : '#183440';
  ctx.font = '700 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('B♭', 836, 279);

  if (!thawed) {
    // Jagged icy blue frost crystal clusters gripping the aperture & horns
    ctx.fillStyle = 'rgba(196, 244, 255, 0.9)';
    ctx.beginPath();
    ctx.moveTo(816, 294);
    ctx.lineTo(824, 328);
    ctx.lineTo(834, 308);
    ctx.lineTo(844, 332);
    ctx.lineTo(855, 296);
    ctx.lineTo(844, 290);
    ctx.lineTo(834, 301);
    ctx.lineTo(824, 289);
    ctx.closePath();
    ctx.fill();

    // Icicles hanging from organ horns
    ctx.fillStyle = 'rgba(176, 234, 250, 0.85)';
    for (const ix of [794, 836, 878]) {
      ctx.beginPath();
      ctx.moveTo(ix - 4, 266);
      ctx.lineTo(ix + 4, 266);
      ctx.lineTo(ix, 279);
      ctx.closePath();
      ctx.fill();
    }
  } else if (unlocked) {
    const ring = 22 + Math.sin(t * 4.2) * 5;
    ctx.strokeStyle = 'rgba(124, 226, 176, 0.88)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(836, 308, ring, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Rising warm thaw steam wisps once Copper Burner melts the frost
    ctx.strokeStyle = 'rgba(255, 236, 194, 0.58)';
    ctx.lineWidth = 2;
    for (let s = 0; s < 4; s++) {
      const p = (t * 0.65 + s * 0.25) % 1;
      const sx = 816 + s * 14 + Math.sin(t * 3 + s) * 4;
      const sy = 294 - p * 44;
      ctx.globalAlpha = (1 - p) * 0.7;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 5, sy - 7, sx - 2, sy - 14);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

function drawChartDesk(ctx, state, t, isHovered) {
  const pulse = 0.55 + Math.sin(t * 3.6 + 1.2) * 0.45;
  ctx.save();

  // Soft warm glow from desk candle & Brass Reed
  const candleGlow = ctx.createRadialGradient(1176, 296, 4, 1176, 296, 62);
  candleGlow.addColorStop(0, `rgba(255, 214, 118, ${0.56 + Math.sin(t * 9) * 0.06})`);
  candleGlow.addColorStop(1, 'rgba(255, 186, 72, 0)');
  ctx.fillStyle = candleGlow;
  ctx.fillRect(1110, 234, 130, 120);

  // Turned wooden legs & cross-stretcher (distinct silhouette from Oil Shelf!)
  ctx.fillStyle = '#472d1a';
  ctx.strokeStyle = '#180e07';
  ctx.lineWidth = 2;
  ctx.fillRect(1050, 344, 12, 76);
  ctx.strokeRect(1050, 344, 12, 76);
  ctx.fillRect(1178, 344, 12, 76);
  ctx.strokeRect(1178, 344, 12, 76);
  ctx.fillStyle = '#5c3c24';
  ctx.fillRect(1062, 392, 116, 8);
  ctx.strokeRect(1062, 392, 116, 8);

  // Under-desk chart cubby drawer with brass pull
  ctx.fillStyle = '#52341e';
  ctx.fillRect(1060, 342, 120, 28);
  ctx.strokeRect(1060, 342, 120, 28);
  ctx.fillStyle = '#e0b052';
  ctx.beginPath();
  ctx.arc(1120, 356, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Angled navigator's drafting desk top
  ctx.fillStyle = '#734d2d';
  ctx.strokeStyle = isHovered ? '#ffe594' : '#1b1008';
  ctx.lineWidth = isHovered ? 2.8 : 2.2;
  ctx.beginPath();
  ctx.moveTo(1036, 344);
  ctx.lineTo(1204, 344);
  ctx.lineTo(1196, 312);
  ctx.lineTo(1046, 312);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Draped unrolled sea chart with inked reef lines & rolled parchment edges
  ctx.fillStyle = '#efe0bc';
  ctx.strokeStyle = '#5d4224';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(1054, 338);
  ctx.lineTo(1152, 338);
  ctx.lineTo(1148, 315);
  ctx.lineTo(1060, 315);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rolled chart scroll ends & tiny reef contour marks
  ctx.fillStyle = '#d9c394';
  ctx.beginPath();
  ctx.ellipse(1056, 326, 5, 12, 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(72, 92, 102, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(1070, 326);
  ctx.quadraticCurveTo(1096, 318, 1138, 330);
  ctx.stroke();

  // Brass drafting dividers / compass resting on the chart
  ctx.strokeStyle = '#e8ba58';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(1074, 320);
  ctx.lineTo(1086, 334);
  ctx.moveTo(1074, 320);
  ctx.lineTo(1066, 334);
  ctx.stroke();
  ctx.fillStyle = '#ffe59c';
  ctx.beginPath();
  ctx.arc(1074, 320, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Small flickering tallow desk candle in brass saucer (right corner)
  ctx.fillStyle = '#c8963e';
  ctx.beginPath();
  ctx.ellipse(1176, 326, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2e8d0';
  ctx.fillRect(1172, 306, 8, 20);
  ctx.fillStyle = '#ffe88a';
  ctx.beginPath();
  ctx.ellipse(1176, 301 + Math.sin(t * 12) * 0.8, 3.2, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gleaming Brass Reed sitting on the sea chart until collected!
  if (!state.flags.reedCollected) {
    const glow = ctx.createRadialGradient(1118, 312, 4, 1118, 312, 38);
    glow.addColorStop(0, `rgba(255, 224, 130, ${0.78 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(1078, 274, 82, 74);

    ctx.save();
    ctx.translate(1118, 314);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#f2c154';
    ctx.strokeStyle = '#fff2c6';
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

function drawGouacheSurfacePass(ctx, warmLight) {
  const tile = getGouacheGrainCanvas();
  const pattern = ctx.createPattern(tile, 'repeat');
  if (!pattern) return;
  ctx.save();
  ctx.globalAlpha = warmLight > 0.7 ? 0.55 : 0.75;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  ctx.restore();
}

function drawSparkleGlint(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff5cc';
  ctx.beginPath();
  ctx.moveTo(0, -scale);
  ctx.quadraticCurveTo(0, 0, scale, 0);
  ctx.quadraticCurveTo(0, 0, 0, scale);
  ctx.quadraticCurveTo(0, 0, -scale, 0);
  ctx.quadraticCurveTo(0, 0, 0, -scale);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawDiegeticGlintsAndLabels(ctx, state, t, activeId) {
  // Subtle animated 4-point brass glint stars on usable brass fittings (diegetic affordances!)
  const glints = [
    { id: 'oil_shelf', x: 118, y: 288, show: !state.flags.oilCollected },
    { id: 'copper_burner', x: 344, y: 274, show: !state.flags.burnerLit },
    { id: 'copper_burner', x: 426, y: 354, show: !state.flags.burnerLit },
    { id: 'chime_lock', x: 836, y: 236, show: !state.flags.chimeUnlocked },
    { id: 'chime_lock', x: 878, y: 252, show: !state.flags.chimeUnlocked },
    { id: 'beacon_crown', x: 640, y: 28, show: !state.flags.beaconLit },
    { id: 'beacon_crown', x: 618, y: 368, show: state.flags.chimeUnlocked && !state.flags.beaconLit },
    { id: 'chart_desk', x: 1122, y: 308, show: !state.flags.reedCollected },
    { id: 'keeper_oren', x: 938, y: 356, show: !state.flags.beaconLit },
  ];
  glints.forEach((g, idx) => {
    if (!g.show) return;
    const wave = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.8 + idx * 1.3), 2);
    drawSparkleGlint(ctx, g.x, g.y, 5.5 + wave * 4.5, 0.45 + wave * 0.5);
  });

  // Crisp legible floating pill labels for ALL 6 hotspots (dim & shrink completed pickup desks so 3 active puzzles dominate!)
  for (const spot of HOTSPOTS) {
    const isHovered = activeId === spot.id;
    const usable = spot.isUsable(state);
    const solved = spot.isSolved(state);
    const mutedDesk = spot.kind === 'pickup' && solved && !isHovered;

    const ax = spot.labelAnchor.x;
    const ay = spot.labelAnchor.y;
    const prefix = solved && spot.kind !== 'npc' ? '✓ ' : usable ? '◆ ' : '• ';
    const text = `${prefix}${spot.label}`;

    ctx.save();
    ctx.font = isHovered
      ? '700 14px "Trebuchet MS", sans-serif'
      : mutedDesk
        ? '600 11.5px "Trebuchet MS", sans-serif'
        : '700 13.5px "Trebuchet MS", sans-serif';
    const textW = ctx.measureText(text).width;
    const pillW = textW + (mutedDesk ? 16 : 22);
    const pillH = mutedDesk ? 21 : 26;
    const px = Math.max(10, Math.min(STAGE_WIDTH - pillW - 10, ax - pillW / 2));
    const py = Math.max(8, ay - pillH / 2);

    ctx.fillStyle = isHovered
      ? 'rgba(24, 44, 58, 0.96)'
      : mutedDesk
        ? 'rgba(10, 22, 28, 0.62)'
        : solved && spot.kind !== 'npc'
          ? 'rgba(13, 34, 34, 0.88)'
          : 'rgba(10, 21, 31, 0.92)';
    ctx.strokeStyle = isHovered
      ? '#ffe48f'
      : mutedDesk
        ? 'rgba(124, 226, 176, 0.34)'
        : solved && spot.kind !== 'npc'
          ? '#7ce2b0'
          : usable
            ? 'rgba(242, 193, 84, 0.88)'
            : 'rgba(139, 212, 230, 0.44)';
    ctx.lineWidth = isHovered ? 2.2 : mutedDesk ? 1.1 : 1.6;

    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 999);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isHovered
      ? '#fff6db'
      : mutedDesk
        ? 'rgba(174, 232, 206, 0.68)'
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
    STAGE_WIDTH * 0.65,
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, warmLight > 0.8 ? 'rgba(6, 16, 24, 0.26)' : 'rgba(4, 10, 16, 0.46)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
}

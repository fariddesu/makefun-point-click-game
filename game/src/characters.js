// Silhouette-first painted character renderer (Nira and Keeper Oren), portraits, and satchel item icons.

export function drawNira(ctx, player, time, warmLight) {
  const { x, y, facing, walking, walkPhase, reachTimer } = player;
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(time * 2.2) * 1.4;
  const stride = walking ? Math.sin(walkPhase) : 0;
  const reach = reachTimer > 0 ? Math.sin((reachTimer / 0.35) * Math.PI) : 0;

  ctx.save();
  ctx.translate(x, y);

  // Soft cast ground shadow
  ctx.fillStyle = 'rgba(4, 10, 16, 0.56)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 30, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(facing, 1);
  ctx.translate(0, -bob);

  // Back leg & sea-boot
  ctx.strokeStyle = '#18242e';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-10 - stride * 12, -4);
  ctx.stroke();

  // Front leg & sea-boot
  ctx.strokeStyle = '#101a22';
  ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.moveTo(6, -34);
  ctx.lineTo(10 + stride * 12, -4);
  ctx.stroke();

  // Boot cuffs
  ctx.fillStyle = '#3c2a1e';
  ctx.fillRect(-16 - stride * 12, -8, 15, 7);
  ctx.fillRect(4 + stride * 12, -8, 16, 7);

  // Storm-gold oilskin raincloak (instantly readable iconic silhouette!)
  const cloakGrad = ctx.createLinearGradient(-26, -108, 28, -24);
  cloakGrad.addColorStop(0, warmLight > 0.4 ? '#ffe082' : '#f2be49');
  cloakGrad.addColorStop(0.55, '#d98f26');
  cloakGrad.addColorStop(1, '#945312');

  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(-14, -104);
  ctx.quadraticCurveTo(10, -108, 17, -96);
  ctx.lineTo(29 + stride * 4, -32);
  ctx.quadraticCurveTo(4, -22, -28 - stride * 5, -34);
  ctx.closePath();
  ctx.fill();

  // Crisp dark painterly outline + warm rim light
  ctx.strokeStyle = '#20140a';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.strokeStyle = warmLight > 0.4 ? 'rgba(255, 241, 189, 0.85)' : 'rgba(153, 224, 242, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -102);
  ctx.quadraticCurveTo(-24, -68, -26 - stride * 4, -36);
  ctx.stroke();

  // Cloak lapel & brass toggle buttons
  ctx.strokeStyle = '#6c3a0d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(6, -96);
  ctx.lineTo(11, -34);
  ctx.stroke();
  ctx.fillStyle = '#ffdf8e';
  for (const by of [-82, -66, -50]) {
    ctx.beginPath();
    ctx.arc(8, by, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Leather cross-body satchel
  ctx.strokeStyle = '#4b2d18';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-9, -98);
  ctx.lineTo(15, -52);
  ctx.stroke();
  ctx.fillStyle = '#653c20';
  ctx.strokeStyle = '#261409';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(6, -56, 20, 17, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e4b457';
  ctx.fillRect(14, -49, 5, 4);

  // Reaching arm (animated when taking or using items)
  ctx.strokeStyle = '#d98f26';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -86);
  ctx.lineTo(18 + reach * 22, -66 - reach * 16);
  ctx.stroke();
  ctx.fillStyle = '#f2c8a2';
  ctx.beginPath();
  ctx.arc(20 + reach * 22, -65 - reach * 16, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Rolled hood collar
  ctx.fillStyle = '#c47b1c';
  ctx.beginPath();
  ctx.ellipse(-2, -102, 16, 8, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#20140a';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Head & expressive profile
  ctx.fillStyle = '#f2c8a2';
  ctx.beginPath();
  ctx.arc(2, -119, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#24160e';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Dark cropped windswept bob hair
  ctx.fillStyle = '#19222b';
  ctx.beginPath();
  ctx.arc(0, -122, 15, Math.PI * 0.88, Math.PI * 2.15);
  ctx.lineTo(14, -116);
  ctx.quadraticCurveTo(4, -124, -4, -112);
  ctx.lineTo(-14, -108);
  ctx.closePath();
  ctx.fill();

  // Eye & warm expression
  ctx.fillStyle = '#141a20';
  ctx.beginPath();
  ctx.arc(8, -119, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6c3e2c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(9, -113, 3.2, 0.1, Math.PI * 0.75);
  ctx.stroke();

  ctx.restore();
}

export function drawKeeperOren(ctx, state, time, warmLight) {
  const x = 978;
  const y = 446;
  const sway = Math.sin(time * 1.6) * 1.8;
  const celebrating = state.flags.beaconLit;
  const talking = state.dialogue.speaker === 'oren' && state.dialogue.pulse > 0.15;
  const gesture = celebrating ? Math.sin(time * 4.5) * 8 : talking ? Math.sin(time * 7) * 4 : 0;

  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  ctx.fillStyle = 'rgba(4, 10, 16, 0.6)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 36, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, sway);

  // Heavy sea-boots
  ctx.fillStyle = '#141c24';
  ctx.fillRect(-18, -24, 14, 24);
  ctx.fillRect(6, -24, 14, 24);

  // Tall broad-shouldered oilskin storm-coat (distinctive tall silhouette!)
  const coatGrad = ctx.createLinearGradient(-34, -142, 34, -16);
  coatGrad.addColorStop(0, warmLight > 0.4 ? '#3f6d6c' : '#2a4c52');
  coatGrad.addColorStop(0.6, '#1c343c');
  coatGrad.addColorStop(1, '#102028');

  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(-22, -138);
  ctx.lineTo(24, -138);
  ctx.lineTo(35, -18);
  ctx.quadraticCurveTo(0, -10, -35, -18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#091218';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Warm lantern rim on left side facing room
  ctx.strokeStyle = warmLight > 0.4 ? 'rgba(255, 214, 128, 0.85)' : 'rgba(139, 212, 230, 0.55)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, -136);
  ctx.lineTo(-33, -20);
  ctx.stroke();

  // Wool scarf & brass coat buttons
  ctx.fillStyle = '#a34033';
  ctx.beginPath();
  ctx.roundRect(-18, -139, 36, 14, 6);
  ctx.fill();
  ctx.fillStyle = '#e4b457';
  for (const by of [-112, -92, -72]) {
    ctx.beginPath();
    ctx.arc(-4, by, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Left arm holding brass spyglass (raises it when celebrating or explaining)
  ctx.strokeStyle = '#25434a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -124);
  ctx.lineTo(-36, -92 - gesture);
  ctx.stroke();

  // Brass spyglass
  ctx.save();
  ctx.translate(-38, -92 - gesture);
  ctx.rotate(celebrating ? -0.55 : -0.15);
  ctx.fillStyle = '#d9a441';
  ctx.strokeStyle = '#2b1b0a';
  ctx.lineWidth = 1.8;
  ctx.fillRect(-20, -4, 30, 8);
  ctx.strokeRect(-20, -4, 30, 8);
  ctx.fillStyle = '#ffe599';
  ctx.fillRect(-22, -5, 5, 10);
  ctx.restore();

  // Head & full weathered white beard
  ctx.fillStyle = '#e5b893';
  ctx.beginPath();
  ctx.arc(0, -154, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#22150d';
  ctx.lineWidth = 2;
  ctx.stroke();

  // White beard silhouette
  ctx.fillStyle = '#e6ecee';
  ctx.beginPath();
  ctx.moveTo(-14, -150);
  ctx.quadraticCurveTo(-18, -131, 0, -126);
  ctx.quadraticCurveTo(18, -131, 14, -150);
  ctx.quadraticCurveTo(0, -142, -14, -150);
  ctx.fill();
  ctx.strokeStyle = '#53646d';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Eyes looking toward Nira
  ctx.fillStyle = '#141e24';
  ctx.beginPath();
  ctx.arc(-6, -156, 2.1, 0, Math.PI * 2);
  ctx.arc(3, -156, 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Iconic wide-brimmed yellow-ochre sou'wester hat!
  ctx.fillStyle = '#d1982e';
  ctx.strokeStyle = '#1d1307';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-30, -162);
  ctx.quadraticCurveTo(0, -172, 32, -160);
  ctx.quadraticCurveTo(22, -152, -24, -156);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e2aa3b';
  ctx.beginPath();
  ctx.arc(0, -164, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawSpeakerPortrait(canvas, speaker, mood) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Atmospheric painted backdrop
  const bg = ctx.createRadialGradient(w * 0.35, h * 0.25, 6, w * 0.5, h * 0.5, w * 0.72);
  if (mood === 'joy' || mood === 'warm' || mood === 'excited') {
    bg.addColorStop(0, '#3a5d66');
    bg.addColorStop(1, '#0e1d29');
  } else {
    bg.addColorStop(0, '#224152');
    bg.addColorStop(1, '#0b1621');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  if (speaker === 'oren') {
    // Keeper Oren portrait
    ctx.fillStyle = '#1d3740';
    ctx.beginPath();
    ctx.ellipse(38, 74, 30, 22, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a34033';
    ctx.fillRect(21, 56, 34, 12);

    ctx.fillStyle = '#e5b893';
    ctx.beginPath();
    ctx.arc(38, 39, 17, 0, Math.PI * 2);
    ctx.fill();

    // Beard
    ctx.fillStyle = '#edf3f5';
    ctx.beginPath();
    ctx.moveTo(21, 41);
    ctx.quadraticCurveTo(20, 62, 38, 66);
    ctx.quadraticCurveTo(56, 62, 55, 41);
    ctx.quadraticCurveTo(38, 49, 21, 41);
    ctx.fill();

    // Eyes & eyebrows
    ctx.fillStyle = '#162028';
    ctx.beginPath();
    ctx.arc(32, 37, 2.3, 0, Math.PI * 2);
    ctx.arc(44, 37, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#dde6ea';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(27, 32);
    ctx.lineTo(36, 33);
    ctx.moveTo(40, 33);
    ctx.lineTo(49, 32);
    ctx.stroke();

    // Sou'wester hat
    ctx.fillStyle = '#d99e30';
    ctx.strokeStyle = '#221507';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 28);
    ctx.quadraticCurveTo(38, 17, 66, 28);
    ctx.quadraticCurveTo(54, 34, 18, 33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(38, 25, 16, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Nira portrait
    ctx.fillStyle = '#e09a2c';
    ctx.beginPath();
    ctx.ellipse(38, 76, 29, 24, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c8a2';
    ctx.beginPath();
    ctx.arc(38, 39, 16, 0, Math.PI * 2);
    ctx.fill();

    // Dark bob hair
    ctx.fillStyle = '#19222b';
    ctx.beginPath();
    ctx.arc(38, 36, 18, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(54, 52);
    ctx.lineTo(48, 34);
    ctx.quadraticCurveTo(38, 26, 26, 36);
    ctx.lineTo(22, 52);
    ctx.closePath();
    ctx.fill();

    // Eyes & smile
    ctx.fillStyle = '#151c24';
    ctx.beginPath();
    ctx.arc(33, 39, 2.3, 0, Math.PI * 2);
    ctx.arc(44, 39, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7b4532';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(38.5, 45, 4.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawInventoryIcon(canvas, itemId, isUsed) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (!itemId) {
    ctx.strokeStyle = 'rgba(139, 212, 230, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.setLineDash([]);
    return;
  }

  ctx.save();
  if (isUsed) ctx.globalAlpha = 0.55;

  if (itemId === 'amber_oil') {
    // Glowing Amber Oil Flask
    const glow = ctx.createRadialGradient(24, 28, 3, 24, 28, 20);
    glow.addColorStop(0, 'rgba(255, 207, 110, 0.55)');
    glow.addColorStop(1, 'rgba(255, 207, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Cork stopper
    ctx.fillStyle = '#8b572a';
    ctx.fillRect(20, 6, 8, 6);

    // Glass neck & round flask body
    ctx.fillStyle = '#ffbe42';
    ctx.strokeStyle = '#ffeab0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(19, 12);
    ctx.lineTo(29, 12);
    ctx.lineTo(29, 18);
    ctx.quadraticCurveTo(39, 24, 36, 35);
    ctx.quadraticCurveTo(33, 42, 24, 42);
    ctx.quadraticCurveTo(15, 42, 12, 35);
    ctx.quadraticCurveTo(9, 24, 19, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner amber liquid shimmer
    ctx.fillStyle = '#fff0b8';
    ctx.beginPath();
    ctx.ellipse(20, 29, 3, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'brass_reed') {
    // Gleaming Brass Foghorn Reed
    const glow = ctx.createRadialGradient(24, 24, 2, 24, 24, 20);
    glow.addColorStop(0, 'rgba(228, 180, 87, 0.5)');
    glow.addColorStop(1, 'rgba(228, 180, 87, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.translate(24, 24);
    ctx.rotate(-0.62);

    // Reed body & flared bell
    const grad = ctx.createLinearGradient(-18, -6, 18, 6);
    grad.addColorStop(0, '#ffe399');
    grad.addColorStop(0.5, '#d49a35');
    grad.addColorStop(1, '#8c5d19');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#fff0c4';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-17, -4);
    ctx.lineTo(8, -5);
    ctx.lineTo(17, -11);
    ctx.lineTo(17, 11);
    ctx.lineTo(8, 5);
    ctx.lineTo(-17, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tone vents
    ctx.fillStyle = '#241608';
    for (const vx of [-8, -1, 5]) {
      ctx.beginPath();
      ctx.arc(vx, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

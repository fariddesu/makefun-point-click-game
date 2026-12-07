// Storybook silhouette-first painted characters (Nira and Keeper Oren), expressive portraits, and satchel item icons.

export function drawNira(ctx, player, time, warmLight) {
  const { x, y, facing, walking, walkPhase, reachTimer } = player;
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(time * 2.2) * 1.4;
  const stride = walking ? Math.sin(walkPhase) : 0;
  const reach = reachTimer > 0 ? Math.sin((reachTimer / 0.35) * Math.PI) : 0;

  ctx.save();
  ctx.translate(x, y);

  // Soft cast ground shadow + subtle rim-light bounce underneath
  ctx.fillStyle = 'rgba(4, 10, 16, 0.6)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 31, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(facing, 1);
  ctx.translate(0, -bob);

  // Soft outer rim aura behind Nira so her silhouette reads effortlessly at thumbnail size
  const rimHalo = ctx.createRadialGradient(0, -78, 12, 0, -78, 66);
  rimHalo.addColorStop(0, warmLight > 0.45 ? 'rgba(255, 226, 146, 0.24)' : 'rgba(182, 234, 248, 0.2)');
  rimHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rimHalo;
  ctx.fillRect(-66, -148, 132, 144);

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

  // Leather boot cuffs & sole highlight
  ctx.fillStyle = '#473020';
  ctx.fillRect(-16 - stride * 12, -9, 15, 7);
  ctx.fillRect(4 + stride * 12, -9, 16, 7);

  // Storm-gold oilskin raincloak with sculpted painterly drapery folds
  const cloakGrad = ctx.createLinearGradient(-28, -108, 30, -24);
  cloakGrad.addColorStop(0, warmLight > 0.4 ? '#ffe999' : '#f7ca59');
  cloakGrad.addColorStop(0.5, '#de9328');
  cloakGrad.addColorStop(1, '#8d4c10');

  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(-15, -104);
  ctx.quadraticCurveTo(10, -109, 18, -96);
  ctx.lineTo(30 + stride * 4, -31);
  ctx.quadraticCurveTo(4, -20, -29 - stride * 5, -33);
  ctx.closePath();
  ctx.fill();

  // Sculpted cape fold shadow wedges
  ctx.fillStyle = 'rgba(92, 42, 6, 0.34)';
  ctx.beginPath();
  ctx.moveTo(-8, -96);
  ctx.lineTo(-18 - stride * 3, -32);
  ctx.lineTo(-7 - stride * 2, -29);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(9, -94);
  ctx.lineTo(14 + stride * 2, -27);
  ctx.lineTo(23 + stride * 3, -30);
  ctx.closePath();
  ctx.fill();

  // Rain-wet oilskin specular gleam along shoulder & fold crest
  ctx.strokeStyle = 'rgba(255, 248, 214, 0.48)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, -98);
  ctx.quadraticCurveTo(-11, -66, -12 - stride * 2, -36);
  ctx.stroke();

  // Crisp dark painterly outline
  ctx.strokeStyle = '#1e1208';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-15, -104);
  ctx.quadraticCurveTo(10, -109, 18, -96);
  ctx.lineTo(30 + stride * 4, -31);
  ctx.quadraticCurveTo(4, -20, -29 - stride * 5, -33);
  ctx.closePath();
  ctx.stroke();

  // Bright soft contour rim light (back edge + shoulder + hood — makes Nira pop at thumbnail size!)
  ctx.strokeStyle = warmLight > 0.4 ? 'rgba(255, 246, 198, 0.92)' : 'rgba(210, 244, 255, 0.85)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-15, -102);
  ctx.quadraticCurveTo(-25, -68, -28 - stride * 4, -34);
  ctx.stroke();

  // Cloak lapel & brass toggle buttons
  ctx.strokeStyle = '#68360b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(6, -96);
  ctx.lineTo(11, -32);
  ctx.stroke();
  ctx.fillStyle = '#ffe599';
  for (const by of [-82, -66, -50]) {
    ctx.beginPath();
    ctx.arc(8, by, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stitched leather cross-body satchel
  ctx.strokeStyle = '#4a2b16';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-9, -98);
  ctx.lineTo(16, -52);
  ctx.stroke();
  ctx.fillStyle = '#6c4022';
  ctx.strokeStyle = '#241308';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(6, -56, 21, 18, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#85512c';
  ctx.beginPath();
  ctx.roundRect(6, -56, 21, 8, [4, 4, 2, 2]);
  ctx.fill();
  ctx.fillStyle = '#f0c05e';
  ctx.fillRect(14, -49, 5, 4.5);

  // Reaching arm (animated on pickup/use)
  ctx.strokeStyle = '#de9328';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -86);
  ctx.lineTo(18 + reach * 22, -66 - reach * 16);
  ctx.stroke();
  ctx.fillStyle = '#f3c8a2';
  ctx.beginPath();
  ctx.arc(20 + reach * 22, -65 - reach * 16, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Rolled hood collar with rain-wet rim
  ctx.fillStyle = '#c87e1c';
  ctx.beginPath();
  ctx.ellipse(-2, -102, 16.5, 8.2, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#20140a';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Head with warm cheek shading & nose profile
  ctx.fillStyle = '#f3c8a2';
  ctx.beginPath();
  ctx.arc(2, -119, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(222, 128, 96, 0.24)';
  ctx.beginPath();
  ctx.arc(7, -115, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#24160e';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(2, -119, 14, 0, Math.PI * 2);
  ctx.stroke();

  // Dark cropped windswept bob hair with layered strands & rim sheen
  ctx.fillStyle = '#18212b';
  ctx.beginPath();
  ctx.arc(0, -122, 15.2, Math.PI * 0.86, Math.PI * 2.15);
  ctx.lineTo(14.5, -116);
  ctx.quadraticCurveTo(4, -124, -4, -112);
  ctx.lineTo(-15, -106);
  ctx.quadraticCurveTo(-17, -116, -14, -122);
  ctx.closePath();
  ctx.fill();

  // Fine windswept hair rim highlight
  ctx.strokeStyle = warmLight > 0.4 ? 'rgba(255, 224, 150, 0.65)' : 'rgba(170, 224, 244, 0.62)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-1, -123, 14.2, Math.PI * 1.02, Math.PI * 1.65);
  ctx.stroke();

  // Expressive eye, brow, and warm smile
  ctx.fillStyle = '#141a20';
  ctx.beginPath();
  ctx.arc(8.2, -119, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(8.8, -119.7, 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241812';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(5.5, -123.5);
  ctx.lineTo(11, -123);
  ctx.stroke();
  ctx.strokeStyle = '#75422f';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(9, -113, 3.2, 0.1, Math.PI * 0.75);
  ctx.stroke();

  ctx.restore();
}

export function drawKeeperOren(ctx, state, time, warmLight, isHovered = false) {
  const x = 978;
  const y = 446;
  const sway = Math.sin(time * 1.6) * 1.8;
  const celebrating = state.flags.beaconLit;
  const talking = state.dialogue.speaker === 'oren' && state.dialogue.pulse > 0.15;
  const gesture = celebrating ? Math.sin(time * 4.5) * 8 : talking ? Math.sin(time * 7) * 4 : 0;
  const pulse = 0.55 + Math.sin(time * 3.1 + 2.1) * 0.45;

  ctx.save();
  ctx.translate(x, y);

  // Soft diegetic aura halo when hovered (no wireframe box!)
  if (isHovered) {
    const aura = ctx.createRadialGradient(0, -96, 16, 0, -96, 94);
    aura.addColorStop(0, 'rgba(255, 224, 134, 0.3)');
    aura.addColorStop(1, 'rgba(255, 207, 110, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(-94, -194, 188, 204);
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(4, 10, 16, 0.62)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 37, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, sway);

  // Heavy sea-boots
  ctx.fillStyle = '#131b23';
  ctx.fillRect(-18, -24, 14, 24);
  ctx.fillRect(6, -24, 14, 24);

  // Tall broad-shouldered oilskin storm-coat with sculpted folds
  const coatGrad = ctx.createLinearGradient(-36, -142, 36, -16);
  coatGrad.addColorStop(0, warmLight > 0.4 ? '#457674' : '#2d5259');
  coatGrad.addColorStop(0.55, '#1d363f');
  coatGrad.addColorStop(1, '#0e1d25');

  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(-23, -138);
  ctx.lineTo(24, -138);
  ctx.lineTo(36, -18);
  ctx.quadraticCurveTo(0, -9, -36, -18);
  ctx.closePath();
  ctx.fill();

  // Sculpted storm-coat folds & lapel shadow
  ctx.fillStyle = 'rgba(8, 18, 24, 0.36)';
  ctx.beginPath();
  ctx.moveTo(8, -136);
  ctx.lineTo(24, -17);
  ctx.lineTo(12, -14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -124);
  ctx.lineTo(-22, -16);
  ctx.lineTo(-12, -14);
  ctx.closePath();
  ctx.fill();

  // Crisp coat contour + contour-hugging golden/sea-rim highlight (diegetic affordance!)
  ctx.strokeStyle = isHovered ? '#ffe99e' : '#091218';
  ctx.lineWidth = isHovered ? 3.2 : 2.5;
  ctx.beginPath();
  ctx.moveTo(-23, -138);
  ctx.lineTo(24, -138);
  ctx.lineTo(36, -18);
  ctx.quadraticCurveTo(0, -9, -36, -18);
  ctx.closePath();
  ctx.stroke();

  // Soft rain-wet rim light along left side facing the beacon & burner
  ctx.strokeStyle = isHovered
    ? '#fff2be'
    : warmLight > 0.4
      ? 'rgba(255, 224, 138, 0.9)'
      : `rgba(176, 232, 246, ${0.58 + pulse * 0.25})`;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-23, -136);
  ctx.lineTo(-35, -19);
  ctx.stroke();

  // Knitted crimson wool scarf with draped tail
  ctx.fillStyle = '#a83e30';
  ctx.beginPath();
  ctx.roundRect(-19, -140, 38, 14, 6);
  ctx.fill();
  ctx.fillStyle = '#8b2f23';
  ctx.fillRect(-14, -129, 10, 22);
  ctx.strokeStyle = '#38120c';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-14, -129, 10, 22);

  // Brass coat buttons
  ctx.fillStyle = '#ecc060';
  for (const by of [-112, -92, -72]) {
    ctx.beginPath();
    ctx.arc(-4, by, 2.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Left arm holding gleaming brass spyglass
  ctx.strokeStyle = '#25444c';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -124);
  ctx.lineTo(-37, -92 - gesture);
  ctx.stroke();

  ctx.save();
  ctx.translate(-39, -92 - gesture);
  ctx.rotate(celebrating ? -0.55 : -0.15);
  const spyGrad = ctx.createLinearGradient(-22, -5, 10, 5);
  spyGrad.addColorStop(0, '#ffe89c');
  spyGrad.addColorStop(0.5, '#d49a35');
  spyGrad.addColorStop(1, '#7c5114');
  ctx.fillStyle = spyGrad;
  ctx.strokeStyle = '#261808';
  ctx.lineWidth = 1.8;
  ctx.fillRect(-20, -4.2, 30, 8.4);
  ctx.strokeRect(-20, -4.2, 30, 8.4);
  ctx.fillStyle = '#fff2be';
  ctx.fillRect(-22, -5.2, 5, 10.4);
  ctx.restore();

  // Head with warm weathered complexion & nose bridge
  ctx.fillStyle = '#e6b68f';
  ctx.beginPath();
  ctx.arc(0, -154, 15.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(196, 110, 82, 0.25)';
  ctx.beginPath();
  ctx.arc(-6, -151, 3.8, 0, Math.PI * 2);
  ctx.arc(6, -151, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#22150d';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(0, -154, 15.2, 0, Math.PI * 2);
  ctx.stroke();

  // Layered silver-white beard with painterly brush strands
  ctx.fillStyle = '#e7eef0';
  ctx.beginPath();
  ctx.moveTo(-14.5, -150);
  ctx.quadraticCurveTo(-18, -130, 0, -124);
  ctx.quadraticCurveTo(18, -130, 14.5, -150);
  ctx.quadraticCurveTo(0, -141, -14.5, -150);
  ctx.fill();
  ctx.strokeStyle = '#9aaeb8';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-8, -144);
  ctx.lineTo(-6, -129);
  ctx.moveTo(0, -142);
  ctx.lineTo(0, -126);
  ctx.moveTo(8, -144);
  ctx.lineTo(6, -129);
  ctx.stroke();
  ctx.strokeStyle = '#50616b';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-14.5, -150);
  ctx.quadraticCurveTo(-18, -130, 0, -124);
  ctx.quadraticCurveTo(18, -130, 14.5, -150);
  ctx.stroke();

  // Expressive eyes, nose, and bushy silver eyebrows
  ctx.fillStyle = '#141e24';
  ctx.beginPath();
  ctx.arc(-6, -155.5, 2.1, 0, Math.PI * 2);
  ctx.arc(3.5, -155.5, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#eef4f6';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-10, -159.5);
  ctx.lineTo(-2.5, -158.5);
  ctx.moveTo(0.5, -158.5);
  ctx.lineTo(8, -159.5);
  ctx.stroke();

  // Iconic wide-brimmed yellow-ochre oilskin sou'wester hat with wet rim glow!
  const hatGrad = ctx.createLinearGradient(-28, -178, 28, -156);
  hatGrad.addColorStop(0, '#f4c65c');
  hatGrad.addColorStop(0.55, '#cf9428');
  hatGrad.addColorStop(1, '#8c5c12');
  ctx.fillStyle = hatGrad;
  ctx.strokeStyle = isHovered ? '#ffe99e' : '#1d1307';
  ctx.lineWidth = isHovered ? 2.8 : 2.1;
  ctx.beginPath();
  ctx.moveTo(-31, -162);
  ctx.quadraticCurveTo(0, -173, 33, -160);
  ctx.quadraticCurveTo(22, -151, -25, -156);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -164, 15.2, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rain-wet sheen on crown of sou'wester hat
  ctx.strokeStyle = 'rgba(255, 246, 206, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-2, -165, 12.5, Math.PI * 1.12, Math.PI * 1.65);
  ctx.stroke();

  ctx.restore();
}

export function drawSpeakerPortrait(canvas, speaker, mood) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Atmospheric painted backdrop with warm/cool storybook rim bounce
  const bg = ctx.createRadialGradient(w * 0.3, h * 0.25, 6, w * 0.5, h * 0.5, w * 0.76);
  if (mood === 'joy' || mood === 'warm' || mood === 'excited') {
    bg.addColorStop(0, '#4f6d6c');
    bg.addColorStop(0.55, '#1d3948');
    bg.addColorStop(1, '#0b1722');
  } else {
    bg.addColorStop(0, '#2a4e62');
    bg.addColorStop(0.6, '#142a3a');
    bg.addColorStop(1, '#09141f');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  if (speaker === 'oren') {
    // Keeper Oren storybook portrait
    ctx.fillStyle = '#1b353e';
    ctx.beginPath();
    ctx.ellipse(38, 76, 32, 23, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 224, 146, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(38, 76, 31, Math.PI * 1.05, Math.PI * 1.45);
    ctx.stroke();

    // Crimson wool scarf
    ctx.fillStyle = '#a83e30';
    ctx.beginPath();
    ctx.roundRect(19, 55, 38, 14, 6);
    ctx.fill();

    // Sculpted face with cheek warmth & nose bridge
    ctx.fillStyle = '#e7b892';
    ctx.beginPath();
    ctx.arc(38, 39, 17.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(196, 104, 74, 0.26)';
    ctx.beginPath();
    ctx.arc(29, 42, 4.2, 0, Math.PI * 2);
    ctx.arc(47, 42, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Layered silver-white beard with fine brush strands
    ctx.fillStyle = '#edf3f5';
    ctx.beginPath();
    ctx.moveTo(20, 41);
    ctx.quadraticCurveTo(19, 64, 38, 68);
    ctx.quadraticCurveTo(57, 64, 56, 41);
    ctx.quadraticCurveTo(38, 49, 20, 41);
    ctx.fill();
    ctx.strokeStyle = '#9db0ba';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(29, 47);
    ctx.lineTo(31, 63);
    ctx.moveTo(38, 49);
    ctx.lineTo(38, 65);
    ctx.moveTo(47, 47);
    ctx.lineTo(45, 63);
    ctx.stroke();

    // Nose & expressive eyes with glint + weathered brows
    ctx.strokeStyle = '#a67454';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(38, 36);
    ctx.lineTo(37, 43);
    ctx.lineTo(40, 43.5);
    ctx.stroke();

    ctx.fillStyle = '#152028';
    ctx.beginPath();
    ctx.arc(31.5, 36.5, 2.4, 0, Math.PI * 2);
    ctx.arc(44.5, 36.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(32.2, 35.8, 0.85, 0, Math.PI * 2);
    ctx.arc(45.2, 35.8, 0.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#eef4f6';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(26, 31.5);
    ctx.lineTo(36, 32.5);
    ctx.moveTo(40, 32.5);
    ctx.lineTo(50, 31.5);
    ctx.stroke();

    // Sou'wester oilskin hat with warm specular highlight
    const hatGrad = ctx.createLinearGradient(10, 12, 66, 34);
    hatGrad.addColorStop(0, '#f4c75c');
    hatGrad.addColorStop(0.55, '#d49628');
    hatGrad.addColorStop(1, '#8c5a10');
    ctx.fillStyle = hatGrad;
    ctx.strokeStyle = '#221507';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(9, 28);
    ctx.quadraticCurveTo(38, 16, 67, 28);
    ctx.quadraticCurveTo(54, 34, 17, 33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(38, 25, 16.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 248, 208, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(35, 24, 13.5, Math.PI * 1.12, Math.PI * 1.66);
    ctx.stroke();
  } else {
    // Nira storybook portrait
    const cloakGrad = ctx.createLinearGradient(12, 54, 64, 76);
    cloakGrad.addColorStop(0, '#ffd978');
    cloakGrad.addColorStop(1, '#b86c16');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.ellipse(38, 76, 30, 24, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f3c8a2';
    ctx.beginPath();
    ctx.arc(38, 39, 16.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(222, 124, 92, 0.25)';
    ctx.beginPath();
    ctx.arc(29, 43, 3.8, 0, Math.PI * 2);
    ctx.arc(47, 43, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Windswept dark bob hair with rim sheen
    ctx.fillStyle = '#18212b';
    ctx.beginPath();
    ctx.arc(38, 36, 18.5, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(55, 53);
    ctx.lineTo(48, 34);
    ctx.quadraticCurveTo(38, 26, 26, 36);
    ctx.lineTo(21, 53);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(182, 232, 248, 0.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(37, 35, 16.5, Math.PI * 1.05, Math.PI * 1.72);
    ctx.stroke();

    // Eyes, glints, brows, and expression
    ctx.fillStyle = '#151c24';
    ctx.beginPath();
    ctx.arc(32.5, 39, 2.3, 0, Math.PI * 2);
    ctx.arc(44, 39, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(33.2, 38.2, 0.8, 0, Math.PI * 2);
    ctx.arc(44.7, 38.2, 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#261a14';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(28.5, 34.5);
    ctx.lineTo(35.5, 35);
    ctx.moveTo(41, 35);
    ctx.lineTo(48, 34.5);
    ctx.stroke();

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
    const glow = ctx.createRadialGradient(24, 28, 3, 24, 28, 20);
    glow.addColorStop(0, 'rgba(255, 207, 110, 0.55)');
    glow.addColorStop(1, 'rgba(255, 207, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#8b572a';
    ctx.fillRect(20, 6, 8, 6);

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

    ctx.fillStyle = '#fff0b8';
    ctx.beginPath();
    ctx.ellipse(20, 29, 3, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'brass_reed') {
    const glow = ctx.createRadialGradient(24, 24, 2, 24, 24, 20);
    glow.addColorStop(0, 'rgba(228, 180, 87, 0.5)');
    glow.addColorStop(1, 'rgba(228, 180, 87, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.translate(24, 24);
    ctx.rotate(-0.62);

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

    ctx.fillStyle = '#241608';
    for (const vx of [-8, -1, 5]) {
      ctx.beginPath();
      ctx.arc(vx, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

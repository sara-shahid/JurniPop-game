// Procedural semi-realistic 2D sprite & environment texture builder for Phaser 3.90.0

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  return { canvas, ctx };
}

function drawHeroineFrame(ctx, ox, oy, pose, phase = 0) {
  ctx.save();
  ctx.translate(ox, oy);

  // Frame size: 64x96; feet rest around y = 92
  const isCrouch = pose === "crouch";
  const isJump = pose === "jump";
  const isAction = pose === "action";
  const bob = pose === "run" ? Math.sin(phase * 2) * 2.5 : pose === "idle" ? Math.sin(phase) * 1.2 : 0;
  const crouchDrop = isCrouch ? 24 : 0;

  ctx.translate(32, 92 + bob + crouchDrop);

  // Ground shadow (only when grounded)
  if (!isJump) {
    ctx.fillStyle = "rgba(10, 16, 26, 0.34)";
    ctx.beginPath();
    ctx.ellipse(0, -1 - crouchDrop * 0.15, isCrouch ? 16 : 13, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Leg kinematics
  let leftLegAngle = 0;
  let rightLegAngle = 0;
  if (pose === "run") {
    leftLegAngle = Math.sin(phase) * 0.55;
    rightLegAngle = -Math.sin(phase) * 0.55;
  } else if (isJump) {
    leftLegAngle = -0.35;
    rightLegAngle = 0.42;
  } else if (isCrouch) {
    leftLegAngle = -0.45;
    rightLegAngle = 0.35;
  }

  // Flowing burgundy-lined cape behind body
  const capeSweep = pose === "run" ? -14 - Math.cos(phase) * 4 : isJump ? -16 : -6;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-5, isCrouch ? -40 : -62);
  ctx.quadraticCurveTo(capeSweep - 12, -32, capeSweep - 8, isCrouch ? -4 : -10);
  ctx.lineTo(4, isCrouch ? -8 : -16);
  ctx.closePath();
  ctx.fillStyle = "#5B2331"; // Burgundy inner lining
  ctx.fill();
  ctx.strokeStyle = "#182536";
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Outer navy cape layer
  ctx.beginPath();
  ctx.moveTo(-4, isCrouch ? -40 : -62);
  ctx.quadraticCurveTo(capeSweep - 6, -34, capeSweep - 2, isCrouch ? -6 : -14);
  ctx.lineTo(2, isCrouch ? -14 : -26);
  ctx.closePath();
  ctx.fillStyle = "#1C2D44";
  ctx.fill();
  ctx.strokeStyle = "#E8B45B";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  // Legs + boots (natural human proportions)
  const drawLeg = (angle, isFront) => {
    ctx.save();
    ctx.translate(isFront ? 2 : -2, isCrouch ? -18 : -32);
    ctx.rotate(angle);
    // Navy trousers
    ctx.fillStyle = isFront ? "#223447" : "#172434";
    ctx.fillRect(-3.5, 0, 7, isCrouch ? 11 : 19);
    // Leather boot
    ctx.fillStyle = "#3E2920";
    ctx.fillRect(-4, isCrouch ? 9 : 17, 8, 13);
    ctx.fillStyle = "#E8B45B";
    ctx.fillRect(-4, isCrouch ? 9 : 17, 8, 2);
    // Boot toe
    ctx.fillStyle = "#2A1B15";
    ctx.beginPath();
    ctx.ellipse(2, isCrouch ? 21 : 30, 5.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawLeg(leftLegAngle, false);
  drawLeg(rightLegAngle, true);

  // Tailored navy tunic & skirt hem with antique gold embroidery
  const torsoTop = isCrouch ? -42 : -62;
  const torsoH = isCrouch ? 25 : 34;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-8, torsoTop);
  ctx.lineTo(8, torsoTop);
  ctx.lineTo(11, torsoTop + torsoH);
  ctx.lineTo(-11, torsoTop + torsoH);
  ctx.closePath();
  ctx.fillStyle = "#203349";
  ctx.fill();
  ctx.strokeStyle = "#121C2B";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Antique gold embroidery along chest & hem
  ctx.strokeStyle = "#E8B45B";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-5, torsoTop + 3);
  ctx.lineTo(0, torsoTop + 13);
  ctx.lineTo(5, torsoTop + 3);
  ctx.moveTo(-10, torsoTop + torsoH - 2.5);
  ctx.lineTo(10, torsoTop + torsoH - 2.5);
  ctx.stroke();

  // Leather belt & brass buckle
  ctx.fillStyle = "#4A3124";
  ctx.fillRect(-8.5, torsoTop + torsoH * 0.56, 17, 4);
  ctx.fillStyle = "#E8B45B";
  ctx.fillRect(-2, torsoTop + torsoH * 0.56, 4, 4);
  ctx.restore();

  // Back arm
  ctx.save();
  ctx.translate(-5, torsoTop + 5);
  ctx.rotate(pose === "run" ? -Math.sin(phase) * 0.55 : -0.15);
  ctx.fillStyle = "#1A2A3D";
  ctx.fillRect(-2.5, 0, 5, 16);
  ctx.fillStyle = "#C99374";
  ctx.beginPath();
  ctx.arc(0, 17, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head with realistic human proportions, open hood, dark brown hair, NO niqab
  const headY = isCrouch ? -54 : -75;
  ctx.save();
  ctx.translate(1, headY);

  // Neck
  ctx.fillStyle = "#C99374";
  ctx.fillRect(-3, 7, 6, 7);

  // Outer navy hood shell (open in front so full face & hair show)
  ctx.beginPath();
  ctx.arc(-1, 0, 11.5, Math.PI * 0.52, Math.PI * 1.88);
  ctx.lineTo(7, -6);
  ctx.lineTo(5, 10);
  ctx.closePath();
  ctx.fillStyle = "#1E3046";
  ctx.fill();
  ctx.strokeStyle = "#E8B45B";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Burgundy inner hood shadow
  ctx.beginPath();
  ctx.arc(-0.5, 0.5, 9.2, Math.PI * 0.55, Math.PI * 1.82);
  ctx.fillStyle = "#5B2331";
  ctx.fill();

  // Dark brown wavy hair visible inside hood and down side
  ctx.fillStyle = "#2E1C18";
  ctx.beginPath();
  ctx.arc(0.5, -1, 8.2, Math.PI * 0.75, Math.PI * 2.02);
  ctx.lineTo(6, 5);
  ctx.quadraticCurveTo(-2, 13, -7, 8);
  ctx.closePath();
  ctx.fill();

  // Realistic human face (warm South Asian skin tone, shaded cheek & clear features)
  ctx.beginPath();
  ctx.ellipse(2.5, 1.5, 6.2, 7.8, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#DDA785";
  ctx.fill();

  // Hair bangs sweeping naturally across forehead
  ctx.beginPath();
  ctx.moveTo(-3.5, -3);
  ctx.quadraticCurveTo(3, -8, 8.5, -2.5);
  ctx.quadraticCurveTo(3, -3.5, -3.5, -1);
  ctx.closePath();
  ctx.fillStyle = "#2E1C18";
  ctx.fill();

  // Brow, eye, nose & mouth (realistic scale, NOT oversized anime/cartoon)
  ctx.fillStyle = "#241614";
  ctx.fillRect(3.2, -1.2, 3.2, 1.1); // eyebrow
  ctx.fillStyle = "#161B24";
  ctx.beginPath();
  ctx.arc(4.8, 0.8, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(5.1, 0.2, 0.6, 0.6);

  // Subtle nose bridge & lips
  ctx.strokeStyle = "#A97154";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(7.4, 1.2);
  ctx.lineTo(8.3, 3.2);
  ctx.lineTo(7.2, 3.7);
  ctx.stroke();

  ctx.strokeStyle = "#8E4B47";
  ctx.beginPath();
  ctx.moveTo(4.8, 5.4);
  ctx.lineTo(7.1, 5.2);
  ctx.stroke();

  ctx.restore();

  // Front arm (either running or raising brass Fanoos / Rescue Line)
  ctx.save();
  ctx.translate(4, torsoTop + 6);
  const armAngle = isAction ? -1.1 : pose === "run" ? Math.sin(phase) * 0.55 : 0.12;
  ctx.rotate(armAngle);
  ctx.fillStyle = "#253A52";
  ctx.fillRect(-2.5, 0, 5.5, 16);
  ctx.fillStyle = "#E8B45B";
  ctx.fillRect(-2.5, 14, 5.5, 2);
  ctx.fillStyle = "#DDA785";
  ctx.beginPath();
  ctx.arc(0.5, 18, 2.8, 0, Math.PI * 2);
  ctx.fill();

  if (isAction) {
    // Brass Fanoos lantern held forward
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2, 18);
    ctx.lineTo(6, 22);
    ctx.stroke();
    ctx.fillStyle = "#F7D380";
    ctx.fillRect(2, 22, 8, 11);
    ctx.strokeStyle = "#7D5229";
    ctx.strokeRect(2, 22, 8, 11);
  }
  ctx.restore();

  ctx.restore();
}

function drawMikoFrame(ctx, ox, oy, phase = 0, crouch = false) {
  ctx.save();
  ctx.translate(ox + 22, oy + 60 + (crouch ? 10 : Math.sin(phase * 2) * 1.5));

  // Shadow
  ctx.fillStyle = "rgba(10, 16, 26, 0.3)";
  ctx.beginPath();
  ctx.ellipse(0, -1, 10, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Navy trousers
  const legSwing = Math.sin(phase) * 3;
  ctx.fillStyle = "#1F3042";
  ctx.fillRect(-5 + legSwing * 0.4, -18, 4, 15);
  ctx.fillRect(1 - legSwing * 0.4, -18, 4, 15);
  // Boots
  ctx.fillStyle = "#3B2820";
  ctx.fillRect(-5.5 + legSwing * 0.4, -5, 5, 5);
  ctx.fillRect(0.5 - legSwing * 0.4, -5, 5, 5);

  // Terracotta-orange adventurer jacket
  ctx.fillStyle = "#C56B4B";
  ctx.beginPath();
  ctx.roundRect(-7.5, -36, 15, 20, 3);
  ctx.fill();
  ctx.strokeStyle = "#E8B45B";
  ctx.lineWidth = 1;
  ctx.strokeRect(-7, -35, 14, 18);

  // Leather satchel strap
  ctx.strokeStyle = "#4D3224";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -35);
  ctx.lineTo(6, -18);
  ctx.stroke();

  // Natural head & tousled dark hair
  ctx.fillStyle = "#DDA785";
  ctx.beginPath();
  ctx.ellipse(0.5, -44, 5.5, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = "#2C1B17";
  ctx.beginPath();
  ctx.arc(0, -46, 6.3, Math.PI * 0.85, Math.PI * 2.15);
  ctx.lineTo(5, -45);
  ctx.quadraticCurveTo(0, -48, -5.5, -43);
  ctx.closePath();
  ctx.fill();

  // Realistic eye
  ctx.fillStyle = "#161B24";
  ctx.beginPath();
  ctx.arc(2.8, -44, 1.05, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawGuardFrame(ctx, ox, oy, phase = 0, alert = false) {
  ctx.save();
  ctx.translate(ox + 32, oy + 92);

  // Ground shadow
  ctx.fillStyle = "rgba(8, 12, 20, 0.36)";
  ctx.beginPath();
  ctx.ellipse(0, -1, 14, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = Math.sin(phase) * 0.42;
  // Legs
  const drawLeg = (ang) => {
    ctx.save();
    ctx.translate(0, -34);
    ctx.rotate(ang);
    ctx.fillStyle = "#16202C";
    ctx.fillRect(-4, 0, 8, 30);
    ctx.fillStyle = "#2B1E1A";
    ctx.fillRect(-4, 26, 9, 8);
    ctx.restore();
  };
  drawLeg(-stride);
  drawLeg(stride);

  // Heavy slate watchman coat
  ctx.fillStyle = alert ? "#4B2B2E" : "#26394A";
  ctx.beginPath();
  ctx.moveTo(-10, -64);
  ctx.lineTo(10, -64);
  ctx.lineTo(13, -24);
  ctx.lineTo(-13, -24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#121C2B";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Brass shoulder trim & belt
  ctx.fillStyle = "#543B2E";
  ctx.fillRect(-11, -40, 22, 4.5);
  ctx.fillStyle = "#C56B4B";
  ctx.fillRect(-9, -63, 18, 3);

  // Head & peaked cap
  ctx.fillStyle = "#C89272";
  ctx.beginPath();
  ctx.ellipse(1, -74, 6.2, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#182536";
  ctx.beginPath();
  ctx.arc(0, -78, 7.2, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-6, -79, 16, 3);

  // Stern brow & mustache
  ctx.fillStyle = "#231918";
  ctx.fillRect(2, -76, 4.5, 1.5);
  ctx.fillRect(2.5, -71, 4.5, 1.5);

  // Extended arm carrying patrol lantern
  ctx.save();
  ctx.translate(6, -56);
  ctx.rotate(-0.25);
  ctx.fillStyle = "#2D4255";
  ctx.fillRect(-2, 0, 5, 16);
  // Patrol lantern hanging down
  ctx.strokeStyle = "#E8B45B";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(1, 16);
  ctx.lineTo(5, 23);
  ctx.stroke();
  ctx.fillStyle = alert ? "#E05A47" : "#F5CA6E";
  ctx.fillRect(1, 23, 9, 13);
  ctx.strokeStyle = "#4A2E1A";
  ctx.strokeRect(1, 23, 9, 13);
  ctx.restore();

  ctx.restore();
}

export function generateGameTextures(scene) {
  if (scene.textures.exists("heroine")) return;

  // 1. Heroine spritesheet (9 frames x 64x96)
  {
    const { canvas, ctx } = makeCanvas(64 * 9, 96);
    drawHeroineFrame(ctx, 0, 0, "idle", 0);
    drawHeroineFrame(ctx, 64, 0, "idle", Math.PI);
    drawHeroineFrame(ctx, 128, 0, "run", 0);
    drawHeroineFrame(ctx, 192, 0, "run", Math.PI * 0.5);
    drawHeroineFrame(ctx, 256, 0, "run", Math.PI);
    drawHeroineFrame(ctx, 320, 0, "run", Math.PI * 1.5);
    drawHeroineFrame(ctx, 384, 0, "jump", 0);
    drawHeroineFrame(ctx, 448, 0, "crouch", 0);
    drawHeroineFrame(ctx, 512, 0, "action", 0);
    scene.textures.addSpriteSheet("heroine", canvas, { frameWidth: 64, frameHeight: 96 });
  }

  // 2. Miko spritesheet (4 frames x 44x64)
  {
    const { canvas, ctx } = makeCanvas(44 * 4, 64);
    drawMikoFrame(ctx, 0, 0, 0, false);
    drawMikoFrame(ctx, 44, 0, Math.PI * 0.5, false);
    drawMikoFrame(ctx, 88, 0, Math.PI, false);
    drawMikoFrame(ctx, 132, 0, 0, true);
    scene.textures.addSpriteSheet("miko", canvas, { frameWidth: 44, frameHeight: 64 });
  }

  // 3. Guard spritesheet (4 frames x 64x96)
  {
    const { canvas, ctx } = makeCanvas(64 * 4, 96);
    drawGuardFrame(ctx, 0, 0, 0, false);
    drawGuardFrame(ctx, 64, 0, Math.PI * 0.75, false);
    drawGuardFrame(ctx, 128, 0, Math.PI * 1.5, false);
    drawGuardFrame(ctx, 192, 0, 0, true);
    scene.textures.addSpriteSheet("guard", canvas, { frameWidth: 64, frameHeight: 96 });
  }

  // 4. Truck-art Pakistani Rickshaw (144x96)
  {
    const { canvas, ctx } = makeCanvas(144, 96);
    // Canopy
    ctx.fillStyle = "#1E4D5C";
    ctx.beginPath();
    ctx.roundRect(14, 14, 108, 56, [18, 22, 6, 6]);
    ctx.fill();
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Truck-art side panels (terracotta & sage geometric diamond trim)
    ctx.fillStyle = "#C56B4B";
    ctx.fillRect(20, 42, 64, 24);
    ctx.fillStyle = "#8FB7A6";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(28 + i * 14, 48);
      ctx.lineTo(34 + i * 14, 54);
      ctx.lineTo(28 + i * 14, 60);
      ctx.lineTo(22 + i * 14, 54);
      ctx.closePath();
      ctx.fill();
    }
    // Crown ornament
    ctx.fillStyle = "#E8B45B";
    ctx.beginPath();
    ctx.moveTo(46, 14);
    ctx.lineTo(66, 4);
    ctx.lineTo(86, 14);
    ctx.closePath();
    ctx.fill();
    // Windshield
    ctx.fillStyle = "#7BA8B8";
    ctx.beginPath();
    ctx.moveTo(86, 20);
    ctx.lineTo(116, 26);
    ctx.lineTo(122, 46);
    ctx.lineTo(86, 46);
    ctx.closePath();
    ctx.fill();
    // Headlight
    ctx.fillStyle = "#F9DFA0";
    ctx.beginPath();
    ctx.arc(124, 58, 5, 0, Math.PI * 2);
    ctx.fill();
    // Wheels
    [32, 108].forEach((wx) => {
      ctx.fillStyle = "#111824";
      ctx.beginPath();
      ctx.arc(wx, 76, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#E8B45B";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wx, 76, 6, 0, Math.PI * 2);
      ctx.stroke();
    });
    scene.textures.addCanvas("rickshaw", canvas);
  }

  // 5. Rescue Line Anchor Ring (40x40)
  {
    const { canvas, ctx } = makeCanvas(40, 40);
    ctx.fillStyle = "rgba(232, 180, 91, 0.18)";
    ctx.beginPath();
    ctx.arc(20, 20, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(20, 20, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#F4EBDD";
    ctx.beginPath();
    ctx.arc(20, 20, 3.5, 0, Math.PI * 2);
    ctx.fill();
    scene.textures.addCanvas("anchor_ring", canvas);
  }

  // 6. Clue Scroll / Evidence Item (36x36)
  {
    const { canvas, ctx } = makeCanvas(36, 36);
    ctx.fillStyle = "rgba(232, 180, 91, 0.22)";
    ctx.beginPath();
    ctx.arc(18, 18, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F4EBDD";
    ctx.beginPath();
    ctx.roundRect(9, 7, 18, 22, 3);
    ctx.fill();
    ctx.strokeStyle = "#8C6330";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Lines + wax seal
    ctx.strokeStyle = "#3E7180";
    ctx.beginPath();
    ctx.moveTo(13, 13);
    ctx.lineTo(23, 13);
    ctx.moveTo(13, 17);
    ctx.lineTo(23, 17);
    ctx.stroke();
    ctx.fillStyle = "#C56B4B";
    ctx.beginPath();
    ctx.arc(18, 23, 3.5, 0, Math.PI * 2);
    ctx.fill();
    scene.textures.addCanvas("clue_item", canvas);
  }

  // 7. Lantern Fragment Shard (28x28)
  {
    const { canvas, ctx } = makeCanvas(28, 28);
    ctx.fillStyle = "rgba(232, 180, 91, 0.25)";
    ctx.beginPath();
    ctx.arc(14, 14, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E8B45B";
    ctx.beginPath();
    ctx.moveTo(14, 3);
    ctx.lineTo(22, 14);
    ctx.lineTo(14, 25);
    ctx.lineTo(6, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFF4D9";
    ctx.beginPath();
    ctx.moveTo(14, 7);
    ctx.lineTo(18, 14);
    ctx.lineTo(14, 21);
    ctx.lineTo(10, 14);
    ctx.closePath();
    ctx.fill();
    scene.textures.addCanvas("fragment_item", canvas);
  }

  // 8. Checkpoints (Unlit & Lit) 44x56
  ["checkpoint_off", "checkpoint_on"].forEach((key) => {
    const lit = key === "checkpoint_on";
    const { canvas, ctx } = makeCanvas(44, 56);
    if (lit) {
      const grad = ctx.createRadialGradient(22, 20, 2, 22, 20, 22);
      grad.addColorStop(0, "rgba(232, 180, 91, 0.55)");
      grad.addColorStop(1, "rgba(232, 180, 91, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 44, 56);
    }
    // Iron stand
    ctx.fillStyle = "#26394A";
    ctx.fillRect(19, 28, 6, 24);
    ctx.fillRect(12, 50, 20, 5);
    // Brass bowl
    ctx.fillStyle = lit ? "#E8B45B" : "#647482";
    ctx.beginPath();
    ctx.moveTo(10, 24);
    ctx.lineTo(34, 24);
    ctx.lineTo(28, 32);
    ctx.lineTo(16, 32);
    ctx.closePath();
    ctx.fill();
    if (lit) {
      ctx.fillStyle = "#FFF1C1";
      ctx.beginPath();
      ctx.moveTo(22, 8);
      ctx.quadraticCurveTo(30, 17, 25, 24);
      ctx.lineTo(19, 24);
      ctx.quadraticCurveTo(14, 17, 22, 8);
      ctx.fill();
    }
    scene.textures.addCanvas(key, canvas);
  });

  // 9. Switch Lever (Off & On) 44x44
  ["switch_off", "switch_on"].forEach((key) => {
    const on = key === "switch_on";
    const { canvas, ctx } = makeCanvas(44, 44);
    ctx.fillStyle = "#26394A";
    ctx.beginPath();
    ctx.roundRect(8, 28, 28, 14, 3);
    ctx.fill();
    ctx.strokeStyle = on ? "#8FB7A6" : "#E8B45B";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 28, 28, 14);
    // Lever arm
    ctx.strokeStyle = "#F4EBDD";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(22, 30);
    ctx.lineTo(on ? 34 : 10, 11);
    ctx.stroke();
    ctx.fillStyle = on ? "#8FB7A6" : "#C56B4B";
    ctx.beginPath();
    ctx.arc(on ? 34 : 10, 11, 5, 0, Math.PI * 2);
    ctx.fill();
    scene.textures.addCanvas(key, canvas);
  });

  // 10. Hiding Cloth Alcove / Crate Shelter (80x96)
  {
    const { canvas, ctx } = makeCanvas(80, 96);
    // Wooden frame
    ctx.fillStyle = "#2B201A";
    ctx.fillRect(4, 12, 6, 84);
    ctx.fillRect(70, 12, 6, 84);
    ctx.fillRect(2, 8, 76, 8);
    // Draped patterned fabric curtains (Petrol Teal & Terracotta)
    ctx.fillStyle = "#234955";
    ctx.beginPath();
    ctx.moveTo(10, 16);
    ctx.lineTo(40, 16);
    ctx.quadraticCurveTo(30, 56, 12, 94);
    ctx.lineTo(10, 94);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#7D4032";
    ctx.beginPath();
    ctx.moveTo(70, 16);
    ctx.lineTo(40, 16);
    ctx.quadraticCurveTo(50, 56, 68, 94);
    ctx.lineTo(70, 94);
    ctx.closePath();
    ctx.fill();

    // Gold border tassel
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(10, 18);
    ctx.lineTo(70, 18);
    ctx.stroke();
    scene.textures.addCanvas("hide_alcove", canvas);
  }

  // 11. Hidden Fanoos Wall Mark (48x48)
  {
    const { canvas, ctx } = makeCanvas(48, 48);
    ctx.strokeStyle = "#8FB7A6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(24, 24, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(24, 6);
    ctx.lineTo(31, 24);
    ctx.lineTo(24, 42);
    ctx.lineTo(17, 24);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "#E8B45B";
    ctx.beginPath();
    ctx.arc(24, 24, 4, 0, Math.PI * 2);
    ctx.fill();
    scene.textures.addCanvas("fanoos_mark", canvas);
  }

  // 12. Mughal Exit Archway (96x130)
  {
    const { canvas, ctx } = makeCanvas(96, 130);
    // Sandstone arch pillars
    ctx.fillStyle = "#364A5E";
    ctx.fillRect(6, 20, 84, 110);
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(8, 22, 80, 106);

    // Pointed Mughal arch opening
    ctx.fillStyle = "#111A27";
    ctx.beginPath();
    ctx.moveTo(22, 130);
    ctx.lineTo(22, 65);
    ctx.quadraticCurveTo(22, 34, 48, 28);
    ctx.quadraticCurveTo(74, 34, 74, 65);
    ctx.lineTo(74, 130);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Warm exit glow inside arch
    const grad = ctx.createRadialGradient(48, 86, 4, 48, 86, 42);
    grad.addColorStop(0, "rgba(232, 180, 91, 0.55)");
    grad.addColorStop(1, "rgba(232, 180, 91, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(22, 42, 52, 86);
    scene.textures.addCanvas("exit_arch", canvas);
  }
}

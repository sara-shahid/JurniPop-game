// Procedural 3/4 Top-Down Pixel/Vector Hybrid Texture & Sprite Atlas Generator for JurniPop
// Generates articulated human-proportioned characters (4-way directional readability),
// textured terrain tiles, buildings props, canal boats, stealth bushes/pillars, and brass lanterns.
import { resolveAvatarAppearance } from "../data/avatarCatalog.js";

function makeCanvas(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d") };
}

function registerCanvas(scene, key, canvas) {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }
  scene.textures.addCanvas(key, canvas);
}

function registerSheet(scene, key, canvas, frameWidth, frameHeight) {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }
  const tex = scene.textures.addCanvas(key, canvas);
  const cols = Math.floor(canvas.width / frameWidth);
  const rows = Math.floor(canvas.height / frameHeight);
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      tex.add(idx, 0, c * frameWidth, r * frameHeight, frameWidth, frameHeight);
      idx += 1;
    }
  }
}

function fillRoundRect(ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 1.5) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawLimb(ctx, x1, y1, x2, y2, width, color, handColor = null, handR = 3) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#2A1E17";
  ctx.lineWidth = width + 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  if (handColor) {
    ctx.fillStyle = handColor;
    ctx.beginPath();
    ctx.arc(x2, y2, handR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2A1E17";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

function drawHumanShadow(ctx, cx, cy, rx = 13, ry = 6) {
  ctx.fillStyle = "rgba(31, 20, 14, 0.34)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------------------
// HEROINE — 3/4 Top-Down Sheet (30 frames: 5 cols x 6 rows, 48x52 each)
// Row 0: Down (0..4), Row 1: Up (5..9), Row 2: Side-Right (10..14), Row 3: Actions (15..19), Row 4: Swim (20..24), Row 5: Moods (25..29)
// Keeps Burka Avenger's open hood, visible face, long dark-brown hair & cape while reflecting equipped outfit/trim/accessory!
// ---------------------------------------------------------------------------
function drawHeroineTopDown(ctx, ox, oy, dir, phase, options = {}) {
  const {
    sneak = false,
    fanoos = false,
    dash = false,
    grapple = false,
    celebrate = false,
    swim = false,
    stroke = false,
    drown = false,
    mood = null,
    avatar = null,
  } = options;
  const app = resolveAvatarAppearance(avatar || {});
  const tunicColor = app.outfitColor || "#1E3046";
  const capeColor = app.capeColor || "#7D2E3A";
  const trimColor = app.trimColor || "#E8B45B";
  const accId = app.accessoryId || "none";

  const cx = ox + 24;
  const baseY = oy + 44;
  const crouchShift = sneak ? 3 : dash ? 2 : swim ? 5 : 0;
  const stride = Math.sin(phase * Math.PI);
  const bob = Math.abs(stride) * (sneak ? 1 : 2);

  if (swim || drown) {
    // Water splash & ripple rings around submerged heroine
    ctx.strokeStyle = "rgba(220, 246, 255, 0.85)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, oy + 32, 16, 7.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(74, 173, 206, 0.45)";
    ctx.beginPath();
    ctx.ellipse(cx, oy + 33, 13.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outfit shoulders & trim above waterline
    fillRoundRect(ctx, cx - 9, oy + 22, 18, 10, 4, tunicColor, "#111C2A", 1.3);
    ctx.fillStyle = trimColor;
    ctx.fillRect(cx - 8, oy + 24, 16, 2);

    if (drown) {
      drawLimb(ctx, cx - 9, oy + 24, cx - 17, oy + 12, 4.2, tunicColor, "#D9A882", 2.8);
      drawLimb(ctx, cx + 9, oy + 24, cx + 17, oy + 13, 4.2, tunicColor, "#D9A882", 2.8);
      ctx.fillStyle = "#E4F8FF";
      ctx.beginPath();
      ctx.arc(cx - 15, oy + 24, 2.2, 0, Math.PI * 2);
      ctx.arc(cx + 15, oy + 22, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (dir === "up") {
      drawLimb(ctx, cx - 9, oy + 24, cx - 15, oy + 16 - stride * 3, 4.2, tunicColor, "#D9A882", 2.6);
      drawLimb(ctx, cx + 9, oy + 24, cx + 15, oy + 16 + stride * 3, 4.2, tunicColor, "#D9A882", 2.6);
    } else if (dir === "side") {
      const reach = stroke ? 18 : 14 + stride * 3;
      drawLimb(ctx, cx + 4, oy + 24, cx + reach, oy + (stroke ? 21 : 27), 4.2, tunicColor, "#D9A882", 2.6);
      drawLimb(ctx, cx - 6, oy + 25, cx - 15 - stride * 2, oy + 29, 3.8, tunicColor, "#C8956E", 2.4);
    } else {
      drawLimb(ctx, cx - 9, oy + 24, cx - 16 - stride * 2, oy + 28, 4.2, tunicColor, "#D9A882", 2.6);
      drawLimb(ctx, cx + 9, oy + 24, cx + 16 + stride * 2, oy + 28, 4.2, tunicColor, "#D9A882", 2.6);
    }

    // Open hood & visible face/hair above water
    ctx.fillStyle = tunicColor;
    ctx.beginPath();
    ctx.arc(cx + (dir === "side" ? 1 : 0), oy + 15, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (accId === "karakul_cap") {
      fillRoundRect(ctx, cx - 7, oy + 5, 14, 5.5, 2.5, "#1E2B3E", trimColor, 1.1);
    }

    if (dir !== "up") {
      ctx.fillStyle = "#2F1D14";
      ctx.beginPath();
      ctx.ellipse(cx - 5.2, oy + 21, 2.8, 6.2, 0.14, 0, Math.PI * 2);
      ctx.ellipse(cx + 5.2, oy + 21, 2.8, 6.2, -0.14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#E2B28A";
      ctx.beginPath();
      ctx.ellipse(cx + (dir === "side" ? 2.5 : 0), oy + 16, 5.6, 5.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2F1D14";
      ctx.fillRect(cx - 4.5, oy + 11.2, 9, 2.4);
      ctx.fillStyle = "#2A1E17";
      ctx.fillRect(cx - 2.8 + (dir === "side" ? 2 : 0), oy + 14.8, 1.7, 2);
      if (dir !== "side") ctx.fillRect(cx + 1.4, oy + 14.8, 1.7, 2);
      if (drown) {
        ctx.fillStyle = "#8C3B30";
        ctx.beginPath();
        ctx.arc(cx, oy + 18.8, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }

  drawHumanShadow(ctx, cx, baseY + 2, sneak ? 14 : 12, 5.5);

  if (dir === "down") {
    // Flowing cape behind shoulders
    ctx.fillStyle = tunicColor;
    ctx.beginPath();
    ctx.moveTo(cx - 12, oy + 17 + crouchShift);
    ctx.lineTo(cx + 12, oy + 17 + crouchShift);
    ctx.lineTo(cx + 15 + stride * 1.5, baseY - 2);
    ctx.lineTo(cx - 15 - stride * 1.5, baseY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#111C2A";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Cape inner lining edge peek
    ctx.fillStyle = capeColor;
    ctx.fillRect(cx - 12, baseY - 6, 24, 3.2);

    // Stepping boots / shalwar hem
    drawLimb(ctx, cx - 5, baseY - 12, cx - 5 - stride * 2, baseY - 2 + stride * 2.5, 5, "#152334", "#2B1E17", 3);
    drawLimb(ctx, cx + 5, baseY - 12, cx + 5 + stride * 2, baseY - 2 - stride * 2.5, 5, "#152334", "#2B1E17", 3);

    // Tunic torso + sash border
    fillRoundRect(ctx, cx - 9, oy + 18 + crouchShift - bob * 0.5, 18, 17, 5, tunicColor, "#111C2A", 1.4);
    ctx.fillStyle = trimColor;
    ctx.fillRect(cx - 8, oy + 29 + crouchShift - bob * 0.5, 16, 2.5);
    ctx.fillRect(cx - 2, oy + 19 + crouchShift - bob * 0.5, 4, 10);

    // Accessories on shoulders / chest
    if (accId === "travel_scarf") {
      ctx.strokeStyle = capeColor;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - 9, oy + 20 + crouchShift);
      ctx.quadraticCurveTo(cx, oy + 26 + crouchShift, cx + 9, oy + 20 + crouchShift);
      ctx.stroke();
      ctx.strokeStyle = trimColor;
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (accId === "brass_compass") {
      ctx.fillStyle = "#FFE59E";
      ctx.beginPath();
      ctx.arc(cx + 4.5, oy + 23.5 + crouchShift - bob * 0.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#8B5E1A";
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    // Articulated arms & hands
    const leftHandY = mood === "fear" ? oy + 17 : oy + 30 + crouchShift + stride * 3;
    const leftHandX = mood === "fear" ? cx - 11 : cx - 14;
    drawLimb(
      ctx,
      cx - 9,
      oy + 21 + crouchShift,
      leftHandX,
      leftHandY,
      4.5,
      tunicColor,
      "#D9A882",
      2.8
    );
    const rightHandY = fanoos
      ? oy + 26 + crouchShift
      : celebrate || mood === "wave"
      ? oy + 11
      : mood === "fear"
      ? oy + 17
      : oy + 30 + crouchShift - stride * 3;
    const rightHandX = fanoos ? cx + 15 : celebrate || mood === "wave" ? cx + 14 : mood === "fear" ? cx + 11 : cx + 14;
    drawLimb(ctx, cx + 9, oy + 21 + crouchShift, rightHandX, rightHandY, 4.5, tunicColor, "#D9A882", 2.8);

    if (fanoos) {
      ctx.fillStyle = "rgba(232,180,91,0.38)";
      ctx.beginPath();
      ctx.arc(rightHandX + 2, rightHandY + 3, 9, 0, Math.PI * 2);
      ctx.fill();
      fillRoundRect(ctx, rightHandX - 2, rightHandY + 1, 7, 8, 2, "#E8B45B", "#5C3D28", 1);
      ctx.fillStyle = "#FFF4CE";
      ctx.fillRect(rightHandX, rightHandY + 3, 3, 4);
    }

    // Open hood & clearly visible warm face with long dark-brown hair
    ctx.fillStyle = tunicColor;
    ctx.beginPath();
    ctx.arc(cx, oy + 12 + crouchShift - bob * 0.5, 9.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (accId === "karakul_cap") {
      fillRoundRect(ctx, cx - 7.5, oy + 1.8 + crouchShift - bob * 0.5, 15, 6, 3, "#1E2B3E", trimColor, 1.2);
    }

    // Long dark-brown hair flowing past shoulders on both sides
    ctx.fillStyle = "#2F1D14";
    ctx.beginPath();
    ctx.ellipse(cx - 5.6, oy + 19 + crouchShift - bob * 0.4, 3.1, 8.2, 0.14, 0, Math.PI * 2);
    ctx.ellipse(cx + 5.6, oy + 19 + crouchShift - bob * 0.4, 3.1, 8.2, -0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4A2E20";
    ctx.fillRect(cx - 6.6, oy + 15 + crouchShift - bob * 0.4, 1.5, 7);
    ctx.fillRect(cx + 5.1, oy + 15 + crouchShift - bob * 0.4, 1.5, 7);

    // Open face oval (no niqab)
    ctx.fillStyle = "#E2B28A";
    ctx.beginPath();
    ctx.ellipse(cx, oy + 13.5 + crouchShift - bob * 0.5, 6.0, 5.7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair bangs + expressive eyes & mouth by mood
    ctx.fillStyle = "#2F1D14";
    ctx.fillRect(cx - 5, oy + 8.3 + crouchShift - bob * 0.5, 10, 2.7);
    if (mood === "laugh") {
      ctx.strokeStyle = "#2A1E17";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cx - 2.4, oy + 13.2, 1.4, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 2.4, oy + 13.2, 1.4, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#8C3B30";
      ctx.fillRect(cx - 2, oy + 15.6, 4, 2);
    } else if (mood === "sad") {
      ctx.fillStyle = "#2A1E17";
      ctx.fillRect(cx - 3.3, oy + 12.8, 1.8, 1.6);
      ctx.fillRect(cx + 1.5, oy + 12.8, 1.8, 1.6);
      ctx.fillStyle = "#76D7FF";
      ctx.fillRect(cx - 3.3, oy + 14.5, 1.2, 2.6);
      ctx.fillRect(cx + 2.2, oy + 14.5, 1.2, 2.6);
      ctx.fillStyle = "#9C5A46";
      ctx.fillRect(cx - 1.5, oy + 16.6, 3, 1);
    } else if (mood === "angry") {
      ctx.strokeStyle = "#2A1E17";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(cx - 4, oy + 11.4);
      ctx.lineTo(cx - 1, oy + 12.4);
      ctx.moveTo(cx + 4, oy + 11.4);
      ctx.lineTo(cx + 1, oy + 12.4);
      ctx.stroke();
      ctx.fillStyle = "#2A1E17";
      ctx.fillRect(cx - 3.2, oy + 12.6, 1.8, 1.8);
      ctx.fillRect(cx + 1.4, oy + 12.6, 1.8, 1.8);
      ctx.fillStyle = "#8C3B30";
      ctx.fillRect(cx - 1.8, oy + 16.3, 3.6, 1.2);
    } else if (mood === "fear") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(cx - 3.8, oy + 11.8, 2.5, 2.6);
      ctx.fillRect(cx + 1.3, oy + 11.8, 2.5, 2.6);
      ctx.fillStyle = "#2A1E17";
      ctx.fillRect(cx - 3, oy + 12.4, 1.3, 1.5);
      ctx.fillRect(cx + 1.8, oy + 12.4, 1.3, 1.5);
      ctx.fillStyle = "#8C3B30";
      ctx.beginPath();
      ctx.arc(cx, oy + 16.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#2A1E17";
      ctx.fillRect(cx - 3.3, oy + 12.2 + crouchShift - bob * 0.5, 1.8, 2.2);
      ctx.fillRect(cx + 1.5, oy + 12.2 + crouchShift - bob * 0.5, 1.8, 2.2);
      ctx.fillStyle = "#9C5A46";
      ctx.fillRect(cx - 1.5, oy + 16 + crouchShift - bob * 0.5, 3, 1.1);
    }
    return;
  }

  if (dir === "up") {
    // Stepping boots ahead
    drawLimb(ctx, cx - 5, baseY - 12, cx - 5 + stride * 2, baseY - 3 - stride * 2.5, 5, "#152334", "#2B1E17", 3);
    drawLimb(ctx, cx + 5, baseY - 12, cx + 5 - stride * 2, baseY - 3 + stride * 2.5, 5, "#152334", "#2B1E17", 3);

    // Arms visible slightly at sides
    drawLimb(ctx, cx - 9, oy + 21 + crouchShift, cx - 14, oy + 28 + crouchShift - stride * 2.5, 4.5, tunicColor, "#D9A882", 2.6);
    drawLimb(ctx, cx + 9, oy + 21 + crouchShift, cx + 14, oy + 28 + crouchShift + stride * 2.5, 4.5, tunicColor, "#D9A882", 2.6);

    // Full flowing back cape with trim & inner cape lining peek
    ctx.fillStyle = tunicColor;
    ctx.beginPath();
    ctx.moveTo(cx - 10, oy + 14 + crouchShift);
    ctx.lineTo(cx + 10, oy + 14 + crouchShift);
    ctx.lineTo(cx + 15 + stride * 2, baseY - 2);
    ctx.lineTo(cx, baseY - 4);
    ctx.lineTo(cx - 15 - stride * 2, baseY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Inner lining fold at hem
    ctx.fillStyle = capeColor;
    ctx.beginPath();
    ctx.moveTo(cx - 12, baseY - 4);
    ctx.lineTo(cx + 12, baseY - 4);
    ctx.lineTo(cx + 10, baseY - 8);
    ctx.lineTo(cx - 10, baseY - 8);
    ctx.closePath();
    ctx.fill();

    if (accId === "travel_scarf") {
      ctx.fillStyle = capeColor;
      ctx.fillRect(cx - 10, oy + 16 + crouchShift, 20, 4);
    }

    // Hood back
    ctx.fillStyle = tunicColor;
    ctx.beginPath();
    ctx.arc(cx, oy + 12 + crouchShift - bob * 0.5, 9.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (accId === "karakul_cap") {
      fillRoundRect(ctx, cx - 7.5, oy + 2 + crouchShift - bob * 0.5, 15, 5.5, 3, "#1E2B3E", trimColor, 1.2);
    }

    if (fanoos) {
      ctx.fillStyle = "rgba(232,180,91,0.34)";
      ctx.beginPath();
      ctx.arc(cx + 15, oy + 20, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // Side 3/4 view (facing Right; flipX handles Left cleanly!)
  const leanX = dash ? 4 : sneak ? 2 : 0;
  // Back cape billowing left
  ctx.fillStyle = tunicColor;
  ctx.beginPath();
  ctx.moveTo(cx - 2 + leanX, oy + 15 + crouchShift);
  ctx.lineTo(cx - 16 - Math.abs(stride) * 3, baseY - 4);
  ctx.lineTo(cx - 4, baseY - 3);
  ctx.lineTo(cx + 4 + leanX, oy + 28 + crouchShift);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Inner cape peek
  ctx.fillStyle = capeColor;
  ctx.beginPath();
  ctx.moveTo(cx - 14 - Math.abs(stride) * 2, baseY - 4);
  ctx.lineTo(cx - 5, baseY - 4);
  ctx.lineTo(cx - 7, baseY - 12);
  ctx.closePath();
  ctx.fill();

  // Legs striding cleanly left-right
  drawLimb(ctx, cx - 1, baseY - 13, cx - 5 - stride * 7, baseY - 1, 5, "#152334", "#2B1E17", 3);
  drawLimb(ctx, cx + 2, baseY - 13, cx + 5 + stride * 7, baseY - 1, 5, "#152334", "#2B1E17", 3);

  // Back arm
  drawLimb(ctx, cx - 1 + leanX, oy + 21 + crouchShift, cx - 7 - stride * 4, oy + 30 + crouchShift, 4, tunicColor, "#C8956E", 2.5);

  // Side torso
  fillRoundRect(ctx, cx - 6 + leanX, oy + 18 + crouchShift - bob * 0.5, 13, 17, 5, tunicColor, "#111C2A", 1.3);
  ctx.fillStyle = trimColor;
  ctx.fillRect(cx - 5 + leanX, oy + 28 + crouchShift - bob * 0.5, 12, 2.5);

  if (accId === "travel_scarf") {
    ctx.fillStyle = capeColor;
    ctx.fillRect(cx - 6 + leanX, oy + 19 + crouchShift - bob * 0.5, 13, 3.2);
  } else if (accId === "brass_compass") {
    ctx.fillStyle = "#FFE59E";
    ctx.beginPath();
    ctx.arc(cx + 4 + leanX, oy + 23 + crouchShift - bob * 0.5, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Open hood + visible side profile face + long dark-brown hair
  ctx.fillStyle = tunicColor;
  ctx.beginPath();
  ctx.arc(cx + leanX, oy + 12 + crouchShift - bob * 0.5, 9.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  if (accId === "karakul_cap") {
    fillRoundRect(ctx, cx - 6.5 + leanX, oy + 2 + crouchShift - bob * 0.5, 13, 5.5, 2.8, "#1E2B3E", trimColor, 1.1);
  }

  // Long dark-brown hair flowing over back/shoulder in side profile
  ctx.fillStyle = "#2F1D14";
  ctx.beginPath();
  ctx.ellipse(cx - 1.2 + leanX - stride * 0.6, oy + 19.5 + crouchShift - bob * 0.4, 3.8, 8.6, 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4A2E20";
  ctx.fillRect(cx - 2.6 + leanX, oy + 15 + crouchShift - bob * 0.4, 1.6, 7.5);

  // Visible face profile looking right
  ctx.fillStyle = "#E2B28A";
  ctx.beginPath();
  ctx.ellipse(cx + 3.5 + leanX, oy + 13 + crouchShift - bob * 0.5, 5.2, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2F1D14";
  ctx.fillRect(cx + 1.2 + leanX, oy + 8.4 + crouchShift - bob * 0.5, 5.2, 2.2);
  ctx.fillStyle = "#2A1E17";
  ctx.fillRect(cx + 4.8 + leanX, oy + 11.8 + crouchShift - bob * 0.5, 2, 2.2);

  // Front arm (holding Fanoos or Rescue Line or swinging)
  const fx = fanoos ? cx + 16 + leanX : grapple ? cx + 15 : cx + 8 + leanX + stride * 4;
  const fy = fanoos ? oy + 24 + crouchShift : grapple ? oy + 13 : oy + 29 + crouchShift;
  drawLimb(ctx, cx + 3 + leanX, oy + 21 + crouchShift, fx, fy, 4.4, tunicColor, "#D9A882", 2.8);

  if (fanoos) {
    ctx.fillStyle = "rgba(232,180,91,0.4)";
    ctx.beginPath();
    ctx.arc(fx + 2, fy + 4, 8.5, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, fx - 2, fy + 1, 7, 8, 2, "#E8B45B", "#5C3D28", 1);
  }
}

export function paintHeroineSpriteSheet(ctx, avatar = {}) {
  // Row 0: Down
  drawHeroineTopDown(ctx, 0, 0, "down", 0, { avatar });
  drawHeroineTopDown(ctx, 48, 0, "down", 0.5, { avatar });
  drawHeroineTopDown(ctx, 96, 0, "down", -0.5, { avatar });
  drawHeroineTopDown(ctx, 144, 0, "down", 0, { sneak: true, avatar });
  drawHeroineTopDown(ctx, 192, 0, "down", 0, { fanoos: true, avatar });
  // Row 1: Up
  drawHeroineTopDown(ctx, 0, 52, "up", 0, { avatar });
  drawHeroineTopDown(ctx, 48, 52, "up", 0.5, { avatar });
  drawHeroineTopDown(ctx, 96, 52, "up", -0.5, { avatar });
  drawHeroineTopDown(ctx, 144, 52, "up", 0, { sneak: true, avatar });
  drawHeroineTopDown(ctx, 192, 52, "up", 0, { fanoos: true, avatar });
  // Row 2: Side (Right, flipped in Phaser for Left)
  drawHeroineTopDown(ctx, 0, 104, "side", 0, { avatar });
  drawHeroineTopDown(ctx, 48, 104, "side", 0.55, { avatar });
  drawHeroineTopDown(ctx, 96, 104, "side", -0.55, { avatar });
  drawHeroineTopDown(ctx, 144, 104, "side", 0, { sneak: true, avatar });
  drawHeroineTopDown(ctx, 192, 104, "side", 0, { fanoos: true, avatar });
  // Row 3: Actions
  drawHeroineTopDown(ctx, 0, 156, "side", 0.5, { dash: true, avatar });
  drawHeroineTopDown(ctx, 48, 156, "side", 0, { grapple: true, avatar });
  drawHeroineTopDown(ctx, 96, 156, "down", 0, { celebrate: true, avatar });
  drawHeroineTopDown(ctx, 144, 156, "down", 0.25, { avatar });
  drawHeroineTopDown(ctx, 192, 156, "down", 0, { sneak: true, avatar });
  // Row 4: Swimming & Flail/Drown (20..24)
  drawHeroineTopDown(ctx, 0, 208, "down", 0.35, { swim: true, avatar });
  drawHeroineTopDown(ctx, 48, 208, "up", 0.35, { swim: true, avatar });
  drawHeroineTopDown(ctx, 96, 208, "side", 0.35, { swim: true, avatar });
  drawHeroineTopDown(ctx, 144, 208, "side", 0.6, { swim: true, stroke: true, avatar });
  drawHeroineTopDown(ctx, 192, 208, "down", 0, { drown: true, avatar });
  // Row 5: Expressive Mood Poses (25..29)
  drawHeroineTopDown(ctx, 0, 260, "down", 0, { mood: "sad", avatar });
  drawHeroineTopDown(ctx, 48, 260, "down", 0, { mood: "laugh", avatar });
  drawHeroineTopDown(ctx, 96, 260, "down", 0, { mood: "angry", avatar });
  drawHeroineTopDown(ctx, 144, 260, "down", 0, { mood: "fear", avatar });
  drawHeroineTopDown(ctx, 192, 260, "down", 0, { mood: "wave", avatar });
}

export function drawHeroinePreviewFrame(ctx, width, height, avatar = {}, dir = "down", phase = 0, options = {}) {
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  const scale = Math.min(width / 48, height / 52);
  ctx.imageSmoothingEnabled = false;
  ctx.translate((width - 48 * scale) * 0.5, (height - 52 * scale) * 0.5);
  ctx.scale(scale, scale);
  drawHeroineTopDown(ctx, 0, 0, dir, phase, { ...options, avatar });
  ctx.restore();
}

export function applyHeroineOutfitToScene(scene, avatar = {}) {
  if (!scene?.textures?.exists("heroine")) return;
  const tex = scene.textures.get("heroine");
  const canvas = tex?.getCanvas?.() || tex?.getSourceImage?.();
  if (!canvas || typeof canvas.getContext !== "function") return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  paintHeroineSpriteSheet(ctx, avatar);
  if (typeof tex.refresh === "function") {
    tex.refresh();
  }
}

// ---------------------------------------------------------------------------
// MIKO — 3/4 Top-Down Sheet (15 frames: 5 cols x 3 rows, 44x48 each)
// Terracotta-orange jacket, navy trousers, brown clue satchel, expressive face
// ---------------------------------------------------------------------------
function drawMikoTopDown(ctx, ox, oy, dir, phase, wave = false) {
  const cx = ox + 22;
  const baseY = oy + 41;
  const stride = Math.sin(phase * Math.PI);
  const bob = Math.abs(stride) * 1.8;

  drawHumanShadow(ctx, cx, baseY + 2, 11, 5);

  if (dir === "down") {
    drawLimb(ctx, cx - 4, baseY - 11, cx - 4 - stride * 1.5, baseY - 1 + stride * 2.5, 4.6, "#1E3046", "#3D291C", 2.6);
    drawLimb(ctx, cx + 4, baseY - 11, cx + 4 + stride * 1.5, baseY - 1 - stride * 2.5, 4.6, "#1E3046", "#3D291C", 2.6);

    // Orange jacket + cream undershirt + satchel strap
    fillRoundRect(ctx, cx - 8, oy + 17 - bob * 0.5, 16, 15, 5, "#C56B4B", "#5C2D1B", 1.3);
    ctx.fillStyle = "#F4EBDD";
    ctx.fillRect(cx - 2, oy + 18 - bob * 0.5, 4, 12);
    ctx.strokeStyle = "#5C3D28";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 6, oy + 18 - bob * 0.5);
    ctx.lineTo(cx + 6, oy + 31 - bob * 0.5);
    ctx.stroke();

    // Arms
    drawLimb(ctx, cx - 8, oy + 20, cx - 13, oy + 28 + stride * 3, 4, "#C56B4B", "#DFAF88", 2.5);
    drawLimb(ctx, cx + 8, oy + 20, wave ? cx + 14 : cx + 13, wave ? oy + 11 : oy + 28 - stride * 3, 4, "#C56B4B", "#DFAF88", 2.5);

    // Head + tousled dark hair + cheerful face
    ctx.fillStyle = "#DFAF88";
    ctx.beginPath();
    ctx.arc(cx, oy + 11.5 - bob * 0.5, 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2A1E17";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = "#2F1D14";
    ctx.beginPath();
    ctx.arc(cx, oy + 8.5 - bob * 0.5, 7.6, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 6.5, oy + 7.5 - bob * 0.5, 13, 3.2);

    // Eyes & grin
    ctx.fillStyle = "#2A1E17";
    ctx.fillRect(cx - 3.2, oy + 11.2 - bob * 0.5, 1.7, 2);
    ctx.fillRect(cx + 1.6, oy + 11.2 - bob * 0.5, 1.7, 2);
    ctx.fillStyle = "#8C4233";
    ctx.fillRect(cx - 2, oy + 14.8 - bob * 0.5, 4, 1.3);
    return;
  }

  if (dir === "up") {
    drawLimb(ctx, cx - 4, baseY - 11, cx - 4 + stride * 1.5, baseY - 1 - stride * 2.5, 4.6, "#1E3046", "#3D291C", 2.6);
    drawLimb(ctx, cx + 4, baseY - 11, cx + 4 - stride * 1.5, baseY - 1 + stride * 2.5, 4.6, "#1E3046", "#3D291C", 2.6);

    drawLimb(ctx, cx - 8, oy + 20, cx - 12, oy + 27 - stride * 2.5, 4, "#C56B4B", "#DFAF88", 2.5);
    drawLimb(ctx, cx + 8, oy + 20, cx + 12, oy + 27 + stride * 2.5, 4, "#C56B4B", "#DFAF88", 2.5);

    fillRoundRect(ctx, cx - 8, oy + 17 - bob * 0.5, 16, 15, 5, "#C56B4B", "#5C2D1B", 1.3);
    // Clue satchel on hip/back
    fillRoundRect(ctx, cx + 1, oy + 23 - bob * 0.5, 8, 8, 2, "#7C4E2D", "#2A1E17", 1.1);

    // Back of hair
    ctx.fillStyle = "#2F1D14";
    ctx.beginPath();
    ctx.arc(cx, oy + 11 - bob * 0.5, 7.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1E120C";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    return;
  }

  // Side 3/4 view (Right)
  drawLimb(ctx, cx - 1, baseY - 11, cx - 4 - stride * 6, baseY - 1, 4.6, "#1E3046", "#3D291C", 2.6);
  drawLimb(ctx, cx + 2, baseY - 11, cx + 4 + stride * 6, baseY - 1, 4.6, "#1E3046", "#3D291C", 2.6);
  drawLimb(ctx, cx - 1, oy + 20, cx - 5 - stride * 3, oy + 28, 3.8, "#B35B3D", "#C8956E", 2.3);

  fillRoundRect(ctx, cx - 6, oy + 17 - bob * 0.5, 12, 15, 4.5, "#C56B4B", "#5C2D1B", 1.3);
  fillRoundRect(ctx, cx - 7, oy + 24 - bob * 0.5, 7, 7, 2, "#7C4E2D", "#2A1E17", 1);

  ctx.fillStyle = "#DFAF88";
  ctx.beginPath();
  ctx.arc(cx + 1, oy + 11.5 - bob * 0.5, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2F1D14";
  ctx.beginPath();
  ctx.arc(cx - 1, oy + 9.5 - bob * 0.5, 7.2, Math.PI * 0.75, Math.PI * 1.9);
  ctx.fill();
  ctx.fillStyle = "#2A1E17";
  ctx.fillRect(cx + 3.5, oy + 11.2 - bob * 0.5, 1.8, 2);

  drawLimb(ctx, cx + 2, oy + 20, wave ? cx + 11 : cx + 6 + stride * 4, wave ? oy + 12 : oy + 27, 4, "#C56B4B", "#DFAF88", 2.5);
}

// ---------------------------------------------------------------------------
// GUARD — 3/4 Top-Down Sheet (15 frames: 5 cols x 3 rows, 50x54 each)
// Heavy stone-brown coat, turban, lantern held clearly toward facing direction
// ---------------------------------------------------------------------------
function drawGuardTopDown(ctx, ox, oy, dir, phase, alert = false) {
  const cx = ox + 25;
  const baseY = oy + 47;
  const stride = Math.sin(phase * Math.PI);
  const bob = Math.abs(stride) * 1.5;

  drawHumanShadow(ctx, cx, baseY + 2, 13, 6);

  const coatColor = alert ? "#8F4230" : "#6D523E";
  const sashColor = alert ? "#E8B45B" : "#C56B4B";

  if (dir === "down") {
    drawLimb(ctx, cx - 5, baseY - 12, cx - 5 - stride * 2, baseY - 1 + stride * 2.5, 5.2, "#3A2C23", "#241913", 3);
    drawLimb(ctx, cx + 5, baseY - 12, cx + 5 + stride * 2, baseY - 1 - stride * 2.5, 5.2, "#3A2C23", "#241913", 3);

    fillRoundRect(ctx, cx - 11, oy + 18 - bob * 0.5, 22, 18, 6, coatColor, "#2A1E17", 1.5);
    ctx.fillStyle = sashColor;
    ctx.fillRect(cx - 10, oy + 29 - bob * 0.5, 20, 3);

    drawLimb(ctx, cx - 10, oy + 21, cx - 15, oy + 31 + stride * 2.5, 4.8, coatColor, "#D19D78", 2.8);
    drawLimb(ctx, cx + 10, oy + 21, cx + 15, oy + 29 - stride * 2, 4.8, coatColor, "#D19D78", 2.8);

    // Held brass lantern forward-right
    ctx.fillStyle = "rgba(255,212,115,0.45)";
    ctx.beginPath();
    ctx.arc(cx + 15, oy + 35, 7, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, cx + 12, oy + 30, 6, 8, 1.5, "#E8B45B", "#3B281E", 1);

    // Face & turban
    ctx.fillStyle = "#D19D78";
    ctx.beginPath();
    ctx.arc(cx, oy + 12.5 - bob * 0.5, 8.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2A1E17";
    ctx.fillRect(cx - 3.5, oy + 12.5 - bob * 0.5, 2, 2);
    ctx.fillRect(cx + 1.5, oy + 12.5 - bob * 0.5, 2, 2);
    // Mustache
    ctx.fillRect(cx - 4, oy + 15.8 - bob * 0.5, 8, 1.8);

    // Turban wrap
    fillRoundRect(ctx, cx - 9, oy + 3.5 - bob * 0.5, 18, 9, 4.5, "#DFC498", "#5C3D28", 1.4);
    ctx.fillStyle = sashColor;
    ctx.fillRect(cx - 2, oy + 5 - bob * 0.5, 4, 5);
    return;
  }

  if (dir === "up") {
    drawLimb(ctx, cx - 5, baseY - 12, cx - 5 + stride * 2, baseY - 1 - stride * 2.5, 5.2, "#3A2C23", "#241913", 3);
    drawLimb(ctx, cx + 5, baseY - 12, cx + 5 - stride * 2, baseY - 1 + stride * 2.5, 5.2, "#3A2C23", "#241913", 3);

    drawLimb(ctx, cx - 10, oy + 21, cx - 15, oy + 29 - stride * 2.5, 4.8, coatColor, "#D19D78", 2.8);
    drawLimb(ctx, cx + 10, oy + 21, cx + 15, oy + 22 + stride * 2, 4.8, coatColor, "#D19D78", 2.8);
    fillRoundRect(ctx, cx + 12, oy + 15, 6, 7, 1.5, "#E8B45B", "#3B281E", 1);

    fillRoundRect(ctx, cx - 11, oy + 18 - bob * 0.5, 22, 18, 6, coatColor, "#2A1E17", 1.5);
    fillRoundRect(ctx, cx - 9, oy + 4 - bob * 0.5, 18, 11, 5, "#DFC498", "#5C3D28", 1.4);
    return;
  }

  // Side 3/4 view (Right)
  drawLimb(ctx, cx - 1, baseY - 12, cx - 5 - stride * 6, baseY - 1, 5.2, "#3A2C23", "#241913", 3);
  drawLimb(ctx, cx + 2, baseY - 12, cx + 5 + stride * 6, baseY - 1, 5.2, "#3A2C23", "#241913", 3);
  drawLimb(ctx, cx - 2, oy + 21, cx - 7 - stride * 3, oy + 31, 4.5, "#594130", "#C08C68", 2.5);

  fillRoundRect(ctx, cx - 8, oy + 18 - bob * 0.5, 16, 18, 5.5, coatColor, "#2A1E17", 1.5);
  ctx.fillStyle = sashColor;
  ctx.fillRect(cx - 7, oy + 29 - bob * 0.5, 14, 2.8);

  ctx.fillStyle = "#D19D78";
  ctx.beginPath();
  ctx.arc(cx + 1.5, oy + 12 - bob * 0.5, 7.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2A1E17";
  ctx.fillRect(cx + 4.5, oy + 11.8 - bob * 0.5, 2, 2);
  ctx.fillRect(cx + 2, oy + 15.2 - bob * 0.5, 5, 1.7);

  fillRoundRect(ctx, cx - 8, oy + 3.5 - bob * 0.5, 16, 8.5, 4, "#DFC498", "#5C3D28", 1.3);

  // Extended arm + brass guard lantern
  drawLimb(ctx, cx + 3, oy + 21, cx + 15, oy + 26, 4.6, coatColor, "#D19D78", 2.7);
  ctx.fillStyle = "rgba(255,212,115,0.45)";
  ctx.beginPath();
  ctx.arc(cx + 16, oy + 32, 7.5, 0, Math.PI * 2);
  ctx.fill();
  fillRoundRect(ctx, cx + 13, oy + 27, 6, 8, 1.5, "#E8B45B", "#3B281E", 1);
}

// ---------------------------------------------------------------------------
// TOWNSPEOPLE & CAPTIVES (4 frames each, 46x50): gentle breathing & greeting
// ---------------------------------------------------------------------------
function drawVillagerTopDown(ctx, ox, oy, palette, frame) {
  const cx = ox + 23;
  const baseY = oy + 43;
  const breath = frame % 2 === 1 ? -1 : 0;
  const wave = frame >= 2;

  drawHumanShadow(ctx, cx, baseY + 2, 11.5, 5.2);

  drawLimb(ctx, cx - 4.5, baseY - 11, cx - 4.5, baseY - 1, 4.8, "#3B2A20", "#2A1E17", 2.7);
  drawLimb(ctx, cx + 4.5, baseY - 11, cx + 4.5, baseY - 1, 4.8, "#3B2A20", "#2A1E17", 2.7);

  fillRoundRect(ctx, cx - 9, oy + 17 + breath, 18, 17, 5, palette.robe, "#2A1E17", 1.3);
  ctx.fillStyle = palette.accent;
  ctx.fillRect(cx - 8, oy + 27 + breath, 16, 3);

  drawLimb(ctx, cx - 9, oy + 20 + breath, cx - 13, oy + 30 + breath, 4.2, palette.robe, "#D8A680", 2.6);
  drawLimb(
    ctx,
    cx + 9,
    oy + 20 + breath,
    wave ? cx + 14 : cx + 13,
    wave ? oy + 12 : oy + 30 + breath,
    4.2,
    palette.robe,
    "#D8A680",
    2.6
  );

  // Head & facial detail
  ctx.fillStyle = "#D8A680";
  ctx.beginPath();
  ctx.arc(cx, oy + 11.5 + breath, 7.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2A1E17";
  ctx.lineWidth = 1.1;
  ctx.stroke();

  if (palette.headwear === "shawl") {
    ctx.fillStyle = palette.headColor;
    ctx.beginPath();
    ctx.arc(cx, oy + 10 + breath, 8.6, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
  } else if (palette.headwear === "cap") {
    fillRoundRect(ctx, cx - 7.5, oy + 4 + breath, 15, 6, 3, palette.headColor, "#2A1E17", 1);
  } else {
    ctx.fillStyle = palette.headColor;
    ctx.beginPath();
    ctx.arc(cx, oy + 8.5 + breath, 7.8, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#2A1E17";
  ctx.fillRect(cx - 3.2, oy + 11 + breath, 1.8, 2);
  ctx.fillRect(cx + 1.4, oy + 11 + breath, 1.8, 2);

  if (palette.beard) {
    ctx.fillStyle = "#EAE2D4";
    ctx.beginPath();
    ctx.ellipse(cx, oy + 17 + breath, 5.2, 4, 0, 0, Math.PI);
    ctx.fill();
  }
}

export function generateGameTextures(scene, avatarCfg = null) {
  if (scene.textures.exists("heroine") && scene.textures.exists("chimney_pot")) {
    if (avatarCfg) {
      applyHeroineOutfitToScene(scene, avatarCfg);
    }
    return;
  }
  // 1. Burka Avenger 3/4 Top-Down Sheet (240x312 -> 5 cols x 6 rows of 48x52)
  {
    const { canvas, ctx } = makeCanvas(240, 312);
    paintHeroineSpriteSheet(ctx, avatarCfg || {});
    registerSheet(scene, "heroine", canvas, 48, 52);
  }

  // 2. Miko 3/4 Top-Down Sheet (220x144 -> 5 cols x 3 rows of 44x48)
  {
    const { canvas, ctx } = makeCanvas(220, 144);
    drawMikoTopDown(ctx, 0, 0, "down", 0);
    drawMikoTopDown(ctx, 44, 0, "down", 0.5);
    drawMikoTopDown(ctx, 88, 0, "down", -0.5);
    drawMikoTopDown(ctx, 132, 0, "down", 0, true);
    drawMikoTopDown(ctx, 176, 0, "down", 0.25);

    drawMikoTopDown(ctx, 0, 48, "up", 0);
    drawMikoTopDown(ctx, 44, 48, "up", 0.5);
    drawMikoTopDown(ctx, 88, 48, "up", -0.5);
    drawMikoTopDown(ctx, 132, 48, "up", 0.35);
    drawMikoTopDown(ctx, 176, 48, "up", -0.35);

    drawMikoTopDown(ctx, 0, 96, "side", 0);
    drawMikoTopDown(ctx, 44, 96, "side", 0.55);
    drawMikoTopDown(ctx, 88, 96, "side", -0.55);
    drawMikoTopDown(ctx, 132, 96, "side", 0, true);
    drawMikoTopDown(ctx, 176, 96, "side", 0.25);

    registerSheet(scene, "miko", canvas, 44, 48);
  }

  // 3. Guard 3/4 Top-Down Sheet (250x162 -> 5 cols x 3 rows of 50x54)
  {
    const { canvas, ctx } = makeCanvas(250, 162);
    drawGuardTopDown(ctx, 0, 0, "down", 0);
    drawGuardTopDown(ctx, 50, 0, "down", 0.5);
    drawGuardTopDown(ctx, 100, 0, "down", -0.5);
    drawGuardTopDown(ctx, 150, 0, "down", 0, true);
    drawGuardTopDown(ctx, 200, 0, "down", 0.35, true);

    drawGuardTopDown(ctx, 0, 54, "up", 0);
    drawGuardTopDown(ctx, 50, 54, "up", 0.5);
    drawGuardTopDown(ctx, 100, 54, "up", -0.5);
    drawGuardTopDown(ctx, 150, 54, "up", 0, true);
    drawGuardTopDown(ctx, 200, 54, "up", 0.35, true);

    drawGuardTopDown(ctx, 0, 108, "side", 0);
    drawGuardTopDown(ctx, 50, 108, "side", 0.55);
    drawGuardTopDown(ctx, 100, 108, "side", -0.55);
    drawGuardTopDown(ctx, 150, 108, "side", 0, true);
    drawGuardTopDown(ctx, 200, 108, "side", 0.35, true);

    registerSheet(scene, "guard", canvas, 50, 54);
  }

  // 4. Townspeople / Captive NPCs (4 frames each, 46x50)
  const npcDefs = {
    npc_merchant: { robe: "#B76E3A", accent: "#E8B45B", headwear: "cap", headColor: "#DFC498" },
    npc_amina: { robe: "#3E7180", accent: "#C56B4B", headwear: "shawl", headColor: "#DFC498" },
    npc_farhan: { robe: "#4D6D7B", accent: "#E8B45B", headwear: "cap", headColor: "#8A5E3E" },
    npc_salma: { robe: "#5E7347", accent: "#E8B45B", headwear: "shawl", headColor: "#C56B4B" },
    npc_elder: { robe: "#E6D8BF", accent: "#5E7347", headwear: "cap", headColor: "#F4EBDD", beard: true },
    npc_citizen: { robe: "#C99E67", accent: "#3E7180", headwear: "hair", headColor: "#332219" },
    npc_child: { robe: "#E09A48", accent: "#3E7180", headwear: "hair", headColor: "#2C1D15" },
    npc_worker: { robe: "#5B7C88", accent: "#C56B4B", headwear: "cap", headColor: "#E5C89E" },
    npc_priest: { robe: "#F4EBDD", accent: "#3E7180", headwear: "cap", headColor: "#F6EFE2", beard: true },
  };
  Object.entries(npcDefs).forEach(([key, pal]) => {
    const { canvas, ctx } = makeCanvas(184, 50);
    for (let f = 0; f < 4; f++) {
      drawVillagerTopDown(ctx, f * 46, 0, pal, f);
    }
    registerSheet(scene, key, canvas, 46, 50);
  });

  // 5. Textured Ground & Architectural Surface Tiles (64x64)
  {
    // Warm sandstone cobbles (Old Town)
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#DEC293";
    ctx.fillRect(0, 0, 64, 64);
    const stones = [
      [2, 2, 28, 18],
      [33, 2, 29, 18],
      [2, 23, 19, 18],
      [24, 23, 24, 18],
      [51, 23, 11, 18],
      [2, 44, 30, 18],
      [35, 44, 27, 18],
    ];
    stones.forEach(([sx, sy, sw, sh], i) => {
      fillRoundRect(ctx, sx, sy, sw, sh, 3, i % 2 === 0 ? "#E7CFA4" : "#D4B584", "#B89362", 1);
      ctx.fillStyle = "rgba(255,244,218,0.22)";
      ctx.fillRect(sx + 2, sy + 2, sw - 4, 3);
    });
    registerCanvas(scene, "tile_oldtown_cobble", canvas);
  }
  {
    // Riverside damp stone quay
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#B9A991";
    ctx.fillRect(0, 0, 64, 64);
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        fillRoundRect(
          ctx,
          c * 32 + 2,
          r * 32 + 2,
          28,
          28,
          3,
          (r + c) % 2 === 0 ? "#C8B89F" : "#AFA089",
          "#867865",
          1
        );
      }
    }
    registerCanvas(scene, "tile_riverside_stone", canvas);
  }
  {
    // Shimmering teal canal water
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#2E6070";
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = "#3E7180";
    ctx.fillRect(0, 0, 64, 32);
    ctx.strokeStyle = "rgba(232,246,248,0.25)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(6, 16);
    ctx.quadraticCurveTo(18, 12, 30, 16);
    ctx.moveTo(36, 44);
    ctx.quadraticCurveTo(48, 40, 58, 44);
    ctx.stroke();
    registerCanvas(scene, "tile_water", canvas);
  }
  {
    // Timber dock pier planks
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#7D5436";
    ctx.fillRect(0, 0, 64, 64);
    for (let y = 2; y < 64; y += 16) {
      fillRoundRect(ctx, 1, y, 62, 13, 1, "#946644", "#4D311D", 1.2);
      ctx.fillStyle = "#3B2415";
      ctx.fillRect(6, y + 5, 2.5, 2.5);
      ctx.fillRect(54, y + 5, 2.5, 2.5);
    }
    registerCanvas(scene, "tile_wood_pier", canvas);
  }
  {
    // Hill Fort stone blocks
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#9D8B74";
    ctx.fillRect(0, 0, 64, 64);
    fillRoundRect(ctx, 2, 2, 36, 28, 2, "#B09D84", "#6E5E4B", 1.2);
    fillRoundRect(ctx, 41, 2, 21, 28, 2, "#A6947C", "#6E5E4B", 1.2);
    fillRoundRect(ctx, 2, 33, 22, 29, 2, "#A6947C", "#6E5E4B", 1.2);
    fillRoundRect(ctx, 27, 33, 35, 29, 2, "#B7A48C", "#6E5E4B", 1.2);
    registerCanvas(scene, "tile_fort_stone", canvas);
  }
  {
    // Dark underground passage floor
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#352A24";
    ctx.fillRect(0, 0, 64, 64);
    fillRoundRect(ctx, 3, 3, 27, 27, 2, "#42342C", "#241B16", 1);
    fillRoundRect(ctx, 33, 3, 28, 27, 2, "#3B2F27", "#241B16", 1);
    fillRoundRect(ctx, 3, 33, 27, 28, 2, "#3B2F27", "#241B16", 1);
    fillRoundRect(ctx, 33, 33, 28, 28, 2, "#46372E", "#241B16", 1);
    registerCanvas(scene, "tile_dark_vault", canvas);
  }
  {
    // Upper terrace sunlit tiles
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#E8CE9F";
    ctx.fillRect(0, 0, 64, 64);
    fillRoundRect(ctx, 2, 2, 28, 28, 2, "#F2DCB4", "#C59763", 1);
    fillRoundRect(ctx, 34, 2, 28, 28, 2, "#EAD0A2", "#C59763", 1);
    fillRoundRect(ctx, 2, 34, 28, 28, 2, "#EAD0A2", "#C59763", 1);
    fillRoundRect(ctx, 34, 34, 28, 28, 2, "#F2DCB4", "#C59763", 1);
    registerCanvas(scene, "tile_upper_terrace", canvas);
  }
  {
    // Interior warm wood plank floor
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#8B603F";
    ctx.fillRect(0, 0, 64, 64);
    for (let x = 0; x < 64; x += 16) {
      ctx.fillStyle = x % 32 === 0 ? "#9C6E49" : "#875D3B";
      ctx.fillRect(x, 0, 15, 64);
      ctx.fillStyle = "#5B3B24";
      ctx.fillRect(x + 15, 0, 1, 64);
    }
    registerCanvas(scene, "tile_interior_floor", canvas);
  }
  {
    // Seamless 128x128 Natural Meadow Grass (multi-shade greens, fine blades, tiny clover, no square grid)
    const S = 128;
    const { canvas, ctx } = makeCanvas(S, S);
    ctx.fillStyle = "#5D8F49";
    ctx.fillRect(0, 0, S, S);

    // Deterministic seeded PRNG so textures stay crisp across sessions
    let seed = 41923;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // Helper to wrap across all 9 tile neighbors for true seamless tiling
    const wrapDraw = (x, y, fn) => {
      for (const dx of [-S, 0, S]) {
        for (const dy of [-S, 0, S]) {
          if (x + dx < -24 || x + dx > S + 24 || y + dy < -24 || y + dy > S + 24) continue;
          fn(x + dx, y + dy);
        }
      }
    };

    // Soft organic tonal meadow patches
    const patchColors = [
      "rgba(75, 118, 57, 0.42)",
      "rgba(108, 159, 82, 0.36)",
      "rgba(84, 134, 63, 0.38)",
      "rgba(122, 173, 91, 0.24)",
      "rgba(64, 102, 49, 0.28)",
    ];
    for (let i = 0; i < 34; i++) {
      const px = rand() * S;
      const py = rand() * S;
      const rx = 10 + rand() * 16;
      const ry = 7 + rand() * 12;
      const rot = rand() * Math.PI;
      const col = patchColors[i % patchColors.length];
      wrapDraw(px, py, (wx, wy) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(wx, wy, rx, ry, rot, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Subtle rich soil speckles underneath grass roots
    for (let i = 0; i < 28; i++) {
      const sx = rand() * S;
      const sy = rand() * S;
      const sr = 1 + rand() * 1.4;
      wrapDraw(sx, sy, (wx, wy) => {
        ctx.fillStyle = "rgba(62, 54, 34, 0.22)";
        ctx.beginPath();
        ctx.arc(wx, wy, sr, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Layered directional grass blades (dark shadow blades, mid blades, sunlit tips)
    const bladeColors = ["#446E36", "#6EA454", "#89BE6B", "#9AD078", "#507F40"];
    for (let i = 0; i < 95; i++) {
      const gx = rand() * S;
      const gy = rand() * S;
      const h = 4 + rand() * 5.5;
      const lean = (rand() - 0.4) * 5;
      const col = bladeColors[i % bladeColors.length];
      const lw = 1.1 + rand() * 0.7;
      wrapDraw(gx, gy, (wx, wy) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + lean * 0.4, wy - h * 0.6, wx + lean, wy - h);
        ctx.stroke();
      });
    }

    // Tiny clover & meadow flower dots
    for (let i = 0; i < 10; i++) {
      const fx = rand() * S;
      const fy = rand() * S;
      const isWhite = i % 3 === 0;
      wrapDraw(fx, fy, (wx, wy) => {
        ctx.fillStyle = isWhite ? "rgba(255, 250, 232, 0.72)" : "rgba(246, 214, 102, 0.62)";
        ctx.beginPath();
        ctx.arc(wx, wy, 1.35, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    registerCanvas(scene, "tile_forest_grass", canvas);
  }
  {
    // Seamless 128x128 Lush Courtyard & Garden Grass
    const S = 128;
    const { canvas, ctx } = makeCanvas(S, S);
    ctx.fillStyle = "#568E4A";
    ctx.fillRect(0, 0, S, S);

    let seed = 88217;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const wrapDraw = (x, y, fn) => {
      for (const dx of [-S, 0, S]) {
        for (const dy of [-S, 0, S]) {
          if (x + dx < -22 || x + dx > S + 22 || y + dy < -22 || y + dy > S + 22) continue;
          fn(x + dx, y + dy);
        }
      }
    };

    const lawnShades = [
      "rgba(70, 125, 58, 0.36)",
      "rgba(104, 165, 84, 0.32)",
      "rgba(124, 182, 98, 0.22)",
    ];
    for (let i = 0; i < 28; i++) {
      const px = rand() * S;
      const py = rand() * S;
      const rx = 9 + rand() * 14;
      const ry = 7 + rand() * 11;
      const rot = rand() * Math.PI;
      const col = lawnShades[i % lawnShades.length];
      wrapDraw(px, py, (wx, wy) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(wx, wy, rx, ry, rot, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    const lawnBlades = ["#45763B", "#6BA657", "#88C46D", "#A1D881"];
    for (let i = 0; i < 82; i++) {
      const gx = rand() * S;
      const gy = rand() * S;
      const h = 3.5 + rand() * 4.5;
      const lean = (rand() - 0.45) * 4.2;
      const col = lawnBlades[i % lawnBlades.length];
      wrapDraw(gx, gy, (wx, wy) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + lean, wy - h);
        ctx.stroke();
      });
    }

    registerCanvas(scene, "tile_garden_grass", canvas);
  }
  {
    // Warm sunlit village & forest dirt footpath
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#C9A675";
    ctx.fillRect(0, 0, 64, 64);
    fillRoundRect(ctx, 4, 4, 26, 24, 8, "#D4B382", null, 0);
    fillRoundRect(ctx, 34, 34, 24, 24, 8, "#BEA06D", null, 0);
    ctx.fillStyle = "rgba(154, 118, 72, 0.45)";
    [[14, 14, 2.1], [48, 18, 1.8], [22, 48, 2.3], [40, 52, 1.7], [54, 8, 1.5], [10, 34, 1.6]].forEach(
      ([px, py, r]) => {
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    );
    registerCanvas(scene, "tile_dirt_path", canvas);
  }
  {
    // Golden coastal beach sand
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#E7CFA0";
    ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = "rgba(191,154,96,0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(4, 16);
    ctx.quadraticCurveTo(20, 12, 36, 16);
    ctx.moveTo(26, 46);
    ctx.quadraticCurveTo(44, 42, 60, 46);
    ctx.stroke();
    ctx.fillStyle = "#F5E5C4";
    ctx.beginPath();
    ctx.arc(16, 40, 2.2, 0, Math.PI * 2);
    ctx.arc(49, 22, 1.8, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "tile_coastal_sand", canvas);
  }
  {
    // Highland mountain valley rock
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#7D7A72";
    ctx.fillRect(0, 0, 64, 64);
    fillRoundRect(ctx, 2, 2, 30, 28, 4, "#8E8B82", "#59564E", 1.2);
    fillRoundRect(ctx, 34, 2, 28, 28, 4, "#747168", "#59564E", 1.2);
    fillRoundRect(ctx, 2, 33, 28, 29, 4, "#747168", "#59564E", 1.2);
    fillRoundRect(ctx, 32, 33, 30, 29, 4, "#8E8B82", "#59564E", 1.2);
    registerCanvas(scene, "tile_mountain_rock", canvas);
  }
  {
    // Bright sunlit sparkling river & ocean water
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#2E849C";
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = "#3A97B0";
    ctx.fillRect(0, 0, 64, 34);
    ctx.strokeStyle = "rgba(235,250,255,0.45)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(6, 14);
    ctx.quadraticCurveTo(18, 10, 32, 14);
    ctx.moveTo(30, 44);
    ctx.quadraticCurveTo(44, 40, 58, 44);
    ctx.stroke();
    registerCanvas(scene, "tile_river_water", canvas);
  }
  {
    // Cool underground cave floor
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#2A2B36";
    ctx.fillRect(0, 0, 64, 64);
    fillRoundRect(ctx, 3, 3, 27, 27, 4, "#353745", "#1C1D26", 1.2);
    fillRoundRect(ctx, 34, 4, 26, 26, 4, "#2F313E", "#1C1D26", 1.2);
    fillRoundRect(ctx, 4, 34, 26, 26, 4, "#2F313E", "#1C1D26", 1.2);
    fillRoundRect(ctx, 33, 33, 28, 28, 4, "#3A3D4D", "#1C1D26", 1.2);
    // Faint mineral crystal speck
    ctx.fillStyle = "#62C4D8";
    ctx.fillRect(15, 16, 3, 3);
    ctx.fillRect(48, 44, 2.5, 2.5);
    registerCanvas(scene, "tile_cave_floor", canvas);
  }
  {
    // Crisp Snowy Highland Ground
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#E6F2F8";
    ctx.fillRect(0, 0, 64, 64);
    fillRoundRect(ctx, 2, 3, 28, 24, 8, "#F2FAFF", null, 0);
    fillRoundRect(ctx, 32, 34, 28, 24, 8, "#DCEAF3", null, 0);
    ctx.strokeStyle = "#C3D8E6";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(6, 46);
    ctx.quadraticCurveTo(18, 42, 30, 46);
    ctx.moveTo(34, 18);
    ctx.quadraticCurveTo(46, 14, 58, 18);
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(14, 14, 2.5, 2.5);
    ctx.fillRect(48, 48, 2.5, 2.5);
    registerCanvas(scene, "tile_snow_ground", canvas);
  }
  {
    // Packed Mountain Snow & Slate Path
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#8C9CAB";
    ctx.fillRect(0, 0, 64, 64);
    fillRoundRect(ctx, 3, 3, 26, 26, 5, "#9BAAB8", "#657482", 1.2);
    fillRoundRect(ctx, 33, 4, 28, 25, 5, "#8494A3", "#657482", 1.2);
    fillRoundRect(ctx, 4, 34, 27, 26, 5, "#8A9AA9", "#657482", 1.2);
    fillRoundRect(ctx, 34, 33, 27, 27, 5, "#9EADBB", "#657482", 1.2);
    // Frosted snow dust along stone seams
    ctx.fillStyle = "rgba(236, 247, 255, 0.72)";
    ctx.fillRect(0, 30, 18, 3);
    ctx.fillRect(42, 30, 16, 3);
    ctx.fillRect(29, 8, 3, 14);
    registerCanvas(scene, "tile_snow_path", canvas);
  }
  {
    // Glistening Alpine Ice Patch
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#9ED7EE";
    ctx.fillRect(0, 0, 64, 64);
    fillRoundRect(ctx, 2, 2, 60, 60, 8, "#B4E3F6", "#6EB3D2", 1.5);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(10, 22);
    ctx.lineTo(26, 10);
    ctx.moveTo(32, 48);
    ctx.lineTo(52, 30);
    ctx.stroke();
    ctx.strokeStyle = "#6FB2D1";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(16, 44);
    ctx.lineTo(28, 38);
    ctx.lineTo(35, 45);
    ctx.stroke();
    registerCanvas(scene, "tile_ice_patch", canvas);
  }

  // 6. Top-Down Props & Stealth Cover
  {
    // Olive stealth bush
    const { canvas, ctx } = makeCanvas(56, 52);
    ctx.fillStyle = "rgba(31,20,14,0.3)";
    ctx.beginPath();
    ctx.ellipse(28, 30, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    [
      [18, 24, 14, "#4A5E35"],
      [38, 25, 14, "#4E6338"],
      [28, 17, 15, "#5E7347"],
      [27, 29, 15, "#556A40"],
      [28, 22, 11, "#708857"],
    ].forEach(([bx, by, br, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#364627";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });
    // Tiny cream blossoms
    ctx.fillStyle = "#F4EBDD";
    [[19, 18], [34, 21], [27, 28]].forEach(([fx, fy]) => {
      ctx.beginPath();
      ctx.arc(fx, fy, 2, 0, Math.PI * 2);
      ctx.fill();
    });
    registerCanvas(scene, "bush_cover", canvas);
  }

  {
    // Walkable natural grass tuft A (clover + multi-tone tall blades)
    const { canvas, ctx } = makeCanvas(36, 28);
    ctx.fillStyle = "rgba(28, 46, 20, 0.22)";
    ctx.beginPath();
    ctx.ellipse(18, 22, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const blades = [
      [11, 22, 6, 11, "#456F36", 1.8],
      [14, 22, 11, 8, "#5F924A", 2.0],
      [17, 23, 16, 6, "#78AD5B", 2.1],
      [20, 23, 21, 7, "#93C86F", 2.0],
      [23, 22, 27, 10, "#5F924A", 1.9],
      [26, 22, 30, 14, "#456F36", 1.7],
    ];
    ctx.lineCap = "round";
    for (const [x1, y1, x2, y2, col, lw] of blades) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 5, x2, y2);
      ctx.stroke();
    }
    ctx.fillStyle = "#FFF7DC";
    ctx.beginPath();
    ctx.arc(13, 14, 1.9, 0, Math.PI * 2);
    ctx.arc(24, 15, 1.6, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "grass_tuft_a", canvas);
  }

  {
    // Walkable natural grass tuft B (curved meadow blades + small golden buttercup)
    const { canvas, ctx } = makeCanvas(34, 26);
    ctx.fillStyle = "rgba(28, 46, 20, 0.2)";
    ctx.beginPath();
    ctx.ellipse(17, 21, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const blades = [
      [10, 21, 5, 12, "#467038", 1.7],
      [14, 21, 12, 7, "#6AA053", 2.0],
      [18, 22, 19, 6, "#88BF68", 2.1],
      [22, 21, 26, 9, "#6AA053", 1.9],
      [24, 21, 29, 14, "#4E7D40", 1.6],
    ];
    ctx.lineCap = "round";
    for (const [x1, y1, x2, y2, col, lw] of blades) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2 + 1, y1 - 4, x2, y2);
      ctx.stroke();
    }
    ctx.fillStyle = "#F7D358";
    ctx.beginPath();
    ctx.arc(20, 12, 2.0, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "grass_tuft_b", canvas);
  }

  {
    // Hanging curtain alcove (indoor stealth)
    const { canvas, ctx } = makeCanvas(52, 44);
    fillRoundRect(ctx, 4, 6, 44, 32, 6, "#A65339", "#5C2B1C", 1.8);
    for (let x = 10; x < 44; x += 8) {
      ctx.fillStyle = "rgba(42,30,23,0.22)";
      ctx.fillRect(x, 8, 3, 28);
    }
    ctx.fillStyle = "#E8B45B";
    ctx.fillRect(4, 4, 44, 4);
    registerCanvas(scene, "curtain_alcove", canvas);
  }

  {
    // Stone pillar (vision blocker!)
    const { canvas, ctx } = makeCanvas(44, 56);
    ctx.fillStyle = "rgba(30,20,14,0.35)";
    ctx.beginPath();
    ctx.ellipse(24, 42, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, 8, 14, 28, 30, 5, "#B79667", "#6B4E2E", 1.8);
    fillRoundRect(ctx, 5, 6, 34, 18, 5, "#E0C292", "#7E5D38", 1.8);
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(11, 10, 22, 10);
    registerCanvas(scene, "stone_pillar", canvas);
  }

  {
    // Olive tree (overhead shaded canopy + trunk)
    const { canvas, ctx } = makeCanvas(84, 88);
    ctx.fillStyle = "rgba(25,18,12,0.3)";
    ctx.beginPath();
    ctx.ellipse(44, 54, 34, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, 36, 44, 12, 22, 4, "#5C3D28", "#2A1E17", 1.5);
    [
      [26, 38, 18, "#4A5E35"],
      [56, 40, 18, "#4E6338"],
      [42, 24, 21, "#5E7347"],
      [42, 42, 18, "#586D42"],
      [40, 32, 15, "#748C59"],
    ].forEach(([tx, ty, tr, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(tx, ty, tr, 0, Math.PI * 2);
      ctx.fill();
    });
    registerCanvas(scene, "olive_tree", canvas);
  }

  {
    // Market spice stall (top-down counter + spice bowls + awning edge)
    const { canvas, ctx } = makeCanvas(96, 64);
    fillRoundRect(ctx, 4, 8, 88, 48, 5, "#7B5032", "#3B2416", 2);
    fillRoundRect(ctx, 8, 12, 80, 16, 3, "#C56B4B", "#5C2D1B", 1.2);
    ctx.fillStyle = "#F4EBDD";
    ctx.fillRect(14, 12, 12, 16);
    ctx.fillRect(42, 12, 12, 16);
    ctx.fillRect(70, 12, 12, 16);
    // Spice bowls on wooden counter
    [
      [22, 40, "#E8B45B"],
      [42, 40, "#C54F36"],
      [62, 40, "#5E7347"],
      [79, 40, "#3E7180"],
    ].forEach(([bx, by, col]) => {
      ctx.fillStyle = "#DFC498";
      ctx.beginPath();
      ctx.arc(bx, by, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });
    registerCanvas(scene, "spice_stall", canvas);
  }

  {
    // Wooden crate stack
    const { canvas, ctx } = makeCanvas(48, 48);
    ctx.fillStyle = "rgba(25,16,10,0.32)";
    ctx.fillRect(7, 11, 38, 34);
    fillRoundRect(ctx, 4, 4, 38, 38, 3, "#9C6D46", "#4D321E", 1.8);
    ctx.strokeStyle = "#6C472A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, 8);
    ctx.lineTo(38, 38);
    ctx.moveTo(38, 8);
    ctx.lineTo(8, 38);
    ctx.stroke();
    ctx.strokeRect(9, 9, 28, 28);
    registerCanvas(scene, "crate_stack", canvas);
  }

  {
    // Indigo / Saffron Dye Vat
    const { canvas, ctx } = makeCanvas(52, 52);
    fillRoundRect(ctx, 4, 4, 44, 44, 22, "#B99A73", "#5C432B", 2);
    ctx.fillStyle = "#2E5A78";
    ctx.beginPath();
    ctx.arc(26, 26, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#548AA8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(26, 26, 10, 0.3, 2.2);
    ctx.stroke();
    registerCanvas(scene, "dye_vat", canvas);
  }

  {
    // Moored River Cargo Boat (130x68)
    const { canvas, ctx } = makeCanvas(130, 68);
    ctx.fillStyle = "rgba(18,38,48,0.4)";
    ctx.beginPath();
    ctx.ellipse(65, 38, 60, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#6B4429";
    ctx.beginPath();
    ctx.moveTo(10, 34);
    ctx.quadraticCurveTo(30, 8, 68, 10);
    ctx.lineTo(116, 14);
    ctx.quadraticCurveTo(125, 34, 116, 54);
    ctx.lineTo(68, 58);
    ctx.quadraticCurveTo(30, 60, 10, 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#3D2414";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Inner timber deck
    fillRoundRect(ctx, 26, 17, 84, 34, 8, "#9B6D47", "#52351F", 1.5);
    for (let x = 36; x < 105; x += 14) {
      ctx.fillStyle = "rgba(61,36,20,0.35)";
      ctx.fillRect(x, 18, 1.5, 32);
    }
    // Canvas roll
    fillRoundRect(ctx, 32, 22, 18, 24, 4, "#DFC498", "#8B6941", 1.2);
    registerCanvas(scene, "mooring_boat", canvas);
  }

  {
    // Stairs Up / Down pads (64x64)
    ["stair_up", "stair_down"].forEach((key) => {
      const isUp = key === "stair_up";
      const { canvas, ctx } = makeCanvas(64, 64);
      fillRoundRect(ctx, 2, 2, 60, 60, 4, "#C5A374", "#5C3D28", 2);
      for (let i = 0; i < 6; i++) {
        const y = 6 + i * 9;
        const shade = isUp ? 232 - i * 10 : 178 + i * 10;
        ctx.fillStyle = `rgb(${shade}, ${Math.round(shade * 0.85)}, ${Math.round(shade * 0.63)})`;
        ctx.fillRect(6, y, 52, 7);
        ctx.fillStyle = "rgba(42,30,23,0.35)";
        ctx.fillRect(6, y + 6, 52, 1.5);
      }
      // Subtle brass directional chevron
      ctx.strokeStyle = isUp ? "#E8B45B" : "#3E7180";
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (isUp) {
        ctx.moveTo(22, 38);
        ctx.lineTo(32, 24);
        ctx.lineTo(42, 38);
      } else {
        ctx.moveTo(22, 26);
        ctx.lineTo(32, 40);
        ctx.lineTo(42, 26);
      }
      ctx.stroke();
      registerCanvas(scene, key, canvas);
    });
  }

  {
    // Wood Door & Iron Gate barriers
    const { canvas, ctx } = makeCanvas(56, 22);
    fillRoundRect(ctx, 1, 2, 54, 18, 3, "#6E462A", "#2A1E17", 2);
    ctx.fillStyle = "#E8B45B";
    fillRoundRect(ctx, 22, 7, 12, 8, 2, "#E8B45B", "#5C3D28", 1);
    registerCanvas(scene, "door_wood", canvas);

    const { canvas: c2, ctx: g2 } = makeCanvas(72, 26);
    g2.clearRect(0, 0, 72, 26);
    fillRoundRect(g2, 2, 4, 68, 18, 3, "#364552", "#1B252E", 2);
    for (let x = 10; x < 64; x += 11) {
      g2.fillStyle = "#E8B45B";
      g2.fillRect(x, 6, 4, 14);
    }
    registerCanvas(scene, "door_iron_gate", c2);
  }

  // 7. Collectible Icons & Puzzle Objects
  {
    // Brass Lantern Pickup (40x44) — the 14 stolen city lanterns!
    const { canvas, ctx } = makeCanvas(40, 44);
    ctx.fillStyle = "rgba(232,180,91,0.34)";
    ctx.beginPath();
    ctx.arc(20, 24, 17, 0, Math.PI * 2);
    ctx.fill();
    // Ring handle
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(20, 8, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    // Dome cap
    fillRoundRect(ctx, 11, 12, 18, 6, 3, "#D3963F", "#5C3D28", 1.4);
    // Glowing glass body
    fillRoundRect(ctx, 12, 18, 16, 17, 3, "#FFF3C4", "#B87A2A", 1.6);
    ctx.strokeStyle = "#B87A2A";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(20, 18);
    ctx.lineTo(20, 35);
    ctx.stroke();
    // Base
    fillRoundRect(ctx, 10, 35, 20, 5, 2, "#D3963F", "#5C3D28", 1.4);
    registerCanvas(scene, "brass_lantern_item", canvas);
  }

  {
    // Brass Key
    const { canvas, ctx } = makeCanvas(32, 32);
    ctx.fillStyle = "rgba(232,180,91,0.32)";
    ctx.beginPath();
    ctx.arc(16, 16, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#5C3D28";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(11, 16, 5, 0, Math.PI * 2);
    ctx.moveTo(16, 16);
    ctx.lineTo(27, 16);
    ctx.moveTo(23, 16);
    ctx.lineTo(23, 21);
    ctx.moveTo(26, 16);
    ctx.lineTo(26, 20);
    ctx.stroke();
    ctx.strokeStyle = "#FFE082";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    registerCanvas(scene, "key_item", canvas);
  }

  {
    // High-Contrast Golden Coin + 6-Frame Spinning Spritesheet (34x34 each -> 204x34)
    const drawCoinFrame = (ctx, ox, rxScale, glintPhase) => {
      const cx = ox + 17;
      const cy = 17;
      const ry = 12;
      const rx = Math.max(3.2, ry * rxScale);

      // Soft dark-gold aura for crisp contrast on white snow, dark caves, and green grass
      ctx.fillStyle = "rgba(42, 30, 23, 0.28)";
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, rx + 2.5, ry + 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255, 212, 82, 0.32)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx + 3.8, ry + 3.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Side thickness when coin is edge-on
      if (rxScale < 0.85) {
        ctx.fillStyle = "#9C5B12";
        ctx.beginPath();
        ctx.ellipse(cx + 2, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer dark bronze rim
      ctx.fillStyle = "#7D480F";
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx + 1.2, ry + 1.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Burnished gold coin face
      ctx.fillStyle = "#F5BA3B";
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Inner recessed golden medallion
      ctx.fillStyle = "#FFE066";
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(1.8, rx * 0.76), ry * 0.76, 0, 0, Math.PI * 2);
      ctx.fill();

      // Center diamond/star motif when facing front
      if (rxScale > 0.38) {
        const ew = Math.max(1.5, 4.2 * rxScale);
        ctx.fillStyle = "#B86E14";
        ctx.beginPath();
        ctx.moveTo(cx, cy - 5.2);
        ctx.lineTo(cx + ew, cy);
        ctx.lineTo(cx, cy + 5.2);
        ctx.lineTo(cx - ew, cy);
        ctx.closePath();
        ctx.fill();
      }

      // Sweeping specular glint across coin
      const gx = cx - rx * 0.45 + glintPhase * rx * 0.9;
      ctx.fillStyle = "rgba(255, 251, 224, 0.85)";
      ctx.beginPath();
      ctx.ellipse(gx, cy - 4.5, Math.max(1.2, 2.2 * rxScale), 2.4, -0.4, 0, Math.PI * 2);
      ctx.fill();
    };

    const { canvas: sheetCanvas, ctx: sCtx } = makeCanvas(204, 34);
    const scales = [1.0, 0.78, 0.42, 0.22, 0.42, 0.78];
    scales.forEach((sc, idx) => {
      drawCoinFrame(sCtx, idx * 34, sc, idx / 5);
    });
    registerSheet(scene, "coin_sheet", sheetCanvas, 34, 34);

    // Static high-detail coin alias
    const { canvas: staticCoin, ctx: cCtx } = makeCanvas(34, 34);
    drawCoinFrame(cCtx, 0, 1.0, 0.25);
    registerCanvas(scene, "coin", staticCoin);
  }

  {
    // Lantern Spark Fragment
    const { canvas, ctx } = makeCanvas(28, 32);
    ctx.fillStyle = "rgba(232,180,91,0.34)";
    ctx.beginPath();
    ctx.arc(14, 16, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E8B45B";
    ctx.beginPath();
    ctx.moveTo(14, 3);
    ctx.lineTo(24, 16);
    ctx.lineTo(14, 29);
    ctx.lineTo(4, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFF7DC";
    ctx.beginPath();
    ctx.moveTo(14, 8);
    ctx.lineTo(19, 16);
    ctx.lineTo(14, 24);
    ctx.lineTo(9, 16);
    ctx.closePath();
    ctx.fill();
    registerCanvas(scene, "lantern_fragment", canvas);
  }

  {
    // Treasure Chest (closed + open)
    const { canvas, ctx } = makeCanvas(44, 40);
    fillRoundRect(ctx, 4, 10, 36, 24, 4, "#8C5932", "#3B2212", 2);
    fillRoundRect(ctx, 4, 8, 36, 10, 4, "#A76D3F", "#3B2212", 1.8);
    ctx.fillStyle = "#E8B45B";
    ctx.fillRect(10, 8, 4, 26);
    ctx.fillRect(30, 8, 4, 26);
    fillRoundRect(ctx, 18, 15, 8, 7, 2, "#FFE082", "#5C3D28", 1.2);
    registerCanvas(scene, "chest", canvas);
  }

  {
    // Clue Scroll
    const { canvas, ctx } = makeCanvas(34, 34);
    ctx.fillStyle = "rgba(232,180,91,0.3)";
    ctx.beginPath();
    ctx.arc(17, 17, 14, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, 7, 6, 20, 22, 3, "#F4EBDD", "#8A5E3B", 1.5);
    ctx.fillStyle = "#5C3D28";
    ctx.fillRect(10, 11, 14, 2);
    ctx.fillRect(10, 16, 12, 2);
    ctx.fillStyle = "#C56B4B";
    ctx.beginPath();
    ctx.arc(21, 22, 3.2, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "clue_scroll", canvas);
  }

  {
    // Fanoos Clue / Secret Wall Rune
    const { canvas, ctx } = makeCanvas(44, 44);
    ctx.strokeStyle = "#76C7D8";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(22, 22, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(22, 8);
    ctx.lineTo(34, 22);
    ctx.lineTo(22, 36);
    ctx.lineTo(10, 22);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "#D4F5FC";
    ctx.beginPath();
    ctx.arc(22, 22, 4, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "fanoos_clue_mark", canvas);
  }

  {
    // Secret Cracked Wall Block (fades away when opened with Fanoos!)
    const { canvas, ctx } = makeCanvas(56, 56);
    fillRoundRect(ctx, 2, 2, 52, 52, 4, "#C5A072", "#5C3D28", 2);
    ctx.strokeStyle = "#46C1D4";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(18, 6);
    ctx.lineTo(26, 22);
    ctx.lineTo(20, 34);
    ctx.lineTo(34, 50);
    ctx.moveTo(26, 22);
    ctx.lineTo(42, 28);
    ctx.stroke();
    registerCanvas(scene, "secret_crack_wall", canvas);
  }

  {
    // Rescue Line Brass Anchor Ring
    const { canvas, ctx } = makeCanvas(42, 42);
    fillRoundRect(ctx, 13, 13, 16, 16, 8, "#5C3D28", "#2A1E17", 1.5);
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(21, 21, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#FFF4CE";
    ctx.beginPath();
    ctx.arc(21, 21, 3.5, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "grapple_ring", canvas);
  }

  // Symbol Dials + Lever Switch
  ["sun", "crescent", "star"].forEach((sym) => {
    const { canvas, ctx } = makeCanvas(44, 44);
    fillRoundRect(ctx, 3, 3, 38, 38, 19, "#6D543D", "#2A1E17", 2);
    ctx.strokeStyle = "#E8B45B";
    ctx.fillStyle = "#E8B45B";
    ctx.lineWidth = 2.2;
    if (sym === "sun") {
      ctx.beginPath();
      ctx.arc(22, 22, 7, 0, Math.PI * 2);
      ctx.fill();
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(22 + Math.cos(ang) * 10, 22 + Math.sin(ang) * 10);
        ctx.lineTo(22 + Math.cos(ang) * 14, 22 + Math.sin(ang) * 14);
        ctx.stroke();
      }
    } else if (sym === "crescent") {
      ctx.beginPath();
      ctx.arc(20, 22, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#6D543D";
      ctx.beginPath();
      ctx.arc(25, 20, 8.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 12 : 5;
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = 22 + Math.cos(ang) * r;
        const py = 22 + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
    registerCanvas(scene, `switch_dial_${sym}`, canvas);
  });

  {
    const { canvas, ctx } = makeCanvas(42, 42);
    fillRoundRect(ctx, 5, 13, 32, 22, 4, "#5C3D28", "#2A1E17", 1.8);
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(21, 24);
    ctx.lineTo(31, 9);
    ctx.stroke();
    ctx.fillStyle = "#C56B4B";
    ctx.beginPath();
    ctx.arc(31, 9, 5, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "lever_switch", canvas);
  }

  {
    // Checkpoint Brazier
    const { canvas, ctx } = makeCanvas(44, 48);
    fillRoundRect(ctx, 8, 16, 28, 24, 12, "#5C4534", "#2A1E17", 2);
    ctx.fillStyle = "#3E2D22";
    ctx.beginPath();
    ctx.arc(22, 25, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E8B45B";
    ctx.beginPath();
    ctx.arc(22, 24, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFF4CE";
    ctx.beginPath();
    ctx.arc(22, 23, 3, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "checkpoint_brazier", canvas);
  }

  {
    // Exit Sandstone Arch / Ceremonial Dais (84x76)
    const { canvas, ctx } = makeCanvas(84, 76);
    fillRoundRect(ctx, 4, 8, 76, 62, 10, "#DFC498", "#6B4E2E", 2.5);
    fillRoundRect(ctx, 14, 16, 56, 46, 8, "#3E7180", "#1E3046", 2);
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(42, 39, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#FFE79D";
    ctx.beginPath();
    ctx.arc(42, 39, 6, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "exit_portal", canvas);
  }

  {
    // Pebble FX
    const { canvas, ctx } = makeCanvas(18, 18);
    ctx.fillStyle = "#E8B45B";
    ctx.beginPath();
    ctx.arc(9, 9, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#5C3D28";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    registerCanvas(scene, "pebble_fx", canvas);
  }

  // 8. Natural Biome Scenery & Interactive Objects
  {
    // Evergreen Pine Tree (80x90)
    const { canvas, ctx } = makeCanvas(80, 90);
    ctx.fillStyle = "rgba(20,24,18,0.28)";
    ctx.beginPath();
    ctx.ellipse(42, 62, 30, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, 34, 52, 12, 24, 3, "#5C3D28", "#2A1E17", 1.4);
    [
      [40, 44, 27, "#2E5734"],
      [40, 32, 22, "#3B6C41"],
      [40, 20, 15, "#4E8651"],
    ].forEach(([tx, ty, tr, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(tx, ty, tr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1E3B22";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });
    registerCanvas(scene, "pine_tree", canvas);
  }
  {
    // Snow-Dusted Alpine Pine Tree (80x90)
    const { canvas, ctx } = makeCanvas(80, 90);
    ctx.fillStyle = "rgba(48, 72, 92, 0.24)";
    ctx.beginPath();
    ctx.ellipse(42, 62, 30, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, 34, 52, 12, 24, 3, "#5C3D28", "#2A1E17", 1.4);
    [
      [40, 44, 27, "#234934"],
      [40, 32, 22, "#2E5E44"],
      [40, 20, 15, "#3A7454"],
    ].forEach(([tx, ty, tr, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(tx, ty, tr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#173022";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Fresh snow cap on upper foliage
      ctx.fillStyle = "#F2FAFF";
      ctx.beginPath();
      ctx.arc(tx, ty - tr * 0.25, tr * 0.72, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
    });
    registerCanvas(scene, "pine_tree_snow", canvas);
  }
  {
    // Natural Rock Boulder (56x50)
    const { canvas, ctx } = makeCanvas(56, 50);
    ctx.fillStyle = "rgba(25,22,18,0.28)";
    ctx.beginPath();
    ctx.ellipse(29, 34, 23, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, 8, 12, 40, 28, 12, "#8B867D", "#4F4C45", 2);
    fillRoundRect(ctx, 14, 15, 22, 11, 6, "#A6A095", null, 0);
    // Moss highlight
    ctx.fillStyle = "#5E7347";
    ctx.beginPath();
    ctx.ellipse(17, 22, 6, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "rock_boulder", canvas);
  }
  {
    // Snow-Capped Alpine Boulder (56x50)
    const { canvas, ctx } = makeCanvas(56, 50);
    ctx.fillStyle = "rgba(48, 70, 90, 0.24)";
    ctx.beginPath();
    ctx.ellipse(29, 34, 23, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, 8, 12, 40, 28, 12, "#6E7B88", "#3F4A56", 2);
    fillRoundRect(ctx, 11, 11, 32, 13, 7, "#EFF8FE", "#BFD6E6", 1.2);
    registerCanvas(scene, "snow_boulder", canvas);
  }
  {
    // Wildflower Patch (48x44) — walkable natural ground flora
    const { canvas, ctx } = makeCanvas(48, 44);
    [
      [14, 18, "#FFE59E"],
      [28, 14, "#F28B72"],
      [34, 28, "#FFF4CE"],
      [18, 30, "#A9D6E5"],
      [24, 22, "#E8B45B"],
    ].forEach(([fx, fy, col]) => {
      ctx.fillStyle = "#4A6F3B";
      ctx.beginPath();
      ctx.arc(fx, fy + 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.4, 0, Math.PI * 2);
      ctx.fill();
    });
    registerCanvas(scene, "flower_patch", canvas);
  }
  {
    // Waterfall Cascade Ledge (140x92)
    const { canvas, ctx } = makeCanvas(140, 92);
    fillRoundRect(ctx, 6, 4, 128, 30, 8, "#6E6B62", "#3C3A34", 2);
    fillRoundRect(ctx, 26, 22, 88, 60, 10, "#4CB5CE", "#287C94", 1.5);
    ctx.fillStyle = "rgba(244,252,255,0.72)";
    for (let x = 36; x < 104; x += 16) {
      ctx.fillRect(x, 24, 6, 52);
    }
    // Foam pool at base
    ctx.fillStyle = "rgba(245,252,255,0.85)";
    ctx.beginPath();
    ctx.ellipse(70, 80, 48, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "waterfall_ledge", canvas);
  }
  {
    // Wooden Trail Signpost (40x48)
    const { canvas, ctx } = makeCanvas(40, 48);
    ctx.fillStyle = "rgba(25,18,12,0.28)";
    ctx.beginPath();
    ctx.ellipse(20, 40, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, 17, 20, 6, 22, 2, "#5C3D28", "#2A1E17", 1.2);
    fillRoundRect(ctx, 5, 8, 30, 16, 3, "#A8774C", "#4D311D", 1.6);
    ctx.fillStyle = "#F4EBDD";
    ctx.fillRect(10, 13, 20, 2);
    ctx.fillRect(10, 18, 14, 2);
    registerCanvas(scene, "wooden_signpost", canvas);
  }
  {
    // Courtyard Garden Fountain (92x92)
    const { canvas, ctx } = makeCanvas(92, 92);
    ctx.fillStyle = "rgba(25,18,12,0.3)";
    ctx.beginPath();
    ctx.arc(46, 49, 41, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#DFC498";
    ctx.beginPath();
    ctx.arc(46, 46, 39, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8C6846";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#3B92A9";
    ctx.beginPath();
    ctx.arc(46, 46, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#D4B584";
    ctx.beginPath();
    ctx.arc(46, 46, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#EBF9FC";
    ctx.beginPath();
    ctx.arc(46, 46, 5, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "garden_fountain", canvas);
  }
  {
    // Broken Bridge Gap Marker (88x56)
    const { canvas, ctx } = makeCanvas(88, 56);
    fillRoundRect(ctx, 2, 10, 20, 36, 2, "#7D5436", "#3B2415", 1.5);
    fillRoundRect(ctx, 66, 10, 20, 36, 2, "#7D5436", "#3B2415", 1.5);
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(26, 28);
    ctx.lineTo(36, 28);
    ctx.moveTo(52, 28);
    ctx.lineTo(62, 28);
    ctx.stroke();
    registerCanvas(scene, "broken_bridge_gap", canvas);
  }
  {
    // Mysterious Underground Cave Entrance Archway (76x64)
    const { canvas, ctx } = makeCanvas(76, 64);
    fillRoundRect(ctx, 4, 8, 68, 52, 20, "#5C5B63", "#2A2A32", 2.2);
    fillRoundRect(ctx, 16, 18, 44, 42, 16, "#14151D", "#0B0C12", 1.5);
    ctx.fillStyle = "#62C4D8";
    ctx.beginPath();
    ctx.arc(16, 32, 3.5, 0, Math.PI * 2);
    ctx.arc(60, 32, 3.5, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "cave_entrance", canvas);
  }
  {
    // Village Bicycle (58x38) — classic top-down parked/rideable bicycle with basket
    const { canvas, ctx } = makeCanvas(58, 38);
    ctx.fillStyle = "rgba(25,18,12,0.24)";
    ctx.beginPath();
    ctx.ellipse(29, 26, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Rear & front wheels
    [12, 46].forEach((wx) => {
      ctx.strokeStyle = "#2A1E17";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(wx, 21, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#DFC498";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(wx, 21, 6, 0, Math.PI * 2);
      ctx.stroke();
    });
    // Teal frame
    ctx.strokeStyle = "#3E7180";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(12, 21);
    ctx.lineTo(25, 21);
    ctx.lineTo(38, 12);
    ctx.lineTo(22, 12);
    ctx.closePath();
    ctx.moveTo(38, 12);
    ctx.lineTo(46, 21);
    ctx.stroke();
    // Handlebars & brown saddle
    ctx.strokeStyle = "#5C3D28";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(35, 8);
    ctx.lineTo(41, 8);
    ctx.stroke();
    fillRoundRect(ctx, 18, 9, 8, 4, 2, "#5C3D28", "#2A1E17", 1);
    // Front wicker basket
    fillRoundRect(ctx, 41, 9, 9, 7, 2, "#DFC498", "#8A5E3B", 1.2);
    registerCanvas(scene, "village_bicycle", canvas);
  }
  {
    // Carved Wooden Village Bench (64x34)
    const { canvas, ctx } = makeCanvas(64, 34);
    ctx.fillStyle = "rgba(25,18,12,0.28)";
    ctx.fillRect(6, 12, 54, 18);
    fillRoundRect(ctx, 4, 6, 56, 10, 3, "#9C6D46", "#4D321E", 1.5);
    fillRoundRect(ctx, 4, 17, 56, 11, 3, "#B88456", "#4D321E", 1.5);
    ctx.fillStyle = "#364552";
    ctx.fillRect(8, 26, 6, 5);
    ctx.fillRect(50, 26, 6, 5);
    registerCanvas(scene, "village_bench", canvas);
  }
  {
    // Village Wooden Garden Fence (64x24)
    const { canvas, ctx } = makeCanvas(64, 24);
    fillRoundRect(ctx, 2, 8, 60, 6, 2, "#9B6D47", "#4D311D", 1.2);
    [6, 24, 42, 56].forEach((px) => {
      fillRoundRect(ctx, px, 3, 6, 18, 2, "#B88456", "#4D311D", 1.2);
    });
    registerCanvas(scene, "wooden_fence", canvas);
  }
  {
    // Village Brass Street Lamp Post (32x54)
    const { canvas, ctx } = makeCanvas(32, 54);
    ctx.fillStyle = "rgba(25,18,12,0.28)";
    ctx.beginPath();
    ctx.ellipse(16, 46, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, 13, 18, 6, 28, 2, "#364552", "#1B252E", 1.2);
    ctx.fillStyle = "rgba(255,229,158,0.34)";
    ctx.beginPath();
    ctx.arc(16, 13, 13, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, 10, 6, 12, 13, 3, "#FFF3C4", "#B87A2A", 1.5);
    fillRoundRect(ctx, 9, 4, 14, 4, 2, "#364552", "#1B252E", 1);
    registerCanvas(scene, "village_lamp", canvas);
  }
  {
    // Village Square Lantern Pedestal (Empty vs Restored)
    ["pedestal_lantern_empty", "pedestal_lantern_lit"].forEach((key) => {
      const lit = key === "pedestal_lantern_lit";
      const { canvas, ctx } = makeCanvas(52, 58);
      ctx.fillStyle = "rgba(25,18,12,0.32)";
      ctx.beginPath();
      ctx.ellipse(26, 48, 20, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      fillRoundRect(ctx, 10, 32, 32, 18, 4, "#DFC498", "#6B4E2E", 1.8);
      fillRoundRect(ctx, 16, 18, 20, 16, 3, "#C5A072", "#6B4E2E", 1.6);
      if (lit) {
        ctx.fillStyle = "rgba(255,220,120,0.42)";
        ctx.beginPath();
        ctx.arc(26, 14, 18, 0, Math.PI * 2);
        ctx.fill();
        fillRoundRect(ctx, 18, 7, 16, 15, 3, "#FFF3C4", "#B87A2A", 1.6);
        fillRoundRect(ctx, 16, 4, 20, 5, 2, "#D3963F", "#5C3D28", 1.2);
      } else {
        ctx.strokeStyle = "#E8B45B";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(18, 7, 16, 14);
        ctx.setLineDash([]);
      }
      registerCanvas(scene, key, canvas);
    });
  }
  {
    // Footprints & Wax Trail Clue (38x38)
    const { canvas, ctx } = makeCanvas(38, 38);
    ctx.fillStyle = "rgba(232,180,91,0.28)";
    ctx.beginPath();
    ctx.arc(19, 19, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5C3D28";
    ctx.beginPath();
    ctx.ellipse(12, 23, 4, 6, -0.35, 0, Math.PI * 2);
    ctx.ellipse(23, 14, 4, 6, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFE082";
    ctx.beginPath();
    ctx.arc(28, 25, 3, 0, Math.PI * 2);
    ctx.arc(14, 12, 2.2, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "clue_footprint", canvas);
  }

  // 9. Living Gulzar Village Props (Watermill, Birds, Flags, Chimneys)
  {
    // Stone river mill house base (106x74)
    const { canvas, ctx } = makeCanvas(106, 74);
    fillRoundRect(ctx, 8, 8, 90, 58, 6, "#B9A991", "#5C3D28", 2);
    fillRoundRect(ctx, 14, 14, 52, 46, 4, "#C56B4B", "#5C2D1B", 1.5);
    fillRoundRect(ctx, 20, 20, 40, 34, 3, "#DFC498", "#8C583A", 1);
    // Wooden chute beside wheel bay
    fillRoundRect(ctx, 68, 12, 26, 50, 3, "#364552", "#1B252E", 1.5);
    registerCanvas(scene, "watermill_base", canvas);
  }
  {
    // Spinning Wooden Watermill Wheel (76x76)
    const { canvas, ctx } = makeCanvas(76, 76);
    const cx = 38;
    const cy = 38;
    ctx.strokeStyle = "#5C3D28";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#9C6D46";
    ctx.lineWidth = 3.5;
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      ctx.strokeStyle = "#5C3D28";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * 33, cy + Math.sin(ang) * 33);
      ctx.stroke();
      ctx.fillStyle = "#B88456";
      ctx.save();
      ctx.translate(cx + Math.cos(ang) * 29, cy + Math.sin(ang) * 29);
      ctx.rotate(ang);
      ctx.fillRect(-3, -6, 6, 12);
      ctx.restore();
    }
    ctx.fillStyle = "#E8B45B";
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2A1E17";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    registerCanvas(scene, "watermill_wheel", canvas);
  }
  {
    // Songbird 3-frame Sheet (72x22 -> 3 frames of 24x22: 0=perched, 1=wings up, 2=wings down)
    const { canvas, ctx } = makeCanvas(72, 22);
    for (let f = 0; f < 3; f++) {
      const ox = f * 24 + 12;
      const oy = 12;
      // Wing strokes
      if (f === 1) {
        ctx.fillStyle = "#5C3D28";
        ctx.beginPath();
        ctx.ellipse(ox - 2, oy - 5, 7, 3, -0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (f === 2) {
        ctx.fillStyle = "#5C3D28";
        ctx.beginPath();
        ctx.ellipse(ox - 2, oy + 4, 7, 3, 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      // Body & head
      ctx.fillStyle = "#8C5E3C";
      ctx.beginPath();
      ctx.ellipse(ox - 1, oy, 5.5, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F4EBDD";
      ctx.beginPath();
      ctx.arc(ox + 3, oy - 2, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2A1E17";
      ctx.fillRect(ox + 4, oy - 2.6, 1.4, 1.4);
      // Warm beak
      ctx.fillStyle = "#E8B45B";
      ctx.beginPath();
      ctx.moveTo(ox + 6, oy - 2);
      ctx.lineTo(ox + 9.5, oy - 1);
      ctx.lineTo(ox + 6, oy);
      ctx.closePath();
      ctx.fill();
    }
    registerSheet(scene, "bird_sheet", canvas, 24, 22);
  }
  {
    // Fluttering Market Pennant Flags
    [
      ["cloth_flag_gold", "#E8B45B", "#C56B4B"],
      ["cloth_flag_teal", "#3E7180", "#E8B45B"],
      ["cloth_flag_terra", "#C56B4B", "#F4EBDD"],
    ].forEach(([key, colA, colB]) => {
      const { canvas, ctx } = makeCanvas(76, 32);
      for (let f = 0; f < 2; f++) {
        const ox = f * 38;
        ctx.fillStyle = "#5C3D28";
        ctx.fillRect(ox + 4, 3, 3.5, 26);
        ctx.fillStyle = colA;
        ctx.beginPath();
        ctx.moveTo(ox + 7, 5);
        ctx.quadraticCurveTo(ox + 20, f === 0 ? 2 : 9, ox + 34, f === 0 ? 11 : 7);
        ctx.lineTo(ox + 26, 14);
        ctx.lineTo(ox + 33, f === 0 ? 20 : 17);
        ctx.quadraticCurveTo(ox + 18, f === 0 ? 16 : 21, ox + 7, 19);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = colB;
        ctx.fillRect(ox + 11, 10, 6, 4);
      }
      registerSheet(scene, key, canvas, 38, 32);
    });
  }
  {
    // Brick Chimney Top (26x26)
    const { canvas, ctx } = makeCanvas(26, 26);
    fillRoundRect(ctx, 4, 4, 18, 18, 3, "#8C583A", "#3B2416", 1.8);
    fillRoundRect(ctx, 8, 8, 10, 10, 2, "#2A1E17", "#111", 1);
    registerCanvas(scene, "chimney_pot", canvas);
  }

  // 10. Expanded 6-Level Adventure Tiles, Critters, Props & Connected Gates
  {
    // Turquoise Lotus Canal Water (64x64)
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#1E7F8C";
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = "#2695A3";
    ctx.fillRect(0, 0, 64, 30);
    ctx.strokeStyle = "rgba(218, 252, 248, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(6, 18);
    ctx.quadraticCurveTo(22, 13, 38, 18);
    ctx.moveTo(24, 48);
    ctx.quadraticCurveTo(42, 43, 58, 48);
    ctx.stroke();
    registerCanvas(scene, "tile_canal_water", canvas);
  }
  {
    // Starlit Citadel Marble & Slate (64x64)
    const { canvas, ctx } = makeCanvas(64, 64);
    ctx.fillStyle = "#28354B";
    ctx.fillRect(0, 0, 64, 64);
    fillRoundRect(ctx, 2, 2, 28, 28, 3, "#344460", "#1A2436", 1.2);
    fillRoundRect(ctx, 34, 2, 28, 28, 3, "#2D3B54", "#1A2436", 1.2);
    fillRoundRect(ctx, 2, 34, 28, 28, 3, "#2D3B54", "#1A2436", 1.2);
    fillRoundRect(ctx, 34, 34, 28, 28, 3, "#3A4B69", "#1A2436", 1.2);
    ctx.fillStyle = "#E8B45B";
    ctx.fillRect(15, 15, 2, 2);
    ctx.fillRect(47, 47, 2, 2);
    registerCanvas(scene, "tile_citadel_stone", canvas);
  }
  {
    // Cheeky Scarf Goat (48x44)
    const { canvas, ctx } = makeCanvas(48, 44);
    drawHumanShadow(ctx, 24, 37, 15, 6);
    fillRoundRect(ctx, 11, 16, 22, 14, 7, "#F4EBDD", "#5C3D28", 1.6);
    ctx.fillStyle = "#5C3D28";
    ctx.fillRect(14, 29, 4, 8);
    ctx.fillRect(26, 29, 4, 8);
    // Head & horns
    fillRoundRect(ctx, 28, 10, 12, 11, 5, "#EFE2CD", "#5C3D28", 1.5);
    ctx.strokeStyle = "#8C6846";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(31, 11);
    ctx.quadraticCurveTo(28, 4, 33, 4);
    ctx.moveTo(36, 11);
    ctx.quadraticCurveTo(38, 4, 41, 6);
    ctx.stroke();
    // Playful village clover collar
    ctx.strokeStyle = "#5E8C46";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(27, 17);
    ctx.lineTo(31, 24);
    ctx.stroke();
    ctx.fillStyle = "#8AD66B";
    ctx.beginPath();
    ctx.arc(31, 24, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2A1E17";
    ctx.fillRect(35, 14, 2, 2);
    registerCanvas(scene, "critter_goat", canvas);
  }
  {
    // Sleepy Giant Tortoise (56x46)
    const { canvas, ctx } = makeCanvas(56, 46);
    drawHumanShadow(ctx, 28, 36, 21, 8);
    // Feet & head
    ctx.fillStyle = "#6F8A54";
    ctx.strokeStyle = "#2A361E";
    ctx.lineWidth = 1.4;
    [[14, 31], [36, 31], [16, 16], [36, 16]].forEach(([fx, fy]) => {
      ctx.beginPath();
      ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.ellipse(45, 23, 6.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2A1E17";
    ctx.fillRect(47, 21, 2, 2);
    // Patterned dome shell
    ctx.fillStyle = "#5E7347";
    ctx.beginPath();
    ctx.ellipse(26, 23, 17, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2E3B21";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = "#DFC498";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(26, 23, 10, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    registerCanvas(scene, "critter_tortoise", canvas);
  }
  {
    // Rhythmic Beach Crab (42x34)
    const { canvas, ctx } = makeCanvas(42, 34);
    drawHumanShadow(ctx, 21, 26, 14, 5);
    ctx.strokeStyle = "#9C3424";
    ctx.lineWidth = 2.4;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(12, 18 + i * 3);
      ctx.lineTo(5, 21 + i * 4);
      ctx.moveTo(30, 18 + i * 3);
      ctx.lineTo(37, 21 + i * 4);
      ctx.stroke();
    }
    ctx.fillStyle = "#D64E38";
    ctx.beginPath();
    ctx.ellipse(21, 19, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7D2418";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Pincers up
    ctx.fillStyle = "#E66348";
    ctx.beginPath();
    ctx.arc(10, 9, 4.5, 0, Math.PI * 2);
    ctx.arc(32, 9, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFF4CE";
    ctx.fillRect(16, 13, 2.5, 2.5);
    ctx.fillRect(23, 13, 2.5, 2.5);
    registerCanvas(scene, "critter_crab", canvas);
  }
  {
    // Playful River Otter (46x34)
    const { canvas, ctx } = makeCanvas(46, 34);
    drawHumanShadow(ctx, 23, 26, 16, 5);
    fillRoundRect(ctx, 8, 12, 26, 13, 7, "#7E5338", "#3B2416", 1.5);
    fillRoundRect(ctx, 28, 9, 11, 10, 5, "#9A6B4C", "#3B2416", 1.5);
    ctx.fillStyle = "#E5C69F";
    ctx.beginPath();
    ctx.ellipse(34, 15, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2A1E17";
    ctx.fillRect(35, 12, 2, 2);
    registerCanvas(scene, "critter_otter", canvas);
  }
  {
    // Wind-Vane Pinwheel (48x54)
    const { canvas, ctx } = makeCanvas(48, 54);
    fillRoundRect(ctx, 21, 22, 6, 28, 2, "#6E4A2E", "#2A1E17", 1.4);
    const cols = ["#E8B45B", "#C56B4B", "#3E7180", "#F4EBDD"];
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      ctx.save();
      ctx.translate(24, 21);
      ctx.rotate(ang);
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(14, -6);
      ctx.lineTo(16, 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#2A1E17";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = "#141E30";
    ctx.beginPath();
    ctx.arc(24, 21, 4, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "pinwheel_vane", canvas);
  }
  {
    // Bronze Chime Bell / Kettle-Bell Post (44x52)
    const { canvas, ctx } = makeCanvas(44, 52);
    drawHumanShadow(ctx, 22, 44, 13, 5);
    fillRoundRect(ctx, 10, 6, 24, 5, 2, "#5C3D28", "#2A1E17", 1.2);
    fillRoundRect(ctx, 9, 8, 4, 36, 1.5, "#5C3D28", "#2A1E17", 1);
    fillRoundRect(ctx, 31, 8, 4, 36, 1.5, "#5C3D28", "#2A1E17", 1);
    // Hanging brass bell
    ctx.fillStyle = "#E8B45B";
    ctx.beginPath();
    ctx.moveTo(15, 28);
    ctx.quadraticCurveTo(22, 10, 29, 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#6E4A20";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = "#C56B4B";
    ctx.beginPath();
    ctx.arc(22, 30, 3, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "chime_bell", canvas);
  }
  {
    // Shy Night-Lotus Bud (54x54) & Bloomed Walkable Pad (74x74)
    const { canvas: cBud, ctx: bCtx } = makeCanvas(54, 54);
    bCtx.fillStyle = "#3E7D4A";
    bCtx.beginPath();
    bCtx.arc(27, 29, 17, 0.25, Math.PI * 1.9);
    bCtx.lineTo(27, 29);
    bCtx.closePath();
    bCtx.fill();
    bCtx.fillStyle = "#F48FB1";
    bCtx.beginPath();
    bCtx.ellipse(27, 23, 8, 12, 0, 0, Math.PI * 2);
    bCtx.fill();
    bCtx.strokeStyle = "#AD3B67";
    bCtx.lineWidth = 1.5;
    bCtx.stroke();
    registerCanvas(scene, "lotus_bud", cBud);

    const { canvas: cPad, ctx: pCtx } = makeCanvas(74, 74);
    pCtx.fillStyle = "#489154";
    pCtx.beginPath();
    pCtx.arc(37, 37, 32, 0.2, Math.PI * 1.88);
    pCtx.lineTo(37, 37);
    pCtx.closePath();
    pCtx.fill();
    pCtx.strokeStyle = "#2C5E35";
    pCtx.lineWidth = 2.2;
    pCtx.stroke();
    pCtx.fillStyle = "#F8BBD0";
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      pCtx.beginPath();
      pCtx.ellipse(37 + Math.cos(a) * 10, 37 + Math.sin(a) * 10, 7, 4, a, 0, Math.PI * 2);
      pCtx.fill();
    }
    pCtx.fillStyle = "#FFE57F";
    pCtx.beginPath();
    pCtx.arc(37, 37, 6, 0, Math.PI * 2);
    pCtx.fill();
    registerCanvas(scene, "lotus_pad", cPad);
  }
  {
    // Brass Sun-Mirror on Stand (48x48)
    const { canvas, ctx } = makeCanvas(48, 48);
    drawHumanShadow(ctx, 24, 38, 15, 6);
    fillRoundRect(ctx, 13, 28, 22, 12, 4, "#DFC498", "#6B4E2E", 1.8);
    ctx.fillStyle = "#FFF4CE";
    ctx.beginPath();
    ctx.arc(24, 19, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#E8B45B";
    ctx.lineWidth = 4;
    ctx.stroke();
    registerCanvas(scene, "sun_mirror", canvas);
  }
  {
    // Canal Moving Wooden Ferry Raft (92x60)
    const { canvas, ctx } = makeCanvas(92, 60);
    ctx.fillStyle = "rgba(18, 60, 72, 0.35)";
    fillRoundRect(ctx, 4, 8, 84, 48, 8, null, null, 0);
    for (let y = 8; y < 50; y += 10) {
      fillRoundRect(ctx, 4, y, 84, 8, 2, y % 20 === 0 ? "#B48050" : "#9F6E42", "#4E321D", 1.2);
    }
    fillRoundRect(ctx, 14, 4, 10, 52, 2, "#6E4A2E", "#2A1E17", 1.2);
    fillRoundRect(ctx, 68, 4, 10, 52, 2, "#6E4A2E", "#2A1E17", 1.2);
    registerCanvas(scene, "ferry_raft", canvas);
  }
  {
    // Geothermal Copper Steam Valve (42x42) & Frozen Ice Door (92x28)
    const { canvas: cVal, ctx: vCtx } = makeCanvas(42, 42);
    drawHumanShadow(vCtx, 21, 34, 12, 5);
    fillRoundRect(vCtx, 15, 16, 12, 18, 3, "#3E7180", "#141E30", 1.5);
    vCtx.strokeStyle = "#E8B45B";
    vCtx.lineWidth = 3.5;
    vCtx.beginPath();
    vCtx.arc(21, 15, 10, 0, Math.PI * 2);
    vCtx.stroke();
    vCtx.beginPath();
    vCtx.moveTo(11, 15);
    vCtx.lineTo(31, 15);
    vCtx.moveTo(21, 5);
    vCtx.lineTo(21, 25);
    vCtx.stroke();
    registerCanvas(scene, "steam_valve", cVal);

    const { canvas: cIce, ctx: iCtx } = makeCanvas(92, 28);
    fillRoundRect(iCtx, 2, 2, 88, 24, 6, "#88D6F2", "#3A88A8", 2);
    iCtx.fillStyle = "rgba(255,255,255,0.65)";
    iCtx.fillRect(10, 6, 26, 4);
    iCtx.fillRect(48, 12, 30, 4);
    registerCanvas(scene, "frost_door", cIce);
  }
  {
    // Rolling Golden Mango (30x30) & Rolling Snowball (34x34)
    const { canvas: cMan, ctx: mCtx } = makeCanvas(30, 30);
    mCtx.fillStyle = "#F7A828";
    mCtx.beginPath();
    mCtx.ellipse(15, 15, 11, 9, -0.3, 0, Math.PI * 2);
    mCtx.fill();
    mCtx.strokeStyle = "#8C4C10";
    mCtx.lineWidth = 1.6;
    mCtx.stroke();
    mCtx.fillStyle = "#4A8F41";
    mCtx.fillRect(21, 6, 5, 4);
    registerCanvas(scene, "rolling_mango", cMan);

    const { canvas: cSno, ctx: sCtx } = makeCanvas(34, 34);
    sCtx.fillStyle = "#F0F9FF";
    sCtx.beginPath();
    sCtx.arc(17, 17, 13, 0, Math.PI * 2);
    sCtx.fill();
    sCtx.strokeStyle = "#8EBAD2";
    sCtx.lineWidth = 2;
    sCtx.stroke();
    registerCanvas(scene, "rolling_snowball", cSno);
  }
  {
    // Mission Collectibles: Kite, Scarf, Starfish, Tea Parcel, Cocoa Mug, Sky Lantern
    const { canvas: cK, ctx: kCtx } = makeCanvas(32, 34);
    kCtx.fillStyle = "#E84B6A";
    kCtx.beginPath();
    kCtx.moveTo(16, 2);
    kCtx.lineTo(29, 13);
    kCtx.lineTo(16, 24);
    kCtx.lineTo(3, 13);
    kCtx.closePath();
    kCtx.fill();
    kCtx.strokeStyle = "#FFE59E";
    kCtx.lineWidth = 1.6;
    kCtx.stroke();
    kCtx.beginPath();
    kCtx.moveTo(16, 24);
    kCtx.quadraticCurveTo(22, 29, 14, 33);
    kCtx.stroke();
    registerCanvas(scene, "kite_collectible", cK);

    const { canvas: cS, ctx: sCtx } = makeCanvas(32, 26);
    fillRoundRect(sCtx, 4, 8, 24, 10, 4, "#C5453B", "#5C1B15", 1.5);
    sCtx.fillStyle = "#E8B45B";
    sCtx.fillRect(7, 11, 18, 3);
    registerCanvas(scene, "scarf_collectible", cS);

    const { canvas: cSt, ctx: stCtx } = makeCanvas(32, 32);
    stCtx.fillStyle = "#FF8A65";
    stCtx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 12 : 5;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = 16 + Math.cos(a) * r;
      const py = 16 + Math.sin(a) * r;
      if (i === 0) stCtx.moveTo(px, py);
      else stCtx.lineTo(px, py);
    }
    stCtx.closePath();
    stCtx.fill();
    stCtx.strokeStyle = "#8C3820";
    stCtx.lineWidth = 1.4;
    stCtx.stroke();
    registerCanvas(scene, "starfish_collectible", cSt);

    const { canvas: cT, ctx: tCtx } = makeCanvas(30, 30);
    fillRoundRect(tCtx, 5, 8, 20, 16, 4, "#C56B4B", "#5C3D28", 1.5);
    tCtx.fillStyle = "#E8B45B";
    tCtx.fillRect(11, 12, 8, 6);
    registerCanvas(scene, "tea_parcel", cT);

    const { canvas: cC, ctx: coCtx } = makeCanvas(28, 28);
    fillRoundRect(coCtx, 6, 8, 14, 14, 3, "#F4EBDD", "#5C3D28", 1.5);
    coCtx.fillStyle = "#6E3F24";
    coCtx.fillRect(8, 10, 10, 4);
    registerCanvas(scene, "cocoa_mug", cC);

    const { canvas: cL, ctx: lCtx } = makeCanvas(32, 38);
    lCtx.fillStyle = "rgba(255,210,120,0.35)";
    lCtx.beginPath();
    lCtx.arc(16, 17, 14, 0, Math.PI * 2);
    lCtx.fill();
    fillRoundRect(lCtx, 7, 5, 18, 22, 6, "#FFE082", "#C56B4B", 1.6);
    fillRoundRect(lCtx, 11, 25, 10, 6, 2, "#C56B4B", "#5C3D28", 1);
    registerCanvas(scene, "sky_lantern", cL);
  }
  {
    // Connected Region Border Gate Arch (84x76)
    const { canvas, ctx } = makeCanvas(84, 76);
    fillRoundRect(ctx, 6, 10, 72, 58, 12, "#24394E", "#E8B45B", 2.5);
    fillRoundRect(ctx, 16, 18, 52, 42, 8, "#3E7180", "#141E30", 2);
    ctx.strokeStyle = "#FFE59E";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(42, 39, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#FFF4CE";
    ctx.beginPath();
    ctx.arc(42, 39, 5, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "region_gate", canvas);
  }
  {
    // Festival Windmill Hub (86x86)
    const { canvas, ctx } = makeCanvas(86, 86);
    drawHumanShadow(ctx, 43, 52, 30, 18);
    fillRoundRect(ctx, 21, 22, 44, 44, 22, "#DFC498", "#5C3D28", 2.4);
    ctx.fillStyle = "#3E7180";
    ctx.beginPath();
    ctx.arc(43, 43, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E8B45B";
    ctx.beginPath();
    ctx.arc(43, 43, 7, 0, Math.PI * 2);
    ctx.fill();
    registerCanvas(scene, "windmill_hub", canvas);
  }
  {
    // Wilted vs Bloomed Garden Plot (88x62)
    const { canvas: cWilt, ctx: wCtx } = makeCanvas(88, 62);
    fillRoundRect(wCtx, 6, 8, 76, 46, 10, "#9E8464", "#5C3D28", 2);
    fillRoundRect(wCtx, 12, 14, 64, 34, 7, "#826B51", null, 0);
    wCtx.strokeStyle = "#5C4731";
    wCtx.lineWidth = 2;
    [[26, 30], [44, 28], [62, 32]].forEach(([sx, sy]) => {
      wCtx.beginPath();
      wCtx.moveTo(sx, sy + 9);
      wCtx.quadraticCurveTo(sx + 6, sy, sx + 9, sy + 5);
      wCtx.stroke();
    });
    registerCanvas(scene, "wilted_garden", cWilt);

    const { canvas: cBloom, ctx: bCtx } = makeCanvas(88, 62);
    fillRoundRect(bCtx, 6, 8, 76, 46, 10, "#5E7347", "#354925", 2);
    fillRoundRect(bCtx, 12, 14, 64, 34, 7, "#4A7D3F", null, 0);
    [
      [22, 24, "#FFE59E"], [34, 36, "#F06478"], [46, 22, "#FFB74D"],
      [58, 35, "#FFF4CE"], [67, 24, "#F06478"], [29, 28, "#8CE0FF"],
      [52, 30, "#FFE59E"],
    ].forEach(([fx, fy, col]) => {
      bCtx.fillStyle = "#2E572A";
      bCtx.beginPath();
      bCtx.arc(fx, fy + 2, 6, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.fillStyle = col;
      bCtx.beginPath();
      bCtx.arc(fx, fy, 4.5, 0, Math.PI * 2);
      bCtx.fill();
    });
    registerCanvas(scene, "bloom_garden", cBloom);
  }
  {
    // Festival Bunting Banners (110x38)
    const { canvas, ctx } = makeCanvas(110, 38);
    ctx.strokeStyle = "#5C3D28";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(4, 10);
    ctx.quadraticCurveTo(55, 22, 106, 10);
    ctx.stroke();
    const cols = ["#E8B45B", "#C56B4B", "#3E7180", "#F06478", "#6EB86B", "#FFE59E"];
    for (let i = 0; i < 6; i++) {
      const px = 14 + i * 16;
      const sag = Math.sin(((i + 0.5) / 6) * Math.PI) * 7;
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.moveTo(px - 6, 11 + sag);
      ctx.lineTo(px + 6, 11 + sag);
      ctx.lineTo(px, 26 + sag);
      ctx.closePath();
      ctx.fill();
    }
    registerCanvas(scene, "festival_bunting", canvas);
  }
  {
    // Lit Streetlamp & Storm Canopy Awning
    const { canvas: cLamp, ctx: lCtx } = makeCanvas(44, 62);
    fillRoundRect(lCtx, 19, 22, 6, 36, 2, "#24394E", "#141E30", 1.2);
    lCtx.fillStyle = "rgba(255, 224, 130, 0.35)";
    lCtx.beginPath();
    lCtx.arc(22, 16, 16, 0, Math.PI * 2);
    lCtx.fill();
    fillRoundRect(lCtx, 14, 7, 16, 16, 5, "#FFE59E", "#5C3D28", 1.6);
    registerCanvas(scene, "lit_lamp_post", cLamp);

    const { canvas: cAwn, ctx: aCtx } = makeCanvas(96, 44);
    fillRoundRect(aCtx, 6, 8, 84, 28, 6, "#C56B4B", "#5C3D28", 2);
    for (let i = 0; i < 4; i++) {
      aCtx.fillStyle = "#F4EBDD";
      aCtx.fillRect(14 + i * 20, 10, 9, 24);
    }
    registerCanvas(scene, "storm_awning", cAwn);
  }
  {
    // Stone Aqueduct Sluice Gate (closed vs flowing)
    const { canvas: cSl, ctx: sCtx } = makeCanvas(48, 48);
    drawHumanShadow(sCtx, 24, 38, 16, 6);
    fillRoundRect(sCtx, 6, 12, 36, 26, 5, "#8E7A62", "#3B2F24", 2);
    fillRoundRect(sCtx, 13, 18, 22, 16, 3, "#5C4731", "#2A1E17", 1.5);
    sCtx.strokeStyle = "#E8B45B";
    sCtx.lineWidth = 2.6;
    sCtx.beginPath();
    sCtx.arc(24, 15, 7, 0, Math.PI * 2);
    sCtx.stroke();
    registerCanvas(scene, "sluice_gate", cSl);

    const { canvas: cSlO, ctx: soCtx } = makeCanvas(48, 48);
    drawHumanShadow(soCtx, 24, 38, 16, 6);
    fillRoundRect(soCtx, 6, 12, 36, 26, 5, "#6E8E88", "#224652", 2);
    fillRoundRect(soCtx, 13, 18, 22, 18, 3, "#49B6D6", "#236880", 1.5);
    soCtx.fillStyle = "#DDF8FF";
    soCtx.fillRect(16, 22, 16, 4);
    soCtx.fillRect(18, 29, 12, 3);
    registerCanvas(scene, "sluice_gate_open", cSlO);
  }
  {
    // Wooden Watermill Brake / Chute Gate / Winch Lever
    const { canvas: cMb, ctx: mCtx } = makeCanvas(46, 46);
    drawHumanShadow(mCtx, 23, 38, 14, 5);
    fillRoundRect(mCtx, 10, 22, 26, 16, 4, "#7C5838", "#2A1E17", 1.6);
    mCtx.strokeStyle = "#E8B45B";
    mCtx.lineWidth = 4;
    mCtx.beginPath();
    mCtx.moveTo(23, 25);
    mCtx.lineTo(34, 8);
    mCtx.stroke();
    mCtx.fillStyle = "#C56B4B";
    mCtx.beginPath();
    mCtx.arc(34, 8, 5, 0, Math.PI * 2);
    mCtx.fill();
    registerCanvas(scene, "mill_brake", cMb);

    const { canvas: cCg, ctx: gCtx } = makeCanvas(50, 44);
    drawHumanShadow(gCtx, 25, 36, 16, 5);
    fillRoundRect(gCtx, 6, 12, 38, 22, 4, "#A67C4B", "#4E321D", 1.8);
    gCtx.fillStyle = "#E8B45B";
    gCtx.fillRect(12, 18, 26, 4);
    gCtx.fillRect(12, 26, 26, 4);
    registerCanvas(scene, "chute_gate", cCg);
  }
  {
    // Village Solar Beacon Post (unlit vs lit)
    const { canvas: cBp, ctx: pCtx } = makeCanvas(40, 56);
    drawHumanShadow(pCtx, 20, 48, 11, 4);
    fillRoundRect(pCtx, 17, 20, 6, 28, 2, "#35495E", "#141E30", 1.2);
    fillRoundRect(pCtx, 12, 8, 16, 15, 5, "#6E7F91", "#24394E", 1.5);
    registerCanvas(scene, "beacon_post", cBp);

    const { canvas: cBpl, ctx: plCtx } = makeCanvas(40, 56);
    drawHumanShadow(plCtx, 20, 48, 11, 4);
    fillRoundRect(plCtx, 17, 20, 6, 28, 2, "#35495E", "#141E30", 1.2);
    plCtx.fillStyle = "rgba(255,224,130,0.4)";
    plCtx.beginPath();
    plCtx.arc(20, 15, 16, 0, Math.PI * 2);
    plCtx.fill();
    fillRoundRect(plCtx, 12, 8, 16, 15, 5, "#FFE59E", "#C56B4B", 1.6);
    registerCanvas(scene, "beacon_post_lit", cBpl);
  }
  {
    // Coral Tide Channel (blocked vs open)
    const { canvas: cTc, ctx: tcCtx } = makeCanvas(52, 44);
    tcCtx.fillStyle = "#5B7482";
    tcCtx.beginPath();
    tcCtx.ellipse(20, 24, 12, 9, 0, 0, Math.PI * 2);
    tcCtx.ellipse(33, 21, 10, 8, 0, 0, Math.PI * 2);
    tcCtx.fill();
    tcCtx.strokeStyle = "#2A3945";
    tcCtx.lineWidth = 1.6;
    tcCtx.stroke();
    tcCtx.fillStyle = "#FF8A65";
    tcCtx.beginPath();
    tcCtx.arc(26, 14, 4, 0, Math.PI * 2);
    tcCtx.fill();
    registerCanvas(scene, "tide_channel", cTc);

    const { canvas: cTco, ctx: tcoCtx } = makeCanvas(52, 44);
    tcoCtx.fillStyle = "#48B5CE";
    tcoCtx.beginPath();
    tcoCtx.ellipse(26, 23, 18, 11, 0, 0, Math.PI * 2);
    tcoCtx.fill();
    tcoCtx.strokeStyle = "#D4F7FF";
    tcoCtx.lineWidth = 2;
    tcoCtx.stroke();
    registerCanvas(scene, "tide_channel_open", cTco);
  }
  {
    // Hearth Brazier, Frost Prism & Summit Star Beacon
    const { canvas: cHb, ctx: hbCtx } = makeCanvas(44, 44);
    drawHumanShadow(hbCtx, 22, 36, 13, 5);
    fillRoundRect(hbCtx, 10, 18, 24, 16, 6, "#546B7D", "#1E3046", 1.8);
    fillRoundRect(hbCtx, 14, 12, 16, 9, 4, "#9AD8F2", "#3A88A8", 1.2);
    registerCanvas(scene, "hearth_brazier", cHb);

    const { canvas: cHbl, ctx: hblCtx } = makeCanvas(44, 44);
    drawHumanShadow(hblCtx, 22, 36, 13, 5);
    fillRoundRect(hblCtx, 10, 18, 24, 16, 6, "#5C3D28", "#2A1E17", 1.8);
    hblCtx.fillStyle = "#FF9E42";
    hblCtx.beginPath();
    hblCtx.arc(22, 15, 9, 0, Math.PI * 2);
    hblCtx.fill();
    hblCtx.fillStyle = "#FFE59E";
    hblCtx.beginPath();
    hblCtx.arc(22, 15, 5, 0, Math.PI * 2);
    hblCtx.fill();
    registerCanvas(scene, "hearth_brazier_lit", cHbl);

    const { canvas: cFp, ctx: fpCtx } = makeCanvas(46, 52);
    drawHumanShadow(fpCtx, 23, 44, 13, 5);
    fpCtx.fillStyle = "#6FC8EC";
    fpCtx.beginPath();
    fpCtx.moveTo(23, 6);
    fpCtx.lineTo(36, 24);
    fpCtx.lineTo(29, 41);
    fpCtx.lineTo(17, 41);
    fpCtx.lineTo(10, 24);
    fpCtx.closePath();
    fpCtx.fill();
    fpCtx.strokeStyle = "#2A6B88";
    fpCtx.lineWidth = 2;
    fpCtx.stroke();
    registerCanvas(scene, "frost_prism", cFp);

    const { canvas: cFpl, ctx: fplCtx } = makeCanvas(46, 52);
    drawHumanShadow(fplCtx, 23, 44, 13, 5);
    fplCtx.fillStyle = "rgba(255, 229, 158, 0.35)";
    fplCtx.beginPath();
    fplCtx.arc(23, 24, 20, 0, Math.PI * 2);
    fplCtx.fill();
    fplCtx.fillStyle = "#FFE082";
    fplCtx.beginPath();
    fplCtx.moveTo(23, 6);
    fplCtx.lineTo(36, 24);
    fplCtx.lineTo(29, 41);
    fplCtx.lineTo(17, 41);
    fplCtx.lineTo(10, 24);
    fplCtx.closePath();
    fplCtx.fill();
    fplCtx.strokeStyle = "#C56B4B";
    fplCtx.lineWidth = 2;
    fplCtx.stroke();
    registerCanvas(scene, "frost_prism_lit", cFpl);

    const { canvas: cSb, ctx: sbCtx } = makeCanvas(46, 54);
    drawHumanShadow(sbCtx, 23, 46, 13, 5);
    fillRoundRect(sbCtx, 15, 22, 16, 24, 4, "#2C425B", "#E8B45B", 1.6);
    sbCtx.fillStyle = "#5B748C";
    sbCtx.beginPath();
    sbCtx.arc(23, 15, 9, 0, Math.PI * 2);
    sbCtx.fill();
    registerCanvas(scene, "star_beacon", cSb);

    const { canvas: cSbl, ctx: sblCtx } = makeCanvas(46, 54);
    drawHumanShadow(sblCtx, 23, 46, 13, 5);
    fillRoundRect(sblCtx, 15, 22, 16, 24, 4, "#2C425B", "#FFE59E", 1.8);
    sblCtx.fillStyle = "rgba(255, 224, 130, 0.42)";
    sblCtx.beginPath();
    sblCtx.arc(23, 15, 18, 0, Math.PI * 2);
    sblCtx.fill();
    sblCtx.fillStyle = "#FFE59E";
    sblCtx.beginPath();
    sblCtx.arc(23, 15, 9, 0, Math.PI * 2);
    sblCtx.fill();
    registerCanvas(scene, "star_beacon_lit", cSbl);
  }
  {
    // Pushable Stone / Counterweight / Prism / Brass Gear / Hearth Cart / Socket / Wind Rings
    const { canvas: cPs, ctx: psCtx } = makeCanvas(44, 44);
    drawHumanShadow(psCtx, 22, 37, 16, 5);
    fillRoundRect(psCtx, 7, 8, 30, 28, 7, "#9D8B74", "#4A3A28", 2);
    psCtx.strokeStyle = "#E8B45B";
    psCtx.lineWidth = 2;
    psCtx.strokeRect(13, 14, 18, 16);
    registerCanvas(scene, "push_stone", cPs);

    const { canvas: cSp, ctx: spCtx } = makeCanvas(44, 44);
    drawHumanShadow(spCtx, 22, 37, 15, 5);
    fillRoundRect(spCtx, 10, 22, 24, 14, 4, "#7C5838", "#2A1E17", 1.5);
    spCtx.fillStyle = "#8BE8FF";
    spCtx.beginPath();
    spCtx.moveTo(22, 5);
    spCtx.lineTo(34, 24);
    spCtx.lineTo(10, 24);
    spCtx.closePath();
    spCtx.fill();
    spCtx.strokeStyle = "#E8B45B";
    spCtx.lineWidth = 1.8;
    spCtx.stroke();
    registerCanvas(scene, "sun_prism_block", cSp);

    const { canvas: cBg, ctx: bgCtx } = makeCanvas(46, 46);
    drawHumanShadow(bgCtx, 23, 39, 16, 5);
    bgCtx.fillStyle = "#D49B3E";
    bgCtx.beginPath();
    bgCtx.arc(23, 22, 15, 0, Math.PI * 2);
    bgCtx.fill();
    bgCtx.strokeStyle = "#5C3D28";
    bgCtx.lineWidth = 2.2;
    bgCtx.stroke();
    bgCtx.fillStyle = "#1E3046";
    bgCtx.beginPath();
    bgCtx.arc(23, 22, 5, 0, Math.PI * 2);
    bgCtx.fill();
    registerCanvas(scene, "brass_gear_block", cBg);

    const { canvas: cHc, ctx: hcCtx } = makeCanvas(46, 46);
    drawHumanShadow(hcCtx, 23, 39, 16, 5);
    fillRoundRect(hcCtx, 8, 16, 30, 20, 5, "#6C4A30", "#2A1E17", 1.8);
    hcCtx.fillStyle = "#FF9E42";
    hcCtx.beginPath();
    hcCtx.arc(23, 14, 8, 0, Math.PI * 2);
    hcCtx.fill();
    hcCtx.fillStyle = "#FFE59E";
    hcCtx.beginPath();
    hcCtx.arc(23, 14, 4.5, 0, Math.PI * 2);
    hcCtx.fill();
    registerCanvas(scene, "hearth_cart", cHc);

    const { canvas: cSk, ctx: skCtx } = makeCanvas(48, 48);
    skCtx.strokeStyle = "#E8B45B";
    skCtx.lineWidth = 3;
    skCtx.setLineDash([5, 4]);
    skCtx.beginPath();
    skCtx.arc(24, 24, 18, 0, Math.PI * 2);
    skCtx.stroke();
    skCtx.setLineDash([]);
    skCtx.fillStyle = "rgba(232, 180, 91, 0.22)";
    skCtx.beginPath();
    skCtx.arc(24, 24, 14, 0, Math.PI * 2);
    skCtx.fill();
    registerCanvas(scene, "push_socket", cSk);

    const { canvas: cWr, ctx: wrCtx } = makeCanvas(48, 48);
    wrCtx.strokeStyle = "#7CE3F5";
    wrCtx.lineWidth = 3.5;
    wrCtx.beginPath();
    wrCtx.arc(24, 24, 16, 0, Math.PI * 2);
    wrCtx.stroke();
    wrCtx.fillStyle = "rgba(124, 227, 245, 0.18)";
    wrCtx.beginPath();
    wrCtx.arc(24, 24, 14, 0, Math.PI * 2);
    wrCtx.fill();
    registerCanvas(scene, "wind_ring", cWr);

    const { canvas: cWrd, ctx: wrdCtx } = makeCanvas(48, 48);
    wrdCtx.strokeStyle = "#FFE59E";
    wrdCtx.lineWidth = 3.5;
    wrdCtx.beginPath();
    wrdCtx.arc(24, 24, 16, 0, Math.PI * 2);
    wrdCtx.stroke();
    wrdCtx.fillStyle = "rgba(255, 229, 158, 0.32)";
    wrdCtx.beginPath();
    wrdCtx.arc(24, 24, 14, 0, Math.PI * 2);
    wrdCtx.fill();
    registerCanvas(scene, "wind_ring_done", cWrd);
  }
  {
    // Stage D Environmental & Survival Sprites
    // 1. Poacher Snare Trap (armed & disarmed)
    const { canvas: cSt, ctx: stCtx } = makeCanvas(40, 40);
    stCtx.strokeStyle = "#8C98A6";
    stCtx.lineWidth = 2.6;
    stCtx.beginPath();
    stCtx.arc(20, 20, 12, 0, Math.PI * 2);
    stCtx.stroke();
    stCtx.strokeStyle = "#C56B4B";
    stCtx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      stCtx.beginPath();
      stCtx.moveTo(20 + Math.cos(a) * 8, 20 + Math.sin(a) * 8);
      stCtx.lineTo(20 + Math.cos(a) * 14, 20 + Math.sin(a) * 14);
      stCtx.stroke();
    }
    registerCanvas(scene, "snare_trap", cSt);

    const { canvas: cStd, ctx: stdCtx } = makeCanvas(40, 40);
    stdCtx.strokeStyle = "#6C7D8E";
    stdCtx.lineWidth = 2;
    stdCtx.setLineDash([4, 3]);
    stdCtx.beginPath();
    stdCtx.arc(20, 20, 11, 0, Math.PI * 2);
    stdCtx.stroke();
    stdCtx.setLineDash([]);
    registerCanvas(scene, "snare_trap_disarmed", cStd);

    // 2. Runaway Wooden Cart
    const { canvas: cRc, ctx: rcCtx } = makeCanvas(56, 44);
    drawHumanShadow(rcCtx, 28, 37, 22, 6);
    fillRoundRect(rcCtx, 8, 10, 38, 22, 4, "#8E5D38", "#3B281E", 2);
    rcCtx.strokeStyle = "#E8B45B";
    rcCtx.lineWidth = 2;
    rcCtx.strokeRect(12, 14, 30, 14);
    rcCtx.fillStyle = "#2A1E17";
    rcCtx.beginPath();
    rcCtx.arc(16, 33, 6, 0, Math.PI * 2);
    rcCtx.arc(38, 33, 6, 0, Math.PI * 2);
    rcCtx.fill();
    registerCanvas(scene, "runaway_cart", cRc);

    // 3. Wild Boar
    const { canvas: cWb, ctx: wbCtx } = makeCanvas(48, 44);
    drawHumanShadow(wbCtx, 24, 36, 17, 6);
    fillRoundRect(wbCtx, 10, 14, 28, 18, 8, "#5A3D2B", "#241913", 1.8);
    wbCtx.fillStyle = "#3B281E";
    wbCtx.fillRect(16, 10, 14, 6);
    // Tusks
    wbCtx.fillStyle = "#F4EBDD";
    wbCtx.beginPath();
    wbCtx.moveTo(35, 22);
    wbCtx.lineTo(42, 18);
    wbCtx.lineTo(37, 26);
    wbCtx.closePath();
    wbCtx.fill();
    wbCtx.fillStyle = "#E8B45B";
    wbCtx.beginPath();
    wbCtx.arc(32, 20, 2, 0, Math.PI * 2);
    wbCtx.fill();
    registerCanvas(scene, "wild_boar", cWb);

    // 4. Drifting River Log
    const { canvas: cDl, ctx: dlCtx } = makeCanvas(96, 42);
    fillRoundRect(dlCtx, 4, 9, 88, 24, 10, "#7C5234", "#3B2415", 2);
    dlCtx.strokeStyle = "#A4724E";
    dlCtx.lineWidth = 2;
    dlCtx.beginPath();
    dlCtx.moveTo(16, 17);
    dlCtx.lineTo(74, 17);
    dlCtx.moveTo(22, 25);
    dlCtx.lineTo(66, 25);
    dlCtx.stroke();
    registerCanvas(scene, "drifting_log", cDl);

    // 5. Brushfire Ember Node
    const { canvas: cFe, ctx: feCtx } = makeCanvas(48, 48);
    feCtx.fillStyle = "rgba(255, 118, 45, 0.35)";
    feCtx.beginPath();
    feCtx.arc(24, 26, 20, 0, Math.PI * 2);
    feCtx.fill();
    feCtx.fillStyle = "#E85D2A";
    feCtx.beginPath();
    feCtx.moveTo(24, 6);
    feCtx.quadraticCurveTo(38, 22, 32, 36);
    feCtx.lineTo(16, 36);
    feCtx.quadraticCurveTo(10, 22, 24, 6);
    feCtx.fill();
    feCtx.fillStyle = "#FFE066";
    feCtx.beginPath();
    feCtx.moveTo(24, 15);
    feCtx.quadraticCurveTo(31, 25, 28, 34);
    feCtx.lineTo(20, 34);
    feCtx.quadraticCurveTo(17, 25, 24, 15);
    feCtx.fill();
    registerCanvas(scene, "fire_ember_node", cFe);

    // 6. Electrified Puddle
    const { canvas: cEp, ctx: epCtx } = makeCanvas(64, 48);
    epCtx.fillStyle = "rgba(48, 134, 178, 0.72)";
    epCtx.beginPath();
    epCtx.ellipse(32, 25, 28, 17, 0, 0, Math.PI * 2);
    epCtx.fill();
    epCtx.strokeStyle = "#FFE86B";
    epCtx.lineWidth = 2.4;
    epCtx.beginPath();
    epCtx.moveTo(18, 22);
    epCtx.lineTo(28, 17);
    epCtx.lineTo(25, 28);
    epCtx.lineTo(39, 21);
    epCtx.lineTo(35, 31);
    epCtx.lineTo(46, 25);
    epCtx.stroke();
    registerCanvas(scene, "electric_puddle", cEp);

    // 7. Cracked Thin Ice Slab
    const { canvas: cTi, ctx: tiCtx } = makeCanvas(64, 64);
    fillRoundRect(tiCtx, 3, 3, 58, 58, 8, "rgba(176, 226, 250, 0.72)", "#7EC8E8", 2);
    tiCtx.strokeStyle = "#2E6D8E";
    tiCtx.lineWidth = 2;
    tiCtx.beginPath();
    tiCtx.moveTo(14, 12);
    tiCtx.lineTo(30, 31);
    tiCtx.lineTo(50, 20);
    tiCtx.moveTo(30, 31);
    tiCtx.lineTo(24, 52);
    tiCtx.moveTo(30, 31);
    tiCtx.lineTo(48, 48);
    tiCtx.stroke();
    registerCanvas(scene, "thin_ice_slab", cTi);

    // 8. Snow Cornice Warning Marker
    const { canvas: cSc, ctx: scCtx } = makeCanvas(44, 44);
    scCtx.fillStyle = "#C56B4B";
    scCtx.beginPath();
    scCtx.moveTo(22, 6);
    scCtx.lineTo(38, 36);
    scCtx.lineTo(6, 36);
    scCtx.closePath();
    scCtx.fill();
    scCtx.strokeStyle = "#FFE59E";
    scCtx.lineWidth = 2;
    scCtx.stroke();
    scCtx.fillStyle = "#FFE59E";
    scCtx.fillRect(20, 15, 4, 11);
    scCtx.fillRect(20, 29, 4, 4);
    registerCanvas(scene, "snow_cornice_warn", cSc);

    // 9. Sea Turtle Hatchling & Beach Floodlight
    const { canvas: cTh, ctx: thCtx } = makeCanvas(32, 32);
    thCtx.fillStyle = "#4D8A5E";
    thCtx.beginPath();
    thCtx.ellipse(16, 17, 7, 9, 0, 0, Math.PI * 2);
    thCtx.fill();
    thCtx.fillStyle = "#76B884";
    thCtx.beginPath();
    thCtx.arc(16, 7, 3.5, 0, Math.PI * 2);
    thCtx.fill();
    registerCanvas(scene, "turtle_hatchling", cTh);

    const { canvas: cFl, ctx: flCtx } = makeCanvas(44, 52);
    fillRoundRect(flCtx, 18, 18, 8, 30, 2, "#384B61", "#141E30", 1.5);
    fillRoundRect(flCtx, 10, 8, 24, 14, 3, "#E8B45B", "#141E30", 1.8);
    flCtx.fillStyle = "#FFF7C2";
    flCtx.fillRect(14, 11, 16, 8);
    registerCanvas(scene, "floodlight_tower", cFl);

    // 10. Storm Drain, Utility Breaker, Shelter Hearth, Medical Kit, Caged Wildlife
    const { canvas: cSd, ctx: sdCtx } = makeCanvas(46, 46);
    fillRoundRect(sdCtx, 6, 6, 34, 34, 5, "#4E5F73", "#1E2B38", 2);
    sdCtx.fillStyle = "#1E2B38";
    for (let x = 12; x <= 32; x += 6) {
      sdCtx.fillRect(x, 11, 3, 24);
    }
    registerCanvas(scene, "storm_drain_grate", cSd);

    const { canvas: cBb, ctx: bbCtx } = makeCanvas(40, 48);
    fillRoundRect(bbCtx, 8, 6, 24, 36, 4, "#3B526B", "#141E30", 2);
    bbCtx.fillStyle = "#E85D2A";
    bbCtx.fillRect(16, 13, 8, 8);
    bbCtx.fillStyle = "#E8B45B";
    bbCtx.fillRect(18, 25, 4, 10);
    registerCanvas(scene, "breaker_box", cBb);

    const { canvas: cCh, ctx: chCtx } = makeCanvas(48, 48);
    chCtx.fillStyle = "#6E5A4C";
    chCtx.beginPath();
    chCtx.arc(24, 28, 17, 0, Math.PI * 2);
    chCtx.fill();
    chCtx.fillStyle = "#FF8C38";
    chCtx.beginPath();
    chCtx.arc(24, 26, 10, 0, Math.PI * 2);
    chCtx.fill();
    chCtx.fillStyle = "#FFE59E";
    chCtx.beginPath();
    chCtx.arc(24, 25, 5, 0, Math.PI * 2);
    chCtx.fill();
    registerCanvas(scene, "campfire_hearth", cCh);

    const { canvas: cMp, ctx: mpCtx } = makeCanvas(38, 38);
    fillRoundRect(mpCtx, 6, 9, 26, 21, 5, "#F4EBDD", "#3E7180", 2);
    mpCtx.fillStyle = "#C56B4B";
    mpCtx.fillRect(17, 13, 4, 13);
    mpCtx.fillRect(12.5, 17.5, 13, 4);
    registerCanvas(scene, "medical_pack", cMp);

    const { canvas: cCw, ctx: cwCtx } = makeCanvas(44, 44);
    fillRoundRect(cwCtx, 6, 8, 32, 30, 4, "#7C5838", "#2A1E17", 2);
    cwCtx.fillStyle = "#E8B45B";
    cwCtx.beginPath();
    cwCtx.arc(22, 24, 7, 0, Math.PI * 2);
    cwCtx.fill();
    cwCtx.strokeStyle = "#3B281E";
    cwCtx.lineWidth = 2.4;
    for (let x = 12; x <= 32; x += 6) {
      cwCtx.beginPath();
      cwCtx.moveTo(x, 10);
      cwCtx.lineTo(x, 36);
      cwCtx.stroke();
    }
    registerCanvas(scene, "caged_wildlife", cCw);
  }
}

// ---------------------------------------------------------------------------
// DISTINCT ONLINE WORLD HUB EXPLORER AVATAR (NOT Heroine / NOT Miko)
// Renders customizable vest/tunic color, trim color, and headwear/accessories
// ---------------------------------------------------------------------------
function drawExplorerTopDown(ctx, ox, oy, dir, phase, cfg, emote = null) {
  const cx = ox + 24;
  const baseY = oy + 44;
  const stride = Math.sin(phase * Math.PI);
  const bob = Math.abs(stride) * 1.8;
  const outfit = cfg.outfitColor || "#3E7180";
  const trim = cfg.trimColor || "#F4EBDD";
  const acc = cfg.accessoryId || "none";

  drawHumanShadow(ctx, cx, baseY + 2, 11.5, 5.2);

  if (dir === "down") {
    drawLimb(ctx, cx - 4.5, baseY - 12, cx - 4.5 - stride * 2, baseY - 2 + stride * 2.5, 4.8, "#2C3A4A", "#241913", 2.8);
    drawLimb(ctx, cx + 4.5, baseY - 12, cx + 4.5 + stride * 2, baseY - 2 - stride * 2.5, 4.8, "#2C3A4A", "#241913", 2.8);

    // Tunic & customizable trim sash
    fillRoundRect(ctx, cx - 9, oy + 17 - bob * 0.5, 18, 17, 5, outfit, "#141E30", 1.4);
    ctx.fillStyle = trim;
    ctx.fillRect(cx - 8, oy + 28 - bob * 0.5, 16, 2.8);
    ctx.fillRect(cx - 2, oy + 18 - bob * 0.5, 4, 10);

    if (acc === "travel_scarf") {
      ctx.strokeStyle = "#C56B4B";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - 7, oy + 18);
      ctx.quadraticCurveTo(cx, oy + 24, cx + 7, oy + 18);
      ctx.stroke();
    }
    if (acc === "brass_compass") {
      ctx.fillStyle = "#E8B45B";
      ctx.beginPath();
      ctx.arc(cx + 5, oy + 23, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    drawLimb(ctx, cx - 9, oy + 20, cx - 13.5, oy + 29 + stride * 3, 4.2, outfit, "#DFAF88", 2.6);
    const waveUp = emote === "wave" || emote === "celebrate";
    drawLimb(
      ctx,
      cx + 9,
      oy + 20,
      waveUp ? cx + 14 : cx + 13.5,
      waveUp ? oy + 10 : oy + 29 - stride * 3,
      4.2,
      outfit,
      "#DFAF88",
      2.6
    );

    // Friendly explorer face + short wavy hair
    ctx.fillStyle = "#DFAF88";
    ctx.beginPath();
    ctx.arc(cx, oy + 12 - bob * 0.5, 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2A1E17";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    if (acc === "karakul_cap") {
      fillRoundRect(ctx, cx - 8, oy + 3 - bob * 0.5, 16, 7.5, 3.5, "#1E3046", "#E8B45B", 1.2);
    } else {
      ctx.fillStyle = "#3A261B";
      ctx.beginPath();
      ctx.arc(cx, oy + 9 - bob * 0.5, 7.6, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#2A1E17";
    ctx.fillRect(cx - 3.2, oy + 11.5 - bob * 0.5, 1.8, 2);
    ctx.fillRect(cx + 1.4, oy + 11.5 - bob * 0.5, 1.8, 2);
    ctx.fillStyle = "#9C5A46";
    ctx.fillRect(cx - 1.5, oy + 15 - bob * 0.5, 3, 1.2);
    return;
  }

  if (dir === "up") {
    drawLimb(ctx, cx - 4.5, baseY - 12, cx - 4.5 + stride * 2, baseY - 2 - stride * 2.5, 4.8, "#2C3A4A", "#241913", 2.8);
    drawLimb(ctx, cx + 4.5, baseY - 12, cx + 4.5 - stride * 2, baseY - 2 + stride * 2.5, 4.8, "#2C3A4A", "#241913", 2.8);
    drawLimb(ctx, cx - 9, oy + 20, cx - 13, oy + 28 - stride * 2.5, 4.2, outfit, "#DFAF88", 2.5);
    drawLimb(ctx, cx + 9, oy + 20, cx + 13, oy + 28 + stride * 2.5, 4.2, outfit, "#DFAF88", 2.5);

    fillRoundRect(ctx, cx - 9, oy + 17 - bob * 0.5, 18, 17, 5, outfit, "#141E30", 1.4);
    // Explorer backpack
    fillRoundRect(ctx, cx - 6, oy + 18 - bob * 0.5, 12, 12, 3, "#7C5232", "#2A1E17", 1.2);
    ctx.fillStyle = trim;
    ctx.fillRect(cx - 5, oy + 22 - bob * 0.5, 10, 2);

    ctx.fillStyle = acc === "karakul_cap" ? "#1E3046" : "#3A261B";
    ctx.beginPath();
    ctx.arc(cx, oy + 11.5 - bob * 0.5, 7.6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Side 3/4 view (Right)
  drawLimb(ctx, cx - 1, baseY - 12, cx - 4 - stride * 6, baseY - 1, 4.8, "#2C3A4A", "#241913", 2.8);
  drawLimb(ctx, cx + 2, baseY - 12, cx + 4 + stride * 6, baseY - 1, 4.8, "#2C3A4A", "#241913", 2.8);
  drawLimb(ctx, cx - 1, oy + 20, cx - 6 - stride * 3, oy + 29, 4, outfit, "#C8956E", 2.4);

  fillRoundRect(ctx, cx - 6, oy + 17 - bob * 0.5, 13, 17, 5, outfit, "#141E30", 1.4);
  ctx.fillStyle = trim;
  ctx.fillRect(cx - 5, oy + 27 - bob * 0.5, 11, 2.5);

  ctx.fillStyle = "#DFAF88";
  ctx.beginPath();
  ctx.arc(cx + 1.5, oy + 12 - bob * 0.5, 7.2, 0, Math.PI * 2);
  ctx.fill();
  if (acc === "karakul_cap") {
    fillRoundRect(ctx, cx - 6, oy + 3 - bob * 0.5, 14, 7, 3, "#1E3046", "#E8B45B", 1.1);
  } else {
    ctx.fillStyle = "#3A261B";
    ctx.beginPath();
    ctx.arc(cx - 0.5, oy + 10 - bob * 0.5, 7.2, Math.PI * 0.75, Math.PI * 1.9);
    ctx.fill();
  }
  ctx.fillStyle = "#2A1E17";
  ctx.fillRect(cx + 3.8, oy + 11.5 - bob * 0.5, 1.8, 2);
  drawLimb(ctx, cx + 2, oy + 20, cx + 7 + stride * 4, oy + 29, 4.2, outfit, "#DFAF88", 2.6);
}

export function ensureExplorerAvatarSheet(scene, key, avatarCfg = {}) {
  if (scene.textures.exists(key) && scene.anims.exists(`${key}_emote`)) {
    return;
  }
  const { canvas, ctx } = makeCanvas(240, 156); // 5 cols x 3 rows of 48x52
  drawExplorerTopDown(ctx, 0, 0, "down", 0, avatarCfg);
  drawExplorerTopDown(ctx, 48, 0, "down", 0.5, avatarCfg);
  drawExplorerTopDown(ctx, 96, 0, "down", -0.5, avatarCfg);
  drawExplorerTopDown(ctx, 144, 0, "down", 0, avatarCfg, "wave");
  drawExplorerTopDown(ctx, 192, 0, "down", 0.2, avatarCfg, "celebrate");

  drawExplorerTopDown(ctx, 0, 52, "up", 0, avatarCfg);
  drawExplorerTopDown(ctx, 48, 52, "up", 0.5, avatarCfg);
  drawExplorerTopDown(ctx, 96, 52, "up", -0.5, avatarCfg);
  drawExplorerTopDown(ctx, 144, 52, "up", 0.3, avatarCfg);
  drawExplorerTopDown(ctx, 192, 52, "up", -0.3, avatarCfg);

  drawExplorerTopDown(ctx, 0, 104, "side", 0, avatarCfg);
  drawExplorerTopDown(ctx, 48, 104, "side", 0.55, avatarCfg);
  drawExplorerTopDown(ctx, 96, 104, "side", -0.55, avatarCfg);
  drawExplorerTopDown(ctx, 144, 104, "side", 0, avatarCfg, "wave");
  drawExplorerTopDown(ctx, 192, 104, "side", 0.25, avatarCfg);

  registerSheet(scene, key, canvas, 48, 52);

  const mk = (animKey, frames, frameRate = 8, repeat = -1) => {
    if (!scene.anims.exists(animKey)) {
      scene.anims.create({
        key: animKey,
        frames: scene.anims.generateFrameNumbers(key, { frames }),
        frameRate,
        repeat,
      });
    }
  };
  mk(`${key}_idle_down`, [0], 2);
  mk(`${key}_walk_down`, [1, 0, 2, 0], 9);
  mk(`${key}_idle_up`, [5], 2);
  mk(`${key}_walk_up`, [6, 5, 7, 5], 9);
  mk(`${key}_idle_side`, [10], 2);
  mk(`${key}_walk_side`, [11, 10, 12, 10], 9);
  mk(`${key}_emote`, [3, 4, 3, 0], 6, 1);
}

export function registerAnimations(scene) {
  const mk = (key, tex, frames, frameRate = 8, repeat = -1) => {
    if (!scene.anims.exists(key)) {
      scene.anims.create({
        key,
        frames: scene.anims.generateFrameNumbers(tex, { frames }),
        frameRate,
        repeat,
      });
    }
  };

  // Burka Avenger 4-way + action + swim + expressive animations
  mk("hero_idle_down", "heroine", [0, 18], 3);
  mk("hero_walk_down", "heroine", [1, 0, 2, 0], 9);
  mk("hero_idle_up", "heroine", [5], 2);
  mk("hero_walk_up", "heroine", [6, 5, 7, 5], 9);
  mk("hero_idle_side", "heroine", [10], 2);
  mk("hero_walk_side", "heroine", [11, 10, 12, 10], 10);
  mk("hero_sneak_down", "heroine", [3, 19], 4);
  mk("hero_sneak_up", "heroine", [8], 2);
  mk("hero_sneak_side", "heroine", [13], 2);
  mk("hero_fanoos_down", "heroine", [4], 4);
  mk("hero_fanoos_up", "heroine", [9], 4);
  mk("hero_fanoos_side", "heroine", [14], 4);
  mk("hero_dash", "heroine", [15], 8, 0);
  mk("hero_grapple", "heroine", [16], 8, 0);
  mk("hero_celebrate", "heroine", [17], 4, 0);
  mk("hero_swim_down", "heroine", [20, 0], 4);
  mk("hero_swim_up", "heroine", [21, 5], 4);
  mk("hero_swim_side", "heroine", [22, 23], 5);
  mk("hero_swim_stroke", "heroine", [23, 22], 8, 0);
  mk("hero_drown", "heroine", [24, 20], 7);
  mk("hero_sad", "heroine", [25], 2);
  mk("hero_laugh", "heroine", [26, 0], 5);
  mk("hero_angry", "heroine", [27], 2);
  mk("hero_fear", "heroine", [28, 25], 5);
  mk("hero_wave", "heroine", [29, 0], 4);

  // Miko 4-way
  mk("miko_idle_down", "miko", [0, 4], 3);
  mk("miko_walk_down", "miko", [1, 0, 2, 0], 9);
  mk("miko_idle_up", "miko", [5], 2);
  mk("miko_walk_up", "miko", [6, 5, 7, 5], 9);
  mk("miko_idle_side", "miko", [10], 2);
  mk("miko_walk_side", "miko", [11, 10, 12, 10], 9);
  mk("miko_wave", "miko", [3, 0, 3, 0], 5, 2);

  // Guard 4-way
  mk("guard_idle_down", "guard", [0], 2);
  mk("guard_walk_down", "guard", [1, 0, 2, 0], 7);
  mk("guard_alert_down", "guard", [3, 4], 6);
  mk("guard_idle_up", "guard", [5], 2);
  mk("guard_walk_up", "guard", [6, 5, 7, 5], 7);
  mk("guard_alert_up", "guard", [8, 9], 6);
  mk("guard_idle_side", "guard", [10], 2);
  mk("guard_walk_side", "guard", [11, 10, 12, 10], 7);
  mk("guard_alert_side", "guard", [13, 14], 6);

  // Living World Wildlife, Coins & Bazaar Pennants
  mk("bird_perched", "bird_sheet", [0], 2);
  mk("bird_fly", "bird_sheet", [1, 2], 10);
  mk("coin_spin", "coin_sheet", [0, 1, 2, 3, 4, 5], 10);
  mk("flag_gold_wave", "cloth_flag_gold", [0, 1], 4);
  mk("flag_teal_wave", "cloth_flag_teal", [0, 1], 4);
  mk("flag_terra_wave", "cloth_flag_terra", [0, 1], 4);

  // Villagers
  [
    "npc_merchant",
    "npc_amina",
    "npc_farhan",
    "npc_salma",
    "npc_elder",
    "npc_citizen",
    "npc_child",
    "npc_worker",
    "npc_priest",
  ].forEach((key) => {
    mk(`${key}_idle`, key, [0, 1, 2, 1], 3);
  });
}

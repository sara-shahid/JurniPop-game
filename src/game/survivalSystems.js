import Phaser from "phaser";
import { soundFX } from "./soundEffects.js";

// Distance culling threshold for heavy updates
const ACTIVE_CULL_DIST = 1150;

export function matchesDifficultyMin(item, difficultyId = "medium") {
  if (!item?.difficultyMin) return true;
  if (item.difficultyMin === "hard") return difficultyId === "hard";
  if (item.difficultyMin === "medium") return difficultyId === "medium" || difficultyId === "hard";
  return true;
}

export function buildStealthGuards(scene, cfg) {
  scene.guardEntities = [];
  const rawGuards = (cfg.guards || []).filter((g) => {
    if (scene.freeRoamFestival && g.hideInFestival !== false && g.role !== "helpful") return false;
    if (g.missionId && g.missionId !== scene.missionId && g.role !== "helpful") return false;
    if (!matchesDifficultyMin(g, scene.difficultyId)) return false;
    return true;
  });

  for (const g of rawGuards) {
    const role = g.role || "hostile";
    const resolved = Boolean(scene.completedObjectives?.has(`guard:${g.id}`));
    const startX =
      resolved && g.moveAfterResolveX != null
        ? g.moveAfterResolveX
        : g.waypoints?.[0]?.x ?? g.x ?? g.x1 ?? 0;
    const startY =
      resolved && g.moveAfterResolveY != null
        ? g.moveAfterResolveY
        : g.waypoints?.[0]?.y ?? g.y ?? g.y1 ?? 0;
    const waypoints =
      g.waypoints?.length
        ? g.waypoints
        : g.x1 != null && g.x2 != null
        ? [
            { x: g.x1, y: g.y1 },
            { x: g.x2, y: g.y2 },
          ]
        : [{ x: startX, y: startY }];

    const sprite = scene.add.sprite(startX, startY, "guard", 0).setDepth(23);
    if (role === "helpful") {
      sprite.setTint(0xd9f5e6);
    } else if (role === "concerned") {
      sprite.setTint(0xfff0c4);
    } else if (role === "social") {
      sprite.setTint(0xd7eef5);
    }
    if (scene.anims.exists("guard_idle_down")) {
      sprite.play("guard_idle_down");
    }
    const alertBadge = scene.add
      .text(startX, startY - 34, "", {
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#FFE59E",
        backgroundColor:
          role === "helpful"
            ? "#2F7D4A"
            : role === "concerned"
            ? "#8E6319"
            : role === "social"
            ? "#2C6B75"
            : "#8A241E",
        padding: { x: 5, y: 1 },
      })
      .setOrigin(0.5, 1)
      .setDepth(76)
      .setVisible(false);

    scene.guardEntities.push({
      ...g,
      role,
      waypoints,
      x: startX,
      y: startY,
      homeX: startX,
      homeY: startY,
      wpIndex: 0,
      waitUntil: 0,
      angle: typeof g.angle === "number" ? g.angle : 0,
      speed: g.speed || (role === "hostile" ? 84 : 52),
      chaseSpeed: g.chaseSpeed || 138,
      visionRange: g.visionRange || 195,
      visionHalfAngle: ((g.fovDeg || g.visionAngle || 66) * Math.PI) / 360,
      state: "patrol", // patrol | suspicious | investigate | alert | chase | return
      suspicion: 0,
      resolved,
      lastWarnAt: 0,
      investigatePos: null,
      investigateUntil: 0,
      strikeCooldownUntil: 0,
      facingDir: "down",
      sprite,
      alertBadge,
    });
  }
}

export function notifyGuardsOfNoise(scene, nx, ny, radius = 260) {
  if (!scene.guardEntities?.length) return false;
  const now = scene.time?.now || 0;
  let alerted = false;
  for (const g of scene.guardEntities) {
    if (g.role === "helpful" || g.role === "concerned" || g.role === "social") continue;
    if (g.state === "chase") continue;
    const dist = Phaser.Math.Distance.Between(g.x, g.y, nx, ny);
    if (dist <= radius) {
      g.investigatePos = { x: nx, y: ny };
      g.investigateUntil = now + 4200;
      if (g.state !== "alert") {
        g.state = "investigate";
        g.suspicion = Math.max(g.suspicion, 0.45);
      }
      alerted = true;
    }
  }
  return alerted;
}

export function updateStealthGuards(scene, dt, isSneak) {
  if (!scene.visionGfx) return;
  scene.visionGfx.clear();
  if (!scene.guardEntities?.length || !scene.player || scene.hasFailed || scene.isFinishing) return;

  const now = scene.time?.now || 0;
  const px = scene.player.x;
  const py = scene.player.y;
  const diff = scene.diff || {};
  const diffSpeed = diff.guardSpeed ?? (scene.difficultyId === "easy" ? 0.8 : scene.difficultyId === "hard" ? 1.24 : 1.0);
  const detectMult = diff.guardDetect ?? (scene.difficultyId === "easy" ? 0.75 : scene.difficultyId === "hard" ? 1.32 : 1.0);
  const pauseMult = diff.guardPauseMult ?? 1.0;

  // Determine whether Burka Avenger is concealed inside a cover spot (bush/curtain)
  let inCover = false;
  for (const cs of scene.coverSpots || []) {
    if (Phaser.Math.Distance.Between(px, py, cs.x, cs.y) <= (cs.radius || 38)) {
      inCover = true;
      break;
    }
  }
  scene.isHiding = inCover && !scene.fanoosActive && !scene.ridingBicycle;

  let anySuspicious = false;
  let anyAlert = false;

  for (const g of scene.guardEntities) {
    const distToPlayer = Phaser.Math.Distance.Between(g.x, g.y, px, py);

    // 1. HELPFUL WATCH GUARD (Friendly helper — shares info/advice, never chases or hurts!)
    if (g.role === "helpful") {
      if (distToPlayer > ACTIVE_CULL_DIST) {
        g.alertBadge.setVisible(false);
        continue;
      }
      const angToP = Phaser.Math.Angle.Between(g.x, g.y, px, py);
      let isWalking = false;
      if (distToPlayer <= 105) {
        g.angle = Phaser.Math.Angle.RotateTo(g.angle, angToP, dt * 6);
        g.alertBadge.setText("Talk [E]").setBackgroundColor("#2F7D4A").setPosition(g.x, g.y - 32).setVisible(true);
      } else {
        g.alertBadge.setVisible(false);
        if (g.waypoints?.length > 1 && now >= g.waitUntil) {
          const wp = g.waypoints[g.wpIndex];
          const dWp = Phaser.Math.Distance.Between(g.x, g.y, wp.x, wp.y);
          if (dWp <= 10) {
            g.wpIndex = (g.wpIndex + 1) % g.waypoints.length;
            g.waitUntil = now + (g.pauseMs ?? 1400);
          } else {
            const tAng = Phaser.Math.Angle.Between(g.x, g.y, wp.x, wp.y);
            g.angle = Phaser.Math.Angle.RotateTo(g.angle, tAng, dt * 5);
            const step = Math.min(g.speed * dt, dWp);
            g.x += Math.cos(tAng) * step;
            g.y += Math.sin(tAng) * step;
            isWalking = step > 0.3;
          }
        }
      }
      g.sprite.setPosition(g.x, g.y);
      const cosA = Math.cos(g.angle);
      const sinA = Math.sin(g.angle);
      g.facingDir = Math.abs(cosA) >= Math.abs(sinA) ? (cosA >= 0 ? "right" : "left") : sinA >= 0 ? "down" : "up";
      const animDir = g.facingDir === "left" || g.facingDir === "right" ? "side" : g.facingDir;
      g.sprite.setFlipX(g.facingDir === "left");
      const animKey = isWalking ? `guard_walk_${animDir}` : `guard_idle_${animDir}`;
      if (scene.anims.exists(animKey)) g.sprite.play(animKey, true);
      scene.visionGfx.lineStyle(1.6, 0x8fb7a6, 0.45);
      scene.visionGfx.strokeCircle(g.x, g.y + 8, 24);
      continue;
    }

    // 2. CONCERNED / SAFETY GUARD OR SOCIAL COMMUNITY CHARACTER (0 HP damage — never chases or hurts!)
    if (g.role === "concerned" || g.role === "social") {
      const isSocial = g.role === "social";
      if (!g.resolved) {
        if (g.autoResolveWhenTaskDone && scene.completedObjectives?.has(g.autoResolveWhenTaskDone)) {
          g.resolved = true;
          g.sprite.setTint(0xd9f5e6);
          if (g.moveAfterResolveX != null && g.moveAfterResolveY != null) {
            g.homeX = g.moveAfterResolveX;
            g.homeY = g.moveAfterResolveY;
          }
        } else if (g.autoResolveOnItem && g.requiresItem && scene.collectedMissionItems?.has(g.requiresItem)) {
          g.resolved = true;
          g.sprite.setTint(0xd9f5e6);
          if (g.moveAfterResolveX != null && g.moveAfterResolveY != null) {
            g.homeX = g.moveAfterResolveX;
            g.homeY = g.moveAfterResolveY;
          }
        }
      } else {
        g.sprite.setTint(0xd9f5e6);
      }

      const targetX = g.resolved && g.moveAfterResolveX != null ? g.moveAfterResolveX : g.homeX;
      const targetY = g.resolved && g.moveAfterResolveY != null ? g.moveAfterResolveY : g.homeY;
      const dHome = Phaser.Math.Distance.Between(g.x, g.y, targetX, targetY);
      let isWalking = false;
      if (dHome > 6) {
        const ang = Phaser.Math.Angle.Between(g.x, g.y, targetX, targetY);
        g.angle = Phaser.Math.Angle.RotateTo(g.angle, ang, dt * 6);
        const step = Math.min(72 * dt, dHome);
        g.x += Math.cos(ang) * step;
        g.y += Math.sin(ang) * step;
        isWalking = step > 0.3;
      } else if (
        !g.resolved &&
        g.waypoints?.length > 1 &&
        now >= g.waitUntil &&
        distToPlayer > 125
      ) {
        const wp = g.waypoints[g.wpIndex];
        const dWp = Phaser.Math.Distance.Between(g.x, g.y, wp.x, wp.y);
        if (dWp <= 10) {
          g.wpIndex = (g.wpIndex + 1) % g.waypoints.length;
          g.waitUntil = now + (g.pauseMs ?? 1500);
        } else {
          const tAng = Phaser.Math.Angle.Between(g.x, g.y, wp.x, wp.y);
          g.angle = Phaser.Math.Angle.RotateTo(g.angle, tAng, dt * 5);
          const step = Math.min((g.speed || 46) * dt, dWp);
          g.x += Math.cos(tAng) * step;
          g.y += Math.sin(tAng) * step;
          isWalking = step > 0.3;
        }
      } else if (distToPlayer <= 165) {
        g.angle = Phaser.Math.Angle.RotateTo(g.angle, Phaser.Math.Angle.Between(g.x, g.y, px, py), dt * 5);
      }
      g.sprite.setPosition(g.x, g.y);

      const cosA = Math.cos(g.angle);
      const sinA = Math.sin(g.angle);
      g.facingDir = Math.abs(cosA) >= Math.abs(sinA) ? (cosA >= 0 ? "right" : "left") : sinA >= 0 ? "down" : "up";
      const animDir = g.facingDir === "left" || g.facingDir === "right" ? "side" : g.facingDir;
      g.sprite.setFlipX(g.facingDir === "left");
      const animKey = isWalking ? `guard_walk_${animDir}` : `guard_idle_${animDir}`;
      if (scene.anims.exists(animKey)) g.sprite.play(animKey, true);

      if (!g.resolved) {
        const ringColor = isSocial ? 0x5fb4c4 : 0xe8b45b;
        const badgeColor = isSocial ? "#2C6B75" : "#8E6319";
        const badgeLabel = isSocial ? "Talk [E]" : "Hold [E]";
        scene.visionGfx.fillStyle(ringColor, 0.14);
        scene.visionGfx.fillCircle(g.x, g.y + 6, g.blockRadius || 50);
        scene.visionGfx.lineStyle(1.8, ringColor, 0.55);
        scene.visionGfx.strokeCircle(g.x, g.y + 6, g.blockRadius || 50);
        if (distToPlayer <= 125) {
          g.alertBadge.setText(badgeLabel).setBackgroundColor(badgeColor).setPosition(g.x, g.y - 32).setVisible(true);
        } else {
          g.alertBadge.setVisible(false);
        }

        // Optional soft safety/social check (0 HP damage — never hurts player)
        if (!g.noBlock && (g.blockZone || g.blockRadius)) {
          const bz = g.blockZone;
          const inBlockZone = bz
            ? px >= bz.x && px <= bz.x + bz.w && py >= bz.y && py <= bz.y + bz.h
            : distToPlayer <= (g.blockRadius || 42);
          if (inBlockZone) {
            if (g.pushBackDir === "left") scene.player.x = (bz ? bz.x - 14 : g.x - (g.blockRadius || 46));
            else if (g.pushBackDir === "right") scene.player.x = (bz ? bz.x + bz.w + 14 : g.x + (g.blockRadius || 46));
            else if (g.pushBackDir === "up") scene.player.y = (bz ? bz.y - 14 : g.y - (g.blockRadius || 46));
            else if (g.pushBackDir === "down") scene.player.y = (bz ? bz.y + bz.h + 14 : g.y + (g.blockRadius || 46));
            else {
              const away = Phaser.Math.Angle.Between(g.x, g.y, px, py);
              const pushDist = (g.blockRadius || 44) + 6;
              scene.player.x = g.x + Math.cos(away) * pushDist;
              scene.player.y = g.y + Math.sin(away) * pushDist;
            }
            if (now - (g.lastWarnAt || 0) >= 3500) {
              g.lastWarnAt = now;
              scene.interactWithGuard?.(g);
            }
          }
        }
      } else {
        scene.visionGfx.lineStyle(1.4, 0x8fb7a6, 0.4);
        scene.visionGfx.strokeCircle(g.x, g.y + 8, 24);
        if (distToPlayer <= 95) {
          g.alertBadge.setText("Friendly [E]").setBackgroundColor("#2F7D4A").setPosition(g.x, g.y - 32).setVisible(true);
        } else {
          g.alertBadge.setVisible(false);
        }
      }
      continue;
    }

    // 3. HOSTILE / WRONGDOER GUARD (Stealth AI only for illegal poachers/loggers/smugglers/looters)
    if (distToPlayer > ACTIVE_CULL_DIST && g.state === "patrol") {
      g.alertBadge.setVisible(false);
      continue;
    }

    // Lamp increases visibility sharply in dark yards/coves; sneaky movement lowers noise radius
    const fanoosMultVal = diff.fanoosExposeMult ?? 1.38;
    const footMultVal = diff.footNoiseMult ?? 1.0;
    const lightBoost = scene.fanoosActive ? fanoosMultVal : 1.0;
    const effRange = g.visionRange * lightBoost * (scene.isHiding ? 0.28 : 1.0);
    const footNoiseRadius = (isSneak ? 34 : scene.ridingBicycle ? 125 : 84) * footMultVal;

    const angToPlayer = Phaser.Math.Angle.Between(g.x, g.y, px, py);
    const angDiff = Math.abs(Phaser.Math.Angle.Wrap(angToPlayer - g.angle));
    const inCone = distToPlayer <= effRange && angDiff <= g.visionHalfAngle;
    const heardStep = distToPlayer <= footNoiseRadius && !scene.isHiding;
    const clearLOS = (inCone || heardStep) && scene.hasLineOfSight(g.x, g.y, px, py);
    const canSeePlayer = clearLOS && (inCone || distToPlayer <= 42) && (!scene.isHiding || distToPlayer <= 40 || g.state === "chase");

    if (canSeePlayer) {
      const distFactor = Math.max(0.45, 1.35 - distToPlayer / Math.max(100, effRange));
      const fanoosMult = scene.fanoosActive ? 1.55 : 1.0;
      g.suspicion = Math.min(1, g.suspicion + dt * 1.45 * distFactor * detectMult * fanoosMult);
      g.investigatePos = { x: px, y: py };
      g.investigateUntil = now + 3800;

      if (g.suspicion >= 1) {
        if (g.state !== "chase" && g.state !== "alert") {
          soundFX.playAlertSting();
        }
        g.state = "chase";
      } else if (g.suspicion >= 0.28 && g.state !== "chase") {
        g.state = "suspicious";
      }
    } else if (heardStep && clearLOS) {
      g.suspicion = Math.min(0.85, g.suspicion + dt * 0.9 * detectMult);
      g.investigatePos = { x: px, y: py };
      g.investigateUntil = now + 3200;
      if (g.state === "patrol") g.state = "investigate";
    } else {
      g.suspicion = Math.max(0, g.suspicion - dt * 0.42);
      if (g.state === "chase" && (now > g.investigateUntil || distToPlayer > g.visionRange * 2.1)) {
        g.state = "investigate";
        g.investigateUntil = now + 2600;
      } else if (g.state === "investigate" && now > g.investigateUntil) {
        g.state = "return";
      } else if (g.state === "suspicious" && g.suspicion <= 0.05) {
        g.state = "patrol";
      }
    }

    // Movement per state
    let moveTarget = null;
    let moveSpeed = g.speed * diffSpeed;

    if (g.state === "chase") {
      anyAlert = true;
      moveTarget = { x: px, y: py };
      moveSpeed = g.chaseSpeed * diffSpeed;
      if (distToPlayer <= 34 && now >= g.strikeCooldownUntil && !scene.isDashing) {
        g.strikeCooldownUntil = now + 2200;
        scene.takeDamage(
          1,
          g.catchMsg || "Caught! Hide in bushes [Shift] or toss a pebble [Q].",
          g.x,
          g.y,
          { knockbackSpeed: 260 }
        );
      }
    } else if (g.state === "suspicious") {
      anySuspicious = true;
      g.angle = Phaser.Math.Angle.RotateTo(g.angle, angToPlayer, dt * 4.2);
    } else if (g.state === "investigate" && g.investigatePos) {
      anySuspicious = true;
      const dInv = Phaser.Math.Distance.Between(g.x, g.y, g.investigatePos.x, g.investigatePos.y);
      if (dInv > 16) {
        moveTarget = g.investigatePos;
        moveSpeed = g.speed * 1.08 * diffSpeed;
      } else {
        g.angle += Math.sin(now * 0.004) * dt * 1.8;
      }
    } else if (g.state === "return") {
      const wp = g.waypoints?.[g.wpIndex] || { x: g.homeX, y: g.homeY };
      if (Phaser.Math.Distance.Between(g.x, g.y, wp.x, wp.y) <= 14) {
        g.state = "patrol";
      } else {
        moveTarget = wp;
      }
    } else if (g.waypoints?.length > 1) {
      if (now >= g.waitUntil) {
        const wp = g.waypoints[g.wpIndex];
        const dWp = Phaser.Math.Distance.Between(g.x, g.y, wp.x, wp.y);
        if (dWp <= 10) {
          g.wpIndex = (g.wpIndex + 1) % g.waypoints.length;
          g.waitUntil = now + Math.round((g.pauseMs ?? 900) * pauseMult);
        } else {
          moveTarget = wp;
        }
      }
    } else if (g.lookSweep) {
      g.angle = (g.baseAngle || 0) + Math.sin(now * 0.0014) * (g.lookSweep || 0.7);
    }

    let isWalking = false;
    if (moveTarget) {
      const targetAng = Phaser.Math.Angle.Between(g.x, g.y, moveTarget.x, moveTarget.y);
      g.angle = Phaser.Math.Angle.RotateTo(g.angle, targetAng, dt * 6.5);
      const step = Math.min(moveSpeed * dt, Phaser.Math.Distance.Between(g.x, g.y, moveTarget.x, moveTarget.y));
      g.x += Math.cos(targetAng) * step;
      g.y += Math.sin(targetAng) * step;
      isWalking = step > 0.4;
    }

    g.sprite.setPosition(g.x, g.y);

    // Facing & Sprite Animation
    const cosA = Math.cos(g.angle);
    const sinA = Math.sin(g.angle);
    if (Math.abs(cosA) >= Math.abs(sinA)) {
      g.facingDir = cosA >= 0 ? "right" : "left";
    } else {
      g.facingDir = sinA >= 0 ? "down" : "up";
    }
    const animDir = g.facingDir === "left" || g.facingDir === "right" ? "side" : g.facingDir;
    g.sprite.setFlipX(g.facingDir === "left");
    const animKey =
      g.state === "chase" || g.state === "alert"
        ? `guard_alert_${animDir}`
        : isWalking
        ? `guard_walk_${animDir}`
        : `guard_idle_${animDir}`;
    if (scene.anims.exists(animKey)) {
      g.sprite.play(animKey, true);
    }

    // Alert badge
    if (g.state === "chase") {
      g.alertBadge.setText("!").setBackgroundColor("#B52B25").setPosition(g.x, g.y - 32).setVisible(true);
    } else if (g.state === "suspicious" || g.state === "investigate") {
      g.alertBadge.setText("?").setBackgroundColor("#B8791B").setPosition(g.x, g.y - 32).setVisible(true);
    } else {
      g.alertBadge.setVisible(false);
    }

    // Vision Cone Polygon clipped softly by LOS rays
    const coneColor =
      g.state === "chase" ? 0xe5483b : g.state === "suspicious" || g.state === "investigate" ? 0xf2a93b : 0xffe59e;
    const coneAlpha = g.state === "chase" ? 0.34 : 0.22;
    const rays = 9;
    const pts = [{ x: g.x, y: g.y }];
    const coneLen = g.visionRange * lightBoost;
    for (let i = 0; i <= rays; i += 1) {
      const a = g.angle - g.visionHalfAngle + (2 * g.visionHalfAngle * i) / rays;
      let rLen = coneLen;
      const ex = g.x + Math.cos(a) * coneLen;
      const ey = g.y + Math.sin(a) * coneLen;
      if (!scene.hasLineOfSight(g.x, g.y, ex, ey)) {
        // Binary search step along ray for clean obstacle clipping
        let lo = 24;
        let hi = coneLen;
        for (let iter = 0; iter < 5; iter += 1) {
          const mid = (lo + hi) * 0.5;
          if (scene.hasLineOfSight(g.x, g.y, g.x + Math.cos(a) * mid, g.y + Math.sin(a) * mid)) {
            lo = mid;
          } else {
            hi = mid;
          }
        }
        rLen = lo;
      }
      pts.push({ x: g.x + Math.cos(a) * rLen, y: g.y + Math.sin(a) * rLen });
    }
    scene.visionGfx.fillStyle(coneColor, coneAlpha);
    scene.visionGfx.fillPoints(pts, true);
    scene.visionGfx.lineStyle(1.4, coneColor, coneAlpha + 0.22);
    scene.visionGfx.strokePoints(pts, true);
  }

  // Subtle adaptive music tension shift during active stealth chases
  if (anyAlert && soundFX.musicState !== "alert" && !scene.isFinishing) {
    soundFX.setMusicState("alert");
  } else if (!anyAlert && anySuspicious && soundFX.musicState === "exploration") {
    soundFX.setMusicState("suspicious");
  } else if (!anyAlert && !anySuspicious && (soundFX.musicState === "alert" || soundFX.musicState === "suspicious")) {
    soundFX.setMusicState(scene.ridingBicycle ? "bicycle" : "exploration");
  }
}

// -----------------------------------------------------------------------------
// STAGE D: ENVIRONMENTAL SURVIVAL HAZARDS & ESCORT FRAMEWORK
// -----------------------------------------------------------------------------

export function buildSurvivalHazards(scene, cfg) {
  scene.hazardGfx = scene.add.graphics().setDepth(15);
  scene.hazardOverlayGfx = scene.add.graphics().setDepth(54);

  const isHazardActiveForMission = (item) => {
    if (scene.freeRoamFestival && item?.hideInFestival !== false) return false;
    if (item?.stopWhenMissionDone && scene.completedMissions.has(item.stopWhenMissionDone)) return false;
    if (item?.missionId && item.missionId !== scene.missionId) return false;
    if (!matchesDifficultyMin(item, scene.difficultyId)) return false;
    return true;
  };

  // 1. Directional Flood / Rapids Currents
  scene.currentZones = (cfg.currentZones || [])
    .filter((cz) => isHazardActiveForMission(cz))
    .map((cz) => ({
      ...cz,
      phase: Math.random() * Math.PI * 2,
    }));

  // 2. Drifting River Logs (stay visible unless tied exclusively to another mission)
  scene.driftingLogEntities = (cfg.driftingLogs || [])
    .filter((dl) => !dl.missionId || dl.missionId === scene.missionId || scene.freeRoamFestival)
    .map((dl) => {
      const sprite = scene.add
        .image(dl.x1, dl.y1, scene.resolveTexture("drifting_log", "tile_wood_pier"))
        .setDepth(6);
      return {
        ...dl,
        x: dl.x1,
        y: dl.y1,
        prevX: dl.x1,
        prevY: dl.y1,
        progress: dl.startProgress || 0,
        dir: 1,
        sprite,
      };
    });

  // 3. Moving Traffic / Runaway Carts
  scene.trafficEntities = (cfg.trafficHazards || [])
    .filter((th) => isHazardActiveForMission(th))
    .map((th) => {
      const sprite = scene.add
        .image(th.x1, th.y1, scene.resolveTexture(th.texture || "runaway_cart", "crate"))
        .setDepth(22);
      return {
        ...th,
        x: th.x1,
        y: th.y1,
        progress: th.startProgress || 0,
        dir: 1,
        stopped: false,
        sprite,
      };
    });

  // 4. Snare / Bear Traps
  scene.snareTrapEntities = (cfg.snareTraps || [])
    .filter((st) => isHazardActiveForMission(st))
    .map((st) => {
      const disarmed = Boolean(scene.completedObjectives?.has(`trap:${st.id}`));
      const sprite = scene.add
        .image(
          st.x,
          st.y,
          disarmed
            ? scene.resolveTexture("snare_trap_disarmed", "crate")
            : scene.resolveTexture("snare_trap", "switch_dial_moon")
        )
        .setDepth(11)
        .setAlpha(disarmed ? 0.7 : 1);
      return {
        ...st,
        disarmed,
        sprung: false,
        sprite,
      };
    });

  // 5. Wild Boar Encounters
  scene.boarEntities = (cfg.boars || [])
    .filter((b) => isHazardActiveForMission(b))
    .map((b) => {
      const distracted = Boolean(scene.completedObjectives?.has(`boar:${b.id}`));
      const startX = distracted && b.baitX != null ? b.baitX : b.x;
      const startY = distracted && b.baitY != null ? b.baitY : b.y;
      const sprite = scene.add
        .image(startX, startY, scene.resolveTexture("wild_boar", "critter_goat"))
        .setDepth(22);
      return {
        ...b,
        homeX: b.x,
        homeY: b.y,
        x: startX,
        y: startY,
        state: distracted ? "distracted" : "calm", // calm | pawing | charging | stunned | distracted
        stateUntil: 0,
        chargeAngle: 0,
        distracted,
        sprite,
      };
    });

  // 6. Smoke Zones + Brushfire Perimeter Glow
  scene.smokeZoneEntities = (cfg.smokeZones || [])
    .filter((sz) => isHazardActiveForMission(sz))
    .map((sz) => ({ ...sz }));
  scene.firePerimeterSprites = (cfg.fireEmbers || [])
    .filter((fe) => isHazardActiveForMission(fe))
    .map((fe) => {
      const sp = scene.add
        .image(fe.x, fe.y, scene.resolveTexture("fire_ember_node", "checkpoint_brazier"))
        .setDepth(18);
      scene.tweens.add({
        targets: sp,
        scale: 1.12,
        alpha: 0.85,
        duration: 520,
        yoyo: true,
        repeat: -1,
      });
      return sp;
    });

  // Gauges (only surfaced in HUD when active mission uses them)
  const coldActive =
    !scene.freeRoamFestival &&
    cfg.coldRate > 0 &&
    (!Array.isArray(cfg.coldMissions) || cfg.coldMissions.includes(scene.missionId));
  scene.usesAirGauge = Boolean(scene.smokeZoneEntities.length);
  scene.usesWarmthGauge = Boolean(coldActive);
  scene.airLevel = 100;
  scene.warmthLevel = 100;
  scene.lastAirDamageAt = 0;
  scene.lastWarmthDamageAt = 0;
  scene.lastCoughSoundAt = 0;

  // 7. Thin Cracked Ice Traps
  scene.thinIceEntities = (cfg.thinIcePatches || [])
    .filter((ti) => isHazardActiveForMission(ti))
    .map((ti) => {
      const sprite = scene.add
        .image(ti.x, ti.y, scene.resolveTexture("thin_ice_slab", "tile_ice_patch"))
        .setDisplaySize(ti.w || 64, ti.h || 64)
        .setDepth(7);
      return {
        ...ti,
        w: ti.w || 64,
        h: ti.h || 64,
        state: "solid", // solid | cracking | broken
        stateUntil: 0,
        sprite,
      };
    });

  // 8. Warmth Shelter Hearths
  scene.warmthZones = (cfg.warmthZones || []).map((wz) => {
    if (wz.showHearth) {
      scene.add
        .image(wz.x, wz.y, scene.resolveTexture("campfire_hearth", "checkpoint_brazier"))
        .setDepth(13);
    }
    return { ...wz };
  });

  // 9. Electrified Puddles
  scene.electricPuddleEntities = (cfg.electricPuddles || [])
    .filter((ep) => isHazardActiveForMission(ep))
    .map((ep) => {
      const sprite = scene.add
        .image(ep.x, ep.y, scene.resolveTexture("electric_puddle", "tile_water"))
        .setDisplaySize(ep.w || 74, ep.h || 54)
        .setDepth(9);
      return {
        ...ep,
        w: ep.w || 74,
        h: ep.h || 54,
        live: true,
        sprite,
      };
    });

  // 10. Telegraphed Falling Debris / Lightning Strike Spawners
  scene.telegraphSpawners = (cfg.telegraphStrikes || [])
    .filter((ts) => isHazardActiveForMission(ts))
    .map((ts) => ({
      ...ts,
      nextSpawnAt: (ts.initialDelayMs || 1400) + Math.random() * 900,
    }));
  scene.activeStrikes = [];

  // 11. Periodic Crosswind Gusts (M15, M18)
  const windEnabled =
    Boolean(cfg.windGust) &&
    !scene.freeRoamFestival &&
    (!Array.isArray(cfg.windGust.missions) || cfg.windGust.missions.includes(scene.missionId));
  scene.windGustConfig = windEnabled ? cfg.windGust : null;
  const windStrengthMult = scene.diff?.windStrengthMult ?? 1.0;
  scene.windGustState = {
    phase: "calm", // calm | warning | blowing
    nextTransitionAt: 3600,
    dirX: scene.windGustConfig?.dirX ?? -1,
    dirY: scene.windGustConfig?.dirY ?? 0.25,
    strength: (scene.windGustConfig?.strength ?? 215) * windStrengthMult,
  };
  scene.windShelters = cfg.windShelters || [];

  // 12. Beach Floodlights & Sea Turtle Hatchling Nests (M11)
  scene.floodlightEntities = (cfg.floodlights || [])
    .filter((fl) => isHazardActiveForMission(fl))
    .map((fl) => {
      const isOff = Boolean(fl.taskId && scene.completedObjectives?.has(fl.taskId));
      const sprite = scene.add
        .image(fl.x, fl.y, scene.resolveTexture("floodlight_tower", "lit_lamp_post"))
        .setDepth(19);
      if (isOff) sprite.setTint(0x708090);
      return { ...fl, on: !isOff, sprite };
    });
  const m11HatchlingsDone = Boolean(scene.completedObjectives?.has("hatchlings:m11"));
  scene.hatchlingEntities = (cfg.hatchlings || [])
    .filter((ht) => isHazardActiveForMission(ht))
    .map((ht) => {
      const sprite = scene.add
        .image(ht.x, ht.y, scene.resolveTexture("turtle_hatchling", "critter_tortoise"))
        .setDepth(16)
        .setVisible(!m11HatchlingsDone);
      return {
        ...ht,
        x: ht.x,
        y: ht.y,
        reachedSea: m11HatchlingsDone,
        confused: false,
        sprite,
      };
    });

  // 13. Interactive Escort NPC (M16)
  scene.escortEntity = null;
  if (cfg.escortNpc && isHazardActiveForMission(cfg.escortNpc)) {
    const en = cfg.escortNpc;
    const reachedGoal = Boolean(scene.completedObjectives?.has(en.goalObjectiveId || "m16_escort_safe"));
    const startX = reachedGoal && en.goalX != null ? en.goalX : en.x;
    const startY = reachedGoal && en.goalY != null ? en.goalY : en.y;
    const tex = scene.resolveTexture(en.texture || "npc_elder", "npc_elder");
    const sprite = scene.add.sprite(startX, startY, tex, 0).setDepth(21);
    if (scene.anims.exists(`${tex}_idle`)) sprite.play(`${tex}_idle`);
    const badge = scene.add
      .text(startX, startY - 34, reachedGoal ? "Safe!" : "Following", {
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#FFE59E",
        backgroundColor: reachedGoal ? "#2F7D4A" : "#141E30",
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(75);
    scene.escortEntity = {
      ...en,
      x: startX,
      y: startY,
      following: !reachedGoal,
      reachedGoal,
      panicUntil: 0,
      sprite,
      badge,
    };
  }
}

export function isOnDriftingLog(scene, px, py) {
  return (scene.driftingLogEntities || []).some(
    (dl) => Math.abs(px - dl.x) <= 48 && Math.abs(py - dl.y) <= 26
  );
}

export function isPlayerShelteredFromWind(scene) {
  if (!scene.player) return false;
  if (scene.insideBuilding) return true;
  const px = scene.player.x;
  const py = scene.player.y;
  return (scene.windShelters || []).some(
    (ws) => Phaser.Math.Distance.Between(px, py, ws.x, ws.y) <= (ws.radius || 52)
  );
}

export function updateSurvivalHazards(scene, dt) {
  if (!scene.hazardGfx || !scene.player || scene.hasFailed || scene.isFinishing) return;
  const now = scene.time?.now || 0;
  const px = scene.player.x;
  const py = scene.player.y;
  const diff = scene.diff || {};
  const spdMult = diff.hazardSpeed || 1.0;
  const gfx = scene.hazardGfx;
  const ogfx = scene.hazardOverlayGfx;
  gfx.clear();
  ogfx.clear();

  // 1. Drifting River Logs (carry player smoothly across rapids)
  for (const dl of scene.driftingLogEntities || []) {
    dl.prevX = dl.x;
    dl.prevY = dl.y;
    const len = Math.max(1, Phaser.Math.Distance.Between(dl.x1, dl.y1, dl.x2, dl.y2));
    dl.progress += (((dl.speed || 76) * spdMult) / len) * dt * dl.dir;
    if (dl.progress >= 1) {
      if (dl.loop) {
        dl.progress = 0;
      } else {
        dl.progress = 1;
        dl.dir = -1;
      }
    } else if (dl.progress <= 0) {
      dl.progress = 0;
      dl.dir = 1;
    }
    dl.x = Phaser.Math.Linear(dl.x1, dl.x2, dl.progress);
    dl.y = Phaser.Math.Linear(dl.y1, dl.y2, dl.progress);
    dl.sprite.setPosition(dl.x, dl.y);

    if (
      !scene.isGrappling &&
      Math.abs(px - dl.prevX) <= 48 &&
      Math.abs(py - dl.prevY) <= 26
    ) {
      scene.player.x += dl.x - dl.prevX;
      scene.player.y += dl.y - dl.prevY;
      scene.lastSafeDryPos = { x: scene.player.x, y: scene.player.y };
    }
  }

  // 2. Moving Traffic / Runaway Carts
  for (const th of scene.trafficEntities || []) {
    if (th.stoppedByTaskId && scene.completedObjectives.has(th.stoppedByTaskId)) {
      th.stopped = true;
    }
    if (!th.stopped) {
      const len = Math.max(1, Phaser.Math.Distance.Between(th.x1, th.y1, th.x2, th.y2));
      th.progress += (((th.speed || 155) * spdMult) / len) * dt * th.dir;
      if (th.progress >= 1) {
        if (th.loop) th.progress = 0;
        else {
          th.progress = 1;
          th.dir = -1;
        }
      } else if (th.progress <= 0) {
        th.progress = 0;
        th.dir = 1;
      }
      th.x = Phaser.Math.Linear(th.x1, th.x2, th.progress);
      th.y = Phaser.Math.Linear(th.y1, th.y2, th.progress);
      th.sprite.setPosition(th.x, th.y);
      const facingLeft = (th.dir > 0 ? th.x2 - th.x1 : th.x1 - th.x2) < 0;
      th.sprite.setFlipX(facingLeft);
    }

    // Readable faint lane marker
    gfx.lineStyle(2, th.stopped ? 0x8ad66b : 0xe8b45b, 0.24);
    gfx.lineBetween(th.x1, th.y1, th.x2, th.y2);

    if (!th.stopped && scene.jumpZ <= 12 && Phaser.Math.Distance.Between(px, py, th.x, th.y) <= 32) {
      scene.takeDamage(
        1,
        th.hitMsg || "Hit by a fast cart! Wait for a clear space to cross.",
        th.x,
        th.y,
        { knockbackSpeed: 280 }
      );
    }
  }

  // 3. Snare Traps (visible metal jaws; press [E] to disarm, or snaps and holds briefly until [SPACE])
  for (const st of scene.snareTrapEntities || []) {
    if (st.disarmed || st.sprung) continue;
    const d = Phaser.Math.Distance.Between(px, py, st.x, st.y);
    if (d <= 22 && scene.jumpZ <= 8) {
      st.sprung = true;
      st.sprite.setTexture(scene.resolveTexture("snare_trap_disarmed", "crate"));
      st.sprite.setAlpha(0.65);
      if (scene.lives > 1) {
        scene.snareHoldUntil = now + (diff.snareHoldMs ?? 1150);
      }
      scene.takeDamage(
        1,
        "Caught in a trap! Press [SPACE] to pull free! Use [E] next time to stop traps.",
        st.x,
        st.y,
        { knockbackSpeed: 80, noKnockback: scene.lives > 1 }
      );
    } else if (d < 160 && !scene.lowGraphics) {
      const glint = 0.25 + 0.25 * Math.sin(now * 0.008);
      gfx.lineStyle(1.5, 0xffe59e, glint);
      gfx.strokeCircle(st.x, st.y, 18);
    }
  }

  // 4. Wild Boar AI (readable pawing telegraph -> charge -> stun/distract)
  const boarAggroMult = diff.boarAggroMult ?? 1.0;
  const boarPawMs = diff.boarPawMs ?? (scene.difficultyId === "easy" ? 1550 : scene.difficultyId === "hard" ? 820 : 1150);
  const boarChargeMult = diff.boarChargeMult ?? spdMult;
  const boarStunMs = diff.boarStunMs ?? 1800;
  for (const b of scene.boarEntities || []) {
    if (b.distracted) continue;
    const dist = Phaser.Math.Distance.Between(px, py, b.x, b.y);
    if (dist > ACTIVE_CULL_DIST && b.state === "calm") continue;

    if (b.state === "calm") {
      b.x = b.homeX + Math.sin(now * 0.0018) * 14;
      b.sprite.setPosition(b.x, b.y);
      b.sprite.setFlipX(px < b.x);
      if (dist <= (b.aggroRadius || 185) * boarAggroMult && scene.hasLineOfSight(b.x, b.y, px, py)) {
        b.state = "pawing";
        b.chargeAngle = Phaser.Math.Angle.Between(b.x, b.y, px, py);
        b.stateUntil = now + boarPawMs;
        soundFX.playBoarSnort();
      }
    } else if (b.state === "pawing") {
      // Draw bright warning telegraph line
      gfx.lineStyle(4, 0xf28b30, 0.72);
      gfx.lineBetween(b.x, b.y, b.x + Math.cos(b.chargeAngle) * 185, b.y + Math.sin(b.chargeAngle) * 185);
      b.sprite.setPosition(b.x + (Math.random() - 0.5) * 3, b.y);
      if (now >= b.stateUntil) {
        b.state = "charging";
        b.stateUntil = now + 780;
      }
    } else if (b.state === "charging") {
      const chargeSpeed = 310 * boarChargeMult;
      b.x += Math.cos(b.chargeAngle) * chargeSpeed * dt;
      b.y += Math.sin(b.chargeAngle) * chargeSpeed * dt;
      b.sprite.setPosition(b.x, b.y);
      b.sprite.setFlipX(Math.cos(b.chargeAngle) < 0);

      if (scene.jumpZ <= 10 && Phaser.Math.Distance.Between(px, py, b.x, b.y) <= 30) {
        b.state = "stunned";
        b.stateUntil = now + boarStunMs + 200;
        scene.takeDamage(
          1,
          "Hit by a scared wild boar! Step aside when it paws, or toss a pebble [Q] to lead it away.",
          b.x,
          b.y,
          { knockbackSpeed: 300 }
        );
      } else if (now >= b.stateUntil) {
        b.state = "stunned";
        b.stateUntil = now + boarStunMs;
      }
    } else if (b.state === "stunned") {
      if (now >= b.stateUntil) {
        b.x = b.homeX;
        b.y = b.homeY;
        b.sprite.setPosition(b.x, b.y);
        b.state = "calm";
      }
    }
  }

  // 5. Thin Cracked Ice Traps (cracks -> breaks -> reforms)
  const crackMs = diff.thinIceCrackMs ?? (scene.difficultyId === "easy" ? 1150 : scene.difficultyId === "hard" ? 560 : 820);
  const reformMs = diff.thinIceReformMs ?? 5000;
  for (const ti of scene.thinIceEntities || []) {
    const inside =
      px >= ti.x - ti.w / 2 &&
      px <= ti.x + ti.w / 2 &&
      py >= ti.y - ti.h / 2 &&
      py <= ti.y + ti.h / 2;

    if (ti.state === "solid") {
      if (inside && scene.jumpZ <= 4) {
        ti.state = "cracking";
        ti.stateUntil = now + crackMs;
        soundFX.playCrackIce();
        scene.showToast("Thin ice is cracking! Step back fast!");
      }
    } else if (ti.state === "cracking") {
      gfx.lineStyle(2.5, 0xffd27a, 0.9);
      gfx.strokeRect(ti.x - ti.w / 2 + 2, ti.y - ti.h / 2 + 2, ti.w - 4, ti.h - 4);
      if (now >= ti.stateUntil) {
        ti.state = "broken";
        ti.stateUntil = now + reformMs;
        ti.sprite.setAlpha(0.22);
        if (inside && scene.jumpZ <= 4) {
          soundFX.playSplash();
          const dry = { ...scene.lastSafeDryPos };
          scene.player.setPosition(dry.x, dry.y);
          scene.takeDamage(
            1,
            "Fell through thin ice! Stay on hard snow paths.",
            ti.x,
            ti.y,
            { noKnockback: true }
          );
        }
      }
    } else if (ti.state === "broken") {
      gfx.fillStyle(0x163d5c, 0.72);
      gfx.fillRect(ti.x - ti.w / 2 + 4, ti.y - ti.h / 2 + 4, ti.w - 8, ti.h - 8);
      if (now >= ti.stateUntil) {
        ti.state = "solid";
        ti.sprite.setAlpha(1);
      }
    }
  }

  // 6. Smoke Zones & Air Gauge
  if (scene.usesAirGauge) {
    let inSmoke = false;
    for (const sz of scene.smokeZoneEntities || []) {
      const d = Phaser.Math.Distance.Between(px, py, sz.x, sz.y);
      if (d <= (sz.radius || 110)) {
        inSmoke = true;
      }
      if (!scene.lowGraphics) {
        ogfx.fillStyle(0x52463d, 0.28);
        ogfx.fillCircle(sz.x, sz.y, sz.radius || 110);
      }
    }
    if (inSmoke) {
      const drain = (diff.smokeDrain ?? 20) * dt;
      scene.airLevel = Math.max(0, scene.airLevel - drain);
      if (scene.airLevel < 35 && now - scene.lastCoughSoundAt > 2400) {
        scene.lastCoughSoundAt = now;
        soundFX.playCough();
      }
      if (scene.airLevel <= 0 && now - scene.lastAirDamageAt >= 2100) {
        scene.lastAirDamageAt = now;
        scene.takeDamage(
          1,
          "Too much smoke! Walk back into fresh, clear air!",
          px,
          py,
          { noKnockback: true }
        );
      }
    } else {
      scene.airLevel = Math.min(100, scene.airLevel + (diff.smokeRecover ?? 26) * dt);
    }
  }

  // 7. Cold Exposure & Warmth Gauge
  if (scene.usesWarmthGauge) {
    const inShelter =
      Boolean(scene.insideBuilding) ||
      (scene.warmthZones || []).some(
        (wz) => Phaser.Math.Distance.Between(px, py, wz.x, wz.y) <= (wz.radius || 95)
      );
    for (const wz of scene.warmthZones || []) {
      if (!scene.lowGraphics) {
        gfx.fillStyle(0xff9b42, 0.14);
        gfx.fillCircle(wz.x, wz.y, wz.radius || 95);
      }
    }
    if (inShelter) {
      scene.warmthLevel = Math.min(100, scene.warmthLevel + 30 * dt);
    } else {
      const coldRate = scene.levelCfg.coldRate || 4.8;
      const diffCold = diff.coldMult ?? (scene.difficultyId === "hard" ? 1.32 : scene.difficultyId === "easy" ? 0.70 : 1.0);
      const waterColdMult = scene.isSwimming ? 2.4 : 1.0;
      scene.warmthLevel = Math.max(0, scene.warmthLevel - coldRate * diffCold * waterColdMult * dt);
      if (scene.warmthLevel <= 0 && now - scene.lastWarmthDamageAt >= 2400) {
        scene.lastWarmthDamageAt = now;
        scene.takeDamage(
          1,
          "Too cold! Warm up near a campfire or step indoors!",
          px,
          py,
          { noKnockback: true }
        );
      }
    }
  }

  // 8. Electrified Puddles (linked to breaker taskNode)
  for (const ep of scene.electricPuddleEntities || []) {
    if (ep.breakerTaskId && scene.completedObjectives.has(ep.breakerTaskId)) {
      if (ep.live) {
        ep.live = false;
        ep.sprite.setTint(0x88b4cc);
      }
    }
    if (ep.live) {
      if (!scene.lowGraphics && Math.sin(now * 0.03) > 0.2) {
        gfx.lineStyle(2, 0xffe86b, 0.9);
        gfx.strokeRect(ep.x - ep.w / 2, ep.y - ep.h / 2, ep.w, ep.h);
      }
      const inPuddle =
        px >= ep.x - ep.w / 2 &&
        px <= ep.x + ep.w / 2 &&
        py >= ep.y - ep.h / 2 &&
        py <= ep.y + ep.h / 2;
      if (inPuddle && scene.jumpZ <= 6) {
        soundFX.playShock();
        scene.takeDamage(
          2,
          "Zappy water! Turn off the power switch outside first!",
          ep.x,
          ep.y,
          { knockbackSpeed: 290 }
        );
      }
    }
  }

  // 9. Telegraphed Falling Debris / Lightning Strikes
  const strikeIntMult = diff.telegraphIntervalMult ?? spdMult;
  const strikeWarnMs = diff.telegraphWarnMs ?? (scene.difficultyId === "easy" ? 1550 : scene.difficultyId === "hard" ? 980 : 1280);
  for (const ts of scene.telegraphSpawners || []) {
    if (ts.stopWhenMissionDone && scene.completedMissions.has(ts.stopWhenMissionDone)) continue;
    if (Phaser.Math.Distance.Between(px, py, ts.x, ts.y) > (ts.triggerRadius || 420)) continue;
    if (now >= ts.nextSpawnAt) {
      ts.nextSpawnAt = now + (ts.intervalMs || 2600) / strikeIntMult;
      const sx = Phaser.Math.Clamp(px + (Math.random() - 0.5) * 90, ts.x - (ts.spread || 140), ts.x + (ts.spread || 140));
      const sy = Phaser.Math.Clamp(py + (Math.random() - 0.5) * 90, ts.y - (ts.spread || 140), ts.y + (ts.spread || 140));
      scene.activeStrikes.push({
        x: sx,
        y: sy,
        kind: ts.kind || "debris", // debris | lightning
        radius: ts.radius || 38,
        damage: ts.kind === "lightning" ? 2 : 1,
        startedAt: now,
        impactAt: now + strikeWarnMs,
      });
    }
  }
  for (let i = scene.activeStrikes.length - 1; i >= 0; i -= 1) {
    const sk = scene.activeStrikes[i];
    const progress = Math.min(1, (now - sk.startedAt) / Math.max(1, sk.impactAt - sk.startedAt));
    const col = sk.kind === "lightning" ? 0x9ceeff : 0xf27d42;
    ogfx.lineStyle(2.5, col, 0.85);
    ogfx.strokeCircle(sk.x, sk.y, sk.radius);
    ogfx.fillStyle(col, 0.18 + progress * 0.28);
    ogfx.fillCircle(sk.x, sk.y, sk.radius * progress);

    if (now >= sk.impactAt) {
      if (sk.kind === "lightning") soundFX.playShock();
      else soundFX.playCrackIce();
      scene.soundRipples.push({ x: sk.x, y: sk.y, r: 8, maxR: sk.radius * 1.4, alpha: 0.9, color: col });
      if (Phaser.Math.Distance.Between(px, py, sk.x, sk.y) <= sk.radius) {
        scene.takeDamage(
          sk.damage,
          sk.kind === "lightning"
            ? "Hit by lightning! Step out of blue circles!"
            : "Hit by falling rocks! Step away from orange circles!",
          sk.x,
          sk.y,
          { knockbackSpeed: 240 }
        );
      }
      scene.activeStrikes.splice(i, 1);
    }
  }

  // 10. Periodic Crosswind Gusts
  if (scene.windGustConfig) {
    const wg = scene.windGustState;
    if (now >= wg.nextTransitionAt) {
      if (wg.phase === "calm") {
        wg.phase = "warning";
        wg.nextTransitionAt = now + (diff.windWarnMs ?? 1450);
        soundFX.playWarningPulse();
      } else if (wg.phase === "warning") {
        wg.phase = "blowing";
        wg.nextTransitionAt = now + (diff.windBlowMs ?? 2400);
      } else {
        wg.phase = "calm";
        wg.nextTransitionAt = now + (scene.windGustConfig.calmMs || 3800) * (diff.windCalmMult ?? 1.0);
      }
    }
    if (wg.phase === "blowing" && !isPlayerShelteredFromWind(scene) && !scene.isGrappling && !scene.isWaterRecovering) {
      const pushDx = wg.dirX * wg.strength * dt;
      const pushDy = wg.dirY * wg.strength * dt;
      if (scene.canSwim || !scene.isFootprintWaterBlocked(scene.player.x + pushDx, scene.player.y + pushDy, 9, 8)) {
        scene.player.x += pushDx;
        scene.player.y += pushDy;
      }
    }
    if (wg.phase !== "calm" && !scene.lowGraphics) {
      ogfx.lineStyle(2, wg.phase === "blowing" ? 0xe8faff : 0xffe59e, wg.phase === "blowing" ? 0.55 : 0.35);
      for (let k = 0; k < 5; k += 1) {
        const wy = py - 140 + k * 70;
        const wx = px - 180 + ((now * 0.45 + k * 60) % 360);
        ogfx.lineBetween(wx, wy, wx + wg.dirX * 42, wy + wg.dirY * 42);
      }
    }
  }

  // 11. Floodlights & Sea Turtle Hatchlings (M11)
  for (const fl of scene.floodlightEntities || []) {
    if (fl.taskId && scene.completedObjectives.has(fl.taskId)) {
      if (fl.on) {
        fl.on = false;
        fl.sprite.setTint(0x708090);
      }
    }
    if (fl.on) {
      gfx.fillStyle(0xfff4c2, 0.24);
      gfx.fillCircle(fl.x, fl.y + 42, fl.radius || 115);
    }
  }
  for (const ht of scene.hatchlingEntities || []) {
    if (ht.reachedSea) continue;
    const anyMissionFloodlightOn = (scene.floodlightEntities || []).some(
      (fl) => fl.on && (!fl.missionId || fl.missionId === (ht.missionId || 11))
    );
    const nearBrightFanoos = scene.fanoosActive && Phaser.Math.Distance.Between(px, py, ht.x, ht.y) <= 135;
    const nearFloodlight = (scene.floodlightEntities || []).some(
      (fl) => fl.on && Phaser.Math.Distance.Between(fl.x, fl.y + 42, ht.x, ht.y) <= (fl.radius || 115)
    );
    ht.confused = nearBrightFanoos || nearFloodlight || anyMissionFloodlightOn;
    if (!anyMissionFloodlightOn && scene.fanoosActive && now - (scene.lastTurtleLampToastAt || 0) >= 5000) {
      scene.lastTurtleLampToastAt = now;
      scene.showToast("Turn your Lamp OFF [F] so the baby turtles can see the ocean!");
    }
    if (!ht.confused && ht.targetX != null && ht.targetY != null) {
      const distGoal = Phaser.Math.Distance.Between(ht.x, ht.y, ht.targetX, ht.targetY);
      if (distGoal <= 16) {
        ht.reachedSea = true;
        ht.sprite.setVisible(false);
        scene.completeObjective("hatchlings:m11");
        scene.showToast("Baby sea turtles reached the dark ocean safely!");
        scene.saveCheckpointState?.();
        scene.evaluateMissionCompletion(ht.missionId || 11);
      } else {
        const ang = Phaser.Math.Angle.Between(ht.x, ht.y, ht.targetX, ht.targetY);
        ht.x += Math.cos(ang) * 24 * dt;
        ht.y += Math.sin(ang) * 24 * dt;
        ht.sprite.setPosition(ht.x, ht.y);
      }
    } else if (ht.confused) {
      ht.sprite.setPosition(ht.x + Math.sin(now * 0.015) * 4, ht.y);
    }
  }

  // 12. Interactive Escort NPC (M16)
  if (scene.escortEntity && !scene.escortEntity.reachedGoal) {
    const es = scene.escortEntity;
    const distP = Phaser.Math.Distance.Between(px, py, es.x, es.y);
    const guardClose = (scene.guardEntities || []).some(
      (g) => g.state === "chase" && Phaser.Math.Distance.Between(g.x, g.y, es.x, es.y) <= 130
    );
    if (guardClose) {
      es.badge.setText("Hiding").setBackgroundColor("#B8791B");
    } else if (!es.following) {
      es.badge.setText("Waiting [E]").setBackgroundColor("#3E7180");
    } else {
      es.badge.setText("Following").setBackgroundColor("#141E30");
      if (distP > 54 && distP < 420) {
        const ang = Phaser.Math.Angle.Between(es.x, es.y, px, py);
        const step = Math.min(185 * dt, distP - 48);
        const nx = es.x + Math.cos(ang) * step;
        const ny = es.y + Math.sin(ang) * step;
        if (!scene.isFootprintWaterBlocked(nx, ny, 9, 8)) {
          es.x = nx;
          es.y = ny;
        }
      }
    }
    es.sprite.setPosition(es.x, es.y);
    es.sprite.setFlipX(px < es.x);
    es.badge.setPosition(es.x, es.y - 34);

    if (
      es.goalX != null &&
      es.goalY != null &&
      Phaser.Math.Distance.Between(es.x, es.y, es.goalX, es.goalY) <= 58
    ) {
      es.reachedGoal = true;
      es.badge.setText("Safe!").setBackgroundColor("#2F7D4A");
      scene.completeObjective(es.goalObjectiveId || "m16_escort_safe");
      soundFX.playCheckpoint();
      scene.showToast(`${es.label || "Elder"} reached the safe house!`);
      scene.evaluateMissionCompletion(es.missionId || 16);
    }
  }
}

export function getDirectionalCurrentPush(scene, px, py) {
  let vx = 0;
  let vy = 0;
  const currentMult = scene.diff?.currentSpeed ?? 1.0;
  for (const cz of scene.currentZones || []) {
    if (px >= cz.x && px <= cz.x + cz.w && py >= cz.y && py <= cz.y + cz.h) {
      vx += (cz.vx || 0) * currentMult;
      vy += (cz.vy || 0) * currentMult;
    }
  }
  return { vx, vy };
}

export function getSurvivalHudFields(scene) {
  const windPhase = scene.windGustConfig ? scene.windGustState?.phase || "calm" : "";
  return {
    usesAirGauge: Boolean(scene.usesAirGauge),
    airLevel: Math.round(scene.airLevel ?? 100),
    usesWarmthGauge: Boolean(scene.usesWarmthGauge),
    warmthLevel: Math.round(scene.warmthLevel ?? 100),
    windPhase,
    windSheltered: windPhase ? isPlayerShelteredFromWind(scene) : false,
    hasEscort: Boolean(scene.escortEntity && !scene.escortEntity.reachedGoal),
    escortFollowing: Boolean(scene.escortEntity?.following),
  };
}

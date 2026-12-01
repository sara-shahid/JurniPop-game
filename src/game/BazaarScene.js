import Phaser from "phaser";
import {
  CLUES,
  CONVERSATIONS,
  DIFFICULTIES,
  LANTERNS,
  OPTIONAL_CHALLENGES,
  UPGRADES,
  canSwimForProgress,
  computeMaxLivesForProgress,
  getAchievementHealthReward,
  getLanternById,
  getMissionById,
  getMissionsForLevel,
} from "../data/gameData.js";
import { LEVEL_CONFIGS } from "./levels.js";
import { soundFX } from "./soundEffects.js";
import { GamepadController } from "./gamepadInput.js";
import {
  applyHeroineOutfitToScene,
  generateGameTextures,
  registerAnimations,
} from "./spriteGenerator.js";
import {
  buildStealthGuards,
  notifyGuardsOfNoise,
  updateStealthGuards,
  buildSurvivalHazards,
  updateSurvivalHazards,
  isOnDriftingLog,
  getDirectionalCurrentPush,
  getSurvivalHudFields,
  matchesDifficultyMin,
} from "./survivalSystems.js";
import {
  getRescueKeyRewardForAchievement,
  getRescueKeyRewardForMission,
  resolveMissionGuidance,
} from "./missionGuide.js";

const LOS_LINE = new Phaser.Geom.Line();

const TEXTURE_ALIASES = {
  key_brass: "key_item",
  lantern_gold: "brass_lantern_item",
  fragment_spark: "lantern_fragment",
  clue_footprint: "fanoos_clue_mark",
};

export class BazaarScene extends Phaser.Scene {
  constructor({
    missionId = 1,
    difficultyId = "medium",
    entrySpawn = null,
    saveSnapshot = null,
    callbacks = {},
  }) {
    super({ key: "BazaarScene" });
    this.missionId = Number(missionId) || 1;
    this.difficultyId = difficultyId || "medium";
    this.entrySpawn = entrySpawn && typeof entrySpawn.x === "number" && typeof entrySpawn.y === "number"
      ? { x: entrySpawn.x, y: entrySpawn.y }
      : null;
    this.saveSnapshot = saveSnapshot;
    this.callbacks = callbacks;

    this.sceneReady = false;
    this.isPausedExternal = false;
    this.isFinishing = false;
    this.isGrappling = false;
    this.isDashing = false;
    this.isPortalTransition = false;
    this.isHiding = false;
    this.fanoosActive = false;
    this.ridingBicycle = null;
    this.carryingMissingLantern = false;
    this.lanternReturnedToSquare = false;
    this.pendingMissionCompleteOnDialogue = false;
    this.pebbleCooldownUntil = 0;
    this.dashCooldownUntil = 0;
    this.hazardInvulnUntil = 0;

    this.lowGraphics = Boolean(saveSnapshot?.settings?.lowGraphics);
    this.jumpZ = 0;
    this.jumpVel = 0;
    this.iceVx = 0;
    this.iceVy = 0;
    this.gamepad = new GamepadController();
    this.lastActionTriggerAt = {};
    this.lastHudPushAt = 0;
    this.lastHudSig = "";
    this.bestInteractable = null;

    this.companionMode = saveSnapshot?.companionMode === "solo" ? "solo" : "companion";
    this.maxLives = 3;
    this.lives = 3;
    this.canSwim = false;
    this.isSwimming = false;
    this.isWaterRecovering = false;
    this.lastSwimStrokeAt = 0;
    this.lastSwimRippleAt = 0;
    this.lastBumpAt = 0;
    this.activeEmoteUntil = 0;
    this.activeEmoteMood = "";
    this.hasFailed = false;
    this.hurtFlashUntil = 0;
    this.knockbackUntil = 0;
    this.knockbackVx = 0;
    this.knockbackVy = 0;
    this.hasCheckpointReached = false;
    this.checkpointUsedCount = 0;
    this.reachedCheckpoints = new Set();
    this.isSneakActive = false;
    this.missionActiveMs = 0;
    this.lastMillPaddleAt = 0;

    this.facingDir = "down"; // down | up | left | right
    this.facingAngle = Math.PI / 2;

    this.domHeldKeys = new Set();
    this.currentAmbience = "none";
    this.currentZoneName = "";
    this.lastMikoReactionAt = 0;
    this.lastDustAt = 0;
    this.lastEnvMixAt = 0;
    this.snareHoldUntil = 0;
    this.hurtAnimUntil = 0;
    this.bikeCrashCooldownUntil = 0;
    this.bikeMovingFastMs = 0;
    this.lastProgressAt = 0;
    this.autoNudgeCount = 0;
    this.lastAutoNudgeAt = 0;
    this.hintCycleIndex = 0;
    this.lastHintText = "";
    this.damageTakenCount = 0;

    this.virtualInput = {
      left: false,
      right: false,
      up: false,
      down: false,
      sneak: false,
    };
    this.virtualStick = { x: 0, y: 0 };

    this.missionMeta = getMissionById(this.missionId);
    this.levelCfg = LEVEL_CONFIGS[this.missionId] || LEVEL_CONFIGS[1];
    this.levelId = this.levelCfg.levelId || this.missionMeta.levelId || 1;
    this.levelMissions = getMissionsForLevel(this.levelId);
    this.diff = DIFFICULTIES[this.difficultyId] || DIFFICULTIES.medium;
    this.currentZoneName = this.levelCfg.defaultZoneName || this.missionMeta.location || "";
  }

  resolveTexture(key, fallback = "crate") {
    const mapped = TEXTURE_ALIASES[key] || key;
    if (mapped && this.textures?.exists(mapped)) return mapped;
    if (key && this.textures?.exists(key)) return key;
    return this.textures?.exists(fallback) ? fallback : "crate";
  }

  updateHeroineOutfit(avatarCfg) {
    if (!avatarCfg) return;
    this.saveSnapshot = {
      ...(this.saveSnapshot || {}),
      avatar: {
        ...(this.saveSnapshot?.avatar || {}),
        ...avatarCfg,
      },
    };
    if (this.sceneReady && this.textures) {
      applyHeroineOutfitToScene(this, this.saveSnapshot.avatar);
    }
  }

  adjustCoinsAfterShopPurchase(spentCoins) {
    const spent = Number(spentCoins) || 0;
    if (spent <= 0) return;
    this.coins = Math.max(0, (this.coins || 0) - spent);
    if (this.saveSnapshot) {
      this.saveSnapshot = {
        ...this.saveSnapshot,
        coins: Math.max(0, (this.saveSnapshot.coins || 0) - spent),
      };
    }
    this.emitHud?.();
  }

  create() {
    generateGameTextures(this, this.saveSnapshot?.avatar || null);
    registerAnimations(this);

    const cfg = this.levelCfg;
    this.physics.world.isPaused = false;
    this.physics.world.setBounds(0, 0, cfg.worldWidth, cfg.worldHeight);
    this.cameras.main.setBounds(0, 0, cfg.worldWidth, cfg.worldHeight);

    this.initProgressState();
    this.buildTerrain();
    this.buildBridges();
    this.buildBuildings();
    this.buildWallsAndProps();
    this.buildDoorsAndSecretWalls();
    this.buildInteractables();
    this.buildCharacters();
    this.buildVisionAndLighting();
    this.buildTimeOfDayAndWeather();
    this.setupControls();
    this.registerLifecycleCleanup();

    // Snappy 2D Adventure Follow Camera
    this.cameras.main.startFollow(this.player, true, 0.24, 0.24);

    // Floating world prompt badge
    this.promptText = this.add
      .text(0, 0, "", {
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#F4EBDD",
        backgroundColor: "#2E1F16",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(85)
      .setVisible(false);

    // Non-blocking floating Miko remark above companion
    this.mikoBubble = this.add
      .text(0, 0, "", {
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#2A1E17",
        backgroundColor: "#FFF4DC",
        padding: { x: 8, y: 4 },
        wordWrap: { width: 220 },
      })
      .setOrigin(0.5, 1)
      .setDepth(78)
      .setAlpha(0)
      .setVisible(false);

    // Non-blocking floating Villager greeting bubble
    this.npcBubble = this.add
      .text(0, 0, "", {
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#2A1E17",
        backgroundColor: "#F4EBDD",
        padding: { x: 8, y: 4 },
        wordWrap: { width: 210 },
      })
      .setOrigin(0.5, 1)
      .setDepth(77)
      .setAlpha(0)
      .setVisible(false);
    this.npcBubbleTarget = null;

    this.toastBanner = this.add
      .text(this.scale.width / 2, 44, "", {
        fontFamily: "Cinzel, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#FFE59E",
        backgroundColor: "#2E1F16",
        padding: { x: 14, y: 7 },
        align: "center",
        wordWrap: { width: Math.max(220, (this.scale.width || 1280) - 48) },
      })
      .setScrollFactor(0)
      .setOrigin(0.5)
      .setDepth(90)
      .setAlpha(0);

    this.applyResponsiveCamera(this.scale.width, this.scale.height);
    this.onScaleResize = (gameSize) => {
      this.applyResponsiveCamera(gameSize?.width, gameSize?.height);
    };
    this.scale.on("resize", this.onScaleResize);

    soundFX.unlock();
    soundFX.setMusicTheme(this.levelCfg.theme || "gulzar_village");
    soundFX.setMusicState("exploration");
    this.updateEnvironmentalAudio(true);

    const startConvKey = this.missionId === 1 ? "m1_intro" : `m${this.missionId}_start`;
    if (CONVERSATIONS[startConvKey]) {
      this.time.delayedCall(380, () => {
        this.emitConversation(startConvKey);
      });
    } else if (this.canSwim && this.levelId === 3 && !this.triggeredEvents.has("swim_unlocked")) {
      this.triggeredEvents.add("swim_unlocked");
      this.time.delayedCall(450, () => this.emitConversation("swim_unlocked"));
    }

    this.lastProgressAt = this.time?.now || 0;
    this.sceneReady = true;
    this.saveCheckpointState();
    this.pushHudUpdate(true);
  }

  computeResponsiveZoom(width, height) {
    const w = Number(width) || 1280;
    const h = Number(height) || 720;
    const minDim = Math.min(w, h);
    if (minDim < 390) return 0.72;
    if (minDim < 520 || w < 640) return 0.82;
    if (w < 960) return 0.92;
    if (w >= 1680) return 1.1;
    return 1;
  }

  applyResponsiveCamera(width, height) {
    const cam = this.cameras?.main;
    if (!cam) return;
    const w = Math.max(100, Number(width) || this.scale?.width || 1280);
    const h = Math.max(100, Number(height) || this.scale?.height || 720);
    const zoom = this.computeResponsiveZoom(w, h);
    cam.setBounds(0, 0, this.levelCfg.worldWidth, this.levelCfg.worldHeight);
    cam.setZoom(zoom);

    if (this.ambientGradeRect) {
      this.ambientGradeRect
        .setPosition(w / 2, h / 2)
        .setDisplaySize(Math.ceil(w / zoom) + 32, Math.ceil(h / zoom) + 32);
    }

    if (this.skyAccentGfx) {
      this.drawSkyAccent(w, h, zoom);
    }

    if (this.toastBanner) {
      const topPad = Math.max(36, Math.min(64, h * 0.1));
      this.toastBanner
        .setScale(1 / zoom)
        .setPosition(w / 2, h / 2 - (h / 2 - topPad) / zoom)
        .setWordWrapWidth(Math.max(220, w - 48));
    }
  }

  initProgressState() {
    const snap = this.saveSnapshot || {};
    this.coins = snap.coins || 0;
    this.missionCoinsEarned = 0;
    this.collectedCoinsSet = new Set(snap.collectedCoins || []);
    this.rewardHistory = [...(snap.rewardHistory || [])];
    this.collectedClues = new Set(snap.collectedClues || []);
    this.collectedFragments = new Set(snap.collectedFragments || []);
    this.recoveredLanterns = new Set(snap.recoveredLanterns || []);
    this.unlockedUpgrades = new Set(snap.unlockedUpgrades || []);
    this.unlockedAchievements = new Set(snap.unlockedAchievements || []);
    this.claimedAchievementRewards = new Set(
      Array.isArray(snap.claimedAchievementRewards)
        ? snap.claimedAchievementRewards
        : snap.unlockedAchievements || []
    );
    this.rescueKeys =
      Number.isInteger(snap.rescueKeys) && snap.rescueKeys >= 0 ? Math.min(99, snap.rescueKeys) : 0;
    this.claimedRescueKeyRewards = new Set(
      Array.isArray(snap.claimedRescueKeyRewards) ? snap.claimedRescueKeyRewards : []
    );
    this.hintBoosts = new Set(Array.isArray(snap.hintBoosts) ? snap.hintBoosts : []);
    this.hintTierByMission = {};
    this.switchesSolved = new Set(snap.progress?.switchesSolved || []);
    this.completedObjectives = new Set(snap.progress?.completedObjectives || []);
    this.skippedObstacles = new Set(
      Array.isArray(snap.progress?.skippedObstacles) ? snap.progress.skippedObstacles : []
    );
    this.completedMissions = new Set(snap.completedMissions || []);
    this.discoveredRegions = new Set(snap.discoveredRegions || [1]);
    this.discoveredRegions.add(this.levelId);
    this.completedOptionalChallenges = new Set(snap.completedOptionalChallenges || []);
    this.unlockedShortcuts = new Set(snap.unlockedShortcuts || []);
    this.freeRoamFestival = Boolean(snap.freeRoamFestival || this.completedMissions.has(18));

    const completedArr = Array.from(this.completedMissions);
    this.maxLives = computeMaxLivesForProgress({
      levelId: this.levelId,
      completedMissions: completedArr,
      freeRoamFestival: this.freeRoamFestival,
      unlockedAchievements: Array.from(this.unlockedAchievements),
      claimedAchievementRewards: Array.from(this.claimedAchievementRewards),
    });
    this.lives = this.maxLives;
    this.canSwim = canSwimForProgress({
      levelId: this.levelId,
      completedMissions: completedArr,
      freeRoamFestival: this.freeRoamFestival,
    });

    const starterKeys =
      Array.isArray(snap.inventoryKeys) && snap.inventoryKeys.length
        ? snap.inventoryKeys
        : ["key_cottage_porch"];
    this.inventoryKeys = new Set(starterKeys);
    this.openedDoors = new Set(Array.isArray(snap.openedDoors) ? snap.openedDoors : []);
    this.revealedSecrets = new Set(
      Array.isArray(snap.progress?.revealedSecrets) ? snap.progress.revealedSecrets : []
    );
    this.openedChests = new Set();
    this.helpedNpcs = new Set();
    this.triggeredEvents = new Set();
    this.shakenTrees = new Set();
    this.sessionCompletedMissions = new Set();
    this.grappleCrossedIds = new Set(
      Array.from(this.completedObjectives)
        .filter((id) => typeof id === "string" && id.startsWith("grapple:"))
        .map((id) => id.slice(8))
    );
    this.collectedMissionItems = new Set(
      Array.isArray(snap.progress?.collectedMissionItems) ? snap.progress.collectedMissionItems : []
    );
    this.completedSubsteps = new Set();
    this.activeTimedChallenge = null;
    this.speedBoostUntil = 0;
    this.unlockedLanternRewards = new Set(this.recoveredLanterns);
    for (const mId of this.completedMissions) {
      const m = getMissionById(mId);
      for (const lid of m.lanternIds || []) this.unlockedLanternRewards.add(lid);
    }

    this.dialSequenceCount = 0;
    this.dialsSolved = !this.missionMeta.requiresSwitch;
    this.caughtThisMission = 0;
    this.deaths = snap.progress?.deaths || 0;

    // Upgrade flags (plus auto-grant earned upgrades from previous completed missions)
    if (this.completedMissions.has(1) || this.completedMissions.has(3)) {
      this.unlockedUpgrades.add("nimble_dash");
    }
    if (this.completedMissions.has(2) || this.completedMissions.has(6)) {
      this.unlockedUpgrades.add("wide_fanoos");
    }
    if (this.completedMissions.has(4) || this.completedMissions.has(12)) {
      this.unlockedUpgrades.add("quiet_sandals");
    }

    // Spawn selection: explicit regionPortal/Atlas entrySpawn overrides checkpoint
    const cpX = snap.progress?.checkpointX;
    const cpY = snap.progress?.checkpointY;
    const sameMission = snap.currentMission === this.missionId;
    const mSpawn = this.levelCfg.missionSpawns?.[this.missionId];
    const defaultStart = { ...(mSpawn || this.levelCfg.spawn || { x: 220, y: 900 }) };
    if (this.entrySpawn) {
      this.spawnPos = { ...this.entrySpawn };
      this.checkpointName = `${this.levelCfg.name} Trail`;
      this.hasCheckpointReached = false;
      this.checkpointUsedCount = 0;
      this.reachedCheckpoints = new Set();
    } else if (
      sameMission &&
      typeof cpX === "number" &&
      typeof cpY === "number" &&
      cpX > 40 &&
      cpY > 40 &&
      cpX < this.levelCfg.worldWidth - 40 &&
      cpY < this.levelCfg.worldHeight - 40
    ) {
      this.spawnPos = { x: cpX, y: cpY };
      this.checkpointName = snap.checkpoint || "Saved Point";
      this.reachedCheckpoints = new Set(
        Array.isArray(snap.progress?.reachedCheckpoints) ? snap.progress.reachedCheckpoints : []
      );
      this.hasCheckpointReached =
        this.reachedCheckpoints.size > 0 ||
        Math.hypot(cpX - defaultStart.x, cpY - defaultStart.y) > 48 ||
        (this.checkpointName !== "Start Area" && !String(this.checkpointName).includes("Start"));
      this.checkpointUsedCount =
        typeof snap.progress?.checkpointUsedCount === "number"
          ? snap.progress.checkpointUsedCount
          : this.reachedCheckpoints.size || (this.hasCheckpointReached ? 1 : 0);
    } else {
      this.spawnPos = defaultStart;
      this.checkpointName = "Start Area";
      this.hasCheckpointReached = false;
      this.checkpointUsedCount = 0;
      this.reachedCheckpoints = new Set();
    }
    this.lastSafeDryPos = { ...this.spawnPos };
  }

  isPureGrassPoint(x, y) {
    const cfg = this.levelCfg;
    let topTex = null;
    for (const tz of cfg.terrainZones || []) {
      if (x >= tz.x && x <= tz.x + tz.w && y >= tz.y && y <= tz.y + tz.h) {
        topTex = tz.texture;
      }
    }
    if (topTex !== "tile_forest_grass" && topTex !== "tile_garden_grass") return false;
    if ((cfg.waterZones || []).some((w) => x >= w.x - 16 && x <= w.x + w.w + 16 && y >= w.y - 16 && y <= w.y + w.h + 16)) {
      return false;
    }
    if ((cfg.buildings || []).some((b) => x >= b.x - 24 && x <= b.x + b.w + 24 && y >= b.y - 24 && y <= b.y + b.h + 24)) {
      return false;
    }
    if ((cfg.bridges || []).some((b) => x >= b.x - 12 && x <= b.x + b.w + 12 && y >= b.y - 12 && y <= b.y + b.h + 12)) {
      return false;
    }
    if ((cfg.scenery || []).some((p) => Math.hypot(x - p.x, y - p.y) < 42)) {
      return false;
    }
    return true;
  }

  buildTerrain() {
    const cfg = this.levelCfg;
    for (const tz of cfg.terrainZones || []) {
      const tex = this.resolveTexture(tz.texture, "tile_forest_grass");
      this.add.tileSprite(tz.x, tz.y, tz.w, tz.h, tex).setOrigin(0).setDepth(1);
      if (tz.texture === "tile_upper_terrace") {
        const shade = this.add.graphics().setDepth(2);
        shade.fillStyle(0x2a1e17, 0.25);
        shade.fillRect(tz.x + 8, tz.y + tz.h, tz.w, 12);
        shade.lineStyle(2, 0xe8b45b, 0.55);
        shade.strokeRect(tz.x, tz.y, tz.w, tz.h);
      }
      if (tz.label) {
        this.add
          .text(tz.x + 14, tz.y + 10, tz.label, {
            fontFamily: "Cinzel, Georgia, serif",
            fontSize: "12px",
            fontStyle: "bold",
            color: "#FFE59E",
            backgroundColor: "rgba(42,30,23,0.65)",
            padding: { x: 6, y: 2 },
          })
          .setDepth(6);
      }
    }

    for (const wz of cfg.waterZones || []) {
      const edge = this.add.graphics().setDepth(3);
      edge.lineStyle(3, 0x76c7d8, 0.35);
      edge.strokeRect(wz.x + 1, wz.y + 1, wz.w - 2, wz.h - 2);
    }

    // Wind Stream floor streaks
    this.windStreamEntities = [];
    for (const ws of cfg.windStreams || []) {
      const gfx = this.add.graphics().setDepth(4);
      gfx.fillStyle(0xbdeeff, 0.14);
      gfx.fillRoundedRect(ws.x, ws.y, ws.w, ws.h, 12);
      gfx.lineStyle(1.5, 0xffffff, 0.28);
      gfx.strokeRoundedRect(ws.x, ws.y, ws.w, ws.h, 12);
      this.windStreamEntities.push({ ...ws, gfx, phase: Math.random() * 6 });
    }

    // Ice skating highlight trim
    this.iceZoneEntities = [];
    for (const iz of cfg.iceZones || []) {
      const g = this.add.graphics().setDepth(4);
      g.lineStyle(2, 0xd8f3ff, 0.65);
      g.strokeRoundedRect(iz.x, iz.y, iz.w, iz.h, 10);
      this.iceZoneEntities.push({ ...iz });
    }

    // Tide pool overlays
    this.tideZoneEntities = [];
    for (const tz of cfg.tideZones || []) {
      const waterOverlay = this.add
        .rectangle(tz.x + tz.w / 2, tz.y + tz.h / 2, tz.w, tz.h, 0x2b8ea8, 0.08)
        .setDepth(4);
      const border = this.add.graphics().setDepth(5);
      border.lineStyle(2, 0x9ce3f5, 0.55);
      border.strokeRoundedRect(tz.x, tz.y, tz.w, tz.h, 12);
      this.tideZoneEntities.push({ ...tz, waterOverlay, border, isHighTide: false, risingWarning: false });
    }

    // Natural walkable grass tufts
    let seed = (this.levelId || 1) * 7919 + 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const grassCount = this.textures.exists("grass_tuft_a") ? 110 : 0;
    let animatedTufts = 0;
    for (let i = 0; i < grassCount; i++) {
      const gx = 64 + Math.round(rand() * (cfg.worldWidth - 128));
      const gy = 64 + Math.round(rand() * (cfg.worldHeight - 128));
      if (!this.isPureGrassPoint(gx, gy)) continue;
      const texKey = i % 2 === 0 ? "grass_tuft_a" : "grass_tuft_b";
      const tuft = this.add
        .image(gx, gy, texKey)
        .setDepth(4)
        .setScale(0.85 + rand() * 0.35)
        .setFlipX(rand() > 0.5);
      if (animatedTufts < 40) {
        animatedTufts += 1;
        this.tweens.add({
          targets: tuft,
          angle: { from: -3.2, to: 3.2 },
          duration: 1900 + Math.floor(rand() * 900),
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
          delay: Math.floor(rand() * 800),
        });
      }
    }
  }

  buildBridges() {
    this.bridgeEntities = [];
    for (const br of this.levelCfg.bridges || []) {
      const sprite = this.add
        .tileSprite(br.x, br.y, br.w, br.h, this.resolveTexture(br.texture, "tile_wood_pier"))
        .setOrigin(0)
        .setDepth(4);
      const border = this.add.graphics().setDepth(5);
      border.lineStyle(2, 0x4d311d, 0.85);
      border.strokeRect(br.x, br.y, br.w, br.h);

      const unlockedPrev =
        br.unlockedByMission &&
        (this.freeRoamFestival ||
          ((this.completedMissions.has(br.unlockedByMission) || this.missionId > br.unlockedByMission) &&
            this.missionId !== br.unlockedByMission));
      const active = Boolean(br.activeByDefault || unlockedPrev);
      sprite.setVisible(active);
      border.setVisible(active);

      this.bridgeEntities.push({
        ...br,
        active,
        sprite,
        border,
      });
    }
  }

  buildBuildings() {
    this.buildingZones = [];
    this.insideBuilding = null;
    const tod = this.levelCfg.timeOfDay || "afternoon";
    const warmWindowGlow = tod === "sunset" || tod === "rain" || tod === "snow" || tod === "night" || tod === "dusk";

    for (const b of this.levelCfg.buildings || []) {
      const style = b.archStyle || "gulzar_brick";
      const isIgloo = style === "igloo";
      const isChhaumri = style === "chhaumri";
      const isDome = isIgloo || isChhaumri;
      const isCave = style === "cave_vault";
      const doorSide = b.doorSide || "south";

      this.add
        .tileSprite(b.x + 8, b.y + 8, b.w - 16, b.h - 16, this.resolveTexture(b.floorTexture, "tile_interior_floor"))
        .setOrigin(0)
        .setDepth(2);

      if (!isCave) {
        const rug = this.add.graphics().setDepth(3);
        const rugColor = isIgloo
          ? 0x4b748a
          : isChhaumri
          ? 0xb86d3e
          : style === "snow_lodge"
          ? 0x8c3c2e
          : 0xa65339;
        rug.fillStyle(rugColor, 0.44);
        rug.fillRoundedRect(b.x + b.w * 0.25, b.y + b.h * 0.28, b.w * 0.5, b.h * 0.44, isDome ? 24 : 6);
        rug.lineStyle(2, isIgloo ? 0xdceef8 : 0xe8b45b, 0.48);
        rug.strokeRoundedRect(b.x + b.w * 0.27, b.y + b.h * 0.3, b.w * 0.46, b.h * 0.4, isDome ? 18 : 5);
      }

      const facade = this.add.graphics().setDepth(15);
      if (!isCave) {
        const winLit = Boolean(b.windowLit || warmWindowGlow);
        const paneColor = winLit ? 0xffd77d : 0x7cb0c4;
        const paneAlpha = winLit ? 0.92 : 0.72;
        const winCount = b.w >= 480 ? 3 : 2;
        const winWallY = doorSide === "north" ? b.y + 3 : b.y + b.h - 19;
        for (let i = 0; i < winCount; i++) {
          const wx = b.x + Math.round((b.w / (winCount + 1)) * (i + 1)) - 14;
          if (Math.abs(wx + 14 - (b.x + b.w / 2)) < 58) continue;
          if (winLit) {
            facade.fillStyle(0xffcb66, 0.24);
            facade.fillCircle(wx + 14, winWallY + 8, 22);
          }
          if (isChhaumri) {
            facade.fillStyle(0x6d4726, 0.95);
            facade.fillCircle(wx + 14, winWallY + 7, 11);
            facade.fillStyle(paneColor, paneAlpha);
            facade.fillCircle(wx + 14, winWallY + 7, 7);
          } else {
            facade.fillStyle(0x3a2618, 0.95);
            facade.fillRoundedRect(wx - 2, winWallY - 2, 32, 16, 3);
            facade.fillStyle(paneColor, paneAlpha);
            facade.fillRoundedRect(wx, winWallY, 12, 12, 2);
            facade.fillRoundedRect(wx + 16, winWallY, 12, 12, 2);
          }
        }

        const frontX = b.x + b.w / 2;
        const frontY = doorSide === "north" ? b.y + 2 : b.y + b.h;
        facade.fillStyle(isIgloo ? 0xb5d6e8 : isChhaumri ? 0xb88f60 : 0xc5a87e, 0.8);
        facade.fillRoundedRect(frontX - 36, frontY - 5, 72, 14, isChhaumri ? 7 : 4);
        facade.lineStyle(1.5, 0x2a1e17, 0.45);
        facade.strokeRoundedRect(frontX - 36, frontY - 5, 72, 14, isChhaumri ? 7 : 4);
        if (!isIgloo) {
          const sconceY = doorSide === "north" ? frontY + 8 : frontY - 8;
          facade.fillStyle(0xffe18f, 0.24);
          facade.fillCircle(frontX - 48, sconceY, 20);
          facade.fillStyle(0xe8b45b, 0.95);
          facade.fillCircle(frontX - 48, sconceY, 4);
          if (isChhaumri) {
            facade.fillStyle(0xa85838, 0.96);
            facade.fillCircle(frontX + 48, sconceY + 1, 7);
            facade.lineStyle(1.4, 0x3b2214, 0.85);
            facade.strokeCircle(frontX + 48, sconceY + 1, 7);
          }
        }
      }

      let darknessOverlay = null;
      if (b.darknessAlpha) {
        darknessOverlay = this.add
          .rectangle(b.x + b.w / 2, b.y + b.h / 2, b.w - 14, b.h - 14, 0x16100d, b.darknessAlpha)
          .setDepth(42);
      }

      const roof = this.add.container(0, 0).setDepth(52);
      const roofGfx = this.add.graphics();
      const colInt = Phaser.Display.Color.HexStringToColor(b.roofColor || "#8C4A33").color;
      const trimInt = Phaser.Display.Color.HexStringToColor(b.roofTrim || "#E8B45B").color;
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;

      roofGfx.fillStyle(0x18100b, 0.3);
      if (isDome) {
        roofGfx.fillEllipse(cx + 8, cy + 12, b.w + 12, b.h + 10);
      } else {
        roofGfx.fillRoundedRect(b.x + 8, b.y + 10, b.w + 4, b.h + 4, 10);
      }

      if (isChhaumri) {
        roofGfx.fillStyle(0xa77c50, 0.98);
        roofGfx.fillEllipse(cx, cy, b.w + 18, b.h + 16);
        roofGfx.lineStyle(3, 0x5c3c20, 0.92);
        roofGfx.strokeEllipse(cx, cy, b.w + 18, b.h + 16);
        roofGfx.fillStyle(colInt, 0.98);
        roofGfx.fillEllipse(cx, cy - 3, b.w + 2, b.h + 2);
        roofGfx.fillStyle(0xd5ad72, 0.95);
        roofGfx.fillEllipse(cx, cy - 5, b.w * 0.78, b.h * 0.76);
        roofGfx.fillStyle(0xe2be84, 0.94);
        roofGfx.fillEllipse(cx, cy - 7, b.w * 0.52, b.h * 0.5);
        roofGfx.lineStyle(1.8, trimInt, 0.75);
        roofGfx.strokeEllipse(cx, cy - 3, b.w * 0.88, b.h * 0.86);
        roofGfx.strokeEllipse(cx, cy - 5, b.w * 0.64, b.h * 0.62);
        roofGfx.fillStyle(0x7c512a, 1);
        roofGfx.fillCircle(cx, cy - 8, 17);
        roofGfx.lineStyle(2.5, 0xf2d49b, 0.9);
        roofGfx.strokeCircle(cx, cy - 8, 17);
        const hoodY = doorSide === "north" ? b.y - 8 : b.y + b.h - 18;
        roofGfx.fillStyle(0xc69b6b, 0.98);
        roofGfx.fillRoundedRect(cx - 38, hoodY, 76, 26, 13);
        roofGfx.lineStyle(2.2, 0x5c3c20, 0.9);
        roofGfx.strokeRoundedRect(cx - 38, hoodY, 76, 26, 13);
      } else if (style === "prayer_dome") {
        roofGfx.fillStyle(0xd4ba8d, 0.97);
        roofGfx.fillRoundedRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12, 10);
        roofGfx.lineStyle(3, trimInt, 0.92);
        roofGfx.strokeRoundedRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 9);
        const domeR = Math.min(b.w, b.h) * 0.28;
        roofGfx.fillStyle(colInt, 0.98);
        roofGfx.fillCircle(cx, cy, domeR);
        roofGfx.lineStyle(3, 0xf4ebdd, 0.85);
        roofGfx.strokeCircle(cx, cy, domeR);
        roofGfx.fillStyle(0xe8b45b, 1);
        roofGfx.fillCircle(cx, cy, 8);
      } else if (style === "haveli_courtyard" || style === "citadel_keep") {
        roofGfx.fillStyle(colInt, 0.97);
        roofGfx.fillRoundedRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12, 8);
        roofGfx.lineStyle(3, trimInt, 0.92);
        roofGfx.strokeRoundedRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 7);
        roofGfx.fillStyle(0x16110d, 0.16);
        roofGfx.fillRoundedRect(b.x + 28, b.y + 28, b.w - 56, b.h - 56, 6);
      } else {
        roofGfx.fillStyle(colInt, 0.97);
        roofGfx.fillRoundedRect(b.x - 8, b.y - 8, b.w + 16, b.h + 16, 10);
        roofGfx.fillStyle(0x16110d, 0.16);
        roofGfx.fillRect(b.x - 6, cy, b.w + 12, b.h / 2 + 6);
        roofGfx.lineStyle(3, trimInt, 0.85);
        roofGfx.strokeRoundedRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12, 9);
      }

      const roofLabel = this.add
        .text(cx, cy, b.name, {
          fontFamily: "Cinzel, Georgia, serif",
          fontSize: isIgloo ? "13px" : "15px",
          fontStyle: "bold",
          color: isIgloo ? "#141E30" : "#F4EBDD",
          backgroundColor: isIgloo ? "rgba(244,235,221,0.86)" : "rgba(31,22,16,0.74)",
          padding: { x: 10, y: 4 },
        })
        .setOrigin(0.5);
      roof.add([roofGfx, roofLabel]);

      this.buildingZones.push({
        ...b,
        roof,
        darknessOverlay,
      });
    }
  }

  buildWallsAndProps() {
    this.solidGroup = this.physics.add.staticGroup();
    this.lowObstacleGroup = this.physics.add.staticGroup();
    this.wallRects = [];
    this.visionBlockerRects = [];

    for (const w of this.levelCfg.walls || []) {
      const colInt = Phaser.Display.Color.HexStringToColor(w.color || "#7C5838").color;
      const gfx = this.add.graphics().setDepth(14);
      gfx.fillStyle(0x1f140e, 0.28);
      gfx.fillRect(w.x + 4, w.y + 6, w.w, w.h);
      gfx.fillStyle(colInt, 1);
      gfx.fillRect(w.x, w.y, w.w, w.h);
      gfx.fillStyle(0xf4ebdd, 0.16);
      gfx.fillRect(w.x, w.y, w.w, Math.min(6, w.h));
      gfx.lineStyle(1.5, 0x2a1e17, 0.55);
      gfx.strokeRect(w.x, w.y, w.w, w.h);

      const zone = this.add.zone(w.x + w.w / 2, w.y + w.h / 2, w.w, w.h);
      this.physics.add.existing(zone, true);
      this.solidGroup.add(zone);

      const rect = new Phaser.Geom.Rectangle(w.x, w.y, w.w, w.h);
      this.wallRects.push(rect);
      this.visionBlockerRects.push(rect);
    }

    // Visual Stairs markers
    for (const st of this.levelCfg.stairs || []) {
      this.add.image(st.x, st.y, this.resolveTexture(st.texture, "stair_up")).setDepth(6);
      if (st.label) {
        this.add
          .text(st.x, st.y - 36, st.label, {
            fontFamily: "Plus Jakarta Sans, sans-serif",
            fontSize: "11px",
            fontStyle: "bold",
            color: "#FFE59E",
            backgroundColor: "rgba(42,30,23,0.75)",
            padding: { x: 5, y: 2 },
          })
          .setOrigin(0.5)
          .setDepth(8);
      }
    }

    this.decorPropEntities = [];
    this.waterfallPositions = [];
    for (const dp of this.levelCfg.decorProps || []) {
      const tex = this.resolveTexture(dp.texture, "flower_patch");
      const sp = this.add
        .image(dp.x, dp.y, tex)
        .setDepth(tex === "cave_entrance" ? 15 : tex === "waterfall_ledge" ? 14 : 7);
      if (tex === "waterfall_ledge") {
        this.waterfallPositions.push({ x: dp.x, y: dp.y });
      }
      if (tex === "flower_patch") {
        this.tweens.add({
          targets: sp,
          angle: { from: -3.5, to: 3.5 },
          duration: 1850 + Math.floor(Math.random() * 800),
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
          delay: Math.floor(Math.random() * 600),
        });
      }
      this.decorPropEntities.push({ ...dp, sprite: sp });
    }

    this.watermillEntities = [];
    this.millSplashes = [];
    const addWatermill = (wm) => {
      const base = this.add.image(wm.x, wm.y, "watermill_base").setDepth(15);
      const wheel = this.add
        .image(wm.wheelX ?? wm.x + 34, wm.wheelY ?? wm.y + 34, "watermill_wheel")
        .setDepth(16);
      const zone = this.add.zone(wm.x, wm.y + 6, 76, 58);
      this.physics.add.existing(zone, true);
      this.solidGroup.add(zone);
      this.watermillEntities.push({ ...wm, base, wheel });
      for (let i = 0; i < 8; i++) {
        this.millSplashes.push({
          cx: wm.wheelX ?? wm.x + 34,
          cy: (wm.wheelY ?? wm.y + 34) + 22,
          ox: (Math.random() - 0.5) * 26,
          oy: Math.random() * 14,
          r: 2.2 + Math.random() * 2.8,
          alpha: 0.4 + Math.random() * 0.4,
        });
      }
    };
    for (const wm of this.levelCfg.watermills || []) {
      addWatermill(wm);
    }

    this.flagEntities = [];
    for (const fl of this.levelCfg.flags || []) {
      const sprite = this.add.sprite(fl.x, fl.y, this.resolveTexture(fl.texture, "cloth_flag_gold"), 0).setDepth(19);
      if (fl.anim && this.anims.exists(fl.anim)) sprite.play(fl.anim);
      this.flagEntities.push({ ...fl, sprite });
    }

    this.chimneyEntities = [];
    this.chimneyPuffs = [];
    for (const ch of this.levelCfg.chimneys || []) {
      const sprite = this.add.image(ch.x, ch.y, "chimney_pot").setDepth(53);
      this.chimneyEntities.push({ ...ch, sprite, nextPuffAt: 0 });
    }

    this.perchedBirds = [];
    for (const bp of this.levelCfg.birdPerches || []) {
      const sprite = this.add.sprite(bp.x, bp.y, "bird_sheet", 0).setDepth(48);
      if (this.anims.exists("bird_perched")) sprite.play("bird_perched");
      this.perchedBirds.push({
        homeX: bp.x,
        homeY: bp.y,
        sprite,
        perched: true,
        vx: 0,
        vy: 0,
        respawnAt: 0,
      });
    }

    // Readable Wooden Trail Signposts (support both signboards & signposts)
    this.signpostEntities = [];
    const allSigns = [...(this.levelCfg.signposts || []), ...(this.levelCfg.signboards || [])];
    for (const sg of allSigns) {
      const sprite = this.add.image(sg.x, sg.y, "wooden_signpost").setDepth(16);
      const zone = this.add.zone(sg.x, sg.y + 8, 22, 18);
      this.physics.add.existing(zone, true);
      this.solidGroup.add(zone);
      this.signpostEntities.push({ ...sg, sprite });
    }

    const shadowMap = {
      morning: { dx: -10, dy: 6, alpha: 0.24 },
      afternoon: { dx: 2, dy: 7, alpha: 0.22 },
      golden: { dx: 8, dy: 6, alpha: 0.24 },
      sunset: { dx: 12, dy: 5, alpha: 0.28 },
      dusk: { dx: -6, dy: 6, alpha: 0.22 },
      rain: { dx: 3, dy: 5, alpha: 0.16 },
      snow: { dx: 4, dy: 6, alpha: 0.2 },
      night: { dx: -6, dy: 6, alpha: 0.2 },
    };
    const sh = shadowMap[this.levelCfg.timeOfDay] || shadowMap.afternoon;
    this.shadowCfg = sh;

    this.treePositions = [];
    this.bumpProps = [];
    const propList = [
      ...(this.levelCfg.pillars || []),
      ...(this.levelCfg.scenery || []).map((sc) => {
        if (sc.texture === "watermill_base") return sc;
        const isTree =
          sc.texture === "pine_tree" ||
          sc.texture === "pine_tree_snow" ||
          sc.texture === "olive_tree";
        const isMovableProp =
          sc.texture === "crate" ||
          sc.texture === "wood_crate" ||
          sc.texture === "barrel" ||
          sc.texture === "bench";
        const isSolidProp =
          isTree ||
          isMovableProp ||
          sc.texture === "garden_fountain" ||
          sc.texture === "rock_boulder" ||
          sc.texture === "snow_boulder" ||
          sc.texture === "windmill_hub";
        return {
          ...sc,
          solid: sc.solid ?? isSolidProp,
          isTree,
          isMovableProp,
          w: sc.w || (isTree ? 28 : sc.texture === "windmill_hub" ? 56 : 44),
          h: sc.h || (isTree ? 24 : sc.texture === "windmill_hub" ? 48 : 38),
        };
      }),
    ];

    propList.forEach((p, propIdx) => {
      if (p.texture === "watermill_base") {
        addWatermill(p);
        return;
      }
      const tex = this.resolveTexture(p.texture, "crate");
      if (p.solid) {
        this.add
          .ellipse(p.x + sh.dx, p.y + (p.h || 36) * 0.28 + sh.dy, (p.w || 36) * 0.95, 16, 0x16110d, sh.alpha)
          .setDepth(11);
      }
      const isCanopy = tex === "olive_tree" || tex === "pine_tree" || tex === "pine_tree_snow";
      const sprite = this.add.image(p.x, p.y, tex).setDepth(isCanopy ? 46 : 16);
      if (tex === "village_lamp") {
        this.add.circle(p.x, p.y - 12, 34, 0xffe49a, 0.18).setDepth(42);
      }
      if (tex === "flower_patch") {
        this.tweens.add({
          targets: sprite,
          angle: { from: -3.2, to: 3.2 },
          duration: 1950 + Math.floor(Math.random() * 800),
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }
      if (isCanopy) {
        this.treePositions.push({ x: p.x, y: p.y });
        this.tweens.add({
          targets: sprite,
          angle: { from: -2.2, to: 2.2 },
          duration: 2100 + Math.floor(Math.random() * 900),
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
          delay: Math.floor(Math.random() * 800),
        });
      }
      if (p.solid) {
        const bw = p.w || 36;
        const bh = p.h || 36;
        const cy = isCanopy ? p.y + 18 : p.y;
        const zone = this.add.zone(p.x, cy, bw, bh);
        this.physics.add.existing(zone, true);
        if (p.lowObstacle) {
          this.lowObstacleGroup.add(zone);
        } else {
          this.solidGroup.add(zone);
        }
        this.bumpProps.push({
          id: `prop_${this.levelId}_${propIdx}`,
          x: p.x,
          y: cy,
          origX: p.x,
          origY: p.y,
          sprite,
          zone,
          isTree: Boolean(isCanopy || p.isTree),
          isMovableProp: Boolean(p.isMovableProp),
          radius: Math.max(bw, bh) * 0.55 + 24,
        });
        if (p.blocksVision) {
          this.visionBlockerRects.push(
            new Phaser.Geom.Rectangle(p.x - bw / 2, cy - bh / 2, bw, bh)
          );
        }
      }
    });

    this.coverSpots = [];
    for (const c of this.levelCfg.coverSpots || []) {
      const sprite = this.add.image(c.x, c.y, this.resolveTexture(c.texture, "bush_cover")).setDepth(15);
      this.coverSpots.push({ ...c, sprite });
    }
  }

  buildDoorsAndSecretWalls() {
    this.doorEntities = [];
    for (const d of this.levelCfg.doors || []) {
      const alreadyOpened =
        this.openedDoors.has(d.id) ||
        this.freeRoamFestival ||
        (d.kind === "mirror_door" && this.completedMissions.has(11) && this.missionId !== 11) ||
        (d.kind === "vent_door" && this.completedMissions.has(6) && this.missionId !== 6);
      const tex = d.kind === "iron_gate" || d.kind === "mirror_door" ? "door_iron_gate" : "door_wood";
      const sprite = this.add
        .image(d.x, d.y, tex)
        .setDepth(17)
        .setVisible(!alreadyOpened);
      if (d.h > d.w) {
        sprite.setAngle(90);
      }
      let collider = null;
      let visionRect = null;
      if (!alreadyOpened) {
        collider = this.add.zone(d.x, d.y, d.w, d.h);
        this.physics.add.existing(collider, true);
        this.solidGroup.add(collider);

        visionRect = new Phaser.Geom.Rectangle(d.x - d.w / 2, d.y - d.h / 2, d.w, d.h);
        this.visionBlockerRects.push(visionRect);
      }

      this.doorEntities.push({
        ...d,
        opened: alreadyOpened,
        sprite,
        collider,
        visionRect,
      });
    }

    // Frozen Geothermal Doors (Level 5)
    this.frostDoorEntities = [];
    for (const fd of this.levelCfg.frostDoors || []) {
      const preMelted =
        this.freeRoamFestival ||
        this.completedObjectives.has(`frost:${fd.id}`) ||
        (fd.missionId &&
          (this.completedMissions.has(fd.missionId) || this.missionId > fd.missionId) &&
          this.missionId !== fd.missionId);
      const sprite = this.add
        .image(fd.x, fd.y, this.resolveTexture("frost_door", "door_iron_gate"))
        .setDisplaySize(Math.max(48, fd.w), Math.max(24, fd.h))
        .setDepth(17)
        .setVisible(!preMelted);
      let collider = null;
      let visionRect = null;
      if (!preMelted) {
        collider = this.add.zone(fd.x, fd.y, fd.w, fd.h);
        this.physics.add.existing(collider, true);
        this.solidGroup.add(collider);
        visionRect = new Phaser.Geom.Rectangle(fd.x - fd.w / 2, fd.y - fd.h / 2, fd.w, fd.h);
        this.visionBlockerRects.push(visionRect);
      }
      this.frostDoorEntities.push({
        ...fd,
        melted: preMelted,
        sprite,
        collider,
        visionRect,
      });
    }

    this.secretWallEntities = [];
    for (const sw of this.levelCfg.secretWalls || []) {
      const preOpened =
        this.revealedSecrets.has(sw.id) ||
        this.freeRoamFestival ||
        (sw.missionId &&
          (this.completedMissions.has(sw.missionId) || this.missionId > sw.missionId) &&
          this.missionId !== sw.missionId);
      const sprite = this.add
        .image(sw.x, sw.y, "secret_crack_wall")
        .setDisplaySize(Math.max(46, sw.w), Math.max(46, sw.h))
        .setDepth(17)
        .setVisible(!preOpened);
      let collider = null;
      let visionRect = null;
      if (!preOpened) {
        collider = this.add.zone(sw.x, sw.y, sw.w, sw.h);
        this.physics.add.existing(collider, true);
        this.solidGroup.add(collider);

        visionRect = new Phaser.Geom.Rectangle(sw.x - sw.w / 2, sw.y - sw.h / 2, sw.w, sw.h);
        this.visionBlockerRects.push(visionRect);
      }

      this.secretWallEntities.push({
        ...sw,
        opened: preOpened,
        sprite,
        collider,
        visionRect,
      });
    }
  }

  buildInteractables() {
    const cfg = this.levelCfg;

    this.portalStairEntities = (cfg.portalStairs || []).map((ps) => {
      const sprite = this.add.image(ps.x, ps.y, this.resolveTexture(ps.texture, "stair_down")).setDepth(8);
      return { ...ps, sprite };
    });

    // Gold Rope Rings (merge grappleAnchors & grappleRings)
    const rawGrapples = [...(cfg.grappleAnchors || []), ...(cfg.grappleRings || [])];
    this.grappleEntities = rawGrapples.map((g) => {
      const s1 = this.add.image(g.x, g.y, "grapple_ring").setDepth(10);
      let s2 = null;
      if (g.bidirectional) {
        s2 = this.add.image(g.targetX, g.targetY, "grapple_ring").setDepth(10);
      }
      return { ...g, s1, s2 };
    });

    // Keys & Quest Items
    this.keyEntities = (cfg.keys || []).map((k) => {
      const alreadyTaken = this.inventoryKeys.has(k.id);
      const sprite = this.add
        .image(k.x, k.y, "key_item")
        .setDepth(12)
        .setVisible(!alreadyTaken);
      if (!alreadyTaken) {
        this.tweens.add({
          targets: sprite,
          y: k.y - 5,
          duration: 900,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }
      return { ...k, collected: alreadyTaken, sprite };
    });

    // Valley Lamps (#1..#18) — enrich from gameData LANTERNS!
    this.lanternEntities = (cfg.lanterns || []).map((l) => {
      const meta = getLanternById(l.id) || {};
      const alreadyFound = this.recoveredLanterns.has(l.id);
      const unlocked = !l.rewardLocked || this.unlockedLanternRewards.has(l.id) || alreadyFound;
      const sprite = this.add
        .image(l.x, l.y, "brass_lantern_item")
        .setDepth(13)
        .setAlpha(alreadyFound ? 0.35 : unlocked ? 1 : 0.42);
      const glow = this.add
        .circle(l.x, l.y, 26, 0xe8b45b, alreadyFound ? 0.08 : unlocked ? 0.28 : 0.08)
        .setDepth(11);
      if (!alreadyFound) {
        this.tweens.add({
          targets: [sprite, glow],
          scale: 1.08,
          duration: 1000,
          yoyo: true,
          repeat: -1,
        });
      }
      return {
        ...meta,
        ...l,
        number: l.number || meta.number || 1,
        name: l.name || meta.name || "Valley Lamp",
        collected: alreadyFound,
        unlocked,
        sprite,
        glow,
      };
    });

    // Optional Square Pedestal
    this.pedestalSprite = null;
    this.pedestalGlow = null;
    if (cfg.pedestalPos) {
      this.pedestalSprite = this.add
        .image(cfg.pedestalPos.x, cfg.pedestalPos.y, "pedestal_lantern_empty")
        .setDepth(14);
      const pZone = this.add.zone(cfg.pedestalPos.x, cfg.pedestalPos.y + 6, 36, 32);
      this.physics.add.existing(pZone, true);
      this.solidGroup.add(pZone);
    }

    // Rideable Village Bicycles (support both cfg.bicycle and cfg.bicycles)
    const rawBikes = [...(cfg.bicycles || []), ...(cfg.bicycle ? [cfg.bicycle] : [])];
    this.bicycleEntities = rawBikes.map((b) => {
      const sprite = this.add.image(b.x, b.y, "village_bicycle").setDepth(18);
      return { ...b, sprite };
    });

    // Clues
    this.clueEntities = (cfg.clues || []).map((c) => {
      const alreadyFound = this.collectedClues.has(c.id);
      const tex = this.resolveTexture(
        c.texture || (c.requiresFanoos ? "fanoos_clue_mark" : "clue_scroll"),
        "clue_scroll"
      );
      const sprite = this.add
        .image(c.x, c.y, tex)
        .setDepth(12)
        .setAlpha(alreadyFound ? 0.35 : c.requiresFanoos ? 0.22 : 1);
      return { ...c, collected: alreadyFound, sprite };
    });

    // Legacy switches
    this.switchEntities = (cfg.switches || []).map((sw) => {
      const tex = sw.symbol === "lever" ? "lever_switch" : `switch_dial_${sw.symbol}`;
      const sprite = this.add.image(sw.x, sw.y, this.resolveTexture(tex, "lever_switch")).setDepth(12);
      return { ...sw, activated: false, sprite };
    });

    // Levers (Level 3 etc.)
    this.leverEntities = (cfg.levers || []).map((lv) => {
      const pulled = this.completedObjectives.has(`lever:${lv.id}`);
      const sprite = this.add.image(lv.x, lv.y, "lever_switch").setDepth(13);
      if (pulled) sprite.setTint(0x9de6b5);
      return { ...lv, pulled, sprite };
    });
    for (const br of this.bridgeEntities || []) {
      const bridgeLevers = (this.leverEntities || []).filter((lv) => lv.unlocksBridge === br.id);
      if (bridgeLevers.length > 0 && bridgeLevers.every((lv) => lv.pulled)) {
        br.active = true;
        br.sprite?.setVisible(true);
        br.border?.setVisible(true);
      }
    }

    // Pinwheels (Level 1)
    this.pinwheelEntities = (cfg.pinwheels || []).map((pw) => {
      const sprite = this.add.image(pw.x, pw.y, this.resolveTexture("pinwheel_vane", "lever_switch")).setDepth(14);
      return { ...pw, spinning: false, sprite };
    });

    // Chime Bells (Levels 2, 3, 6)
    this.chimeBellEntities = (cfg.chimeBells || []).map((cb) => {
      const sprite = this.add.image(cb.x, cb.y, this.resolveTexture("chime_bell", "brass_lantern_item")).setDepth(14);
      const ring = this.add.circle(cb.x, cb.y, 22, 0xe8b45b, 0.14).setDepth(11);
      return { ...cb, rung: false, sprite, ring };
    });

    // Moving Ferry Rafts (Level 3)
    this.ferryRaftEntities = (cfg.ferryRafts || []).map((fr) => {
      const sprite = this.add.image(fr.x1, fr.y1, this.resolveTexture("ferry_raft", "tile_wood_pier"))
        .setDisplaySize(108, 72)
        .setDepth(5);
      return {
        ...fr,
        x: fr.x1,
        y: fr.y1,
        prevX: fr.x1,
        prevY: fr.y1,
        progress: 0,
        dir: 1,
        sprite,
      };
    });

    // Shy Night-Lotus Buds (Level 3)
    this.lotusEntities = (cfg.lotusNodes || []).map((lt) => {
      const preBloomed =
        this.completedObjectives.has(`lotus:${lt.id}`) ||
        (lt.missionId === 8 &&
          this.missionId !== 8 &&
          (this.completedMissions.has(8) || this.freeRoamFestival));
      const sprite = this.add
        .image(lt.x, lt.y, this.resolveTexture(preBloomed ? "lotus_pad" : "lotus_bud", "flower_patch"))
        .setDepth(5)
        .setScale(preBloomed ? 1.18 : 1);
      return { ...lt, bloomed: preBloomed, sprite };
    });

    // Shortcut Gates (Level 2)
    this.shortcutEntities = (cfg.shortcutGates || []).map((sg) => {
      const unlocked = this.unlockedShortcuts.has(sg.id);
      const sprite = this.add
        .image(sg.x, sg.y, this.resolveTexture("region_gate", "grapple_ring"))
        .setDepth(13)
        .setTint(unlocked ? 0x9de6b5 : 0xe8b45b);
      return { ...sg, unlocked, sprite };
    });

    // Sun Mirrors & live beam layer (Level 4)
    this.mirrorBeamGfx = this.add.graphics().setDepth(16);
    this.sunMirrorEntities = (cfg.sunMirrors || []).map((sm) => {
      const sprite = this.add
        .image(sm.x, sm.y, this.resolveTexture("sun_mirror", "brass_lantern_item"))
        .setAngle(sm.currentDeg || 0)
        .setDepth(17);
      return { ...sm, aligned: (sm.currentDeg || 0) % 360 === sm.targetDeg % 360, sprite };
    });

    // Geothermal Steam Valves (Level 5)
    this.steamValveEntities = (cfg.steamValves || []).map((sv) => {
      const opened = this.completedObjectives.has(`valve:${sv.id}`);
      const sprite = this.add.image(sv.x, sv.y, this.resolveTexture("steam_valve", "lever_switch")).setDepth(14);
      if (opened) sprite.setTint(0x9de6b5);
      return { ...sv, opened, sprite };
    });

    // Snowman Spot (Level 5 optional)
    this.snowmanEntities = (cfg.snowmanSpots || []).map((sm) => {
      const done = this.completedOptionalChallenges.has(sm.optionalChallengeId);
      const gfx = this.add.graphics().setDepth(14);
      gfx.fillStyle(0xf5fbff, 1);
      gfx.fillCircle(sm.x, sm.y + 8, 16);
      gfx.fillCircle(sm.x, sm.y - 10, 11);
      gfx.fillStyle(0x2a1e17, 1);
      gfx.fillCircle(sm.x - 4, sm.y - 12, 2);
      gfx.fillCircle(sm.x + 4, sm.y - 12, 2);
      gfx.fillStyle(0xe87a42, 1);
      gfx.fillTriangle(sm.x, sm.y - 10, sm.x + 9, sm.y - 8, sm.x, sm.y - 6);
      const scarfOverlay = this.add.rectangle(sm.x, sm.y - 1, 20, 6, 0xc56b4b).setDepth(15).setVisible(done);
      return { ...sm, dressed: done, gfx, scarfOverlay };
    });

    // Sundial & Star Reflection Secrets (Levels 4 & 6 optional)
    this.sundialEntities = (cfg.sundialSecrets || []).map((sd) => {
      const done = this.completedOptionalChallenges.has(sd.optionalChallengeId);
      const ring = this.add.circle(sd.x, sd.y, 26, done ? 0xffe59e : 0x3e7180, 0.32).setDepth(8);
      const sprite = this.add.image(sd.x, sd.y, this.resolveTexture("switch_dial_sun", "fanoos_clue_mark")).setDepth(10);
      return { ...sd, revealed: done, ring, sprite };
    });

    // Critters (Goat, Tortoises, Crabs, Otters)
    this.critterEntities = (cfg.critters || []).map((cr) => {
      const texMap = {
        goat: "critter_goat",
        tortoise: "critter_tortoise",
        crab: "critter_crab",
        otter: "critter_otter",
      };
      const tex = this.resolveTexture(texMap[cr.kind] || "critter_goat", "npc_citizen");
      let cloverMarker = null;
      if (cr.cloverX != null && cr.cloverY != null) {
        cloverMarker = this.add.circle(cr.cloverX, cr.cloverY, 16, 0x8ad66b, 0.42).setDepth(7);
      }
      const sprite = this.add.image(cr.x, cr.y, tex).setDepth(21);
      this.tweens.add({
        targets: sprite,
        y: cr.y - 3,
        duration: 750,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      return {
        ...cr,
        lured: false,
        sprite,
        cloverMarker,
      };
    });

    // Courtyard Pigeons (Level 1 optional)
    this.pigeonEntities = (cfg.pigeonSpots || []).map((ps) => {
      const done = this.completedOptionalChallenges.has(ps.optionalChallengeId);
      const birds = [];
      for (let i = 0; i < 4; i++) {
        const bx = ps.x + (i - 1.5) * 24;
        const by = ps.y + (i % 2 === 0 ? -10 : 12);
        const b = this.add.sprite(bx, by, "bird_sheet", 0).setDepth(18).setScale(1.1);
        if (this.anims.exists("bird_perched")) b.play("bird_perched");
        birds.push(b);
      }
      return { ...ps, gathered: done, birds };
    });

    // Rolling Hazards (Calm down cleanly once their clearing mission is finished!)
    this.rollingLaneGfx = this.add.graphics().setDepth(6);
    const activeRollingSpawns = (cfg.rollingHazards || []).filter((rh) => {
      if (!matchesDifficultyMin(rh, this.difficultyId)) return false;
      if (rh.kind === "mango" && (this.completedMissions.has(9) || this.freeRoamFestival)) return false;
      if (rh.kind === "snowball" && (this.completedMissions.has(15) || this.freeRoamFestival)) return false;
      return true;
    });
    this.rollingSpawns = activeRollingSpawns.map((rh) => {
      this.rollingLaneGfx.lineStyle(4, rh.kind === "snowball" ? 0xd9eef8 : 0xd8a856, 0.35);
      this.rollingLaneGfx.lineBetween(rh.startX, rh.startY, rh.endX, rh.endY);
      return { ...rh, nextSpawnAt: 600 + Math.random() * 800 };
    });
    this.activeRollers = [];

    // Visible World Consequence Props (render 'after' state if mission already cleared!)
    this.worldEffectEntities = (cfg.worldEffects || []).map((we) => {
      const done = this.completedMissions.has(we.missionId) || this.freeRoamFestival;
      const beforeTex =
        we.beforeTexture || (we.kind === "garden" ? "wilted_garden" : "flower_patch");
      const afterTex =
        we.afterTexture ||
        (we.kind === "garden"
          ? "bloom_garden"
          : we.kind === "bunting"
          ? "festival_bunting"
          : we.kind === "lamp"
          ? "lit_lamp_post"
          : "storm_awning");
      const visible = done || we.kind === "garden" || Boolean(we.beforeTexture);
      const sprite = this.add
        .image(we.x, we.y, this.resolveTexture(done ? afterTex : beforeTex, "flower_patch"))
        .setDepth(we.kind === "bunting" ? 26 : 11)
        .setVisible(visible);
      const glow =
        we.kind === "lamp"
          ? this.add.circle(we.x, we.y - 12, 34, 0xffe59e, done ? 0.24 : 0).setDepth(10)
          : null;
      return { ...we, beforeTex, afterTex, applied: done, sprite, glow };
    });

    // Festival Windmill Gears & Grand Hub (Level 6)
    this.windmillPartEntities = (cfg.windmillParts || []).map((wp) => {
      const preActive =
        (this.completedMissions.has(17) && this.missionId !== 17) || this.freeRoamFestival;
      const tex =
        wp.kind === "fanoos_brazier"
          ? "checkpoint_brazier"
          : wp.kind === "kite_anchor"
          ? "kite_collectible"
          : "pinwheel_vane";
      const sprite = this.add.image(wp.x, wp.y, this.resolveTexture(tex, "pinwheel_vane")).setDepth(16);
      if (preActive) sprite.setTint(0xffe59e);
      const glow = this.add.circle(wp.x, wp.y, 26, 0xe8b45b, preActive ? 0.4 : 0.14).setDepth(12);
      return { ...wp, active: preActive, sprite, glow };
    });

    this.festivalHubEntity = null;
    if (cfg.festivalHub) {
      const fh = cfg.festivalHub;
      const glow = this.add.circle(fh.x, fh.y, 52, 0xe8b45b, 0.22).setDepth(12);
      const sprite = this.add.image(fh.x, fh.y, this.resolveTexture("windmill_hub", "exit_portal")).setDepth(17);
      this.festivalHubEntity = { ...fh, triggered: false, sprite, glow };
    }

    // Mission Items (Scarves, Kites, Parcels, Starfish, Mangoes, Cocoa, Silk, Crystals, Optional items)
    this.missionItemEntities = (cfg.missionItems || []).map((it) => {
      const taken = this.collectedMissionItems.has(it.id) || (it.grantsKeyId && this.inventoryKeys.has(it.grantsKeyId));
      const hidden = Boolean(it.hiddenUntilDistracted);
      const sprite = this.add
        .image(it.x, it.y, this.resolveTexture(it.texture, "tea_parcel"))
        .setDepth(14)
        .setVisible(!taken && !hidden);
      if (!taken) {
        this.tweens.add({
          targets: sprite,
          y: it.y - 5,
          duration: 900,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }
      return { ...it, collected: taken, unlockedByCritter: !hidden, sprite };
    });

    // Environmental Adventure Task Nodes (aqueduct headgates, wind rings, mill brakes, solar beacons, winches, vents, chute gates, tide sea-gates, braziers, echo bells, star beacons)
    this.taskNodeEntities = (cfg.taskNodes || []).map((tn) => {
      const done = this.completedObjectives.has(tn.id);
      const tex = this.resolveTexture(
        done && tn.doneTexture ? tn.doneTexture : tn.texture || "lever_switch",
        "lever_switch"
      );
      const sprite = this.add.image(tn.x, tn.y, tex).setDepth(14);
      if (done && !tn.doneTexture) sprite.setTint(0x9de6b5);
      const ring = this.add
        .circle(tn.x, tn.y, 26, done ? 0x88d498 : 0xe8b45b, done ? 0.36 : 0.14)
        .setDepth(10);
      this.tweens.add({
        targets: ring,
        scale: 1.16,
        duration: 950,
        yoyo: true,
        repeat: -1,
      });
      if (done && tn.unlocksBridge) {
        const br = (this.bridgeEntities || []).find((b) => b.id === tn.unlocksBridge);
        if (br) {
          br.active = true;
          br.sprite?.setVisible(true);
          br.border?.setVisible(true);
        }
      }
      if (done && tn.unlocksDoorId) {
        const door = (this.doorEntities || []).find((d) => d.id === tn.unlocksDoorId);
        if (door && !door.opened) {
          door.opened = true;
          this.openedDoors.add(door.id);
          door.collider?.destroy();
          if (door.visionRect) {
            const idx = this.visionBlockerRects.indexOf(door.visionRect);
            if (idx !== -1) this.visionBlockerRects.splice(idx, 1);
          }
          door.sprite?.setVisible(false);
        }
      }
      return { ...tn, done, sprite, ring };
    });

    // Pushable Blocks, Spillway Stones, Prisms, Counterweights, Ice Hearth Carts & Brass Gears
    this.pushBlockEntities = (cfg.pushBlocks || []).map((pb) => {
      const prePlaced =
        this.completedObjectives.has(`push:${pb.id}`) ||
        (pb.missionId &&
          this.missionId !== pb.missionId &&
          (this.completedMissions.has(pb.missionId) || this.freeRoamFestival));
      const startX = prePlaced ? pb.targetX : pb.x;
      const startY = prePlaced ? pb.targetY : pb.y;
      const socketSprite = this.add
        .image(pb.targetX, pb.targetY, this.resolveTexture("push_socket", "push_socket"))
        .setDepth(8);
      const socketRing = this.add
        .circle(pb.targetX, pb.targetY, 24, prePlaced ? 0x88d498 : 0xe8b45b, prePlaced ? 0.42 : 0.14)
        .setDepth(7);
      const sprite = this.add
        .image(startX, startY, this.resolveTexture(pb.texture || "push_stone", "crate"))
        .setDepth(16);
      if (prePlaced) sprite.setTint(0xffe59e);
      return {
        ...pb,
        origX: pb.x,
        origY: pb.y,
        x: startX,
        y: startY,
        slideVx: 0,
        slideVy: 0,
        placed: Boolean(prePlaced),
        sprite,
        socketSprite,
        socketRing,
      };
    });

    // Delivery Targets (legacy / optional gate seals)
    this.deliveryTargetEntities = (cfg.deliveryTargets || []).map((dt) => {
      const ring = this.add.circle(dt.x, dt.y, 34, 0xe8b45b, 0.16).setDepth(8);
      this.tweens.add({
        targets: ring,
        scale: 1.18,
        duration: 950,
        yoyo: true,
        repeat: -1,
      });
      return { ...dt, completed: false, ring };
    });

    // Connected Region Portals (walkable gates between adjacent levels)
    this.regionPortalEntities = (cfg.regionPortals || []).map((rp) => {
      const sprite = this.add.image(rp.x, rp.y, this.resolveTexture("region_gate", "exit_portal")).setDepth(12);
      const glow = this.add.circle(rp.x, rp.y, 38, 0x76c7d8, 0.22).setDepth(10);
      this.add
        .text(rp.x, rp.y - 42, rp.label, {
          fontFamily: "Plus Jakarta Sans, sans-serif",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#FFE59E",
          backgroundColor: "rgba(20,30,48,0.82)",
          padding: { x: 6, y: 3 },
        })
        .setOrigin(0.5)
        .setDepth(15);
      return { ...rp, sprite, glow };
    });

    // Treasure Chests
    this.chestEntities = (cfg.chests || []).map((ch) => {
      const sprite = this.add.image(ch.x, ch.y, "chest").setDepth(12);
      return { ...ch, opened: false, sprite };
    });

    // Checkpoints
    this.checkpointEntities = (cfg.checkpoints || []).map((cp, idx) => {
      const cpId = cp.id || `cp_m${this.missionId}_${idx}`;
      const nearSpawn =
        this.hasCheckpointReached &&
        Math.hypot(cp.x - this.spawnPos.x, cp.y - this.spawnPos.y) <= 36;
      const reached = this.reachedCheckpoints.has(cpId) || nearSpawn;
      if (reached) this.reachedCheckpoints.add(cpId);
      const sprite = this.add.image(cp.x, cp.y, "checkpoint_brazier").setDepth(12);
      if (reached) sprite.setTint(0xffe59e);
      return {
        ...cp,
        id: cpId,
        label: cp.label || cp.name || "Save Point",
        reached,
        limitWarned: false,
        sprite,
      };
    });

    // Valley Sparks
    this.fragmentEntities = (cfg.fragments || []).map((f) => {
      const taken = this.collectedFragments.has(f.id);
      const sprite = this.add
        .image(f.x, f.y, "lantern_fragment")
        .setDepth(12)
        .setVisible(!taken);
      if (!taken) {
        this.tweens.add({
          targets: sprite,
          y: f.y - 5,
          duration: 1050,
          yoyo: true,
          repeat: -1,
        });
      }
      return { ...f, collected: taken, sprite };
    });

    // Gold Coins
    this.coinEntities = (cfg.coins || []).map((c, idx) => {
      const taken = this.collectedCoinsSet.has(c.id);
      const sprite = this.add
        .sprite(c.x, c.y, "coin_sheet", idx % 6)
        .setDepth(13)
        .setVisible(!taken);
      if (!taken && this.anims.exists("coin_spin")) {
        sprite.play({ key: "coin_spin", startFrame: idx % 6 });
      }
      return { ...c, collected: taken, sprite };
    });

    // Optional legacy exit portal (if level defines exit)
    this.exitSprite = null;
    if (cfg.exit) {
      this.exitSprite = this.add.image(cfg.exit.x, cfg.exit.y, "exit_portal").setDepth(10);
      this.tweens.add({
        targets: this.exitSprite,
        scale: 1.05,
        duration: 1200,
        yoyo: true,
        repeat: -1,
      });
    }
  }

  buildCharacters() {
    // Player — Heroine (navy + gold cape, open hood, long dark-brown hair)
    this.playerJumpShadow = this.add
      .ellipse(this.spawnPos.x, this.spawnPos.y + 18, 26, 10, 0x16110d, 0.28)
      .setDepth(21);
    this.player = this.physics.add
      .sprite(this.spawnPos.x, this.spawnPos.y, "heroine", 0)
      .setDepth(24);
    this.player.body.setSize(26, 24);
    this.player.body.setOffset(11, 24);
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.solidGroup);
    this.physics.add.collider(this.player, this.lowObstacleGroup, null, () => this.jumpZ <= 12, this);

    // Companion — Miko (clearly smaller human child; 100% hidden & silent in Solo Mode!)
    this.miko = this.add
      .sprite(this.spawnPos.x - 36, this.spawnPos.y + 18, "miko", 0)
      .setScale(0.82)
      .setDepth(23);
    this.miko.setVisible(this.companionMode === "companion");
    this.mikoFacing = "down";

    // Villagers & Guides
    this.npcEntities = (this.levelCfg.npcs || []).map((n) => {
      const tex = this.resolveTexture(n.texture || "npc_citizen", "npc_citizen");
      const sprite = this.add.sprite(n.x, n.y, tex, 0).setDepth(20);
      if (this.anims.exists(`${tex}_idle`)) {
        sprite.play(`${tex}_idle`);
      }
      return {
        ...n,
        sprite,
        rescued: false,
        talked: false,
        wpIndex: 0,
      };
    });

    // Stealth Patrols & Environmental Survival Systems (Stages C & D)
    buildStealthGuards(this, this.levelCfg);
    buildSurvivalHazards(this, this.levelCfg);
  }

  buildVisionAndLighting() {
    this.visionGfx = this.add.graphics().setDepth(9);
    this.fanoosGfx = this.add.graphics().setDepth(43);
    this.fxGfx = this.add.graphics().setDepth(45);
    this.waypointGfx = this.add.graphics().setDepth(68);
    this.compassGfx = this.add.graphics().setScrollFactor(0).setDepth(82);
    this.compassLabel = this.add
      .text(0, 0, "", {
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#FFE59E",
        backgroundColor: "rgba(42,30,23,0.86)",
        padding: { x: 6, y: 2 },
      })
      .setScrollFactor(0)
      .setOrigin(0.5)
      .setDepth(83)
      .setVisible(false);
    this.soundRipples = [];
    this.dustPuffs = [];
  }

  buildTimeOfDayAndWeather() {
    const tod = this.levelCfg.timeOfDay || "afternoon";
    const tints = {
      morning: { color: 0xf7b96b, alpha: 0.08 },
      afternoon: { color: 0xfff6dd, alpha: 0.03 },
      golden: { color: 0xf6b85a, alpha: 0.1 },
      sunset: { color: 0xe87a42, alpha: 0.19 },
      dusk: { color: 0xbcd8f2, alpha: 0.12 },
      rain: { color: 0x24364c, alpha: 0.24 },
      snow: { color: 0xcfe8ff, alpha: 0.1 },
      night: { color: 0x121e3a, alpha: 0.28 },
    };
    const tCfg = tints[tod] || tints.afternoon;

    this.ambientGradeRect = this.add
      .rectangle(640, 360, 1280, 720, tCfg.color, tCfg.alpha)
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(56);

    this.skyAccentGfx = this.add.graphics().setScrollFactor(0).setDepth(57);
    this.drawSkyAccent(this.scale?.width || 1280, this.scale?.height || 720, 1);

    this.weatherGfx = this.add.graphics().setDepth(55);
    this.rainDrops = [];
    this.snowFlakes = [];
    this.fireflies = [];
    this.waterfallMists = [];
    this.morningLeaves = [];
    this.waterRipples = [];

    if (tod === "morning" || tod === "golden") {
      for (let i = 0; i < 20; i++) {
        this.morningLeaves.push({
          x: Math.random() * this.levelCfg.worldWidth,
          y: Math.random() * this.levelCfg.worldHeight,
          vx: 14 + Math.random() * 18,
          vy: 10 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2,
          color: i % 3 === 0 ? 0xf6d879 : 0x7cb369,
        });
      }
    }

    for (const wz of this.levelCfg.waterZones || []) {
      const count = Math.max(4, Math.floor(wz.w / 140));
      for (let i = 0; i < count; i++) {
        this.waterRipples.push({
          wz,
          x: wz.x + 24 + Math.random() * Math.max(20, wz.w - 48),
          y: wz.y + 18 + Math.random() * Math.max(20, wz.h - 36),
          len: 20 + Math.random() * 24,
          speed: 22 + Math.random() * 18,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    if (tod === "snow" || tod === "dusk") {
      for (let i = 0; i < 85; i++) {
        this.snowFlakes.push({
          x: Math.random() * 1280,
          y: Math.random() * 720,
          r: 1.6 + Math.random() * 2.2,
          speedY: 32 + Math.random() * 40,
          driftX: 10 + Math.random() * 18,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    if (tod === "night") {
      for (let i = 0; i < 42; i++) {
        this.fireflies.push({
          x: 60 + Math.random() * (this.levelCfg.worldWidth - 120),
          y: 60 + Math.random() * (this.levelCfg.worldHeight - 120),
          phase: Math.random() * Math.PI * 2,
          speedX: (Math.random() - 0.5) * 26,
          speedY: (Math.random() - 0.5) * 22,
        });
      }
    }

    this.ambientBirds = [];
    this.cloudShadows = [];
    if (tod === "morning" || tod === "afternoon" || tod === "golden" || tod === "sunset") {
      for (let i = 0; i < 4; i++) {
        const bx = Math.random() * this.levelCfg.worldWidth;
        const by = 140 + Math.random() * (this.levelCfg.worldHeight - 280);
        const sp = this.add.sprite(bx, by, "bird_sheet", 1).setDepth(59).setScale(1.1);
        if (this.anims.exists("bird_fly")) sp.play("bird_fly");
        this.ambientBirds.push({
          sprite: sp,
          vx: (i % 2 === 0 ? 1 : -1) * (62 + Math.random() * 34),
          vy: (Math.random() - 0.5) * 18,
          phase: Math.random() * Math.PI * 2,
        });
        sp.setFlipX(i % 2 !== 0);
      }
    }
  }

  updateTimeOfDayAndWeather(dt) {
    if (!this.weatherGfx) return;
    this.weatherGfx.clear();

    for (const wm of this.watermillEntities || []) {
      wm.wheel.angle = (wm.wheel.angle + 70 * dt) % 360;
    }
    for (const pw of this.pinwheelEntities || []) {
      if (pw.spinning) pw.sprite.angle = (pw.sprite.angle + 220 * dt) % 360;
    }
    for (const wp of this.windmillPartEntities || []) {
      if (wp.active && wp.kind === "wind_wheel") {
        wp.sprite.angle = (wp.sprite.angle + 160 * dt) % 360;
      }
    }
    if (this.festivalHubEntity?.triggered) {
      this.festivalHubEntity.sprite.angle = (this.festivalHubEntity.sprite.angle + 90 * dt) % 360;
    }

    if (this.lowGraphics) return;

    const tod = this.levelCfg.timeOfDay || "afternoon";
    const cam = this.cameras.main;

    for (const ms of this.millSplashes || []) {
      ms.oy += 26 * dt;
      if (ms.oy > 16) {
        ms.oy = -2;
        ms.ox = (Math.random() - 0.5) * 28;
      }
      this.weatherGfx.fillStyle(0xeafaff, ms.alpha);
      this.weatherGfx.fillCircle(ms.cx + ms.ox, ms.cy + ms.oy, ms.r);
    }

    // Wind Stream air streaks
    for (const ws of this.windStreamEntities || []) {
      ws.phase = (ws.phase + dt * 2.2) % 1;
      this.weatherGfx.lineStyle(2, 0xe8faff, 0.45);
      for (let i = 0; i < 4; i++) {
        const t = (ws.phase + i * 0.25) % 1;
        if (Math.abs(ws.vx) >= Math.abs(ws.vy)) {
          const sx = ws.x + 12 + t * Math.max(20, ws.w - 44);
          const sy = ws.y + 18 + ((i + 0.5) / 4) * Math.max(20, ws.h - 36);
          this.weatherGfx.lineBetween(sx, sy, sx + 22, sy);
        } else {
          const sx = ws.x + 18 + ((i + 0.5) / 4) * Math.max(20, ws.w - 36);
          const sy = ws.y + ws.h - 14 - t * Math.max(20, ws.h - 44);
          this.weatherGfx.lineBetween(sx, sy, sx, sy - 22);
        }
      }
    }

    for (const ab of this.ambientBirds || []) {
      ab.phase += dt * 1.8;
      ab.sprite.x += ab.vx * dt;
      ab.sprite.y += (ab.vy + Math.sin(ab.phase) * 12) * dt;
      if (ab.sprite.x > this.levelCfg.worldWidth + 60) ab.sprite.x = -50;
      if (ab.sprite.x < -60) ab.sprite.x = this.levelCfg.worldWidth + 50;
      if (ab.sprite.y < 50) ab.sprite.y = 120;
      if (ab.sprite.y > this.levelCfg.worldHeight - 50) ab.sprite.y = this.levelCfg.worldHeight - 120;
    }

    if (this.waterRipples.length) {
      this.weatherGfx.lineStyle(2, 0xd8f4fb, 0.36);
      for (const r of this.waterRipples) {
        r.x += r.speed * dt;
        r.phase += dt * 2.5;
        if (r.x > r.wz.x + r.wz.w - 20) r.x = r.wz.x + 16;
        const yOff = Math.sin(r.phase) * 2;
        this.weatherGfx.lineBetween(r.x, r.y + yOff, r.x + r.len, r.y + yOff);
      }
    }

    if ((tod === "morning" || tod === "golden") && this.morningLeaves.length && !this.insideBuilding) {
      for (const lf of this.morningLeaves) {
        lf.phase += dt * 2.4;
        lf.x += (lf.vx + Math.sin(lf.phase) * 10) * dt;
        lf.y += lf.vy * dt;
        if (lf.x > this.levelCfg.worldWidth) lf.x = 40;
        if (lf.y > this.levelCfg.worldHeight) lf.y = 40;
        this.weatherGfx.fillStyle(lf.color, 0.58);
        this.weatherGfx.fillEllipse(lf.x, lf.y, 6, 3.2);
      }
    }

    const view = cam.worldView;
    const vw = Math.max(320, view?.width || 1280);
    const vh = Math.max(240, view?.height || 720);
    const vx = view?.x ?? cam.scrollX;
    const vy = view?.y ?? cam.scrollY;

    if ((tod === "snow" || tod === "dusk") && !this.insideBuilding && this.snowFlakes?.length) {
      for (const sf of this.snowFlakes) {
        sf.phase += dt * 1.9;
        sf.x += Math.sin(sf.phase) * sf.driftX * dt;
        sf.y += sf.speedY * dt;
        if (sf.y > vh + 5) {
          sf.y = -10;
          sf.x = Math.random() * vw;
        }
        if (sf.x < -15) sf.x += vw + 20;
        if (sf.x > vw + 15) sf.x -= vw + 20;
        this.weatherGfx.fillStyle(0xffffff, 0.72);
        this.weatherGfx.fillCircle(vx + sf.x, vy + sf.y, sf.r);
      }
    }

    if (tod === "night") {
      for (const f of this.fireflies) {
        f.phase += dt * 3.1;
        f.x += f.speedX * dt + Math.sin(f.phase) * 9 * dt;
        f.y += f.speedY * dt + Math.cos(f.phase * 0.8) * 8 * dt;
        const glowAlpha = 0.35 + (Math.sin(f.phase) * 0.5 + 0.5) * 0.55;
        this.weatherGfx.fillStyle(0xffe875, glowAlpha * 0.32);
        this.weatherGfx.fillCircle(f.x, f.y, 9);
        this.weatherGfx.fillStyle(0xfff5a8, glowAlpha);
        this.weatherGfx.fillCircle(f.x, f.y, 2.5);
      }
    }
  }

  setupControls() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      w: Phaser.Input.Keyboard.KeyCodes.W,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      shift: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      c: Phaser.Input.Keyboard.KeyCodes.C,
      e: Phaser.Input.Keyboard.KeyCodes.E,
      f: Phaser.Input.Keyboard.KeyCodes.F,
      g: Phaser.Input.Keyboard.KeyCodes.G,
      q: Phaser.Input.Keyboard.KeyCodes.Q,
      h: Phaser.Input.Keyboard.KeyCodes.H,
      j: Phaser.Input.Keyboard.KeyCodes.J,
      m: Phaser.Input.Keyboard.KeyCodes.M,
      p: Phaser.Input.Keyboard.KeyCodes.P,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC,
    });

    this.keys.e.on("down", () => !this.isPausedExternal && this.triggerActionOnce("interact"));
    this.keys.f.on("down", () => !this.isPausedExternal && this.triggerActionOnce("fanoos"));
    this.keys.q.on("down", () => !this.isPausedExternal && this.triggerActionOnce("pocket"));
    this.keys.g.on("down", () => !this.isPausedExternal && this.triggerActionOnce("distract"));
    this.keys.space.on("down", () => !this.isPausedExternal && this.triggerActionOnce("jump"));
    this.keys.c.on("down", () => !this.isPausedExternal && this.triggerActionOnce("dash"));
    this.keys.h.on("down", () => !this.isPausedExternal && this.triggerActionOnce("hint"));
    this.keys.j.on("down", () => !this.isPausedExternal && this.triggerActionOnce("journal"));
    this.keys.m.on("down", () => !this.isPausedExternal && this.triggerActionOnce("atlas"));
    this.keys.p.on("down", () => this.triggerActionOnce("pause"));
    this.keys.esc.on("down", () => this.triggerActionOnce("pause"));

    const normalizeKey = (e) => {
      if (e.code) return e.code;
      const k = (e.key || "").toLowerCase();
      if (k === "w") return "KeyW";
      if (k === "a") return "KeyA";
      if (k === "s") return "KeyS";
      if (k === "d") return "KeyD";
      if (k === "e") return "KeyE";
      if (k === "f") return "KeyF";
      if (k === "g") return "KeyG";
      if (k === "q") return "KeyQ";
      if (k === "c") return "KeyC";
      if (k === "h") return "KeyH";
      if (k === "j") return "KeyJ";
      if (k === "m") return "KeyM";
      if (k === "p") return "KeyP";
      if (k === " ") return "Space";
      if (k === "escape") return "Escape";
      return e.key;
    };

    this.onDomKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      const code = normalizeKey(e);
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }
      this.domHeldKeys.add(code);
      if (e.key && e.key.length === 1) {
        this.domHeldKeys.add(e.key.toLowerCase());
      }
      if (!e.repeat) {
        if (code === "KeyP" || code === "Escape") {
          this.triggerActionOnce("pause");
          return;
        }
        if (!this.isPausedExternal) {
          if (code === "KeyE") this.triggerActionOnce("interact");
          else if (code === "KeyF") this.triggerActionOnce("fanoos");
          else if (code === "KeyQ") this.triggerActionOnce("pocket");
          else if (code === "KeyG") this.triggerActionOnce("distract");
          else if (code === "Space") this.triggerActionOnce("jump");
          else if (code === "KeyC") this.triggerActionOnce("dash");
          else if (code === "KeyH") this.triggerActionOnce("hint");
          else if (code === "KeyJ") this.triggerActionOnce("journal");
          else if (code === "KeyM") this.triggerActionOnce("atlas");
        }
      }
    };
    this.onDomKeyUp = (e) => {
      const code = normalizeKey(e);
      this.domHeldKeys.delete(code);
      if (e.key && e.key.length === 1) {
        this.domHeldKeys.delete(e.key.toLowerCase());
      }
    };
    this.onDomBlur = () => {
      this.domHeldKeys.clear();
      this.virtualStick = { x: 0, y: 0 };
      this.virtualInput = { left: false, right: false, up: false, down: false, sneak: false };
      this.input?.keyboard?.resetKeys?.();
      if (this.player?.body && !this.isGrappling && !this.isDashing) {
        this.player.body.setVelocity(0, 0);
      }
    };
    this.onVisibilityChange = () => {
      if (typeof document !== "undefined" && document.hidden) {
        this.onDomBlur();
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("keydown", this.onDomKeyDown, { passive: false });
      window.addEventListener("keyup", this.onDomKeyUp);
      window.addEventListener("blur", this.onDomBlur);
      document.addEventListener("visibilitychange", this.onVisibilityChange);
    }
  }

  registerLifecycleCleanup() {
    const cleanup = () => {
      if (this._cleanedUp) return;
      this._cleanedUp = true;
      this.sceneReady = false;
      this.domHeldKeys.clear();
      soundFX.stopAmbience();
      soundFX.stopMusic();
      if (this.onScaleResize && this.scale) {
        this.scale.off("resize", this.onScaleResize);
      }
      if (typeof window !== "undefined") {
        if (this.onDomKeyDown) window.removeEventListener("keydown", this.onDomKeyDown);
        if (this.onDomKeyUp) window.removeEventListener("keyup", this.onDomKeyUp);
        if (this.onDomBlur) window.removeEventListener("blur", this.onDomBlur);
      }
      if (typeof document !== "undefined" && this.onVisibilityChange) {
        document.removeEventListener("visibilitychange", this.onVisibilityChange);
      }
    };
    this.events.once("shutdown", cleanup);
    this.events.once("destroy", cleanup);
  }

  setSettings(settings) {
    this.lowGraphics = Boolean(settings?.lowGraphics);
    if (this.lowGraphics && this.weatherGfx) {
      this.weatherGfx.clear();
    }
    if (this.skyAccentGfx) {
      this.skyAccentGfx.setVisible(!this.lowGraphics);
    }
  }

  setCompanionMode(mode) {
    this.companionMode = mode === "solo" ? "solo" : "companion";
    if (!this.sceneReady) return;
    if (this.miko) {
      this.miko.setVisible(this.companionMode === "companion");
    }
    if (this.companionMode === "solo" && this.mikoBubble) {
      this.tweens.killTweensOf(this.mikoBubble);
      this.mikoBubble.setVisible(false);
    }
    this.pushHudUpdate(true);
  }

  setActiveMissionFocus(missionId) {
    const targetId = Number(missionId);
    const meta = getMissionById(targetId);
    if (!meta || meta.levelId !== this.levelId) return;
    this.missionId = targetId;
    this.missionMeta = meta;
    this.activeTimedChallenge = null;
    this.pushHudUpdate(true);
  }

  travelToPortalSpawn(x, y) {
    if (!this.player) return;
    this.player.body.setVelocity(0, 0);
    this.player.setPosition(x, y);
    this.lastSafeDryPos = { x, y };
    this.miko?.setPosition(x - 36, y + 18);
  }

  setPaused(paused) {
    this.isPausedExternal = Boolean(paused);
    this.domHeldKeys.clear();
    this.virtualStick = { x: 0, y: 0 };
    this.virtualInput = { left: false, right: false, up: false, down: false, sneak: false };
    this.input?.keyboard?.resetKeys?.();
    if (this.physics?.world) {
      this.physics.world.isPaused = false;
    }
    if (this.input?.keyboard) {
      this.input.keyboard.enabled = true;
    }
    if (paused && this.player?.body) {
      this.player.body.setVelocity(0, 0);
    }
  }

  setVirtualStick(x, y) {
    this.virtualStick = {
      x: Math.max(-1, Math.min(1, Number(x) || 0)),
      y: Math.max(-1, Math.min(1, Number(y) || 0)),
    };
  }

  setVirtualInput(control, active) {
    if (control === "dash" && active) {
      this.triggerAction("dash");
      return;
    }
    if (control === "jump" && active) {
      this.triggerAction("jump");
      return;
    }
    if (control in this.virtualInput) {
      this.virtualInput[control] = Boolean(active);
    }
  }

  triggerActionOnce(action) {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const last = this.lastActionTriggerAt[action] || 0;
    if (now - last < 160) return;
    this.lastActionTriggerAt[action] = now;
    if (action === "pause") {
      this.callbacks.onTogglePause?.();
      return;
    }
    if (action === "journal") {
      if (!this.isPausedExternal) this.callbacks.onOpenJournal?.();
      return;
    }
    if (action === "atlas") {
      if (!this.isPausedExternal) this.callbacks.onOpenAtlas?.();
      return;
    }
    this.triggerAction(action);
  }

  isNearGrappleRing() {
    if (!this.player || !this.grappleEntities?.length) return false;
    return this.grappleEntities.some((g) => {
      const d1 = Phaser.Math.Distance.Between(this.player.x, this.player.y, g.x, g.y);
      const d2 = g.bidirectional
        ? Phaser.Math.Distance.Between(this.player.x, this.player.y, g.targetX, g.targetY)
        : 9999;
      return d1 <= 95 || d2 <= 95;
    });
  }

  triggerAction(action) {
    if (!this.sceneReady || this.isPausedExternal || this.isFinishing || this.hasFailed) return;
    soundFX.unlock();

    if (action === "fanoos") {
      this.fanoosActive = !this.fanoosActive;
      soundFX.playFanoos(this.fanoosActive);
      this.showToast(this.fanoosActive ? "Lamp On" : "Lamp Off");
      this.pushHudUpdate(true);
      return;
    }

    if (action === "jump") {
      this.performJump();
      return;
    }

    if (action === "dash") {
      this.performDash();
      return;
    }

    if (action === "pocket") {
      if (this.isNearGrappleRing()) {
        this.tryGrappleSwing();
      } else {
        this.throwBrassPebble();
      }
      return;
    }

    if (action === "distract") {
      this.throwBrassPebble();
      return;
    }

    if (action === "grapple") {
      this.tryGrappleSwing();
      return;
    }

    if (action === "interact") {
      this.tryInteract();
      return;
    }

    if (action === "hint") {
      this.callbacks.onOpenHelp?.();
    }
  }

  update(_time, delta) {
    if (this.isPausedExternal || this.isFinishing || this.hasFailed) return;
    this.missionActiveMs += delta;
    const dt = Math.min(delta / 1000, 0.05);

    this.gamepadState = this.gamepad ? this.gamepad.poll() : null;
    if (this.gamepadState?.connected) {
      const jp = this.gamepadState.justPressed;
      if (jp.pause) {
        this.triggerActionOnce("pause");
        return;
      }
      if (jp.jump) this.triggerActionOnce("jump");
      if (jp.interact) this.triggerActionOnce("interact");
      if (jp.dash) this.triggerActionOnce("dash");
      if (jp.fanoos) this.triggerActionOnce("fanoos");
      if (jp.pocketTool) this.triggerActionOnce("pocket");
      else if (jp.grapple) this.triggerActionOnce("grapple");
      else if (jp.distract) this.triggerActionOnce("distract");
    }

    this.updateFerryRafts(dt);
    this.updateTideZones(dt);
    this.updatePlayerMovement(dt);
    updateStealthGuards(this, dt, this.isSneakActive);
    updateSurvivalHazards(this, dt);
    this.updatePushBlocks(dt);
    this.updateTimedChallenge(dt);
    this.updateBuildingRoofsAndDarkness(dt);
    this.updateFrostDoorsAndSundials();
    this.updateWindmillsAndMirrors();
    this.updateRollingHazards(dt);
    this.updateEnvironmentalAudio();
    this.updateTimeOfDayAndWeather(dt);
    this.updateMikoCompanion(dt);
    this.updateProgressiveHelpAndMikoReactions();
    this.updateNpcPatrols(dt);
    this.updatePickupsAndProximity();
    this.updateWaypointIndicator();
    this.updateSoundRipples(dt);
    this.updateInteractionPrompt();
    this.pushHudUpdate(false);
  }

  updateFerryRafts(dt) {
    for (const fr of this.ferryRaftEntities || []) {
      fr.prevX = fr.x;
      fr.prevY = fr.y;
      const len = Math.max(1, Phaser.Math.Distance.Between(fr.x1, fr.y1, fr.x2, fr.y2));
      fr.progress += ((fr.speed || 90) / len) * dt * fr.dir;
      if (fr.progress >= 1) {
        fr.progress = 1;
        fr.dir = -1;
      } else if (fr.progress <= 0) {
        fr.progress = 0;
        fr.dir = 1;
      }
      fr.x = Phaser.Math.Linear(fr.x1, fr.x2, fr.progress);
      fr.y = Phaser.Math.Linear(fr.y1, fr.y2, fr.progress);
      fr.sprite.setPosition(fr.x, fr.y);

      // Carry player smoothly if standing on this moving ferry
      if (
        this.player &&
        !this.isGrappling &&
        Math.abs(this.player.x - fr.prevX) <= 56 &&
        Math.abs(this.player.y - fr.prevY) <= 40
      ) {
        this.player.x += fr.x - fr.prevX;
        this.player.y += fr.y - fr.prevY;
        this.lastSafeDryPos = { x: this.player.x, y: this.player.y };
      }
    }
  }

  isInsideTideZone(x, y) {
    return (this.tideZoneEntities || []).some(
      (tz) => x >= tz.x - 6 && x <= tz.x + tz.w + 6 && y >= tz.y - 6 && y <= tz.y + tz.h + 6
    );
  }

  updateTideZones() {
    if (!this.tideZoneEntities?.length) return;
    const nowSec = (this.time?.now || 0) / 1000;
    const spd = this.diff.hazardSpeed || 1.0;

    if (
      this.player &&
      !this.isInsideTideZone(this.player.x, this.player.y) &&
      !this.isFootprintWaterBlocked(this.player.x, this.player.y, 10, 9)
    ) {
      this.lastSafeNonTidePos = { x: this.player.x, y: this.player.y };
    }

    const cycleMult = this.diff?.tideCycleMult || 1.0;
    const highThreshold = this.diff?.tideHighThreshold ?? 0.58;
    const warnThreshold = Math.max(0.28, highThreshold - 0.14);

    for (const tz of this.tideZoneEntities) {
      const cycle = ((tz.cycleSec || 9.0) * cycleMult) / spd;
      const phase = (nowSec % cycle) / cycle;
      tz.risingWarning = phase >= warnThreshold && phase < highThreshold;
      tz.isHighTide = phase >= highThreshold;

      if (tz.isHighTide) {
        tz.waterOverlay.setFillStyle(0x237e9e, 0.55);
      } else if (tz.risingWarning) {
        tz.waterOverlay.setFillStyle(0x47b2c9, 0.3);
      } else {
        tz.waterOverlay.setFillStyle(0x2b8ea8, 0.06);
      }

      if (
        tz.isHighTide &&
        this.player &&
        this.jumpZ <= 4 &&
        this.player.x >= tz.x + 12 &&
        this.player.x <= tz.x + tz.w - 12 &&
        this.player.y >= tz.y + 12 &&
        this.player.y <= tz.y + tz.h - 12
      ) {
        soundFX.playSplash();
        const candX = tz.x + tz.w / 2;
        const candY = tz.y - 44;
        let dry = null;
        if (!this.isFootprintWaterBlocked(candX, candY, 10, 9) && !this.isInsideTideZone(candX, candY)) {
          dry = { x: candX, y: candY };
        } else if (
          this.lastSafeNonTidePos &&
          !this.isFootprintWaterBlocked(this.lastSafeNonTidePos.x, this.lastSafeNonTidePos.y, 10, 9) &&
          !this.isInsideTideZone(this.lastSafeNonTidePos.x, this.lastSafeNonTidePos.y)
        ) {
          dry = { ...this.lastSafeNonTidePos };
        } else {
          dry = this.findNearestDryPos(260, 1140, 10, 9);
        }
        this.player.setPosition(dry.x, dry.y);
        this.lastSafeDryPos = { ...dry };
        if (tz.dealsDamage) {
          this.takeDamage(
            1,
            tz.damageMsg || "A big wave pushed you back! Hide behind the shore rocks.",
            tz.x + tz.w / 2,
            tz.y + tz.h / 2,
            { noKnockback: true }
          );
        } else {
          this.showToast("High wave! Wait a moment for low water.");
        }
      }
    }
  }

  isWaterBlocked(px, py) {
    const matchingWater = (this.levelCfg.waterZones || []).filter(
      (wz) => px >= wz.x && px <= wz.x + wz.w && py >= wz.y && py <= wz.y + wz.h
    );
    if (!matchingWater.length) return false;

    const inSafeSand = matchingWater.some((wz) =>
      (wz.safeSandCutouts || []).some(
        (sc) => px >= sc.x && px <= sc.x + sc.w && py >= sc.y && py <= sc.y + sc.h
      )
    );
    if (inSafeSand) return false;

    const onActiveBridge = this.bridgeEntities.some(
      (b) => b.active && px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h
    );
    if (onActiveBridge) return false;

    const onFerryRaft = (this.ferryRaftEntities || []).some(
      (fr) => Math.abs(px - fr.x) <= 56 && Math.abs(py - fr.y) <= 40
    );
    if (onFerryRaft) return false;

    if (isOnDriftingLog(this, px, py)) return false;

    const onBloomedLotus = (this.lotusEntities || []).some(
      (lt) => lt.bloomed && Phaser.Math.Distance.Between(px, py, lt.x, lt.y) <= (lt.radius || 46)
    );
    if (onBloomedLotus) return false;

    return true;
  }

  isFootprintWaterBlocked(cx, cy, halfW = 10, halfH = 9) {
    if (this.isWaterBlocked(cx, cy)) return true;
    const points = [
      [cx - halfW, cy - halfH],
      [cx + halfW, cy - halfH],
      [cx - halfW, cy + halfH],
      [cx + halfW, cy + halfH],
      [cx, cy - halfH],
      [cx, cy + halfH],
      [cx - halfW, cy],
      [cx + halfW, cy],
    ];
    for (let i = 0; i < points.length; i += 1) {
      if (this.isWaterBlocked(points[i][0], points[i][1])) return true;
    }
    return false;
  }

  findNearestDryPos(cx, cy, halfW = 11, halfH = 10) {
    if (!this.isFootprintWaterBlocked(cx, cy, halfW, halfH)) {
      return { x: cx, y: cy };
    }
    for (let radius = 12; radius <= 120; radius += 12) {
      for (let a = 0; a < 12; a += 1) {
        const ang = (Math.PI * 2 * a) / 12;
        const tx = Phaser.Math.Clamp(cx + Math.cos(ang) * radius, 48, this.levelCfg.worldWidth - 48);
        const ty = Phaser.Math.Clamp(cy + Math.sin(ang) * radius, 48, this.levelCfg.worldHeight - 48);
        if (!this.isFootprintWaterBlocked(tx, ty, halfW, halfH)) {
          return { x: tx, y: ty };
        }
      }
    }
    return { ...this.lastSafeDryPos };
  }

  getPlayerSurface() {
    if (this.insideBuilding) return "wood";
    const px = this.player?.x || 0;
    const py = this.player?.y || 0;
    const onBridge = this.bridgeEntities?.some(
      (b) => b.active && px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h
    );
    if (onBridge) return "wood";

    let matchedTex = null;
    for (const tz of this.levelCfg.terrainZones || []) {
      if (px >= tz.x && px <= tz.x + tz.w && py >= tz.y && py <= tz.y + tz.h) {
        matchedTex = tz.texture;
      }
    }
    if (matchedTex === "tile_coastal_sand" || matchedTex === "tile_snow_ground" || matchedTex === "tile_snow_path" || matchedTex === "tile_ice_patch") return "sand";
    if (matchedTex === "tile_forest_grass" || matchedTex === "tile_garden_grass" || matchedTex === "tile_dirt_path") return "grass";
    return "stone";
  }

  updateEnvironmentalAudio(forceImmediate = false) {
    const px = this.player?.x || 0;
    const py = this.player?.y || 0;

    let nextAmbience = this.levelCfg.defaultAmbience || "village";
    let nextZoneName = this.levelCfg.defaultZoneName || this.missionMeta.location || "";

    if (this.insideBuilding) {
      nextAmbience = "interior";
      nextZoneName = this.insideBuilding.name;
    } else {
      for (const tz of this.levelCfg.terrainZones || []) {
        if (tz.label && px >= tz.x && px <= tz.x + tz.w && py >= tz.y && py <= tz.y + tz.h) {
          nextZoneName = tz.label;
        }
      }
    }

    this.currentZoneName = nextZoneName;
    if (forceImmediate || nextAmbience !== this.currentAmbience) {
      this.currentAmbience = nextAmbience;
      soundFX.setAmbienceZone(nextAmbience);
    }

    const now = this.time?.now || 0;
    if (forceImmediate || now - this.lastEnvMixAt >= 120) {
      this.lastEnvMixAt = now;
      let minTreeDist = 9999;
      for (const tr of this.treePositions || []) {
        const d = Math.hypot(px - tr.x, py - tr.y);
        if (d < minTreeDist) minTreeDist = d;
      }
      const birdFactor =
        this.treePositions?.length
          ? Math.max(0.12, Math.min(1, 1 - (minTreeDist - 95) / 360))
          : 0.35;

      let minWaterDist = 9999;
      for (const wz of this.levelCfg.waterZones || []) {
        const cx = Math.max(wz.x, Math.min(px, wz.x + wz.w));
        const cy = Math.max(wz.y, Math.min(py, wz.y + wz.h));
        const d = Math.hypot(px - cx, py - cy);
        if (d < minWaterDist) minWaterDist = d;
      }
      const riverFactor =
        this.levelCfg.waterZones?.length
          ? Math.max(0, Math.min(1, 1 - minWaterDist / 380))
          : 0;

      let millFactor = 0;
      for (const wm of this.watermillEntities || []) {
        const d = Math.hypot(px - wm.x, py - wm.y);
        const f = Math.max(0, Math.min(1, 1 - d / 360));
        if (f > millFactor) millFactor = f;
      }
      if (
        millFactor > 0.14 &&
        !this.insideBuilding &&
        now - this.lastMillPaddleAt >= 680 &&
        !soundFX.muted &&
        !soundFX.ambientMuted &&
        soundFX.waterVolume > 0.02
      ) {
        this.lastMillPaddleAt = now;
        soundFX.playWatermillPaddle(0.055 * soundFX.waterVolume * millFactor);
      }

      soundFX.setEnvironmentMix({
        birdFactor,
        riverFactor,
        windFactor: this.insideBuilding ? 0.18 : 0.65,
        villageFactor: 0.4,
        millFactor,
        indoor: Boolean(this.insideBuilding),
      });
    }
  }

  showMikoReaction(text) {
    if (this.companionMode === "solo") return;
    if (!this.mikoBubble || !text) return;
    const now = this.time.now;
    if (now - this.lastMikoReactionAt < 3500) return;
    this.lastMikoReactionAt = now;

    this.mikoBubble.setText(text).setVisible(true).setAlpha(1);
    this.tweens.killTweensOf(this.mikoBubble);
    this.tweens.add({
      targets: this.mikoBubble,
      alpha: 0,
      delay: 3200,
      duration: 500,
      onComplete: () => this.mikoBubble?.setVisible(false),
    });
  }

  updatePlayerMovement(dt) {
    if (this.isGrappling || this.isPortalTransition || this.isDashing || this.isWaterRecovering) return;

    this.player.setRotation(0);

    let ix = 0;
    let iy = 0;
    const held = this.domHeldKeys;
    if (
      this.cursors.left.isDown ||
      this.keys.a.isDown ||
      held.has("ArrowLeft") ||
      held.has("KeyA") ||
      held.has("a") ||
      this.virtualInput.left
    ) ix -= 1;
    if (
      this.cursors.right.isDown ||
      this.keys.d.isDown ||
      held.has("ArrowRight") ||
      held.has("KeyD") ||
      held.has("d") ||
      this.virtualInput.right
    ) ix += 1;
    if (
      this.cursors.up.isDown ||
      this.keys.w.isDown ||
      held.has("ArrowUp") ||
      held.has("KeyW") ||
      held.has("w") ||
      this.virtualInput.up
    ) iy -= 1;
    if (
      this.cursors.down.isDown ||
      this.keys.s.isDown ||
      held.has("ArrowDown") ||
      held.has("KeyS") ||
      held.has("s") ||
      this.virtualInput.down
    ) iy += 1;

    if (Math.abs(this.virtualStick.x) > 0.12 || Math.abs(this.virtualStick.y) > 0.12) {
      ix += this.virtualStick.x;
      iy += this.virtualStick.y;
    }
    if (this.gamepadState?.connected) {
      ix += this.gamepadState.moveX;
      iy += this.gamepadState.moveY;
    }

    const mag = Math.hypot(ix, iy);
    if (mag > 0.05) {
      ix /= Math.max(1, mag);
      iy /= Math.max(1, mag);
      this.facingAngle = Math.atan2(iy, ix);
      if (Math.abs(ix) >= Math.abs(iy)) {
        this.facingDir = ix > 0 ? "right" : "left";
      } else {
        this.facingDir = iy > 0 ? "down" : "up";
      }
    } else {
      ix = 0;
      iy = 0;
    }

    const prevX = this.player.x;
    const prevY = this.player.y;
    const footW = this.ridingBicycle ? 12 : 9;
    const footH = this.ridingBicycle ? 10 : 8;
    const inDeepWater = this.isFootprintWaterBlocked(prevX, prevY, footW, footH);

    if (!inDeepWater) {
      this.lastSafeDryPos = { x: prevX, y: prevY };
      if (this.isSwimming) {
        this.isSwimming = false;
        this.pushHudUpdate(true);
      }
    } else if (!this.ridingBicycle && this.jumpZ <= 4) {
      if (!this.canSwim) {
        this.handleNonSwimmerWaterHazard();
        return;
      }
      if (!this.isSwimming) {
        this.isSwimming = true;
        soundFX.playSplash();
        this.soundRipples.push({ x: prevX, y: prevY + 6, r: 6, maxR: 48, alpha: 0.85, color: 0xbef0ff });
        this.pushHudUpdate(true);
      }
    }

    const isSneak =
      !this.ridingBicycle &&
      !this.isSwimming &&
      (this.keys.shift.isDown ||
        held.has("ShiftLeft") ||
        held.has("ShiftRight") ||
        this.virtualInput.sneak ||
        Boolean(this.gamepadState?.sneak));
    this.isSneakActive = isSneak;
    const baseSpeed = this.isSwimming ? 205 : isSneak ? 175 : this.ridingBicycle ? 430 : 298;
    const speed = this.time.now < (this.speedBoostUntil || 0) ? Math.round(baseSpeed * 1.38) : baseSpeed;

    if (this.jumpZ > 0 || this.jumpVel !== 0) {
      this.jumpZ += this.jumpVel * dt;
      this.jumpVel -= 1050 * dt;
      if (this.jumpZ <= 0) {
        this.jumpZ = 0;
        this.jumpVel = 0;
        if (this.isFootprintWaterBlocked(this.player.x, this.player.y, footW, footH) && this.canSwim) {
          soundFX.playSplash();
        } else {
          soundFX.playLand();
        }
      }
    }
    this.player.setOrigin(0.5, 0.5 + this.jumpZ / 52);
    const shadowScale = Math.max(0.56, 1 - this.jumpZ / 95);
    this.playerJumpShadow
      ?.setPosition(this.player.x, this.player.y + 18)
      .setScale(shadowScale)
      .setAlpha(this.isSwimming ? 0 : this.isHiding ? 0.16 : 0.28);

    let vx = ix * speed;
    let vy = iy * speed;
    const now = this.time?.now || 0;

    // Directional Flood / Rapids Current Push
    const curPush = getDirectionalCurrentPush(this, prevX, prevY);
    vx += curPush.vx;
    vy += curPush.vy;

    if (now < (this.knockbackUntil || 0)) {
      vx = this.knockbackVx;
      vy = this.knockbackVy;
    } else if (now < (this.snareHoldUntil || 0)) {
      vx = 0;
      vy = 0;
    }

    // Gentle Wind Stream Drift
    for (const ws of this.windStreamEntities || []) {
      if (
        prevX >= ws.x &&
        prevX <= ws.x + ws.w &&
        prevY >= ws.y &&
        prevY <= ws.y + ws.h
      ) {
        vx += ws.vx || 0;
        vy += ws.vy || 0;
      }
    }

    // Smooth Low-Friction Skating inside Ice Zones (Level 5)
    const onIce =
      !this.isSwimming &&
      (this.iceZoneEntities || []).some(
        (iz) => prevX >= iz.x && prevX <= iz.x + iz.w && prevY >= iz.y && prevY <= iz.y + iz.h
      );
    if (onIce && !this.ridingBicycle) {
      const grip = this.unlockedUpgrades.has("quiet_sandals") ? 4.8 : 2.6;
      this.iceVx = Phaser.Math.Linear(this.iceVx, vx, Math.min(1, dt * grip));
      this.iceVy = Phaser.Math.Linear(this.iceVy, vy, Math.min(1, dt * grip));
      vx = this.iceVx;
      vy = this.iceVy;
    } else {
      this.iceVx = vx;
      this.iceVy = vy;
    }

    // Softly repel away from non-lured blocking critters (Tortoises, Goat, Crab Parade)
    for (const cr of this.critterEntities || []) {
      if (cr.lured || !cr.blockingRadius || this.jumpZ > 12) continue;
      const dist = Phaser.Math.Distance.Between(prevX, prevY, cr.sprite.x, cr.sprite.y);
      if (dist < cr.blockingRadius && dist > 0.1) {
        const pushAng = Phaser.Math.Angle.Between(cr.sprite.x, cr.sprite.y, prevX, prevY);
        vx += Math.cos(pushAng) * 190;
        vy += Math.sin(pushAng) * 190;
      }
    }

    // Only keep bicycles on dry ground; on-foot Burka Avenger can genuinely step into water!
    if (this.ridingBicycle) {
      if (inDeepWater) {
        const dry = this.findNearestDryPos(prevX, prevY, footW, footH);
        this.player.setPosition(dry.x, dry.y);
        vx = 0;
        vy = 0;
      } else {
        const dx = vx * dt;
        const dy = vy * dt;
        const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4));
        let simX = prevX;
        let simY = prevY;
        for (let s = 1; s <= steps; s += 1) {
          const nextX = prevX + (dx * s) / steps;
          if (this.isFootprintWaterBlocked(nextX, simY, footW, footH)) {
            vx = 0;
            break;
          }
          simX = nextX;
        }
        for (let s = 1; s <= steps; s += 1) {
          const nextY = prevY + (dy * s) / steps;
          if (this.isFootprintWaterBlocked(simX, nextY, footW, footH)) {
            vy = 0;
            break;
          }
          simY = nextY;
        }
      }
    }

    // Physical Bump Reactions against Walls, Trees, Crates & Villagers (0 HP damage!)
    const bodyBlocked =
      this.player.body.blocked.left ||
      this.player.body.blocked.right ||
      this.player.body.blocked.up ||
      this.player.body.blocked.down;
    if (this.ridingBicycle && mag > 0.7 && now >= (this.knockbackUntil || 0)) {
      if (bodyBlocked && this.bikeMovingFastMs > 220 && now >= (this.bikeCrashCooldownUntil || 0)) {
        this.bikeCrashCooldownUntil = now + 1400;
        this.bikeMovingFastMs = 0;
        this.hurtFlashUntil = now + 200;
        this.hurtAnimUntil = now + 220;
        this.knockbackVx = -ix * 175;
        this.knockbackVy = -iy * 175;
        this.knockbackUntil = now + 150;
        soundFX.playLand();
        soundFX.playBicycleBell();
        if (!this.lowGraphics && this.cameras?.main) {
          this.cameras.main.shake(110, 0.005);
        }
        this.showToast("Bump! Slow down near walls!");
        vx = this.knockbackVx;
        vy = this.knockbackVy;
      } else if (!bodyBlocked) {
        this.bikeMovingFastMs = Math.min(1000, (this.bikeMovingFastMs || 0) + dt * 1000);
      }
    } else {
      this.bikeMovingFastMs = 0;
      if (bodyBlocked && mag > 0.25 && now - (this.lastBumpAt || 0) >= 520) {
        this.handlePhysicalBumpReactions(ix, iy);
      }
    }

    // Friendly NPC bump greeting when walking right against a villager
    if (!this.ridingBicycle && mag > 0.25 && now - (this.lastBumpAt || 0) >= 750) {
      const bumpedNpc = (this.npcEntities || []).find(
        (n) => Phaser.Math.Distance.Between(prevX, prevY, n.sprite.x, n.sprite.y) <= 34
      );
      if (bumpedNpc) {
        this.lastBumpAt = now;
        bumpedNpc.sprite.setFlipX(prevX < bumpedNpc.sprite.x);
        soundFX.playSpeakerCue?.(bumpedNpc.name || "", 0.65);
        this.npcBubbleTarget = bumpedNpc;
        this.npcBubble?.setText("Hello, Burka Avenger!").setVisible(true).setAlpha(1);
        this.tweens.killTweensOf(this.npcBubble);
        this.tweens.add({
          targets: this.npcBubble,
          alpha: 0,
          delay: 1400,
          duration: 350,
          onComplete: () => this.npcBubble?.setVisible(false),
        });
      }
    }

    this.player.body.setVelocity(vx, vy);

    if (this.ridingBicycle?.sprite) {
      this.ridingBicycle.sprite.setPosition(this.player.x, this.player.y + 12 - this.jumpZ * 0.45);
      this.ridingBicycle.sprite.setFlipX(this.facingDir === "left");
      this.ridingBicycle.sprite.setDepth(22);
      this.ridingBicycle.x = this.player.x;
      this.ridingBicycle.y = this.player.y + 12;
    }

    const moving = mag > 0.15 && now >= (this.snareHoldUntil || 0);
    if (moving) {
      if (this.isSwimming) {
        if (now - (this.lastSwimStrokeAt || 0) >= 460) {
          this.lastSwimStrokeAt = now;
          soundFX.playSwimStroke();
        }
        if (!this.lowGraphics && now - (this.lastSwimRippleAt || 0) >= 240) {
          this.lastSwimRippleAt = now;
          this.soundRipples.push({
            x: prevX,
            y: prevY + 6,
            r: 5,
            maxR: 34,
            alpha: 0.65,
            color: 0xbef0ff,
          });
        }
      } else {
        const surface = this.getPlayerSurface();
        if (!this.ridingBicycle && this.jumpZ <= 2) {
          soundFX.playFootstep(surface, isSneak);
        }
        if (!this.lowGraphics && !isSneak && this.jumpZ <= 2 && now - this.lastDustAt > (this.ridingBicycle ? 110 : 170)) {
          this.lastDustAt = now;
          const puffColor =
            surface === "grass" ? 0x89ab63 : surface === "sand" ? 0xe7d2a4 : 0xd4be9b;
          this.dustPuffs.push({ x: prevX, y: prevY + 14, r: 2.5, alpha: 0.45, color: puffColor });
        }
      }
    } else if (this.isSwimming && !this.lowGraphics && now - (this.lastSwimRippleAt || 0) >= 650) {
      this.lastSwimRippleAt = now;
      this.soundRipples.push({ x: prevX, y: prevY + 6, r: 4, maxR: 26, alpha: 0.45, color: 0xbef0ff });
    }

    if (now < (this.hurtFlashUntil || 0)) {
      this.player.setTint(0xff7a7a);
    } else if (this.isSwimming && this.levelId === 5) {
      this.player.setTint(0xb5ecff);
    } else {
      this.player.clearTint();
    }
    if (now < (this.hurtAnimUntil || 0)) {
      const wobble = Math.sin(now * 0.045) * 0.1;
      this.player.setScale(1 + Math.abs(wobble), 1 - Math.abs(wobble) * 0.8);
    } else {
      this.player.setScale(1, 1);
    }
    if (now < (this.hazardInvulnUntil || 0)) {
      const blink = Math.sin(now * 0.032) > 0 ? 0.92 : 0.38;
      this.player.setAlpha(blink);
    } else {
      this.player.setAlpha(1);
    }
    const animDir = this.facingDir === "left" || this.facingDir === "right" ? "side" : this.facingDir;
    this.player.setFlipX(this.facingDir === "left");

    if (this.isSwimming) {
      this.player.play(`hero_swim_${animDir}`, true);
    } else if (!moving && now < (this.activeEmoteUntil || 0) && this.activeEmoteMood) {
      this.player.play(this.activeEmoteMood, true);
    } else if (this.ridingBicycle) {
      this.player.play(`hero_idle_${animDir}`, true);
    } else if (moving) {
      this.player.play(isSneak ? `hero_sneak_${animDir}` : `hero_walk_${animDir}`, true);
    } else if (isSneak) {
      this.player.play(`hero_sneak_${animDir}`, true);
    } else if (this.fanoosActive) {
      this.player.play(`hero_fanoos_${animDir}`, true);
    } else {
      this.player.play(`hero_idle_${animDir}`, true);
    }
  }

  handlePhysicalBumpReactions(ix, iy) {
    const now = this.time?.now || 0;
    this.lastBumpAt = now;
    const px = this.player.x;
    const py = this.player.y;

    let nearest = null;
    let bestDist = 9999;
    for (const bp of this.bumpProps || []) {
      const d = Phaser.Math.Distance.Between(px, py, bp.x, bp.y);
      if (d <= bp.radius && d < bestDist) {
        bestDist = d;
        nearest = bp;
      }
    }

    if (nearest?.isTree) {
      soundFX.playTreeRustle();
      this.tweens.killTweensOf(nearest.sprite);
      this.tweens.add({
        targets: nearest.sprite,
        x: nearest.origX + ix * 4,
        duration: 75,
        yoyo: true,
        repeat: 2,
        onComplete: () => nearest.sprite?.setPosition(nearest.origX, nearest.origY),
      });
      if (!this.shakenTrees.has(nearest.id)) {
        this.shakenTrees.add(nearest.id);
        this.coins += 5;
        this.missionCoinsEarned += 5;
        soundFX.playCoin();
        const dropPop = this.add
          .text(nearest.x, nearest.y - 26, "+5 Fruit Coins!", {
            fontFamily: "Plus Jakarta Sans, sans-serif",
            fontSize: "12px",
            fontStyle: "bold",
            color: "#FFE59E",
            stroke: "#2A1E17",
            strokeThickness: 3,
          })
          .setOrigin(0.5)
          .setDepth(80);
        this.tweens.add({
          targets: dropPop,
          y: nearest.y - 54,
          alpha: 0,
          duration: 750,
          onComplete: () => dropPop.destroy(),
        });
        if (!this.triggeredEvents.has("tree_bonus_drop")) {
          this.triggeredEvents.add("tree_bonus_drop");
          this.emitConversation("tree_bonus_drop");
        }
        this.pushHudUpdate(true);
      }
      return;
    }

    if (nearest?.isMovableProp) {
      soundFX.playWoodBump();
      this.tweens.add({
        targets: nearest.sprite,
        x: nearest.origX + ix * 5,
        y: nearest.origY + iy * 5,
        duration: 85,
        yoyo: true,
        onComplete: () => nearest.sprite?.setPosition(nearest.origX, nearest.origY),
      });
      return;
    }

    soundFX.playWoodBump();
    if (!this.lowGraphics) {
      this.dustPuffs.push({
        x: px + ix * 12,
        y: py + iy * 12,
        r: 3,
        alpha: 0.45,
        color: 0xd4be9b,
      });
    }
  }

  handleNonSwimmerWaterHazard() {
    if (this.isWaterRecovering || this.hasFailed || this.isFinishing) return;
    this.isWaterRecovering = true;
    this.player.body.setVelocity(0, 0);
    this.player.play("hero_drown", true);
    soundFX.playSplash();
    this.soundRipples.push({
      x: this.player.x,
      y: this.player.y + 4,
      r: 8,
      maxR: 64,
      alpha: 0.9,
      color: 0xbef0ff,
    });
    if (!this.triggeredEvents.has("water_splash_panic")) {
      this.triggeredEvents.add("water_splash_panic");
      this.emitConversation("water_splash_panic");
    }
    this.takeDamage(
      1,
      "Deep water! Burka Avenger learns to swim in Level 3.",
      this.player.x,
      this.player.y,
      { noKnockback: true }
    );
    this.time.delayedCall(380, () => {
      this.isWaterRecovering = false;
      if (!this.hasFailed && this.player && this.lastSafeDryPos) {
        const dry = this.findNearestDryPos(this.lastSafeDryPos.x, this.lastSafeDryPos.y, 10, 9);
        this.player.setPosition(dry.x, dry.y);
      }
    });
  }

  performJump() {
    if (this.isGrappling || this.isPortalTransition || this.isPausedExternal || this.isWaterRecovering) return;
    const now = this.time?.now || 0;
    if (now < (this.snareHoldUntil || 0)) {
      this.snareHoldUntil = 0;
      this.jumpVel = 260;
      soundFX.playJump();
      this.showToast("Pulled free!");
      return;
    }
    if (this.isSwimming) {
      const bankX = this.player.x + Math.cos(this.facingAngle) * 46;
      const bankY = this.player.y + Math.sin(this.facingAngle) * 46;
      if (!this.isFootprintWaterBlocked(bankX, bankY, 9, 8)) {
        this.player.setPosition(bankX, bankY);
        this.lastSafeDryPos = { x: bankX, y: bankY };
        this.isSwimming = false;
        this.jumpVel = 250;
        soundFX.playSplash();
        soundFX.playJump();
        this.pushHudUpdate(true);
      } else {
        this.jumpVel = 240;
        soundFX.playSplash();
      }
      return;
    }
    if (this.jumpZ <= 0.5 && this.jumpVel === 0) {
      this.jumpVel = 340;
      soundFX.playJump();
    }
  }

  performDash() {
    const now = this.time.now;
    if (this.isDashing || this.isGrappling || this.isWaterRecovering || now < this.dashCooldownUntil) return;

    const cdMs = this.unlockedUpgrades.has("nimble_dash") ? 420 : 680;
    this.dashCooldownUntil = now + cdMs;
    this.isDashing = true;
    const dx = Math.cos(this.facingAngle);
    const dy = Math.sin(this.facingAngle);

    if (this.isSwimming) {
      soundFX.playSwimStroke();
      this.player.play("hero_swim_stroke", true);
      this.player.body.setVelocity(dx * 390, dy * 390);
      this.soundRipples.push({ x: this.player.x, y: this.player.y + 4, r: 6, maxR: 46, alpha: 0.75, color: 0xbef0ff });
      this.time.delayedCall(210, () => {
        this.isDashing = false;
        if (this.player?.body) this.player.body.setVelocity(0, 0);
      });
      return;
    }

    soundFX.playDash();
    const dashSpeed = 560;
    this.player.play("hero_dash", true);
    this.player.body.setVelocity(dx * dashSpeed, dy * dashSpeed);

    const footW = this.ridingBicycle ? 12 : 9;
    const footH = this.ridingBicycle ? 10 : 8;

    const timer = this.time.addEvent({
      delay: 15,
      repeat: 10,
      callback: () => {
        if (!this.player?.body) return;
        if (this.ridingBicycle && this.isFootprintWaterBlocked(this.player.x + dx * 11, this.player.y + dy * 11, footW, footH)) {
          this.player.body.setVelocity(0, 0);
        } else if (!this.isFootprintWaterBlocked(this.player.x, this.player.y, footW, footH)) {
          this.lastSafeDryPos = { x: this.player.x, y: this.player.y };
        }
      },
    });

    this.time.delayedCall(175, () => {
      timer.remove(false);
      this.isDashing = false;
      if (this.player?.body) this.player.body.setVelocity(0, 0);
      if (this.ridingBicycle && this.isFootprintWaterBlocked(this.player.x, this.player.y, footW, footH)) {
        const dry = this.findNearestDryPos(this.player.x, this.player.y, footW, footH);
        this.player.setPosition(dry.x, dry.y);
      }
    });
  }

  throwBrassPebble() {
    const now = this.time.now;
    if (now < this.pebbleCooldownUntil) {
      this.showToast("Wait a second before tossing again...");
      return;
    }
    this.pebbleCooldownUntil = now + 1100;
    soundFX.playDistraction();

    let tx = this.player.x + Math.cos(this.facingAngle) * 175;
    let ty = this.player.y + Math.sin(this.facingAngle) * 175;
    tx = Phaser.Math.Clamp(tx, 60, this.levelCfg.worldWidth - 60);
    ty = Phaser.Math.Clamp(ty, 60, this.levelCfg.worldHeight - 60);

    const pebble = this.add.image(this.player.x, this.player.y, "pebble_fx").setDepth(44);
    this.tweens.add({
      targets: pebble,
      x: tx,
      y: ty,
      duration: 195,
      ease: "Quad.easeOut",
      onComplete: () => {
        pebble.destroy();
        this.soundRipples.push({ x: tx, y: ty, r: 8, maxR: 150, alpha: 0.9, color: 0xe8b45b });

        let reacted = false;

        // 1. Lure Critters (Goat, Tortoises, Crabs, Otters) — tossing directly ON them startles instead of teleporting!
        for (const cr of this.critterEntities || []) {
          if (cr.lured) continue;
          const distClover = cr.cloverX != null
            ? Phaser.Math.Distance.Between(tx, ty, cr.cloverX, cr.cloverY)
            : 9999;
          const distBody = Phaser.Math.Distance.Between(tx, ty, cr.sprite.x, cr.sprite.y);
          if (distBody <= 26) {
            soundFX.playGoatBleat();
            const hopAng = Phaser.Math.Angle.Between(tx, ty, cr.sprite.x, cr.sprite.y);
            const sx = cr.sprite.x;
            const sy = cr.sprite.y;
            this.tweens.add({
              targets: cr.sprite,
              x: sx + Math.cos(hopAng) * 22,
              y: sy + Math.sin(hopAng) * 22,
              duration: 130,
              yoyo: true,
            });
            this.showToast(`Oops! Toss the pebble onto the green clover beside ${cr.label}, not on it!`);
            if (!this.triggeredEvents.has("pebble_hit_animal")) {
              this.triggeredEvents.add("pebble_hit_animal");
              this.emitConversation("pebble_hit_animal");
            }
            reacted = true;
          } else if (cr.requireTowardClover) {
            if (distClover <= 175) {
              this.lureCritter(cr);
              reacted = true;
            } else if (distBody <= 165) {
              this.showToast(`Toss a Chime Pebble [Q] toward the lower coral cove for ${cr.label}!`);
              reacted = true;
            }
          } else if (distClover <= 185 || distBody <= 165) {
            this.lureCritter(cr);
            reacted = true;
          }
        }

        // 2. Gather Courtyard Pigeons (Level 1 optional)
        for (const ps of this.pigeonEntities || []) {
          if (ps.gathered) continue;
          if (Phaser.Math.Distance.Between(tx, ty, ps.x, ps.y) <= (ps.radius || 140)) {
            ps.gathered = true;
            soundFX.playBirdChirp(0.18);
            ps.birds.forEach((b, idx) => {
              this.tweens.add({
                targets: b,
                x: tx + (idx - 1.5) * 14,
                y: ty + (idx % 2 === 0 ? -8 : 8),
                duration: 420,
                ease: "Sine.easeOut",
              });
            });
            if (ps.optionalChallengeId) {
              this.completeOptionalChallenge(ps.optionalChallengeId);
            }
            reacted = true;
          }
        }

        // 3. Ring nearby Chime Bells cleanly via Chime Pebble!
        for (const cb of this.chimeBellEntities || []) {
          if (Phaser.Math.Distance.Between(tx, ty, cb.x, cb.y) <= 95) {
            this.ringChimeBell(cb);
            reacted = true;
          }
        }

        // 4. Trigger Pebble-compatible Task Nodes & Kite Windmill Anchors from afar!
        for (const tn of this.taskNodeEntities || []) {
          if (!tn.done && tn.pebbleTrigger && Phaser.Math.Distance.Between(tx, ty, tn.x, tn.y) <= 95) {
            this.activateTaskNode(tn);
            reacted = true;
          }
        }
        for (const wp of this.windmillPartEntities || []) {
          if (!wp.active && wp.kind === "kite_anchor" && Phaser.Math.Distance.Between(tx, ty, wp.x, wp.y) <= 95) {
            this.activateWindmillPart(wp);
            reacted = true;
          }
        }

        // 5. Stealth Guard Investigation & Wild Boar Distraction
        if (notifyGuardsOfNoise(this, tx, ty, 280)) {
          this.showToast("Guard heard the chime pebble and went to check!");
          reacted = true;
        }
        for (const b of this.boarEntities || []) {
          if (b.distracted) continue;
          const distBait = b.baitX != null
            ? Phaser.Math.Distance.Between(tx, ty, b.baitX, b.baitY)
            : Phaser.Math.Distance.Between(tx, ty, b.x, b.y);
          if (distBait <= 185) {
            b.distracted = true;
            b.state = "distracted";
            if (b.id) this.completeObjective(`boar:${b.id}`);
            const destX = b.baitX ?? tx;
            const destY = b.baitY ?? ty;
            this.tweens.add({
              targets: b.sprite,
              x: destX,
              y: destY,
              duration: 720,
              ease: "Sine.easeInOut",
              onComplete: () => {
                b.x = destX;
                b.y = destY;
              },
            });
            soundFX.playBoarSnort();
            this.showToast(`${b.label || "Wild boar"} followed the chime safely off the trail!`);
            this.saveCheckpointState();
            if (b.missionId) this.evaluateMissionCompletion(b.missionId);
            reacted = true;
          }
        }

        if (!reacted && !this.triggeredEvents.has("first_pebble")) {
          this.triggeredEvents.add("first_pebble");
          this.emitConversation("first_pebble");
        }
      },
    });
  }

  lureCritter(cr) {
    if (cr.lured) return;
    cr.lured = true;
    this.markMissionProgress();
    if (cr.kind === "goat") soundFX.playGoatBleat();
    else if (cr.kind === "otter") soundFX.playSplash();
    else soundFX.playClue();

    const destX = cr.cloverX ?? cr.homeX + 80;
    const destY = cr.cloverY ?? cr.homeY;
    this.tweens.killTweensOf(cr.sprite);
    this.tweens.add({
      targets: cr.sprite,
      x: destX,
      y: destY,
      duration: 620,
      ease: "Sine.easeInOut",
      onComplete: () => {
        if (cr.cloverMarker) cr.cloverMarker.setAlpha(0.15);
      },
    });

    // Reveal items guarded by this critter (e.g. Grandma's Scarf!)
    for (const it of this.missionItemEntities || []) {
      if (it.hiddenUntilDistracted === cr.id && !it.collected) {
        it.unlockedByCritter = true;
        it.sprite.setVisible(true);
        this.showToast(`${it.label} uncovered!`);
      }
    }

    if (cr.dialogueOnLure && !this.triggeredEvents.has(cr.dialogueOnLure)) {
      this.triggeredEvents.add(cr.dialogueOnLure);
      this.emitConversation(cr.dialogueOnLure);
    }
    if (cr.missionId) {
      this.evaluateMissionCompletion(cr.missionId);
    }
    this.pushHudUpdate(true);
  }

  ringChimeBell(cb) {
    const missionSeqBells = (this.chimeBellEntities || []).filter(
      (c) => c.missionId === cb.missionId && c.sequenceOrder != null
    );
    if (missionSeqBells.length > 0 && cb.sequenceOrder != null) {
      if (cb.rung) {
        soundFX.playChimeBell(cb.toneIndex || 0);
        this.showToast(`${cb.label} already chimed!`);
        return;
      }
      const expected = missionSeqBells.filter((c) => c.rung).length + 1;
      if (cb.sequenceOrder === expected) {
        cb.rung = true;
        cb.sprite.setTint(0xffe59e);
        cb.ring.setFillStyle(0xffe59e, 0.42);
        soundFX.playChimeBell(cb.toneIndex || 0);
        this.showToast(`${cb.label} (${expected}/${missionSeqBells.length})!`);
        this.pushHudUpdate(true);
        if (expected === missionSeqBells.length) {
          this.evaluateMissionCompletion(cb.missionId);
        }
      } else {
        soundFX.playDoor(false);
        for (const c of missionSeqBells) {
          c.rung = false;
          c.sprite.clearTint();
          c.ring.setFillStyle(0xe8b45b, 0.14);
        }
        this.showToast("Out of pitch order! Play 1st Morning -> 2nd Breeze -> 3rd Hilltop!");
        this.pushHudUpdate(true);
      }
      return;
    }

    soundFX.playChimeBell(cb.toneIndex || 0);
    if (!cb.rung) {
      cb.rung = true;
      cb.sprite.setTint(0xffe59e);
      cb.ring.setFillStyle(0xffe59e, 0.36);
      this.showToast(`${cb.label} rang!`);
    } else {
      this.showToast(`${cb.label} echoes!`);
    }

    // Awaken any sleepy tortoises or playful goat nearby when ringing a chime bell!
    for (const cr of this.critterEntities || []) {
      if ((cr.kind === "tortoise" || cr.kind === "goat") && !cr.lured) {
        if (Phaser.Math.Distance.Between(cb.x, cb.y, cr.sprite.x, cr.sprite.y) <= 450) {
          this.lureCritter(cr);
        }
      }
    }

    if (cb.optionalChallengeId) {
      this.completeOptionalChallenge(cb.optionalChallengeId);
    }

    // Level 6 Kettle-Bell Sky Bridge unlock!
    const l6KettleDone = ["l6_kettle_1", "l6_kettle_2"].every(
      (id) => this.chimeBellEntities.find((c) => c.id === id)?.rung
    );
    if (l6KettleDone) {
      const br = this.bridgeEntities.find((b) => b.id === "l6_kettle_bridge");
      if (br && !br.active) {
        br.active = true;
        br.sprite.setVisible(true);
        br.border.setVisible(true);
        this.showToast("Kettle-Bells rang! Grand Citadel Sky Bridge lowered!");
      }
    }

    if (cb.missionId) {
      this.evaluateMissionCompletion(cb.missionId);
    }
    this.pushHudUpdate(true);
  }

  tryGrappleSwing() {
    if (this.isGrappling) return;
    let chosen = null;
    let dest = null;

    for (const g of this.grappleEntities) {
      const d1 = Phaser.Math.Distance.Between(this.player.x, this.player.y, g.x, g.y);
      const d2 = Phaser.Math.Distance.Between(this.player.x, this.player.y, g.targetX, g.targetY);
      if (d1 <= 95) {
        chosen = g;
        dest = { x: g.targetX, y: g.targetY };
        break;
      } else if (g.bidirectional && d2 <= 95) {
        chosen = g;
        dest = { x: g.x, y: g.y };
        break;
      }
    }

    if (!chosen || !dest) {
      this.showToast("Stand near a Gold Rope Ring to swing [Q]");
      return;
    }

    this.isGrappling = true;
    this.player.body.setVelocity(0, 0);
    this.player.play("hero_grapple", true);
    soundFX.playGrapple();

    const ropeGfx = this.add.graphics().setDepth(48);
    const midX = (this.player.x + dest.x) / 2;
    const midY = (this.player.y + dest.y) / 2 - 44;
    ropeGfx.lineStyle(3, 0xe8b45b, 0.9);
    ropeGfx.lineBetween(this.player.x, this.player.y, dest.x, dest.y);

    this.tweens.add({
      targets: this.player,
      x: dest.x,
      y: dest.y,
      duration: 340,
      ease: "Sine.easeInOut",
      onUpdate: () => {
        ropeGfx.clear();
        ropeGfx.lineStyle(2.5, 0xe8b45b, 0.85);
        ropeGfx.lineBetween(this.player.x, this.player.y - 10, midX, midY);
      },
      onComplete: () => {
        ropeGfx.destroy();
        this.isGrappling = false;
        this.lastSafeDryPos = { x: dest.x, y: dest.y };
        soundFX.playLand(1);
        this.unlockAchievement("rescue_line_leap");
        if (chosen.id) {
          this.grappleCrossedIds.add(chosen.id);
          this.completeObjective(`grapple:${chosen.id}`);
        }
        if (chosen.objectiveId) this.completeObjective(chosen.objectiveId);
        this.saveCheckpointState();
        if (chosen.missionId) this.evaluateMissionCompletion(chosen.missionId);
        if (!this.triggeredEvents.has("first_swing")) {
          this.triggeredEvents.add("first_swing");
          this.emitConversation("first_swing");
        }
      },
    });
  }

  updateBuildingRoofsAndDarkness(dt) {
    let activeB = null;
    for (const b of this.buildingZones) {
      const inside =
        this.player.x >= b.x + 12 &&
        this.player.x <= b.x + b.w - 12 &&
        this.player.y >= b.y + 12 &&
        this.player.y <= b.y + b.h - 12;
      if (inside) activeB = b;

      const targetAlpha = inside ? 0.06 : 0.96;
      b.roof.alpha = Phaser.Math.Linear(b.roof.alpha, targetAlpha, Math.min(1, dt * 10));

      if (b.darknessOverlay) {
        const targetDark = inside && this.fanoosActive ? 0.16 : b.darknessAlpha;
        b.darknessOverlay.alpha = Phaser.Math.Linear(
          b.darknessOverlay.alpha,
          targetDark,
          Math.min(1, dt * 7)
        );
      }
    }

    if (activeB !== this.insideBuilding) {
      this.insideBuilding = activeB;
      if (activeB) {
        if (this.ridingBicycle) this.dismountBicycle(true);
        soundFX.setMusicState("interior");
      } else {
        soundFX.setMusicState("exploration");
      }
    }

    // Fanoos Halo + Reveal Nearby Clues, Secret Walls, and Shy Night-Lotuses!
    this.fanoosGfx.clear();
    const fanoosRadius = this.unlockedUpgrades.has("wide_fanoos") ? 245 : 175;
    if (this.fanoosActive) {
      this.fanoosGfx.fillStyle(0xe8b45b, 0.17);
      this.fanoosGfx.fillCircle(this.player.x, this.player.y, fanoosRadius);
      this.fanoosGfx.fillStyle(0xfff4ce, 0.12);
      this.fanoosGfx.fillCircle(this.player.x, this.player.y, fanoosRadius * 0.55);
      this.fanoosGfx.lineStyle(2, 0xe8b45b, 0.35);
      this.fanoosGfx.strokeCircle(this.player.x, this.player.y, fanoosRadius);
    }

    for (const c of this.clueEntities) {
      if (c.collected || !c.requiresFanoos) continue;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, c.x, c.y);
      const lit = this.fanoosActive && dist <= fanoosRadius;
      c.sprite.setAlpha(lit ? 1 : 0.22);
      c.sprite.setScale(lit ? 1.12 : 0.95);
    }

    for (const sw of this.secretWallEntities) {
      if (sw.opened) continue;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, sw.x, sw.y);
      const lit = this.fanoosActive && dist <= fanoosRadius * 0.95;
      sw.sprite.setTint(lit ? 0x8fe8ff : 0xffffff);
      if (lit && dist <= 88) {
        this.openSecretWall(sw);
      }
    }

    // Bloom Shy Night-Lotus buds when Fanoos shines near them!
    let newlyBloomedShrine = false;
    const bloomedMissionIds = new Set();
    for (const lt of this.lotusEntities || []) {
      if (lt.bloomed) continue;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, lt.x, lt.y);
      if (this.fanoosActive && dist <= 115) {
        lt.bloomed = true;
        if (lt.id) this.completeObjective(`lotus:${lt.id}`);
        lt.sprite.setTexture(this.resolveTexture("lotus_pad", "flower_patch"));
        lt.sprite.setScale(1.18);
        soundFX.playLotusBloom();
        if (lt.optionalChallengeId) newlyBloomedShrine = true;
        if (lt.missionId) bloomedMissionIds.add(lt.missionId);
        if (!this.triggeredEvents.has("lotus_bloomed")) {
          this.triggeredEvents.add("lotus_bloomed");
          this.emitConversation("lotus_bloomed");
        }
      }
    }
    if (newlyBloomedShrine) {
      const shrineAll = (this.lotusEntities || []).filter(
        (l) => l.optionalChallengeId === "opt_l3_lotus_shrine"
      );
      if (shrineAll.length && shrineAll.every((l) => l.bloomed)) {
        this.completeOptionalChallenge("opt_l3_lotus_shrine");
      }
    }
    if (bloomedMissionIds.size > 0) {
      this.saveCheckpointState();
      this.pushHudUpdate(true);
    }
    for (const mId of bloomedMissionIds) {
      this.evaluateMissionCompletion(mId);
    }
  }

  updateFrostDoorsAndSundials() {
    const valvesOpen = (this.steamValveEntities || []).filter((v) => v.opened).length;
    for (const fd of this.frostDoorEntities || []) {
      if (fd.melted) continue;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, fd.x, fd.y);
      if (this.fanoosActive && valvesOpen >= (fd.requiresValves || 2) && dist <= 110) {
        this.meltFrostDoor(fd);
      }
    }

    for (const sd of this.sundialEntities || []) {
      if (sd.revealed) continue;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, sd.x, sd.y);
      if (this.fanoosActive && dist <= 95) {
        sd.revealed = true;
        sd.ring.setFillStyle(0xffe59e, 0.55);
        soundFX.playSecretReveal();
        if (sd.optionalChallengeId) {
          this.completeOptionalChallenge(sd.optionalChallengeId);
        }
      }
    }

    for (const wp of this.windmillPartEntities || []) {
      if (wp.active || wp.kind !== "fanoos_brazier") continue;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, wp.x, wp.y);
      if (this.fanoosActive && dist <= 95) {
        this.activateWindmillPart(wp);
      }
    }

    // Fanoos-reactive Task Nodes (e.g. Ice-Pond Braziers, Greenhouse Beds, Cave Frost Prism, Star Beacons)
    for (const tn of this.taskNodeEntities || []) {
      if (tn.done || !tn.autoOnFanoos) continue;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, tn.x, tn.y);
      if (this.fanoosActive && dist <= 88) {
        this.activateTaskNode(tn);
      }
    }
  }

  meltFrostDoor(fd) {
    if (fd.melted) return;
    fd.melted = true;
    if (fd.id) this.completeObjective(`frost:${fd.id}`);
    soundFX.playSteamHiss();
    soundFX.playSecretReveal();
    fd.collider?.destroy();
    const idx = this.visionBlockerRects.indexOf(fd.visionRect);
    if (idx !== -1) this.visionBlockerRects.splice(idx, 1);
    this.tweens.add({
      targets: fd.sprite,
      alpha: 0,
      scaleY: 0.2,
      duration: 420,
      onComplete: () => fd.sprite.setVisible(false),
    });
    this.unlockAchievement("fanoos_seeker");
    this.showToast("Frozen Cave Door melted! Crystal Cave is open!");
    if (!this.triggeredEvents.has("frost_melted")) {
      this.triggeredEvents.add("frost_melted");
      this.emitConversation("frost_melted");
    }
    this.saveCheckpointState();
    if (fd.missionId) {
      this.evaluateMissionCompletion(fd.missionId);
    }
    this.pushHudUpdate(true);
  }

  updateWindmillsAndMirrors() {
    if (!this.mirrorBeamGfx) return;
    this.mirrorBeamGfx.clear();

    for (const sm of this.sunMirrorEntities || []) {
      const ang = Phaser.Math.DegToRad(sm.currentDeg || 0);
      const len = sm.aligned
        ? Phaser.Math.Distance.Between(sm.x, sm.y, sm.beamTargetX, sm.beamTargetY)
        : 140;
      const tx = sm.aligned ? sm.beamTargetX : sm.x + Math.cos(ang) * len;
      const ty = sm.aligned ? sm.beamTargetY : sm.y + Math.sin(ang) * len;
      this.mirrorBeamGfx.lineStyle(sm.aligned ? 5 : 3, sm.aligned ? 0xffe47a : 0xf4c977, sm.aligned ? 0.85 : 0.45);
      this.mirrorBeamGfx.lineBetween(sm.x, sm.y, tx, ty);
      if (sm.aligned) {
        this.mirrorBeamGfx.fillStyle(0xfff1a8, 0.5);
        this.mirrorBeamGfx.fillCircle(tx, ty, 12);
      }
    }
  }

  rotateSunMirror(sm) {
    if (sm.requiresNodeId) {
      const shadeNode = (this.taskNodeEntities || []).find((t) => t.id === sm.requiresNodeId);
      if (shadeNode && !shadeNode.done) {
        soundFX.playDoor(true);
        this.showToast(`Pull the ${shadeNode.label} [E] first so sunlight hits this mirror!`);
        return;
      }
    }
    sm.currentDeg = ((sm.currentDeg || 0) + (sm.stepDeg || 45)) % 360;
    sm.aligned = sm.currentDeg === sm.targetDeg % 360;
    sm.sprite.setAngle(sm.currentDeg);
    soundFX.playSwitch(sm.aligned);
    this.showToast(sm.aligned ? `${sm.label} shines right into the middle!` : `${sm.label} turned.`);

    if (this.sunMirrorEntities.length && this.sunMirrorEntities.every((m) => m.aligned)) {
      for (const d of this.doorEntities) {
        if (d.kind === "mirror_door" && !d.opened) this.openDoor(d);
      }
      this.evaluateMissionCompletion(11);
    }
    this.pushHudUpdate(true);
  }

  activateWindmillPart(wp) {
    if (wp.active) return;
    wp.active = true;
    wp.sprite.setTint(0xffe59e);
    wp.glow.setFillStyle(0xffe59e, 0.4);
    soundFX.playPinwheel();
    const activeCount = this.windmillPartEntities.filter((w) => w.active).length;
    this.showToast(`Great Windmill part powered (${activeCount}/${this.windmillPartEntities.length})!`);
    this.evaluateMissionCompletion(wp.missionId || 17);
    this.pushHudUpdate(true);
  }

  updateRollingHazards(dt) {
    const now = this.time?.now || 0;
    const spdMult = this.diff.hazardSpeed || 1.0;

    for (const sp of this.rollingSpawns || []) {
      if (now >= sp.nextSpawnAt) {
        sp.nextSpawnAt = now + (sp.intervalMs || 2600) / spdMult;
        const sprite = this.add
          .image(sp.startX, sp.startY, this.resolveTexture(sp.texture, "crate"))
          .setDepth(22);
        const ang = Phaser.Math.Angle.Between(sp.startX, sp.startY, sp.endX, sp.endY);
        const spd = (sp.speed || 200) * spdMult;
        this.activeRollers.push({
          ...sp,
          sprite,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
        });
      }
    }

    for (let i = this.activeRollers.length - 1; i >= 0; i--) {
      const r = this.activeRollers[i];
      r.sprite.x += r.vx * dt;
      r.sprite.y += r.vy * dt;
      r.sprite.angle += 260 * dt;

      const distEnd = Phaser.Math.Distance.Between(r.sprite.x, r.sprite.y, r.endX, r.endY);
      if (distEnd < 20) {
        r.sprite.destroy();
        this.activeRollers.splice(i, 1);
        continue;
      }

      if (
        this.player &&
        this.jumpZ <= 6 &&
        now > this.hazardInvulnUntil &&
        Phaser.Math.Distance.Between(this.player.x, this.player.y, r.sprite.x, r.sprite.y) <= 26
      ) {
        const sx = r.sprite.x;
        const sy = r.sprite.y;
        r.sprite.destroy();
        this.activeRollers.splice(i, 1);
        this.handleHazardHit(
          r.kind === "snowball"
            ? "A giant snowball hit you!"
            : r.kind === "mango"
            ? "A rolling mango barrel hit you!"
            : "A rolling stone hit you!",
          sx,
          sy
        );
      }
    }
  }

  handleHazardHit(msg, sourceX = null, sourceY = null) {
    this.takeDamage(1, msg, sourceX, sourceY);
  }

  takeDamage(amount = 1, causeMsg = "You got hurt by a danger nearby.", sourceX = null, sourceY = null, options = {}) {
    if (this.hasFailed || this.isFinishing || !this.player) return false;
    const now = this.time?.now || 0;
    if (!options.bypassInvuln && now < (this.hazardInvulnUntil || 0)) return false;

    const dmg = Math.max(1, Math.round(amount));
    const iframeMs =
      options.invulnMs ??
      (this.difficultyId === "easy" ? 1800 : this.difficultyId === "hard" ? 950 : 1350);

    this.hazardInvulnUntil = now + iframeMs;
    this.hurtFlashUntil = now + 320;
    this.hurtAnimUntil = now + 260;
    this.caughtThisMission += 1;
    this.damageTakenCount += 1;
    this.lives = Math.max(0, this.lives - dmg);

    if (typeof sourceX === "number" && typeof sourceY === "number" && !options.noKnockback) {
      const ang = Phaser.Math.Angle.Between(sourceX, sourceY, this.player.x, this.player.y);
      const kbSpeed = options.knockbackSpeed ?? 260;
      this.knockbackVx = Math.cos(ang) * kbSpeed;
      this.knockbackVy = Math.sin(ang) * kbSpeed;
      this.knockbackUntil = now + 210;
    }

    if (!this.lowGraphics && this.cameras?.main) {
      this.cameras.main.shake(170, 0.0085);
    }
    soundFX.playHurt();

    // Floating -1 Heart damage cue
    const dmgPop = this.add
      .text(this.player.x, this.player.y - 26, `-${dmg} ♥`, {
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#FF8B8B",
        stroke: "#2A1E17",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(84);
    this.tweens.add({
      targets: dmgPop,
      y: this.player.y - 52,
      alpha: 0,
      duration: 680,
      ease: "Quad.easeOut",
      onComplete: () => dmgPop.destroy(),
    });

    if (this.lives <= 0) {
      this.triggerMissionFailure(causeMsg);
      return true;
    }

    if (this.companionMode === "companion") {
      this.miko?.play("miko_wave", true);
      this.showMikoReaction(
        this.lives === 1 ? "Only 1 heart left! Watch out!" : "Oh no! Are you okay?!"
      );
    }

    const lowWarning = this.lives === 1 ? " Only 1 heart left!" : "";
    this.showToast(`${causeMsg}${lowWarning} (${this.lives}/${this.maxLives} ♥)`);
    this.pushHudUpdate(true);
    return true;
  }

  triggerMissionFailure(reason = "You ran out of hearts.") {
    if (this.hasFailed || this.isFinishing) return;
    this.hasFailed = true;
    this.isDashing = false;
    this.isGrappling = false;
    this.snareHoldUntil = 0;
    this.knockbackUntil = 0;

    if (this.player?.body) {
      this.player.body.setVelocity(0, 0);
    }
    this.player?.setTint(0xff6b6b);
    this.player?.setAlpha(0.85);

    this.deaths += 1;
    this.saveCheckpointState();
    soundFX.playGameOver();
    this.pushHudUpdate(true);

    this.time.delayedCall(260, () => {
      this.callbacks.onMissionFailed?.({
        reason,
        missionId: this.missionId,
        levelId: this.levelId,
        checkpointReached: Boolean(this.hasCheckpointReached),
        checkpointName: this.checkpointName || "Start Area",
        deaths: this.deaths,
      });
    });
  }

  openSecretWall(sw) {
    if (sw.opened) return;
    sw.opened = true;
    this.revealedSecrets.add(sw.id);
    this.markMissionProgress();
    soundFX.playSecretReveal();
    sw.collider.destroy();
    const idx = this.visionBlockerRects.indexOf(sw.visionRect);
    if (idx !== -1) this.visionBlockerRects.splice(idx, 1);

    this.tweens.add({
      targets: sw.sprite,
      alpha: 0,
      scale: 0.7,
      duration: 380,
      onComplete: () => sw.sprite.setVisible(false),
    });

    if (sw.optionalChallengeId) {
      this.completeOptionalChallenge(sw.optionalChallengeId);
    }

    this.unlockAchievement("fanoos_seeker");
    if (this.revealedSecrets.size >= 3) this.unlockAchievement("secret_finder");
    this.showToast("Hidden Path Opened!");
    this.saveCheckpointState();
    if (sw.missionId) this.evaluateMissionCompletion(sw.missionId);
  }

  updateMikoCompanion(dt) {
    if (this.companionMode === "solo") {
      this.miko.setVisible(false);
      this.mikoBubble?.setVisible(false);
      return;
    }
    this.miko.setVisible(true);
    const angleBack = this.facingAngle + Math.PI;
    let tx = this.player.x + Math.cos(angleBack) * 50;
    let ty = this.player.y + Math.sin(angleBack) * 50;

    const poi =
      this.missionItemEntities.find(
        (it) => !it.collected && it.unlockedByCritter && Phaser.Math.Distance.Between(this.player.x, this.player.y, it.x, it.y) < 220
      ) ||
      this.clueEntities.find(
        (c) => !c.collected && Phaser.Math.Distance.Between(this.player.x, this.player.y, c.x, c.y) < 220
      );
    if (poi) {
      const pa = Phaser.Math.Angle.Between(this.player.x, this.player.y, poi.x, poi.y);
      tx = this.player.x + Math.cos(pa) * 38;
      ty = this.player.y + Math.sin(pa) * 38;
    }

    const dist = Phaser.Math.Distance.Between(this.miko.x, this.miko.y, tx, ty);
    if (dist > 220) {
      this.miko.setPosition(tx, ty);
    } else if (dist > 10) {
      const speed = Math.min(255, dist * 4.5);
      const ang = Phaser.Math.Angle.Between(this.miko.x, this.miko.y, tx, ty);
      this.miko.x += Math.cos(ang) * speed * dt;
      this.miko.y += Math.sin(ang) * speed * dt;
      if (Math.abs(Math.cos(ang)) >= Math.abs(Math.sin(ang))) {
        this.mikoFacing = Math.cos(ang) > 0 ? "right" : "left";
      } else {
        this.mikoFacing = Math.sin(ang) > 0 ? "down" : "up";
      }
      const dir = this.mikoFacing === "left" || this.mikoFacing === "right" ? "side" : this.mikoFacing;
      this.miko.setFlipX(this.mikoFacing === "left");
      this.miko.play(`miko_walk_${dir}`, true);
    } else {
      const dir = this.mikoFacing === "left" || this.mikoFacing === "right" ? "side" : this.mikoFacing;
      this.miko.setFlipX(this.mikoFacing === "left");
      this.miko.play(`miko_idle_${dir}`, true);
    }

    if (this.mikoBubble?.visible) {
      this.mikoBubble.setPosition(this.miko.x, this.miko.y - 34);
    }
  }

  updateNpcPatrols(dt) {
    for (const n of this.npcEntities) {
      const distPlayer = Phaser.Math.Distance.Between(this.player.x, this.player.y, n.sprite.x, n.sprite.y);
      if (distPlayer <= 95) {
        n.sprite.setFlipX(this.player.x < n.sprite.x);
      }
      void dt;
    }
    if (this.npcBubble?.visible && this.npcBubbleTarget) {
      this.npcBubble.setPosition(this.npcBubbleTarget.sprite.x, this.npcBubbleTarget.sprite.y - 38);
    }
  }

  hasLineOfSight(x1, y1, x2, y2, ignoreRect = null) {
    LOS_LINE.setTo(x1, y1, x2, y2);
    for (const rect of this.visionBlockerRects) {
      if (ignoreRect && rect === ignoreRect) continue;
      if (Phaser.Geom.Intersects.LineToRectangle(LOS_LINE, rect)) {
        return false;
      }
    }
    return true;
  }

  respawnAtCheckpoint(reason = "manual") {
    this.player.body.setVelocity(0, 0);
    this.player.setPosition(this.spawnPos.x, this.spawnPos.y);
    this.lastSafeDryPos = { ...this.spawnPos };
    this.miko.setPosition(this.spawnPos.x - 36, this.spawnPos.y + 16);
    if (reason === "manual") this.showToast("Back to last save point.");
    this.saveCheckpointState();
  }

  collectMissionItem(it) {
    if (it.collected || !it.unlockedByCritter) return;
    it.collected = true;
    this.markMissionProgress();
    it.sprite.setVisible(false);
    this.collectedMissionItems.add(it.id);
    if (it.grantsKeyId) {
      this.inventoryKeys.add(it.grantsKeyId);
    }
    if (it.optionalChallengeId) {
      this.completeOptionalChallenge(it.optionalChallengeId);
    }
    soundFX.playClue();
    this.showToast(`Picked up ${it.label}!`);
    this.saveCheckpointState();
    this.pushHudUpdate(true);
  }

  isDeliveryTargetReady(dt) {
    if (dt.completed) return false;
    if (dt.requiresItem && !this.collectedMissionItems.has(dt.requiresItem)) return false;
    if (dt.requiresSubstep && !this.completedSubsteps.has(dt.requiresSubstep)) return false;
    if (dt.requiresCountKind) {
      const count = this.missionItemEntities.filter(
        (m) => m.kind === dt.requiresCountKind && m.collected
      ).length;
      if (count < (dt.requiredCount || 1)) return false;
    }
    if (dt.requiresPinwheels) {
      const spinCount = this.pinwheelEntities.filter((p) => p.spinning).length;
      if (spinCount < dt.requiresPinwheels) return false;
    }
    if (dt.requiresCrittersMoved) {
      const moved = this.critterEntities.filter((c) => c.missionId === dt.missionId && c.lured).length;
      if (moved < dt.requiresCrittersMoved) return false;
    }
    if (dt.requiresChimes) {
      const rung = this.chimeBellEntities.filter((c) => c.missionId === dt.missionId && c.rung).length;
      if (rung < dt.requiresChimes) return false;
    }
    if (dt.requiresLever) {
      const lv = this.leverEntities.find((l) => l.id === dt.requiresLever);
      if (!lv?.pulled) return false;
    }
    if (dt.requiresLotuses) {
      const bloomed = this.lotusEntities.filter((l) => l.missionId === dt.missionId && l.bloomed).length;
      if (bloomed < dt.requiresLotuses) return false;
    }
    if (dt.requiresMirrorsAligned) {
      const aligned = this.sunMirrorEntities.filter((m) => m.aligned).length;
      if (aligned < dt.requiresMirrorsAligned) return false;
    }
    if (dt.requiresWindmills) {
      const active = this.windmillPartEntities.filter((w) => w.active).length;
      if (active < dt.requiresWindmills) return false;
    }
    return true;
  }

  completeDeliveryTarget(dt) {
    if (!this.isDeliveryTargetReady(dt)) return;
    dt.completed = true;
    dt.ring.setFillStyle(0x88d498, 0.35);

    if (dt.isSubstep) {
      this.completedSubsteps.add(dt.id);
      soundFX.playCheckpoint();
      this.showToast(`${dt.label} done! Now light the Square Lamp!`);
      this.pushHudUpdate(true);
      return;
    }

    if (dt.rewardLanternId) {
      this.unlockAndAwardLantern(dt.rewardLanternId);
    }

    const rewardMap = {
      8: "lotus_bloomed",
      9: "mangoes_harvested",
      11: "mirrors_aligned",
    };
    const convKey = rewardMap[dt.missionId];
    if (convKey && !this.triggeredEvents.has(convKey)) {
      this.triggeredEvents.add(convKey);
      this.emitConversation(convKey);
    }

    this.tryCompleteMission(dt.missionId);
  }

  activateTaskNode(tn) {
    if (!tn || tn.done) return;

    if (tn.requiresFanoos && !this.fanoosActive) {
      soundFX.playDoor(true);
      this.showToast(`Turn on your Lamp [F] at ${tn.label}!`);
      return;
    }

    if (tn.requiresItem && !this.collectedMissionItems.has(tn.requiresItem)) {
      soundFX.playDoor(true);
      this.showToast(tn.missingItemMsg || "Find the needed item first!");
      return;
    }

    if (tn.requiresTaskId && !this.completedObjectives.has(tn.requiresTaskId)) {
      soundFX.playDoor(true);
      this.showToast(tn.missingTaskMsg || "Finish the step before this first!");
      return;
    }

    if (tn.requiresEscortSafe && !this.escortEntity?.reachedGoal) {
      soundFX.playDoor(true);
      this.showToast("Bring Elder Tariq safely to the safe house first!");
      return;
    }

    if (tn.requiresCritter) {
      const cr = (this.critterEntities || []).find((c) => c.id === tn.requiresCritter);
      if (!cr?.lured) {
        soundFX.playDoor(true);
        this.showToast(`Lead ${cr?.label || "the animal"} aside first ([Q] pebble or bell)!`);
        return;
      }
    }

    if (tn.requiresPinwheels) {
      const spinCount = (this.pinwheelEntities || []).filter(
        (p) => p.missionId === tn.missionId && p.spinning
      ).length;
      if (spinCount < tn.requiresPinwheels) {
        soundFX.playDoor(true);
        this.showToast(`Turn the Square Wind Sail first (${spinCount}/${tn.requiresPinwheels})!`);
        return;
      }
    }

    if (tn.requiresPushBlocks) {
      const placedCount = (this.pushBlockEntities || []).filter(
        (b) => b.missionId === tn.missionId && b.placed
      ).length;
      if (placedCount < tn.requiresPushBlocks) {
        soundFX.playDoor(true);
        this.showToast("Push the heavy stone onto its mark first!");
        return;
      }
    }

    if (tn.requiresLotuses) {
      const bloomCount = (this.lotusEntities || []).filter(
        (l) => l.missionId === tn.missionId && l.bloomed
      ).length;
      if (bloomCount < tn.requiresLotuses) {
        soundFX.playDoor(true);
        this.showToast(`Open all ${tn.requiresLotuses} Night-Lotus flowers with your Lamp [F] (${bloomCount}/${tn.requiresLotuses})!`);
        return;
      }
    }

    if (tn.requiresWallOpened) {
      const sw = (this.secretWallEntities || []).find((w) => w.id === tn.requiresWallOpened);
      if (!sw?.opened) {
        soundFX.playDoor(true);
        this.showToast(`Open the ${sw?.label || "hidden wall"} with your Lamp [F] first!`);
        return;
      }
    }

    if (tn.requiresChimes) {
      const rungCount = (this.chimeBellEntities || []).filter(
        (c) => c.missionId === tn.missionId && c.rung
      ).length;
      if (rungCount < tn.requiresChimes) {
        soundFX.playDoor(true);
        this.showToast(`Ring both Hanging Bells first (${rungCount}/${tn.requiresChimes})!`);
        return;
      }
    }

    if (tn.requiresFrostDoors) {
      const meltedCount = (this.frostDoorEntities || []).filter(
        (f) => f.missionId === tn.missionId && f.melted
      ).length;
      if (meltedCount < tn.requiresFrostDoors) {
        soundFX.playDoor(true);
        this.showToast("Melt the Frozen Cave Door with the Hot-Water Tap + Lamp [F] first!");
        return;
      }
    }

    if (tn.requiresOrder) {
      const missingPrev = (this.taskNodeEntities || []).some(
        (other) =>
          other.missionId === tn.missionId &&
          other.order != null &&
          other.order < tn.requiresOrder &&
          !other.done
      );
      if (missingPrev) {
        soundFX.playDoor(true);
        this.showToast("Finish the earlier wind step first!");
        return;
      }
    }

    tn.done = true;
    this.completeObjective(tn.id);
    if (tn.doneTexture) {
      tn.sprite.setTexture(this.resolveTexture(tn.doneTexture, tn.texture || "lever_switch"));
      tn.sprite.clearTint();
    } else {
      tn.sprite.setTint(0x9de6b5);
    }
    tn.ring.setFillStyle(0x88d498, 0.36);

    if (tn.grantsSpeedBoost) {
      this.speedBoostUntil = (this.time?.now || 0) + tn.grantsSpeedBoost;
    }

    if (tn.sound === "water") soundFX.playSplash();
    else if (tn.sound === "steam") soundFX.playSteamHiss();
    else if (tn.sound === "bloom") soundFX.playLotusBloom();
    else if (tn.sound === "beacon") soundFX.playLanternRecover();
    else if (tn.sound === "wind") soundFX.playPinwheel();
    else if (tn.sound === "chime") soundFX.playChimeBell(2);
    else soundFX.playSwitch(true);

    if (tn.unlocksDoorId) {
      const door = (this.doorEntities || []).find((d) => d.id === tn.unlocksDoorId);
      if (door && !door.opened) {
        this.openDoor(door);
      }
    }

    if (tn.unlocksBridge) {
      const br = (this.bridgeEntities || []).find((b) => b.id === tn.unlocksBridge);
      if (br) {
        br.active = true;
        br.sprite?.setVisible(true);
        br.border?.setVisible(true);
      }
    }

    if (tn.stopsRollers) {
      const groupNodes = (this.taskNodeEntities || []).filter(
        (t) => t.stopsRollers === tn.stopsRollers
      );
      if (groupNodes.length && groupNodes.every((t) => t.done)) {
        this.rollingSpawns = (this.rollingSpawns || []).filter(
          (rh) => rh.kind !== tn.stopsRollers
        );
        for (let i = (this.activeRollers || []).length - 1; i >= 0; i--) {
          if (this.activeRollers[i].kind === tn.stopsRollers) {
            this.activeRollers[i].sprite?.destroy();
            this.activeRollers.splice(i, 1);
          }
        }
        this.rollingLaneGfx?.clear();
      }
    }

    const missionNodes = (this.taskNodeEntities || []).filter(
      (t) => t.missionId === tn.missionId && !t.autoOnHub
    );
    const doneNodes = missionNodes.filter((t) => t.done).length;
    const progressText =
      tn.doneToast ||
      (missionNodes.length > 1
        ? `${tn.label} done! (${doneNodes}/${missionNodes.length})`
        : `${tn.label} activated!`);
    this.showToast(progressText);

    this.saveCheckpointState();
    if (tn.missionId) {
      this.evaluateMissionCompletion(tn.missionId);
    }
    this.pushHudUpdate(true);
  }

  canMovePushBlock(pb, nx, ny) {
    const hw = 16;
    if (
      nx < 48 ||
      nx > (this.levelCfg.worldWidth || 2560) - 48 ||
      ny < 48 ||
      ny > (this.levelCfg.worldHeight || 1760) - 48
    ) {
      return false;
    }
    const blockRect = new Phaser.Geom.Rectangle(nx - hw, ny - hw, hw * 2, hw * 2);
    for (const wr of this.wallRects || []) {
      if (Phaser.Geom.Intersects.RectangleToRectangle(blockRect, wr)) return false;
    }
    for (const sw of this.secretWallEntities || []) {
      if (!sw.opened && sw.visionRect && Phaser.Geom.Intersects.RectangleToRectangle(blockRect, sw.visionRect)) {
        return false;
      }
    }
    if (!pb.allowWater && this.isWaterBlocked(nx, ny)) {
      return false;
    }
    return true;
  }

  snapPushBlockIfReady(pb) {
    if (pb.placed) return;
    if (Phaser.Math.Distance.Between(pb.x, pb.y, pb.targetX, pb.targetY) <= (pb.snapRadius || 30)) {
      pb.x = pb.targetX;
      pb.y = pb.targetY;
      pb.slideVx = 0;
      pb.slideVy = 0;
      pb.placed = true;
      if (pb.id) this.completeObjective(`push:${pb.id}`);
      pb.sprite.setPosition(pb.x, pb.y);
      pb.sprite.setTint(0xffe59e);
      pb.socketRing.setFillStyle(0x88d498, 0.45);
      if (pb.sound === "bloom") soundFX.playBloomFanfare();
      else if (pb.sound === "pinwheel") soundFX.playPinwheel();
      else soundFX.playSwitch(true);

      this.soundRipples.push({ x: pb.x, y: pb.y, r: 8, maxR: 120, alpha: 0.9, color: 0xffe59e });
      this.markMissionProgress();
      this.showToast(pb.placedToast || `${pb.label} locked into place!`);
      if (pb.missionId) this.evaluateMissionCompletion(pb.missionId);
      this.saveCheckpointState();
      this.pushHudUpdate(true);
    }
  }

  updatePushBlocks(dt) {
    if (!this.player || !this.pushBlockEntities?.length) return;
    for (const pb of this.pushBlockEntities) {
      if (pb.placed) continue;

      if (pb.requiresWallOpened) {
        const sw = (this.secretWallEntities || []).find((w) => w.id === pb.requiresWallOpened);
        if (!sw?.opened) continue;
      }

      // Active ice-sliding momentum
      if (Math.abs(pb.slideVx) > 2 || Math.abs(pb.slideVy) > 2) {
        const nx = pb.x + pb.slideVx * dt;
        const ny = pb.y + pb.slideVy * dt;
        if (this.canMovePushBlock(pb, nx, ny)) {
          pb.x = nx;
          pb.y = ny;
          pb.sprite.setPosition(pb.x, pb.y);
          this.snapPushBlockIfReady(pb);
          if (pb.placed) continue;
        } else {
          pb.slideVx = 0;
          pb.slideVy = 0;
          soundFX.playLand(0.6);
        }
        // Gentle ice friction slow-down unless still pushed
        pb.slideVx *= Math.pow(0.86, dt * 60);
        pb.slideVy *= Math.pow(0.86, dt * 60);
        if (Math.hypot(pb.slideVx, pb.slideVy) < 12) {
          pb.slideVx = 0;
          pb.slideVy = 0;
        }
      }

      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, pb.x, pb.y);
      if (dist <= 34) {
        const vx = this.player.body?.velocity?.x || 0;
        const vy = this.player.body?.velocity?.y || 0;
        if (Math.hypot(vx, vy) > 25) {
          const dx = pb.x - this.player.x;
          const dy = pb.y - this.player.y;
          let dirX = 0;
          let dirY = 0;
          if (Math.abs(dx) >= Math.abs(dy)) {
            dirX = Math.sign(dx) || Math.sign(vx);
          } else {
            dirY = Math.sign(dy) || Math.sign(vy);
          }
          // Only push if player is steering toward the block
          if (dirX * vx + dirY * vy > 10) {
            if (pb.iceSlide) {
              if (Math.hypot(pb.slideVx, pb.slideVy) < 35) {
                soundFX.playSlide();
              }
              pb.slideVx = dirX * 265;
              pb.slideVy = dirY * 265;
            } else {
              const step = 185 * dt;
              const nx = pb.x + dirX * step;
              const ny = pb.y + dirY * step;
              if (this.canMovePushBlock(pb, nx, ny)) {
                pb.x = nx;
                pb.y = ny;
                pb.sprite.setPosition(pb.x, pb.y);
                this.snapPushBlockIfReady(pb);
              }
            }
          }
        }
      }
    }
  }

  resetPushBlock(pb) {
    if (!pb || pb.placed) return;
    pb.x = pb.origX;
    pb.y = pb.origY;
    pb.slideVx = 0;
    pb.slideVy = 0;
    pb.sprite.setPosition(pb.x, pb.y);
    soundFX.playSwitch(false);
    this.showToast(`Reset ${pb.label} position!`);
  }

  updateTimedChallenge(dt) {
    if (!this.activeTimedChallenge) return;
    const tc = this.activeTimedChallenge;
    if (this.completedMissions.has(tc.missionId) || this.sessionCompletedMissions.has(tc.missionId)) {
      this.activeTimedChallenge = null;
      return;
    }
    tc.remainingSec -= dt;
    if (tc.remainingSec <= 0) {
      this.activeTimedChallenge = null;
      soundFX.playDoor(true);
      for (const tn of this.taskNodeEntities || []) {
        if (tn.missionId === tc.missionId && tn.done) {
          tn.done = false;
          tn.sprite.setTexture(this.resolveTexture(tn.texture || "beacon_post", "beacon_post"));
          tn.sprite.clearTint();
          tn.ring.setFillStyle(0xe8b45b, 0.14);
        }
      }
      for (const lv of this.leverEntities || []) {
        if (lv.missionId === tc.missionId && lv.pulled) {
          lv.pulled = false;
          lv.sprite.clearTint();
        }
      }
      this.showToast(
        tc.timeoutToast || "Timer ended! Return to the first marker to try the timed run again!"
      );
      this.pushHudUpdate(true);
    }
  }

  evaluateMissionCompletion(missionId) {
    const mId = Number(missionId);
    if (!mId || this.sessionCompletedMissions.has(mId)) return;
    if (this.completedMissions.has(mId) && this.missionId !== mId) return;

    const rule = this.levelCfg.missionRules?.[mId];
    if (!rule) return;

    if (rule.critters) {
      const count = (this.critterEntities || []).filter((c) => c.missionId === mId && c.lured).length;
      if (count < rule.critters) return;
    }
    if (rule.pushBlocks) {
      const count = (this.pushBlockEntities || []).filter((b) => b.missionId === mId && b.placed).length;
      if (count < rule.pushBlocks) return;
    }
    if (rule.taskNodes) {
      const count = (this.taskNodeEntities || []).filter((t) => t.missionId === mId && t.done).length;
      if (count < rule.taskNodes) return;
    }
    if (rule.pinwheels) {
      const count = (this.pinwheelEntities || []).filter((p) => p.missionId === mId && p.spinning).length;
      if (count < rule.pinwheels) return;
    }
    if (rule.chimes) {
      const count = (this.chimeBellEntities || []).filter((c) => c.missionId === mId && c.rung).length;
      if (count < rule.chimes) return;
    }
    if (rule.secretWalls) {
      const count = (this.secretWallEntities || []).filter((s) => s.missionId === mId && s.opened).length;
      if (count < rule.secretWalls) return;
    }
    if (rule.levers) {
      const count = (this.leverEntities || []).filter((l) => l.missionId === mId && l.pulled).length;
      if (count < rule.levers) return;
    }
    if (rule.lotuses) {
      const count = (this.lotusEntities || []).filter((l) => l.missionId === mId && l.bloomed).length;
      if (count < rule.lotuses) return;
    }
    if (rule.mirrors) {
      const count = (this.sunMirrorEntities || []).filter((m) => m.missionId === mId && m.aligned).length;
      if (count < rule.mirrors) return;
    }
    if (rule.valves) {
      const count = (this.steamValveEntities || []).filter((v) => v.missionId === mId && v.opened).length;
      if (count < rule.valves) return;
    }
    if (rule.frostDoors) {
      const count = (this.frostDoorEntities || []).filter((f) => f.missionId === mId && f.melted).length;
      if (count < rule.frostDoors) return;
    }
    if (rule.windmillParts) {
      const count = (this.windmillPartEntities || []).filter((w) => w.missionId === mId && w.active).length;
      if (count < rule.windmillParts) return;
    }
    if (rule.grapples) {
      const count = (this.grappleEntities || []).filter(
        (g) => g.missionId === mId && this.grappleCrossedIds.has(g.id)
      ).length;
      if (count < rule.grapples) return;
    }
    if (rule.disarmedTraps) {
      const count = (this.snareTrapEntities || []).filter(
        (st) => st.missionId === mId && st.disarmed
      ).length;
      if (count < rule.disarmedTraps) return;
    }
    if (rule.boarsDistracted) {
      const count = (this.boarEntities || []).filter(
        (b) => b.missionId === mId && b.distracted
      ).length;
      if (count < rule.boarsDistracted) return;
    }
    if (rule.hatchlingsSafe) {
      const count = (this.hatchlingEntities || []).filter(
        (h) => h.missionId === mId && h.reachedSea
      ).length;
      if (count < rule.hatchlingsSafe) return;
    }
    if (rule.escortSafe && !this.escortEntity?.reachedGoal) {
      return;
    }

    if (this.activeTimedChallenge?.missionId === mId) {
      this.activeTimedChallenge = null;
    }
    this.sessionCompletedMissions.add(mId);
    if (rule.rewardLanternId) {
      this.unlockAndAwardLantern(rule.rewardLanternId);
    }
    if (rule.dialogueKey && !this.triggeredEvents.has(rule.dialogueKey)) {
      this.triggeredEvents.add(rule.dialogueKey);
      this.emitConversation(rule.dialogueKey);
    }
    this.tryCompleteMission(mId);
  }

  unlockAndAwardLantern(lanternId) {
    if (!lanternId) return;
    this.unlockedLanternRewards.add(lanternId);
    const l = this.lanternEntities.find((x) => x.id === lanternId);
    if (l) {
      l.unlocked = true;
      if (!l.collected) {
        l.collected = true;
        l.sprite.setAlpha(0.35);
        l.glow.setFillStyle(0xffe59e, 0.14);
        this.recoveredLanterns.add(l.id);
        this.coins += 35;
        this.missionCoinsEarned += 35;
        this.recordReward(`lantern_${l.id}`, `Lit ${l.name}`, 35);
        soundFX.playLanternRecover();
        this.unlockAchievement("first_lantern");
      }
    } else if (!this.recoveredLanterns.has(lanternId)) {
      this.recoveredLanterns.add(lanternId);
    }
  }

  completeOptionalChallenge(challengeId) {
    if (!challengeId || this.completedOptionalChallenges.has(challengeId)) return;
    this.completedOptionalChallenges.add(challengeId);
    const ch = OPTIONAL_CHALLENGES.find((c) => c.id === challengeId);
    const bonus = ch?.rewardCoins || 30;
    this.coins += bonus;
    this.missionCoinsEarned += bonus;
    this.recordReward(`opt_${challengeId}`, ch?.title || "Side Challenge", bonus);
    soundFX.playAchievement?.() || soundFX.playLanternRecover();
    this.showToast(`Side Challenge Done: ${ch?.title || challengeId} (+${bonus} Coins)`);
    this.callbacks.onOptionalChallengeComplete?.({ challenge: ch || { id: challengeId, rewardCoins: bonus } });
    this.saveCheckpointState();
    this.pushHudUpdate(true);
  }

  updatePickupsAndProximity() {
    // Auto-activate touchable adventure mechanisms (respecting prerequisites)
    for (const tn of this.taskNodeEntities || []) {
      if (tn.done || !tn.autoTouch) continue;
      if (tn.requiresItem && !this.collectedMissionItems.has(tn.requiresItem)) continue;
      if (tn.requiresTaskId && !this.completedObjectives.has(tn.requiresTaskId)) continue;
      if (tn.requiresEscortSafe && !this.escortEntity?.reachedGoal) continue;
      if (tn.requiresPinwheels) {
        const spinCount = (this.pinwheelEntities || []).filter(
          (p) => p.missionId === tn.missionId && p.spinning
        ).length;
        if (spinCount < tn.requiresPinwheels) continue;
      }
      if (tn.requiresOrder) {
        const missingPrev = (this.taskNodeEntities || []).some(
          (other) =>
            other.missionId === tn.missionId &&
            other.order != null &&
            other.order < tn.requiresOrder &&
            !other.done
        );
        if (missingPrev) continue;
      }
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, tn.x, tn.y) <= 54) {
        this.activateTaskNode(tn);
      }
    }

    // Auto-pickup optional collectibles when walked over
    for (const it of this.missionItemEntities || []) {
      if (it.collected || !it.unlockedByCritter) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, it.x, it.y) <= 38) {
        this.collectMissionItem(it);
      }
    }

    // Auto-trigger shrine/mosaic/pedestal delivery targets on close walk-up when ready
    for (const dt of this.deliveryTargetEntities || []) {
      if (!this.isDeliveryTargetReady(dt)) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, dt.x, dt.y) <= 44) {
        this.completeDeliveryTarget(dt);
        return;
      }
    }

    // Coins
    let coinsCollectedNow = false;
    for (const c of this.coinEntities) {
      if (c.collected) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, c.x, c.y) <= 34) {
        c.collected = true;
        c.sprite.setVisible(false);
        this.collectedCoinsSet.add(c.id);
        this.coins += 10;
        this.missionCoinsEarned += 10;
        coinsCollectedNow = true;
        soundFX.playCoin();
        if (this.coins >= 150) this.unlockAchievement("coin_hunter");

        const pop = this.add
          .text(c.x, c.y - 10, "+10", {
            fontFamily: "Plus Jakarta Sans, sans-serif",
            fontSize: "13px",
            fontStyle: "bold",
            color: "#FFE59E",
            stroke: "#2A1E17",
            strokeThickness: 3,
          })
          .setOrigin(0.5)
          .setDepth(75);
        this.tweens.add({
          targets: pop,
          y: c.y - 34,
          alpha: 0,
          duration: 540,
          ease: "Quad.easeOut",
          onComplete: () => pop.destroy(),
        });
      }
    }
    if (coinsCollectedNow) {
      this.pushHudUpdate();
      this.saveCheckpointState();
    }

    // Valley Sparks
    for (const f of this.fragmentEntities) {
      if (f.collected) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, f.x, f.y) <= 36) {
        f.collected = true;
        f.sprite.setVisible(false);
        this.collectedFragments.add(f.id);
        this.coins += 20;
        this.missionCoinsEarned += 20;
        soundFX.playFragment();
        this.showToast("Found a Valley Spark! (+20 Coins)");
        if (this.collectedFragments.size >= 8) this.unlockAchievement("fragment_collector");
        this.saveCheckpointState();
      }
    }

    // Checkpoints (enforcing difficulty checkpointLimit)
    const cpLimit = this.diff.checkpointLimit ?? 2;
    for (const cp of this.checkpointEntities) {
      if (cp.reached) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, cp.x, cp.y) <= 46) {
        if (this.checkpointUsedCount >= cpLimit) {
          if (!cp.limitWarned) {
            cp.limitWarned = true;
            cp.sprite.setTint(0x888888);
            this.showToast(
              `Save Point limit reached on ${this.diff.label} mode (${cpLimit}/${cpLimit}).`
            );
          }
          continue;
        }
        cp.reached = true;
        this.reachedCheckpoints.add(cp.id);
        this.checkpointUsedCount += 1;
        this.hasCheckpointReached = true;
        this.spawnPos = { x: cp.x, y: cp.y };
        this.checkpointName = cp.label;
        cp.sprite.setTint(0xffe59e);
        this.markMissionProgress();
        if (this.lives < this.maxLives) {
          this.lives = Math.min(this.maxLives, this.lives + 1);
          soundFX.playHeal?.();
          this.showToast(`Saved Point: ${cp.label} (+1 ♥ Heart back!)`);
        } else {
          soundFX.playCheckpoint();
          this.showToast(`Saved Point: ${cp.label} (${this.checkpointUsedCount}/${cpLimit})`);
        }
        this.saveCheckpointState();
        this.pushHudUpdate(true);
      }
    }
  }

  getCurrentObjectiveTarget() {
    const guidance = resolveMissionGuidance(this);
    if (guidance?.target) {
      return guidance.target;
    }
    const activeM = this.missionId;

    const readyTarget = this.deliveryTargetEntities.find(
      (dt) => dt.missionId === activeM && this.isDeliveryTargetReady(dt)
    );
    if (readyTarget) {
      return { x: readyTarget.x, y: readyTarget.y, label: readyTarget.label };
    }

    const blockedCritter = this.critterEntities.find(
      (cr) => cr.missionId === activeM && !cr.lured
    );
    if (blockedCritter) {
      return {
        x: blockedCritter.cloverX ?? blockedCritter.sprite.x,
        y: blockedCritter.cloverY ?? blockedCritter.sprite.y,
        label: blockedCritter.label,
      };
    }

    const nextSpin = this.pinwheelEntities.find(
      (pw) => pw.missionId === activeM && !pw.spinning
    );
    if (nextSpin) return { x: nextSpin.x, y: nextSpin.y, label: nextSpin.label };

    const nextChime = [...(this.chimeBellEntities || [])]
      .filter((cb) => cb.missionId === activeM && !cb.rung)
      .sort((a, b) => (a.sequenceOrder || 0) - (b.sequenceOrder || 0))[0];
    if (nextChime) return { x: nextChime.x, y: nextChime.y, label: nextChime.label };

    const nextLever = (this.leverEntities || []).find(
      (lv) => lv.missionId === activeM && !lv.pulled
    );
    if (nextLever) return { x: nextLever.x, y: nextLever.y, label: nextLever.label };

    const nextValve = this.steamValveEntities.find(
      (sv) => sv.missionId === activeM && !sv.opened
    );
    if (nextValve) return { x: nextValve.x, y: nextValve.y, label: nextValve.label };

    const nextFrostDoor = (this.frostDoorEntities || []).find(
      (fd) => fd.missionId === activeM && !fd.melted
    );
    if (nextFrostDoor) return { x: nextFrostDoor.x, y: nextFrostDoor.y, label: nextFrostDoor.label };

    const nextGrapple = (this.grappleEntities || []).find(
      (g) =>
        g.missionId === activeM &&
        !this.grappleCrossedIds.has(g.id) &&
        !(g.skipIfPastX && this.player.x >= g.skipIfPastX) &&
        !(g.skipIfAboveY && this.player.y <= g.skipIfAboveY)
    );
    if (nextGrapple) return { x: nextGrapple.x, y: nextGrapple.y, label: nextGrapple.label };

    const nextPriorityTask = [...(this.taskNodeEntities || [])]
      .filter((tn) => tn.missionId === activeM && !tn.done && tn.priorityFirst)
      .sort((a, b) => (a.order || 0) - (b.order || 0))[0];
    if (nextPriorityTask) return { x: nextPriorityTask.x, y: nextPriorityTask.y, label: nextPriorityTask.label };

    const nextSecret = (this.secretWallEntities || []).find(
      (sw) => sw.missionId === activeM && !sw.opened
    );
    if (nextSecret) return { x: nextSecret.x, y: nextSecret.y, label: `${nextSecret.label} (Use Lamp [F])` };

    const nextPush = (this.pushBlockEntities || []).find(
      (pb) => pb.missionId === activeM && !pb.placed
    );
    if (nextPush) return { x: nextPush.x, y: nextPush.y, label: `Push ${nextPush.label} onto Spot` };

    const nextLotus = this.lotusEntities.find(
      (lt) => lt.missionId === activeM && !lt.bloomed
    );
    if (nextLotus) return { x: nextLotus.x, y: nextLotus.y, label: nextLotus.label };

    const nextWm = this.windmillPartEntities.find(
      (wp) => wp.missionId === activeM && !wp.active
    );
    if (nextWm) return { x: nextWm.x, y: nextWm.y, label: nextWm.label };

    const nextTrap = (this.snareTrapEntities || []).find(
      (st) => st.missionId === activeM && !st.disarmed && !st.sprung
    );
    if (nextTrap) return { x: nextTrap.x, y: nextTrap.y, label: "Stop Metal Trap [E]" };

    const nextBoar = (this.boarEntities || []).find(
      (b) => b.missionId === activeM && !b.distracted
    );
    if (nextBoar) return { x: nextBoar.baitX ?? nextBoar.x, y: nextBoar.baitY ?? nextBoar.y, label: "Lure Wild Boar [Q]" };

    const nextHatchling = (this.hatchlingEntities || []).find(
      (h) => h.missionId === activeM && !h.reachedSea
    );
    if (nextHatchling) return { x: nextHatchling.x, y: nextHatchling.y, label: "Help Baby Sea Turtles Reach the Sea" };

    if (this.escortEntity && this.escortEntity.missionId === activeM && !this.escortEntity.reachedGoal) {
      const distEscort = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        this.escortEntity.x,
        this.escortEntity.y
      );
      if (distEscort > 240) {
        return {
          x: this.escortEntity.x,
          y: this.escortEntity.y,
          label: `Return for ${this.escortEntity.label || "Elder Tariq"}`,
        };
      }
      return {
        x: this.escortEntity.goalX ?? this.escortEntity.x,
        y: this.escortEntity.goalY ?? this.escortEntity.y,
        label: this.escortEntity.goalLabel || "Escort Elder to Clinic Shelter",
      };
    }

    const nextItem = this.missionItemEntities.find(
      (it) => it.missionId === activeM && !it.collected && it.unlockedByCritter
    );
    if (nextItem) return { x: nextItem.x, y: nextItem.y, label: nextItem.label };

    const nextTask = [...(this.taskNodeEntities || [])]
      .filter((tn) => tn.missionId === activeM && !tn.done && !tn.autoOnHub)
      .sort((a, b) => (a.order || 0) - (b.order || 0))[0];
    if (nextTask) return { x: nextTask.x, y: nextTask.y, label: nextTask.label };

    const nextMirror = this.sunMirrorEntities.find(
      (sm) => sm.missionId === activeM && !sm.aligned
    );
    if (nextMirror) return { x: nextMirror.x, y: nextMirror.y, label: nextMirror.label };

    if (this.festivalHubEntity && activeM === 18 && !this.festivalHubEntity.triggered) {
      return {
        x: this.festivalHubEntity.x,
        y: this.festivalHubEntity.y,
        label: "Grand Festival Windmill [E]",
      };
    }

    const nextDelivery = this.deliveryTargetEntities.find(
      (dt) => dt.missionId === activeM && !dt.completed
    );
    if (nextDelivery) return { x: nextDelivery.x, y: nextDelivery.y, label: nextDelivery.label };

    return null;
  }

  updateWaypointIndicator() {
    if (!this.waypointGfx || !this.compassGfx) return;
    this.waypointGfx.clear();
    this.compassGfx.clear();

    const target = this.getCurrentObjectiveTarget();
    if (!target || this.isFinishing) {
      this.compassLabel?.setVisible(false);
      return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(this.time.now * 0.006);
    this.waypointGfx.lineStyle(2.5, 0xffe082, 0.45 + pulse * 0.4);
    this.waypointGfx.strokeCircle(target.x, target.y, 24 + pulse * 10);

    const highlightActive =
      this.hintBoosts?.has(`m${this.missionId}`) ||
      (this.hintTierByMission?.[this.missionId] || 0) >= 2;
    if (highlightActive) {
      this.waypointGfx.lineStyle(3, 0x8ad66b, 0.55 + pulse * 0.35);
      this.waypointGfx.strokeCircle(target.x, target.y, 38 + pulse * 14);
    }

    const cam = this.cameras.main;
    const zoom = cam.zoom || 1;
    const w = cam.width || 1280;
    const h = cam.height || 720;
    const view = cam.worldView;
    const dx = (target.x - view.centerX) * zoom;
    const dy = (target.y - view.centerY) * zoom;
    const padX = Math.max(40, w / 2 - 44);
    const padY = Math.max(40, h / 2 - 48);

    const inView = Math.abs(dx) <= padX && Math.abs(dy) <= padY;
    if (inView) {
      this.compassLabel?.setVisible(false);
      return;
    }

    const cx = w / 2;
    const cy = h / 2;
    const ang = Math.atan2(dy, dx);
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const tX = Math.abs(cos) > 0.001 ? padX / Math.abs(cos) : 99999;
    const tY = Math.abs(sin) > 0.001 ? padY / Math.abs(sin) : 99999;
    const dist = Math.min(tX, tY);

    const sx = cos * dist;
    const sy = sin * dist;
    const ax = cx + sx / zoom;
    const ay = cy + sy / zoom;

    const tipLen = 14 / zoom;
    const wingLen = 12 / zoom;
    const tipX = ax + Math.cos(ang) * tipLen;
    const tipY = ay + Math.sin(ang) * tipLen;
    const leftX = ax + Math.cos(ang + 2.4) * wingLen;
    const leftY = ay + Math.sin(ang + 2.4) * wingLen;
    const rightX = ax + Math.cos(ang - 2.4) * wingLen;
    const rightY = ay + Math.sin(ang - 2.4) * wingLen;

    this.compassGfx.fillStyle(0xe8b45b, 0.95);
    this.compassGfx.lineStyle(2 / zoom, 0x2a1e17, 0.9);
    this.compassGfx.fillTriangle(tipX, tipY, leftX, leftY, rightX, rightY);
    this.compassGfx.strokeTriangle(tipX, tipY, leftX, leftY, rightX, rightY);

    if (this.compassLabel) {
      this.compassLabel
        .setScale(1 / zoom)
        .setText(target.label)
        .setPosition(ax - (cos * 28) / zoom, ay - (sin * 24) / zoom)
        .setVisible(true);
    }
  }

  drawSkyAccent(width = 1280, height = 720, zoom = 1) {
    if (!this.skyAccentGfx) return;
    this.skyAccentGfx.clear();
    const tod = this.levelCfg.timeOfDay || "afternoon";
    const left = width / 2 - width / (2 * zoom) - 24;
    const top = height / 2 - height / (2 * zoom) - 24;
    const fullW = width / zoom + 48;
    const fullH = height / zoom + 48;

    if (tod === "morning" || tod === "golden") {
      this.skyAccentGfx.fillStyle(0xffe7a8, 0.06);
      this.skyAccentGfx.fillTriangle(
        left + fullW * 0.1, top, left + fullW * 0.3, top, left + fullW * 0.48, top + fullH
      );
    } else if (tod === "sunset") {
      this.skyAccentGfx.fillStyle(0xff8c52, 0.09);
      this.skyAccentGfx.fillRect(left, top, fullW, 130 / zoom);
    } else if (tod === "snow" || tod === "dusk") {
      this.skyAccentGfx.fillStyle(0xe8f5ff, 0.075);
      this.skyAccentGfx.fillRect(left, top, fullW, 110 / zoom);
    } else if (tod === "night") {
      this.skyAccentGfx.fillStyle(0x9bc4ff, 0.045);
      this.skyAccentGfx.fillCircle(left + fullW * 0.86, top + 110 / zoom, 140 / zoom);
    }
  }

  mountBicycle(bike) {
    if (!bike || this.ridingBicycle) return;
    if (this.insideBuilding) {
      this.showToast("Take the bicycle outside first!");
      return;
    }
    if (this.isFootprintWaterBlocked(this.player.x, this.player.y, 12, 10)) {
      this.showToast("Step away from the water to ride!");
      return;
    }
    this.ridingBicycle = bike;
    soundFX.playBicycleBell();
    soundFX.setMusicState("bicycle");
    this.showToast("Riding Bicycle! Press [E] to Stop");
    if (!this.triggeredEvents.has("bicycle_ride")) {
      this.triggeredEvents.add("bicycle_ride");
      this.emitConversation("bicycle_ride");
    }
    this.pushHudUpdate(true);
  }

  dismountBicycle(silent = false) {
    if (!this.ridingBicycle) return;
    const bike = this.ridingBicycle;
    this.ridingBicycle = null;
    if (bike.sprite) {
      const drySpot = this.findNearestDryPos(this.player.x + 24, this.player.y + 8, 12, 10);
      bike.sprite.setPosition(drySpot.x, drySpot.y);
      bike.sprite.setDepth(18);
      bike.x = bike.sprite.x;
      bike.y = bike.sprite.y;
    }
    if (!this.isFinishing) {
      soundFX.setMusicState("exploration");
    }
    if (!silent) {
      soundFX.playBicycleBell();
      this.showToast("Stopped Bicycle");
    }
    this.pushHudUpdate(true);
  }

  isPortalUnlocked(rp) {
    if (!rp.unlockMissionRequired) return true;
    return (
      this.freeRoamFestival ||
      this.completedMissions.has(rp.unlockMissionRequired) ||
      this.unlockedShortcuts.has(rp.id) ||
      this.missionId > rp.unlockMissionRequired
    );
  }

  getBestInteractable() {
    if (!this.player) return null;
    const px = this.player.x;
    const py = this.player.y;
    const candidates = [];

    const add = (kind, entity, tx, ty, maxRange, prompt, verb, bonus = 0, ignoreRect = null) => {
      const dist = Phaser.Math.Distance.Between(px, py, tx, ty);
      if (dist > maxRange) return;
      if (!this.hasLineOfSight(px, py, tx, ty, ignoreRect)) return;
      candidates.push({ kind, entity, tx, ty, dist, score: dist + bonus, prompt, verb });
    };

    for (const tn of this.taskNodeEntities || []) {
      if (!tn.done && !tn.autoOnHub) {
        const prompt =
          tn.requiresFanoos && !this.fanoosActive
            ? `Use Lamp [F] at ${tn.label}`
            : `[E] ${tn.label}`;
        add("taskNode", tn, tn.x, tn.y, 82, prompt, tn.verb || "Activate", -15);
      }
    }

    for (const st of this.snareTrapEntities || []) {
      if (!st.disarmed && !st.sprung) {
        add("snareTrap", st, st.x, st.y, 64, "[E] Stop Metal Trap", "Stop Trap", -12);
      }
    }

    if (this.escortEntity && !this.escortEntity.reachedGoal) {
      const es = this.escortEntity;
      add(
        "escortNpc",
        es,
        es.x,
        es.y,
        78,
        es.following ? `[E] Ask ${es.label || "Elder"} to Wait` : `[E] Signal ${es.label || "Elder"} to Follow`,
        es.following ? "Wait" : "Follow",
        -10
      );
    }

    for (const pb of this.pushBlockEntities || []) {
      if (!pb.placed) {
        const movedFromStart = Phaser.Math.Distance.Between(pb.x, pb.y, pb.origX, pb.origY) > 12;
        if (movedFromStart) {
          add("pushBlock", pb, pb.x, pb.y, 72, `[E] Reset ${pb.label}`, "Reset", 2);
        }
      }
    }

    for (const dt of this.deliveryTargetEntities || []) {
      if (!dt.completed && this.isDeliveryTargetReady(dt)) {
        add("delivery", dt, dt.x, dt.y, 82, `[E] ${dt.label}`, "Complete", -18);
      }
    }

    if (this.festivalHubEntity && !this.festivalHubEntity.triggered) {
      const fh = this.festivalHubEntity;
      const activeWm = this.windmillPartEntities.filter((w) => w.active).length;
      const activeGearBlocks = (this.pushBlockEntities || []).filter((b) => b.missionId === 17 && b.placed).length;
      const activeCount = activeWm + activeGearBlocks;
      const preNodesDone = (this.taskNodeEntities || []).filter(
        (t) => t.missionId === 18 && !t.autoOnHub && t.done
      ).length;
      const preNodesTotal = (this.taskNodeEntities || []).filter(
        (t) => t.missionId === 18 && !t.autoOnHub
      ).length;
      const reqWm = fh.requiresWindmills ?? 3;
      const ready =
        activeCount >= reqWm &&
        preNodesDone >= preNodesTotal &&
        (!fh.requiresFanoos || this.fanoosActive);
      add(
        "festivalHub",
        fh,
        fh.x,
        fh.y,
        92,
        activeCount < reqWm
          ? `Start all ${reqWm} Windmills first (${activeCount}/${reqWm})`
          : preNodesDone < preNodesTotal
          ? `Light all 3 Sky Lamps & ring the Summit Bell first (${preNodesDone}/${preNodesTotal})`
          : fh.requiresFanoos && !this.fanoosActive
          ? `Turn On Lamp [F] to Start Festival!`
          : `[E] Start Grand Festival!`,
        ready ? "Festival" : "Windmill",
        -16
      );
    }

    for (const it of this.missionItemEntities || []) {
      if (!it.collected && it.unlockedByCritter) {
        add("missionItem", it, it.x, it.y, 70, `[E] Take ${it.label}`, "Take", -14);
      }
    }

    for (const l of this.lanternEntities) {
      if (!l.collected && l.unlocked) {
        add("lantern", l, l.x, l.y, 70, `[E] Light Lamp #${l.number}`, "Light Lamp", -14);
      }
    }

    for (const pw of this.pinwheelEntities || []) {
      if (!pw.spinning) {
        add("pinwheel", pw, pw.x, pw.y, 76, `[E] Turn ${pw.label}`, "Turn", -12);
      }
    }

    for (const cb of this.chimeBellEntities || []) {
      add("chimeBell", cb, cb.x, cb.y, 78, `[E] Ring ${cb.label}`, "Ring Bell", -10);
    }

    for (const lv of this.leverEntities || []) {
      if (!lv.pulled) {
        add("lever", lv, lv.x, lv.y, 76, `[E] ${lv.label}`, "Pull Gate", -12);
      }
    }

    for (const sm of this.sunMirrorEntities || []) {
      add("sunMirror", sm, sm.x, sm.y, 76, `[E] Turn ${sm.label}`, "Turn Mirror", -10);
    }

    for (const sv of this.steamValveEntities || []) {
      if (!sv.opened) {
        add("steamValve", sv, sv.x, sv.y, 76, `[E] ${sv.label}`, "Open Tap", -12);
      }
    }

    for (const fd of this.frostDoorEntities || []) {
      if (!fd.melted) {
        add("frostDoor", fd, fd.x, fd.y, 92, fd.label, "Melt Ice", -8, fd.visionRect);
      }
    }

    for (const wp of this.windmillPartEntities || []) {
      if (!wp.active) {
        add("windmillPart", wp, wp.x, wp.y, 82, `[E] ${wp.label}`, "Power", -12);
      }
    }

    for (const sg of this.shortcutEntities || []) {
      add("shortcutGate", sg, sg.x, sg.y, 76, `[E] ${sg.label}`, "Shortcut", -6);
    }

    for (const sm of this.snowmanEntities || []) {
      if (!sm.dressed) {
        add("snowman", sm, sm.x, sm.y, 74, `[E] ${sm.label}`, "Dress", -6);
      }
    }

    for (const sd of this.sundialEntities || []) {
      if (!sd.revealed) {
        add("sundial", sd, sd.x, sd.y, 80, sd.label, "Shine Lamp", -6);
      }
    }

    for (const k of this.keyEntities) {
      if (!k.collected) {
        add("key", k, k.x, k.y, 68, `[E] Take ${k.name}`, "Take Key", -14);
      }
    }

    for (const c of this.clueEntities) {
      if (!c.collected) {
        const prompt = c.requiresFanoos && !this.fanoosActive ? "Turn On Lamp [F] to Read" : "[E] Read Clue";
        add("clue", c, c.x, c.y, 70, prompt, c.requiresFanoos && !this.fanoosActive ? "Use Lamp" : "Read Clue", -10);
      }
    }

    for (const sw of this.secretWallEntities) {
      if (!sw.opened) {
        const prompt = this.fanoosActive ? "[E] Open Hidden Path" : "Shine Lamp [F] on Wall";
        add("secretWall", sw, sw.x, sw.y, 95, prompt, this.fanoosActive ? "Open Path" : "Shine Lamp", -6, sw.visionRect);
      }
    }

    for (const d of this.doorEntities) {
      if (!d.opened) {
        const prompt =
          d.kind === "key_door" && this.inventoryKeys.has(d.requiresKeyId)
            ? `[E] Unlock (${d.keyName})`
            : `[E] ${d.label}`;
        add("door", d, d.x, d.y, 88, prompt, d.kind === "key_door" && this.inventoryKeys.has(d.requiresKeyId) ? "Unlock" : "Check Door", -8, d.visionRect);
      }
    }

    for (const rp of this.regionPortalEntities || []) {
      const open = this.isPortalUnlocked(rp);
      add(
        "regionPortal",
        rp,
        rp.x,
        rp.y,
        82,
        open ? `[E] Travel: ${rp.label}` : `Finish Mission ${rp.unlockMissionRequired} to open ${rp.label}`,
        open ? "Travel" : "Locked",
        -4
      );
    }

    for (const g of this.guardEntities || []) {
      if (g.role === "helpful" || g.role === "concerned" || g.role === "social") {
        const label =
          g.name ||
          (g.role === "helpful" ? "Watch Guard" : g.role === "social" ? "Neighbor" : "Safety Guard");
        add("guardNpc", g, g.x, g.y, 82, `[E] Talk to ${label}`, "Talk", -10);
      }
    }

    for (const n of this.npcEntities) {
      add("npc", n, n.sprite.x, n.sprite.y, 80, `[E] Talk to ${n.name}`, "Talk", -8);
    }

    for (const ch of this.chestEntities) {
      if (!ch.opened) {
        add("chest", ch, ch.x, ch.y, 70, `[E] Open ${ch.label}`, "Open Chest", -8);
      }
    }

    for (const sg of this.signpostEntities || []) {
      add("signpost", sg, sg.x, sg.y, 70, "[E] Read Sign", "Read Sign", 6);
    }

    if (!this.ridingBicycle) {
      for (const bk of this.bicycleEntities || []) {
        add("bicycle", bk, bk.x, bk.y, 70, `[E] Ride ${bk.label}`, "Ride Bike", 4);
      }
    }

    if (candidates.length > 0) {
      candidates.sort((a, b) => a.score - b.score);
      return candidates[0];
    }

    if (this.ridingBicycle) {
      return {
        kind: "dismount",
        entity: this.ridingBicycle,
        tx: px,
        ty: py,
        dist: 0,
        score: 99,
        prompt: "[E] Stop Bicycle",
        verb: "Stop Bike",
      };
    }

    return null;
  }

  tryInteract() {
    const best = this.getBestInteractable();
    if (!best) return;

    if (best.kind === "taskNode") {
      this.activateTaskNode(best.entity);
      return;
    }

    if (best.kind === "snareTrap") {
      const st = best.entity;
      st.disarmed = true;
      if (st.id) this.completeObjective(`trap:${st.id}`);
      this.markMissionProgress();
      st.sprite.setTexture(this.resolveTexture("snare_trap_disarmed", "crate"));
      st.sprite.setAlpha(0.7);
      soundFX.playSwitch(true);
      this.showToast("Trap stopped safely!");
      if (st.missionId) this.evaluateMissionCompletion(st.missionId);
      this.saveCheckpointState();
      this.pushHudUpdate(true);
      return;
    }

    if (best.kind === "escortNpc") {
      const es = best.entity;
      es.following = !es.following;
      soundFX.playSwitch(es.following);
      this.showToast(es.following ? `${es.label || "Elder"} is following close behind.` : `${es.label || "Elder"} waiting safely in cover.`);
      this.pushHudUpdate(true);
      return;
    }

    if (best.kind === "pushBlock") {
      this.resetPushBlock(best.entity);
      return;
    }

    if (best.kind === "delivery") {
      this.completeDeliveryTarget(best.entity);
      return;
    }

    if (best.kind === "festivalHub") {
      const fh = best.entity;
      const activeWm = this.windmillPartEntities.filter((w) => w.active).length;
      const activeGearBlocks = (this.pushBlockEntities || []).filter((b) => b.missionId === 17 && b.placed).length;
      const activeCount = activeWm + activeGearBlocks;
      const reqWm = fh.requiresWindmills ?? 3;
      if (activeCount < reqWm) {
        this.showToast(`Start all ${reqWm} Courtyard Windmills first (${activeCount}/${reqWm})!`);
        return;
      }
      const preNodesDone = (this.taskNodeEntities || []).filter(
        (t) => t.missionId === 18 && !t.autoOnHub && t.done
      ).length;
      const preNodesTotal = (this.taskNodeEntities || []).filter(
        (t) => t.missionId === 18 && !t.autoOnHub
      ).length;
      if (preNodesDone < preNodesTotal) {
        this.showToast(`Light all 3 Summit Sky Lamps and ring the Summit Bell first (${preNodesDone}/${preNodesTotal})!`);
        return;
      }
      if (fh.requiresFanoos && !this.fanoosActive) {
        this.showToast("Turn on your Lamp [F] to light the Grand Windmill!");
        return;
      }
      fh.triggered = true;
      soundFX.playFirework();
      this.freeRoamFestival = true;
      // Cinematically ignite all Summit Sky Lamps together!
      for (const tn of this.taskNodeEntities || []) {
        if (tn.missionId === 18 && tn.autoOnHub && !tn.done) {
          tn.done = true;
          if (tn.doneTexture) tn.sprite.setTexture(this.resolveTexture(tn.doneTexture, "star_beacon_lit"));
          tn.ring.setFillStyle(0xffe59e, 0.45);
        }
      }
      for (let i = 0; i < 8; i++) {
        const sl = this.add
          .image(fh.x + (i - 3.5) * 44, fh.y + 40, this.resolveTexture("sky_lantern", "brass_lantern_item"))
          .setDepth(60);
        this.tweens.add({
          targets: sl,
          y: fh.y - 260,
          alpha: 0,
          duration: 2400 + i * 180,
          ease: "Sine.easeOut",
          onComplete: () => sl.destroy(),
        });
      }
      if (fh.rewardLanternId) this.unlockAndAwardLantern(fh.rewardLanternId);
      if (!this.triggeredEvents.has("festival_finale")) {
        this.triggeredEvents.add("festival_finale");
        this.emitConversation("festival_finale");
      }
      this.sessionCompletedMissions.add(18);
      this.tryCompleteMission(18);
      return;
    }

    if (best.kind === "missionItem") {
      this.collectMissionItem(best.entity);
      return;
    }

    if (best.kind === "lantern") {
      const l = best.entity;
      this.unlockAndAwardLantern(l.id);
      this.showToast(`Lit Lamp #${l.number}: ${l.name}!`);
      this.saveCheckpointState();
      this.pushHudUpdate(true);
      return;
    }

    if (best.kind === "pinwheel") {
      const pw = best.entity;
      pw.spinning = true;
      soundFX.playPinwheel();
      this.showToast(`${pw.label} spinning! Follow the wind rings north to the Watermill!`);
      this.evaluateMissionCompletion(pw.missionId);
      this.pushHudUpdate(true);
      return;
    }

    if (best.kind === "chimeBell") {
      this.ringChimeBell(best.entity);
      return;
    }

    if (best.kind === "lever") {
      const lv = best.entity;
      if (lv.requiresTaskId && !this.completedObjectives.has(lv.requiresTaskId)) {
        soundFX.playDoor(true);
        this.showToast(lv.missingTaskMsg || "Help the stranded boat first before pulling the canal gate!");
        return;
      }
      lv.pulled = true;
      if (lv.id) this.completeObjective(`lever:${lv.id}`);
      lv.sprite.setTint(0x9de6b5);
      soundFX.playSwitch(true);
      const br = this.bridgeEntities.find((b) => b.id === lv.unlocksBridge);
      const allBridgeLeversDone = (this.leverEntities || [])
        .filter((x) => x.unlocksBridge === lv.unlocksBridge)
        .every((x) => x.pulled);
      if (br && allBridgeLeversDone) {
        br.active = true;
        br.sprite.setVisible(true);
        br.border.setVisible(true);
      }
      this.showToast(`${lv.label} pulled!`);
      this.saveCheckpointState();
      if (lv.missionId) this.evaluateMissionCompletion(lv.missionId);
      this.pushHudUpdate(true);
      return;
    }

    if (best.kind === "sunMirror") {
      this.rotateSunMirror(best.entity);
      return;
    }

    if (best.kind === "steamValve") {
      const sv = best.entity;
      sv.opened = true;
      if (sv.id) this.completeObjective(`valve:${sv.id}`);
      sv.sprite.setTint(0x9de6b5);
      soundFX.playSteamHiss();
      this.showToast(`${sv.label} opened! Warm steam is rising toward the cave!`);
      this.saveCheckpointState();
      if (sv.missionId) this.evaluateMissionCompletion(sv.missionId);
      this.pushHudUpdate(true);
      return;
    }

    if (best.kind === "frostDoor") {
      const fd = best.entity;
      const valvesOpen = (this.steamValveEntities || []).filter((v) => v.opened).length;
      if (valvesOpen < (fd.requiresValves || 2)) {
        this.showToast(`Open the Hot-Water Tap first (${valvesOpen}/${fd.requiresValves || 2})!`);
        return;
      }
      if (!this.fanoosActive) {
        this.showToast("Turn on your Lamp [F] to melt the frozen door!");
        return;
      }
      this.meltFrostDoor(fd);
      return;
    }

    if (best.kind === "windmillPart") {
      const wp = best.entity;
      if (wp.kind === "fanoos_brazier" && !this.fanoosActive) {
        this.showToast("Turn on your Lamp [F] to light this Lamp Post!");
        return;
      }
      this.activateWindmillPart(wp);
      return;
    }

    if (best.kind === "shortcutGate") {
      const sg = best.entity;
      sg.unlocked = true;
      this.unlockedShortcuts.add(sg.id);
      sg.sprite.setTint(0x9de6b5);
      if (sg.optionalChallengeId) this.completeOptionalChallenge(sg.optionalChallengeId);
      soundFX.playGrapple();
      this.player.setPosition(sg.targetX, sg.targetY);
      this.lastSafeDryPos = { x: sg.targetX, y: sg.targetY };
      this.miko?.setPosition(sg.targetX - 32, sg.targetY + 14);
      this.showToast("Vine Shortcut Opened!");
      return;
    }

    if (best.kind === "snowman") {
      const sm = best.entity;
      sm.dressed = true;
      sm.scarfOverlay.setVisible(true);
      soundFX.playRescue();
      if (sm.optionalChallengeId) this.completeOptionalChallenge(sm.optionalChallengeId);
      return;
    }

    if (best.kind === "sundial") {
      if (!this.fanoosActive) {
        this.showToast("Turn on your Lamp [F] near the stone!");
        return;
      }
      const sd = best.entity;
      sd.revealed = true;
      sd.ring.setFillStyle(0xffe59e, 0.55);
      soundFX.playSecretReveal();
      if (sd.optionalChallengeId) this.completeOptionalChallenge(sd.optionalChallengeId);
      return;
    }

    if (best.kind === "key") {
      const k = best.entity;
      k.collected = true;
      k.sprite.setVisible(false);
      this.inventoryKeys.add(k.id);
      soundFX.playClue();
      this.showToast(`Key found: ${k.name}!`);
      this.saveCheckpointState();
      this.pushHudUpdate(true);
      return;
    }

    if (best.kind === "clue") {
      const c = best.entity;
      if (c.requiresFanoos && !this.fanoosActive) {
        this.showToast("Turn on your Lamp [F] to see this hidden clue!");
        return;
      }
      c.collected = true;
      c.sprite.setAlpha(0.32);
      this.collectedClues.add(c.id);
      soundFX.playClue();
      this.unlockAchievement("first_clue");
      if (c.requiresFanoos) this.unlockAchievement("fanoos_seeker");
      const meta = CLUES.find((x) => x.id === c.id);
      this.showToast(`Clue Saved: ${meta?.title || "Clue"}`);
      this.saveCheckpointState();
      this.pushHudUpdate(true);
      return;
    }

    if (best.kind === "secretWall") {
      const sw = best.entity;
      if (!this.fanoosActive) {
        this.showToast("Shine your Lamp [F] on the cracked wall!");
        return;
      }
      this.openSecretWall(sw);
      this.pushHudUpdate(true);
      return;
    }

    if (best.kind === "door") {
      const d = best.entity;
      if (d.kind === "key_door") {
        if (!this.inventoryKeys.has(d.requiresKeyId)) {
          soundFX.playDoor(true);
          this.showToast(`Locked — Needs ${d.keyName || d.label}.${d.missingKeyHint ? ` ${d.missingKeyHint}` : ""}`);
          return;
        }
        this.openDoor(d);
        return;
      }
      if (d.kind === "vent_door") {
        soundFX.playDoor(true);
        this.showToast(d.missingKeyHint || "Pull the Roof Window Handle [E] inside Lookout Hut to unlock this door!");
        return;
      }
      if (d.kind === "mirror_door") {
        soundFX.playDoor(true);
        this.showToast("Turn all 3 Courtyard Mirrors so sunlight meets in the middle!");
        return;
      }
      this.openDoor(d);
      return;
    }

    if (best.kind === "regionPortal") {
      const rp = best.entity;
      if (!this.isPortalUnlocked(rp)) {
        soundFX.playDoor(true);
        this.showToast(`Complete Mission ${rp.unlockMissionRequired} to open ${rp.label}!`);
        return;
      }
      this.isPortalTransition = true;
      this.player.body.setVelocity(0, 0);
      soundFX.playDoor(false);
      this.discoveredRegions.add(rp.targetLevelId);
      this.saveCheckpointState();
      this.callbacks.onRegionTransition?.({
        targetLevelId: rp.targetLevelId,
        targetSpawn: rp.targetSpawn,
        portalId: rp.id,
        label: rp.label,
      });
      return;
    }

    if (best.kind === "guardNpc") {
      this.interactWithGuard(best.entity);
      return;
    }

    if (best.kind === "npc") {
      this.interactWithNpc(best.entity);
      return;
    }

    if (best.kind === "signpost") {
      soundFX.playDoor(false);
      this.showToast(best.entity.text);
      return;
    }

    if (best.kind === "chest") {
      const ch = best.entity;
      ch.opened = true;
      ch.sprite.setAlpha(0.5);
      this.coins += ch.coins;
      this.missionCoinsEarned += ch.coins;
      this.recordReward(ch.id, ch.label, ch.coins);
      soundFX.playChestOpen();
      this.showToast(`Opened ${ch.label}! +${ch.coins} Coins`);
      if (this.coins >= 150) this.unlockAchievement("coin_hunter");
      this.saveCheckpointState();
      this.pushHudUpdate(true);
      return;
    }

    if (best.kind === "dismount") {
      this.dismountBicycle(false);
      return;
    }

    if (best.kind === "bicycle") {
      this.mountBicycle(best.entity);
    }
  }

  openDoor(d) {
    if (d.opened) return;
    d.opened = true;
    this.openedDoors.add(d.id);
    soundFX.playDoor(false);
    if (d.collider) d.collider.destroy();
    if (d.visionRect) {
      const idx = this.visionBlockerRects.indexOf(d.visionRect);
      if (idx !== -1) this.visionBlockerRects.splice(idx, 1);
    }
    if (d.sprite) {
      this.tweens.add({
        targets: d.sprite,
        alpha: 0,
        scaleY: 0.2,
        duration: 280,
        onComplete: () => d.sprite?.setVisible(false),
      });
    }
    this.showToast(d.keyName ? `Door unlocked with ${d.keyName}!` : "Door unlocked!");
    this.saveCheckpointState();
    this.pushHudUpdate(true);
  }

  interactWithNpc(n) {
    if (n.dialogueText) {
      const speaker = n.name.split(" · ")[0] || n.name;
      this.callbacks.onConversation?.({
        id: `npc_${n.id}`,
        lines: [{ speaker, mood: n.mood || "warm", text: n.dialogueText }],
      });
      return;
    }
    if (n.dialogueKey) {
      this.emitConversation(n.dialogueKey);
    }
  }

  interactWithGuard(g) {
    if (!g) return;
    if ((g.role === "concerned" || g.role === "social") && !g.resolved) {
      const hasItem = !g.requiresItem || this.collectedMissionItems?.has(g.requiresItem);
      const hasTask = !g.requiresTaskId || this.completedObjectives?.has(g.requiresTaskId);
      const hasClue = !g.requiresClueId || this.collectedClues?.has(g.requiresClueId);
      const canResolve = g.resolveByTalk || (hasItem && hasTask && hasClue);

      if (canResolve) {
        g.resolved = true;
        if (g.id) {
          this.completeObjective(`guard:${g.id}`);
        }
        if (g.grantsObjectiveId) {
          this.completeObjective(g.grantsObjectiveId);
        }
        if (g.grantsKeyId) {
          this.inventoryKeys.add(g.grantsKeyId);
        }
        if (g.moveAfterResolveX != null && g.moveAfterResolveY != null) {
          g.homeX = g.moveAfterResolveX;
          g.homeY = g.moveAfterResolveY;
        }
        this.showCharacterEmote(g.sprite, "relieved");
        soundFX.playCheckpoint();
        if (g.resolvedDialogueKey) {
          this.emitConversation(g.resolvedDialogueKey);
        } else {
          this.callbacks.onConversation?.({
            id: `guard_ok_${g.id}`,
            lines: [
              {
                speaker: g.name || (g.role === "social" ? "Neighbor" : "Safety Guard"),
                mood: "relieved",
                text: g.resolvedText || "Thank you for showing me! Please go right through and stay safe!",
              },
            ],
          });
        }
        this.saveCheckpointState();
        this.pushHudUpdate(true);
        return;
      }

      this.showCharacterEmote(g.sprite, "worried");
      if (g.blockedDialogueKey) {
        this.emitConversation(g.blockedDialogueKey);
      } else {
        this.callbacks.onConversation?.({
          id: `guard_warn_${g.id}`,
          lines: [
            {
              speaker: g.name || (g.role === "social" ? "Neighbor" : "Safety Guard"),
              mood: "worried",
              text:
                g.blockedText ||
                "Hold on! Please check the area or bring proof first!",
            },
          ],
        });
      }
      return;
    }

    this.showCharacterEmote(g.sprite, g.mood || "warm");
    if (g.dialogueKey) {
      this.emitConversation(g.dialogueKey);
      return;
    }
    this.callbacks.onConversation?.({
      id: `guard_${g.id}`,
      lines: [
        {
          speaker: g.name || "Watch Guard",
          mood: g.mood || "warm",
          text:
            (g.resolved && g.resolvedText) ||
            g.dialogueText ||
            "Stay safe out there, Burka Avenger!",
        },
      ],
    });
  }

  handleConversationEnded() {
    // Kept for clean hook parity with GameView
  }

  markMissionProgress() {
    this.lastProgressAt = this.time?.now || 0;
    this.autoNudgeCount = 0;
    this.hintCycleIndex = 0;
  }

  getDynamicHintCandidates() {
    const target = this.getCurrentObjectiveTarget();
    const list = [];
    if (target?.label) {
      list.push(`Next step: go to ${target.label} (follow the yellow arrow!).`);
    }
    if (this.missionMeta?.choiceTip) {
      list.push(this.missionMeta.choiceTip);
    }
    if (this.missionMeta?.hintText) {
      list.push(this.missionMeta.hintText);
    }
    if (this.usesAirGauge) {
      list.push("Stay in clear air above the smoke, and press [E] to warn hikers!");
    } else if (this.usesWarmthGauge) {
      list.push("Warm up at campfires, stay off thin ice, and hide behind rocks in strong wind!");
    } else if ((this.snareTrapEntities || []).some((s) => !s.disarmed && !s.sprung)) {
      list.push("Walk near a metal trap and press [E] to stop it safely, or hold [Shift] to sneak!");
    }
    if (!list.length) {
      list.push("Follow the yellow arrow, press [E] to use things, [F] for your lamp, or [Q] for a pebble!");
    }
    return list;
  }

  updateProgressiveHelpAndMikoReactions() {
    if (!this.sceneReady || !this.player || this.hasFailed || this.isFinishing) return;
    const now = this.time?.now || 0;
    const px = this.player.x;
    const py = this.player.y;

    // 1. Companion Miko reactive danger alerts (strictly disabled in Solo Mode)
    if (this.companionMode === "companion" && now - (this.lastMikoReactionAt || 0) >= 6200) {
      let reaction = "";
      const nearTrap = (this.snareTrapEntities || []).find(
        (s) => !s.disarmed && !s.sprung && Phaser.Math.Distance.Between(px, py, s.x, s.y) <= 115
      );
      const nearBoar = (this.boarEntities || []).find(
        (b) => !b.distracted && (b.state === "pawing" || b.state === "charging") && Phaser.Math.Distance.Between(px, py, b.x, b.y) <= 185
      );
      const nearWire = (this.electricPuddleEntities || []).find(
        (e) => e.live && Phaser.Math.Distance.Between(px, py, e.x, e.y) <= 135
      );
      const nearThinIce = (this.thinIceEntities || []).find(
        (t) => t.state === "cracking" && Phaser.Math.Distance.Between(px, py, t.x, t.y) <= 125
      );
      const nearChaseGuard = (this.guardEntities || []).find(
        (g) => g.state === "chase" && Phaser.Math.Distance.Between(px, py, g.x, g.y) <= 165
      );

      if (nearWire) reaction = "Zappy water ahead! Turn off the power switch first!";
      else if (nearThinIce) reaction = "Thin ice! Step back onto solid snow!";
      else if (nearBoar) reaction = "Look out, boar! Step aside or toss a pebble [Q]!";
      else if (nearTrap) reaction = "Careful! Trap ahead — press [E] to stop it!";
      else if (nearChaseGuard) reaction = "Uh-oh! Hide in a bush [Shift] or run!";
      else if (this.usesAirGauge && this.airLevel < 38) reaction = "Too smoky here! Get back to fresh air!";
      else if (this.usesWarmthGauge && this.warmthLevel < 38) reaction = "Brrr! Let's get warm by a fire!";

      if (reaction) {
        this.showMikoReaction(reaction);
      }
    }

    // 2. Progressive Help System (Early M1-M6: helpful; Mid M7-M12: less; Late M13-M18: only on genuine struggle)
    const mId = this.missionId || 1;
    const isEarly = mId <= 6;
    const isMid = mId >= 7 && mId <= 12;
    const diffMult = this.difficultyId === "easy" ? 0.78 : this.difficultyId === "hard" ? 1.3 : 1.0;

    const stuckThresholdMs = (isEarly ? 26000 : isMid ? 42000 : 58000) * diffMult;
    const maxAutoNudges = isEarly ? 3 : isMid ? 2 : 1;
    const idleSinceProgress = now - (this.lastProgressAt || 0);
    const struggling = this.deaths > 0 || this.damageTakenCount >= 2;

    if (
      this.autoNudgeCount < maxAutoNudges &&
      now - (this.lastAutoNudgeAt || 0) >= 24000 &&
      (idleSinceProgress >= stuckThresholdMs || (!isEarly && struggling && idleSinceProgress >= 22000))
    ) {
      this.autoNudgeCount += 1;
      this.lastAutoNudgeAt = now;
      const hints = this.getDynamicHintCandidates();
      const tip = hints[(this.autoNudgeCount - 1) % hints.length];
      if (this.companionMode === "companion") {
        this.showMikoReaction(tip);
      } else {
        this.showToast(`Tip: ${tip}`);
      }
    }
  }

  requestMikoHint() {
    const candidates = this.getDynamicHintCandidates();
    let text = candidates[this.hintCycleIndex % candidates.length];
    if (candidates.length > 1 && text === this.lastHintText) {
      this.hintCycleIndex += 1;
      text = candidates[this.hintCycleIndex % candidates.length];
    }
    this.hintCycleIndex += 1;
    this.lastHintText = text;

    if (this.companionMode === "solo") {
      this.callbacks.onConversation?.({
        id: `hint_${Date.now()}`,
        lines: [{ speaker: "Burka Avenger", mood: "composed", text: `Note: ${text}` }],
      });
      return;
    }
    this.miko.play("miko_wave", true);
    this.callbacks.onConversation?.({
      id: `hint_${Date.now()}`,
      lines: [{ speaker: "Miko", mood: "playful", text }],
    });
  }

  updateSoundRipples(dt) {
    this.fxGfx.clear();
    for (let i = this.soundRipples.length - 1; i >= 0; i--) {
      const rp = this.soundRipples[i];
      rp.r += 220 * dt;
      rp.alpha -= 1.3 * dt;
      if (rp.alpha <= 0 || rp.r >= rp.maxR) {
        this.soundRipples.splice(i, 1);
      } else {
        this.fxGfx.lineStyle(2.5, rp.color, rp.alpha);
        this.fxGfx.strokeCircle(rp.x, rp.y, rp.r);
      }
    }
    for (let i = this.dustPuffs.length - 1; i >= 0; i--) {
      const dp = this.dustPuffs[i];
      dp.r += 16 * dt;
      dp.alpha -= 1.5 * dt;
      if (dp.alpha <= 0) {
        this.dustPuffs.splice(i, 1);
      } else {
        this.fxGfx.fillStyle(dp.color, dp.alpha);
        this.fxGfx.fillCircle(dp.x, dp.y, dp.r);
      }
    }
  }

  updateInteractionPrompt() {
    const best = this.getBestInteractable();
    this.bestInteractable = best;

    let prompt = best ? best.prompt : "";
    let tx = best ? best.tx : this.player.x;
    let ty = best ? best.ty - 30 : this.player.y - 38;

    if (!best) {
      for (const g of this.grappleEntities) {
        const d1 = Phaser.Math.Distance.Between(this.player.x, this.player.y, g.x, g.y);
        const d2 = g.bidirectional
          ? Phaser.Math.Distance.Between(this.player.x, this.player.y, g.targetX, g.targetY)
          : 9999;
        if (d1 <= 95 || d2 <= 95) {
          prompt = `[Q] ${g.label}`;
          tx = d1 <= 95 ? g.x : g.targetX;
          ty = (d1 <= 95 ? g.y : g.targetY) - 28;
          break;
        }
      }
    }

    if (prompt) {
      this.promptText.setText(prompt).setPosition(tx, ty).setVisible(true);
    } else {
      this.promptText.setVisible(false);
    }
  }

  triggerWorldConsequencesForMission(mId) {
    let anyChanged = false;
    for (const we of this.worldEffectEntities || []) {
      if (we.missionId !== mId || we.applied) continue;
      we.applied = true;
      anyChanged = true;
      we.sprite.setTexture(this.resolveTexture(we.afterTex, "bloom_garden"));
      we.sprite.setVisible(true).setScale(0.6);
      this.tweens.add({
        targets: we.sprite,
        scale: 1,
        duration: 420,
        ease: "Back.easeOut",
      });
      if (we.glow) we.glow.setAlpha(0.26);
      this.soundRipples.push({ x: we.x, y: we.y, r: 10, maxR: 130, alpha: 0.9, color: 0xffe59e });
    }
    // Calm mango/snowball hazards immediately when their mission completes!
    if (mId === 9 || mId === 15) {
      this.rollingSpawns = [];
      for (const r of this.activeRollers || []) r.sprite?.destroy();
      this.activeRollers = [];
      this.rollingLaneGfx?.clear();
    }
    if (anyChanged) {
      soundFX.playBloomFanfare();
    }
  }

  tryCompleteMission(completedMissionId = this.missionId) {
    if (this.isFinishing || this.hasFailed) return;
    const mId = Number(completedMissionId) || this.missionId;

    this.isFinishing = true;
    this.player.body.setVelocity(0, 0);
    this.player.play("hero_celebrate", true);
    soundFX.setMusicState("victory");
    soundFX.playMissionComplete();

    // Guaranteed celebratory coin bonus scaled cleanly per region (+50 in L1 up to +120 finale)
    const tierBonus = 50 + Math.floor((mId - 1) / 3) * 10 + (mId === 18 ? 20 : 0);
    this.coins += tierBonus;
    this.missionCoinsEarned += tierBonus;
    this.recordReward(`mission_clear_m${mId}`, `Mission ${mId}: ${this.missionMeta?.title || "Complete"}`, tierBonus);
    if (this.coins >= 150) this.unlockAchievement("coin_hunter");

    // Visible world consequence transformation & confetti burst
    this.triggerWorldConsequencesForMission(mId);
    const confettiColors = [0xffe59e, 0xc56b4b, 0x3e7180, 0x8ad66b, 0xf06478];
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12;
      const dot = this.add.circle(this.player.x, this.player.y - 12, 4.5, confettiColors[i % confettiColors.length]).setDepth(70);
      this.tweens.add({
        targets: dot,
        x: this.player.x + Math.cos(ang) * (54 + (i % 3) * 18),
        y: this.player.y - 18 + Math.sin(ang) * (42 + (i % 3) * 14),
        alpha: 0,
        duration: 720,
        ease: "Cubic.easeOut",
        onComplete: () => dot.destroy(),
      });
    }

    this.completedMissions.add(mId);
    if (this.damageTakenCount === 0) this.unlockAchievement("shadow_walker");

    // Region complete check (all 3 missions of this level)
    if (this.levelMissions.every((m) => this.completedMissions.has(m.id))) {
      this.unlockAchievement("merchant_rescued");
    }

    const grantedUpgrade = UPGRADES.find((u) => u.unlockedByMission === mId);
    if (grantedUpgrade) {
      this.unlockedUpgrades.add(grantedUpgrade.id);
    }

    if (mId === 18) {
      this.freeRoamFestival = true;
      this.unlockAchievement("all_lanterns_restored");
    }

    // Also unlock next level discovery when finishing a region finale (3, 6, 9, 12, 15)
    if (mId % 3 === 0 && mId < 18) {
      const nextLevel = Math.min(6, Math.floor(mId / 3) + 1);
      this.discoveredRegions.add(nextLevel);
    }

    let rescueKeyAwarded = 0;
    const milestoneKeyReward = getRescueKeyRewardForMission(mId);
    const milestoneClaimKey = `mission:${mId}`;
    if (milestoneKeyReward && !this.claimedRescueKeyRewards.has(milestoneClaimKey)) {
      this.claimedRescueKeyRewards.add(milestoneClaimKey);
      const addKeys = milestoneKeyReward.keys || 1;
      this.rescueKeys = Math.min(99, (this.rescueKeys || 0) + addKeys);
      rescueKeyAwarded += addKeys;
    }

    this.pushHudUpdate(true);

    this.time.delayedCall(850, () => {
      this.callbacks.onMissionComplete?.({
        missionId: mId,
        levelId: this.levelCfg.levelId,
        companionMode: this.companionMode,
        elapsedSeconds: Math.max(1, Math.round(this.missionActiveMs / 1000)),
        livesRemaining: this.lives,
        maxLives: this.maxLives,
        noDamageTaken: this.damageTakenCount === 0,
        canSwim: this.canSwim,
        caughtCount: this.caughtThisMission,
        coins: this.coins,
        missionCoinsEarned: this.missionCoinsEarned,
        collectedCoins: Array.from(this.collectedCoinsSet),
        rewardHistory: this.rewardHistory,
        collectedClues: Array.from(this.collectedClues),
        collectedFragments: Array.from(this.collectedFragments),
        recoveredLanterns: Array.from(this.recoveredLanterns),
        discoveredRegions: Array.from(this.discoveredRegions),
        completedOptionalChallenges: Array.from(this.completedOptionalChallenges),
        unlockedShortcuts: Array.from(this.unlockedShortcuts),
        freeRoamFestival: this.freeRoamFestival,
        unlockedUpgrades: Array.from(this.unlockedUpgrades),
        unlockedAchievements: Array.from(this.unlockedAchievements),
        claimedAchievementRewards: Array.from(this.claimedAchievementRewards),
        rescueKeys: this.rescueKeys || 0,
        rescueKeyAwarded,
        claimedRescueKeyRewards: Array.from(this.claimedRescueKeyRewards || []),
        hintBoosts: Array.from(this.hintBoosts || []),
        inventoryKeys: Array.from(this.inventoryKeys),
        openedDoors: Array.from(this.openedDoors),
        switchesSolved: Array.from(this.switchesSolved),
        completedObjectives: Array.from(this.completedObjectives),
        skippedObstacles: Array.from(this.skippedObstacles || []),
        revealedSecrets: Array.from(this.revealedSecrets || []),
        collectedMissionItems: Array.from(this.collectedMissionItems || []),
        grantedUpgrade: grantedUpgrade || null,
      });
    });
  }

  completeObjective(objId) {
    if (objId) {
      this.completedObjectives.add(objId);
      this.markMissionProgress();
    }
  }

  recordReward(id, title, coins) {
    if (this.rewardHistory.some((r) => r.id === id)) return;
    this.rewardHistory.push({ id, title, coins, missionId: this.missionId });
  }

  unlockAchievement(achId) {
    const alreadyUnlocked = this.unlockedAchievements.has(achId);
    const alreadyClaimedReward = this.claimedAchievementRewards.has(achId);
    const achKeyDef = getRescueKeyRewardForAchievement(achId);
    const achKeyClaimId = `ach:${achId}`;
    const alreadyClaimedKey = !achKeyDef || this.claimedRescueKeyRewards.has(achKeyClaimId);
    if (alreadyUnlocked && alreadyClaimedReward && alreadyClaimedKey) return;

    this.unlockedAchievements.add(achId);
    let rewardApplied = false;
    let heartsHealed = 0;
    let upgradedMax = false;
    let rescueKeyAwarded = 0;
    const reward = getAchievementHealthReward(achId);

    if (achKeyDef && !this.claimedRescueKeyRewards.has(achKeyClaimId)) {
      this.claimedRescueKeyRewards.add(achKeyClaimId);
      const addKeys = achKeyDef.keys || 1;
      this.rescueKeys = Math.min(99, (this.rescueKeys || 0) + addKeys);
      rescueKeyAwarded += addKeys;
      rewardApplied = true;
    }

    if (reward && !alreadyClaimedReward) {
      this.claimedAchievementRewards.add(achId);
      rewardApplied = true;
      const prevMax = this.maxLives;
      const prevLives = this.lives;
      if (reward.permanentMaxBonus) {
        this.maxLives = Math.min(
          6,
          Math.max(
            this.maxLives,
            computeMaxLivesForProgress({
              levelId: this.levelId,
              completedMissions: Array.from(this.completedMissions),
              freeRoamFestival: this.freeRoamFestival,
              unlockedAchievements: Array.from(this.unlockedAchievements),
              claimedAchievementRewards: Array.from(this.claimedAchievementRewards),
            })
          )
        );
        if (this.maxLives > prevMax) upgradedMax = true;
      }
      if (reward.fullRefill) {
        this.lives = this.maxLives;
      } else if (reward.healAmount > 0) {
        this.lives = Math.min(this.maxLives, this.lives + reward.healAmount);
      }
      heartsHealed = Math.max(0, this.lives - prevLives);
      if (heartsHealed > 0 || upgradedMax) {
        soundFX.playHeal?.();
        if (this.player) {
          const popText = upgradedMax
            ? `+1 Max ♥ (${this.lives}/${this.maxLives})`
            : `+${heartsHealed} ♥`;
          const healPop = this.add
            .text(this.player.x, this.player.y - 30, popText, {
              fontFamily: "Plus Jakarta Sans, sans-serif",
              fontSize: "14px",
              fontStyle: "bold",
              color: "#9DE6B5",
              stroke: "#141E30",
              strokeThickness: 3,
            })
            .setOrigin(0.5)
            .setDepth(86);
          this.tweens.add({
            targets: healPop,
            y: this.player.y - 58,
            alpha: 0,
            duration: 880,
            ease: "Quad.easeOut",
            onComplete: () => healPop.destroy(),
          });
        }
      }
    }

    if (rewardApplied) {
      this.pushHudUpdate(true);
      this.saveCheckpointState();
    }

    if (!alreadyUnlocked) {
      this.callbacks.onAchievementUnlocked?.({
        id: achId,
        rewardApplied,
        heartsHealed,
        upgradedMax,
        rescueKeyAwarded,
        rescueKeys: this.rescueKeys || 0,
        rewardLabel: reward?.toastLabel || achKeyDef?.label || "",
      });
    }
  }

  showCharacterEmote(targetSprite, mood = "warm") {
    if (!targetSprite) return;
    const m = String(mood || "warm").toLowerCase();
    const isHero = targetSprite === this.player;
    const badgeMap = {
      crying: "💧",
      sad: "💧",
      happy: "✨",
      laughing: "😄",
      excited: "🌟",
      angry: "💢",
      fear: "💦",
      worried: "😟",
      surprised: "❗",
      relieved: "💛",
      warm: "💛",
      confident: "⭐",
      determined: "✨",
    };
    const symbol = badgeMap[m] || "✨";
    if (isHero) {
      const animMap = {
        crying: "hero_sad",
        sad: "hero_sad",
        laughing: "hero_laugh",
        happy: "hero_laugh",
        angry: "hero_angry",
        fear: "hero_fear",
        worried: "hero_fear",
        surprised: "hero_fear",
        excited: "hero_wave",
      };
      if (animMap[m]) {
        this.activeEmoteMood = animMap[m];
        this.activeEmoteUntil = (this.time?.now || 0) + 1200;
      }
    } else if (targetSprite === this.miko) {
      this.miko?.play("miko_wave", true);
    }

    const pop = this.add
      .text(targetSprite.x, targetSprite.y - 34, symbol, {
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: "16px",
      })
      .setOrigin(0.5)
      .setDepth(86);
    this.tweens.add({
      targets: pop,
      y: targetSprite.y - 58,
      alpha: 0,
      duration: 1050,
      ease: "Sine.easeOut",
      onComplete: () => pop.destroy(),
    });
  }

  onDialogueLineChanged(line) {
    if (!line || !this.sceneReady) return;
    const speaker = String(line.speaker || "");
    const mood = line.mood || "warm";
    if (speaker === "Burka Avenger" || speaker === "Heroine") {
      this.showCharacterEmote(this.player, mood);
      return;
    }
    if (speaker === "Miko") {
      if (this.companionMode === "companion") {
        this.showCharacterEmote(this.miko, mood);
      }
      return;
    }
    const baseName = speaker.split(" · ")[0].trim().toLowerCase();
    const npcMatch = (this.npcEntities || []).find((n) => {
      const nName = String(n.name || "").split(" · ")[0].trim().toLowerCase();
      return nName && (nName === baseName || nName.includes(baseName) || baseName.includes(nName));
    });
    if (npcMatch?.sprite) {
      this.showCharacterEmote(npcMatch.sprite, mood);
      this.tweens.add({
        targets: npcMatch.sprite,
        y: npcMatch.sprite.y - 6,
        duration: 150,
        yoyo: true,
        ease: "Sine.easeOut",
      });
      return;
    }
    const guardMatch = (this.guardEntities || []).find((g) => {
      const gName = String(g.name || "").toLowerCase();
      return gName && (gName === baseName || gName.includes(baseName) || baseName.includes(gName));
    });
    if (guardMatch?.sprite) {
      this.showCharacterEmote(guardMatch.sprite, mood);
    }
  }

  emitConversation(key) {
    const rawLines = CONVERSATIONS[key];
    if (!rawLines?.length) return;
    const lines =
      this.companionMode === "solo"
        ? rawLines.filter((line) => line.speaker !== "Miko")
        : rawLines;
    if (!lines.length) return;
    this.onDialogueLineChanged(lines[0]);
    this.callbacks.onConversation?.({ id: key, lines });
  }

  showToast(message) {
    if (!this.toastBanner) return;
    this.toastBanner.setText(message).setAlpha(1);
    this.tweens.killTweensOf(this.toastBanner);
    this.tweens.add({
      targets: this.toastBanner,
      alpha: 0,
      delay: 1650,
      duration: 350,
    });
  }

  saveCheckpointState() {
    this.callbacks.onSaveCheckpoint?.({
      currentMission: this.missionId,
      checkpoint: this.checkpointName,
      coins: this.coins,
      rescueKeys: this.rescueKeys || 0,
      claimedRescueKeyRewards: Array.from(this.claimedRescueKeyRewards || []),
      hintBoosts: Array.from(this.hintBoosts || []),
      collectedCoins: Array.from(this.collectedCoinsSet),
      rewardHistory: this.rewardHistory,
      collectedClues: Array.from(this.collectedClues),
      collectedFragments: Array.from(this.collectedFragments),
      recoveredLanterns: Array.from(this.recoveredLanterns),
      discoveredRegions: Array.from(this.discoveredRegions),
      completedOptionalChallenges: Array.from(this.completedOptionalChallenges),
      unlockedShortcuts: Array.from(this.unlockedShortcuts),
      freeRoamFestival: this.freeRoamFestival,
      inventoryKeys: Array.from(this.inventoryKeys),
      openedDoors: Array.from(this.openedDoors),
      unlockedUpgrades: Array.from(this.unlockedUpgrades),
      unlockedAchievements: Array.from(this.unlockedAchievements),
      claimedAchievementRewards: Array.from(this.claimedAchievementRewards),
      progress: {
        checkpointX: Math.round(this.spawnPos.x),
        checkpointY: Math.round(this.spawnPos.y),
        checkpointUsedCount: this.checkpointUsedCount,
        reachedCheckpoints: Array.from(this.reachedCheckpoints),
        deaths: this.deaths,
        switchesSolved: Array.from(this.switchesSolved),
        completedObjectives: Array.from(this.completedObjectives),
        skippedObstacles: Array.from(this.skippedObstacles || []),
        revealedSecrets: Array.from(this.revealedSecrets || []),
        collectedMissionItems: Array.from(this.collectedMissionItems || []),
      },
    });
  }

  getGuidanceSnapshot() {
    const guidance = resolveMissionGuidance(this);
    const boosted = this.hintBoosts?.has(`m${this.missionId}`);
    return {
      ...guidance,
      missionId: this.missionId,
      missionTitle: this.missionMeta?.title || "",
      rescueKeys: this.rescueKeys || 0,
      lives: this.lives ?? 3,
      maxLives: this.maxLives ?? 3,
      coins: this.coins ?? 0,
      hintTierUnlocked: boosted ? 3 : this.hintTierByMission?.[this.missionId] || 0,
    };
  }

  revealHintTier(tier = 1) {
    const clamped = Math.max(0, Math.min(3, Number(tier) || 0));
    const prev = this.hintTierByMission?.[this.missionId] || 0;
    this.hintTierByMission[this.missionId] = Math.max(prev, clamped);
    this.pushHudUpdate(true);
    return this.getGuidanceSnapshot();
  }

  useRescueKeyOnCurrentObstacle(expectedObstacleId) {
    if ((this.rescueKeys || 0) < 1) {
      return { ok: false, error: "You do not have a Rescue Key right now." };
    }
    const guidance = resolveMissionGuidance(this);
    const obs = guidance?.rescueObstacle;
    if (!obs?.canSkip || !obs.id) {
      return { ok: false, error: obs?.blockedReason || "This step cannot be skipped." };
    }
    if (expectedObstacleId && obs.id !== expectedObstacleId) {
      return { ok: false, error: "Objective changed — please check the current step." };
    }

    this.rescueKeys = Math.max(0, (this.rescueKeys || 0) - 1);
    this.skippedObstacles.add(`${this.missionId}:${obs.id}`);

    switch (obs.kind) {
      case "taskNode": {
        const tn = (this.taskNodeEntities || []).find((t) => t.id === obs.id);
        this.completeObjective(obs.id);
        if (tn && !tn.done) {
          tn.done = true;
          if (tn.doneTexture) {
            tn.sprite?.setTexture(this.resolveTexture(tn.doneTexture, tn.texture || "lever_switch"));
            tn.sprite?.clearTint();
          } else {
            tn.sprite?.setTint(0x9de6b5);
          }
          tn.ring?.setFillStyle(0x88d498, 0.36);
          if (tn.unlocksDoorId) {
            const door = (this.doorEntities || []).find((d) => d.id === tn.unlocksDoorId);
            if (door && !door.opened) this.openDoor(door);
          }
          if (tn.unlocksBridge) {
            const br = (this.bridgeEntities || []).find((b) => b.id === tn.unlocksBridge);
            if (br) {
              br.active = true;
              br.sprite?.setVisible(true);
              br.border?.setVisible(true);
            }
          }
          if (tn.stopsRollers) {
            const groupNodes = (this.taskNodeEntities || []).filter(
              (t) => t.stopsRollers === tn.stopsRollers
            );
            if (groupNodes.length && groupNodes.every((t) => t.done)) {
              this.rollingSpawns = (this.rollingSpawns || []).filter(
                (rh) => rh.kind !== tn.stopsRollers
              );
              for (let i = (this.activeRollers || []).length - 1; i >= 0; i--) {
                if (this.activeRollers[i].kind === tn.stopsRollers) {
                  this.activeRollers[i].sprite?.destroy();
                  this.activeRollers.splice(i, 1);
                }
              }
              this.rollingLaneGfx?.clear();
            }
          }
        }
        break;
      }
      case "pushBlock": {
        const pb = (this.pushBlockEntities || []).find((b) => b.id === obs.id);
        this.completeObjective(`push:${obs.id}`);
        if (pb && !pb.placed) {
          pb.x = pb.targetX;
          pb.y = pb.targetY;
          pb.slideVx = 0;
          pb.slideVy = 0;
          pb.placed = true;
          pb.sprite?.setPosition(pb.x, pb.y);
          pb.sprite?.setTint(0xffe59e);
          pb.socketRing?.setFillStyle(0x88d498, 0.45);
        }
        break;
      }
      case "snareTrap": {
        const st = (this.snareTrapEntities || []).find((s) => s.id === obs.id);
        this.completeObjective(`trap:${obs.id}`);
        if (st && !st.disarmed) {
          st.disarmed = true;
          st.sprite?.setTexture(this.resolveTexture("snare_trap_disarmed", "crate"));
          st.sprite?.setAlpha(0.7);
        }
        break;
      }
      case "guard": {
        const g = (this.guardEntities || []).find((gd) => gd.id === obs.id);
        this.completeObjective(`guard:${obs.id}`);
        if (g) {
          g.resolved = true;
          if (g.grantsObjectiveId) this.completeObjective(g.grantsObjectiveId);
          if (g.grantsKeyId) this.inventoryKeys.add(g.grantsKeyId);
          if (g.moveAfterResolveX != null && g.moveAfterResolveY != null) {
            g.homeX = g.moveAfterResolveX;
            g.homeY = g.moveAfterResolveY;
          }
        }
        break;
      }
      case "clue": {
        const c = (this.clueEntities || []).find((cl) => cl.id === obs.id);
        this.collectedClues.add(obs.id);
        if (c && !c.collected) {
          c.collected = true;
          c.sprite?.setAlpha(0.32);
        }
        break;
      }
      case "secretWall": {
        const sw = (this.secretWallEntities || []).find((w) => w.id === obs.id);
        this.revealedSecrets.add(obs.id);
        if (sw && !sw.opened) {
          sw.opened = true;
          sw.collider?.destroy();
          const idx = this.visionBlockerRects.indexOf(sw.visionRect);
          if (idx !== -1) this.visionBlockerRects.splice(idx, 1);
          sw.sprite?.setVisible(false);
        }
        break;
      }
      case "missionItem": {
        const it = (this.missionItemEntities || []).find((m) => m.id === obs.id);
        this.collectedMissionItems.add(obs.id);
        if (it) {
          it.unlockedByCritter = true;
          it.collected = true;
          it.sprite?.setVisible(false);
          if (it.grantsKeyId) this.inventoryKeys.add(it.grantsKeyId);
        }
        break;
      }
      case "lever": {
        const lv = (this.leverEntities || []).find((l) => l.id === obs.id);
        this.completeObjective(`lever:${obs.id}`);
        if (lv && !lv.pulled) {
          lv.pulled = true;
          lv.sprite?.setTint(0x9de6b5);
          const br = (this.bridgeEntities || []).find((b) => b.id === lv.unlocksBridge);
          const allBridgeLeversDone = (this.leverEntities || [])
            .filter((x) => x.unlocksBridge === lv.unlocksBridge)
            .every((x) => x.pulled);
          if (br && allBridgeLeversDone) {
            br.active = true;
            br.sprite?.setVisible(true);
            br.border?.setVisible(true);
          }
        }
        break;
      }
      case "lotus": {
        const lt = (this.lotusEntities || []).find((l) => l.id === obs.id);
        this.completeObjective(`lotus:${obs.id}`);
        if (lt && !lt.bloomed) {
          lt.bloomed = true;
          lt.sprite?.setTexture(this.resolveTexture("lotus_pad", "flower_patch"));
          lt.sprite?.setScale(1.18);
        }
        break;
      }
      case "boar": {
        const b = (this.boarEntities || []).find((bo) => bo.id === obs.id);
        this.completeObjective(`boar:${obs.id}`);
        if (b && !b.distracted) {
          b.distracted = true;
          b.state = "distracted";
          const destX = b.baitX ?? b.x;
          const destY = b.baitY ?? b.y;
          b.x = destX;
          b.y = destY;
          b.sprite?.setPosition(destX, destY);
        }
        break;
      }
      case "steamValve": {
        const sv = (this.steamValveEntities || []).find((v) => v.id === obs.id);
        this.completeObjective(`valve:${obs.id}`);
        if (sv && !sv.opened) {
          sv.opened = true;
          sv.sprite?.setTint(0x9de6b5);
        }
        break;
      }
      case "frostDoor": {
        const fd = (this.frostDoorEntities || []).find((f) => f.id === obs.id);
        this.completeObjective(`frost:${obs.id}`);
        if (fd && !fd.melted) {
          fd.melted = true;
          fd.collider?.destroy();
          const idx = this.visionBlockerRects.indexOf(fd.visionRect);
          if (idx !== -1) this.visionBlockerRects.splice(idx, 1);
          fd.sprite?.setVisible(false);
        }
        break;
      }
      default:
        return { ok: false, error: "This step cannot be skipped with a Rescue Key." };
    }

    soundFX.playKeyPickup?.() || soundFX.playSwitch(true);
    this.markMissionProgress();
    this.saveCheckpointState();
    this.pushHudUpdate(true);
    this.showToast(`Rescue Key used: skipped "${obs.label}"!`);
    return {
      ok: true,
      skippedObstacleId: obs.id,
      rescueKeys: this.rescueKeys,
      guidance: this.getGuidanceSnapshot(),
    };
  }

  applyRewardedBonus({ rewardChoice, missionId } = {}) {
    const mId = Number(missionId || this.missionId);
    if (rewardChoice === "rescue_key") {
      this.rescueKeys = Math.min(99, (this.rescueKeys || 0) + 1);
      this.showToast("+1 Rescue Key added!");
    } else if (rewardChoice === "extra_heart") {
      if (this.lives >= this.maxLives) {
        return { ok: false, error: "Your hearts are already full!" };
      }
      this.lives = Math.min(this.maxLives, (this.lives || 0) + 1);
      soundFX.playHeal?.();
      this.showToast(`+1 Heart restored (${this.lives}/${this.maxLives})!`);
    } else if (rewardChoice === "hint_boost") {
      this.hintBoosts.add(`m${mId}`);
      this.hintTierByMission[mId] = 3;
      this.showToast("All 3 Hint levels and Map Highlight unlocked!");
    } else if (rewardChoice === "bonus_coins") {
      this.coins += 40;
      this.missionCoinsEarned += 40;
      soundFX.playCoin?.();
      this.showToast("+40 Bonus Coins added!");
    } else {
      return { ok: false, error: "Unknown reward choice." };
    }
    this.saveCheckpointState();
    this.pushHudUpdate(true);
    return { ok: true, guidance: this.getGuidanceSnapshot() };
  }

  pushHudUpdate(force = false) {
    if (!this.sceneReady || !this.completedObjectives) return;
    const now = this.time?.now || 0;
    const interactPrompt = this.bestInteractable?.prompt || "";
    const interactVerb = this.bestInteractable?.verb || "";
    const pocketMode = this.isNearGrappleRing() ? "swing" : "pebble";
    const pocketLabel = pocketMode === "swing" ? "Swing" : "Pebble";

    const guidance = resolveMissionGuidance(this);
    const survivalHud = getSurvivalHudFields(this);
    const sig = [
      this.missionId,
      this.coins,
      this.rescueKeys || 0,
      this.lives,
      this.recoveredLanterns.size,
      this.collectedClues.size,
      this.collectedFragments.size,
      this.completedOptionalChallenges.size,
      this.fanoosActive ? 1 : 0,
      this.ridingBicycle ? 1 : 0,
      this.isSwimming ? 1 : 0,
      this.isHiding ? 1 : 0,
      this.isSneakActive ? 1 : 0,
      survivalHud.airLevel,
      survivalHud.warmthLevel,
      survivalHud.windPhase,
      survivalHud.windSheltered ? 1 : 0,
      survivalHud.escortFollowing ? 1 : 0,
      this.insideBuilding?.id || "",
      this.companionMode,
      pocketMode,
      interactVerb,
      interactPrompt,
      guidance?.currentObjective || "",
      this.hintTierByMission?.[this.missionId] || 0,
      this.hintBoosts?.size || 0,
      this.activeTimedChallenge ? Math.ceil(this.activeTimedChallenge.remainingSec) : 0,
    ].join("|");

    if (!force && sig === this.lastHudSig && now - this.lastHudPushAt < 180) return;
    this.lastHudPushAt = now;
    this.lastHudSig = sig;

    const target = this.getCurrentObjectiveTarget();
    const levelOptTotal = OPTIONAL_CHALLENGES.filter((c) => c.levelId === this.levelId);
    const levelOptDone = levelOptTotal.filter((c) => this.completedOptionalChallenges.has(c.id)).length;

    const tideInDanger = (this.tideZoneEntities || []).some((t) => t.risingWarning || t.isHighTide);
    const tideState = (this.tideZoneEntities || []).some((t) => t.isHighTide)
      ? "High Tide"
      : tideInDanger
      ? "Tide Rising"
      : (this.tideZoneEntities || []).length
      ? "Low Tide (Safe)"
      : "";

    const timedText = this.activeTimedChallenge
      ? `${this.activeTimedChallenge.label}: ${Math.max(1, Math.ceil(this.activeTimedChallenge.remainingSec))}s`
      : "";

    const objectiveLabel =
      guidance?.currentObjective || target?.label || this.missionMeta.subtitle;

    this.callbacks.onHudUpdate?.({
      missionId: this.missionId,
      levelId: this.levelId,
      levelName: this.levelCfg.name,
      missionTitle: `Mission ${this.missionMeta.id}: ${this.missionMeta.title}`,
      levelMissions: this.levelMissions.map((m) => ({
        id: m.id,
        title: m.title,
        done: this.completedMissions.has(m.id),
      })),
      timeOfDay: this.levelCfg.timeOfDay || "afternoon",
      timeLabel: this.levelCfg.timeLabel || "Daytime",
      zoneName: this.currentZoneName || this.levelCfg.defaultZoneName || "",
      difficulty: this.difficultyId,
      coins: this.coins,
      rescueKeys: this.rescueKeys || 0,
      hintBoostActive:
        this.hintBoosts?.has(`m${this.missionId}`) ||
        (this.hintTierByMission?.[this.missionId] || 0) >= 2,
      currentObjective: objectiveLabel,
      guidanceStepIndex: guidance?.stepIndex || 1,
      guidanceTotalSteps: guidance?.totalSteps || 1,
      lanternsRecovered: this.recoveredLanterns.size,
      lanternsTotal: LANTERNS.length,
      missionLanternsDone: this.lanternEntities.filter((l) => l.collected).length,
      missionLanternsTotal: this.lanternEntities.length,
      optionalDone: levelOptDone,
      optionalTotal: levelOptTotal.length,
      totalOptionalDone: this.completedOptionalChallenges.size,
      freeRoamFestival: this.freeRoamFestival,
      tideState,
      timedText,
      isHiding: Boolean(this.isHiding),
      isSneak: Boolean(this.isSneakActive),
      isSwimming: Boolean(this.isSwimming),
      canSwim: Boolean(this.canSwim),
      ...survivalHud,
      ridingBicycle: Boolean(this.ridingBicycle),
      insideBuildingName: this.insideBuilding?.name || "",
      fanoosActive: this.fanoosActive,
      pebbleReady: now >= this.pebbleCooldownUntil,
      dashReady: now >= this.dashCooldownUntil,
      pocketMode,
      pocketLabel,
      cluesFound: this.clueEntities.filter((c) => c.collected).length,
      cluesTotal: this.clueEntities.length,
      fragmentsFound: this.collectedFragments.size,
      fragmentsTotal: 18,
      activeObjective: `Mission ${this.missionMeta.id}: ${objectiveLabel}`,
      checkpointName: this.checkpointName,
      inventoryKeys: Array.from(this.inventoryKeys),
      openedDoors: Array.from(this.openedDoors),
      upgrades: Array.from(this.unlockedUpgrades),
      lives: this.lives,
      maxLives: this.maxLives,
      companionMode: this.companionMode,
      elapsedSeconds: Math.max(0, Math.round(this.missionActiveMs / 1000)),
      interactPrompt,
      interactVerb,
    });
  }
}

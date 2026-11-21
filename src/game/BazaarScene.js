import Phaser from "phaser";
import { LEVEL_CONFIGS } from "./levels.js";
import { generateGameTextures } from "./spriteGenerator.js";
import { DIFFICULTIES, getClueById, getMissionById } from "../data/gameData.js";
import { soundFX } from "./soundEffects.js";

export class BazaarScene extends Phaser.Scene {
  constructor(initialData = null) {
    super("BazaarScene");
    this.initialData = initialData;
    this.callbacks = {};
    this.missionId = 1;
    this.difficultyId = "medium";
    this.saveSnapshot = null;
    this.isPausedExternally = false;
    this.sceneReady = false;
    this.virtualInput = {
      left: false,
      right: false,
      jump: false,
      crouch: false,
    };
  }

  init(data) {
    const payload = data && data.missionId ? data : this.initialData || {};
    this.callbacks = payload.callbacks || {};
    this.missionId = payload.missionId || 1;
    this.difficultyId = payload.difficultyId || "medium";
    this.saveSnapshot = payload.saveSnapshot || null;
  }

  create() {
    generateGameTextures(this);
    this.createAnimations();
    this.createLightBrushTexture();

    this.level = LEVEL_CONFIGS[this.missionId] || LEVEL_CONFIGS[1];
    this.missionMeta = getMissionById(this.missionId);
    this.diffConfig = DIFFICULTIES[this.difficultyId] || DIFFICULTIES.medium;

    // World & camera bounds
    this.physics.world.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight + 120);
    this.cameras.main.setBounds(0, 0, this.level.worldWidth, this.level.worldHeight);

    // State trackers
    this.collectedClues = new Set(this.saveSnapshot?.collectedClues || []);
    this.collectedFragments = new Set(this.saveSnapshot?.collectedFragments || []);
    this.switchesSolved = new Set(this.saveSnapshot?.progress?.switchesSolved || []);
    this.fanoosActive = this.missionId === 3; // Auto-assist dark warehouse entry, still toggleable
    this.detection = 0;
    this.isHiding = false;
    this.isSwinging = false;
    this.swingTimer = 0;
    this.swingCooldown = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.lastCheckpoint = {
      id: this.saveSnapshot?.checkpoint || `m${this.missionId}_start`,
      x: this.level.spawn.x,
      y: this.level.spawn.y,
    };

    // Restore saved checkpoint if it belongs to this mission
    if (
      this.saveSnapshot?.currentMission === this.missionId &&
      this.saveSnapshot?.progress?.checkpointX
    ) {
      this.lastCheckpoint.x = this.saveSnapshot.progress.checkpointX;
      this.lastCheckpoint.y = this.saveSnapshot.progress.checkpointY;
    }

    this.hintIndex = 0;
    this.hudEmitTimer = 0;
    this.isMissionFinished = false;
    this.isRespawning = false;

    this.buildBackdrop();
    this.buildPlatforms();
    this.buildPropsAndDecor();
    this.buildHidingSpots();
    this.buildCheckpoints();
    this.buildAnchors();
    this.buildSwitchesAndGates();
    this.buildCluesAndFragments();
    this.buildExitArch();
    this.buildCharacters();
    this.buildGuards();
    this.buildLightingOverlay();
    this.setupInputs();

    // Camera follows heroine smoothly
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setFollowOffset(-60, 20);

    // Opening Miko greeting
    this.showMikoDialogue(
      this.missionId === 1
        ? "Lanterns across the bazaar vanished before dusk. Stick close—I'll watch the ledges."
        : this.missionId === 2
        ? "Watchman ahead! Crouch [S] inside draped cloth alcoves and use your Fanoos [F] on shadowed walls."
        : "Pitch dark in Godown 3. Keep your Fanoos [F] raised to spot hidden rafters and blueprints!"
    );

    this.sceneReady = true;
    this.events.once("shutdown", () => {
      this.sceneReady = false;
    });

    if (this.isPausedExternally && this.physics?.world) {
      this.physics.world.pause();
    }

    this.emitHudState();
  }

  createAnimations() {
    if (!this.anims.exists("hero_idle")) {
      this.anims.create({
        key: "hero_idle",
        frames: this.anims.generateFrameNumbers("heroine", { start: 0, end: 1 }),
        frameRate: 2.5,
        repeat: -1,
      });
      this.anims.create({
        key: "hero_run",
        frames: this.anims.generateFrameNumbers("heroine", { start: 2, end: 5 }),
        frameRate: 9,
        repeat: -1,
      });
    }
    if (!this.anims.exists("miko_walk")) {
      this.anims.create({
        key: "miko_walk",
        frames: this.anims.generateFrameNumbers("miko", { start: 0, end: 2 }),
        frameRate: 7,
        repeat: -1,
      });
    }
    if (!this.anims.exists("guard_walk")) {
      this.anims.create({
        key: "guard_walk",
        frames: this.anims.generateFrameNumbers("guard", { start: 0, end: 2 }),
        frameRate: 5,
        repeat: -1,
      });
    }
  }

  createLightBrushTexture() {
    if (this.textures.exists("light_brush")) return;
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.55, "rgba(255,255,255,0.72)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    this.textures.addCanvas("light_brush", canvas);
  }

  buildBackdrop() {
    const camW = this.scale.width;
    const camH = this.scale.height;

    // Sky gradient fixed to viewport
    const sky = this.add.graphics().setScrollFactor(0).setDepth(-30);
    sky.fillGradientStyle(
      this.level.skyTop,
      this.level.skyTop,
      this.level.skyBottom,
      this.level.skyBottom,
      1
    );
    sky.fillRect(0, 0, camW + 200, camH + 200);

    // Crescent moon
    const moon = this.add.graphics().setScrollFactor(0.06).setDepth(-28);
    moon.fillStyle(0xf4ebdd, 0.14);
    moon.fillCircle(920, 120, 66);
    moon.fillStyle(0xf4ebdd, 0.92);
    moon.fillCircle(920, 120, 34);
    moon.fillStyle(this.level.skyTop, 1);
    moon.fillCircle(934, 112, 30);

    // Stars
    const stars = this.add.graphics().setScrollFactor(0.1).setDepth(-27);
    stars.fillStyle(0xf4ebdd, 0.65);
    for (let i = 0; i < 48; i++) {
      const sx = (i * 197 + 43) % 1400;
      const sy = (i * 89 + 22) % 340;
      stars.fillCircle(sx, sy, i % 3 === 0 ? 1.8 : 1.1);
    }

    // Parallax Pakistani Mughal skyline domes & minarets
    const skyline = this.add.graphics().setScrollFactor(0.25).setDepth(-24);
    skyline.fillStyle(0x142030, 0.92);
    for (let bx = 0; bx < this.level.worldWidth * 0.65; bx += 220) {
      const bh = 150 + ((bx * 37) % 110);
      const by = 720 - bh;
      skyline.fillRect(bx, by, 180, bh);
      // Onion dome silhouette
      skyline.fillCircle(bx + 90, by, 42);
      skyline.fillTriangle(bx + 90, by - 64, bx + 78, by - 25, bx + 102, by - 25);
      // Warm lit arched windows
      skyline.fillStyle(0xe8b45b, 0.25);
      skyline.fillRoundedRect(bx + 45, by + 35, 16, 26, { tl: 8, tr: 8, bl: 0, br: 0 });
      skyline.fillRoundedRect(bx + 115, by + 35, 16, 26, { tl: 8, tr: 8, bl: 0, br: 0 });
      skyline.fillStyle(0x142030, 0.92);
    }

    // Midground hanging bazaar string lights
    const wires = this.add.graphics().setScrollFactor(0.6).setDepth(-15);
    for (let wx = 120; wx < this.level.worldWidth; wx += 420) {
      wires.lineStyle(1.5, 0x3e7180, 0.4);
      wires.beginPath();
      wires.moveTo(wx, 180);
      wires.lineTo(wx + 210, 215);
      wires.lineTo(wx + 420, 180);
      wires.strokePath();
      for (let b = 40; b < 400; b += 65) {
        const ly = 180 + Math.sin((b / 420) * Math.PI) * 35;
        wires.fillStyle(0xe8b45b, 0.65);
        wires.fillCircle(wx + b, ly, 3.2);
      }
    }

    // Urdu bazaar signboard
    if (this.level.urduSign) {
      const { x, y, text, sub } = this.level.urduSign;
      const signBg = this.add.graphics().setDepth(-8);
      signBg.fillStyle(0x26394a, 0.94);
      signBg.fillRoundedRect(x - 105, y - 34, 210, 68, 8);
      signBg.lineStyle(2, 0xe8b45b, 0.85);
      signBg.strokeRoundedRect(x - 105, y - 34, 210, 68, 8);

      this.add
        .text(x, y - 10, text, {
          fontFamily: "Georgia, serif",
          fontSize: "24px",
          color: "#E8B45B",
          fontStyle: "bold",
        })
        .setOrigin(0.5)
        .setDepth(-7);

      this.add
        .text(x, y + 18, sub, {
          fontFamily: "sans-serif",
          fontSize: "10px",
          color: "#F4EBDD",
          letterSpacing: 3,
        })
        .setOrigin(0.5)
        .setDepth(-7);
    }
  }

  buildPlatforms() {
    this.platforms = this.physics.add.staticGroup();
    this.fanoosBridges = [];

    this.level.platforms.forEach((p) => {
      const g = this.add.graphics().setDepth(2);
      const isFanoosBridge = p.style === "fanoos_bridge";

      if (p.style === "street") {
        g.fillStyle(0x223344, 1);
        g.fillRect(p.x, p.y, p.w, p.h);
        // Cobblestone trim
        g.fillStyle(0x3e7180, 0.45);
        g.fillRect(p.x, p.y, p.w, 8);
        g.lineStyle(1, 0x8fb7a6, 0.25);
        for (let cx = p.x + 16; cx < p.x + p.w; cx += 42) {
          g.strokeRect(cx, p.y + 16, 28, 12);
        }
      } else if (p.style === "rooftop" || p.style === "stone") {
        const baseColor = p.style === "stone" ? 0x1b2838 : 0x2a3b4d;
        const trimColor = p.style === "stone" ? 0x3e7180 : 0xc56b4b;
        g.fillStyle(baseColor, 1);
        g.fillRect(p.x, p.y, p.w, p.h);
        g.fillStyle(trimColor, 0.85);
        g.fillRect(p.x, p.y, p.w, 10);
        // Mughal recessed arches on building wall
        g.fillStyle(0x131e2c, 0.72);
        for (let ax = p.x + 30; ax < p.x + p.w - 40; ax += 88) {
          g.fillRoundedRect(ax, p.y + 34, 44, 68, { tl: 22, tr: 22, bl: 0, br: 0 });
          g.lineStyle(1.5, 0xe8b45b, 0.25);
          g.strokeRoundedRect(ax, p.y + 34, 44, 68, { tl: 22, tr: 22, bl: 0, br: 0 });
        }
      } else if (p.style === "awning") {
        g.fillStyle(0x4a2f2a, 1);
        g.fillRoundedRect(p.x, p.y, p.w, p.h, 4);
        g.fillStyle(0xc56b4b, 0.9);
        g.fillRect(p.x, p.y, p.w, 6);
        g.lineStyle(1.5, 0xe8b45b, 0.55);
        g.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
      } else if (isFanoosBridge) {
        g.fillStyle(0x2d5866, 0.92);
        g.fillRoundedRect(p.x, p.y, p.w, p.h, 5);
        g.lineStyle(2, 0x8fb7a6, 0.95);
        g.strokeRoundedRect(p.x, p.y, p.w, p.h, 5);
        // Phosphor rune glyphs
        g.fillStyle(0xe8b45b, 0.9);
        for (let rx = p.x + 22; rx < p.x + p.w - 12; rx += 32) {
          g.fillCircle(rx, p.y + p.h / 2, 3);
        }
        g.setAlpha(0.18);
        this.fanoosBridges.push({ graphics: g, x: p.x + p.w / 2, y: p.y });
      }

      const zone = this.add.zone(p.x + p.w / 2, p.y + p.h / 2, p.w, p.h);
      this.physics.add.existing(zone, true);
      this.platforms.add(zone);
    });
  }

  buildPropsAndDecor() {
    this.level.props.forEach((prop) => {
      if (prop.type === "rickshaw") {
        this.add.image(prop.x, prop.y, "rickshaw").setDepth(1);
      }
    });
  }

  buildHidingSpots() {
    this.hidingSpots = [];
    this.level.hidingSpots.forEach((spot) => {
      const sprite = this.add.image(spot.x, spot.y - 46, "hide_alcove").setDepth(4);
      this.hidingSpots.push({
        ...spot,
        sprite,
      });
    });
  }

  buildCheckpoints() {
    this.checkpoints = [];
    this.level.checkpoints.forEach((cp) => {
      const isLit = this.lastCheckpoint.id === cp.id;
      const sprite = this.add
        .image(cp.x, cp.y - 26, isLit ? "checkpoint_on" : "checkpoint_off")
        .setDepth(5);
      this.checkpoints.push({ ...cp, sprite, lit: isLit });
    });
  }

  buildAnchors() {
    this.anchors = [];
    this.level.anchors.forEach((a) => {
      const sprite = this.add.image(a.x, a.y, "anchor_ring").setDepth(8);
      this.tweens.add({
        targets: sprite,
        scale: { from: 0.95, to: 1.08 },
        duration: 1200,
        yoyo: true,
        repeat: -1,
      });
      this.anchors.push({ ...a, sprite });
    });
    this.ropeGraphics = this.add.graphics().setDepth(18);
  }

  buildSwitchesAndGates() {
    this.switches = [];
    this.gates = [];
    this.gateColliders = this.physics.add.staticGroup();

    this.level.gates.forEach((gt) => {
      const solved = this.level.switches.some(
        (sw) => sw.targetGateId === gt.id && this.switchesSolved.has(sw.id)
      );
      const g = this.add.graphics().setDepth(6);
      g.fillStyle(0x26394a, 0.95);
      g.fillRect(gt.x, gt.y, gt.w, gt.h);
      g.lineStyle(2, 0xe8b45b, 0.85);
      g.strokeRect(gt.x, gt.y, gt.w, gt.h);
      for (let bx = gt.x + 9; bx < gt.x + gt.w; bx += 9) {
        g.lineBetween(bx, gt.y, bx, gt.y + gt.h);
      }

      const zone = this.add.zone(gt.x + gt.w / 2, gt.y + gt.h / 2, gt.w, gt.h);
      this.physics.add.existing(zone, true);
      if (!solved) {
        this.gateColliders.add(zone);
      } else {
        g.setAlpha(0.18);
        g.y -= 135;
      }

      this.gates.push({ ...gt, graphics: g, zone, open: solved });
    });

    this.level.switches.forEach((sw) => {
      const active = this.switchesSolved.has(sw.id);
      const sprite = this.add
        .image(sw.x, sw.y - 20, active ? "switch_on" : "switch_off")
        .setDepth(7);
      this.switches.push({ ...sw, sprite, active });
    });
  }

  buildCluesAndFragments() {
    this.clues = [];
    this.level.clues.forEach((c) => {
      const collected = this.collectedClues.has(c.id);
      const mark = c.requiresFanoos
        ? this.add.image(c.x, c.y, "fanoos_mark").setDepth(6).setAlpha(collected ? 0 : 0.25)
        : null;
      const sprite = this.add
        .image(c.x, c.y, "clue_item")
        .setDepth(8)
        .setVisible(!collected)
        .setAlpha(c.requiresFanoos ? 0.12 : 1);

      if (!collected) {
        this.tweens.add({
          targets: sprite,
          y: c.y - 6,
          duration: 1300,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }

      this.clues.push({ ...c, sprite, mark, collected, revealed: !c.requiresFanoos });
    });

    this.fragments = [];
    this.level.fragments.forEach((f) => {
      const collected = this.collectedFragments.has(f.id);
      const sprite = this.add
        .image(f.x, f.y, "fragment_item")
        .setDepth(8)
        .setVisible(!collected);
      if (!collected) {
        this.tweens.add({
          targets: sprite,
          y: f.y - 5,
          duration: 1000,
          yoyo: true,
          repeat: -1,
        });
      }
      this.fragments.push({ ...f, sprite, collected });
    });
  }

  buildExitArch() {
    const ex = this.level.exit;
    this.exitSprite = this.add.image(ex.x, ex.y - 64, "exit_arch").setDepth(3);
    this.exitGlow = this.add
      .circle(ex.x, ex.y - 48, 34, 0xe8b45b, 0.14)
      .setDepth(4);
    this.tweens.add({
      targets: this.exitGlow,
      alpha: { from: 0.08, to: 0.3 },
      scale: { from: 0.9, to: 1.15 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
    });
  }

  buildCharacters() {
    // Miko companion trails heroine smoothly
    this.miko = this.add.sprite(this.lastCheckpoint.x - 42, this.lastCheckpoint.y - 32, "miko", 0).setDepth(11);

    // Main Heroine with Arcade Physics
    this.player = this.physics.add
      .sprite(this.lastCheckpoint.x, this.lastCheckpoint.y - 48, "heroine", 0)
      .setDepth(12);
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(26, 76);
    this.player.body.setOffset(19, 16);
    this.player.body.setGravityY(980);

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.player, this.gateColliders);

    // Contextual floating prompt near interactables
    this.worldPrompt = this.add
      .text(0, 0, "", {
        fontFamily: "sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#F4EBDD",
        backgroundColor: "#182536",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(40)
      .setVisible(false);
  }

  buildGuards() {
    this.guards = [];
    this.visionGraphics = this.add.graphics().setDepth(9);

    this.level.guards.forEach((gd, idx) => {
      const sprite = this.add.sprite(gd.x, gd.y - 46, "guard", 0).setDepth(11);
      sprite.play("guard_walk");
      this.guards.push({
        ...gd,
        sprite,
        dir: idx % 2 === 0 ? 1 : -1,
        pauseTimer: 0,
      });
    });
  }

  buildLightingOverlay() {
    // Ambient darkness layer erased dynamically by Heroine's Fanoos and world lights
    this.darknessRT = this.add
      .renderTexture(0, 0, this.scale.width, this.scale.height)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(35);

    this.fanoosHalo = this.add
      .circle(0, 0, 88, 0xe8b45b, 0.14)
      .setDepth(13)
      .setVisible(this.fanoosActive);

    this.lightBrush = this.make.image({ key: "light_brush", add: false }).setOrigin(0.5);
    this.events.once("shutdown", () => {
      this.lightBrush?.destroy();
    });
  }

  setupInputs() {
    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      arrowLeft: Phaser.Input.Keyboard.KeyCodes.LEFT,
      arrowRight: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      arrowUp: Phaser.Input.Keyboard.KeyCodes.UP,
      arrowDown: Phaser.Input.Keyboard.KeyCodes.DOWN,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      fanoos: Phaser.Input.Keyboard.KeyCodes.F,
      grapple: Phaser.Input.Keyboard.KeyCodes.Q,
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      hint: Phaser.Input.Keyboard.KeyCodes.H,
      pause: Phaser.Input.Keyboard.KeyCodes.ESC,
      pauseP: Phaser.Input.Keyboard.KeyCodes.P,
    });

    this.input.keyboard.on("keydown-F", () => {
      if (!this.isPausedExternally && !this.isMissionFinished) this.toggleFanoos();
    });
    this.input.keyboard.on("keydown-Q", () => {
      if (!this.isPausedExternally && !this.isMissionFinished) this.tryRescueLine();
    });
    this.input.keyboard.on("keydown-E", () => {
      if (!this.isPausedExternally && !this.isMissionFinished) this.tryInteract();
    });
    this.input.keyboard.on("keydown-H", () => {
      if (!this.isPausedExternally && !this.isMissionFinished) this.triggerMikoHint();
    });
    this.input.keyboard.on("keydown-J", () => {
      this.callbacks.onOpenJournal?.();
    });
    this.input.keyboard.on("keydown-ESC", () => {
      this.callbacks.onTogglePause?.();
    });
    this.input.keyboard.on("keydown-P", () => {
      this.callbacks.onTogglePause?.();
    });
  }

  // Called from React UI / Touch controls
  setVirtualInput(control, active) {
    if (control in this.virtualInput) {
      this.virtualInput[control] = active;
    }
  }

  triggerAction(action) {
    if (!this.sceneReady || this.isPausedExternally || this.isMissionFinished) return;
    if (action === "fanoos") this.toggleFanoos();
    else if (action === "grapple") this.tryRescueLine();
    else if (action === "interact") this.tryInteract();
    else if (action === "hint") this.triggerMikoHint();
  }

  setPaused(paused) {
    this.isPausedExternally = Boolean(paused);
    const world = this.physics?.world;
    if (!this.sceneReady || !world) return;
    if (this.isPausedExternally) {
      world.pause();
    } else {
      world.resume();
    }
  }

  toggleFanoos() {
    this.fanoosActive = !this.fanoosActive;
    this.fanoosHalo.setVisible(this.fanoosActive);
    soundFX.playFanoos(this.fanoosActive);
    this.emitHudState();
  }

  tryRescueLine() {
    if (this.isSwinging || this.swingCooldown > 0) return;

    const px = this.player.x;
    const py = this.player.y;
    const anchor = this.anchors.find(
      (a) => Phaser.Math.Distance.Between(px, py, a.x, a.y) <= 245
    );
    if (!anchor) {
      this.showMikoDialogue("Move closer to an Antique Gold Rescue Ring to latch your line!");
      return;
    }

    this.isSwinging = true;
    this.swingTimer = 0;
    this.swingDuration = 0.62;
    this.swingStart = { x: px, y: py };
    const direction = px <= anchor.x ? 1 : -1;
    this.swingEnd = {
      x: anchor.x + direction * 170,
      y: anchor.y + 115,
    };
    this.activeAnchor = anchor;
    this.player.body.allowGravity = false;
    this.player.setVelocity(0, 0);
    soundFX.playGrapple();
  }

  tryInteract() {
    const px = this.player.x;
    const py = this.player.y;

    // 1. Collect nearby clue
    for (const clue of this.clues) {
      if (!clue.collected && Phaser.Math.Distance.Between(px, py, clue.x, clue.y) <= 72) {
        if (clue.requiresFanoos && !this.fanoosActive) {
          this.showMikoDialogue("Wait—there's something faint on that wall! Press [F] to raise your Fanoos!");
          return;
        }
        this.collectClue(clue);
        return;
      }
    }

    // 2. Pull nearby switch
    for (const sw of this.switches) {
      if (!sw.active && Phaser.Math.Distance.Between(px, py, sw.x, sw.y - 16) <= 76) {
        this.activateSwitch(sw);
        return;
      }
    }

    // 3. Rescue Line shortcut if standing right next to anchor
    const anchor = this.anchors.find(
      (a) => Phaser.Math.Distance.Between(px, py, a.x, a.y) <= 235
    );
    if (anchor) {
      this.tryRescueLine();
      return;
    }

    // 4. Exit archway
    if (Phaser.Math.Distance.Between(px, py, this.level.exit.x, this.level.exit.y - 40) <= 85) {
      this.tryCompleteMission();
    }
  }

  collectClue(clue) {
    clue.collected = true;
    clue.sprite.setVisible(false);
    if (clue.mark) clue.mark.setVisible(false);
    this.collectedClues.add(clue.id);
    soundFX.playClue();

    const meta = getClueById(clue.id);
    this.showMikoDialogue(meta?.mikoNote || `Clue recorded: ${meta?.title}`);
    this.persistProgress();
    this.emitHudState();
  }

  activateSwitch(sw) {
    sw.active = true;
    sw.sprite.setTexture("switch_on");
    this.switchesSolved.add(sw.id);
    soundFX.playSwitch();

    const targetGate = this.gates.find((g) => g.id === sw.targetGateId);
    if (targetGate && !targetGate.open) {
      targetGate.open = true;
      this.gateColliders.remove(targetGate.zone, true, true);
      this.tweens.add({
        targets: targetGate.graphics,
        y: targetGate.graphics.y - 140,
        alpha: 0.2,
        duration: 550,
        ease: "Cubic.easeOut",
      });
    }

    this.showMikoDialogue(`${sw.label} unlocked! The iron lattice gate is rising.`);
    this.persistProgress();
    this.emitHudState();
  }

  triggerMikoHint() {
    const hints = this.missionMeta.hints[this.difficultyId] || this.missionMeta.hints.medium;
    const msg = hints[this.hintIndex % hints.length];
    this.hintIndex += 1;
    this.showMikoDialogue(msg);
  }

  showMikoDialogue(message) {
    this.callbacks.onMikoDialogue?.(message);
  }

  persistProgress() {
    this.callbacks.onSaveCheckpoint?.({
      currentMission: this.missionId,
      checkpoint: this.lastCheckpoint.id,
      collectedClues: Array.from(this.collectedClues),
      collectedFragments: Array.from(this.collectedFragments),
      progress: {
        checkpointX: Math.round(this.lastCheckpoint.x),
        checkpointY: Math.round(this.lastCheckpoint.y),
        switchesSolved: Array.from(this.switchesSolved),
      },
    });
  }

  tryCompleteMission() {
    if (this.isMissionFinished) return;

    const missingClues = this.missionMeta.requiredClues.filter(
      (id) => !this.collectedClues.has(id)
    );
    if (missingClues.length > 0) {
      this.showMikoDialogue(
        `We still need ${missingClues.length} more clue${missingClues.length > 1 ? "s" : ""} before leaving this sector!`
      );
      return;
    }

    if (this.missionMeta.requiresSwitch) {
      const allSwitches = this.switches.every((s) => s.active);
      if (!allSwitches) {
        this.showMikoDialogue("The exit passage won't clear until we throw the mechanism switch!");
        return;
      }
    }

    this.isMissionFinished = true;
    soundFX.playMissionComplete();
    this.physics.world.pause();
    this.callbacks.onMissionComplete?.({
      missionId: this.missionId,
      collectedClues: Array.from(this.collectedClues),
      collectedFragments: Array.from(this.collectedFragments),
      switchesSolved: Array.from(this.switchesSolved),
    });
  }

  respawnAtCheckpoint(reason = "detected") {
    if (!this.sceneReady || this.isRespawning || this.isMissionFinished) return;
    this.isRespawning = true;
    this.isSwinging = false;
    if (this.player?.body) {
      this.player.body.allowGravity = true;
    }
    soundFX.playCaught();

    this.cameras.main.flash(260, 197, 107, 75);
    this.showMikoDialogue(
      reason === "fall"
        ? "Careful on those ledges! Returning to our last lit brazier."
        : "Spotted by the watchman! Slipping back to the last checkpoint—our clues are safe."
    );

    this.time.delayedCall(280, () => {
      this.detection = 0;
      this.player.setPosition(this.lastCheckpoint.x, this.lastCheckpoint.y - 48);
      this.player.setVelocity(0, 0);
      this.miko.setPosition(this.lastCheckpoint.x - 42, this.lastCheckpoint.y - 32);
      this.isRespawning = false;
      this.emitHudState();
    });
  }

  update(_time, deltaMs) {
    if (this.isPausedExternally || this.isMissionFinished) return;
    const dt = Math.min(deltaMs / 1000, 0.05);

    this.updatePlayerMovement(dt);
    this.updateMikoCompanion(dt);
    this.updateCollectiblesAndCheckpoints();
    this.updateFanoosSecrets();
    this.updateGuardsAndStealth(dt);
    this.updateLightingOverlay();
    this.updateWorldPrompt();

    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.08) {
      this.hudEmitTimer = 0;
      this.emitHudState();
    }
  }

  updatePlayerMovement(dt) {
    if (this.swingCooldown > 0) this.swingCooldown -= dt;

    // Handle active Rescue Line swing arc
    if (this.isSwinging && this.activeAnchor) {
      this.swingTimer += dt;
      const t = Math.min(1, this.swingTimer / this.swingDuration);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const nx = Phaser.Math.Linear(this.swingStart.x, this.swingEnd.x, ease);
      const ny =
        Phaser.Math.Linear(this.swingStart.y, this.swingEnd.y, ease) +
        Math.sin(t * Math.PI) * 55;

      this.player.setPosition(nx, ny);
      this.player.setFlipX(this.swingEnd.x < this.swingStart.x);
      this.player.setFrame(8);

      // Draw taut antique-gold Rescue Line
      this.ropeGraphics.clear();
      this.ropeGraphics.lineStyle(3, 0xe8b45b, 0.95);
      this.ropeGraphics.lineBetween(this.activeAnchor.x, this.activeAnchor.y, nx, ny - 26);

      if (t >= 1) {
        this.isSwinging = false;
        this.swingCooldown = 0.28;
        this.ropeGraphics.clear();
        this.player.body.allowGravity = true;
        this.player.setVelocityY(-140);
      }
      return;
    }

    this.ropeGraphics.clear();

    // Fall into alley / chasm recovery
    if (this.player.y > this.level.worldHeight + 35) {
      this.respawnAtCheckpoint("fall");
      return;
    }

    const leftDown = this.keys.left.isDown || this.keys.arrowLeft.isDown || this.virtualInput.left;
    const rightDown = this.keys.right.isDown || this.keys.arrowRight.isDown || this.virtualInput.right;
    const crouchDown = this.keys.down.isDown || this.keys.arrowDown.isDown || this.virtualInput.crouch;
    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.arrowUp) ||
      Phaser.Input.Keyboard.JustDown(this.keys.space) ||
      this.virtualInput.jump;

    const onGround = this.player.body.blocked.down || this.player.body.touching.down;
    if (onGround) this.coyoteTimer = 0.11;
    else this.coyoteTimer -= dt;

    if (jumpPressed) {
      this.jumpBufferTimer = 0.12;
      this.virtualInput.jump = false;
    } else {
      this.jumpBufferTimer -= dt;
    }

    // Check if crouched inside a hiding alcove
    const nearAlcove = this.hidingSpots.some(
      (spot) => Math.abs(this.player.x - spot.x) < 42 && Math.abs(this.player.y - (spot.y - 40)) < 58
    );
    this.isHiding = Boolean(crouchDown && onGround && nearAlcove);

    // Horizontal movement
    const moveSpeed = crouchDown && onGround ? 120 : 250;
    if (leftDown && !rightDown) {
      this.player.setVelocityX(-moveSpeed);
      this.player.setFlipX(true);
    } else if (rightDown && !leftDown) {
      this.player.setVelocityX(moveSpeed);
      this.player.setFlipX(false);
    } else {
      this.player.setVelocityX(this.player.body.velocity.x * 0.72);
      if (Math.abs(this.player.body.velocity.x) < 12) this.player.setVelocityX(0);
    }

    // Jump with coyote + buffer
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0 && !this.isHiding) {
      this.player.setVelocityY(-505);
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      soundFX.playJump();
    }

    // Visual animations
    if (!onGround) {
      this.player.anims.stop();
      this.player.setFrame(6);
    } else if (crouchDown) {
      this.player.anims.stop();
      this.player.setFrame(7);
    } else if (Math.abs(this.player.body.velocity.x) > 28) {
      this.player.play("hero_run", true);
    } else if (this.fanoosActive) {
      this.player.anims.stop();
      this.player.setFrame(8);
    } else {
      this.player.play("hero_idle", true);
    }

    this.player.setAlpha(this.isHiding ? 0.42 : 1);
  }

  updateMikoCompanion(dt) {
    const facing = this.player.flipX ? 1 : -1;
    const targetX = this.player.x + facing * 46;
    const targetY = this.player.y + 16;

    const dx = targetX - this.miko.x;
    this.miko.x += dx * Math.min(1, dt * 5.2);
    this.miko.y += (targetY - this.miko.y) * Math.min(1, dt * 6.5);
    this.miko.setFlipX(this.player.x < this.miko.x);

    if (this.isHiding) {
      this.miko.anims.stop();
      this.miko.setFrame(3);
      this.miko.setAlpha(0.38);
    } else if (Math.abs(dx) > 8) {
      this.miko.play("miko_walk", true);
      this.miko.setAlpha(1);
    } else {
      this.miko.anims.stop();
      this.miko.setFrame(0);
      this.miko.setAlpha(1);
    }
  }

  updateCollectiblesAndCheckpoints() {
    const px = this.player.x;
    const py = this.player.y;

    // Auto-collect Lantern Fragments on touch
    for (const frag of this.fragments) {
      if (!frag.collected && Phaser.Math.Distance.Between(px, py, frag.x, frag.y) < 38) {
        frag.collected = true;
        frag.sprite.setVisible(false);
        this.collectedFragments.add(frag.id);
        soundFX.playFragment();
        this.persistProgress();
        this.emitHudState();
      }
    }

    // Activate Checkpoints on touch
    for (const cp of this.checkpoints) {
      if (!cp.lit && Phaser.Math.Distance.Between(px, py, cp.x, cp.y - 26) < 48) {
        cp.lit = true;
        cp.sprite.setTexture("checkpoint_on");
        this.lastCheckpoint = { id: cp.id, x: cp.x, y: cp.y };
        soundFX.playCheckpoint();
        this.showMikoDialogue(`Checkpoint lit: ${cp.name}. Progress saved!`);
        this.persistProgress();
        this.emitHudState();
      }
    }

    // Auto-complete mission if player walks straight into Exit Archway after objectives done
    if (
      Phaser.Math.Distance.Between(px, py, this.level.exit.x, this.level.exit.y - 45) < 42
    ) {
      const allCluesDone = this.missionMeta.requiredClues.every((id) =>
        this.collectedClues.has(id)
      );
      const allSwitchDone = !this.missionMeta.requiresSwitch || this.switches.every((s) => s.active);
      if (allCluesDone && allSwitchDone) {
        this.tryCompleteMission();
      }
    }
  }

  updateFanoosSecrets() {
    const px = this.player.x;
    const py = this.player.y;
    const lightRadius = 210;

    // Reveal Fanoos-only clues when illuminated
    for (const clue of this.clues) {
      if (clue.collected || !clue.requiresFanoos) continue;
      const dist = Phaser.Math.Distance.Between(px, py, clue.x, clue.y);
      const lit = this.fanoosActive && dist <= lightRadius;
      clue.revealed = lit;
      clue.sprite.setAlpha(lit ? 1 : 0.1);
      if (clue.mark) {
        clue.mark.setAlpha(lit ? 0.95 : 0.25);
        clue.mark.setScale(lit ? 1.12 : 1);
      }
    }

    // Reveal spectral Fanoos bridges in Godown
    for (const bridge of this.fanoosBridges) {
      const dist = Phaser.Math.Distance.Between(px, py, bridge.x, bridge.y);
      const lit = this.fanoosActive && dist <= 320;
      bridge.graphics.setAlpha(lit ? 1 : 0.16);
    }
  }

  updateGuardsAndStealth(dt) {
    this.visionGraphics.clear();
    let beingSeen = false;

    for (const g of this.guards) {
      if (g.pauseTimer > 0) {
        g.pauseTimer -= dt;
        g.sprite.anims.stop();
        g.sprite.setFrame(0);
      } else {
        g.sprite.play("guard_walk", true);
        g.sprite.x += g.dir * this.diffConfig.guardSpeed * dt;
        if (g.sprite.x >= g.maxX) {
          g.sprite.x = g.maxX;
          g.dir = -1;
          g.pauseTimer = 0.55;
        } else if (g.sprite.x <= g.minX) {
          g.sprite.x = g.minX;
          g.dir = 1;
          g.pauseTimer = 0.55;
        }
      }
      g.sprite.setFlipX(g.dir < 0);

      // Guard Vision Cone
      const eyeX = g.sprite.x + g.dir * 16;
      const eyeY = g.sprite.y - 12;
      const range = this.diffConfig.visionRange;
      const halfSpread = Math.tan(Phaser.Math.DegToRad(this.diffConfig.visionAngleDeg * 0.5)) * range;

      const tipX = eyeX + g.dir * range;
      const topY = eyeY - halfSpread * 0.72;
      const botY = eyeY + halfSpread * 0.78;

      // Check player visibility (cannot see through hiding alcoves!)
      const dx = this.player.x - eyeX;
      const dy = this.player.y - eyeY;
      const inFront = g.dir > 0 ? dx >= -10 && dx <= range : dx <= 10 && dx >= -range;
      const verticalSpread = Math.abs(dy) <= (Math.abs(dx) / range) * halfSpread + 24;
      const sameFloor = Math.abs(this.player.y - g.sprite.y) < 95;
      const spottedNow = !this.isHiding && inFront && verticalSpread && sameFloor;

      if (spottedNow) {
        beingSeen = true;
        g.sprite.setFrame(3);
      }

      const coneColor = spottedNow ? 0xc56b4b : 0xe8b45b;
      const coneAlpha = spottedNow ? 0.34 : 0.16;
      this.visionGraphics.fillStyle(coneColor, coneAlpha);
      this.visionGraphics.fillTriangle(eyeX, eyeY, tipX, topY, tipX, botY);
      this.visionGraphics.lineStyle(1.5, coneColor, 0.45);
      this.visionGraphics.strokeTriangle(eyeX, eyeY, tipX, topY, tipX, botY);
    }

    if (beingSeen) {
      // Having Fanoos lit in front of a guard slightly speeds detection on Hard
      const multiplier = this.fanoosActive && this.difficultyId === "hard" ? 1.2 : 1;
      this.detection = Math.min(100, this.detection + this.diffConfig.detectionFillRate * multiplier * dt);
      if (this.detection >= 100) {
        this.respawnAtCheckpoint("detected");
      }
    } else {
      this.detection = Math.max(0, this.detection - this.diffConfig.detectionDecayRate * dt);
    }
  }

  updateLightingOverlay() {
    const cam = this.cameras.main;
    this.darknessRT.clear();
    if (this.level.darkness <= 0.05) {
      this.fanoosHalo.setVisible(false);
      return;
    }

    this.darknessRT.fill(0x0a111c, this.level.darkness);

    const eraseAtWorld = (wx, wy, scale) => {
      this.lightBrush.setScale(scale);
      this.darknessRT.erase(this.lightBrush, wx - cam.scrollX, wy - cam.scrollY);
    };

    // Heroine subtle night vision + strong Fanoos beam
    if (this.fanoosActive) {
      this.fanoosHalo.setPosition(this.player.x, this.player.y - 12).setVisible(true);
      eraseAtWorld(this.player.x, this.player.y - 14, 1.55);
    } else {
      this.fanoosHalo.setVisible(false);
      eraseAtWorld(this.player.x, this.player.y - 14, 0.62);
    }

    // Lit checkpoints cast warm pools of light
    for (const cp of this.checkpoints) {
      if (cp.lit) eraseAtWorld(cp.x, cp.y - 30, 0.95);
    }

    // Guard patrol lanterns
    for (const g of this.guards) {
      eraseAtWorld(g.sprite.x + g.dir * 24, g.sprite.y - 18, 0.78);
    }

    // Exit archway light
    eraseAtWorld(this.level.exit.x, this.level.exit.y - 52, 1.1);
  }

  updateWorldPrompt() {
    const px = this.player.x;
    const py = this.player.y;
    let promptText = "";
    let targetX = px;
    let targetY = py - 70;

    for (const clue of this.clues) {
      if (!clue.collected && Phaser.Math.Distance.Between(px, py, clue.x, clue.y) <= 72) {
        promptText = clue.requiresFanoos && !this.fanoosActive
          ? "[F] Ignite Fanoos to Reveal Clue"
          : "[E] Inspect Clue";
        targetX = clue.x;
        targetY = clue.y - 36;
        break;
      }
    }

    if (!promptText) {
      for (const sw of this.switches) {
        if (!sw.active && Phaser.Math.Distance.Between(px, py, sw.x, sw.y - 16) <= 76) {
          promptText = `[E] Pull ${sw.label}`;
          targetX = sw.x;
          targetY = sw.y - 52;
          break;
        }
      }
    }

    if (!promptText) {
      const anchor = this.anchors.find(
        (a) => Phaser.Math.Distance.Between(px, py, a.x, a.y) <= 235
      );
      if (anchor) {
        promptText = "[Q] Swing with Rescue Line";
        targetX = anchor.x;
        targetY = anchor.y - 34;
      }
    }

    if (!promptText) {
      const spot = this.hidingSpots.find(
        (s) => Math.abs(px - s.x) < 42 && Math.abs(py - (s.y - 40)) < 58
      );
      if (spot) {
        promptText = this.isHiding ? "Hidden in Alcove" : "Hold [S] to Hide";
        targetX = spot.x;
        targetY = spot.y - 108;
      }
    }

    if (!promptText && Phaser.Math.Distance.Between(px, py, this.level.exit.x, this.level.exit.y - 45) <= 85) {
      const allCluesDone = this.missionMeta.requiredClues.every((id) =>
        this.collectedClues.has(id)
      );
      const allSwitchDone = !this.missionMeta.requiresSwitch || this.switches.every((s) => s.active);
      promptText =
        allCluesDone && allSwitchDone
          ? "[E] Enter Next Sector"
          : "Collect Clues & Unlock Path First";
      targetX = this.level.exit.x;
      targetY = this.level.exit.y - 138;
    }

    if (promptText) {
      this.worldPrompt.setText(promptText).setPosition(targetX, targetY).setVisible(true);
    } else {
      this.worldPrompt.setVisible(false);
    }
  }

  emitHudState() {
    const missionCluesFound = this.missionMeta.requiredClues.filter((id) =>
      this.collectedClues.has(id)
    ).length;

    const missionFragmentsFound = this.fragments.filter((f) => f.collected).length;
    const switchesDone = this.switches.filter((s) => s.active).length;

    this.callbacks.onHudUpdate?.({
      missionId: this.missionId,
      missionTitle: this.missionMeta.title,
      difficulty: this.difficultyId,
      detection: Math.round(this.detection),
      isHiding: this.isHiding,
      fanoosActive: this.fanoosActive,
      cluesFound: missionCluesFound,
      cluesTotal: this.missionMeta.requiredClues.length,
      fragmentsFound: missionFragmentsFound,
      fragmentsTotal: this.fragments.length,
      switchesDone,
      switchesTotal: this.switches.length,
      checkpointName:
        this.checkpoints.find((c) => c.id === this.lastCheckpoint.id)?.name || "Sector Start",
    });
  }
}

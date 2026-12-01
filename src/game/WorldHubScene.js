import Phaser from "phaser";
import { resolveAvatarAppearance } from "../data/avatarCatalog.js";
import { worldHubSocket } from "../services/socketService.js";
import { GamepadController } from "./gamepadInput.js";
import {
  ensureExplorerAvatarSheet,
  generateGameTextures,
  registerAnimations,
} from "./spriteGenerator.js";

const GESTURE_LABELS = {
  wave: "Waves hello!",
  greet: "Salam, friends!",
  celebrate: "Hooray!",
};

export class WorldHubScene extends Phaser.Scene {
  constructor({ currentUser, initialAvatar, roomId = "gulzar-plaza", lowGraphics = false, callbacks = {} }) {
    super({ key: "WorldHubScene" });
    this.currentUser = currentUser;
    this.localAvatar = initialAvatar || {
      outfitId: "teal_traveler",
      trimId: "ivory_trim",
      accessoryId: "none",
    };
    this.roomId = roomId || "gulzar-plaza";
    this.lowGraphics = Boolean(lowGraphics);
    this.callbacks = callbacks;
    this.worldWidth = 1600;
    this.worldHeight = 1080;

    this.facingDir = "down";
    this.domHeldKeys = new Set();
    this.virtualStick = { x: 0, y: 0 };
    this.lastMoveEmitAt = 0;
    this.wasMoving = false;
    this.wasJumping = false;
    this.isPausedExternal = false;

    this.jumpZ = 0;
    this.jumpVel = 0;
    this.speakingUserIds = new Set();
    this.gamepad = new GamepadController();
    this.gamepadState = null;
    this.lastActionTriggerAt = {};
    this.lastPromptKind = "";
    this.hubLampGlows = [];

    this.remotePlayers = new Map(); // userId -> state
    this.unsubSocket = null;
  }

  create() {
    generateGameTextures(this);
    registerAnimations(this);

    this.isPausedExternal = false;
    this.physics.world.isPaused = false;
    this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);

    this.buildHubPlaza();
    this.buildLocalPlayer();
    this.setRoomTheme(this.roomId);
    this.setupControls();
    this.connectRealtimeSync();
    this.registerLifecycleCleanup();

    this.cameras.main.startFollow(this.player, true, 0.16, 0.16);
    this.applyResponsiveCamera(this.scale.width, this.scale.height);
    this.onScaleResize = (gameSize) => {
      this.applyResponsiveCamera(gameSize?.width, gameSize?.height);
    };
    this.scale.on("resize", this.onScaleResize);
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
    cam.setBounds(0, 0, this.worldWidth, this.worldHeight);
    cam.setZoom(this.computeResponsiveZoom(w, h));
    if (this.player) {
      cam.centerOn(this.player.x, this.player.y);
    }
  }

  getActiveSelfId() {
    return worldHubSocket.selfUserId || this.currentUser?.userId || "";
  }

  setRoomTheme(roomId = "gulzar-plaza") {
    this.roomId = roomId || "gulzar-plaza";
    if (!this.outerFloorTile || !this.plazaFloorTile) return;

    const isPlaza = this.roomId === "gulzar-plaza";
    if (Array.isArray(this.hubGrassTufts)) {
      for (const tuft of this.hubGrassTufts) tuft.setVisible(isPlaza);
    }
    if (Array.isArray(this.hubChhaumriHuts)) {
      for (const obj of this.hubChhaumriHuts) obj.setVisible(isPlaza);
    }

    if (roomId === "river-pier") {
      this.outerFloorTile.setTexture("tile_river_water");
      this.plazaFloorTile.setTexture("tile_wood_pier");
    } else if (roomId === "snow-pass") {
      const snowKey = this.textures.exists("tile_snow_ground")
        ? "tile_snow_ground"
        : "tile_riverside_stone";
      this.outerFloorTile.setTexture(snowKey);
      this.plazaFloorTile.setTexture("tile_fort_stone");
    } else {
      this.outerFloorTile.setTexture("tile_forest_grass");
      this.plazaFloorTile.setTexture("tile_oldtown_cobble");
    }
  }

  setVoiceActivity({ speakingUserIds = [] } = {}) {
    this.speakingUserIds = new Set(speakingUserIds || []);
  }

  buildHubPlaza() {
    this.outerFloorTile = this.add
      .tileSprite(0, 0, this.worldWidth, this.worldHeight, "tile_forest_grass")
      .setOrigin(0)
      .setDepth(1);
    this.plazaFloorTile = this.add
      .tileSprite(160, 140, 1280, 800, "tile_oldtown_cobble")
      .setOrigin(0)
      .setDepth(2);

    // Decorative golden courtyard border
    const plazaBorder = this.add.graphics().setDepth(3);
    plazaBorder.lineStyle(3, 0xe8b45b, 0.6);
    plazaBorder.strokeRoundedRect(160, 140, 1280, 800, 14);
    plazaBorder.lineStyle(2, 0x3e7180, 0.45);
    plazaBorder.strokeCircle(800, 540, 170);

    // Natural swaying grass tufts along the outer Gulzar Plaza meadow
    const isPlaza = this.roomId === "gulzar-plaza";
    this.hubGrassTufts = [];
    const tuftSpots = [
      // Top grass strip
      [210, 84], [285, 98], [360, 78], [440, 108], [520, 82], [600, 102],
      [685, 76], [915, 78], [1000, 104], [1085, 82], [1165, 108], [1245, 80], [1325, 102], [1395, 84],
      // Bottom grass strip
      [180, 976], [265, 1002], [350, 968], [435, 996], [525, 974], [615, 1004],
      [705, 968], [800, 992], [895, 970], [985, 1002], [1075, 974], [1165, 998], [1255, 972], [1345, 1002], [1420, 976],
      // Left grass strip
      [92, 220], [122, 305], [84, 395], [118, 485], [88, 575], [124, 665], [86, 755], [120, 845], [96, 920],
      // Right grass strip
      [1482, 220], [1518, 305], [1486, 395], [1522, 485], [1484, 575], [1516, 665], [1482, 755], [1518, 845], [1492, 920],
      [795, 88],
    ];
    tuftSpots.forEach(([tx, ty], idx) => {
      const texKey = idx % 2 === 0 ? "grass_tuft_a" : "grass_tuft_b";
      if (!this.textures.exists(texKey)) return;
      const tuft = this.add
        .image(tx, ty, texKey)
        .setDepth(4)
        .setScale(0.95 + (idx % 3) * 0.08)
        .setAlpha(0.9)
        .setVisible(isPlaza);
      this.hubGrassTufts.push(tuft);
      if (idx % 2 === 0) {
        this.tweens.add({
          targets: tuft,
          angle: { from: -4, to: 4 },
          scaleX: { from: tuft.scaleX * 0.96, to: tuft.scaleX * 1.04 },
          duration: 1850 + (idx % 5) * 260,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
          delay: (idx % 7) * 140,
        });
      }
    });

    // Two small traditional dome-shaped Chhaumri huts on the outer plaza grass corners
    this.hubChhaumriHuts = [];
    const chhaumriSpots = [
      { cx: 104, cy: 92, label: "Tea Chhaumri" },
      { cx: 1496, cy: 92, label: "Rest Chhaumri" },
    ];
    for (const hut of chhaumriSpots) {
      const g = this.add.graphics().setDepth(13).setVisible(isPlaza);
      // Ground shadow & mud rim
      g.fillStyle(0x1f1610, 0.22);
      g.fillEllipse(hut.cx + 3, hut.cy + 14, 92, 34);
      g.fillStyle(0xd9b88c, 1);
      g.fillEllipse(hut.cx, hut.cy + 10, 82, 28);
      g.lineStyle(2, 0x8a643d, 0.9);
      g.strokeEllipse(hut.cx, hut.cy + 10, 82, 28);
      // Woven dome thatch layers
      g.fillStyle(0x9b723f, 1);
      g.fillCircle(hut.cx, hut.cy - 2, 36);
      g.fillStyle(0xb6894b, 1);
      g.fillCircle(hut.cx - 2, hut.cy - 5, 31);
      g.fillStyle(0xcaa05e, 0.95);
      g.fillCircle(hut.cx - 3, hut.cy - 10, 23);
      // Rope rings & bound thatch crown
      g.lineStyle(2, 0x6f4d27, 0.78);
      g.strokeEllipse(hut.cx, hut.cy - 1, 66, 22);
      g.strokeEllipse(hut.cx, hut.cy - 12, 46, 15);
      g.fillStyle(0x7c572b, 1);
      g.fillCircle(hut.cx, hut.cy - 25, 6);
      // Small arched doorway facing the plaza
      g.fillStyle(0x2a1a12, 1);
      g.fillRoundedRect(hut.cx - 9, hut.cy + 3, 18, 17, { tl: 9, tr: 9, bl: 0, br: 0 });
      g.lineStyle(1.5, 0xe8b45b, 0.85);
      g.strokeRoundedRect(hut.cx - 9, hut.cy + 3, 18, 17, { tl: 9, tr: 9, bl: 0, br: 0 });

      const tag = this.add
        .text(hut.cx, hut.cy + 27, hut.label, {
          fontFamily: "Plus Jakarta Sans, sans-serif",
          fontSize: "10px",
          fontStyle: "bold",
          color: "#F4EBDD",
          backgroundColor: "rgba(20, 30, 48, 0.85)",
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(15)
        .setVisible(isPlaza);
      this.hubChhaumriHuts.push(g, tag);
    }

    // Solid boundaries & plaza landmarks
    this.solidGroup = this.physics.add.staticGroup();
    const borderWalls = [
      { x: 0, y: 0, w: this.worldWidth, h: 48 },
      { x: 0, y: this.worldHeight - 48, w: this.worldWidth, h: 48 },
      { x: 0, y: 48, w: 48, h: this.worldHeight - 96 },
      { x: this.worldWidth - 48, y: 48, w: 48, h: this.worldHeight - 96 },
    ];
    for (const w of borderWalls) {
      const z = this.add.zone(w.x + w.w / 2, w.y + w.h / 2, w.w, w.h);
      this.physics.add.existing(z, true);
      this.solidGroup.add(z);
    }

    // Central Fountain Landmark
    this.add.image(800, 520, "garden_fountain").setDepth(14).setScale(1.15);
    const fountainZone = this.add.zone(800, 520, 96, 96);
    this.physics.add.existing(fountainZone, true);
    this.solidGroup.add(fountainZone);

    // Interactive Portal 1: North Missions Gate
    this.missionPortal = { x: 800, y: 210 };
    this.add.image(800, 200, "exit_portal").setDepth(12).setScale(1.35);
    this.add
      .text(800, 150, "MISSIONS GATE [E]", {
        fontFamily: "Cinzel, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#FFE59E",
        backgroundColor: "#141E30",
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(20);

    // Interactive Portal 2: East Clothes Shop
    this.customizerSpot = { x: 1270, y: 520 };
    this.add.image(1270, 505, "spice_stall").setDepth(14);
    this.add
      .text(1270, 462, "CLOTHES SHOP [E]", {
        fontFamily: "Cinzel, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#FFE59E",
        backgroundColor: "#141E30",
        padding: { x: 9, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(20);

    // Plaza Trees, Lamps, Benches & Fluttering Flags
    const props = [
      { x: 240, y: 220, tex: "olive_tree", w: 62, h: 58 },
      { x: 1360, y: 220, tex: "olive_tree", w: 62, h: 58 },
      { x: 240, y: 860, tex: "olive_tree", w: 62, h: 58 },
      { x: 1360, y: 860, tex: "olive_tree", w: 62, h: 58 },
      { x: 560, y: 380, tex: "village_bench", w: 58, h: 26 },
      { x: 1040, y: 380, tex: "village_bench", w: 58, h: 26 },
      { x: 560, y: 690, tex: "village_bench", w: 58, h: 26 },
      { x: 1040, y: 690, tex: "village_bench", w: 58, h: 26 },
      { x: 650, y: 220, tex: "village_lamp", w: 20, h: 22 },
      { x: 950, y: 220, tex: "village_lamp", w: 20, h: 22 },
      { x: 420, y: 520, tex: "village_lamp", w: 20, h: 22 },
      { x: 1180, y: 520, tex: "village_lamp", w: 20, h: 22 },
    ];
    for (const p of props) {
      const sp = this.add.image(p.x, p.y, p.tex).setDepth(p.tex === "olive_tree" ? 44 : 15);
      if (p.tex === "olive_tree") {
        this.tweens.add({
          targets: sp,
          angle: { from: -2, to: 2 },
          duration: 2400,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }
      if (p.tex === "village_lamp") {
        const glow = this.add
          .circle(p.x, p.y - 10, 32, 0xffe49a, 0.16)
          .setDepth(40)
          .setVisible(!this.lowGraphics);
        this.hubLampGlows.push(glow);
      }
      const z = this.add.zone(p.x, p.y, p.w, p.h);
      this.physics.add.existing(z, true);
      this.solidGroup.add(z);
    }

    // Pennant flags around Mission Gatehouse
    [
      { x: 720, y: 195, tex: "cloth_flag_gold", anim: "flag_gold_wave" },
      { x: 880, y: 195, tex: "cloth_flag_teal", anim: "flag_teal_wave" },
    ].forEach((fl) => {
      const sp = this.add.sprite(fl.x, fl.y, fl.tex, 0).setDepth(18);
      if (this.anims.exists(fl.anim)) sp.play(fl.anim);
    });

    // Nearby Interaction Prompt
    this.promptText = this.add
      .text(0, 0, "", {
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#F4EBDD",
        backgroundColor: "#141E30",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(85)
      .setVisible(false);
  }

  buildLocalPlayer() {
    const app = resolveAvatarAppearance(this.localAvatar);
    ensureExplorerAvatarSheet(this, app.key, app);
    this.localTexKey = app.key;

    this.localSpeakRing = this.add
      .ellipse(800, 640, 36, 16, 0x62d98b, 0.38)
      .setStrokeStyle(2.5, 0x62d98b, 0.95)
      .setDepth(21)
      .setVisible(false);

    this.localJumpShadow = this.add
      .ellipse(800, 641, 24, 10, 0x141e30, 0.28)
      .setDepth(22);

    this.player = this.physics.add.sprite(800, 620, app.key, 0).setDepth(26);
    this.player.body.setSize(24, 22);
    this.player.body.setOffset(12, 26);
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.solidGroup);

    this.localLabel = this.add
      .text(800, 586, this.currentUser?.username || "Explorer", {
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#FFE59E",
        backgroundColor: "rgba(20, 30, 48, 0.85)",
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(65);

    this.localGestureBubble = this.add
      .text(800, 560, "", {
        fontFamily: "Plus Jakarta Sans, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#141E30",
        backgroundColor: "#F4EBDD",
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(70)
      .setVisible(false);
  }

  updateLocalAvatar(nextAvatar) {
    this.localAvatar = nextAvatar || this.localAvatar;
    const app = resolveAvatarAppearance(this.localAvatar);
    ensureExplorerAvatarSheet(this, app.key, app);
    this.localTexKey = app.key;
    if (this.player) {
      this.player.setTexture(app.key, 0);
      this.player.play(`${app.key}_idle_down`, true);
    }
    worldHubSocket.sendAvatarUpdate(this.localAvatar);
  }

  triggerLocalGesture(gesture) {
    if (!this.player) return;
    worldHubSocket.sendGesture(gesture);
    this.showGestureOnEntity(this.player, this.localGestureBubble, this.localTexKey, gesture);
  }

  triggerJump() {
    if (this.jumpZ <= 0.5 && this.jumpVel === 0) {
      this.jumpVel = 310;
    }
  }

  showGestureOnEntity(sprite, bubble, texKey, gesture) {
    const text = GESTURE_LABELS[gesture] || "Hello!";
    if (sprite && this.anims.exists(`${texKey}_emote`)) {
      sprite.play(`${texKey}_emote`, true);
    }
    if (bubble && sprite) {
      bubble.setText(text).setPosition(sprite.x, sprite.y - 54).setVisible(true).setAlpha(1);
      this.tweens.killTweensOf(bubble);
      this.tweens.add({
        targets: bubble,
        alpha: 0,
        delay: 2200,
        duration: 450,
        onComplete: () => bubble?.setVisible(false),
      });
    }
  }

  syncRemotePlayersSnapshot(players = []) {
    const selfId = this.getActiveSelfId();
    const activeIds = new Set();

    for (const p of players) {
      if (!p?.userId || p.userId === selfId) continue;
      activeIds.add(p.userId);
      let entry = this.remotePlayers.get(p.userId);
      const app = resolveAvatarAppearance(p.avatar);
      ensureExplorerAvatarSheet(this, app.key, app);

      if (!entry) {
        const speakRing = this.add
          .ellipse(p.x || 800, (p.y || 590) + 20, 36, 16, 0x62d98b, 0.38)
          .setStrokeStyle(2.5, 0x62d98b, 0.95)
          .setDepth(21)
          .setVisible(false);
        const shadow = this.add
          .ellipse(p.x || 800, (p.y || 590) + 21, 24, 10, 0x141e30, 0.28)
          .setDepth(22);
        const sprite = this.add.sprite(p.x || 800, p.y || 590, app.key, 0).setDepth(24);
        const label = this.add
          .text(p.x || 800, (p.y || 590) - 34, p.username || "Explorer", {
            fontFamily: "Plus Jakarta Sans, sans-serif",
            fontSize: "12px",
            fontStyle: "bold",
            color: "#F4EBDD",
            backgroundColor: "rgba(20, 30, 48, 0.8)",
            padding: { x: 6, y: 2 },
          })
          .setOrigin(0.5, 1)
          .setDepth(64);
        const gestureBubble = this.add
          .text(p.x || 800, (p.y || 590) - 56, "", {
            fontFamily: "Plus Jakarta Sans, sans-serif",
            fontSize: "12px",
            fontStyle: "bold",
            color: "#141E30",
            backgroundColor: "#E8B45B",
            padding: { x: 7, y: 3 },
          })
          .setOrigin(0.5, 1)
          .setDepth(69)
          .setVisible(false);

        entry = {
          userId: p.userId,
          username: p.username,
          sprite,
          shadow,
          speakRing,
          label,
          gestureBubble,
          targetX: p.x || 800,
          targetY: p.y || 590,
          dir: p.dir || "down",
          moving: Boolean(p.moving),
          jumping: Boolean(p.jumping),
          jumpZ: 0,
          jumpVel: 0,
          micEnabled: Boolean(p.micEnabled),
          micMuted: Boolean(p.micMuted),
          textureKey: app.key,
        };
        this.remotePlayers.set(p.userId, entry);
      } else {
        entry.targetX = p.x ?? entry.targetX;
        entry.targetY = p.y ?? entry.targetY;
        entry.dir = p.dir || entry.dir;
        entry.moving = Boolean(p.moving);
        entry.jumping = Boolean(p.jumping);
        entry.micEnabled = Boolean(p.micEnabled);
        entry.micMuted = Boolean(p.micMuted);
        if (entry.textureKey !== app.key) {
          entry.textureKey = app.key;
          entry.sprite.setTexture(app.key, 0);
        }
      }
    }

    // Remove departed players cleanly
    for (const [id, entry] of this.remotePlayers.entries()) {
      if (!activeIds.has(id)) {
        entry.sprite.destroy();
        entry.shadow?.destroy();
        entry.speakRing?.destroy();
        entry.label.destroy();
        entry.gestureBubble.destroy();
        this.remotePlayers.delete(id);
      }
    }
  }

  connectRealtimeSync() {
    const snap = worldHubSocket.getSnapshot();
    this.syncRemotePlayersSnapshot(snap.players);

    this.unsubSocket = worldHubSocket.subscribe((eventName, payload, latest) => {
      if (!this.sys?.isActive?.()) return;
      if (eventName === "hub:state") {
        if (latest.roomId && latest.roomId !== this.roomId) {
          this.setRoomTheme(latest.roomId);
        }
        this.syncRemotePlayersSnapshot(latest.players);
      } else if (eventName === "hub:player_joined" || eventName === "hub:player_left") {
        this.syncRemotePlayersSnapshot(latest.players);
      } else if (eventName === "hub:player_moved" && payload?.userId) {
        const entry = this.remotePlayers.get(payload.userId);
        if (entry) {
          entry.targetX = payload.x;
          entry.targetY = payload.y;
          entry.dir = payload.dir || entry.dir;
          entry.moving = Boolean(payload.moving);
          if (payload.jumping && !entry.jumping && entry.jumpZ <= 1) {
            entry.jumpVel = 310;
          }
          entry.jumping = Boolean(payload.jumping);
        }
      } else if (eventName === "hub:player_avatar" && payload?.userId) {
        const entry = this.remotePlayers.get(payload.userId);
        if (entry && payload.avatar) {
          const app = resolveAvatarAppearance(payload.avatar);
          ensureExplorerAvatarSheet(this, app.key, app);
          entry.textureKey = app.key;
          entry.sprite.setTexture(app.key, 0);
        }
      } else if (eventName === "hub:player_voice" && payload?.userId) {
        const entry = this.remotePlayers.get(payload.userId);
        if (entry) {
          entry.micEnabled = Boolean(payload.micEnabled);
          entry.micMuted = Boolean(payload.micMuted);
        }
      } else if (eventName === "hub:player_gesture" && payload?.userId) {
        if (payload.userId === this.getActiveSelfId()) return;
        const entry = this.remotePlayers.get(payload.userId);
        if (entry) {
          this.showGestureOnEntity(entry.sprite, entry.gestureBubble, entry.textureKey, payload.gesture);
        }
      }
    });
  }

  setupControls() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      w: Phaser.Input.Keyboard.KeyCodes.W,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      e: Phaser.Input.Keyboard.KeyCodes.E,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
    });
    this.keys.e.on("down", () => !this.isPausedExternal && this.triggerActionOnce("interact"));
    this.keys.space.on("down", () => !this.isPausedExternal && this.triggerActionOnce("jump"));

    const normalizeKey = (e) => {
      if (e.code) return e.code;
      const k = (e.key || "").toLowerCase();
      if (k === "w") return "KeyW";
      if (k === "a") return "KeyA";
      if (k === "s") return "KeyS";
      if (k === "d") return "KeyD";
      if (k === "e") return "KeyE";
      if (k === " ") return "Space";
      return e.key;
    };
    this.onDomKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      const code = normalizeKey(e);
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }
      if (!e.repeat && !this.isPausedExternal) {
        if (code === "Space") this.triggerActionOnce("jump");
        else if (code === "KeyE") this.triggerActionOnce("interact");
      }
      this.domHeldKeys.add(code);
      if (e.key && e.key.length === 1) this.domHeldKeys.add(e.key.toLowerCase());
    };
    this.onDomKeyUp = (e) => {
      const code = normalizeKey(e);
      this.domHeldKeys.delete(code);
      if (e.key && e.key.length === 1) this.domHeldKeys.delete(e.key.toLowerCase());
    };
    this.onDomBlur = () => {
      this.domHeldKeys.clear();
      this.virtualStick = { x: 0, y: 0 };
      this.input?.keyboard?.resetKeys?.();
      if (this.player?.body) this.player.body.setVelocity(0, 0);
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

  triggerActionOnce(action) {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const last = this.lastActionTriggerAt[action] || 0;
    if (now - last < 160) return;
    this.lastActionTriggerAt[action] = now;
    if (action === "interact") this.tryInteract();
    else if (action === "jump") this.triggerJump();
  }

  setSettings(settings) {
    this.lowGraphics = Boolean(settings?.lowGraphics);
    for (const glow of this.hubLampGlows || []) {
      glow.setVisible(!this.lowGraphics);
    }
  }

  triggerInteract() {
    if (!this.isPausedExternal) this.tryInteract();
  }

  setVirtualStick(x, y) {
    this.virtualStick = {
      x: Math.max(-1, Math.min(1, Number(x) || 0)),
      y: Math.max(-1, Math.min(1, Number(y) || 0)),
    };
  }

  setPaused(paused) {
    this.isPausedExternal = Boolean(paused);
    this.domHeldKeys.clear();
    this.virtualStick = { x: 0, y: 0 };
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

  tryInteract() {
    if (!this.player) return;
    const dPortal = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.missionPortal.x,
      this.missionPortal.y
    );
    if (dPortal <= 95) {
      this.callbacks.onEnterMissions?.();
      return;
    }
    const dCust = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.customizerSpot.x,
      this.customizerSpot.y
    );
    if (dCust <= 95) {
      this.callbacks.onOpenCustomizer?.();
    }
  }

  update(_time, delta) {
    const dt = Math.min(delta / 1000, 0.05);
    this.gamepadState = this.gamepad ? this.gamepad.poll() : null;
    if (this.gamepadState?.connected && !this.isPausedExternal) {
      if (this.gamepadState.justPressed.jump) this.triggerActionOnce("jump");
      if (this.gamepadState.justPressed.interact) this.triggerActionOnce("interact");
    }
    if (this.player?.body && !this.isPausedExternal) {
      this.updateLocalMovement(dt);
    }
    this.updateRemotePlayers(dt);
    this.updatePrompts();
  }

  updateLocalMovement(dt) {
    let ix = 0;
    let iy = 0;
    const held = this.domHeldKeys;
    if (this.cursors.left.isDown || this.keys.a.isDown || held.has("ArrowLeft") || held.has("KeyA") || held.has("a")) ix -= 1;
    if (this.cursors.right.isDown || this.keys.d.isDown || held.has("ArrowRight") || held.has("KeyD") || held.has("d")) ix += 1;
    if (this.cursors.up.isDown || this.keys.w.isDown || held.has("ArrowUp") || held.has("KeyW") || held.has("w")) iy -= 1;
    if (this.cursors.down.isDown || this.keys.s.isDown || held.has("ArrowDown") || held.has("KeyS") || held.has("s")) iy += 1;

    if (Math.abs(this.virtualStick.x) > 0.12 || Math.abs(this.virtualStick.y) > 0.12) {
      ix += this.virtualStick.x;
      iy += this.virtualStick.y;
    }
    if (this.gamepadState?.connected) {
      ix += this.gamepadState.moveX;
      iy += this.gamepadState.moveY;
    }

    const mag = Math.hypot(ix, iy);
    const moving = mag > 0.08;
    if (moving) {
      ix /= Math.max(1, mag);
      iy /= Math.max(1, mag);
      if (Math.abs(ix) >= Math.abs(iy)) {
        this.facingDir = ix > 0 ? "right" : "left";
      } else {
        this.facingDir = iy > 0 ? "down" : "up";
      }
      this.player.body.setVelocity(ix * 245, iy * 245);
    } else {
      this.player.body.setVelocity(0, 0);
    }

    // Visual vertical jump hop (keeps grounded Arcade Physics hitbox clean)
    if (this.jumpZ > 0 || this.jumpVel !== 0) {
      this.jumpZ += this.jumpVel * dt;
      this.jumpVel -= 1050 * dt;
      if (this.jumpZ <= 0) {
        this.jumpZ = 0;
        this.jumpVel = 0;
      }
    }
    const jumping = this.jumpZ > 1.5;
    this.player.setOrigin(0.5, 0.5 + this.jumpZ / 52);

    const animDir = this.facingDir === "left" || this.facingDir === "right" ? "side" : this.facingDir;
    this.player.setFlipX(this.facingDir === "left");
    const emotePlaying =
      this.player.anims.isPlaying && this.player.anims.currentAnim?.key === `${this.localTexKey}_emote`;
    if (!emotePlaying) {
      this.player.play(
        moving ? `${this.localTexKey}_walk_${animDir}` : `${this.localTexKey}_idle_${animDir}`,
        true
      );
    }

    const shadowScale = Math.max(0.58, 1 - this.jumpZ / 95);
    this.localJumpShadow?.setPosition(this.player.x, this.player.y + 21).setScale(shadowScale);

    const selfId = this.getActiveSelfId();
    const isSpeaking = selfId && this.speakingUserIds.has(selfId);
    this.localSpeakRing
      ?.setPosition(this.player.x, this.player.y + 20)
      .setVisible(Boolean(isSpeaking));

    this.localLabel.setPosition(this.player.x, this.player.y - 34 - this.jumpZ);
    if (this.localGestureBubble?.visible) {
      this.localGestureBubble.setPosition(this.player.x, this.player.y - 54 - this.jumpZ);
    }

    const now = performance.now();
    if (
      ((moving || jumping) && now - this.lastMoveEmitAt >= 48) ||
      (!moving && this.wasMoving) ||
      jumping !== this.wasJumping
    ) {
      this.lastMoveEmitAt = now;
      this.wasMoving = moving;
      this.wasJumping = jumping;
      worldHubSocket.sendMove(this.player.x, this.player.y, this.facingDir, moving, jumping);
    }
  }

  updateRemotePlayers(dt) {
    for (const entry of this.remotePlayers.values()) {
      const dx = entry.targetX - entry.sprite.x;
      const dy = entry.targetY - entry.sprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 2) {
        const lerp = Math.min(1, dt * 14);
        entry.sprite.x += dx * lerp;
        entry.sprite.y += dy * lerp;
      } else {
        entry.sprite.x = entry.targetX;
        entry.sprite.y = entry.targetY;
      }

      if (entry.jumpZ > 0 || entry.jumpVel !== 0) {
        entry.jumpZ += entry.jumpVel * dt;
        entry.jumpVel -= 1050 * dt;
        if (entry.jumpZ <= 0) {
          entry.jumpZ = 0;
          entry.jumpVel = 0;
        }
      }
      entry.sprite.setOrigin(0.5, 0.5 + entry.jumpZ / 52);
      const shadowScale = Math.max(0.58, 1 - entry.jumpZ / 95);
      entry.shadow?.setPosition(entry.sprite.x, entry.sprite.y + 21).setScale(shadowScale);

      const isSpeaking = this.speakingUserIds.has(entry.userId);
      entry.speakRing
        ?.setPosition(entry.sprite.x, entry.sprite.y + 20)
        .setVisible(Boolean(isSpeaking));

      const animDir = entry.dir === "left" || entry.dir === "right" ? "side" : entry.dir;
      entry.sprite.setFlipX(entry.dir === "left");
      const emotePlaying =
        entry.sprite.anims.isPlaying &&
        entry.sprite.anims.currentAnim?.key === `${entry.textureKey}_emote`;
      if (!emotePlaying) {
        const actuallyMoving = entry.moving || dist > 6;
        const animKey = actuallyMoving
          ? `${entry.textureKey}_walk_${animDir}`
          : `${entry.textureKey}_idle_${animDir}`;
        if (this.anims.exists(animKey)) {
          entry.sprite.play(animKey, true);
        }
      }

      const micSuffix = isSpeaking ? " [Speaking]" : entry.micEnabled ? (entry.micMuted ? " [Muted]" : " [Mic]") : "";
      entry.label.setText(`${entry.username || "Explorer"}${micSuffix}`);
      entry.label.setPosition(entry.sprite.x, entry.sprite.y - 34 - entry.jumpZ);
      if (entry.gestureBubble?.visible) {
        entry.gestureBubble.setPosition(entry.sprite.x, entry.sprite.y - 54 - entry.jumpZ);
      }
    }
  }

  updatePrompts() {
    if (!this.player) return;
    const dPortal = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.missionPortal.x,
      this.missionPortal.y
    );
    const dCust = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.customizerSpot.x,
      this.customizerSpot.y
    );
    let nextPromptKind = "";
    if (dPortal <= 95) {
      nextPromptKind = "Play Missions";
      this.promptText.setText("[E] Play Missions").setPosition(this.missionPortal.x, this.missionPortal.y - 46).setVisible(true);
    } else if (dCust <= 95) {
      nextPromptKind = "Clothes Shop";
      this.promptText.setText("[E] Change Clothes").setPosition(this.customizerSpot.x, this.customizerSpot.y - 46).setVisible(true);
    } else {
      this.promptText.setVisible(false);
    }
    if (nextPromptKind !== this.lastPromptKind) {
      this.lastPromptKind = nextPromptKind;
      this.callbacks.onPromptChange?.(nextPromptKind);
    }
  }

  registerLifecycleCleanup() {
    const cleanup = () => {
      if (this._cleanedUp) return;
      this._cleanedUp = true;
      this.domHeldKeys.clear();
      this.unsubSocket?.();
      this.unsubSocket = null;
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
}

export const LEVEL_CONFIGS = {
  1: {
    id: 1,
    worldWidth: 2860,
    worldHeight: 720,
    darkness: 0.14,
    spawn: { x: 110, y: 540 },
    skyTop: 0x101a2e,
    skyBottom: 0x26394a,
    urduSign: { x: 280, y: 465, text: "بازارِ نور", sub: "LANTERN BAZAAR" },
    platforms: [
      { x: 0, y: 620, w: 720, h: 100, style: "street" },
      { x: 470, y: 530, w: 170, h: 24, style: "awning" },
      { x: 690, y: 450, w: 320, h: 270, style: "rooftop" },
      { x: 1120, y: 450, w: 340, h: 270, style: "rooftop" },
      // 330px Rescue Line gap between x=1460 and x=1790
      { x: 1790, y: 430, w: 380, h: 290, style: "rooftop" },
      { x: 2020, y: 342, w: 220, h: 24, style: "awning" },
      { x: 2280, y: 430, w: 580, h: 290, style: "rooftop" },
    ],
    props: [
      { type: "rickshaw", x: 260, y: 572 },
      { type: "rickshaw", x: 560, y: 572 },
    ],
    anchors: [
      { id: "m1_anchor_1", x: 1625, y: 265, label: "Rescue Line Anchor" },
    ],
    clues: [
      { id: "m1_soot_receipt", x: 840, y: 418, requiresFanoos: false },
      { id: "m1_broken_brass", x: 2130, y: 310, requiresFanoos: false },
    ],
    fragments: [
      { id: "m1_f1", x: 555, y: 492 },
      { id: "m1_f2", x: 1625, y: 335 },
      { id: "m1_f3", x: 2470, y: 392 },
    ],
    checkpoints: [
      { id: "m1_cp1", x: 1270, y: 450, name: "Mid-Rooftop Brazier" },
    ],
    hidingSpots: [],
    guards: [],
    switches: [],
    gates: [],
    exit: { x: 2710, y: 430 },
  },

  2: {
    id: 2,
    worldWidth: 3000,
    worldHeight: 720,
    darkness: 0.36,
    spawn: { x: 110, y: 525 },
    skyTop: 0x0d1626,
    skyBottom: 0x203244,
    urduSign: { x: 340, y: 430, text: "پارچہ گلی", sub: "THE CLOTH LANE" },
    platforms: [
      { x: 0, y: 600, w: 1750, h: 120, style: "street" },
      { x: 250, y: 515, w: 150, h: 22, style: "awning" },
      { x: 470, y: 435, w: 230, h: 22, style: "awning" },
      { x: 780, y: 375, w: 260, h: 22, style: "awning" },
      { x: 1750, y: 600, w: 280, h: 120, style: "street" },
      { x: 1850, y: 515, w: 150, h: 22, style: "awning" },
      { x: 2070, y: 465, w: 350, h: 255, style: "rooftop" },
      { x: 2510, y: 480, w: 490, h: 240, style: "rooftop" },
    ],
    props: [
      { type: "rickshaw", x: 185, y: 552 },
    ],
    anchors: [],
    clues: [
      { id: "m2_dyed_fabric", x: 760, y: 562, requiresFanoos: true },
      { id: "m2_guard_orders", x: 2240, y: 432, requiresFanoos: false },
    ],
    fragments: [
      { id: "m2_f1", x: 590, y: 398 },
      { id: "m2_f2", x: 1180, y: 562 },
      { id: "m2_f3", x: 2350, y: 428 },
    ],
    checkpoints: [
      { id: "m2_cp1", x: 545, y: 435, name: "Upper Canopy Loom" },
    ],
    hidingSpots: [
      { id: "m2_hide_1", x: 430, y: 600 },
      { id: "m2_hide_2", x: 970, y: 600 },
      { id: "m2_hide_3", x: 1470, y: 600 },
    ],
    guards: [
      { id: "m2_g1", x: 920, y: 600, minX: 500, maxX: 1380 },
    ],
    switches: [
      { id: "m2_gate_switch", x: 910, y: 375, targetGateId: "m2_gate", label: "Pulley Counterweight" },
    ],
    gates: [
      { id: "m2_gate", x: 1620, y: 440, w: 36, h: 160 },
    ],
    exit: { x: 2850, y: 480 },
  },

  3: {
    id: 3,
    worldWidth: 3350,
    worldHeight: 720,
    darkness: 0.74,
    spawn: { x: 110, y: 530 },
    skyTop: 0x09101c,
    skyBottom: 0x182536,
    urduSign: { x: 260, y: 440, text: "گودام ۳", sub: "GODOWN NO. 3" },
    platforms: [
      { x: 0, y: 610, w: 980, h: 110, style: "stone" },
      { x: 1050, y: 535, w: 170, h: 22, style: "fanoos_bridge" },
      { x: 1290, y: 470, w: 340, h: 250, style: "stone" },
      // 330px Rescue Line chasm between x=1630 and x=1960
      { x: 1960, y: 520, w: 820, h: 200, style: "stone" },
      { x: 2150, y: 425, w: 165, h: 22, style: "awning" },
      { x: 2385, y: 365, w: 210, h: 22, style: "awning" },
      { x: 2800, y: 520, w: 550, h: 200, style: "stone" },
    ],
    props: [],
    anchors: [
      { id: "m3_anchor_1", x: 1795, y: 270, label: "Vault Rafter Anchor" },
    ],
    clues: [
      { id: "m3_mural_glyph", x: 610, y: 572, requiresFanoos: true },
      { id: "m3_master_key", x: 2950, y: 484, requiresFanoos: false },
    ],
    fragments: [
      { id: "m3_f1", x: 500, y: 572 },
      { id: "m3_f2", x: 1135, y: 495 },
      { id: "m3_f3", x: 1795, y: 340 },
      { id: "m3_f4", x: 2230, y: 388 },
    ],
    checkpoints: [
      { id: "m3_cp1", x: 1410, y: 470, name: "Warehouse Catwalk Brazier" },
    ],
    hidingSpots: [
      { id: "m3_hide_1", x: 350, y: 610 },
      { id: "m3_hide_2", x: 800, y: 610 },
      { id: "m3_hide_3", x: 2080, y: 520 },
      { id: "m3_hide_4", x: 2560, y: 520 },
    ],
    guards: [
      { id: "m3_g1", x: 650, y: 610, minX: 410, maxX: 920 },
      { id: "m3_g2", x: 2320, y: 520, minX: 2135, maxX: 2510 },
    ],
    switches: [
      { id: "m3_vault_switch", x: 2490, y: 365, targetGateId: "m3_vault_gate", label: "Astrolabe Vault Valve" },
    ],
    gates: [
      { id: "m3_vault_gate", x: 2720, y: 360, w: 36, h: 160 },
    ],
    exit: { x: 3190, y: 520 },
  },
};

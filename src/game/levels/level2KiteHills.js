// Level 2: Whispering Kite Hills ("پتنگ پہاڑیاں") — Breezy Terrace
// 3 Main Missions:
//   Mission 4: Runaway Carts on Switchbacks (Dodge fast downhill carts or take high rope swing & engage Catch-Brake)
//   Mission 5: Hill Fire Danger (Stay in fresh air above smoke, warn 2 hikers & signal Safe Upwind Lookout)
//   Mission 6: Guarded Wood Yard (Sneak past guard, unlatch yard gate, reveal hidden wood wall [F] & take Fake Wood Book)
// 2 Optional Side Challenges (Cliffside Kite Rope Swing, Terrace Vine Shortcut)

export const LEVEL_2_KITE_HILLS = {
  levelId: 2,
  name: "Whispering Kite Hills",
  urduLabel: "پتنگ پہاڑیاں",
  theme: "kite_hills",
  timeOfDay: "afternoon",
  timeLabel: "Breezy Terrace",
  defaultAmbience: "forest",
  defaultZoneName: "Bamboo Terrace Trail",
  worldWidth: 2560,
  worldHeight: 1760,
  spawn: { x: 170, y: 890 },
  missionSpawns: {
    4: { x: 170, y: 890 },
    5: { x: 1050, y: 780 },
    6: { x: 1560, y: 880 },
  },
  ambientDarkness: { active: false, alpha: 0 },

  terrainZones: [
    { x: 0, y: 0, w: 2560, h: 1760, texture: "tile_garden_grass" },
    { x: 60, y: 820, w: 1200, h: 160, texture: "tile_dirt_path", label: "Switchback Cart Trail" },
    { x: 860, y: 540, w: 620, h: 620, texture: "tile_upper_terrace", label: "Chime Terrace Overlook" },
    { x: 1460, y: 780, w: 880, h: 180, texture: "tile_upper_terrace", label: "Wood Yard Road" },
    { x: 1120, y: 200, w: 220, h: 360, texture: "tile_dirt_path", label: "Upwind Cliff Lookout" },
    { x: 36, y: 1240, w: 2488, h: 150, texture: "tile_river_water" },
    { x: 1780, y: 1410, w: 560, h: 220, texture: "tile_dirt_path", label: "South Canal Steps" },
    { x: 1860, y: 120, w: 520, h: 250, texture: "tile_upper_terrace", label: "Cliffside Kite Post" },
  ],

  waterZones: [
    { x: 36, y: 1240, w: 2488, h: 150 },
    { x: 1680, y: 100, w: 180, h: 320 },
  ],

  bridges: [
    { id: "l2_bamboo_bridge_1", x: 590, y: 820, w: 180, h: 160, texture: "tile_wood_pier", activeByDefault: true },
    { id: "l2_south_bridge", x: 1920, y: 1228, w: 180, h: 180, texture: "tile_wood_pier", activeByDefault: true },
  ],

  buildings: [
    { id: "b2_lookout_chhaumri", name: "Safe Upwind Chhaumri", archStyle: "chhaumri", doorSide: "south", x: 960, y: 170, w: 320, h: 210, roofColor: "#C89F72", roofTrim: "#8B5E34", floorTexture: "tile_interior_floor" },
    { id: "b2_greenhouse", name: "Guarded Wood Yard", archStyle: "workshop_gable", windowLit: true, x: 1680, y: 450, w: 460, h: 320, roofColor: "#6B4A34", roofTrim: "#E8B45B", floorTexture: "tile_interior_floor" },
  ],

  walls: [
    { x: 0, y: 0, w: 2560, h: 36, color: "#4A6F3B" },
    { x: 0, y: 1724, w: 2560, h: 36, color: "#4A6F3B" },
    { x: 0, y: 36, w: 36, h: 1688, color: "#4A6F3B" },
    { x: 2524, y: 36, w: 36, h: 1688, color: "#4A6F3B" },

    // Logging Yard Compound walls (south door x: 1860..1960)
    { x: 1680, y: 450, w: 460, h: 20, color: "#6B4A34" },
    { x: 1680, y: 450, w: 20, h: 320, color: "#6B4A34" },
    { x: 2120, y: 450, w: 20, h: 320, color: "#6B4A34" },
    { x: 1680, y: 750, w: 180, h: 20, color: "#6B4A34" },
    { x: 1960, y: 750, w: 180, h: 20, color: "#6B4A34" },
  ],

  secretWalls: [
    { id: "l2_vine_wall", x: 1860, y: 580, w: 200, h: 20, color: "#6B4A34", label: "Hidden Wood Wall", missionId: 6 },
  ],

  doors: [
    {
      id: "l2_greenhouse_door",
      x: 1910,
      y: 760,
      w: 100,
      h: 22,
      kind: "vent_door",
      label: "Wood Yard Gate (Pull East Wall Latch)",
      missingKeyHint: "Sneak east to the Side Yard Latch [E] beside the yard wall!",
    },
  ],

  // M4: Runaway Logging Carts barreling down Switchback Trail (halted by l2_cart_brake)
  trafficHazards: [
    {
      id: "l2_runaway_upper",
      missionId: 4,
      stoppedByTaskId: "l2_cart_brake",
      x1: 1030,
      y1: 855,
      x2: 290,
      y2: 855,
      speed: 205,
      loop: true,
      hitMsg: "Hit by a fast wood cart! Wait for a clear gap or swing high with [Q].",
    },
    {
      id: "l2_runaway_lower",
      missionId: 4,
      stoppedByTaskId: "l2_cart_brake",
      x1: 310,
      y1: 930,
      x2: 1030,
      y2: 930,
      speed: 220,
      loop: true,
      hitMsg: "Bumped by a hill cart! Reach the Cart Brake [E] at the top.",
    },
    {
      id: "l2_runaway_ridge",
      missionId: 4,
      difficultyMin: "medium",
      stoppedByTaskId: "l2_cart_brake",
      x1: 870,
      y1: 825,
      x2: 1120,
      y2: 825,
      speed: 215,
      loop: true,
      hitMsg: "Watch out for the ridge cart near the Brake!",
    },
  ],

  telegraphStrikes: [
    {
      id: "l2_hill_rocks",
      missionId: 4,
      difficultyMin: "hard",
      kind: "debris",
      x: 980,
      y: 820,
      spread: 95,
      radius: 34,
      triggerRadius: 190,
      intervalMs: 2500,
      stopWhenMissionDone: 4,
    },
  ],

  // M5: Brushfire Smoke Plumes — stay in clean air!
  smokeZones: [
    { id: "l2_smoke_1", missionId: 5, x: 930, y: 905, radius: 115 },
    { id: "l2_smoke_2", missionId: 5, x: 1170, y: 925, radius: 120 },
    { id: "l2_smoke_3", missionId: 5, x: 1380, y: 895, radius: 115 },
    { id: "l2_smoke_4", missionId: 5, difficultyMin: "hard", x: 1150, y: 740, radius: 95 },
  ],

  fireEmbers: [
    { id: "l2_fire_1", missionId: 5, x: 890, y: 1090 },
    { id: "l2_fire_2", missionId: 5, x: 1050, y: 1130 },
    { id: "l2_fire_3", missionId: 5, x: 1230, y: 1125 },
    { id: "l2_fire_4", missionId: 5, x: 1390, y: 1075 },
  ],

  // M6: Stealth Yard Patrols & Cover Bushes
  coverSpots: [
    { id: "l2_bush_1", x: 1605, y: 760, radius: 42 },
    { id: "l2_bush_2", x: 1755, y: 865, radius: 42 },
    { id: "l2_bush_3", x: 2045, y: 865, radius: 42 },
    { id: "l2_bush_4", x: 1745, y: 660, radius: 40 },
    { id: "l2_bush_5", x: 2050, y: 660, radius: 40 },
  ],

  guards: [
    {
      id: "l2_fire_watch",
      role: "helpful",
      missionId: 5,
      name: "Fire Watch Guard",
      x: 1120,
      y: 580,
      mood: "determined",
      dialogueText: "Dry grass started the fire south! Stay uphill in clean air, warn both hikers [E], and raise the Safe Flag north at Lookout Hut!",
    },
    {
      id: "l2_logger_guard_ext",
      role: "social",
      missionId: 6,
      name: "Yard Hauler Tariq",
      x: 1910,
      y: 795,
      mood: "worried",
      requiresClueId: "m2c_greenhouse_keynote",
      blockRadius: 48,
      blockZone: { x: 1860, y: 775, w: 100, h: 55 },
      pushBackDir: "down",
      moveAfterResolveX: 1810,
      moveAfterResolveY: 825,
      blockedText: "Hey, only truck workers go past this yard gate! Nobody here is hiding anything!",
      resolvedText: "Wait—you found that note about fake wood tags?! Take the side gate latch east [E], I won't stop you!",
    },
    {
      id: "l2_logger_guard_int",
      role: "hostile",
      missionId: 6,
      speed: 78,
      chaseSpeed: 128,
      visionRange: 175,
      fovDeg: 62,
      catchMsg: "Caught inside the wood yard! Toss a pebble [Q] to turn the guard.",
      waypoints: [
        { x: 1740, y: 690 },
        { x: 2055, y: 690 },
        { x: 2055, y: 595 },
        { x: 1745, y: 595 },
      ],
    },
    {
      id: "l2_logger_guard_yard_hard",
      role: "hostile",
      missionId: 6,
      difficultyMin: "hard",
      speed: 82,
      chaseSpeed: 132,
      visionRange: 170,
      fovDeg: 62,
      catchMsg: "Spotted by the side gate! Hide in bushes [Shift] or toss a pebble [Q].",
      waypoints: [
        { x: 2170, y: 790 },
        { x: 2170, y: 620 },
      ],
    },
  ],

  critters: [],
  chimeBells: [],

  grappleRings: [
    { id: "l2_ravine_bypass", missionId: 4, x: 510, y: 785, targetX: 830, targetY: 785, bidirectional: true, skipIfPastX: 840, label: "Swing Over Cart Switchbacks [Q]" },
    { id: "l2_cliff_rope", x: 1620, y: 240, targetX: 1940, targetY: 240, optionalChallengeId: "opt_l2_high_kite", label: "Swing to Cliff Kite Post [Q]" },
    { id: "l2_cliff_rope_back", x: 1890, y: 240, targetX: 1590, targetY: 240, label: "Swing Back [Q]" },
  ],

  shortcutGates: [
    { id: "l2_vine_shortcut", x: 420, y: 610, targetX: 890, targetY: 610, optionalChallengeId: "opt_l2_shortcut", label: "Terrace Vine Shortcut [E]" },
  ],

  pushBlocks: [],

  taskNodes: [
    // M4: Two-stage cart braking — Upper Hill Wedge first, then Hill Catch-Brake!
    {
      id: "l2_upper_wedge",
      missionId: 4,
      order: 1,
      priorityFirst: true,
      x: 900,
      y: 745,
      texture: "lever_switch",
      sound: "switch",
      verb: "Lock Wedge",
      label: "Upper Hill Wedge",
      doneToast: "Upper Wedge locked! Now cross and pull the main Hill Catch-Brake!",
    },
    {
      id: "l2_cart_brake",
      missionId: 4,
      order: 2,
      requiresOrder: 2,
      x: 1070,
      y: 895,
      texture: "mill_brake",
      sound: "switch",
      verb: "Pull Brake",
      label: "Hill Catch-Brake",
      doneToast: "Brake locked — all runaway hill carts stopped safely!",
    },
    // M5: Warn both overlook hikers & rally safely upwind (no solo firefighting)
    {
      id: "l2_hiker_west",
      missionId: 5,
      order: 1,
      x: 900,
      y: 845,
      texture: "beacon_post",
      doneTexture: "beacon_post_lit",
      sound: "beacon",
      verb: "Warn Hiker",
      label: "Warn West Hiker",
      doneToast: "West hiker is heading up to clean air!",
    },
    {
      id: "l2_hiker_east",
      missionId: 5,
      order: 1,
      x: 1410,
      y: 825,
      texture: "beacon_post",
      doneTexture: "beacon_post_lit",
      sound: "beacon",
      verb: "Warn Hiker",
      label: "Warn East Hiker",
      doneToast: "East hiker is heading up to clean air!",
    },
    {
      id: "l2_upwind_rally",
      missionId: 5,
      order: 2,
      requiresOrder: 2,
      x: 1120,
      y: 315,
      texture: "sluice_gate",
      doneTexture: "sluice_gate_open",
      sound: "chime",
      verb: "Raise Safe Flag",
      label: "Lookout Safe Post",
      doneToast: "Hikers are safe in fresh air — fire helpers are on the way!",
    },
    // M6: Unlatch compound door externally + free Yard Songbirds + turn in Ledger to Ranger Salma
    {
      id: "l2_yard_latch",
      missionId: 6,
      order: 1,
      priorityFirst: true,
      x: 2175,
      y: 685,
      texture: "lever_switch",
      unlocksDoorId: "l2_greenhouse_door",
      verb: "Open Gate",
      label: "Side Yard Latch",
      doneToast: "Yard gate opened — sneak inside, free the Songbirds, and find the Fake Wood Book!",
    },
    {
      id: "l2_yard_birds",
      missionId: 6,
      order: 2,
      x: 2045,
      y: 515,
      texture: "caged_wildlife",
      doneTexture: "bloom_garden",
      sound: "bloom",
      verb: "Free Birds",
      label: "Trapped Songbirds",
      doneToast: "Songbirds released back into the forest canopy!",
    },
    {
      id: "l2_witness_post",
      missionId: 6,
      order: 3,
      requiresItem: "m6_logging_ledger",
      missingItemMsg: "Shine your Lamp [F] on the hidden wood wall inside the yard and take the Fake Wood Book!",
      x: 1565,
      y: 920,
      texture: "beacon_post",
      doneTexture: "beacon_post_lit",
      sound: "beacon",
      verb: "Give Book",
      label: "Ranger Salma Post",
      doneToast: "Fake Wood Book given to Rangers — wood camp closed!",
    },
  ],

  missionRules: {
    4: { taskNodes: 2, rewardLanternId: "lantern_04" },
    5: { taskNodes: 3, rewardLanternId: "lantern_05", dialogueKey: "chimes_solved" },
    6: { taskNodes: 3, secretWalls: 1, rewardLanternId: "lantern_06", dialogueKey: "greenhouse_healed" },
  },

  missionItems: [
    { id: "m6_logging_ledger", missionId: 6, texture: "clue_scroll", x: 1910, y: 505, label: "Fake Wood Book" },
    { id: "l2_cliff_kite", missionId: 0, kind: "optional", texture: "kite_collectible", x: 2140, y: 230, optionalChallengeId: "opt_l2_high_kite", label: "Cliffside Kite" },
  ],

  deliveryTargets: [],

  npcs: [
    { id: "npc_keeper_l2", name: "Trail Helper", x: 1070, y: 815, texture: "npc_elder", dialogueText: "Greedy haulers overloaded those wood carts and snapped the brakes! Swing over on the Gold Rope Ring [Q] or dodge gaps, lock the Upper Wedge, and pull the Brake [E]!" },
    { id: "npc_salma_l2", name: "Ranger Salma · سلمیٰ", x: 1545, y: 845, texture: "npc_salma", dialogueText: "Smoke from the south fire is blowing up here! Stay in fresh air above the smoke, warn both hikers [E], and signal Safe at Lookout Hut—never step into flames!" },
  ],

  clues: [
    { id: "m2_tariq_testimony", missionId: 4, x: 460, y: 840, texture: "clue_scroll" },
    { id: "m2a_tortoise_clover", missionId: 4, x: 845, y: 805, texture: "clue_footprint" },
    { id: "m2_haveli_mural", missionId: 5, x: 1120, y: 710, requiresFanoos: true, texture: "clue_scroll" },
    { id: "m2b_chime_carving", missionId: 5, x: 1275, y: 760, texture: "clue_scroll" },
    { id: "m2c_greenhouse_keynote", missionId: 6, x: 1700, y: 830, texture: "clue_scroll" },
    { id: "m2c_jasmine_trail", missionId: 6, x: 1775, y: 635, requiresFanoos: true, texture: "clue_footprint" },
  ],

  lanterns: [
    { id: "lantern_04", missionId: 4, x: 1020, y: 920, rewardLocked: true },
    { id: "lantern_05", missionId: 5, x: 1180, y: 420, rewardLocked: true },
    { id: "lantern_06", missionId: 6, x: 1620, y: 920, rewardLocked: true },
  ],

  fragments: [
    { id: "frag_l2_1", x: 2240, y: 240 },
    { id: "frag_l2_2", x: 1120, y: 210 },
    { id: "frag_l2_3", x: 1720, y: 1540 },
  ],

  coins: [
    { id: "c_l2_1", x: 340, y: 890 }, { id: "c_l2_2", x: 460, y: 890 }, { id: "c_l2_3", x: 800, y: 890 },
    { id: "c_l2_4", x: 1020, y: 690 }, { id: "c_l2_5", x: 1200, y: 690 }, { id: "c_l2_6", x: 1350, y: 810 },
    { id: "c_l2_7", x: 1200, y: 460 }, { id: "c_l2_8", x: 1200, y: 340 }, { id: "c_l2_9", x: 2040, y: 220 },
    { id: "c_l2_10", x: 2040, y: 620 }, { id: "c_l2_11", x: 1990, y: 1310 }, { id: "c_l2_12", x: 2080, y: 1500 },
  ],

  worldEffects: [
    { id: "we_l2_m4_a", missionId: 4, kind: "garden", x: 540, y: 770, label: "Trailhead Wildflowers" },
    { id: "we_l2_m4_b", missionId: 4, kind: "garden", x: 740, y: 1020, label: "Switchback Clover Bed" },
    { id: "we_l2_m5_a", missionId: 5, kind: "bunting", x: 1100, y: 580, label: "Lookout Safe Banner West" },
    { id: "we_l2_m5_b", missionId: 5, kind: "bunting", x: 1260, y: 580, label: "Lookout Safe Banner East" },
    { id: "we_l2_m6_a", missionId: 6, kind: "garden", x: 1750, y: 810, label: "Sapling Grove West" },
    { id: "we_l2_m6_b", missionId: 6, kind: "garden", x: 2060, y: 810, label: "Sapling Grove East" },
    { id: "we_l2_m6_c", missionId: 6, kind: "lamp", x: 1910, y: 790, label: "Ranger Outpost Lamp" },
  ],

  chests: [
    { id: "chest_l2_cliff", x: 2290, y: 220, coins: 40, label: "Cliffside Kite Chest" },
    { id: "chest_l2_lookout", x: 1030, y: 260, coins: 30, label: "Lookout Chhaumri Chest" },
  ],

  checkpoints: [
    { id: "l2_cp_west", x: 240, y: 890, label: "Hill Entrance" },
    { id: "l2_cp_terrace", x: 1160, y: 780, label: "Chime Terrace" },
  ],

  regionPortals: [
    {
      id: "gate_l2_to_l1",
      x: 80,
      y: 890,
      targetLevelId: 1,
      targetSpawn: { x: 2350, y: 890 },
      unlockMissionRequired: 0,
      label: "West Path -> Gulzar Village",
    },
    {
      id: "gate_l2_to_l3",
      x: 2240,
      y: 1520,
      targetLevelId: 3,
      targetSpawn: { x: 220, y: 240 },
      unlockMissionRequired: 6,
      label: "South Canal Steps -> Lotus Canal",
    },
  ],

  signboards: [
    { x: 190, y: 800, text: "پتنگ پہاڑیاں · Kite Hills" },
    { x: 2140, y: 1470, text: "کنول نہر -> Lotus Canal" },
  ],

  scenery: [
    { x: 280, y: 640, texture: "pine_tree" }, { x: 520, y: 1080, texture: "pine_tree" },
    { x: 1500, y: 360, texture: "pine_tree" }, { x: 2300, y: 620, texture: "pine_tree" },
    { x: 1080, y: 710, texture: "garden_fountain" }, { x: 760, y: 740, texture: "flower_patch" },
    { x: 1320, y: 740, texture: "village_bench" }, { x: 1460, y: 740, texture: "flower_patch" },
  ],
};

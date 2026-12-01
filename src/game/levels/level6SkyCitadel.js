// Level 6: Sky-Terrace Citadel ("آسمانی قلعہ") — Storm-to-Starlight Finale
// 3 Main Missions (Mission 16: Blackout Alley Escort, Mission 17: Storm Crisis Triage, Mission 18: Valley Emergency Finale)
// 2 Optional Side Challenges (Citadel Star Reflection, Outer Tower Sky Bell)

export const LEVEL_6_SKY_CITADEL = {
  levelId: 6,
  name: "Sky-Terrace Citadel",
  urduLabel: "آسمانی قلعہ",
  theme: "sky_citadel",
  timeOfDay: "night",
  timeLabel: "Starlit Citadel",
  defaultAmbience: "night",
  defaultZoneName: "Sky-Terrace Approach",
  worldWidth: 2560,
  worldHeight: 1760,
  spawn: { x: 220, y: 1260 },
  missionSpawns: {
    16: { x: 220, y: 1260 },
    17: { x: 960, y: 880 },
    18: { x: 1280, y: 560 },
  },
  ambientDarkness: { active: true, alpha: 0.34 },

  terrainZones: [
    { x: 0, y: 0, w: 2560, h: 1760, texture: "tile_citadel_stone" },
    // Starlit reflecting sky moat separating South Approach from Main Citadel Plaza
    { x: 36, y: 1020, w: 2488, h: 140, texture: "tile_canal_water" },
    { x: 140, y: 1170, w: 680, h: 420, texture: "tile_upper_terrace", label: "Sky-Lift Landing" },
    { x: 740, y: 520, w: 1080, h: 480, texture: "tile_upper_terrace", label: "Main Plaza" },
    { x: 160, y: 520, w: 560, h: 460, texture: "tile_citadel_stone", label: "West Shelter Terrace" },
    { x: 1840, y: 520, w: 580, h: 460, texture: "tile_citadel_stone", label: "East Kite Terrace" },
    { x: 1240, y: 1180, w: 960, h: 420, texture: "tile_citadel_stone", label: "South Wind Terrace" },
    { x: 940, y: 120, w: 680, h: 380, texture: "tile_upper_terrace", label: "Summit Festival Hub" },
  ],

  waterZones: [{ x: 36, y: 1020, w: 2488, h: 140 }],

  bridges: [
    { id: "l6_kettle_bridge", x: 1190, y: 1008, w: 180, h: 164, texture: "tile_wood_pier", activeByDefault: false, unlockedByMission: 16 },
    { id: "l6_west_bridge", x: 720, y: 700, w: 60, h: 140, texture: "tile_wood_pier", activeByDefault: true },
    { id: "l6_east_bridge", x: 1780, y: 700, w: 80, h: 140, texture: "tile_wood_pier", activeByDefault: true },
  ],

  grappleRings: [
    { id: "l6_sky_rope_1", missionId: 16, skipIfAboveY: 1010, x: 540, y: 1210, targetX: 540, targetY: 940, label: "Swing Across Sky Moat [Q]" },
    { id: "l6_sky_rope_back", x: 540, y: 970, targetX: 540, targetY: 1230, label: "Swing Back [Q]" },
    { id: "l6_outer_bell_rope", x: 2180, y: 520, targetX: 2180, targetY: 260, optionalChallengeId: "opt_l6_sky_bell", label: "Swing to Outer Sky Bell [Q]" },
    { id: "l6_outer_bell_back", x: 2180, y: 290, targetX: 2180, targetY: 540, label: "Swing Back [Q]" },
  ],

  // Interactive Escort Elder Tariq (M16 — Escort safely across Sky Bridge to Clinic Sanctuary!)
  escortNpc: {
    id: "l6_elder_tariq",
    missionId: 16,
    label: "Elder Tariq",
    texture: "npc_priest",
    x: 310,
    y: 1280,
    goalX: 1195,
    goalY: 755,
    goalLabel: "Guide Elder Tariq to the Clinic",
    goalObjectiveId: "m16_escort_safe",
  },

  // Patrols: M16 Blackout Thief + Scared Helper, M18 Trouble-Maker + Storm Keeper, M17 Helpful Guard
  guards: [
    {
      id: "l6_plaza_guard",
      role: "helpful",
      missionId: 17,
      name: "Plaza Guard Jamil",
      x: 840,
      y: 690,
      mood: "determined",
      dialogueText: "Do NOT step across the wet wire puddle west! Turn off the Power Breaker [E] just north of West Bridge first!",
    },
    { id: "l6_g16_a", role: "hostile", missionId: 16, x1: 680, y1: 890, x2: 1120, y2: 890, speed: 92, visionRange: 210, visionAngle: 68, chaseSpeed: 170, catchMsg: "Spotted by a blackout thief! Hide behind pillars [Shift] or toss pebbles [Q]." },
    { id: "l6_g16_c", role: "hostile", missionId: 16, difficultyMin: "hard", x1: 420, y1: 860, x2: 650, y2: 860, speed: 88, visionRange: 190, visionAngle: 64, chaseSpeed: 160, catchMsg: "Spotted on West Terrace! Hide behind a pillar [Shift] or toss a pebble [Q]." },
    {
      id: "l6_g16_b",
      role: "social",
      missionId: 16,
      name: "Scared Gate Helper Bilal",
      x: 1230,
      y: 890,
      mood: "worried",
      resolveByTalk: true,
      moveAfterResolveX: 1320,
      moveAfterResolveY: 890,
      blockedText: "It's pitch black and stuff is falling! Stay back from the bridge winches!",
      resolvedText: "Burka Avenger?! Thank goodness—I ran away from that blackout thief! Go drop the Sky Bridge [E] for Elder Tariq!",
    },
    { id: "l6_g18_a", role: "hostile", missionId: 18, x1: 990, y1: 420, x2: 1190, y2: 420, speed: 102, visionRange: 215, visionAngle: 68, chaseSpeed: 178, catchMsg: "Spotted by a trouble-maker! Hide behind pillars [Shift] and light the Sky Lamps." },
    { id: "l6_g18_east", role: "hostile", missionId: 18, difficultyMin: "hard", x1: 1410, y1: 245, x2: 1550, y2: 430, speed: 98, visionRange: 205, visionAngle: 66, chaseSpeed: 175, catchMsg: "Spotted on East Summit! Hide behind pillars [Shift] between wind gusts." },
    {
      id: "l6_g18_b",
      role: "social",
      missionId: 18,
      name: "Storm Keeper Nadeem",
      x: 1465,
      y: 360,
      mood: "worried",
      resolveByTalk: true,
      moveAfterResolveX: 1555,
      moveAfterResolveY: 420,
      blockedText: "This storm wind is awful—someone is stopping people from reaching East Sky Lamp!",
      resolvedText: "You're lighting all three Summit Sky Lamps?! Take shelter behind the stone pillars between gusts—hurry!",
    },
  ],

  coverSpots: [
    { id: "l6_cov_1", x: 760, y: 950, radius: 52 },
    { id: "l6_cov_2", x: 1020, y: 950, radius: 52 },
    { id: "l6_cov_3", x: 1390, y: 840, radius: 52 },
    { id: "l6_cov_4", x: 1020, y: 360, radius: 54 },
    { id: "l6_cov_5", x: 1540, y: 450, radius: 54 },
  ],

  // Telegraphed Falling Roof Debris (M16/M17) & Storm Lightning (M17/M18)
  telegraphStrikes: [
    { id: "l6_debris_m16", missionId: 16, kind: "debris", x: 960, y: 850, spread: 190, radius: 36, triggerRadius: 340, intervalMs: 2800 },
    { id: "l6_m17_debris", missionId: 17, difficultyMin: "medium", kind: "debris", x: 1580, y: 1360, spread: 130, radius: 34, triggerRadius: 220, intervalMs: 2700, stopWhenMissionDone: 17 },
    { id: "l6_m17_east_lightning", missionId: 17, difficultyMin: "hard", kind: "lightning", x: 2040, y: 740, spread: 120, radius: 36, triggerRadius: 210, intervalMs: 2500, stopWhenMissionDone: 17 },
    { id: "l6_lightning_m18", missionId: 18, kind: "lightning", x: 1280, y: 340, spread: 190, radius: 42, triggerRadius: 340, intervalMs: 2500 },
  ],

  // Downed Wire Electric Puddle guarding West Shelter Terrace (M17 — shut exterior Breaker Box FIRST!)
  electricPuddles: [
    { id: "l6_wire_puddle", missionId: 17, x: 520, y: 740, w: 120, h: 110, breakerTaskId: "l6_breaker_box" },
  ],

  // Flooded South Terrace Current cleared by unjamming Storm Drain (M17)
  currentZones: [
    { id: "l6_drain_flood", missionId: 17, x: 1360, y: 1260, w: 320, h: 180, vx: -115, vy: 20, label: "Storm Drain Surge" },
  ],

  // Summit Squall Crosswinds & Shelters (M18)
  windGust: {
    missions: [18],
    dirX: 1,
    dirY: 0.15,
    strength: 205,
    calmMs: 3900,
  },
  windShelters: [
    { id: "l6_ws_1", x: 1020, y: 360, radius: 60 },
    { id: "l6_ws_2", x: 1540, y: 360, radius: 60 },
    { id: "l6_ws_3", x: 1280, y: 280, radius: 64 },
  ],

  // Outer Tower Bell Optional Challenge
  chimeBells: [
    { id: "l6_outer_sky_bell", missionId: 0, x: 2180, y: 210, toneIndex: 3, optionalChallengeId: "opt_l6_sky_bell", label: "Outer Tower Sky Bell" },
  ],

  windStreams: [],
  windmillParts: [],

  // M17: Awning Anchor Block on South Wind Terrace
  pushBlocks: [
    {
      id: "l6_south_gear_block",
      missionId: 17,
      x: 1500,
      y: 1380,
      targetX: 1640,
      targetY: 1380,
      texture: "brass_gear_block",
      snapRadius: 30,
      sound: "pinwheel",
      label: "Awning Block",
      placedToast: "Awning locked tight against strong wind!",
    },
  ],

  // Star Reflection Pool Optional Challenge
  sundialSecrets: [
    { id: "l6_star_pool", x: 1280, y: 760, optionalChallengeId: "opt_l6_star_pool", label: "Mirror Star Pool (Shine Lamp [F])" },
  ],

  // Grand Summit Festival Hub (M18)
  festivalHub: {
    id: "l6_summit_hub",
    missionId: 18,
    x: 1280,
    y: 280,
    requiresWindmills: 0,
    requiresFanoos: true,
    label: "Light Summit Sky Lamps [E] (With Lamp [F])",
    rewardLanternId: "lantern_18",
  },

  walls: [
    { x: 0, y: 0, w: 2560, h: 36, color: "#1B283C" },
    { x: 0, y: 1724, w: 2560, h: 36, color: "#1B283C" },
    { x: 0, y: 36, w: 36, h: 1688, color: "#1B283C" },
    { x: 2524, y: 36, w: 36, h: 1688, color: "#1B283C" },
  ],

  secretWalls: [],
  doors: [],

  taskNodes: [
    // M16: Swing across moat and drop Sky Bridge so Elder Tariq can cross safely!
    { id: "l6_bridge_winch", missionId: 16, priorityFirst: true, order: 1, x: 1160, y: 960, texture: "lever_switch", unlocksBridge: "l6_kettle_bridge", sound: "chime", verb: "Drop Bridge", label: "Sky-Bridge Switch", doneToast: "Sky Bridge is down! Go back and guide Elder Tariq into the Clinic!" },

    // M17: Storm Crisis Triage (cut breaker BEFORE entering West Shelter puddle + clear drain + warn awning)
    { id: "l6_breaker_box", missionId: 17, priorityFirst: true, order: 1, x: 650, y: 610, texture: "breaker_box", sound: "switch", verb: "Cut Power", label: "Power Breaker", doneToast: "Power is off! The West Terrace puddle is safe to walk across!" },
    { id: "l6_plaza_family", missionId: 17, order: 2, requiresTaskId: "l6_breaker_box", missingTaskMsg: "Turn off the Power Breaker [E] first before stepping near the sparking wire!", x: 340, y: 740, texture: "checkpoint_brazier", doneTexture: "hearth_brazier_lit", sound: "beacon", verb: "Warn Family", label: "West Shelter Family", doneToast: "West Terrace family is safe indoors!" },
    { id: "l6_storm_drain", missionId: 17, order: 3, x: 1580, y: 1320, texture: "storm_drain_grate", sound: "water", verb: "Clear Drain", label: "Blocked Storm Drain", doneToast: "South Terrace drain is clear!" },
    { id: "l6_east_awning_warn", missionId: 17, order: 4, x: 2040, y: 740, texture: "chime_bell", pebbleTrigger: true, sound: "chime", verb: "Ring Alert", label: "East Terrace Alert", doneToast: "East Terrace cleared ahead of gusts!" },

    // M18: Light all 3 outer Summit Sky Lamps, ring Summit Bell, then ignite Festival Hub!
    { id: "l6_beacon_1", missionId: 18, order: 1, x: 990, y: 225, texture: "star_beacon", doneTexture: "star_beacon_lit", sound: "beacon", verb: "Light Lamp", label: "West Sky Lamp", doneToast: "West Summit Sky Lamp lit!" },
    { id: "l6_beacon_2", missionId: 18, order: 1, x: 1570, y: 225, texture: "star_beacon", doneTexture: "star_beacon_lit", sound: "beacon", verb: "Light Lamp", label: "East Sky Lamp", doneToast: "East Summit Sky Lamp lit!" },
    { id: "l6_beacon_3", missionId: 18, order: 1, x: 1280, y: 155, texture: "star_beacon", doneTexture: "star_beacon_lit", sound: "beacon", verb: "Light Lamp", label: "North Sky Lamp", doneToast: "North Summit Sky Lamp lit!" },
    { id: "l6_summit_bell", missionId: 18, order: 2, requiresOrder: 2, x: 1280, y: 410, texture: "chime_bell", pebbleTrigger: true, sound: "chime", verb: "Ring Bell", label: "Summit Bell", doneToast: "Bell rang! Now hold your Lamp [F] at the Summit Hub [E] to start the Festival!" },
  ],

  missionRules: {
    16: { taskNodes: 1, escortSafe: true, rewardLanternId: "lantern_16" },
    17: { taskNodes: 4, pushBlocks: 1, rewardLanternId: "lantern_17", dialogueKey: "windmills_powered" },
  },

  missionItems: [],
  deliveryTargets: [],

  npcs: [
    { id: "npc_citadel_elder", name: "Main Plaza Keeper · قلعہ دار", x: 1180, y: 600, texture: "npc_priest", dialogueText: "First swing over the water [Q], sneak past the thief, drop the Sky Bridge, and walk Elder Tariq to the Clinic. Next shut the power breaker before crossing the puddle, clear the drain, push the awning block, and light the Summit Sky Lamps!" },
  ],

  clues: [
    { id: "m6_archive_scroll", missionId: 16, x: 340, y: 1320, texture: "clue_scroll" },
    { id: "m6a_bell_echo", missionId: 16, x: 640, y: 940, texture: "clue_scroll" },
    { id: "m6_citadel_mosaic", missionId: 17, x: 700, y: 660, texture: "clue_scroll" },
    { id: "m6b_windmill_order", missionId: 17, x: 1880, y: 740, requiresFanoos: true, texture: "clue_footprint" },
    { id: "m6c_festival_song", missionId: 18, x: 1280, y: 455, texture: "clue_scroll" },
    { id: "m6c_valley_beacon", missionId: 18, x: 1380, y: 310, texture: "clue_scroll" },
  ],

  lanterns: [
    { id: "lantern_16", missionId: 16, x: 1195, y: 810, rewardLocked: true },
    { id: "lantern_17", missionId: 17, x: 1280, y: 660, rewardLocked: true },
    { id: "lantern_18", missionId: 18, x: 1280, y: 340, rewardLocked: true },
  ],

  fragments: [
    { id: "frag_l6_1", x: 320, y: 620 },
    { id: "frag_l6_2", x: 2220, y: 640 },
    { id: "frag_l6_3", x: 1020, y: 240 },
  ],

  coins: [
    { id: "c_l6_1", x: 360, y: 1260 }, { id: "c_l6_2", x: 540, y: 800 }, { id: "c_l6_3", x: 960, y: 760 },
    { id: "c_l6_4", x: 1160, y: 760 }, { id: "c_l6_5", x: 1460, y: 760 }, { id: "c_l6_6", x: 1980, y: 740 },
    { id: "c_l6_7", x: 1480, y: 1380 }, { id: "c_l6_8", x: 1280, y: 480 }, { id: "c_l6_9", x: 1120, y: 260 },
    { id: "c_l6_10", x: 1440, y: 260 }, { id: "c_l6_swim1", x: 1940, y: 1090 }, { id: "c_l6_swim2", x: 860, y: 1090 },
  ],

  worldEffects: [
    { id: "we_l6_m16_a", missionId: 16, kind: "lamp", x: 1120, y: 700, label: "Clinic Gate Lamp West" },
    { id: "we_l6_m16_b", missionId: 16, kind: "lamp", x: 1270, y: 700, label: "Clinic Gate Lamp East" },
    { id: "we_l6_m17_a", missionId: 17, kind: "bunting", x: 1160, y: 560, label: "Main Plaza Bunting West" },
    { id: "we_l6_m17_b", missionId: 17, kind: "bunting", x: 1400, y: 560, label: "Main Plaza Bunting East" },
    { id: "we_l6_m18_a", missionId: 18, kind: "bunting", x: 1140, y: 180, label: "Summit Festival Canopy West" },
    { id: "we_l6_m18_b", missionId: 18, kind: "bunting", x: 1420, y: 180, label: "Summit Festival Canopy East" },
    { id: "we_l6_m18_c", missionId: 18, kind: "lamp", x: 1100, y: 290, label: "Festival Summit Torch West" },
    { id: "we_l6_m18_d", missionId: 18, kind: "lamp", x: 1460, y: 290, label: "Festival Summit Torch East" },
  ],

  chests: [
    { id: "chest_l6_outer", x: 2270, y: 210, coins: 50, label: "Outer Spire Treasure" },
    { id: "chest_l6_west", x: 260, y: 600, coins: 45, label: "West Citadel Chest" },
  ],

  checkpoints: [
    { id: "l6_cp_lift", x: 260, y: 1260, label: "Sky-Lift Arrival" },
    { id: "l6_cp_plaza", x: 1280, y: 700, label: "Main Plaza" },
  ],

  regionPortals: [
    {
      id: "gate_l6_to_l5",
      x: 110,
      y: 1260,
      targetLevelId: 5,
      targetSpawn: { x: 2300, y: 1220 },
      unlockMissionRequired: 0,
      label: "Downhill Sky Lift -> Crystal Frost Ridge",
    },
    {
      id: "gate_l6_to_l1",
      x: 1520,
      y: 260,
      targetLevelId: 1,
      targetSpawn: { x: 1180, y: 920 },
      unlockMissionRequired: 18,
      label: "Festival Balloon Express -> Gulzar Village",
    },
  ],

  signboards: [
    { x: 1280, y: 540, text: "روشنیوں کا میلہ · Valley Sanctuary & Starlight" },
  ],

  scenery: [
    { x: 1280, y: 760, texture: "garden_fountain" }, { x: 960, y: 580, texture: "village_lamp" },
    { x: 1600, y: 580, texture: "village_lamp" }, { x: 1020, y: 360, texture: "village_lamp" },
    { x: 1540, y: 360, texture: "village_lamp" }, { x: 1280, y: 280, texture: "windmill_hub" },
  ],
};

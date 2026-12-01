// Level 5: Crystal Frost Ridge ("برفیلی چوٹی") — Frosty Dusk
// 3 Main Missions (Mission 13: Hypothermia Trail, Mission 14: Unstable Snow Cornice, Mission 15: Blizzard Supply Run)
// 2 Optional Side Challenges (Cozy Igloo Snowman, Outer Ice Ring Spark)

export const LEVEL_5_CRYSTAL_FROST = {
  levelId: 5,
  name: "Crystal Frost Ridge",
  urduLabel: "برفیلی چوٹی",
  theme: "crystal_frost",
  timeOfDay: "dusk",
  timeLabel: "Frosty Dusk",
  defaultAmbience: "snow",
  defaultZoneName: "Frost Ridge Trail",
  worldWidth: 2560,
  worldHeight: 1760,
  spawn: { x: 220, y: 1480 },
  missionSpawns: {
    13: { x: 220, y: 1480 },
    14: { x: 1140, y: 1120 },
    15: { x: 1180, y: 1060 },
  },
  ambientDarkness: { active: false, alpha: 0 },

  // Warmth & Cold Survival (active on M13-M15; disabled in Free-Roam Festival Mode)
  coldRate: 4.5,
  coldMissions: [13, 14, 15],

  terrainZones: [
    { x: 0, y: 0, w: 2560, h: 1760, texture: "tile_snow_ground" },
    { x: 120, y: 1360, w: 1320, h: 200, texture: "tile_snow_path", label: "Cableway Snow Path" },
    { x: 340, y: 720, w: 660, h: 520, texture: "tile_ice_patch", label: "Crystal Pond Rim" },
    { x: 1020, y: 820, w: 580, h: 520, texture: "tile_snow_path", label: "Warm Camp & Igloo" },
    { x: 1620, y: 820, w: 720, h: 580, texture: "tile_snow_path", label: "Windward Ridge Trail" },
    { x: 1320, y: 140, w: 1080, h: 640, texture: "tile_cave_floor", label: "Crystal Warm-Water Cave" },
  ],

  waterZones: [],
  bridges: [],

  iceZones: [
    { id: "l5_main_ice_pond", x: 340, y: 720, w: 660, h: 410, friction: 0.96 },
  ],

  // Thin Ice Hazards on Crystal Pond (M13 — avoid cracking slabs!)
  thinIcePatches: [
    { id: "l5_thin_1", missionId: 13, x: 560, y: 920, w: 120, h: 90 },
    { id: "l5_thin_2", missionId: 13, x: 720, y: 880, w: 115, h: 90 },
    { id: "l5_thin_3", missionId: 13, x: 720, y: 1030, w: 115, h: 85 },
    { id: "l5_thin_4", missionId: 13, x: 870, y: 950, w: 110, h: 95 },
    { id: "l5_thin_5", missionId: 13, difficultyMin: "medium", x: 680, y: 1090, w: 115, h: 65 },
    { id: "l5_thin_6", missionId: 13, difficultyMin: "hard", x: 840, y: 1085, w: 115, h: 65 },
  ],

  // Warmth Shelter Zones & Trail Braziers (M13-M15)
  warmthZones: [
    { id: "l5_warm_trail", x: 240, y: 1450, radius: 115, showHearth: true },
    { id: "l5_warm_rim_mid", x: 985, y: 1205, radius: 95, showHearth: true },
    { id: "l5_warm_igloo_door", x: 670, y: 695, radius: 105, showHearth: true },
    { id: "l5_warm_igloo_inside", x: 670, y: 540, radius: 150, showHearth: false },
    { id: "l5_warm_camp", x: 1140, y: 1100, radius: 125, showHearth: true },
    { id: "l5_warm_cave_geo", x: 1840, y: 460, radius: 520, showHearth: false },
    { id: "l5_warm_lift", x: 2120, y: 1100, radius: 110, showHearth: true },
  ],

  // Unstable Cornice Cliff Falling Snow Warning Zones (M14)
  telegraphStrikes: [
    { id: "l5_cornice_fall", missionId: 14, kind: "debris", x: 1180, y: 835, spread: 95, radius: 36, triggerRadius: 225, intervalMs: 2200, stopWhenMissionDone: 14 },
    { id: "l5_cornice_fall_east", missionId: 14, difficultyMin: "medium", kind: "debris", x: 1490, y: 830, spread: 75, radius: 34, triggerRadius: 175, intervalMs: 2400, stopWhenMissionDone: 14 },
  ],

  // Blizzard Crosswinds & Wind Shelter Boulders (M15)
  windGust: {
    missions: [15],
    dirX: -1,
    dirY: 0.25,
    strength: 215,
    calmMs: 3600,
  },
  windShelters: [
    { id: "l5_ws_1", x: 1760, y: 1080, radius: 66 },
    { id: "l5_ws_2", x: 1940, y: 960, radius: 66 },
    { id: "l5_ws_3", x: 2240, y: 820, radius: 66 },
    { id: "l5_ws_4", x: 2120, y: 1100, radius: 68 },
  ],

  // Hot-Water Tap (Mission 14)
  steamValves: [
    { id: "l5_valve_1", missionId: 14, x: 1140, y: 1180, label: "Hot-Water Tap [E]" },
  ],

  // Frozen Cave Door melted by holding Fanoos Lamp [F] after opening Hot-Water Tap (Mission 14)
  frostDoors: [
    {
      id: "l5_crystal_frost_door",
      missionId: 14,
      x: 1510,
      y: 770,
      w: 110,
      h: 28,
      requiresValves: 1,
      label: "Frozen Cave Door (Turn Hot-Water Tap + Shine Lamp [F])",
    },
  ],

  rollingHazards: [
    {
      id: "l5_ridge_snowball",
      missionId: 15,
      difficultyMin: "hard",
      kind: "snowball",
      texture: "snowball_roller",
      startX: 2220,
      startY: 880,
      endX: 1780,
      endY: 1100,
      speed: 185,
      intervalMs: 3100,
    },
  ],

  guards: [
    {
      id: "l5_ice_guard",
      role: "concerned",
      missionId: 13,
      name: "Trail Guard Tariq",
      x: 670,
      y: 1105,
      blockRadius: 42,
      resolveByTalk: true,
      moveAfterResolveX: 740,
      moveAfterResolveY: 1110,
      blockedText: "Careful! Warm springs under the middle pond made the ice crack!",
      resolvedText: "Keep away from that thin middle ice! Push the Supply Sled along the firm snow rim just south of here and stay warm by the fire pots!",
    },
  ],

  // Snowman & Outer Ice Ring Optional Challenges
  snowmanSpots: [
    { id: "l5_igloo_snowman", x: 860, y: 650, optionalChallengeId: "opt_l5_snowman", label: "Dress Cozy Igloo Snowman [E]" },
  ],

  buildings: [
    { id: "b5_igloo_tea", name: "Frost Ridge Warmth Lodge", archStyle: "prayer_dome", windowLit: true, x: 520, y: 420, w: 300, h: 240, roofColor: "#DCEEF7", roofTrim: "#E8B45B", floorTexture: "tile_interior_floor" },
  ],

  walls: [
    { x: 0, y: 0, w: 2560, h: 36, color: "#4D697D" },
    { x: 0, y: 1724, w: 2560, h: 36, color: "#4D697D" },
    { x: 0, y: 36, w: 36, h: 1688, color: "#4D697D" },
    { x: 2524, y: 36, w: 36, h: 1688, color: "#4D697D" },

    // Crystal Cave Southern Wall (door gap x: 1455..1565 sealed by frostDoor; East Warm-Spring Tunnel exit x: 2220..2320)
    { x: 1320, y: 760, w: 135, h: 24, color: "#3D4E60" },
    { x: 1565, y: 760, w: 655, h: 24, color: "#3D4E60" },
    { x: 2320, y: 760, w: 80, h: 24, color: "#3D4E60" },
    { x: 1320, y: 140, w: 24, h: 644, color: "#3D4E60" },
    { x: 2376, y: 140, w: 24, h: 644, color: "#3D4E60" },
    // Interior partition framing Warm-Spring Secret Wall (gap y: 420..580)
    { x: 2128, y: 140, w: 24, h: 280, color: "#3D4E60" },
    { x: 2128, y: 580, w: 24, h: 180, color: "#3D4E60" },
  ],

  secretWalls: [
    { id: "l5_warm_spring_tunnel", x: 2140, y: 500, w: 24, h: 160, color: "#4D697D", label: "Warm-Spring Cache Wall", missionId: 15 },
  ],

  doors: [],

  // M13: Supply Sled along firm southern pond rim (safe route clear of center thin ice!)
  // M14: Warmth Reflector Stone inside safe Crystal Cave
  pushBlocks: [
    {
      id: "l5_ice_hearth_block",
      missionId: 13,
      x: 430,
      y: 1155,
      targetX: 920,
      targetY: 1155,
      texture: "hearth_cart",
      iceSlide: false,
      snapRadius: 34,
      label: "Supply Sled",
      placedToast: "Supply Sled parked on firm snow — light the Lodge Lamp [F]!",
    },
    {
      id: "l5_cave_prism_block",
      missionId: 14,
      x: 1420,
      y: 460,
      targetX: 1620,
      targetY: 460,
      texture: "sun_prism_block",
      snapRadius: 30,
      sound: "bloom",
      label: "Glow Stone",
      placedToast: "Warm cave air path opened inside Crystal Cave!",
    },
  ],

  taskNodes: [
    // M13: Lodge Emergency Beacon inside Warmth Lodge
    { id: "l5_hearth_1", missionId: 13, x: 670, y: 560, texture: "hearth_brazier", doneTexture: "hearth_brazier_lit", requiresFanoos: true, autoOnFanoos: true, sound: "beacon", verb: "Light Lamp", label: "Lodge Lamp" },
    // M14: Close Cornice Overhang Trail Gate FIRST before taking safe geothermal route!
    { id: "l5_cornice_barrier", missionId: 14, priorityFirst: true, order: 1, x: 1180, y: 840, texture: "barrier_closed", doneTexture: "barrier_open", verb: "Close Gate", label: "Snow Cliff Gate", doneToast: "Unsafe cliff gate closed — take the warm Crystal Cave path!" },
    // M15: Deliver hoarded Warmth Pack from cave shelter to Summit Lift Station
    { id: "l5_skylift_lever", missionId: 15, x: 2120, y: 1100, texture: "lever_switch", requiresItem: "m15_thermal_pack", missingItemMsg: "Someone locked the Warmth Pack behind Crystal Cave's Warm-Spring Wall [F]—bring it here!", verb: "Give Pack", label: "Lift Station", doneToast: "Warmth Pack reached the Lift team!" },
  ],

  missionRules: {
    13: { pushBlocks: 1, taskNodes: 1, rewardLanternId: "lantern_13", dialogueKey: "hearths_kindled" },
    14: { taskNodes: 1, valves: 1, frostDoors: 1, pushBlocks: 1, rewardLanternId: "lantern_14" },
    15: { secretWalls: 1, taskNodes: 1, rewardLanternId: "lantern_15" },
  },

  missionItems: [
    { id: "m15_thermal_pack", missionId: 15, kind: "collectible", texture: "supplies_crate", x: 2240, y: 500, autoTouch: true, label: "Warmth Pack" },
    { id: "l5_ice_spark_opt", missionId: 0, kind: "optional", texture: "fragment_spark", x: 420, y: 1090, optionalChallengeId: "opt_l5_ice_spark", label: "Outer Ice Ring Spark" },
  ],

  deliveryTargets: [],

  npcs: [
    { id: "npc_nadim_l5", name: "Ranger Nadim · ندیم", x: 1120, y: 940, texture: "npc_worker", dialogueText: "Stay by fire pots and firm snow—never step on thin middle ice or under falling cliff snow! Close the cliff gate, walk through the warm cave, and hide behind rocks when strong wind blows." },
  ],

  clues: [
    { id: "m5_barracks_plan", missionId: 13, x: 460, y: 1320, texture: "clue_scroll" },
    { id: "m5a_cocoa_recipe", missionId: 13, x: 740, y: 690, texture: "clue_scroll" },
    { id: "m5_sunken_seal", missionId: 14, x: 1510, y: 840, requiresFanoos: true, texture: "clue_footprint" },
    { id: "m5b_steam_diagram", missionId: 14, x: 1280, y: 1120, texture: "clue_scroll" },
    { id: "m5c_snowball_lanes", missionId: 15, x: 1760, y: 1120, texture: "clue_scroll" },
    { id: "m5c_lift_token", missionId: 15, x: 1960, y: 480, texture: "clue_footprint" },
  ],

  lanterns: [
    { id: "lantern_13", missionId: 13, x: 1180, y: 960, rewardLocked: true },
    { id: "lantern_14", missionId: 14, x: 1560, y: 360, rewardLocked: true },
    { id: "lantern_15", missionId: 15, x: 2180, y: 1100, rewardLocked: true },
  ],

  fragments: [
    { id: "frag_l5_1", x: 380, y: 780 },
    { id: "frag_l5_2", x: 1780, y: 260 },
    { id: "frag_l5_3", x: 2300, y: 680 },
  ],

  coins: [
    { id: "c_l5_1", x: 340, y: 1440 }, { id: "c_l5_2", x: 640, y: 1440 }, { id: "c_l5_3", x: 540, y: 1190 },
    { id: "c_l5_4", x: 800, y: 1190 }, { id: "c_l5_5", x: 1260, y: 1020 }, { id: "c_l5_6", x: 1510, y: 630 },
    { id: "c_l5_7", x: 1850, y: 440 }, { id: "c_l5_8", x: 2240, y: 440 }, { id: "c_l5_9", x: 1940, y: 960 },
    { id: "c_l5_10", x: 2240, y: 1120 },
  ],

  worldEffects: [
    { id: "we_l5_m13_a", missionId: 13, kind: "lamp", x: 670, y: 680, label: "Lodge Door Lamp" },
    { id: "we_l5_m13_b", missionId: 13, kind: "lamp", x: 1070, y: 920, label: "Campfire Lamp" },
    { id: "we_l5_m14_a", missionId: 14, kind: "lamp", x: 1420, y: 440, label: "Crystal Cave Torch West" },
    { id: "we_l5_m14_b", missionId: 14, kind: "lamp", x: 1600, y: 440, label: "Crystal Cave Torch East" },
    { id: "we_l5_m15_a", missionId: 15, kind: "awning", x: 2060, y: 1020, label: "Wind Shelter Tarp" },
    { id: "we_l5_m15_b", missionId: 15, kind: "lamp", x: 2280, y: 1160, label: "Lift Station Lamp" },
  ],

  chests: [
    { id: "chest_l5_cave", x: 1420, y: 240, coins: 45, label: "Crystal Cave Chest" },
    { id: "chest_l5_spring", x: 2270, y: 220, coins: 45, label: "Warm-Spring Cache" },
  ],

  checkpoints: [
    { id: "l5_cp_trail", x: 260, y: 1460, label: "Cableway Arrival" },
    { id: "l5_cp_camp", x: 1180, y: 1040, label: "Warm Camp" },
  ],

  regionPortals: [
    {
      id: "gate_l5_to_l4",
      x: 110,
      y: 1480,
      targetLevelId: 4,
      targetSpawn: { x: 2320, y: 420 },
      unlockMissionRequired: 0,
      label: "Cableway Down -> Sunset Tidepools",
    },
    {
      id: "gate_l5_to_l6",
      x: 2410,
      y: 1220,
      targetLevelId: 6,
      targetSpawn: { x: 220, y: 1260 },
      unlockMissionRequired: 15,
      label: "Summit Sky Lift -> Sky-Terrace Citadel",
    },
  ],

  signboards: [
    { x: 540, y: 1250, text: "خبردار! درمیان کی پتلی برف سے دور رہیں · Thin Ice Ahead — Stay on Firm Rim" },
    { x: 2320, y: 1170, text: "آسمانی قلعہ -> Sky-Terrace Citadel" },
  ],

  scenery: [
    { x: 220, y: 980, texture: "pine_tree_snow" }, { x: 240, y: 520, texture: "pine_tree_snow" },
    { x: 1020, y: 540, texture: "pine_tree_snow" }, { x: 1420, y: 1360, texture: "snow_boulder" },
    { x: 1760, y: 1080, texture: "snow_boulder" }, { x: 1940, y: 960, texture: "snow_boulder" },
    { x: 2240, y: 820, texture: "snow_boulder" }, { x: 1960, y: 1480, texture: "pine_tree_snow" },
  ],
};

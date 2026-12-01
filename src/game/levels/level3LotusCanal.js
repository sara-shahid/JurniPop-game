// Level 3: Lotus Canal & Giant Orchard ("کنول نہر اور آم باغ") — Golden Afternoon
// 3 Main Missions:
//   Mission 7: Stranded Ferry in Rapids (Cross canal rapids via ferry & drifting logs, toss towline & pull both timed mooring gates)
//   Mission 8: Toxic Dye Spill at Lotus Lagoon (Bloom Night-Lotus pads [F], sneak past illegal dumpers, take Lagoon Water Sample & shut cutoff valve)
//   Mission 9: Wild Boar Encounter (Read pawing telegraphs, bait 2 wild boars safely into clover [Q] without harming wildlife & signal Orchard Clear)
// 2 Optional Side Challenges (Otter Dock Serenade, Hidden Lotus Shrine)

export const LEVEL_3_LOTUS_CANAL = {
  levelId: 3,
  name: "Lotus Canal & Giant Orchard",
  urduLabel: "کنول نہر اور آم باغ",
  theme: "lotus_canal",
  timeOfDay: "golden",
  timeLabel: "Golden Afternoon",
  defaultAmbience: "river",
  defaultZoneName: "Lotus Canal Dock",
  worldWidth: 2560,
  worldHeight: 1760,
  spawn: { x: 220, y: 260 },
  missionSpawns: {
    7: { x: 220, y: 260 },
    8: { x: 450, y: 920 },
    9: { x: 1780, y: 520 },
  },
  ambientDarkness: { active: false, alpha: 0 },

  terrainZones: [
    { x: 0, y: 0, w: 2560, h: 1760, texture: "tile_garden_grass" },
    // Wide turquoise canals dividing West Dock, Center Lotus Island, and East Mango Orchard
    { x: 520, y: 36, w: 320, h: 1688, texture: "tile_canal_water" },
    { x: 1360, y: 36, w: 300, h: 1688, texture: "tile_canal_water" },
    // West Dock Walkways
    { x: 120, y: 160, w: 390, h: 1400, texture: "tile_dirt_path", label: "West Canal Bank" },
    // Center Lotus Island
    { x: 860, y: 260, w: 480, h: 1220, texture: "tile_upper_terrace", label: "Center Lotus Island" },
    // East Giant Mango Orchard
    { x: 1680, y: 180, w: 780, h: 1420, texture: "tile_forest_grass", label: "Giant Mango Orchard" },
    { x: 1720, y: 420, w: 660, h: 240, texture: "tile_dirt_path" },
    { x: 1720, y: 1220, w: 660, h: 260, texture: "tile_dirt_path", label: "Orchard Stand & Pier" },
  ],

  waterZones: [
    { x: 520, y: 36, w: 320, h: 1688 },
    { x: 1360, y: 36, w: 300, h: 1688 },
  ],

  bridges: [
    { id: "l3_north_sluice_bridge", x: 510, y: 260, w: 340, h: 120, texture: "tile_wood_pier", activeByDefault: false, unlockedByLever: "l3_sluice_lever", unlockedByMission: 7 },
  ],

  // Moving wooden ferry rafts + Drifting river logs carrying Heroine smoothly across canals!
  ferryRafts: [
    { id: "l3_raft_west", x1: 565, y1: 460, x2: 795, y2: 460, speed: 95, label: "West Canal Ferry" },
    { id: "l3_raft_east", x1: 1405, y1: 520, x2: 1615, y2: 520, speed: 95, label: "Orchard Ferry" },
  ],

  driftingLogs: [
    { id: "l3_log_west", x1: 795, y1: 635, x2: 565, y2: 635, speed: 86, startProgress: 0.35 },
    { id: "l3_log_east", x1: 1615, y1: 690, x2: 1405, y2: 690, speed: 92, startProgress: 0.5 },
  ],

  // M7: Canal Currents along crossing water & center approach
  currentZones: [
    { id: "l3_canal_current_w", missionId: 7, x: 520, y: 400, w: 320, h: 360, vx: 0, vy: 82, label: "West Canal Current" },
    { id: "l3_canal_current_e", missionId: 7, x: 1360, y: 420, w: 300, h: 360, vx: 0, vy: 88, label: "East Canal Current" },
    { id: "l3_rapids_center", missionId: 7, x: 870, y: 400, w: 150, h: 140, vx: 0, vy: 55, label: "Canal Water Rush" },
    { id: "l3_rapids_east", missionId: 7, difficultyMin: "hard", x: 1680, y: 470, w: 155, h: 140, vx: 0, vy: 70, label: "East Bank Water Rush" },
  ],

  // Shy Night-Lotus buds that bloom into walkable lily pads via Fanoos [F] (Mission 8 + Optional Shrine)
  lotusNodes: [
    { id: "l3_lotus_1", missionId: 8, x: 585, y: 920, radius: 46, label: "Night-Lotus Bud #1" },
    { id: "l3_lotus_2", missionId: 8, x: 680, y: 920, radius: 46, label: "Night-Lotus Bud #2" },
    { id: "l3_lotus_3", missionId: 8, x: 775, y: 920, radius: 46, label: "Night-Lotus Bud #3" },
    { id: "l3_lotus_4", missionId: 0, x: 1425, y: 960, radius: 46, label: "Orchard Lotus #1" },
    { id: "l3_lotus_5", missionId: 0, x: 1515, y: 960, radius: 46, label: "Orchard Lotus #2" },
    { id: "l3_lotus_6", missionId: 0, x: 1600, y: 960, radius: 46, label: "Orchard Lotus #3" },
    // Optional Lotus Shrine chain
    { id: "l3_lotus_opt_1", missionId: 0, x: 590, y: 1460, radius: 46, optionalChallengeId: "opt_l3_lotus_shrine", label: "Shrine Lotus #1" },
    { id: "l3_lotus_opt_2", missionId: 0, x: 685, y: 1460, radius: 46, optionalChallengeId: "opt_l3_lotus_shrine", label: "Shrine Lotus #2" },
    { id: "l3_lotus_opt_3", missionId: 0, x: 780, y: 1460, radius: 46, optionalChallengeId: "opt_l3_lotus_shrine", label: "Shrine Lotus #3" },
  ],

  levers: [
    { id: "l3_sluice_lever", missionId: 7, x: 930, y: 310, requiresTaskId: "l3_stranded_ferry", missingTaskMsg: "Tie the Ferry Tow Rope [E] on Lotus Island first!", unlocksBridge: "l3_north_sluice_bridge", label: "Island Mooring Winch #1 [E]" },
    { id: "l3_sluice_lever_east", missionId: 7, x: 1760, y: 520, requiresTaskId: "l3_stranded_ferry", missingTaskMsg: "Tie the Ferry Tow Rope [E] on Lotus Island first!", unlocksBridge: "l3_north_sluice_bridge", label: "Orchard Mooring Winch #2 [E]" },
  ],

  // M8: Dirty Dye Guard Patrol, Cover Bushes & Metal Traps on Lotus Island
  coverSpots: [
    { id: "l3_bush_1", x: 905, y: 830, radius: 42 },
    { id: "l3_bush_2", x: 1090, y: 745, radius: 42 },
    { id: "l3_bush_3", x: 1245, y: 990, radius: 42 },
    { id: "l3_bush_4", x: 935, y: 1060, radius: 42 },
  ],

  guards: [
    {
      id: "l3_dock_guard",
      role: "concerned",
      missionId: 7,
      name: "Dock Guard Kareem",
      x: 475,
      y: 315,
      blockRadius: 44,
      blockZone: { x: 480, y: 255, w: 45, h: 125 },
      pushBackDir: "left",
      requiresTaskId: "l3_stranded_ferry",
      autoResolveWhenTaskDone: "l3_stranded_ferry",
      moveAfterResolveX: 470,
      moveAfterResolveY: 220,
      blockedText: "Careful! Strong river swells shook the North Footbridge! Take the ferry south or swim to Lotus Island and tie the Ferry Tow Rope [E] first!",
      resolvedText: "The ferry rope is tied! Pull both river winches [E] so we can lock this footbridge tight!",
    },
    {
      id: "l3_dumper_1",
      role: "social",
      missionId: 8,
      name: "Factory Worker Kamran",
      x: 1095,
      y: 745,
      mood: "worried",
      requiresItem: "m8_dye_sample",
      blockRadius: 44,
      blockZone: { x: 1045, y: 690, w: 110, h: 60 },
      pushBackDir: "down",
      moveAfterResolveX: 980,
      moveAfterResolveY: 755,
      blockedText: "Our dye factory isn't hurting Lotus Pond! Don't touch that shutoff tap without proof!",
      resolvedText: "That dirty water bottle is dark purple... Okay, step right up and shut that pipe off [E]!",
    },
    {
      id: "l3_dumper_2",
      role: "hostile",
      missionId: 8,
      speed: 84,
      chaseSpeed: 134,
      visionRange: 185,
      fovDeg: 64,
      catchMsg: "Spotted near the barrels! Turn your Lamp [F] OFF after opening the lotus pads.",
      waypoints: [
        { x: 1230, y: 920 },
        { x: 1165, y: 1030 },
        { x: 970, y: 1020 },
      ],
    },
  ],

  snareTraps: [
    { id: "l3_lagoon_trap_1", missionId: 8, x: 955, y: 975 },
    { id: "l3_lagoon_trap_2", missionId: 8, x: 1205, y: 845 },
    { id: "l3_lagoon_trap_3", missionId: 8, difficultyMin: "hard", x: 1120, y: 985 },
  ],

  // M9: Startled Wild Boars blocking the Orchard trails (peacefully lured to clover via [Q]!)
  boars: [
    {
      id: "l3_boar_north",
      missionId: 9,
      x: 1960,
      y: 710,
      baitX: 2210,
      baitY: 640,
      aggroRadius: 175,
      label: "North Grove Wild Boar",
    },
    {
      id: "l3_boar_south",
      missionId: 9,
      x: 2020,
      y: 970,
      baitX: 2260,
      baitY: 940,
      aggroRadius: 175,
      label: "Orchard Slope Wild Boar",
    },
  ],

  telegraphStrikes: [
    {
      id: "l3_orchard_rockfall",
      missionId: 9,
      difficultyMin: "hard",
      kind: "debris",
      x: 2040,
      y: 840,
      spread: 140,
      radius: 34,
      triggerRadius: 230,
      intervalMs: 2600,
      stopWhenMissionDone: 9,
    },
  ],

  rollingHazards: [],

  // Playful River Otters + Otter Dock Chime (Optional)
  critters: [
    { id: "otter_1", kind: "otter", missionId: 0, x: 1840, y: 1360, homeX: 1840, homeY: 1360, cloverX: 1900, cloverY: 1340, label: "Playful River Otter" },
  ],

  chimeBells: [
    { id: "l3_otter_chime", missionId: 0, x: 1760, y: 1380, toneIndex: 3, optionalChallengeId: "opt_l3_otter_race", label: "Otter Dock Chime" },
  ],

  buildings: [
    { id: "b3_ferry_office", name: "Ferry Dock Office", archStyle: "chhaumri", doorSide: "south", x: 170, y: 380, w: 280, h: 200, roofColor: "#C89F72", roofTrim: "#8B5E34", floorTexture: "tile_interior_floor" },
    { id: "b3_bano_orchard", name: "Bano's Mango Stand", archStyle: "chhaumri", doorSide: "north", windowLit: true, x: 1920, y: 1260, w: 320, h: 200, roofColor: "#C56B4B", roofTrim: "#E8B45B", floorTexture: "tile_interior_floor" },
  ],

  walls: [
    { x: 0, y: 0, w: 2560, h: 36, color: "#3E7180" },
    { x: 0, y: 1724, w: 2560, h: 36, color: "#3E7180" },
    { x: 0, y: 36, w: 36, h: 1688, color: "#3E7180" },
    { x: 2524, y: 36, w: 36, h: 1688, color: "#3E7180" },
  ],

  secretWalls: [],
  doors: [],

  missionItems: [
    {
      id: "m8_dye_sample",
      missionId: 8,
      x: 1175,
      y: 1030,
      texture: "clue_scroll",
      label: "Dirty Water Sample",
    },
  ],

  taskNodes: [
    // M7: Throw rescue towline to stranded ferry deck on Lotus Island
    {
      id: "l3_stranded_ferry",
      missionId: 7,
      priorityFirst: true,
      order: 1,
      x: 1040,
      y: 470,
      texture: "beacon_post",
      doneTexture: "beacon_post_lit",
      sound: "water",
      verb: "Tie Rope",
      label: "Ferry Tow Rope",
      doneToast: "Rope tied! Now pull both River Winches [E] to lock the North Footbridge!",
    },
    // M8: Shut exterior tannery runoff cutoff valve after gathering water sample
    {
      id: "l3_dye_cutoff",
      missionId: 8,
      x: 1100,
      y: 695,
      texture: "steam_valve",
      sound: "water",
      requiresLotuses: 3,
      requiresItem: "m8_dye_sample",
      missingItemMsg: "Grab the Dirty Water Sample on the south island edge first!",
      verb: "Shut Valve",
      label: "Pipe Cutoff Valve",
      doneToast: "Valve shut — clean water clears Lotus Pond!",
    },
    // M9: Orchard All-Clear Post once both wild boars are safely lured away
    {
      id: "l3_orchard_clear",
      missionId: 9,
      x: 2150,
      y: 1105,
      texture: "beacon_post",
      doneTexture: "beacon_post_lit",
      sound: "chime",
      verb: "Ring Clear",
      label: "Orchard All-Clear Post",
      doneToast: "Both wild boars are safe in the clover — Sunset Pier opens!",
    },
  ],

  missionRules: {
    7: { levers: 2, taskNodes: 1, rewardLanternId: "lantern_07", dialogueKey: "sluices_balanced" },
    8: { lotuses: 3, taskNodes: 1, rewardLanternId: "lantern_08", dialogueKey: "lotus_bloomed" },
    9: { boarsDistracted: 2, taskNodes: 1, rewardLanternId: "lantern_09", dialogueKey: "mangoes_halted" },
  },

  deliveryTargets: [],

  npcs: [
    { id: "npc_farhan_l3", name: "Boatman Farhan · فرحان", x: 1080, y: 330, texture: "npc_farhan", dialogueText: "Heavy swells broke our ferry loose! Tie the Ferry Rope [E], then swim or ride ferries and logs to pull both River Winches [E]!" },
    { id: "npc_bano_l3", name: "Auntie Bano · بانو", x: 2040, y: 1190, texture: "npc_amina", dialogueText: "A rockslide scared two wild boars onto the orchard path! Watch their orange charge line, step aside, and toss pebbles [Q] by the east clover to guide them safely!" },
  ],

  clues: [
    { id: "m3_dock_manifest", missionId: 7, x: 430, y: 460, texture: "clue_scroll" },
    { id: "m3_barge_mark", missionId: 7, x: 960, y: 420, requiresFanoos: true, texture: "clue_footprint" },
    { id: "m3b_lotus_journal", missionId: 8, x: 440, y: 920, texture: "clue_scroll" },
    { id: "m3b_island_sign", missionId: 8, x: 1080, y: 840, texture: "clue_scroll" },
    { id: "m3c_mango_grove", missionId: 9, x: 1770, y: 630, texture: "clue_scroll" },
    { id: "m3c_otter_dock", missionId: 9, x: 1860, y: 1300, texture: "clue_footprint" },
  ],

  lanterns: [
    { id: "lantern_07", missionId: 7, x: 1080, y: 410, rewardLocked: true },
    { id: "lantern_08", missionId: 8, x: 1120, y: 970, rewardLocked: true },
    { id: "lantern_09", missionId: 9, x: 2100, y: 1210, rewardLocked: true },
  ],

  fragments: [
    { id: "frag_l3_1", x: 1080, y: 1460 },
    { id: "frag_l3_2", x: 2340, y: 300 },
    { id: "frag_l3_3", x: 240, y: 1460 },
  ],

  coins: [
    { id: "c_l3_1", x: 320, y: 320 }, { id: "c_l3_2", x: 460, y: 450 }, { id: "c_l3_3", x: 1020, y: 520 },
    { id: "c_l3_4", x: 1120, y: 740 }, { id: "c_l3_5", x: 1080, y: 1150 }, { id: "c_l3_6", x: 1820, y: 540 },
    { id: "c_l3_7", x: 2080, y: 540 }, { id: "c_l3_8", x: 2060, y: 840 }, { id: "c_l3_9", x: 2240, y: 1060 },
    { id: "c_l3_10", x: 1860, y: 1480 }, { id: "c_l3_11", x: 960, y: 1460 },
    { id: "c_l3_swim1", x: 680, y: 1160 }, { id: "c_l3_swim2", x: 1510, y: 1180 },
  ],

  worldEffects: [
    { id: "we_l3_m7_a", missionId: 7, kind: "lamp", x: 460, y: 330, label: "West Ferry Pier Lamp" },
    { id: "we_l3_m7_b", missionId: 7, kind: "lamp", x: 980, y: 350, label: "Island Ferry Lamp" },
    { id: "we_l3_m8_a", missionId: 8, kind: "garden", x: 980, y: 920, label: "Lotus Island Flowers West" },
    { id: "we_l3_m8_b", missionId: 8, kind: "garden", x: 1220, y: 920, label: "Lotus Island Flowers East" },
    { id: "we_l3_m9_a", missionId: 9, kind: "bunting", x: 1980, y: 1180, label: "Orchard Harvest Bunting" },
    { id: "we_l3_m9_b", missionId: 9, kind: "lamp", x: 2240, y: 1410, label: "Sunset Pier Lamp" },
  ],

  chests: [
    { id: "chest_l3_island", x: 1240, y: 1380, coins: 40, label: "Lotus Island Chest" },
    { id: "chest_l3_orchard", x: 2340, y: 460, coins: 35, label: "Orchard Harvest Chest" },
    { id: "chest_l3_river_cove", x: 680, y: 1220, coins: 40, label: "Swim Cove Treasure" },
  ],

  checkpoints: [
    { id: "l3_cp_west", x: 340, y: 340, label: "West Canal Bank" },
    { id: "l3_cp_island", x: 1080, y: 640, label: "Lotus Island" },
    { id: "l3_cp_orchard", x: 1820, y: 520, label: "Mango Orchard" },
  ],

  regionPortals: [
    {
      id: "gate_l3_to_l2",
      x: 160,
      y: 160,
      targetLevelId: 2,
      targetSpawn: { x: 2150, y: 1520 },
      unlockMissionRequired: 0,
      label: "North Steps -> Whispering Kite Hills",
    },
    {
      id: "gate_l3_to_l4",
      x: 2380,
      y: 1440,
      targetLevelId: 4,
      targetSpawn: { x: 210, y: 420 },
      unlockMissionRequired: 9,
      label: "Sunset Pier -> Sunset Tidepools",
    },
  ],

  signboards: [
    { x: 450, y: 870, text: "چراغ سے کنول کھلائیں · Shine Lamp [F] for Lotus" },
    { x: 1820, y: 460, text: "آم کا باغ · Giant Mango Orchard" },
  ],

  scenery: [
    { x: 200, y: 920, texture: "pine_tree" }, { x: 200, y: 1220, texture: "pine_tree" },
    { x: 1060, y: 600, texture: "flower_patch" }, { x: 1860, y: 320, texture: "pine_tree" },
    { x: 2240, y: 320, texture: "pine_tree" }, { x: 2320, y: 660, texture: "pine_tree" },
  ],
};

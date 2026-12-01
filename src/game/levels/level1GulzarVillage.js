// Level 1: Gulzar Village ("گلزار گاؤں") — Morning Breeze
// 3 Main Missions:
//   Mission 1: Flash-Flood Alert (Sandbag breach stone, warn courtyard family & open Relief Sluice)
//   Mission 2: Poacher Traps in Olive Grove (Sneak past patrol, stop 3 metal traps, free caged foxes)
//   Mission 3: Urgent Insulin Run (Ride Teal Bicycle dodging market carts, pick up insulin at Amina's Health Post & deliver to Riverside Post)
// 2 Optional Side Challenges (Courtyard Pigeons, Ivy Wall Fanoos Cache) + Connected East Gate -> Level 2

export const LEVEL_1_GULZAR = {
  levelId: 1,
  name: "Gulzar Village",
  urduLabel: "گلزار گاؤں",
  theme: "gulzar_village",
  timeOfDay: "morning",
  timeLabel: "Morning Breeze",
  defaultAmbience: "village",
  defaultZoneName: "Gulzar Village Road",
  worldWidth: 2560,
  worldHeight: 1760,
  spawn: { x: 220, y: 900 },
  missionSpawns: {
    1: { x: 220, y: 900 },
    2: { x: 1180, y: 860 },
    3: { x: 1420, y: 1430 },
  },
  ambientDarkness: { active: false, alpha: 0 },

  terrainZones: [
    { x: 0, y: 0, w: 2560, h: 1760, texture: "tile_forest_grass" },
    { x: 80, y: 820, w: 2420, h: 160, texture: "tile_oldtown_cobble", label: "Gulzar Market Road" },
    { x: 220, y: 720, w: 360, h: 120, texture: "tile_oldtown_cobble" },
    { x: 460, y: 360, w: 120, h: 860, texture: "tile_dirt_path", label: "West Flood Channel Path" },
    { x: 920, y: 620, w: 560, h: 520, texture: "tile_oldtown_cobble", label: "Gulzar Village Square" },
    { x: 760, y: 440, w: 940, h: 200, texture: "tile_oldtown_cobble" },
    { x: 1120, y: 180, w: 160, h: 1050, texture: "tile_oldtown_cobble" },
    { x: 1820, y: 420, w: 220, h: 780, texture: "tile_dirt_path", label: "Olive Grove Trail" },
    { x: 2000, y: 760, w: 480, h: 120, texture: "tile_oldtown_cobble" },
    { x: 36, y: 1240, w: 2488, h: 160, texture: "tile_river_water" },
    { x: 380, y: 1412, w: 1640, h: 210, texture: "tile_dirt_path", label: "Riverside Relief Road" },
  ],

  waterZones: [{ x: 36, y: 1240, w: 2488, h: 160 }],

  bridges: [
    { id: "l1_main_bridge", x: 1110, y: 1228, w: 180, h: 184, texture: "tile_wood_pier", activeByDefault: true },
    { id: "l1_west_bridge", x: 465, y: 1228, w: 110, h: 184, texture: "tile_wood_pier", activeByDefault: true },
  ],

  buildings: [
    { id: "b1_amina_bakery", name: "Amina's Health & Bread Post", archStyle: "gulzar_brick", x: 160, y: 500, w: 300, h: 240, roofColor: "#C56B4B", roofTrim: "#E8B45B", floorTexture: "tile_interior_floor" },
    { id: "b1_prayer_hall", name: "Village Prayer Hall", archStyle: "prayer_dome", x: 680, y: 140, w: 400, h: 300, roofColor: "#3E7180", roofTrim: "#F4EBDD", floorTexture: "tile_interior_floor" },
    { id: "b1_carpenter_workshop", name: "Woodworker's Shop", archStyle: "workshop_gable", x: 1340, y: 160, w: 380, h: 260, roofColor: "#8C583A", roofTrim: "#DFC498", floorTexture: "tile_interior_floor" },
    { id: "b1_bano_store", name: "Bano's Chhaumri Shop", archStyle: "chhaumri", doorSide: "south", x: 1500, y: 510, w: 320, h: 230, roofColor: "#C89F72", roofTrim: "#8B5E34", floorTexture: "tile_interior_floor" },
    { id: "b1_old_ivy_house", name: "Old Ivy Courtyard", archStyle: "haveli_courtyard", windowLit: true, x: 2060, y: 450, w: 360, h: 290, roofColor: "#5E7347", roofTrim: "#E8B45B", floorTexture: "tile_interior_floor" },
    { id: "b1_tea_cottage", name: "Riverside Relief Post", archStyle: "chhaumri", doorSide: "north", windowLit: true, x: 1420, y: 1480, w: 340, h: 210, roofColor: "#BA8E5F", roofTrim: "#734B26", floorTexture: "tile_interior_floor" },
  ],

  walls: [
    { x: 0, y: 0, w: 2560, h: 36, color: "#5E7347" },
    { x: 0, y: 1724, w: 2560, h: 36, color: "#5E7347" },
    { x: 0, y: 36, w: 36, h: 1688, color: "#5E7347" },
    { x: 2524, y: 36, w: 36, h: 1688, color: "#5E7347" },

    // Amina's Health & Bread Post (south door x: 260..360)
    { x: 160, y: 500, w: 300, h: 20, color: "#8C6846" },
    { x: 160, y: 500, w: 20, h: 240, color: "#8C6846" },
    { x: 440, y: 500, w: 20, h: 240, color: "#8C6846" },
    { x: 160, y: 720, w: 100, h: 20, color: "#8C6846" },
    { x: 360, y: 720, w: 100, h: 20, color: "#8C6846" },

    // Village Prayer Hall (south door x: 830..930)
    { x: 680, y: 140, w: 400, h: 20, color: "#3E7180" },
    { x: 680, y: 140, w: 20, h: 300, color: "#3E7180" },
    { x: 1060, y: 140, w: 20, h: 300, color: "#3E7180" },
    { x: 680, y: 420, w: 150, h: 20, color: "#3E7180" },
    { x: 930, y: 420, w: 150, h: 20, color: "#3E7180" },

    // Woodworker's Shop (south door x: 1480..1580)
    { x: 1340, y: 160, w: 380, h: 20, color: "#7C5838" },
    { x: 1340, y: 160, w: 20, h: 260, color: "#7C5838" },
    { x: 1700, y: 160, w: 20, h: 260, color: "#7C5838" },
    { x: 1340, y: 400, w: 140, h: 20, color: "#7C5838" },
    { x: 1580, y: 400, w: 140, h: 20, color: "#7C5838" },

    // Riverside Relief Post (north door x: 1540..1640)
    { x: 1420, y: 1670, w: 340, h: 20, color: "#7C5838" },
    { x: 1420, y: 1480, w: 20, h: 210, color: "#7C5838" },
    { x: 1740, y: 1480, w: 20, h: 210, color: "#7C5838" },
    { x: 1420, y: 1480, w: 120, h: 20, color: "#7C5838" },
    { x: 1640, y: 1480, w: 120, h: 20, color: "#7C5838" },
  ],

  secretWalls: [
    { id: "l1_ivy_cache_wall", x: 2240, y: 460, w: 20, h: 120, color: "#5E7347", label: "Ivy Garden Secret Wall", optionalChallengeId: "opt_l1_fanoos_chalk" },
  ],

  doors: [],

  // M1: Upstream Flash-Flood Runoff current pushing south along West Channel Path
  currentZones: [
    { id: "l1_flood_runoff", missionId: 1, x: 465, y: 390, w: 115, h: 310, vx: 0, vy: 110, label: "Flash-Flood Water" },
  ],

  telegraphStrikes: [
    {
      id: "l1_flood_debris",
      missionId: 1,
      difficultyMin: "hard",
      kind: "debris",
      x: 520,
      y: 495,
      spread: 75,
      radius: 34,
      triggerRadius: 180,
      intervalMs: 2600,
      stopWhenMissionDone: 1,
    },
  ],

  // M2: Metal Traps & Night-Grove Patrols + Cover Bushes
  coverSpots: [
    { id: "l1_bush_1", x: 1090, y: 590, radius: 42 },
    { id: "l1_bush_2", x: 1300, y: 610, radius: 42 },
    { id: "l1_bush_3", x: 1465, y: 495, radius: 42 },
    { id: "l1_bush_4", x: 1815, y: 635, radius: 42 },
    { id: "l1_bush_5", x: 1965, y: 785, radius: 42 },
  ],

  snareTraps: [
    { id: "l1_trap_1", missionId: 2, x: 1170, y: 615 },
    { id: "l1_trap_2", missionId: 2, x: 1390, y: 540 },
    { id: "l1_trap_3", missionId: 2, x: 1875, y: 680 },
  ],

  guards: [
    {
      id: "l1_watch_helpful",
      role: "helpful",
      missionId: 1,
      name: "Village Watchman Bilal",
      x: 640,
      y: 840,
      mood: "warm",
      dialogueText: "Storm rain cracked the west yard wall! Warn the yard family [E] first before opening the Water Gate north.",
    },
    {
      id: "l1_road_guard",
      role: "concerned",
      missionId: 3,
      name: "Road Guard Asim",
      x: 1020,
      y: 895,
      blockRadius: 46,
      blockZone: { x: 985, y: 825, w: 55, h: 150 },
      pushBackDir: "right",
      resolveByTalk: true,
      moveAfterResolveX: 1020,
      moveAfterResolveY: 805,
      blockedText: "Hold on! Flood mud closed the lower path, so heavy carts are rushing on Market Road!",
      resolvedText: "Urgent clinic medicine for Riverside Post? Go right through, Burka Avenger—stay alert for those carts!",
    },
    {
      id: "l1_poacher_1",
      role: "social",
      missionId: 2,
      name: "Grove Keeper Tariq",
      x: 1185,
      y: 505,
      mood: "worried",
      requiresClueId: "m1b_pinwheel_note",
      resolveByTalk: false,
      blockedText: "Trappers in this grove? Are you sure? Check the note by the square [E] first so I know it's true!",
      resolvedText: "That trap note proves it! Watch the bushes [Shift] and stop those metal traps—one fur trapper is guarding the foxes east!",
    },
    {
      id: "l1_poacher_guard_mid",
      role: "hostile",
      missionId: 2,
      difficultyMin: "medium",
      speed: 78,
      chaseSpeed: 128,
      visionRange: 170,
      fovDeg: 60,
      catchMsg: "Spotted near the traps! Hide in bushes [Shift] or toss a pebble [Q].",
      waypoints: [
        { x: 1150, y: 575 },
        { x: 1410, y: 575 },
      ],
    },
    {
      id: "l1_poacher_2",
      role: "hostile",
      missionId: 2,
      speed: 82,
      chaseSpeed: 132,
      visionRange: 185,
      fovDeg: 64,
      catchMsg: "Spotted in the Olive Grove! Hide in bushes [Shift] and stop traps [E].",
      waypoints: [
        { x: 1840, y: 530 },
        { x: 1975, y: 755 },
      ],
    },
  ],

  // M3: Moving Market Carts on Market Road & South Detour
  trafficHazards: [
    {
      id: "l1_cart_market_w",
      missionId: 3,
      x1: 420,
      y1: 865,
      x2: 1420,
      y2: 865,
      speed: 175,
      hitMsg: "Bumped by a Market Cart! Keep to the edge or hop [Space].",
    },
    {
      id: "l1_cart_market_e",
      missionId: 3,
      x1: 1880,
      y1: 935,
      x2: 1080,
      y2: 935,
      speed: 195,
      hitMsg: "Watch out for the hay wagon! Steer around moving carts.",
    },
    {
      id: "l1_cart_market_mid",
      missionId: 3,
      difficultyMin: "hard",
      x1: 420,
      y1: 895,
      x2: 1850,
      y2: 895,
      speed: 205,
      hitMsg: "Fast cart in the middle lane! Keep to the sides or jump [Space].",
    },
    {
      id: "l1_cart_south",
      missionId: 3,
      x1: 580,
      y1: 1525,
      x2: 1120,
      y2: 1525,
      speed: 150,
      hitMsg: "Hit by a cart! Wait for a clear gap.",
    },
    {
      id: "l1_cart_south_fast",
      missionId: 3,
      difficultyMin: "medium",
      x1: 1220,
      y1: 1565,
      x2: 580,
      y2: 1565,
      speed: 170,
      hitMsg: "Watch out for the second south cart!",
    },
  ],

  critters: [
    { id: "l1_yard_goat", kind: "goat", missionId: 0, x: 645, y: 690, homeX: 645, homeY: 690, cloverX: 730, cloverY: 675, label: "Friendly Yard Goat" },
  ],

  // Courtyard Pigeons (Optional Challenge opt_l1_pigeon)
  pigeonSpots: [
    { id: "l1_pigeon_flock", x: 1210, y: 920, radius: 130, optionalChallengeId: "opt_l1_pigeon", label: "Courtyard Pigeons" },
  ],

  windStreams: [],

  // M1: Pushable Sandbag River Stone to brace the northern runoff breach
  pushBlocks: [
    {
      id: "l1_spillway_stone",
      missionId: 1,
      x: 335,
      y: 410,
      targetX: 445,
      targetY: 410,
      texture: "push_stone",
      snapRadius: 30,
      label: "Sandbag Stone",
      placedToast: "Gap blocked! Clear the stuck Channel Log [E] & open the Water Gate!",
    },
  ],

  // Bicycle (Mission 3)
  bicycle: { id: "l1_teal_bike", x: 1340, y: 1470, label: "Teal Village Bike" },

  missionItems: [
    {
      id: "m2_fox_cage_key",
      missionId: 2,
      x: 1965,
      y: 715,
      texture: "key_item",
      label: "Brass Cage Key",
    },
    {
      id: "m3_insulin_pack",
      missionId: 3,
      x: 310,
      y: 775,
      texture: "medical_pack",
      label: "Medicine Pack",
    },
  ],

  taskNodes: [
    // M1: Flash-Flood Alert (Warn courtyard family first, sandbag stone, clear channel log, open water gate)
    {
      id: "l1_evac_terrace",
      missionId: 1,
      order: 1,
      priorityFirst: true,
      x: 520,
      y: 675,
      texture: "beacon_post",
      doneTexture: "beacon_post_lit",
      sound: "beacon",
      verb: "Warn Family",
      label: "Warn Yard Family",
      doneToast: "Family is safe on high ground! Push the Sandbag Stone & clear the Channel Log!",
    },
    {
      id: "l1_channel_log",
      missionId: 1,
      order: 2,
      requiresOrder: 2,
      requiresPushBlocks: 1,
      x: 520,
      y: 495,
      texture: "storm_drain_grate",
      doneTexture: "bloom_garden",
      sound: "water",
      verb: "Clear Log",
      label: "Stuck Channel Log",
      doneToast: "Channel cleared! Now open the Water Gate just north!",
    },
    {
      id: "l1_sluice_1",
      missionId: 1,
      order: 3,
      requiresOrder: 3,
      requiresPushBlocks: 1,
      x: 525,
      y: 340,
      texture: "sluice_gate",
      doneTexture: "sluice_gate_open",
      sound: "water",
      verb: "Open Gate",
      label: "Water Gate",
      doneToast: "Water Gate opened — flood water drains safely out of the village!",
    },
    // M2: Free wildlife from poacher enclosure in Olive Grove
    {
      id: "l1_wildlife_cage",
      missionId: 2,
      x: 1920,
      y: 505,
      texture: "caged_wildlife",
      doneTexture: "bloom_garden",
      requiresItem: "m2_fox_cage_key",
      missingItemMsg: "Find the Brass Cage Key dropped by the trappers in the south Olive Grove!",
      sound: "bloom",
      verb: "Free Foxes",
      label: "Locked Fox Cage",
      doneToast: "Gate unlocked — the silver foxes run safely back into the trees!",
    },
    // M3: Deliver Chilled Medicine Pack safely to Riverside Health Post
    {
      id: "l1_clinic_dropoff",
      missionId: 3,
      x: 1590,
      y: 1445,
      texture: "beacon_post",
      doneTexture: "beacon_post_lit",
      sound: "beacon",
      autoTouch: true,
      requiresItem: "m3_insulin_pack",
      missingItemMsg: "Grab the Medicine Pack outside Amina's Post first!",
      verb: "Drop Medicine",
      label: "Riverside Clinic",
      doneToast: "Medicine delivered safely — the patient is cared for and road lamps glow!",
    },
  ],

  missionRules: {
    1: { pushBlocks: 1, taskNodes: 3, rewardLanternId: "lantern_01", dialogueKey: "aqueduct_restored" },
    2: { disarmedTraps: 3, taskNodes: 1, rewardLanternId: "lantern_02", dialogueKey: "mill_powered" },
    3: { taskNodes: 1, rewardLanternId: "lantern_03", dialogueKey: "beacons_lit" },
  },

  deliveryTargets: [],

  npcs: [
    { id: "npc_amina_l1", name: "Nurse Amina · آمنہ", x: 310, y: 640, texture: "npc_amina", dialogueText: "Storm rain flooded the west lane! Warn the yard family [E], push the Sandbag Stone east onto its mark, clear the stuck Channel Log [E], and open the Water Gate [E]!" },
    { id: "npc_hamza_l1", name: "Scout Hamza · حمزہ", x: 1170, y: 860, texture: "npc_child", dialogueText: "Greedy trappers hid 3 metal traps and locked silver foxes in the Olive Grove! Hide in bushes [Shift], toss pebbles [Q] to turn guards, stop all 3 traps [E], grab the Brass Key, and free the foxes!" },
    { id: "npc_karim_l1", name: "Woodworker Karim · کریم", x: 1530, y: 340, texture: "npc_worker", dialogueText: "Mud closed the lower path, so market carts are rushing fast on the main road. Ride carefully past Amina's Post!" },
    { id: "npc_sign_l1", name: "Medic Tariq", x: 1620, y: 1560, texture: "npc_elder", dialogueText: "Someone here badly needs cold medicine! Hop on the Teal Bike [E], grab the Medicine Pack outside Amina's Post, and ride safely past the carts!" },
  ],

  clues: [
    { id: "m1_square_footprints", missionId: 1, x: 480, y: 540, texture: "clue_footprint" },
    { id: "m1_house_door_note", missionId: 1, x: 350, y: 760, texture: "clue_scroll" },
    { id: "m1b_pinwheel_note", missionId: 2, x: 1030, y: 710, texture: "clue_scroll" },
    { id: "m1b_kite_ribbon", missionId: 2, x: 1750, y: 690, texture: "clue_footprint" },
    { id: "m1c_tea_order", missionId: 3, x: 1510, y: 1450, texture: "clue_scroll" },
    { id: "m1c_trail_sign", missionId: 3, x: 2360, y: 860, texture: "clue_scroll" },
  ],

  lanterns: [
    { id: "lantern_01", missionId: 1, x: 310, y: 700, rewardLocked: true },
    { id: "lantern_02", missionId: 2, x: 1240, y: 820, rewardLocked: true },
    { id: "lantern_03", missionId: 3, x: 1200, y: 745, rewardLocked: true },
  ],

  fragments: [
    { id: "frag_l1_1", x: 220, y: 310 },
    { id: "frag_l1_2", x: 1750, y: 1580 },
    { id: "frag_l1_3", x: 2320, y: 550 },
  ],

  coins: [
    { id: "c_l1_1", x: 400, y: 890 }, { id: "c_l1_2", x: 560, y: 890 }, { id: "c_l1_3", x: 740, y: 890 },
    { id: "c_l1_4", x: 960, y: 760 }, { id: "c_l1_5", x: 1120, y: 760 }, { id: "c_l1_6", x: 1300, y: 760 },
    { id: "c_l1_7", x: 520, y: 650 }, { id: "c_l1_8", x: 520, y: 450 }, { id: "c_l1_9", x: 1200, y: 520 },
    { id: "c_l1_10", x: 1200, y: 340 }, { id: "c_l1_11", x: 1940, y: 680 }, { id: "c_l1_12", x: 1940, y: 960 },
    { id: "c_l1_13", x: 1190, y: 1320 }, { id: "c_l1_14", x: 920, y: 1500 }, { id: "c_l1_15", x: 1350, y: 1500 },
    { id: "c_l1_16", x: 2290, y: 510 }, { id: "c_l1_17", x: 2340, y: 510 }, { id: "c_l1_18", x: 2160, y: 880 },
  ],

  chimeBells: [],

  worldEffects: [
    { id: "we_l1_m1_a", missionId: 1, kind: "garden", x: 360, y: 440, label: "Courtyard Rose Bed" },
    { id: "we_l1_m1_b", missionId: 1, kind: "garden", x: 570, y: 560, label: "West Path Marigolds" },
    { id: "we_l1_m2_a", missionId: 2, kind: "bunting", x: 1060, y: 620, label: "West Square Bunting" },
    { id: "we_l1_m2_b", missionId: 2, kind: "bunting", x: 1340, y: 620, label: "East Square Bunting" },
    { id: "we_l1_m3_a", missionId: 3, kind: "lamp", x: 1040, y: 740, label: "Square Streetlamp West" },
    { id: "we_l1_m3_b", missionId: 3, kind: "lamp", x: 1360, y: 740, label: "Square Streetlamp East" },
  ],

  chests: [
    { id: "chest_l1_ivy", x: 2330, y: 590, coins: 35, label: "Ivy Courtyard Chest" },
    { id: "chest_l1_tea", x: 1690, y: 1580, coins: 30, label: "Tea Garden Chest" },
    { id: "chest_l1_noor", x: 880, y: 240, coins: 30, label: "Prayer Hall Gift Box" },
  ],

  checkpoints: [
    { id: "l1_cp_west", x: 480, y: 840, label: "West Courtyard" },
    { id: "l1_cp_square", x: 1180, y: 920, label: "Gulzar Square" },
    { id: "l1_cp_river", x: 1190, y: 1470, label: "Riverside Road" },
  ],

  // Connected World Gate -> Level 2 (Whispering Kite Hills)
  regionPortals: [
    {
      id: "gate_l1_to_l2",
      x: 2440,
      y: 890,
      targetLevelId: 2,
      targetSpawn: { x: 160, y: 890 },
      unlockMissionRequired: 3,
      label: "East Hill Trail -> Whispering Kite Hills",
    },
  ],

  signboards: [
    { x: 1190, y: 680, text: "گلزار چوک · Gulzar Square" },
    { x: 1590, y: 1465, text: "طبی امداد · Riverside Relief Post" },
    { x: 2380, y: 810, text: "پتنگ پہاڑیاں -> Kite Hills" },
  ],

  scenery: [
    { x: 120, y: 260, texture: "pine_tree" }, { x: 600, y: 220, texture: "pine_tree" },
    { x: 1820, y: 220, texture: "pine_tree" }, { x: 2350, y: 240, texture: "pine_tree" },
    { x: 260, y: 1120, texture: "pine_tree" }, { x: 860, y: 1120, texture: "flower_patch" },
    { x: 1050, y: 860, texture: "garden_fountain" }, { x: 1380, y: 920, texture: "village_bench" },
    { x: 960, y: 1040, texture: "village_lamp" }, { x: 1420, y: 1040, texture: "village_lamp" },
    { x: 1050, y: 1310, texture: "watermill_base" },
  ],
};

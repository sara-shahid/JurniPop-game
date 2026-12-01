// Level 4: Sunset Tidepools ("غروب ساحل") — Warm Sunset
// 3 Main Missions:
//   Mission 10: Storm Tide Survival (Time crossings across damaging storm surges via dry Middle Sand Path & light Coastal Storm Beacon)
//   Mission 11: Baby Sea Turtles (Shut off 3 bright beach floodlights, keep Fanoos OFF near nests & guide 3 baby sea turtles to the ocean)
//   Mission 12: Smuggler Cove (Choose boardwalk rope swing [Q] OR low-yard sneak past guard, uncover hidden wall [F], grab Stolen Boat List & alert harbor)
// 2 Optional Side Challenges (Low-Tide Reef Pearl, Tidepool Sundial Secret)

export const LEVEL_4_SUNSET_TIDEPOOLS = {
  levelId: 4,
  name: "Sunset Tidepools",
  urduLabel: "غروب ساحل",
  theme: "sunset_tidepools",
  timeOfDay: "sunset",
  timeLabel: "Warm Sunset",
  defaultAmbience: "coast",
  defaultZoneName: "Sunset Beach Boardwalk",
  worldWidth: 2560,
  worldHeight: 1760,
  spawn: { x: 210, y: 420 },
  missionSpawns: {
    10: { x: 210, y: 420 },
    11: { x: 1120, y: 720 },
    12: { x: 1620, y: 820 },
  },
  ambientDarkness: { active: false, alpha: 0 },

  terrainZones: [
    { x: 0, y: 0, w: 2560, h: 1760, texture: "tile_coastal_sand" },
    // Southern ocean shoreline + tidal pools
    { x: 36, y: 1280, w: 2488, h: 444, texture: "tile_river_water" },
    // Raised sand paths inside tidal cove (passable at low tide!)
    { x: 260, y: 1240, w: 460, h: 320, texture: "tile_coastal_sand", label: "Coral Cove Beach" },
    { x: 630, y: 1255, w: 100, h: 95, texture: "tile_coastal_sand" },
    { x: 700, y: 1340, w: 200, h: 120, texture: "tile_coastal_sand", label: "Dry Middle Sand Path" },
    { x: 860, y: 1320, w: 340, h: 280, texture: "tile_coastal_sand", label: "Outer Reef Sandbar" },
    // Seaside Boardwalk & Turtle Nest Beach Terrace
    { x: 160, y: 340, w: 2180, h: 180, texture: "tile_wood_pier", label: "Sunset Boardwalk" },
    { x: 840, y: 540, w: 680, h: 580, texture: "tile_upper_terrace", label: "Turtle Watch Terrace" },
    // East Smuggler Cove & Mountain Lift
    { x: 1580, y: 520, w: 780, h: 660, texture: "tile_oldtown_cobble", label: "Dye House Cove" },
  ],

  waterZones: [
    {
      x: 36,
      y: 1280,
      w: 2488,
      h: 444,
      safeSandCutouts: [
        { x: 260, y: 1240, w: 460, h: 320 },
        { x: 630, y: 1255, w: 100, h: 95 },
        { x: 700, y: 1340, w: 200, h: 120 },
        { x: 860, y: 1320, w: 340, h: 280 },
      ],
    },
  ],

  // M10: Damaging Storm Tide Surges (pause on dry Middle Sand Path x: 630..845 between swells!)
  tideZones: [
    {
      id: "l4_tide_cove",
      x: 260,
      y: 1290,
      w: 365,
      h: 260,
      cycleSec: 9.5,
      dealsDamage: true,
      damageMsg: "Washed back by a big wave! Wait on dry sand for Low Tide.",
      label: "Coral Storm Wave",
    },
    {
      id: "l4_tide_reef",
      x: 845,
      y: 1320,
      w: 355,
      h: 260,
      cycleSec: 9.5,
      dealsDamage: true,
      damageMsg: "Hit by a big reef wave! Cross at Low Tide toward the Storm Light.",
      label: "Outer Reef Wave",
    },
  ],

  currentZones: [
    { id: "l4_shore_rip", missionId: 10, x: 270, y: 1330, w: 340, h: 150, vx: -60, vy: 20, label: "Shore Wave Pull" },
    { id: "l4_reef_rip", missionId: 10, difficultyMin: "medium", x: 845, y: 1320, w: 320, h: 170, vx: -68, vy: 28, label: "Reef Side Wave" },
  ],

  // M11: Bright Beach Lights & Lost Baby Sea Turtles
  floodlights: [
    { id: "l4_fl_1", missionId: 11, x: 910, y: 860, radius: 145, taskId: "l4_cut_light_1" },
    { id: "l4_fl_2", missionId: 11, x: 1180, y: 740, radius: 145, taskId: "l4_cut_light_2" },
    { id: "l4_fl_3", missionId: 11, x: 1445, y: 905, radius: 145, taskId: "l4_cut_light_3" },
  ],

  hatchlings: [
    { id: "l4_turtle_1", missionId: 11, x: 965, y: 1055, targetX: 965, targetY: 1225 },
    { id: "l4_turtle_2", missionId: 11, x: 1180, y: 1080, targetX: 1180, targetY: 1225 },
    { id: "l4_turtle_3", missionId: 11, x: 1385, y: 1055, targetX: 1385, targetY: 1225 },
  ],

  sunMirrors: [],
  critters: [],

  // M12: Smuggler Cove Patrols, Cover Bushes & Optional High-Cliff Rope Swing Bypass
  coverSpots: [
    { id: "l4_bush_turtle_1", x: 1090, y: 810, radius: 40 },
    { id: "l4_bush_turtle_2", x: 1275, y: 810, radius: 40 },
    { id: "l4_bush_1", x: 1650, y: 720, radius: 42 },
    { id: "l4_bush_2", x: 1775, y: 905, radius: 42 },
    { id: "l4_bush_3", x: 1925, y: 695, radius: 40 },
    { id: "l4_bush_4", x: 1940, y: 905, radius: 40 },
  ],

  guards: [
    {
      id: "l4_coast_guard",
      role: "helpful",
      missionId: 10,
      name: "Coast Guard Sami",
      x: 560,
      y: 1160,
      mood: "warm",
      dialogueText: "Wait on dry sand until Low Tide before crossing Coral Cove—and watch out east, shopkeepers left bright beach lights on near the baby turtle nests!",
    },
    {
      id: "l4_beach_warden",
      role: "hostile",
      missionId: 11,
      difficultyMin: "medium",
      speed: 82,
      chaseSpeed: 132,
      visionRange: 175,
      fovDeg: 62,
      catchMsg: "Spotted by the beach light guard! Hide in bushes [Shift] or toss a pebble [Q].",
      waypoints: [
        { x: 990, y: 845 },
        { x: 1350, y: 845 },
      ],
    },
    {
      id: "l4_smuggler_1",
      role: "hostile",
      missionId: 12,
      speed: 86,
      chaseSpeed: 138,
      visionRange: 195,
      fovDeg: 66,
      catchMsg: "Spotted by a smuggler! Hide in bushes [Shift] or use the Boardwalk Rope Swing [Q].",
      waypoints: [
        { x: 1710, y: 660 },
        { x: 1790, y: 915 },
      ],
    },
    {
      id: "l4_smuggler_2",
      role: "social",
      missionId: 12,
      name: "Night Dock Hand Imran",
      x: 1935,
      y: 775,
      mood: "worried",
      requiresClueId: "m4c_crab_rhythm",
      resolveByTalk: true,
      moveAfterResolveX: 1935,
      moveAfterResolveY: 915,
      blockedText: "Hold on! The boss told me nobody goes near that back wall tonight!",
      resolvedText: "Wait—you saw those stolen crate notes on the beach? Go ahead behind the wall [F], I don't want trouble!",
    },
    {
      id: "l4_smuggler_int",
      role: "hostile",
      missionId: 12,
      difficultyMin: "medium",
      speed: 82,
      chaseSpeed: 135,
      visionRange: 175,
      fovDeg: 62,
      catchMsg: "Caught inside the warehouse! Use bushes [Shift] or toss a pebble [Q].",
      waypoints: [
        { x: 1940, y: 675 },
        { x: 1940, y: 925 },
      ],
    },
  ],

  grappleRings: [
    {
      id: "l4_cove_rope",
      missionId: 12,
      x: 1945,
      y: 495,
      targetX: 1945,
      targetY: 675,
      bidirectional: true,
      skipIfPastX: 1855,
      label: "Boardwalk Rope Swing into West Cove Yard [Q]",
    },
  ],

  buildings: [
    { id: "b4_dye_pavilion", name: "Smuggler Cove Storehouse", archStyle: "haveli_courtyard", windowLit: true, x: 1840, y: 620, w: 460, h: 380, roofColor: "#3E7180", roofTrim: "#E8B45B", floorTexture: "tile_interior_floor" },
  ],

  walls: [
    { x: 0, y: 0, w: 2560, h: 36, color: "#3E7180" },
    { x: 0, y: 1724, w: 2560, h: 36, color: "#3E7180" },
    { x: 0, y: 36, w: 36, h: 1688, color: "#3E7180" },
    { x: 2524, y: 36, w: 36, h: 1688, color: "#3E7180" },

    // Cove Warehouse Walls (west doorway y: 740..840, north rope-drop ledge gap x: 1895..1995 west of secret wall!)
    { x: 1840, y: 620, w: 55, h: 20, color: "#2D5260" },
    { x: 1995, y: 620, w: 305, h: 20, color: "#2D5260" },
    { x: 1840, y: 980, w: 460, h: 20, color: "#2D5260" },
    { x: 2280, y: 620, w: 20, h: 380, color: "#2D5260" },
    { x: 1840, y: 620, w: 20, h: 120, color: "#2D5260" },
    { x: 1840, y: 840, w: 20, h: 160, color: "#2D5260" },
  ],

  secretWalls: [
    { id: "l4_indigo_mural", x: 2040, y: 640, w: 20, h: 330, color: "#3E7180", label: "Hidden Cove Brick Partition", missionId: 12 },
  ],

  doors: [],

  taskNodes: [
    // M10: Check Middle Sand Reef Buoy first, then light Storm Warning Beacon on Outer Sandbar
    {
      id: "l4_reef_buoy",
      missionId: 10,
      order: 1,
      priorityFirst: true,
      x: 785,
      y: 1390,
      texture: "beacon_post",
      doneTexture: "beacon_post_lit",
      sound: "water",
      verb: "Check Buoy",
      label: "Middle Sand Reef Buoy",
      doneToast: "Reef Buoy checked! Cross on Low Tide to light the Storm Beacon on the outer sand!",
    },
    {
      id: "l4_reef_seagate",
      missionId: 10,
      order: 2,
      requiresOrder: 2,
      x: 1040,
      y: 1440,
      texture: "beacon_post",
      doneTexture: "beacon_post_lit",
      sound: "beacon",
      verb: "Light Beacon",
      label: "Storm Warning Light",
      doneToast: "Storm Light is on — boats stay safe before the big waves!",
    },
    // M11: Cut off 3 Spread-Out Bright Floodlights confusing baby sea turtles
    {
      id: "l4_cut_light_1",
      missionId: 11,
      x: 910,
      y: 860,
      texture: "breaker_box",
      doneTexture: "beacon_post_lit",
      sound: "switch",
      verb: "Turn Off Light",
      label: "West Pier Light",
      doneToast: "West Pier light off — keep your Lamp [F] OFF near the baby turtles!",
    },
    {
      id: "l4_cut_light_2",
      missionId: 11,
      x: 1180,
      y: 740,
      texture: "breaker_box",
      doneTexture: "beacon_post_lit",
      sound: "switch",
      verb: "Turn Off Light",
      label: "Center Boardwalk Light",
      doneToast: "Center Boardwalk light turned off!",
    },
    {
      id: "l4_cut_light_3",
      missionId: 11,
      x: 1445,
      y: 905,
      texture: "breaker_box",
      doneTexture: "beacon_post_lit",
      sound: "switch",
      verb: "Turn Off Light",
      label: "East Dune Light",
      doneToast: "All bright beach lights are off — watch the baby turtles reach the sea!",
    },
    // M12: Raise Harbor Alert Shutter after grabbing Stolen Boat List
    {
      id: "l4_breeze_shutter",
      missionId: 12,
      x: 2215,
      y: 740,
      texture: "sluice_gate",
      doneTexture: "sluice_gate_open",
      requiresItem: "m12_smuggler_manifest",
      missingItemMsg: "Grab the Stolen Boat List inside the hidden storehouse room first!",
      sound: "beacon",
      verb: "Raise Alert",
      label: "Harbor Alert Shutter",
      doneToast: "Alert raised — Coast Helpers stop the boat & Mountain Lift opens!",
    },
  ],

  missionRules: {
    10: { taskNodes: 2, rewardLanternId: "lantern_10", dialogueKey: "tide_channels_open" },
    11: { taskNodes: 3, hatchlingsSafe: 3, rewardLanternId: "lantern_11", dialogueKey: "mirrors_aligned" },
    12: { secretWalls: 1, taskNodes: 1, rewardLanternId: "lantern_12" },
  },

  missionItems: [
    { id: "m12_smuggler_manifest", missionId: 12, texture: "clue_scroll", x: 2150, y: 865, label: "Stolen Boat List" },
    { id: "l4_reef_pearl", missionId: 0, kind: "optional", texture: "starfish_collectible", x: 1030, y: 1460, optionalChallengeId: "opt_l4_tide_pearl", label: "Outer Reef Pearl" },
  ],

  sundialSecrets: [
    { id: "l4_sundial_stone", x: 740, y: 880, optionalChallengeId: "opt_l4_sundial", label: "Beach Sun Stone (Use Lamp [F])" },
  ],

  deliveryTargets: [],

  npcs: [
    { id: "npc_rashid_l4", name: "Coast Helper Rashid · راشد", x: 1640, y: 865, texture: "npc_merchant", dialogueText: "Smugglers hid stolen boat lists behind the Storehouse wall! Sneak past the guard down low OR swing from Sunset Boardwalk [Q] into the north yard, then open the Fake Indigo Wall [F]!" },
    { id: "npc_tide_l4", name: "Tide Watcher", x: 460, y: 1070, texture: "npc_citizen", dialogueText: "Big storm waves hit Coral Cove! Wait on dry sand until Low Tide, check the Reef Buoy on the Middle Sand Path, and light the Storm Beacon [E]!" },
  ],

  clues: [
    { id: "m4_dye_chalk", missionId: 10, x: 380, y: 1030, texture: "clue_scroll" },
    { id: "m4a_tide_chart", missionId: 10, x: 640, y: 1140, texture: "clue_footprint" },
    { id: "m4_guard_orders", missionId: 11, x: 1040, y: 740, texture: "clue_scroll" },
    { id: "m4b_mirror_sketch", missionId: 11, x: 1310, y: 740, texture: "clue_scroll" },
    { id: "m4c_crab_rhythm", missionId: 12, x: 1580, y: 760, texture: "clue_footprint" },
    { id: "m4c_indigo_cloth", missionId: 12, x: 1960, y: 740, requiresFanoos: true, texture: "clue_scroll" },
  ],

  lanterns: [
    { id: "lantern_10", missionId: 10, x: 460, y: 1160, rewardLocked: true },
    { id: "lantern_11", missionId: 11, x: 1180, y: 890, rewardLocked: true },
    { id: "lantern_12", missionId: 12, x: 1680, y: 940, rewardLocked: true },
  ],

  fragments: [
    { id: "frag_l4_1", x: 1030, y: 1380 },
    { id: "frag_l4_2", x: 2210, y: 880 },
    { id: "frag_l4_3", x: 740, y: 940 },
  ],

  coins: [
    { id: "c_l4_1", x: 340, y: 420 }, { id: "c_l4_2", x: 620, y: 420 }, { id: "c_l4_3", x: 960, y: 420 },
    { id: "c_l4_4", x: 1340, y: 420 }, { id: "c_l4_5", x: 1180, y: 700 }, { id: "c_l4_6", x: 420, y: 1320 },
    { id: "c_l4_7", x: 560, y: 1380 }, { id: "c_l4_8", x: 940, y: 1420 }, { id: "c_l4_9", x: 1960, y: 880 },
    { id: "c_l4_10", x: 2180, y: 690 }, { id: "c_l4_11", x: 2260, y: 420 },
    { id: "c_l4_swim1", x: 760, y: 1580 }, { id: "c_l4_swim2", x: 1290, y: 1460 },
  ],

  worldEffects: [
    { id: "we_l4_m10_a", missionId: 10, kind: "lamp", x: 360, y: 1140, label: "Coral Cove Lamp West" },
    { id: "we_l4_m10_b", missionId: 10, kind: "lamp", x: 560, y: 1140, label: "Coral Cove Lamp East" },
    { id: "we_l4_m11_a", missionId: 11, kind: "bunting", x: 1180, y: 580, label: "Turtle Nest Banner" },
    { id: "we_l4_m11_b", missionId: 11, kind: "garden", x: 1040, y: 1140, label: "Protected Nest Grass" },
    { id: "we_l4_m12_a", missionId: 12, kind: "lamp", x: 1760, y: 820, label: "Cove Watch Lamp" },
    { id: "we_l4_m12_b", missionId: 12, kind: "bunting", x: 1980, y: 580, label: "Harbor Festival Bunting" },
  ],

  chests: [
    { id: "chest_l4_reef", x: 1110, y: 1460, coins: 45, label: "Outer Reef Treasure" },
    { id: "chest_l4_dye", x: 2210, y: 690, coins: 40, label: "Smuggler Cache Chest" },
  ],

  checkpoints: [
    { id: "l4_cp_boardwalk", x: 320, y: 420, label: "Sunset Boardwalk" },
    { id: "l4_cp_mirrors", x: 1180, y: 780, label: "Turtle Watch Terrace" },
  ],

  regionPortals: [
    {
      id: "gate_l4_to_l3",
      x: 110,
      y: 420,
      targetLevelId: 3,
      targetSpawn: { x: 2250, y: 1440 },
      unlockMissionRequired: 0,
      label: "West Pier -> Lotus Canal",
    },
    {
      id: "gate_l4_to_l5",
      x: 2420,
      y: 420,
      targetLevelId: 5,
      targetSpawn: { x: 220, y: 1480 },
      unlockMissionRequired: 12,
      label: "Mountain Cableway -> Crystal Frost Ridge",
    },
  ],

  signboards: [
    { x: 460, y: 1210, text: "سمندری جوار بھاٹا · Watch Storm Swells!" },
    { x: 2310, y: 390, text: "برفیلی چوٹی -> Crystal Frost Ridge" },
  ],

  scenery: [
    { x: 1180, y: 660, texture: "garden_fountain" }, { x: 640, y: 640, texture: "rock_boulder" },
    { x: 1460, y: 800, texture: "village_bench" }, { x: 1620, y: 400, texture: "village_lamp" },
  ],
};

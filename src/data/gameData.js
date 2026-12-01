import heroinePortraitImg from "../assets/images/heroine_portrait_1795245174780.webp";
import mikoPortraitImg from "../assets/images/miko_portrait_1795245173726.webp";
import openingTerraceImg from "../assets/images/opening_bazaar_terrace_1795248336810.webp";
import heroineFullBodyImg from "../assets/images/heroine_fullbody_1795248315560.webp";
import mikoFullBodyImg from "../assets/images/miko_fullbody_1795248314947.webp";
import envMission1Img from "../assets/images/env_mission1_rooftops_1795253136982.webp";
import envMission2Img from "../assets/images/env_mission2_cloth_lane_1795253136899.webp";
import envMission3Img from "../assets/images/env_mission3_godown_1795253137356.webp";
import storySunsetImg from "../assets/images/story_bazaar_sunset_1795253136974.webp";
import {
  RESCUE_KEY_ACHIEVEMENTS,
  RESCUE_KEY_MILESTONES,
  getRescueKeyRewardForAchievement,
  getRescueKeyRewardForMission,
} from "../game/missionGuide.js";

export {
  RESCUE_KEY_ACHIEVEMENTS,
  RESCUE_KEY_MILESTONES,
  getRescueKeyRewardForAchievement,
  getRescueKeyRewardForMission,
};

export const REWARDED_AD_REWARDS = [
  {
    id: "rescue_key",
    letter: "A",
    title: "Rescue Key (+1)",
    description: "Skip one hard obstacle right away.",
  },
  {
    id: "extra_heart",
    letter: "B",
    title: "Extra Heart (+1 ♥)",
    description: "Get 1 heart back (up to your max hearts).",
  },
  {
    id: "hint_boost",
    letter: "C",
    title: "Hint Boost",
    description: "Opens full step-by-step instructions and map glow for this step.",
  },
  {
    id: "bonus_coins",
    letter: "D",
    title: "Bonus Coins (+40)",
    description: "Adds 40 gold coins for outfits and trims.",
  },
];

export const ASSETS = {
  openingTerrace: openingTerraceImg,
  storySunset: storySunsetImg,
  envMission1: envMission1Img,
  envMission2: envMission2Img,
  envMission3: envMission3Img,
  heroinePortrait: heroinePortraitImg,
  mikoPortrait: mikoPortraitImg,
  heroineFullBody: heroineFullBodyImg,
  mikoFullBody: mikoFullBodyImg,
};

export const PALETTE = {
  sandstone: "#DFC498",
  creamIvory: "#F4EBDD",
  warmUmber: "#2A1E17",
  woodBrown: "#5C3D28",
  terracotta: "#C56B4B",
  mutedTeal: "#3E7180",
  oliveGreen: "#5E7347",
  antiqueGold: "#E8B45B",
  costumeNavy: "#1E3046",
};

export const DIFFICULTIES = {
  easy: {
    id: "easy",
    label: "Easy",
    subtitle: "Gentle & friendly",
    hazardSpeed: 0.78,
    currentSpeed: 0.72,
    guardSpeed: 0.80,
    guardDetect: 0.75,
    guardPauseMult: 1.30,
    fanoosExposeMult: 1.22,
    footNoiseMult: 0.84,
    snareHoldMs: 680,
    boarPawMs: 1550,
    boarChargeMult: 0.82,
    boarStunMs: 2350,
    boarAggroMult: 0.86,
    thinIceCrackMs: 1150,
    thinIceReformMs: 4200,
    smokeDrain: 14,
    smokeRecover: 34,
    coldMult: 0.70,
    telegraphWarnMs: 1550,
    telegraphIntervalMult: 0.82,
    windStrengthMult: 0.75,
    windWarnMs: 1800,
    windBlowMs: 1900,
    windCalmMult: 1.25,
    tideCycleMult: 0.82,
    tideHighThreshold: 0.66,
    timerMultiplier: 1.35,
    checkpointLimit: 3,
    hintFrequency: "Extra help",
    description: "3 save points, slower guards and carts, calmer waves and wind, and extra time on ice and waves.",
  },
  medium: {
    id: "medium",
    label: "Medium",
    subtitle: "Balanced adventure",
    hazardSpeed: 1.0,
    currentSpeed: 1.0,
    guardSpeed: 1.0,
    guardDetect: 1.0,
    guardPauseMult: 1.0,
    fanoosExposeMult: 1.38,
    footNoiseMult: 1.0,
    snareHoldMs: 1150,
    boarPawMs: 1150,
    boarChargeMult: 1.0,
    boarStunMs: 1800,
    boarAggroMult: 1.0,
    thinIceCrackMs: 820,
    thinIceReformMs: 5000,
    smokeDrain: 20,
    smokeRecover: 26,
    coldMult: 1.0,
    telegraphWarnMs: 1280,
    telegraphIntervalMult: 1.0,
    windStrengthMult: 1.0,
    windWarnMs: 1450,
    windBlowMs: 2400,
    windCalmMult: 1.0,
    tideCycleMult: 1.0,
    tideHighThreshold: 0.58,
    timerMultiplier: 1.0,
    checkpointLimit: 2,
    hintFrequency: "Normal help",
    description: "2 save points, steady danger speed, and balanced puzzles that need focus.",
  },
  hard: {
    id: "hard",
    label: "Hard",
    subtitle: "Skilled challenge",
    hazardSpeed: 1.28,
    currentSpeed: 1.32,
    guardSpeed: 1.24,
    guardDetect: 1.32,
    guardPauseMult: 0.72,
    fanoosExposeMult: 1.54,
    footNoiseMult: 1.18,
    snareHoldMs: 1550,
    boarPawMs: 820,
    boarChargeMult: 1.26,
    boarStunMs: 1350,
    boarAggroMult: 1.20,
    thinIceCrackMs: 560,
    thinIceReformMs: 5800,
    smokeDrain: 28,
    smokeRecover: 20,
    coldMult: 1.32,
    telegraphWarnMs: 980,
    telegraphIntervalMult: 1.22,
    windStrengthMult: 1.30,
    windWarnMs: 1100,
    windBlowMs: 2950,
    windCalmMult: 0.78,
    tideCycleMult: 1.22,
    tideHighThreshold: 0.50,
    timerMultiplier: 0.85,
    checkpointLimit: 1,
    hintFrequency: "Short tips",
    description: "1 save point, extra patrols, faster ice cracks and waves, and strong gusts that reward good timing.",
  },
};

export const LEVELS = [
  {
    id: 1,
    name: "Gulzar Village",
    urduLabel: "گلزار گاؤں",
    subtitle: "Flood water, hidden tree traps, busy market carts, and the village clinic.",
    badge: "Level 1",
    timeLabel: "Morning Breeze",
    image: envMission1Img,
    missionIds: [1, 2, 3],
    unlockRule: "Open from the start",
    connectedTo: [2],
    atlasPos: { x: 14, y: 64 },
    landmarks: ["West Yard & Water Gate", "Olive Grove", "Gulzar Market Road", "Riverside Health Post"],
  },
  {
    id: 2,
    name: "Whispering Kite Hills",
    urduLabel: "پتنگ پہاڑیاں",
    subtitle: "Fast downhill carts, smoky hill trails, and a guarded wood yard.",
    badge: "Level 2",
    timeLabel: "Breezy Terrace",
    image: storySunsetImg,
    missionIds: [4, 5, 6],
    unlockRule: "Finish Level 1 (or Mission 3)",
    connectedTo: [1, 3],
    atlasPos: { x: 32, y: 40 },
    landmarks: ["Hill Cart Trail", "High Lookout Hut", "Guarded Wood Yard", "South Canal Steps"],
  },
  {
    id: 3,
    name: "Lotus Canal & Giant Orchard",
    urduLabel: "کنول نہر اور آم باغ",
    subtitle: "Fast boat crossings, dirty lotus water, and wild boars on the mango path.",
    badge: "Level 3",
    timeLabel: "Golden Afternoon",
    image: envMission2Img,
    missionIds: [7, 8, 9],
    unlockRule: "Finish Level 2 (or Mission 6)",
    connectedTo: [2, 4],
    atlasPos: { x: 50, y: 62 },
    landmarks: ["Fast River Ferry", "Lotus Pond & Island", "Mango Orchard", "Sunset Pier"],
  },
  {
    id: 4,
    name: "Sunset Tidepools",
    urduLabel: "غروب ساحل",
    subtitle: "Big sea waves, dark turtle beaches, and a hidden cove hideout.",
    badge: "Level 4",
    timeLabel: "Warm Sunset",
    image: envMission2Img,
    missionIds: [10, 11, 12],
    unlockRule: "Finish Level 3 (or Mission 9)",
    connectedTo: [3, 5],
    atlasPos: { x: 67, y: 74 },
    landmarks: ["Coral Cove Waves", "Turtle Beach", "Cove Storehouses", "Mountain Lift"],
  },
  {
    id: 5,
    name: "Crystal Frost Ridge",
    urduLabel: "برفیلی چوٹی",
    subtitle: "Cracking pond ice, warm fire pots, sliding cliff snow, and strong wind.",
    badge: "Level 5",
    timeLabel: "Frosty Dusk",
    image: envMission3Img,
    missionIds: [13, 14, 15],
    unlockRule: "Finish Level 4 (or Mission 12)",
    connectedTo: [4, 6],
    atlasPos: { x: 76, y: 36 },
    landmarks: ["Warmth Lodge & Ice Pond", "Snow Cliff Gate", "Warm Crystal Cave", "Windy Ridge Lift"],
  },
  {
    id: 6,
    name: "Sky-Terrace Citadel",
    urduLabel: "آسمانی قلعہ",
    subtitle: "Helping Elder Tariq across the bridge, storm safety, and lighting the Valley Sky Lamps.",
    badge: "Level 6",
    timeLabel: "Starlit Citadel",
    image: openingTerraceImg,
    missionIds: [16, 17, 18],
    unlockRule: "Finish Level 5 (or Mission 15)",
    connectedTo: [5, 1],
    atlasPos: { x: 88, y: 18 },
    landmarks: ["Sky Bridge", "Safe Clinic Plaza", "West Power Switch", "Summit Sky Lamps"],
  },
];

export const ACHIEVEMENT_HEALTH_REWARDS = {
  first_clue: {
    id: "first_clue",
    type: "heal",
    healAmount: 1,
    fullRefill: false,
    permanentMaxBonus: 0,
    badgeLabel: "+1 Missing Heart",
    toastLabel: "+1 Heart healed!",
  },
  first_lantern: {
    id: "first_lantern",
    type: "heal",
    healAmount: 1,
    fullRefill: false,
    permanentMaxBonus: 0,
    badgeLabel: "+1 Missing Heart",
    toastLabel: "+1 Heart healed!",
  },
  rescue_line_leap: {
    id: "rescue_line_leap",
    type: "heal",
    healAmount: 1,
    fullRefill: false,
    permanentMaxBonus: 0,
    badgeLabel: "+1 Missing Heart",
    toastLabel: "+1 Heart healed!",
  },
  fanoos_seeker: {
    id: "fanoos_seeker",
    type: "heal",
    healAmount: 1,
    fullRefill: false,
    permanentMaxBonus: 0,
    badgeLabel: "+1 Missing Heart",
    toastLabel: "+1 Heart healed!",
  },
  coin_hunter: {
    id: "coin_hunter",
    type: "heal",
    healAmount: 1,
    fullRefill: false,
    permanentMaxBonus: 0,
    badgeLabel: "+1 Missing Heart",
    toastLabel: "+1 Heart healed!",
  },
  secret_finder: {
    id: "secret_finder",
    type: "full_refill",
    healAmount: 6,
    fullRefill: true,
    permanentMaxBonus: 0,
    badgeLabel: "Full Heart Refill",
    toastLabel: "All hearts refilled!",
  },
  shadow_walker: {
    id: "shadow_walker",
    type: "full_refill",
    healAmount: 6,
    fullRefill: true,
    permanentMaxBonus: 0,
    badgeLabel: "Full Heart Refill",
    toastLabel: "All hearts refilled!",
  },
  merchant_rescued: {
    id: "merchant_rescued",
    type: "max_plus_one",
    healAmount: 6,
    fullRefill: true,
    permanentMaxBonus: 1,
    badgeLabel: "+1 Extra Max Heart (Max 6) & Full Refill",
    toastLabel: "+1 Max Heart (Max 6) & Full Refill!",
  },
  fragment_collector: {
    id: "fragment_collector",
    type: "full_refill",
    healAmount: 6,
    fullRefill: true,
    permanentMaxBonus: 0,
    badgeLabel: "Full Heart Refill",
    toastLabel: "All hearts refilled!",
  },
  all_lanterns_restored: {
    id: "all_lanterns_restored",
    type: "full_refill",
    healAmount: 6,
    fullRefill: true,
    permanentMaxBonus: 0,
    badgeLabel: "Full Heart Refill (6/6)",
    toastLabel: "All 6 hearts refilled!",
  },
};

export function getAchievementHealthReward(achId) {
  return ACHIEVEMENT_HEALTH_REWARDS[achId] || null;
}

export function computeMaxLivesForProgress(arg = {}, completedArg, freeRoamArg) {
  const opts =
    arg && typeof arg === "object" && !Array.isArray(arg)
      ? arg
      : {
          levelId: arg,
          completedMissions: completedArg,
          freeRoamFestival: freeRoamArg,
        };
  const {
    completedMissions = [],
    levelId = 1,
    freeRoamFestival = false,
    unlockedAchievements = [],
    claimedAchievementRewards = null,
  } = opts;

  const completedArr = Array.isArray(completedMissions)
    ? completedMissions.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 18)
    : completedMissions instanceof Set
    ? Array.from(completedMissions).map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 18)
    : [];

  let highestUnlockedLevel = Math.max(1, Math.min(6, Number(levelId) || 1));
  for (const mId of completedArr) {
    const unlockedLvl = mId % 3 === 0 ? Math.min(6, mId / 3 + 1) : Math.ceil(mId / 3);
    if (unlockedLvl > highestUnlockedLevel) {
      highestUnlockedLevel = unlockedLvl;
    }
  }

  let baseHearts = 3;
  if (freeRoamFestival || highestUnlockedLevel >= 6) {
    baseHearts = 6;
  } else if (highestUnlockedLevel >= 5) {
    baseHearts = 5;
  } else if (highestUnlockedLevel >= 3) {
    baseHearts = 4;
  }

  const achList = Array.isArray(claimedAchievementRewards)
    ? claimedAchievementRewards
    : claimedAchievementRewards instanceof Set
    ? Array.from(claimedAchievementRewards)
    : Array.isArray(unlockedAchievements)
    ? unlockedAchievements
    : unlockedAchievements instanceof Set
    ? Array.from(unlockedAchievements)
    : [];

  let achBonus = 0;
  for (const achId of achList) {
    const reward = ACHIEVEMENT_HEALTH_REWARDS[achId];
    if (reward?.permanentMaxBonus) {
      achBonus = Math.min(1, achBonus + reward.permanentMaxBonus);
    }
  }

  return Math.max(3, Math.min(6, baseHearts + achBonus));
}

export function canSwimForProgress(arg = {}, completedArg, freeRoamArg) {
  const opts =
    arg && typeof arg === "object" && !Array.isArray(arg)
      ? arg
      : {
          levelId: arg,
          completedMissions: completedArg,
          freeRoamFestival: freeRoamArg,
        };
  const { levelId = 1, completedMissions = [], freeRoamFestival = false } = opts;
  const hasL2Done = Array.isArray(completedMissions)
    ? completedMissions.includes(6)
    : completedMissions instanceof Set
    ? completedMissions.has(6)
    : false;
  return Boolean(freeRoamFestival || Number(levelId) >= 3 || hasL2Done);
}

export const MISSIONS = [
  // LEVEL 1 — GULZAR VILLAGE
  {
    id: 1,
    levelId: 1,
    slot: 1,
    title: "Flood at West Yard",
    activityType: "Warn Family, Block Crack & Open Gate",
    timeOfDay: "morning",
    timeLabel: "Morning Breeze",
    subtitle: "Heavy rain cracked the west wall and water is rushing into Gulzar! Warn the yard family [E] first, push the Sandbag Stone onto the crack, clear the stuck log [E], and open the Water Gate [E].",
    worldChange: "Flood water drains safely away and bright flowers bloom in the yard!",
    choiceTip: "Warn the family [E] first, push the Sandbag Stone onto its spot, clear the stuck branch, then open the north Water Gate [E].",
    location: "West Yard & Water Gate",
    lanternIds: ["lantern_01"],
    requiredClues: ["m1_square_footprints", "m1_house_door_note"],
    hintText: "Warn the yard family [E] first, push the Sandbag Stone east onto its spot, clear the Channel Log [E], then open the Water Gate [E].",
  },
  {
    id: 2,
    levelId: 1,
    slot: 2,
    title: "Traps in the Olive Grove",
    activityType: "Sneak, Grab Key & Free Foxes",
    timeOfDay: "morning",
    timeLabel: "Morning Breeze",
    subtitle: "Fur trappers hid metal traps and locked silver foxes inside the Olive Grove! Hide in bushes, hold [Shift] to sneak, toss pebbles [Q] to turn a trapper away, stop all 3 traps [E], grab the Cage Key, and free the foxes [E].",
    worldChange: "Silver foxes run free in the trees and happy banners rise in Gulzar Square!",
    choiceTip: "Show the trap note to worried Neighbor Bilal by the gate, then toss pebbles [Q] to turn the trapper inside, stop all 3 traps [E], and pick up the Cage Key.",
    location: "Gulzar Square & Olive Grove",
    lanternIds: ["lantern_02"],
    requiredClues: ["m1b_pinwheel_note", "m1b_kite_ribbon"],
    hintText: "Talk to Neighbor Bilal with the Grove Note if needed, sneak into the east Olive Grove, stop all 3 traps [E], grab the Brass Cage Key, and unlock the Fox Cage [E].",
  },
  {
    id: 3,
    levelId: 1,
    slot: 3,
    title: "Fast Medicine Ride",
    activityType: "Bike Medicine Delivery",
    timeOfDay: "morning",
    timeLabel: "Morning Breeze",
    subtitle: "Flood mud blocked the low road, so heavy carts are rushing on Market Road! Ride the Teal Bike [E], talk to Road Guard Asim, grab the Medicine Pack outside Amina's Post, and ride safely to Riverside Clinic!",
    worldChange: "The patient gets medicine safely, road lamps light up, and Kite Hills opens!",
    choiceTip: "Ride the Teal Bike [E], grab the Medicine Pack outside Amina's Post, watch for moving carts, and take your time staying safe.",
    location: "Market Road & Riverside Clinic",
    lanternIds: ["lantern_03"],
    requiredClues: ["m1c_tea_order", "m1c_trail_sign"],
    hintText: "Ride the Teal Bike [E], grab the Medicine Pack outside Amina's Post, and ride safely past carts to Riverside Clinic [E].",
  },

  // LEVEL 2 — WHISPERING KITE HILLS
  {
    id: 4,
    levelId: 2,
    slot: 1,
    title: "Runaway Hill Carts",
    activityType: "Upper Wedge & Catch-Brake",
    timeOfDay: "afternoon",
    timeLabel: "Breezy Terrace",
    subtitle: "Haulers stacked too much wood on the wet hill until the cart brakes snapped! Dodge the lower carts (or swing on the Gold Rope Ring [Q] up to the high path), lock the Upper Wedge [E] first, then pull the Hill Catch-Brake [E].",
    worldChange: "All runaway carts stop safely and the hill road is clear for families!",
    choiceTip: "Use the Gold Rope Ring [Q] or step calmly between carts, lock the Upper Wedge [E] first, then pull the Catch-Brake [E].",
    location: "Hill Road & Chime Ridge",
    lanternIds: ["lantern_04"],
    requiredClues: ["m2_tariq_testimony", "m2a_tortoise_clover"],
    hintText: "Lock the Upper Hill Wedge [E] first (on foot or via Rope Swing [Q]), then cross to pull the Hill Catch-Brake [E].",
  },
  {
    id: 5,
    levelId: 2,
    slot: 2,
    title: "Smoke on the Ridge",
    activityType: "Fresh-Air Rescue & Alert",
    timeOfDay: "afternoon",
    timeLabel: "Breezy Terrace",
    subtitle: "Dry grass caught fire on the south slope and thick smoke is blowing uphill! Stay out of flames, watch your Air bar, rest in clean high air, warn both Hikers [E], and raise the Safe Flag at Lookout Hut [E].",
    worldChange: "Both hikers reach clean air safely and fire helpers guard the ridge!",
    choiceTip: "Step up to clear higher ground whenever your Air bar drops; warn both hikers before raising the flag at Lookout Hut.",
    location: "Lookout Ridge & South Edge",
    lanternIds: ["lantern_05"],
    requiredClues: ["m2_haveli_mural", "m2b_chime_carving"],
    hintText: "Stay in fresh air, warn both Hikers [E] near the south ridge, then raise the Safe Flag at Lookout Hut [E].",
  },
  {
    id: 6,
    levelId: 2,
    slot: 3,
    title: "Hidden Wood Yard",
    activityType: "Sneak In, Free Birds & Get Proof",
    timeOfDay: "afternoon",
    timeLabel: "Breezy Terrace",
    subtitle: "Tree cutters fenced off a hill yard, caged wild songbirds, and hid fake wood papers! Talk to Hauler Tariq outside or pull the Side Yard Latch [E], free the Yard Songbirds [E], shine your Lamp [F] on the fake wall, and take the Book to Ranger Salma [E].",
    worldChange: "Tree cutting stops, songbirds fill the sky, and Burka Avenger learns to swim in Lotus Canal!",
    choiceTip: "Check the yard note near the fence, pull the Side Yard Latch [E], free the Yard Songbirds [E], and shine your Lamp [F] on the fake wall.",
    location: "Guarded Wood Yard & Ranger Post",
    lanternIds: ["lantern_06"],
    requiredClues: ["m2c_greenhouse_keynote", "m2c_jasmine_trail"],
    hintText: "Pull the Side Yard Latch [E], free the Yard Songbirds [E], open the Fake Wood Wall with your Lamp [F], grab the Book, and give it to Ranger Salma [E].",
  },

  // LEVEL 3 — LOTUS CANAL & GIANT ORCHARD
  {
    id: 7,
    levelId: 3,
    slot: 1,
    title: "Loose River Ferry",
    activityType: "Swim, Tie Rope & River Winches",
    timeOfDay: "golden",
    timeLabel: "Golden Afternoon",
    subtitle: "Swimming is ready! Strong water snapped the ferry rope and shook the North Bridge. Swim across ([C] to swim faster) or ride logs to tie the Ferry Rope [E] FIRST, then pull both River Winches [E] to lock the bridge!",
    worldChange: "The North Bridge locks down tight and boats cross safely again!",
    choiceTip: "Swim or ride drifting logs across the water, tie the Ferry Rope [E] FIRST, then pull both River Winches [E] at your own pace.",
    location: "Fast Canal & Ferry Docks",
    lanternIds: ["lantern_07"],
    requiredClues: ["m3_dock_manifest", "m3_barge_mark"],
    hintText: "Tie the Ferry Rope [E] on Lotus Island first, then swim or ride ferries to pull both River Winches [E].",
  },
  {
    id: 8,
    levelId: 3,
    slot: 2,
    title: "Dirty Water at Lotus Pond",
    activityType: "Lotus Path, Get Proof & Shut Pipe",
    timeOfDay: "golden",
    timeLabel: "Golden Afternoon",
    subtitle: "Factory workers ran a hidden pipe dumping dark dye into Lotus Pond! Shine your Lamp [F] to open the 3 West Lotus pads, grab a Water Sample as proof, show the pipe worker (or slip past the yard boss), and shut the Pipe Tap [E]!",
    worldChange: "Clean blue water washes Lotus Pond bright and clear again!",
    choiceTip: "Open all 3 West Lotus pads with your Lamp [F], grab the Water Sample south, show it to the pipe worker, and shut the Pipe Tap.",
    location: "Lotus Pond & Center Island",
    lanternIds: ["lantern_08"],
    requiredClues: ["m3b_lotus_journal", "m3b_island_sign"],
    hintText: "Open the 3 West Lotus pads [F], grab the Water Sample, show proof or sneak past the yard boss, and shut the Pipe Tap [E].",
  },
  {
    id: 9,
    levelId: 3,
    slot: 3,
    title: "Wild Boars in the Orchard",
    activityType: "Gentle Animal Guide",
    timeOfDay: "golden",
    timeLabel: "Golden Afternoon",
    subtitle: "A loud rockslide uphill scared two wild boars onto the mango road! Never hit animals with pebbles—watch their orange warning line, toss pebbles [Q] gently onto the east clover patches to guide them away, and ring All Clear [E]!",
    worldChange: "Both wild boars eat clover happily and Sunset Pier opens to the beach!",
    choiceTip: "Toss pebbles [Q] onto the clover grass beside each boar—never throw a pebble directly onto the animal or it will get startled!",
    location: "Mango Hill & Clover Slope",
    lanternIds: ["lantern_09"],
    requiredClues: ["m3c_mango_grove", "m3c_otter_dock"],
    hintText: "Toss pebbles [Q] gently beside both east clover patches to guide the boars off the road, then ring the Orchard All-Clear Post [E].",
  },

  // LEVEL 4 — SUNSET TIDEPOOLS
  {
    id: 10,
    levelId: 4,
    slot: 1,
    title: "Storm Waves at the Cove",
    activityType: "Wave Timing & Reef Warning",
    timeOfDay: "sunset",
    timeLabel: "Warm Sunset",
    subtitle: "Big sea waves wash over Coral Cove while the warning light is dark! Wait for 'Low Tide (Safe)', swim or dash to rest on the dry Middle Sand Path, check the Reef Buoy [E], and turn on the Storm Warning Light [E] on the far sandbar!",
    worldChange: "Bright storm warnings blink for boats and beach safety lamps shine!",
    choiceTip: "Rest on the dry Middle Sand Path when big waves rise, check the Reef Buoy [E], then light the Storm Warning Light on Low Tide.",
    location: "Coral Cove, Sand Path & Sandbar",
    lanternIds: ["lantern_10"],
    requiredClues: ["m4_dye_chalk", "m4a_tide_chart"],
    hintText: "Cross at Low Tide via the Middle Sand Path, check the Reef Buoy [E], and turn on the Storm Warning Light [E] on the outer sandbar.",
  },
  {
    id: 11,
    levelId: 4,
    slot: 2,
    title: "Baby Sea Turtles",
    activityType: "Dark-Beach Rescue",
    timeOfDay: "sunset",
    timeLabel: "Warm Sunset",
    subtitle: "Shop owners left bright beach lights on at night, pulling baby sea turtles away from the sea! Turn off all 3 Beach Light Switches [E] AND keep your Lamp [F] OFF near nests so all 3 turtle groups reach the water!",
    worldChange: "All three baby turtle groups swim safely out under soft starlight!",
    choiceTip: "Find all 3 Beach Light switches across the west pier, center boardwalk, and east dune—and keep your Lamp [F] OFF near nests!",
    location: "Turtle Terrace & Dark Beach",
    lanternIds: ["lantern_11"],
    requiredClues: ["m4_guard_orders", "m4b_mirror_sketch"],
    hintText: "Switch off all 3 spread-out Beach Lights [E] and keep your Lamp [F] OFF so all 3 baby turtle groups crawl to the water!",
  },
  {
    id: 12,
    levelId: 4,
    slot: 3,
    title: "Smuggler Cove",
    activityType: "Two-Way Sneak & Boat Alert",
    timeOfDay: "sunset",
    timeLabel: "Warm Sunset",
    subtitle: "Night thieves hid stolen boat lists behind a fake brick wall inside Cove Storehouse! Sneak through the West Door—OR swing from Sunset Boardwalk with the Gold Rope Ring [Q]—open the Hidden Brick Wall [F], grab the List, and raise the Alert Shutter [E]!",
    worldChange: "Coast Helpers stop the stolen boat and the Mountain Lift to Crystal Frost opens!",
    choiceTip: "Your choice: sneak through the West Door OR swing from Sunset Boardwalk [Q], then open the Hidden Brick Wall [F] inside!",
    location: "Cove Storehouse & Boardwalk",
    lanternIds: ["lantern_12"],
    requiredClues: ["m4c_crab_rhythm", "m4c_indigo_cloth"],
    hintText: "Enter the Storehouse (west door or north Rope Swing [Q]), open the Hidden Brick Wall [F], grab the List, and raise the Alert Shutter [E].",
  },

  // LEVEL 5 — CRYSTAL FROST RIDGE
  {
    id: 13,
    levelId: 5,
    slot: 1,
    title: "Freezing Ice Trail",
    activityType: "Stay Warm & Safe-Edge Push",
    timeOfDay: "dusk",
    timeLabel: "Frosty Dusk",
    subtitle: "Cold wind chills you fast, and warm springs underneath made the center pond ice crack! Warm up at fire pots, check with Trail Guard Tariq near the pond, push the Supply Sled along the firm snow edge, and light the Lodge Lamp [F]!",
    worldChange: "Cozy fires and the Warmth Lodge light keep ridge travelers safe!",
    choiceTip: "Warm up by fire pots whenever Warmth gets low, push the Supply Sled along the firm snow edge, then light the Lodge.",
    location: "Frost Trail, Ice Pond & Warmth Lodge",
    lanternIds: ["lantern_13"],
    requiredClues: ["m5_barracks_plan", "m5a_cocoa_recipe"],
    hintText: "Stay warm at fire pots, push the Supply Sled along the firm pond edge (stay off cracking center ice!), and light the Lodge [F].",
  },
  {
    id: 14,
    levelId: 5,
    slot: 2,
    title: "Falling Cliff Snow",
    activityType: "Close Danger Path & Warm Cave",
    timeOfDay: "dusk",
    timeLabel: "Frosty Dusk",
    subtitle: "Deep snow piled on the north cliff and careless haulers broke the safety rail! Step clear of falling snow, close the Snow Cliff Gate [E] FIRST, then turn the Hot-Water Tap [E], melt Crystal Cave's door [F], and place the Glow Stone inside!",
    worldChange: "Travelers stay off the unsafe cliff and walk safely through the warm cave!",
    choiceTip: "Step back if orange snow warnings appear. Close the Snow Cliff Gate first, then open the Hot-Water Tap & Crystal Cave.",
    location: "Hot-Spring Camp & Crystal Cave",
    lanternIds: ["lantern_14"],
    requiredClues: ["m5_sunken_seal", "m5b_steam_diagram"],
    hintText: "Close the Snow Cliff Gate [E] first, turn the Hot-Water Tap [E], melt Crystal Cave's door [F], and push the Glow Stone inside.",
  },
  {
    id: 15,
    levelId: 5,
    slot: 3,
    title: "Blizzard Warmth Pack",
    activityType: "Brave Cave & Hide From Wind",
    timeOfDay: "dusk",
    timeLabel: "Frosty Dusk",
    subtitle: "Strong snow wind froze Windy Ridge, and a greedy hoarder locked the Warmth Pack inside Crystal Cave! Open the Warm-Spring Wall [F] inside Crystal Cave, grab the Warmth Pack, and hide behind big rocks between gusts to reach the Lift [E]!",
    worldChange: "Warm gear reaches the lift team and the Sky Lift up to the Citadel opens!",
    choiceTip: "Grab the Warmth Pack behind Crystal Cave's Warm-Spring Wall [F], then hide behind rocks whenever wind warnings flash!",
    location: "Hot-Spring Camp, Cave & Windy Ridge",
    lanternIds: ["lantern_15"],
    requiredClues: ["m5c_snowball_lanes", "m5c_lift_token"],
    hintText: "Enter Crystal Cave, open the Warm-Spring Wall [F], grab the Warmth Pack, and hide behind rocks between gusts to reach the Lift [E].",
  },

  // LEVEL 6 — SKY-TERRACE CITADEL
  {
    id: 16,
    levelId: 6,
    slot: 1,
    title: "Dark-Alley Sky Bridge",
    activityType: "Drop Bridge & Guide Elder",
    timeOfDay: "night",
    timeLabel: "Starlit Citadel",
    subtitle: "The storm cut Citadel lights, and a blackout thief raised the Sky Bridge—leaving Elder Tariq stranded south! Swim or swing over the moat [Q], slip past trouble to lower the Sky Bridge [E], then walk Elder Tariq safely into the Clinic!",
    worldChange: "The Sky Bridge stays down and Elder Tariq rests safely inside the Clinic!",
    choiceTip: "Cross alone first while Elder Tariq waits south; once the bridge drops [E], walk back and guide him gently to the Clinic!",
    location: "Sky-Lift Alley, Sky Bridge & Clinic",
    lanternIds: ["lantern_16"],
    requiredClues: ["m6_archive_scroll", "m6a_bell_echo"],
    hintText: "Swim or swing over the moat [Q], lower the Sky-Bridge Switch [E], then guide Elder Tariq across to the Clinic.",
  },
  {
    id: 17,
    levelId: 6,
    slot: 2,
    title: "Storm Safety Checks",
    activityType: "Cut Power, Clear Drain & Brace",
    timeOfDay: "night",
    timeLabel: "Starlit Citadel",
    subtitle: "A storm wire fell into water by West Shelter, a drain is blocked, and plaza awnings are shaking! Turn off the Power Switch [E] BEFORE crossing the wet wire to help West Shelter, clear the South Drain [E], brace the Awning block, and ring East Alert [E]!",
    worldChange: "Live wires are off, flood water drains, and every plaza terrace is safe!",
    choiceTip: "NEVER step into a sparking puddle! Shut off the Power Switch [E] outside West Terrace first.",
    location: "West, East & South Plaza",
    lanternIds: ["lantern_17"],
    requiredClues: ["m6_citadel_mosaic", "m6b_windmill_order"],
    hintText: "Cut the Power Switch [E] first to help West Shelter, clear the South Drain [E], push the Awning block, and sound East Alert [E].",
  },
  {
    id: 18,
    levelId: 6,
    slot: 3,
    title: "Valley Sky Lamps Finale",
    activityType: "Light 3 Sky Lamps & Clear Storm",
    timeOfDay: "night",
    timeLabel: "Starlit Festival",
    subtitle: "Storm winds and lightning hit Summit Plaza while a trouble-maker tries to keep the hilltop dark! Hide behind pillars to light all 3 Summit Sky Lamps [E] across West, North, and East Summit, ring the Summit Bell [E]/[Q], and light the Summit Hub [E] with your Lamp [F]!",
    worldChange: "Storm clouds clear, bright lanterns float over all 6 lands, and Free-Roam Festival opens!",
    choiceTip: "Light all 3 outer Summit Sky Lamps [E] first while dodging lightning and gusts—then ring the Summit Bell and light the Hub with your Lamp [F]!",
    location: "Summit Safe Plaza",
    lanternIds: ["lantern_18"],
    requiredClues: ["m6c_festival_song", "m6c_valley_beacon"],
    hintText: "Light all 3 outer Summit Sky Lamps [E], ring the Summit Bell [E]/[Q], then hold your Lamp [F] at the Summit Hub [E]!",
  },
];

export const LANTERNS = [
  { id: "lantern_01", number: 1, name: "Water Gate Lamp", missionId: 1, levelId: 1, place: "West Yard" },
  { id: "lantern_02", number: 2, name: "Olive Grove Lamp", missionId: 2, levelId: 1, place: "Olive Grove" },
  { id: "lantern_03", number: 3, name: "Health Post Lamp", missionId: 3, levelId: 1, place: "Riverside Clinic" },
  { id: "lantern_04", number: 4, name: "Hill Cart Lamp", missionId: 4, levelId: 2, place: "Hill Road" },
  { id: "lantern_05", number: 5, name: "Lookout Hut Lamp", missionId: 5, levelId: 2, place: "Chime Ridge" },
  { id: "lantern_06", number: 6, name: "Wood Yard Lamp", missionId: 6, levelId: 2, place: "Guarded Wood Yard" },
  { id: "lantern_07", number: 7, name: "Ferry Dock Lamp", missionId: 7, levelId: 3, place: "Canal Ferry Dock" },
  { id: "lantern_08", number: 8, name: "Clear Pond Lamp", missionId: 8, levelId: 3, place: "Lotus Island" },
  { id: "lantern_09", number: 9, name: "Mango Path Lamp", missionId: 9, levelId: 3, place: "Orchard Slope" },
  { id: "lantern_10", number: 10, name: "Coral Cove Storm Lamp", missionId: 10, levelId: 4, place: "Outer Sandbar" },
  { id: "lantern_11", number: 11, name: "Turtle Starlight Lamp", missionId: 11, levelId: 4, place: "Turtle Beach" },
  { id: "lantern_12", number: 12, name: "Cove Watch Lamp", missionId: 12, levelId: 4, place: "Smuggler Cove" },
  { id: "lantern_13", number: 13, name: "Warmth Lodge Lamp", missionId: 13, levelId: 5, place: "Crystal Pond Rim" },
  { id: "lantern_14", number: 14, name: "Crystal Cave Lamp", missionId: 14, levelId: 5, place: "Crystal Cave" },
  { id: "lantern_15", number: 15, name: "Ridge Lift Lamp", missionId: 15, levelId: 5, place: "Windy Ridge" },
  { id: "lantern_16", number: 16, name: "Clinic Shelter Lamp", missionId: 16, levelId: 6, place: "Grand Plaza Clinic" },
  { id: "lantern_17", number: 17, name: "Storm Safety Lamp", missionId: 17, levelId: 6, place: "Citadel Plaza" },
  { id: "lantern_18", number: 18, name: "Summit Sky Lamp", missionId: 18, levelId: 6, place: "Citadel Summit" },
];

export const OPTIONAL_CHALLENGES = [
  { id: "opt_l1_pigeon", levelId: 1, title: "Feed Yard Pigeons", rewardCoins: 25, description: "Toss a pebble [Q] in Gulzar Square to call the friendly pigeons." },
  { id: "opt_l1_fanoos_chalk", levelId: 1, title: "Ivy Wall Secret", rewardCoins: 30, description: "Shine your Lamp [F] near the Old Ivy wall to find hidden coins." },
  { id: "opt_l2_high_kite", levelId: 2, title: "High Cliff Kite", rewardCoins: 35, description: "Swing via the Gold Rope Ring [Q] on Kite Hills to reach the high cliff kite." },
  { id: "opt_l2_shortcut", levelId: 2, title: "Vine Shortcut Gate", rewardCoins: 25, description: "Open the bamboo shortcut gate back to the west slope." },
  { id: "opt_l3_otter_race", levelId: 3, title: "Otter Dock Bell", rewardCoins: 35, description: "Ring the river bell near the playful otters' log dock." },
  { id: "opt_l3_lotus_shrine", levelId: 3, title: "Quiet Lotus Corner", rewardCoins: 40, description: "Open the side lotus pads with your Lamp [F] (or swim!) to visit the quiet water corner." },
  { id: "opt_l4_tide_pearl", levelId: 4, title: "Low-Wave Reef Pearl", rewardCoins: 40, description: "Swim or dash to the outer sandbar while the sunset waves are low." },
  { id: "opt_l4_sundial", levelId: 4, title: "Beach Sundial Secret", rewardCoins: 35, description: "Shine your Lamp [F] on the carved beach sun stone." },
  { id: "opt_l5_snowman", levelId: 5, title: "Cozy Lodge Snowman", rewardCoins: 40, description: "Press [E] by the cheerful snowman next to Warmth Lodge." },
  { id: "opt_l5_ice_spark", levelId: 5, title: "Outer Ice Spark", rewardCoins: 45, description: "Grab the outer pond spark safely without stepping on cracking ice." },
  { id: "opt_l6_star_pool", levelId: 6, title: "Star Mirror Pool", rewardCoins: 50, description: "Hold your Lamp [F] beside the Mirror Pool to see the Valley stars." },
  { id: "opt_l6_sky_bell", levelId: 6, title: "Outer Tower Sky Bell", rewardCoins: 50, description: "Swing out to the East Sky Tower and ring the old celebration bell." },
];

export const UPGRADES = [
  {
    id: "nimble_dash",
    name: "Quick Dash",
    unlockedByMission: 3,
    description: "Lets you dash again faster with [C] across open paths and swim strokes.",
  },
  {
    id: "wide_fanoos",
    name: "Bright Lamp",
    unlockedByMission: 6,
    description: "Wider warm Lamp [F] light plus Swimming skill unlocked for Lotus Canal and beyond.",
  },
  {
    id: "quiet_sandals",
    name: "Mountain Grip Boots",
    unlockedByMission: 12,
    description: "Steadier steps against fast river water, pond ice, and strong wind.",
  },
];

export const CLUES = [
  // L1
  { id: "m1_square_footprints", mission: 1, title: "Warn the Family First", location: "West Yard", requiresFanoos: false, summary: "Heavy rain cracked the west wall! Always warn the yard family [E] to high ground BEFORE opening the Water Gate." },
  { id: "m1_house_door_note", mission: 1, title: "Sandbag & Channel Log", location: "Amina's Post", requiresFanoos: false, summary: "Push the Sandbag Stone east onto the crack mark and clear the Channel Log [E] so the north Water Gate drains safely." },
  { id: "m1b_pinwheel_note", mission: 2, title: "Fur Trapper Note", location: "Olive Grove Gate", requiresFanoos: false, summary: "Fur sellers paid trappers to hide 3 metal traps and lock silver foxes inside the east olive grove. Show this to Neighbor Bilal by the gate!" },
  { id: "m1b_kite_ribbon", mission: 2, title: "Bushes & Pebbles", location: "East Olive Grove", requiresFanoos: false, summary: "Hide inside leafy bushes or toss pebbles [Q] to turn trappers away from the locked foxes." },
  { id: "m1c_tea_order", mission: 3, title: "Medicine Pickup", location: "Riverside Clinic", requiresFanoos: false, summary: "The cold Medicine Pack is waiting outside Nurse Amina's Post on the west square." },
  { id: "m1c_trail_sign", mission: 3, title: "Muddy Road Warning", location: "East Gate Road", requiresFanoos: false, summary: "Flood mud blocked the side lane, pushing heavy carts onto Market Road. Ride the Teal Bike [E] carefully at your own pace!" },

  // L2
  { id: "m2_tariq_testimony", mission: 4, title: "Overloaded Carts", location: "Hill Road Start", requiresFanoos: false, summary: "Haulers stacked too much wood and broke the brakes! Lock the Upper Wedge [E] first, then pull the Hill Catch-Brake [E]." },
  { id: "m2a_tortoise_clover", mission: 4, title: "High Rope Shortcut", location: "Chime Ridge", requiresFanoos: false, summary: "Use the Gold Rope Ring [Q] to swing cleanly up to the high hill path!" },
  { id: "m2_haveli_mural", mission: 5, title: "Stay in Fresh Air", location: "Lookout Trail", requiresFanoos: true, summary: "Found with Lamp [F]: Dry grass caught fire south. Never step in flames—stay in clear high air while warning both Hikers." },
  { id: "m2b_chime_carving", mission: 5, title: "Lookout Safe Flag", location: "Lookout Hut", requiresFanoos: false, summary: "After warning both hikers [E], walk up to Lookout Hut to raise the Safe Flag!" },
  { id: "m2c_greenhouse_keynote", mission: 6, title: "Side Yard Latch & Songbirds", location: "Wood Yard South", requiresFanoos: false, summary: "Tree cutters caged noisy songbirds so nobody would hear them cut trees! Show this note to Hauler Tariq or open the Side Yard Latch [E]." },
  { id: "m2c_jasmine_trail", mission: 6, title: "Fake Wood Papers", location: "Inside Yard", requiresFanoos: true, summary: "Shine your Lamp [F] on the fake wood wall inside the yard to take the fake Tree Book to Ranger Salma." },

  // L3
  { id: "m3_dock_manifest", mission: 7, title: "Swim & Ferry Tow Rope", location: "West Canal Bank", requiresFanoos: false, summary: "Swimming is ready! Strong river waves pulled the ferry loose—swim or ride logs to tie the Ferry Rope [E] first." },
  { id: "m3_barge_mark", mission: 7, title: "Both River Winches", location: "Island Ferry Dock", requiresFanoos: true, summary: "After tying the Ferry Rope, pull both Winches [E] at your own pace to lock the North Bridge." },
  { id: "m3b_lotus_journal", mission: 8, title: "Lotus Stepping Pads", location: "West Pond Bank", requiresFanoos: false, summary: "Shine your Lamp [F] to open the 3 West Lotus pads and walk onto Lotus Island." },
  { id: "m3b_island_sign", mission: 8, title: "Secret Dye Pipe", location: "Lotus Island", requiresFanoos: false, summary: "Factory workers piped dark dye here to save money! Grab the Water Sample, show the pipe worker by the tap, then shut the Pipe Tap [E]." },
  { id: "m3c_mango_grove", mission: 9, title: "Rockslide Scare", location: "Upper Orchard", requiresFanoos: false, summary: "A hill rockslide scared both wild boars down here! Never hit them with pebbles—toss pebbles [Q] onto the east clover patch beside them." },
  { id: "m3c_otter_dock", mission: 9, title: "Clover Lure Trick", location: "East Clover", requiresFanoos: false, summary: "Once both boars happily eat in the clover, ring the Orchard All-Clear Post [E]." },

  // L4
  { id: "m4_dye_chalk", mission: 10, title: "Middle Sand & Reef Buoy", location: "Coral Cove Edge", requiresFanoos: false, summary: "Rest on the dry Middle Sand Path when big storm waves rise, and check the Reef Buoy [E] before the far sandbar!" },
  { id: "m4a_tide_chart", mission: 10, title: "Storm Warning Light", location: "Outer Sandbar", requiresFanoos: false, summary: "Swim or dash on Low Tide past the pull water to turn on the Storm Light [E] on the far sand." },
  { id: "m4_guard_orders", mission: 11, title: "Bright Beach Lights", location: "Turtle Terrace West", requiresFanoos: false, summary: "Beach shop owners left bright lights on all night, confusing the baby turtles! Switch off all 3 lights [E]." },
  { id: "m4b_mirror_sketch", mission: 11, title: "Keep Lamp Off", location: "Turtle Beach", requiresFanoos: false, summary: "Keep your Lamp [F] OFF near turtle nests—baby turtles follow the dark sea glow!" },
  { id: "m4c_crab_rhythm", mission: 12, title: "Boardwalk Rope Entry", location: "Boardwalk Top", requiresFanoos: false, summary: "Thieves hide stolen boat papers in Cove Storehouse. Swing from Sunset Boardwalk [Q] or sneak through the west door!" },
  { id: "m4c_indigo_cloth", mission: 12, title: "Hidden Room List", location: "Cove Storehouse", requiresFanoos: true, summary: "Shine your Lamp [F] on the Hidden Brick Wall to grab the Stolen Boat List, then raise the Alert Shutter [E]." },

  // L5
  { id: "m5_barracks_plan", mission: 13, title: "Warmth & Firm Edge", location: "Frost Trail", requiresFanoos: false, summary: "Warm springs melted the middle pond ice from below! Warm up at fire pots and push the Supply Sled along the firm snow edge." },
  { id: "m5a_cocoa_recipe", mission: 13, title: "Lodge Light", location: "Warmth Lodge", requiresFanoos: false, summary: "Bring your Lamp [F] inside Warmth Lodge to light the big Lodge Lamp." },
  { id: "m5_sunken_seal", mission: 14, title: "Broken Safety Rail", location: "Crystal Cave Door", requiresFanoos: true, summary: "Careless sled haulers broke the cliff rail under heavy snow! Close the Snow Cliff Gate [E] first, then take Crystal Cave." },
  { id: "m5b_steam_diagram", mission: 14, title: "Hot-Water Pipe", location: "Hot-Spring Camp", requiresFanoos: false, summary: "Turn the Hot-Water Tap [E] to soften Crystal Cave's frozen door for your Lamp [F]." },
  { id: "m5c_snowball_lanes", mission: 15, title: "Rock Wind Shelters", location: "Windy Ridge", requiresFanoos: false, summary: "Hide behind big rocks whenever heavy wind blows; run between rocks toward the Lift!" },
  { id: "m5c_lift_token", mission: 15, title: "Locked Warmth Pack", location: "East Crystal Cave", requiresFanoos: false, summary: "A greedy hoarder locked the Warmth Pack behind Crystal Cave's Warm-Spring Wall [F]! Grab it for the Lift team." },

  // L6
  { id: "m6_archive_scroll", mission: 16, title: "Bridge Raised in Storm", location: "Sky-Lift Alley", requiresFanoos: false, summary: "A thief raised the Sky Bridge during the storm! Cross alone first and drop the Sky Bridge [E] for Elder Tariq." },
  { id: "m6a_bell_echo", mission: 16, title: "Walk Elder to Safety", location: "North Bridge", requiresFanoos: false, summary: "Once the bridge is down, walk back for Elder Tariq and guide him gently into the Clinic." },
  { id: "m6_citadel_mosaic", mission: 17, title: "Cut Power Switch First", location: "West Plaza Edge", requiresFanoos: false, summary: "DANGER: Storm broke a live wire into water! Turn off the Power Switch [E] BEFORE helping West Terrace." },
  { id: "m6b_windmill_order", mission: 17, title: "Drain & Awning", location: "South Wind Terrace", requiresFanoos: true, summary: "Clear the South Drain [E], push the Awning block, and ring the East Alert [E]." },
  { id: "m6c_festival_song", mission: 18, title: "3 Summit Sky Lamps & Bell", location: "Summit Steps", requiresFanoos: false, summary: "A trouble-maker wants the Citadel dark during the storm! Light all 3 Summit Sky Lamps [E] between wind gusts, then ring the Summit Bell!" },
  { id: "m6c_valley_beacon", mission: 18, title: "Light the Summit Hub", location: "Citadel Summit", requiresFanoos: false, summary: "Hold your Lamp [F] at the Summit Hub [E] to clear the storm and open Free-Roam Festival!" },
];

export const LIVING_EVIDENCE_LINKS = MISSIONS.map((m) => ({
  id: `link_m${m.id}`,
  missionId: m.id,
  title: `Mission ${m.id} Plan: ${m.title}`,
  clueIds: m.requiredClues,
  insight: m.hintText,
}));

export const DIALOGUES = {
  m1_intro: [
    { speaker: "Miko", mood: "worried", text: "Oh no, look! Heavy rain is flooding right up to the west yard!" },
    { speaker: "Nurse Amina", mood: "crying", text: "Please help! The old wall cracked and the family inside is scared!" },
    { speaker: "Burka Avenger", mood: "determined", text: "Stay calm, Nurse Amina! I will walk the family to high ground first, block the crack, and open the water gate!" },
    { speaker: "Miko", mood: "relieved", text: "Phew! I feel safer already—let's hurry!" },
  ],
  m2_start: [
    { speaker: "Scout Hamza", mood: "sad", text: "Burka Avenger... fur trappers snuck into our Olive Grove and locked up the silver foxes." },
    { speaker: "Burka Avenger", mood: "angry", text: "Hurting animals for money? That stops right now! Stay quiet, stop every trap, and free those foxes!" },
    { speaker: "Miko", mood: "excited", text: "And we can toss pebbles [Q] to turn trappers around—smart and quiet!" },
  ],
  m3_start: [
    { speaker: "Nurse Amina", mood: "worried", text: "Flood mud blocked the low road, and heavy carts are rushing on Market Road—Medic Tariq needs cold medicine!" },
    { speaker: "Burka Avenger", mood: "confident", text: "We'll ride the Teal Bike outside, talk with Road Guard Asim, and bring the medicine safely through!" },
    { speaker: "Miko", mood: "laughing", text: "Haha, ring the bike bell [Space] as we ride! Let's go!" },
  ],
  m4_start: [
    { speaker: "Trail Helper", mood: "fear", text: "Watch out! Wood haulers stacked their carts way too heavy—the brakes snapped on both hills!" },
    { speaker: "Burka Avenger", mood: "determined", text: "Hold tight! I'll climb up, lock the upper wedge first, and pull the catch-brake!" },
    { speaker: "Miko", mood: "surprised", text: "Whoa, look at that Gold Rope Ring [Q] above the path! We can swing right over the lower carts!" },
  ],
  m5_start: [
    { speaker: "Ranger Salma", mood: "worried", text: "Dry grass caught fire on the south hill and thick smoke is blowing toward two hikers!" },
    { speaker: "Burka Avenger", mood: "determined", text: "Stay out of the flames and keep uphill in clean air—I'll bring both hikers to safety!" },
  ],
  m6_start: [
    { speaker: "Ranger Salma", mood: "angry", text: "Tree cutters caged wild songbirds to hide their axe noise and hid fake wood papers inside!" },
    { speaker: "Burka Avenger", mood: "confident", text: "No fence hides greed for long. Let's open the side gate [E], free the birds, and shine our Lamp [F] on their fake wall!" },
  ],
  m7_start: [
    { speaker: "Boatman Farhan", mood: "fear", text: "Oh no, fast river waves snapped our ferry rope and shook the North Bridge!" },
    { speaker: "Burka Avenger", mood: "excited", text: "Good thing I can swim across any river now! I'll tie that ferry rope and pull both river winches tight!" },
    { speaker: "Miko", mood: "surprised", text: "Whoa, you can swim through deep water now?! Press [C] for a fast swim!" },
  ],
  m8_start: [
    { speaker: "Burka Avenger", mood: "angry", text: "Factory workers dumped dark dye straight into Lotus Pond just to save money! Poor water lilies and fish..." },
    { speaker: "Miko", mood: "sad", text: "The water looks so dark and dirty... Can we really clean it?" },
    { speaker: "Burka Avenger", mood: "warm", text: "Yes, we can. Let's open the lotus pads [F], grab a water sample as proof, and shut off that pipe!" },
  ],
  m9_start: [
    { speaker: "Auntie Bano", mood: "worried", text: "A rockslide uphill scared two wild boars onto the mango road!" },
    { speaker: "Burka Avenger", mood: "warm", text: "Be gentle with them. Never throw pebbles straight at an animal—tossing calmly onto the east clover will guide them home!" },
  ],
  m10_start: [
    { speaker: "Tide Watcher", mood: "fear", text: "Huge storm waves are washing over Coral Cove, and our far warning light went dark!" },
    { speaker: "Burka Avenger", mood: "determined", text: "We'll watch for Low Tide, rest on the dry Middle Sand Path, and turn that storm light back on for the boats!" },
  ],
  m11_start: [
    { speaker: "Miko", mood: "sad", text: "Oh no... Look at the baby sea turtles walking away from the water toward those bright lights!" },
    { speaker: "Burka Avenger", mood: "determined", text: "Shop owners shouldn't leave bright lights on while baby turtles hatch! Turn off all three switches [E] and keep your Lamp [F] OFF near nests!" },
  ],
  m12_start: [
    { speaker: "Coast Helper Rashid", mood: "worried", text: "Night thieves hid stolen boat lists behind a fake brick wall inside Cove Storehouse—and guards watch the door!" },
    { speaker: "Burka Avenger", mood: "confident", text: "Through the west door or over the back boardwalk rope [Q]—either way, those lists won't stay hidden!" },
  ],
  m13_start: [
    { speaker: "Ranger Nadim", mood: "worried", text: "Freezing wind chills you fast, and warm springs underneath made the middle pond ice crack!" },
    { speaker: "Burka Avenger", mood: "determined", text: "Stay near fire pots, check with Trail Guard Tariq, and push the supply sled along the firm snow edge!" },
  ],
  m14_start: [
    { speaker: "Ranger Nadim", mood: "fear", text: "Look up at the north cliff! Careless haulers broke the safety rail—heavy snow could fall any second!" },
    { speaker: "Burka Avenger", mood: "determined", text: "We'll close the Cliff Danger Gate [E] first so nobody walks under it, then melt open the safe Crystal Cave path!" },
  ],
  m15_start: [
    { speaker: "Miko", mood: "worried", text: "Brrr... The snow wind is blowing so hard! Why is the Warmth Pack locked away?" },
    { speaker: "Burka Avenger", mood: "confident", text: "A greedy hoarder hid it behind Crystal Cave's Warm-Spring Wall [F]! Grab it, then hide behind rocks between wind gusts!" },
  ],
  m16_start: [
    { speaker: "Elder Tariq", mood: "fear", text: "The storm cut the lights, and a thief raised the Sky Bridge! Please, I can't swim or swing across!" },
    { speaker: "Burka Avenger", mood: "warm", text: "Wait right here in shelter, Elder Tariq. I'll cross first, drop the Sky Bridge [E], and walk you safely into the Clinic!" },
  ],
  m17_start: [
    { speaker: "Citadel Keeper", mood: "worried", text: "A storm wire fell into a puddle by West Shelter, a drain is blocked, and the plaza awnings are shaking!" },
    { speaker: "Burka Avenger", mood: "determined", text: "Safety first! Never step in wet wire water—shut off the Power Switch [E] first, then clear the drain and brace the awnings!" },
  ],
  m18_start: [
    { speaker: "Citadel Keeper", mood: "fear", text: "Storm wind is sweeping the summit, and a trouble-maker is blocking all three Valley Sky Lamps in the dark!" },
    { speaker: "Burka Avenger", mood: "confident", text: "Every land in Gulzar Valley is counting on us. We'll light all three Summit Sky Lamps, ring the Summit Bell, and shine hope home!" },
    { speaker: "Miko", mood: "excited", text: "We've come so far together, Burka Avenger! Let's light up the whole sky!" },
  ],
  aqueduct_restored: [
    { speaker: "Nurse Amina", mood: "happy", text: "Everyone is safe and dry, and the water drained right out! Thank you, Burka Avenger!" },
    { speaker: "Miko", mood: "laughing", text: "Haha, even the yard goat looks happy now!" },
  ],
  mill_powered: [
    { speaker: "Scout Hamza", mood: "excited", text: "All three traps are off and the silver foxes ran right back into the olive trees!" },
    { speaker: "Burka Avenger", mood: "warm", text: "Every animal belongs free in nature." },
  ],
  bicycle_ride: [
    { speaker: "Miko", mood: "excited", text: "Pedal smooth! Grab the Medicine Pack outside Amina's Post and watch those carts!" },
  ],
  beacons_lit: [
    { speaker: "Medic Tariq", mood: "relieved", text: "What a relief! The patient has the medicine and is resting safely now—thank you!" },
    { speaker: "Miko", mood: "happy", text: "Woohoo! Look—the road lamps lit up and Whispering Kite Hills is open!" },
  ],
  chimes_solved: [
    { speaker: "Ranger Salma", mood: "relieved", text: "Both hikers reached fresh air safely, and our fire team has the hill safe!" },
  ],
  greenhouse_healed: [
    { speaker: "Ranger Salma", mood: "excited", text: "You freed the songbirds and got the fake wood book! Lotus Canal is open—and you look ready to swim any river!" },
    { speaker: "Burka Avenger", mood: "confident", text: "Let's head to Lotus Canal!" },
  ],
  sluices_balanced: [
    { speaker: "Boatman Farhan", mood: "happy", text: "What a rescue! The ferry is tied safe and both winches locked the bridge tight!" },
  ],
  lotus_bloomed: [
    { speaker: "Miko", mood: "surprised", text: "Those glowing lotus pads carried you straight across—and the pond looks clean already!" },
  ],
  mangoes_halted: [
    { speaker: "Auntie Bano", mood: "laughing", text: "Haha, look at both boars happily eating clover now—Sunset Pier is open!" },
  ],
  tide_channels_open: [
    { speaker: "Tide Watcher", mood: "relieved", text: "Great wave timing! That blinking beacon will keep every fishing boat safe!" },
  ],
  mirrors_aligned: [
    { speaker: "Miko", mood: "warm", text: "Aww, look at those baby sea turtles swimming out to sea—turning off those lights saved them!" },
  ],
  hearths_kindled: [
    { speaker: "Ranger Nadim", mood: "happy", text: "You kept the sled off the thin ice and lit up the whole Warmth Lodge!" },
  ],
  frost_melted: [
    { speaker: "Ranger Nadim", mood: "relieved", text: "Thank goodness you closed the cliff gate first—warm steam opened Crystal Cave!" },
  ],
  windmills_powered: [
    { speaker: "Citadel Keeper", mood: "excited", text: "Power is safe, drains are clear, and awnings are tight! Up to the Summit!" },
  ],
  festival_finale: [
    { speaker: "Burka Avenger", mood: "warm", text: "The storm has passed, and all three Valley Sky Lamps shine over every land!" },
    { speaker: "Miko", mood: "laughing", text: "Haha, lanterns everywhere! Free-Roam Festival Mode is open across the whole valley!" },
  ],
  goat_distracted: [
    { speaker: "Miko", mood: "laughing", text: "Haha, nice toss! A gentle pebble [Q] near the grass guides animals safely!" },
  ],
  pebble_hit_animal: [
    { speaker: "Burka Avenger", mood: "worried", text: "Careful! Don't throw pebbles straight at an animal—toss onto the grass or clover nearby instead!" },
  ],
  water_splash_panic: [
    { speaker: "Burka Avenger", mood: "fear", text: "Whoa—too deep here! Good thing I grabbed the bank—let's use bridges until Level 3!" },
  ],
  swim_unlocked: [
    { speaker: "Burka Avenger", mood: "confident", text: "Swimming is ready! I can cross rivers and reach secret water coves now—press [C] for a quick swim stroke!" },
  ],
  tree_bonus_drop: [
    { speaker: "Miko", mood: "surprised", text: "Haha, bumping that tree shook down a surprise treat!" },
  ],
  tortoise_woken: [
    { speaker: "Miko", mood: "laughing", text: "Smooth move! They walked right over to the clover!" },
  ],
  crab_parade_lured: [
    { speaker: "Miko", mood: "happy", text: "Look at them hurry straight toward the pebble—easy and fun!" },
  ],
  first_pebble: [
    { speaker: "Miko", mood: "happy", text: "Clink! Toss pebbles [Q] to turn guards, guide animals, or ring far bells!" },
  ],
  first_swing: [
    { speaker: "Miko", mood: "excited", text: "Wheee! Swinging on that Gold Rope Ring [Q] was so fast!" },
  ],
  first_chest: [
    { speaker: "Miko", mood: "excited", text: "Ooh, bonus gold coins! Sharp eyes!" },
  ],
  secret_room_revealed: [
    { speaker: "Miko", mood: "surprised", text: "Whoa! Your Lamp [F] found a secret door right in the wall!" },
  ],
  lantern_recovered: [
    { speaker: "Burka Avenger", mood: "warm", text: "Another Valley Lamp is glowing. Every road grows safer step by step." },
  ],
  gate_opened: [
    { speaker: "Burka Avenger", mood: "determined", text: "The path ahead is open! Press [M] anytime to look at the Valley Map." },
  ],
};

export const CONVERSATIONS = DIALOGUES;

export const CHARACTER_INTRO = {
  heroine: {
    name: "Burka Avenger",
    role: "Protector of Gulzar Valley",
    signatureLine: "Stay alert, help others, and do what is right!",
    bio: "Brave, kind, and quick on her feet. Wearing her Pakistani hero outfit with a flowing cape, open hood, and long dark-brown hair, Burka Avenger protects people and animals across floods, fires, storms, and snow.",
  },
  miko: {
    name: "Miko",
    role: "Little Kid Helper (Optional)",
    signatureLine: "I'm ready! Where are we going next?",
    bio: "A small, cheerful, curious child in an orange jacket and blue pants. Play With Miko for fun reactions, warnings, and hints—or pick Solo Mode anytime to explore quietly on your own.",
  },
  dialogue: [
    { speaker: "Miko", mood: "excited", line: "I'm ready! Where are we going to help next?" },
    { speaker: "Burka Avenger", mood: "confident", line: "All six lands of Gulzar Valley need us—let's go!" },
  ],
};

export const ACHIEVEMENTS = [
  { id: "first_clue", title: "Sharp Eyes", description: "Find and read your first clue in any mission.", sector: "Any Level", rewardText: `${ACHIEVEMENT_HEALTH_REWARDS.first_clue.badgeLabel} · +1 Rescue Key` },
  { id: "first_lantern", title: "First Lamp Lit", description: "Light your first Valley Safety Lamp.", sector: "Level 1 · Gulzar Village", rewardText: `${ACHIEVEMENT_HEALTH_REWARDS.first_lantern.badgeLabel} · +1 Rescue Key` },
  { id: "rescue_line_leap", title: "Rope Swing", description: "Swing across a gap, wall, or water on a Gold Rope Ring [Q].", sector: "Any Level", rewardText: `${ACHIEVEMENT_HEALTH_REWARDS.rescue_line_leap.badgeLabel} · +1 Rescue Key` },
  { id: "fanoos_seeker", title: "Light in the Dark", description: "Use your Lamp [F] to open a secret wall, bloom a lotus, or melt ice.", sector: "Any Level", rewardText: ACHIEVEMENT_HEALTH_REWARDS.fanoos_seeker.badgeLabel },
  { id: "merchant_rescued", title: "Land Helper", description: "Finish all 3 missions in any land.", sector: "Level 1–6", rewardText: `${ACHIEVEMENT_HEALTH_REWARDS.merchant_rescued.badgeLabel} · +1 Rescue Key` },
  { id: "shadow_walker", title: "No Hearts Lost", description: "Finish any mission without losing a single heart.", sector: "Any Mission", rewardText: `${ACHIEVEMENT_HEALTH_REWARDS.shadow_walker.badgeLabel} · +1 Rescue Key` },
  { id: "fragment_collector", title: "Spark Finder", description: "Pick up 8 or more glowing Valley Sparks across the 6 lands.", sector: "All 6 Levels", rewardText: ACHIEVEMENT_HEALTH_REWARDS.fragment_collector.badgeLabel },
  { id: "coin_hunter", title: "Coin Collector", description: "Collect 150 or more gold coins across Gulzar Valley.", sector: "All 6 Levels", rewardText: ACHIEVEMENT_HEALTH_REWARDS.coin_hunter.badgeLabel },
  { id: "secret_finder", title: "Secret Finder", description: "Find 3 hidden rooms or side tasks.", sector: "All 6 Levels", rewardText: `${ACHIEVEMENT_HEALTH_REWARDS.secret_finder.badgeLabel} · +1 Rescue Key` },
  { id: "all_lanterns_restored", title: "Valley Hero", description: "Finish Mission 18 at Sky-Terrace Citadel and open Free-Roam Festival Mode.", sector: "Level 6 Finale", rewardText: ACHIEVEMENT_HEALTH_REWARDS.all_lanterns_restored.badgeLabel },
];

export function getLevelById(id) {
  return LEVELS.find((l) => l.id === Number(id)) || LEVELS[0];
}

export function getMissionById(id) {
  return MISSIONS.find((m) => m.id === Number(id)) || MISSIONS[0];
}

export function getMissionsForLevel(levelId) {
  return MISSIONS.filter((m) => m.levelId === Number(levelId));
}

export function getOptionalChallengesForLevel(levelId) {
  return OPTIONAL_CHALLENGES.filter((c) => c.levelId === Number(levelId));
}

export function getClueById(id) {
  return CLUES.find((c) => c.id === id) || null;
}

export function getLanternById(id) {
  return LANTERNS.find((l) => l.id === id) || null;
}

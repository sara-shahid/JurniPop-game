// Authoritative Game Rules, 6-Level / 18-Mission Metadata, Validated Scoring, Challenges, Migration & Cosmetic Shop Catalog for JurniPop

export const LEVELS_META = {
  1: { id: 1, name: "Gulzar Village", badge: "Level 1", connectedTo: [2] },
  2: { id: 2, name: "Whispering Kite Hills", badge: "Level 2", connectedTo: [1, 3] },
  3: { id: 3, name: "Lotus Canal & Giant Orchard", badge: "Level 3", connectedTo: [2, 4] },
  4: { id: 4, name: "Sunset Tidepools", badge: "Level 4", connectedTo: [3, 5] },
  5: { id: 5, name: "Crystal Frost Ridge", badge: "Level 5", connectedTo: [4, 6] },
  6: { id: 6, name: "Sky-Terrace Citadel", badge: "Level 6", connectedTo: [5, 1] },
};

export const MISSION_MAX_COINS = {
  1: 360, 2: 360, 3: 380,
  4: 400, 5: 400, 6: 420,
  7: 440, 8: 440, 9: 460,
  10: 470, 11: 470, 12: 490,
  13: 500, 14: 500, 15: 520,
  16: 530, 17: 530, 18: 560,
};

export const MISSION_META = {
  // Level 1: Gulzar Village (3 Main Missions)
  1: { id: 1, levelId: 1, slot: 1, title: "Flood at West Yard", lanterns: 1, clues: 2, parTimeSec: 210, baseScore: 320, completionCoins: 50 },
  2: { id: 2, levelId: 1, slot: 2, title: "Traps in the Olive Grove", lanterns: 1, clues: 2, parTimeSec: 225, baseScore: 360, completionCoins: 50 },
  3: { id: 3, levelId: 1, slot: 3, title: "Fast Medicine Ride", lanterns: 1, clues: 2, parTimeSec: 210, baseScore: 400, completionCoins: 55 },

  // Level 2: Whispering Kite Hills (3 Main Missions)
  4: { id: 4, levelId: 2, slot: 1, title: "Runaway Hill Carts", lanterns: 1, clues: 2, parTimeSec: 220, baseScore: 440, completionCoins: 60 },
  5: { id: 5, levelId: 2, slot: 2, title: "Smoke on the Ridge", lanterns: 1, clues: 2, parTimeSec: 240, baseScore: 470, completionCoins: 60 },
  6: { id: 6, levelId: 2, slot: 3, title: "Hidden Wood Yard", lanterns: 1, clues: 2, parTimeSec: 260, baseScore: 500, completionCoins: 65 },

  // Level 3: Lotus Canal & Giant Orchard (3 Main Missions)
  7: { id: 7, levelId: 3, slot: 1, title: "Loose River Ferry", lanterns: 1, clues: 2, parTimeSec: 250, baseScore: 540, completionCoins: 70 },
  8: { id: 8, levelId: 3, slot: 2, title: "Dirty Water at Lotus Pond", lanterns: 1, clues: 2, parTimeSec: 260, baseScore: 570, completionCoins: 70 },
  9: { id: 9, levelId: 3, slot: 3, title: "Wild Boars in the Orchard", lanterns: 1, clues: 2, parTimeSec: 245, baseScore: 600, completionCoins: 75 },

  // Level 4: Sunset Tidepools (3 Main Missions)
  10: { id: 10, levelId: 4, slot: 1, title: "Storm Waves at the Cove", lanterns: 1, clues: 2, parTimeSec: 250, baseScore: 630, completionCoins: 80 },
  11: { id: 11, levelId: 4, slot: 2, title: "Baby Sea Turtles", lanterns: 1, clues: 2, parTimeSec: 260, baseScore: 660, completionCoins: 80 },
  12: { id: 12, levelId: 4, slot: 3, title: "Smuggler Cove", lanterns: 1, clues: 2, parTimeSec: 280, baseScore: 690, completionCoins: 85 },

  // Level 5: Crystal Frost Ridge (3 Main Missions)
  13: { id: 13, levelId: 5, slot: 1, title: "Freezing Ice Trail", lanterns: 1, clues: 2, parTimeSec: 275, baseScore: 720, completionCoins: 90 },
  14: { id: 14, levelId: 5, slot: 2, title: "Falling Cliff Snow", lanterns: 1, clues: 2, parTimeSec: 285, baseScore: 750, completionCoins: 90 },
  15: { id: 15, levelId: 5, slot: 3, title: "Blizzard Warmth Pack", lanterns: 1, clues: 2, parTimeSec: 295, baseScore: 780, completionCoins: 95 },

  // Level 6: Sky-Terrace Citadel (3 Main Missions)
  16: { id: 16, levelId: 6, slot: 1, title: "Dark-Alley Sky Bridge", lanterns: 1, clues: 2, parTimeSec: 300, baseScore: 820, completionCoins: 100 },
  17: { id: 17, levelId: 6, slot: 2, title: "Storm Safety Checks", lanterns: 1, clues: 2, parTimeSec: 310, baseScore: 860, completionCoins: 100 },
  18: { id: 18, levelId: 6, slot: 3, title: "Valley Sky Lamps Finale", lanterns: 1, clues: 2, parTimeSec: 330, baseScore: 980, completionCoins: 120 },
};

export const VALID_MISSION_IDS = new Set(Object.keys(MISSION_META).map(Number));
export const VALID_LEVEL_IDS = new Set([1, 2, 3, 4, 5, 6]);

export const LEGACY_TO_V2_MISSIONS = {
  1: [1, 2, 3],
  2: [4, 5, 6],
  3: [7, 8, 9],
  4: [10, 11, 12],
  5: [13, 14, 15],
  6: [16, 17, 18],
};

// Backward-compatible legacy save migration (v1 -> v2) preserving coins, scores, collectibles, cosmetics & progression
export function migrateLegacySaveFields(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;
  if (Number(raw.saveVersion) >= 2) {
    return raw;
  }

  const oldCompleted = Array.isArray(raw.completedMissions)
    ? raw.completedMissions.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 6)
    : [];
  const nextCompleted = new Set();
  for (const oldM of oldCompleted) {
    const mapped = LEGACY_TO_V2_MISSIONS[oldM] || [];
    mapped.forEach((m) => nextCompleted.add(m));
  }

  const oldBestScores = raw.missionBestScores && typeof raw.missionBestScores === "object" ? raw.missionBestScores : {};
  const nextBestScores = {};
  for (const [k, v] of Object.entries(oldBestScores)) {
    const oldId = Number(k);
    const val = Number(v) || 0;
    if (val > 0 && LEGACY_TO_V2_MISSIONS[oldId]) {
      const targetId = LEGACY_TO_V2_MISSIONS[oldId][0];
      nextBestScores[targetId] = val;
    }
  }

  const oldBestTimes = raw.missionBestTimes && typeof raw.missionBestTimes === "object" ? raw.missionBestTimes : {};
  const nextBestTimes = {};
  for (const [k, v] of Object.entries(oldBestTimes)) {
    const oldId = Number(k);
    const val = Number(v) || 0;
    if (val > 0 && LEGACY_TO_V2_MISSIONS[oldId]) {
      const targetId = LEGACY_TO_V2_MISSIONS[oldId][0];
      nextBestTimes[targetId] = val;
    }
  }

  const oldMission = Math.max(1, Math.min(6, Number(raw.currentMission) || 1));
  const highestCompleted = nextCompleted.size ? Math.max(...nextCompleted) : 0;
  const mappedCurrent = Math.min(
    18,
    Math.max(highestCompleted > 0 ? Math.min(18, highestCompleted + 1) : 1, (oldMission - 1) * 3 + 1)
  );
  const currentLevel = MISSION_META[mappedCurrent]?.levelId || 1;
  const discoveredRegions = new Set([1]);
  for (let lvl = 1; lvl <= currentLevel; lvl++) {
    discoveredRegions.add(lvl);
  }

  return {
    ...raw,
    saveVersion: 2,
    currentLevel,
    currentMission: mappedCurrent,
    completedMissions: Array.from(nextCompleted).sort((a, b) => a - b),
    missionBestScores: Object.keys(nextBestScores).length ? nextBestScores : oldBestScores,
    missionBestTimes: Object.keys(nextBestTimes).length ? nextBestTimes : oldBestTimes,
    discoveredRegions: Array.from(discoveredRegions).sort((a, b) => a - b),
    completedOptionalChallenges: Array.isArray(raw.completedOptionalChallenges)
      ? raw.completedOptionalChallenges
      : [],
    unlockedShortcuts: Array.isArray(raw.unlockedShortcuts) ? raw.unlockedShortcuts : [],
    freeRoamFestival: Boolean(raw.freeRoamFestival || raw.campaignCompleted || nextCompleted.has(18)),
  };
}

export const DIFFICULTY_SCORE_MULT = {
  easy: 0.9,
  medium: 1.0,
  hard: 1.25,
};

// Distinct Burka Avenger outfits, trims & accessories (bought with Gold Coins only)
export const AVATAR_CATALOG = {
  outfits: [
    { id: "teal_traveler", name: "Traditional Navy & Gold", color: "#1E3046", cost: 0 },
    { id: "saffron_scholar", name: "Blue & Gold Heroine", color: "#204B7A", cost: 0 },
    { id: "terracotta_scout", name: "Maroon Embroidered Outfit", color: "#7D2532", cost: 45 },
    { id: "olive_ranger", name: "Green Garden Shalwar", color: "#26614A", cost: 70 },
    { id: "indigo_night", name: "Winter Mountain Cloak", color: "#365173", cost: 95 },
    { id: "emerald_artisan", name: "Festival Starlight Gold", color: "#172742", cost: 135 },
  ],
  trims: [
    { id: "ivory_trim", name: "Cream White Border", color: "#F4EBDD", cost: 0 },
    { id: "gold_trim", name: "Gold Border", color: "#E8B45B", cost: 20 },
    { id: "copper_trim", name: "Warm Copper Border", color: "#C8794B", cost: 30 },
  ],
  accessories: [
    { id: "none", name: "Classic Open Hood", cost: 0 },
    { id: "karakul_cap", name: "Embroidered Cap", cost: 15 },
    { id: "travel_scarf", name: "Shoulder Dupatta Scarf", cost: 25 },
    { id: "brass_compass", name: "Gold Star Pin", cost: 35 },
  ],
};

export const CHALLENGES_CATALOG = [
  {
    id: "daily_speed_explorer",
    period: "daily",
    title: "Fast Village Runner",
    description: "Finish any mission in under 3 minutes (180 seconds).",
    target: 1,
    rewardCoins: 45,
    rewardScore: 130,
  },
  {
    id: "daily_sharp_detective",
    period: "daily",
    title: "Smart Clue Finder",
    description: "Find at least 2 clues in one mission.",
    target: 1,
    rewardCoins: 40,
    rewardScore: 110,
  },
  {
    id: "daily_coin_hunter",
    period: "daily",
    title: "Coin Collector",
    description: "Earn 30 or more gold coins in one mission.",
    target: 1,
    rewardCoins: 35,
    rewardScore: 100,
  },
  {
    id: "weekly_unspotted_hero",
    period: "weekly",
    title: "All Hearts Safe",
    description: "Finish any mission without losing a single heart.",
    target: 1,
    rewardCoins: 90,
    rewardScore: 260,
  },
  {
    id: "weekly_master_explorer",
    period: "weekly",
    title: "Valley Explorer",
    description: "Finish 3 missions this week (Solo or With Miko).",
    target: 3,
    rewardCoins: 125,
    rewardScore: 360,
  },
];

export const ACHIEVEMENT_PERMANENT_MAX_BONUSES = {
  merchant_rescued: 1,
};

export function computeMaxLivesForSave({
  completedMissions = [],
  levelId = 1,
  freeRoamFestival = false,
  unlockedAchievements = [],
  claimedAchievementRewards = null,
} = {}) {
  const completedArr = Array.isArray(completedMissions)
    ? completedMissions.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 18)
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
    : Array.isArray(unlockedAchievements)
    ? unlockedAchievements
    : [];

  let achBonus = 0;
  for (const achId of achList) {
    const b = ACHIEVEMENT_PERMANENT_MAX_BONUSES[achId] || 0;
    if (b > 0) achBonus = Math.min(1, achBonus + b);
  }

  return Math.max(3, Math.min(6, baseHearts + achBonus));
}

export function getDayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

// ISO-8601 week key e.g. "2026-W48" and next Monday 00:00 UTC reset timestamp
export function getWeekWindow(date = new Date()) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  const weekKey = `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;

  const currDay = date.getUTCDay() || 7;
  const daysUntilNextMonday = 8 - currDay;
  const nextReset = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + daysUntilNextMonday, 0, 0, 0)
  );
  return {
    weekKey,
    weekResetAt: nextReset.toISOString(),
  };
}

export function getNextDayResetIso(date = new Date()) {
  const next = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1, 0, 0, 0)
  );
  return next.toISOString();
}

// Server-authoritative score calculation with strict Solo vs Companion parity
export function computeValidatedMissionScore({
  missionId,
  difficulty = "medium",
  companionMode = "companion",
  elapsedSeconds = 180,
  livesRemaining = 3,
  maxLives = 6,
  cluesFound = 0,
  lanternsCollected = 1,
  missionCoinsEarned = 0,
}) {
  const meta = MISSION_META[missionId];
  if (!meta) return null;

  const mult = DIFFICULTY_SCORE_MULT[difficulty] || 1.0;
  const safeMode = companionMode === "solo" ? "solo" : "companion";
  const safeMaxLives = Math.max(3, Math.min(6, Math.round(Number(maxLives) || 6)));
  const safeLives = Math.max(1, Math.min(safeMaxLives, Math.round(Number(livesRemaining) || 3)));
  const safeElapsed = Math.max(8, Math.min(3600, Math.round(Number(elapsedSeconds) || meta.parTimeSec)));
  const safeClues = Math.max(0, Math.min(meta.clues + 2, Math.round(Number(cluesFound) || 0)));
  const safeLanterns = Math.max(1, Math.min(meta.lanterns + 2, Math.round(Number(lanternsCollected) || meta.lanterns)));
  const maxMissionCoins = MISSION_MAX_COINS[missionId] || 180;
  const safeCoins = Math.max(0, Math.min(maxMissionCoins, Math.round(Number(missionCoinsEarned) || 0)));

  const basePoints = meta.baseScore;
  const livesBonus = safeLives * 75;
  const speedRatio = Math.max(0, Math.min(1, (meta.parTimeSec - safeElapsed) / meta.parTimeSec));
  const speedBonus = Math.round(speedRatio * 220);
  const clueBonus = safeClues * 60;
  const lanternBonus = safeLanterns * 90;
  const coinBonus = Math.round(safeCoins * 0.5);

  const subtotal = basePoints + livesBonus + speedBonus + clueBonus + lanternBonus + coinBonus;
  const totalMissionScore = Math.round(subtotal * mult);

  return {
    missionId,
    levelId: meta.levelId,
    difficulty,
    companionMode: safeMode,
    elapsedSeconds: safeElapsed,
    livesRemaining: safeLives,
    maxLives: safeMaxLives,
    cluesFound: safeClues,
    lanternsCollected: safeLanterns,
    validatedMissionCoins: safeCoins,
    breakdown: {
      basePoints,
      livesBonus,
      speedBonus,
      clueBonus,
      lanternBonus,
      coinBonus,
      difficultyMultiplier: mult,
    },
    score: totalMissionScore,
  };
}

// Connected 6-Level World Index for JurniPop
// Maps all 6 Levels (LEVEL_MAPS[1..6]) and all 18 Main Missions (LEVEL_CONFIGS[1..18])

import { LEVEL_1_GULZAR } from "./levels/level1GulzarVillage.js";
import { LEVEL_2_KITE_HILLS } from "./levels/level2KiteHills.js";
import { LEVEL_3_LOTUS_CANAL } from "./levels/level3LotusCanal.js";
import { LEVEL_4_SUNSET_TIDEPOOLS } from "./levels/level4SunsetTidepools.js";
import { LEVEL_5_CRYSTAL_FROST } from "./levels/level5CrystalFrost.js";
import { LEVEL_6_SKY_CITADEL } from "./levels/level6SkyCitadel.js";
import { MISSIONS } from "../data/gameData.js";

export const LEVEL_MAPS = {
  1: LEVEL_1_GULZAR,
  2: LEVEL_2_KITE_HILLS,
  3: LEVEL_3_LOTUS_CANAL,
  4: LEVEL_4_SUNSET_TIDEPOOLS,
  5: LEVEL_5_CRYSTAL_FROST,
  6: LEVEL_6_SKY_CITADEL,
};

export function getLevelBlueprint(levelId) {
  return LEVEL_MAPS[Number(levelId)] || LEVEL_1_GULZAR;
}

export const LEVEL_CONFIGS = Object.fromEntries(
  MISSIONS.map((m) => {
    const bp = getLevelBlueprint(m.levelId);
    const customSpawn = bp.missionSpawns?.[m.id] || bp.spawn;
    return [
      m.id,
      {
        ...bp,
        missionId: m.id,
        levelId: m.levelId,
        spawn: customSpawn,
      },
    ];
  })
);

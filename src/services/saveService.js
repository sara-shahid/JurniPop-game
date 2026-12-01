import { getAuthToken } from "./apiClient.js";
import { migrateLegacySaveFields } from "../../server/gameRules.js";

const STORAGE_PREFIX = "jurnipop_save_";
const ACTIVE_PLAYER_KEY = "jurnipop_active_player";
const PENDING_SYNC_KEY = "jurnipop_pending_sync";

export function getOrCreatePlayerId() {
  try {
    const existing = localStorage.getItem(ACTIVE_PLAYER_KEY);
    if (existing && /^[a-zA-Z0-9_-]{2,48}$/.test(existing)) {
      return existing;
    }
    const generated = `explorer_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(ACTIVE_PLAYER_KEY, generated);
    return generated;
  } catch {
    return "explorer_guest";
  }
}

export function setActivePlayerId(playerId) {
  const cleaned = String(playerId || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 48);
  if (cleaned.length < 2) return null;
  try {
    localStorage.setItem(ACTIVE_PLAYER_KEY, cleaned);
  } catch {
    // Ignore storage quota errors
  }
  return cleaned;
}

export function normalizeSave(raw) {
  if (!raw || typeof raw !== "object") return raw;
  const migrated = !raw.saveVersion || Number(raw.saveVersion) < 2 ? migrateLegacySaveFields(raw) : raw;
  return {
    ...migrated,
    saveVersion: 2,
    discoveredRegions: Array.isArray(migrated.discoveredRegions) && migrated.discoveredRegions.length
      ? migrated.discoveredRegions
      : [1],
    completedOptionalChallenges: Array.isArray(migrated.completedOptionalChallenges)
      ? migrated.completedOptionalChallenges
      : [],
    unlockedShortcuts: Array.isArray(migrated.unlockedShortcuts)
      ? migrated.unlockedShortcuts
      : [],
    claimedAchievementRewards: Array.isArray(migrated.claimedAchievementRewards)
      ? migrated.claimedAchievementRewards
      : [],
    rescueKeys:
      Number.isInteger(migrated.rescueKeys) && migrated.rescueKeys >= 0
        ? migrated.rescueKeys
        : 0,
    claimedRescueKeyRewards: Array.isArray(migrated.claimedRescueKeyRewards)
      ? migrated.claimedRescueKeyRewards
      : [],
    hintBoosts: Array.isArray(migrated.hintBoosts) ? migrated.hintBoosts : [],
    freeRoamFestival: Boolean(
      migrated.freeRoamFestival ||
        migrated.campaignCompleted ||
        (Array.isArray(migrated.completedMissions) && migrated.completedMissions.includes(18))
    ),
    progress: {
      ...(migrated.progress || {}),
      skippedObstacles: Array.isArray(migrated.progress?.skippedObstacles)
        ? migrated.progress.skippedObstacles
        : [],
      revealedSecrets: Array.isArray(migrated.progress?.revealedSecrets)
        ? migrated.progress.revealedSecrets
        : [],
      collectedMissionItems: Array.isArray(migrated.progress?.collectedMissionItems)
        ? migrated.progress.collectedMissionItems
        : [],
    },
  };
}

export function createDefaultSave(
  playerId,
  difficulty = "medium",
  settings = null,
  companionMode = "companion"
) {
  const safeCompanion = companionMode === "solo" ? "solo" : "companion";
  const companionEnabled = safeCompanion !== "solo";
  return {
    saveVersion: 2,
    playerId,
    difficulty,
    companionMode: safeCompanion,
    companionEnabled,
    currentLevel: 1,
    currentMission: 1,
    checkpoint: "m1_start",
    coins: 0,
    totalScore: 0,
    collectedCoins: [],
    rewardHistory: [],
    collectedClues: [],
    collectedFragments: [],
    recoveredLanterns: [],
    inventoryKeys: ["key_cottage_porch"],
    openedDoors: [],
    unlockedUpgrades: [],
    completedMissions: [],
    completedOptionalChallenges: [],
    discoveredRegions: [1],
    unlockedShortcuts: [],
    freeRoamFestival: false,
    unlockedAchievements: [],
    claimedAchievementRewards: [],
    rescueKeys: 0,
    claimedRescueKeyRewards: [],
    hintBoosts: [],
    campaignCompleted: false,
    hasSeenIntro: false,
    avatar: {
      outfitId: "teal_traveler",
      trimId: "ivory_trim",
      accessoryId: "none",
    },
    ownedCosmetics: ["teal_traveler", "saffron_scholar", "ivory_trim", "none"],
    missionBestScores: {},
    missionBestTimes: {},
    settings: settings || {
      sfxVolume: 0.75,
      musicVolume: 0.55,
      ambientVolume: 0.7,
      birdVolume: 0.75,
      windVolume: 0.6,
      waterVolume: 0.7,
      villageVolume: 0.55,
      voiceVolume: 0.9,
      muted: false,
      musicMuted: false,
      ambientMuted: false,
      voiceMuted: false,
      textOnlyDialogue: false,
      companionMode: safeCompanion,
      companionEnabled,
      heroineVoiceURI: "",
      mikoVoiceURI: "",
      showControls: true,
      touchControls: "auto",
      lowGraphics: false,
    },
    progress: {
      checkpointX: 200,
      checkpointY: 900,
      deaths: 0,
      switchesSolved: [],
      completedObjectives: [],
      skippedObstacles: [],
      revealedSecrets: [],
      collectedMissionItems: [],
    },
    updatedAt: new Date().toISOString(),
  };
}

function readLocalSave(playerId) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${playerId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const normalized = normalizeSave(parsed);
    if (!parsed?.saveVersion || Number(parsed.saveVersion) < 2) {
      writeLocalSave(normalized);
    }
    return normalized;
  } catch {
    return null;
  }
}

export function writeLocalSave(save) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${save.playerId}`, JSON.stringify(save));
  } catch {
    // Ignore localStorage unavailability
  }
}

function clearLocalSave(playerId) {
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${playerId}`);
  } catch {
    // Ignore
  }
}

function buildAuthHeaders(extra = {}) {
  const token = getAuthToken();
  return token ? { ...extra, Authorization: `Bearer ${token}` } : extra;
}

export async function checkBackendHealth() {
  try {
    const res = await fetch("/api/health", { credentials: "include" });
    if (!res.ok) return { status: "offline", database: "localStorage" };
    return await res.json();
  } catch {
    return { status: "offline", database: "localStorage" };
  }
}

export async function loadPlayerProgress(playerId) {
  const local = readLocalSave(playerId);
  try {
    const res = await fetch(`/api/progress/${encodeURIComponent(playerId)}`, {
      credentials: "include",
      headers: buildAuthHeaders(),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.save) {
        const normalizedServer = normalizeSave(data.save);
        if (local && new Date(local.updatedAt).getTime() > new Date(normalizedServer.updatedAt).getTime()) {
          return { save: local, source: "localStorage" };
        }
        writeLocalSave(normalizedServer);
        return { save: normalizedServer, source: data.source || "server" };
      }
    }
  } catch {
    // Network unreachable -> fall back cleanly to localStorage
  }

  if (local) {
    return { save: local, source: "localStorage" };
  }
  return { save: null, source: "none" };
}

function markPendingSync(playerId) {
  try {
    localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify({ playerId, ts: Date.now() }));
  } catch {
    // Ignore storage errors
  }
}

function clearPendingSync() {
  try {
    localStorage.removeItem(PENDING_SYNC_KEY);
  } catch {
    // Ignore
  }
}

export async function savePlayerProgress(saveData) {
  const stamped = normalizeSave({
    ...saveData,
    updatedAt: new Date().toISOString(),
  });
  writeLocalSave(stamped);

  try {
    const res = await fetch("/api/progress/save", {
      method: "POST",
      credentials: "include",
      headers: buildAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(stamped),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.save) writeLocalSave(normalizeSave(data.save));
      clearPendingSync();
      return { ok: true, save: data.save ? normalizeSave(data.save) : stamped, source: data.source || "server" };
    }
  } catch {
    markPendingSync(stamped.playerId);
  }

  return { ok: true, save: stamped, source: "localStorage" };
}

export async function syncPendingProgress(fallbackPlayerId = "") {
  let targetId = fallbackPlayerId;
  try {
    const raw = localStorage.getItem(PENDING_SYNC_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.playerId) targetId = parsed.playerId;
    } else if (!fallbackPlayerId) {
      return { synced: false };
    }
  } catch {
    // Ignore
  }
  if (!targetId) return { synced: false };
  const local = readLocalSave(targetId);
  if (!local) {
    clearPendingSync();
    return { synced: false };
  }
  try {
    const res = await fetch("/api/progress/save", {
      method: "POST",
      credentials: "include",
      headers: buildAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(local),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.save) writeLocalSave(normalizeSave(data.save));
      clearPendingSync();
      return { synced: true, save: data.save ? normalizeSave(data.save) : local, source: data.source || "server" };
    }
  } catch {
    // Still offline
  }
  return { synced: false };
}

export async function resetPlayerProgress(playerId) {
  clearLocalSave(playerId);
  try {
    await fetch(`/api/progress/${encodeURIComponent(playerId)}`, {
      method: "DELETE",
      credentials: "include",
      headers: buildAuthHeaders(),
    });
  } catch {
    // Ignore offline error
  }
}

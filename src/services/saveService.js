const STORAGE_PREFIX = "jurnipop_save_";
const ACTIVE_PLAYER_KEY = "jurnipop_active_player";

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

export function createDefaultSave(playerId, difficulty = "medium", settings = null) {
  return {
    playerId,
    difficulty,
    currentChapter: 1,
    currentMission: 1,
    checkpoint: "m1_start",
    collectedClues: [],
    collectedFragments: [],
    completedMissions: [],
    chapterCompleted: false,
    settings: settings || {
      sfxVolume: 0.7,
      muted: false,
      showControls: true,
      touchControls: false,
    },
    progress: {
      checkpointX: 120,
      checkpointY: 500,
      deaths: 0,
      switchesSolved: [],
    },
    updatedAt: new Date().toISOString(),
  };
}

function readLocalSave(playerId) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${playerId}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeLocalSave(save) {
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

export async function checkBackendHealth() {
  try {
    const res = await fetch("/api/health");
    if (!res.ok) return { status: "offline", database: "localStorage" };
    return await res.json();
  } catch {
    return { status: "offline", database: "localStorage" };
  }
}

export async function loadPlayerProgress(playerId) {
  const local = readLocalSave(playerId);
  try {
    const res = await fetch(`/api/progress/${encodeURIComponent(playerId)}`);
    if (res.ok) {
      const data = await res.json();
      if (data?.save) {
        // Prefer whichever save is newer if local exists
        if (local && new Date(local.updatedAt).getTime() > new Date(data.save.updatedAt).getTime()) {
          return { save: local, source: "localStorage" };
        }
        writeLocalSave(data.save);
        return { save: data.save, source: data.source || "server" };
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

export async function savePlayerProgress(saveData) {
  const stamped = {
    ...saveData,
    updatedAt: new Date().toISOString(),
  };
  writeLocalSave(stamped);

  try {
    const res = await fetch("/api/progress/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(stamped),
    });
    if (res.ok) {
      const data = await res.json();
      return { ok: true, save: data.save || stamped, source: data.source || "server" };
    }
  } catch {
    // Offline fallback already saved in localStorage
  }

  return { ok: true, save: stamped, source: "localStorage" };
}

export async function resetPlayerProgress(playerId) {
  clearLocalSave(playerId);
  try {
    await fetch(`/api/progress/${encodeURIComponent(playerId)}`, {
      method: "DELETE",
    });
  } catch {
    // Ignore offline error
  }
}

import "dotenv/config";
import express from "express";
import { MongoClient } from "mongodb";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const MONGODB_URI = (process.env.MONGODB_URI || "").trim();
const MONGODB_DB_NAME = (process.env.MONGODB_DB_NAME || "jurnipop").trim();

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));

// In-memory fallback store used automatically when MONGODB_URI is unset or unreachable
const memoryStore = new Map();
let mongoClient = null;
let progressCollection = null;
let dbStatus = "memory-fallback";

async function initDatabase() {
  if (!MONGODB_URI) {
    console.info("[JurniPop] MONGODB_URI not set — running with in-memory + client localStorage fallback.");
    dbStatus = "memory-fallback";
    return;
  }

  try {
    mongoClient = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 2500,
      connectTimeoutMS: 2500,
    });
    await mongoClient.connect();
    const db = mongoClient.db(MONGODB_DB_NAME);
    progressCollection = db.collection("player_progress");
    await progressCollection.createIndex({ playerId: 1 }, { unique: true });
    dbStatus = "mongodb";
    console.info(`[JurniPop] Connected to MongoDB (${MONGODB_DB_NAME}).`);
  } catch (err) {
    console.warn(`[JurniPop] MongoDB unavailable (${err.message}) — falling back to in-memory store.`);
    progressCollection = null;
    dbStatus = "memory-fallback";
  }
}

// Strict input sanitization to prevent NoSQL operator injection and malformed records
function sanitizePlayerId(raw) {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
  if (cleaned.length < 2 || cleaned.length > 48) return null;
  return cleaned;
}

const VALID_DIFFICULTIES = new Set(["easy", "medium", "hard"]);

function sanitizeStringArray(arr, maxLen = 32) {
  if (!Array.isArray(arr)) return [];
  const unique = new Set();
  for (const item of arr) {
    if (typeof item === "string" && item.trim().length > 0 && item.length <= 64) {
      unique.add(item.trim());
    }
    if (unique.size >= maxLen) break;
  }
  return Array.from(unique);
}

function sanitizeNumberArray(arr, validSet) {
  if (!Array.isArray(arr)) return [];
  const unique = new Set();
  for (const item of arr) {
    const n = Number(item);
    if (Number.isInteger(n) && validSet.has(n)) {
      unique.add(n);
    }
  }
  return Array.from(unique).sort((a, b) => a - b);
}

function sanitizeSavePayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const playerId = sanitizePlayerId(body.playerId);
  if (!playerId) return null;

  const difficulty = VALID_DIFFICULTIES.has(body.difficulty) ? body.difficulty : "medium";
  const currentChapter = Number.isInteger(body.currentChapter) && body.currentChapter >= 1 ? body.currentChapter : 1;
  const currentMission = Number.isInteger(body.currentMission) && body.currentMission >= 1 && body.currentMission <= 3
    ? body.currentMission
    : 1;

  const checkpoint = typeof body.checkpoint === "string" && body.checkpoint.length <= 64
    ? body.checkpoint.trim()
    : `m${currentMission}_start`;

  const collectedClues = sanitizeStringArray(body.collectedClues, 24);
  const collectedFragments = sanitizeStringArray(body.collectedFragments, 32);
  const completedMissions = sanitizeNumberArray(body.completedMissions, new Set([1, 2, 3]));
  const chapterCompleted = Boolean(body.chapterCompleted);

  const rawSettings = body.settings && typeof body.settings === "object" && !Array.isArray(body.settings)
    ? body.settings
    : {};

  const settings = {
    sfxVolume: typeof rawSettings.sfxVolume === "number"
      ? Math.min(1, Math.max(0, rawSettings.sfxVolume))
      : 0.7,
    muted: Boolean(rawSettings.muted),
    showControls: rawSettings.showControls !== undefined ? Boolean(rawSettings.showControls) : true,
    touchControls: Boolean(rawSettings.touchControls),
  };

  const rawProgress = body.progress && typeof body.progress === "object" && !Array.isArray(body.progress)
    ? body.progress
    : {};

  const progress = {
    checkpointX: typeof rawProgress.checkpointX === "number" && Number.isFinite(rawProgress.checkpointX)
      ? Math.max(0, Math.min(10000, rawProgress.checkpointX))
      : 120,
    checkpointY: typeof rawProgress.checkpointY === "number" && Number.isFinite(rawProgress.checkpointY)
      ? Math.max(0, Math.min(2000, rawProgress.checkpointY))
      : 480,
    deaths: Number.isInteger(rawProgress.deaths) && rawProgress.deaths >= 0 ? rawProgress.deaths : 0,
    switchesSolved: sanitizeStringArray(rawProgress.switchesSolved, 16),
  };

  return {
    playerId,
    difficulty,
    currentChapter,
    currentMission,
    checkpoint,
    collectedClues,
    collectedFragments,
    completedMissions,
    chapterCompleted,
    settings,
    progress,
    updatedAt: new Date().toISOString(),
  };
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    database: dbStatus,
    chapter: "The Dark Lantern Bazaar",
  });
});

// Load player progress
app.get("/api/progress/:playerId", async (req, res) => {
  const playerId = sanitizePlayerId(req.params.playerId);
  if (!playerId) {
    return res.status(400).json({ error: "Invalid playerId format." });
  }

  try {
    let record = null;
    if (progressCollection) {
      record = await progressCollection.findOne({ playerId }, { projection: { _id: 0 } });
    } else {
      record = memoryStore.get(playerId) || null;
    }

    if (!record) {
      return res.status(404).json({ error: "No saved progress found for this player.", source: dbStatus });
    }

    return res.json({ save: record, source: dbStatus });
  } catch (err) {
    console.warn("[JurniPop] Error reading progress:", err.message);
    const fallback = memoryStore.get(playerId) || null;
    if (fallback) {
      return res.json({ save: fallback, source: "memory-fallback" });
    }
    return res.status(503).json({ error: "Database temporarily unavailable.", source: "unavailable" });
  }
});

// Save or update player progress
app.post("/api/progress/save", async (req, res) => {
  const payload = sanitizeSavePayload(req.body);
  if (!payload) {
    return res.status(400).json({ error: "Invalid save payload or playerId." });
  }

  memoryStore.set(payload.playerId, payload);

  try {
    if (progressCollection) {
      await progressCollection.updateOne(
        { playerId: payload.playerId },
        { $set: payload },
        { upsert: true }
      );
      return res.json({ ok: true, save: payload, source: "mongodb" });
    }
    return res.json({ ok: true, save: payload, source: "memory-fallback" });
  } catch (err) {
    console.warn("[JurniPop] Error saving to MongoDB:", err.message);
    return res.json({ ok: true, save: payload, source: "memory-fallback" });
  }
});

// Delete saved progress (New Game reset)
app.delete("/api/progress/:playerId", async (req, res) => {
  const playerId = sanitizePlayerId(req.params.playerId);
  if (!playerId) {
    return res.status(400).json({ error: "Invalid playerId format." });
  }

  memoryStore.delete(playerId);

  try {
    if (progressCollection) {
      await progressCollection.deleteOne({ playerId });
    }
    return res.json({ ok: true, source: dbStatus });
  } catch (err) {
    console.warn("[JurniPop] Error deleting from MongoDB:", err.message);
    return res.json({ ok: true, source: "memory-fallback" });
  }
});

async function startServer() {
  await initDatabase();

  if (process.env.NODE_ENV === "production") {
    const distDir = path.join(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.info(`[JurniPop] Server listening at http://${HOST}:${PORT} (${dbStatus})`);
  });
}

startServer().catch((err) => {
  console.error("[JurniPop] Fatal startup error:", err);
  process.exit(1);
});

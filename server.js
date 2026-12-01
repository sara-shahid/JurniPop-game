import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import express from "express";
import { MongoClient } from "mongodb";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Server as SocketIOServer } from "socket.io";
import {
  AVATAR_CATALOG,
  CHALLENGES_CATALOG,
  MISSION_META,
  VALID_LEVEL_IDS,
  VALID_MISSION_IDS,
  computeMaxLivesForSave,
  computeValidatedMissionScore,
  getDayKey,
  getNextDayResetIso,
  getWeekWindow,
  migrateLegacySaveFields,
} from "./server/gameRules.js";
import {
  RESCUE_KEY_ACHIEVEMENTS,
  RESCUE_KEY_MILESTONES,
} from "./src/game/missionGuide.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IS_PRODUCTION = process.env.NODE_ENV === "production";
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const MONGODB_URI = (process.env.MONGODB_URI || "").trim();
const MONGODB_DB_NAME = (process.env.MONGODB_DB_NAME || "jurnipop").trim();
const RAW_SESSION_SECRET = (process.env.SESSION_SECRET || "").trim();
if (IS_PRODUCTION && RAW_SESSION_SECRET.length < 32) {
  console.error(
    "[JurniPop] FATAL: SESSION_SECRET must be set to a permanent secret of at least 32 characters when NODE_ENV=production."
  );
  process.exit(1);
}
if (!RAW_SESSION_SECRET) {
  console.warn(
    "[JurniPop] WARNING: SESSION_SECRET is not set. Using a temporary development secret (sessions will reset on restart)."
  );
}
const SESSION_SECRET = RAW_SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const SESSION_COOKIE_NAME = "jurnipop_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;
const REWARDED_AD_PROVIDER = (process.env.REWARDED_AD_PROVIDER || "").trim();
const REWARDED_AD_SECRET = (process.env.REWARDED_AD_SECRET || "").trim();

const ALLOWED_ORIGINS = new Set(
  String(process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      try {
        return new URL(item).origin;
      } catch {
        return null;
      }
    })
    .filter(Boolean)
);

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

function isHttpsRequest(req) {
  const forwardedProto = String(req.headers["x-forwarded-proto"] || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  return Boolean(req.secure || forwardedProto === "https");
}

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), geolocation=(), microphone=(self)");
  if (IS_PRODUCTION) {
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader(
      "Content-Security-Policy",
      [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' data: https://fonts.gstatic.com",
        "img-src 'self' data: blob:",
        "media-src 'self' data: blob:",
        "connect-src 'self' ws: wss: https://fonts.googleapis.com https://fonts.gstatic.com",
        "worker-src 'self' blob:",
        "object-src 'none'",
        "base-uri 'self'",
        "frame-ancestors 'self'",
      ].join("; ")
    );
    if (isHttpsRequest(req)) {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
  }
  next();
});

app.use(express.json({ limit: "120kb" }));

function createRateLimiter({ windowMs, max, keyPrefix, message }) {
  const buckets = new Map();
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of buckets.entries()) {
      if (now >= entry.resetAt) buckets.delete(key);
    }
  }, Math.max(30_000, windowMs));
  cleanupTimer.unref();

  return (req, res, next) => {
    const now = Date.now();
    const clientIp = String(req.ip || req.socket?.remoteAddress || "unknown").slice(0, 64);
    const key = `${keyPrefix}:${clientIp}`;
    let entry = buckets.get(key);
    if (!entry || now >= entry.resetAt) {
      if (buckets.size >= 10_000) buckets.clear();
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retryAfterSec));
      return res.status(429).json({
        error: message || "Too many requests. Please wait a moment and try again.",
      });
    }
    next();
  };
}

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  keyPrefix: "auth",
  message: "Too many sign-in attempts. Please wait a few minutes and try again.",
});

const mutationRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 60,
  keyPrefix: "mut",
  message: "Too many save or reward actions at once. Please wait a moment.",
});

const readRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 180,
  keyPrefix: "read",
  message: "Too many requests right now. Please wait a moment.",
});

// ---------------------------------------------------------------------------
// Database & Dual-Parity In-Memory Store
// ---------------------------------------------------------------------------
const mem = {
  users: new Map(), // userId -> userDoc
  usernames: new Map(), // lowercase username -> userId
  progress: new Map(), // playerId -> saveDoc
  scores: [], // validated mission run docs
  leaderboard: new Map(), // `${scope}:${key}:${userId}` -> entry
  challenges: new Map(), // `${userId}:${periodKey}:${challengeId}` -> progressDoc
  revokedTokens: new Set(),
  claimedAdIds: new Set(),
};

let mongoClient = null;
let cols = null;
let dbStatus = "memory-fallback";

async function initDatabase() {
  if (!MONGODB_URI) {
    if (IS_PRODUCTION) {
      throw new Error(
        "MONGODB_URI is required when NODE_ENV=production. Temporary in-memory storage is disabled in production."
      );
    }
    console.info("[JurniPop] MONGODB_URI not set — running with in-memory + client localStorage fallback (development only).");
    dbStatus = "memory-fallback";
    return;
  }

  try {
    mongoClient = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      autoSelectFamily: false,
    });
    await mongoClient.connect();
    const db = mongoClient.db(MONGODB_DB_NAME);
    await db.command({ ping: 1 });
    cols = {
      users: db.collection("users"),
      progress: db.collection("player_progress"),
      scores: db.collection("scores"),
      leaderboard: db.collection("leaderboard_entries"),
      challenges: db.collection("challenge_progress"),
    };
    await Promise.all([
      cols.users.createIndex({ userId: 1 }, { unique: true }),
      cols.users.createIndex({ usernameLower: 1 }, { unique: true }),
      cols.progress.createIndex({ playerId: 1 }, { unique: true }),
      cols.leaderboard.createIndex({ scope: 1, periodKey: 1, userId: 1 }, { unique: true }),
      cols.leaderboard.createIndex({ scope: 1, periodKey: 1, score: -1 }),
      cols.challenges.createIndex({ userId: 1, periodKey: 1, challengeId: 1 }, { unique: true }),
      cols.scores.createIndex({ userId: 1, createdAt: -1 }),
    ]);
    dbStatus = "mongodb";
    console.info(`[JurniPop] Connected to MongoDB (${MONGODB_DB_NAME}).`);
  } catch (err) {
    if (mongoClient) {
      await mongoClient.close().catch(() => {});
      mongoClient = null;
    }
    cols = null;
    dbStatus = "memory-fallback";
    const rawMsg = String(err?.message || "");
    const reason = /SSL alert number 80|tlsv1 alert/i.test(rawMsg)
      ? "TLS handshake rejected (ensure server outbound IP or 0.0.0.0/0 is allowlisted in MongoDB Atlas Network Access)"
      : rawMsg || "connection timed out or unreachable";
    if (IS_PRODUCTION) {
      throw new Error(`MongoDB connection failed in production (${reason}). Refusing to start without a database.`);
    }
    console.info(`[JurniPop] MongoDB unavailable (${reason}) — using in-memory + client localStorage fallback (development only).`);
  }
}

// ---------------------------------------------------------------------------
// Security & Validation Helpers (NoSQL-safe, Scrypt + Timing-Safe Tokens)
// ---------------------------------------------------------------------------
function sanitizePlayerId(raw) {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
  if (cleaned.length < 2 || cleaned.length > 48) return null;
  return cleaned;
}

function sanitizeUsername(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!/^[a-zA-Z0-9_-]{3,24}$/.test(trimmed)) return null;
  return trimmed;
}

function sanitizeEmail(raw) {
  if (!raw || typeof raw !== "string") return "";
  const cleaned = raw.trim().toLowerCase().slice(0, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) return null;
  return cleaned;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  if (typeof stored !== "string" || !stored.includes(":")) return false;
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signSessionToken(payload) {
  const data = {
    uid: payload.userId,
    un: payload.username,
    jti: crypto.randomBytes(10).toString("hex"),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const body = Buffer.from(JSON.stringify(data), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(body).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!parsed?.uid || !parsed?.exp || Date.now() > parsed.exp) return null;
    if (mem.revokedTokens.has(parsed.jti)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader || typeof cookieHeader !== "string") return out;
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function setSessionCookie(res, req, token) {
  const isHttps = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
    "SameSite=Lax",
  ];
  if (isHttps) {
    parts.push("Secure");
  }
  res.setHeader("Set-Cookie", parts.join("; "));
}

function clearSessionCookie(res, req) {
  const isHttps = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "Max-Age=0",
    "SameSite=Lax",
  ];
  if (isHttps) {
    parts.push("Secure");
  }
  res.setHeader("Set-Cookie", parts.join("; "));
}

function isAllowedOrigin(req, origin) {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    if (ALLOWED_ORIGINS.size > 0 && ALLOWED_ORIGINS.has(parsed.origin)) {
      return true;
    }
    const hostHeader = String(req.headers["x-forwarded-host"] || req.headers.host || "")
      .split(",")[0]
      .trim()
      .toLowerCase();
    if (!hostHeader || parsed.host.toLowerCase() !== hostHeader) {
      return false;
    }
    if (IS_PRODUCTION) {
      const expectedProto = isHttpsRequest(req) ? "https:" : "http:";
      if (parsed.protocol !== expectedProto) return false;
    }
    return true;
  } catch {
    return false;
  }
}

function isSameOriginRequest(req) {
  return isAllowedOrigin(req, req.headers.origin);
}

function extractTokenFromReq(req) {
  const auth = req.headers.authorization;
  if (typeof auth === "string" && auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

function defaultAvatarConfig() {
  return {
    outfitId: "teal_traveler",
    trimId: "ivory_trim",
    accessoryId: "none",
  };
}

const ALL_COSMETIC_IDS = new Set([
  ...AVATAR_CATALOG.outfits.map((x) => x.id),
  ...AVATAR_CATALOG.trims.map((x) => x.id),
  ...AVATAR_CATALOG.accessories.map((x) => x.id),
]);
const STARTER_COSMETICS = ["teal_traveler", "saffron_scholar", "ivory_trim", "none"];

function sanitizeAvatarConfig(raw, ownedSet = null) {
  const def = defaultAvatarConfig();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return def;

  const validOutfit = AVATAR_CATALOG.outfits.some(
    (o) => o.id === raw.outfitId && (!ownedSet || o.cost === 0 || ownedSet.has(o.id))
  );
  const validTrim = AVATAR_CATALOG.trims.some(
    (t) => t.id === raw.trimId && (!ownedSet || t.cost === 0 || ownedSet.has(t.id))
  );
  const validAcc = AVATAR_CATALOG.accessories.some(
    (a) => a.id === raw.accessoryId && (!ownedSet || a.cost === 0 || ownedSet.has(a.id))
  );

  return {
    outfitId: validOutfit ? raw.outfitId : def.outfitId,
    trimId: validTrim ? raw.trimId : def.trimId,
    accessoryId: validAcc ? raw.accessoryId : def.accessoryId,
  };
}

function defaultSaveForUser(playerId, difficulty = "medium") {
  return {
    saveVersion: 2,
    playerId,
    difficulty,
    companionMode: "companion",
    companionEnabled: true,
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
    avatar: defaultAvatarConfig(),
    ownedCosmetics: ["teal_traveler", "saffron_scholar", "ivory_trim", "none"],
    missionBestScores: {},
    missionBestTimes: {},
    settings: {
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
      companionMode: "companion",
      companionEnabled: true,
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

function toPublicUser(userDoc) {
  if (!userDoc) return null;
  return {
    userId: userDoc.userId,
    username: userDoc.username,
    avatar: userDoc.avatar || defaultAvatarConfig(),
    totalScore: userDoc.totalScore || 0,
    createdAt: userDoc.createdAt,
  };
}

// ---------------------------------------------------------------------------
// Storage Abstraction (MongoDB + In-Memory Fallback Parity)
// ---------------------------------------------------------------------------
async function findUserByUsername(username) {
  const lower = username.toLowerCase();
  if (cols) {
    return cols.users.findOne({ usernameLower: lower }, { projection: { _id: 0 } });
  }
  const uid = mem.usernames.get(lower);
  return uid ? mem.users.get(uid) || null : null;
}

async function findUserById(userId) {
  if (!userId) return null;
  if (cols) {
    return cols.users.findOne({ userId }, { projection: { _id: 0 } });
  }
  return mem.users.get(userId) || null;
}

async function saveUserDoc(userDoc) {
  mem.users.set(userDoc.userId, userDoc);
  mem.usernames.set(userDoc.usernameLower, userDoc.userId);
  if (cols) {
    await cols.users.updateOne({ userId: userDoc.userId }, { $set: userDoc }, { upsert: true });
  }
}

async function loadProgressDoc(playerId) {
  let raw = null;
  if (cols) {
    raw = await cols.progress.findOne({ playerId }, { projection: { _id: 0 } });
  } else {
    raw = mem.progress.get(playerId) || null;
  }
  if (!raw) return null;
  if (!raw.saveVersion || Number(raw.saveVersion) < 2) {
    const migrated = migrateLegacySaveFields(raw);
    await saveProgressDoc(migrated);
    return migrated;
  }
  return raw;
}

async function saveProgressDoc(doc) {
  mem.progress.set(doc.playerId, doc);
  if (cols) {
    await cols.progress.updateOne({ playerId: doc.playerId }, { $set: doc }, { upsert: true });
  }
}

async function deleteProgressDoc(playerId) {
  mem.progress.delete(playerId);
  if (cols) {
    await cols.progress.deleteOne({ playerId });
  }
}

async function upsertLeaderboardEntry(entry) {
  const memKey = `${entry.scope}:${entry.periodKey}:${entry.userId}`;
  const existing = mem.leaderboard.get(memKey);
  const nextEntry = {
    ...entry,
    score: Math.max(existing?.score || 0, entry.score),
    bestTimeSec:
      existing?.bestTimeSec && entry.bestTimeSec
        ? Math.min(existing.bestTimeSec, entry.bestTimeSec)
        : entry.bestTimeSec || existing?.bestTimeSec || null,
    updatedAt: new Date().toISOString(),
  };
  mem.leaderboard.set(memKey, nextEntry);

  if (cols) {
    await cols.leaderboard.updateOne(
      { scope: entry.scope, periodKey: entry.periodKey, userId: entry.userId },
      { $set: nextEntry },
      { upsert: true }
    );
  }
}

async function queryLeaderboard(scope, periodKey, limit = 25) {
  if (cols) {
    return cols.leaderboard
      .find({ scope, periodKey }, { projection: { _id: 0 } })
      .sort({ score: -1, bestTimeSec: 1, updatedAt: 1 })
      .limit(limit)
      .toArray();
  }
  const rows = [];
  for (const item of mem.leaderboard.values()) {
    if (item.scope === scope && item.periodKey === periodKey) {
      rows.push(item);
    }
  }
  rows.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const ta = a.bestTimeSec || 9999;
    const tb = b.bestTimeSec || 9999;
    if (ta !== tb) return ta - tb;
    return String(a.updatedAt).localeCompare(String(b.updatedAt));
  });
  return rows.slice(0, limit);
}

async function getChallengeMapForUser(userId, dayKey, weekKey) {
  const result = new Map();
  if (cols) {
    const docs = await cols.challenges
      .find({ userId, periodKey: { $in: [dayKey, weekKey] } }, { projection: { _id: 0 } })
      .toArray();
    for (const d of docs) result.set(`${d.periodKey}:${d.challengeId}`, d);
    return result;
  }
  for (const ch of CHALLENGES_CATALOG) {
    const pk = ch.period === "daily" ? dayKey : weekKey;
    const doc = mem.challenges.get(`${userId}:${pk}:${ch.id}`);
    if (doc) result.set(`${pk}:${ch.id}`, doc);
  }
  return result;
}

async function saveChallengeDoc(doc) {
  mem.challenges.set(`${doc.userId}:${doc.periodKey}:${doc.challengeId}`, doc);
  if (cols) {
    await cols.challenges.updateOne(
      { userId: doc.userId, periodKey: doc.periodKey, challengeId: doc.challengeId },
      { $set: doc },
      { upsert: true }
    );
  }
}

async function resolveAuthMiddleware(req, _res, next) {
  req.authUser = null;
  req.authTokenPayload = null;
  try {
    const token = extractTokenFromReq(req);
    if (!token) return next();

    const decoded = verifySessionToken(token);
    if (!decoded) return next();

    const user = await findUserById(decoded.uid);
    if (!user) return next();

    req.authUser = user;
    req.authTokenPayload = decoded;
  } catch (err) {
    console.warn("[JurniPop] Auth middleware fallback:", err?.message || err);
  }
  next();
}

app.use(resolveAuthMiddleware);

// ---------------------------------------------------------------------------
// Sanitization of Progress Payload
// ---------------------------------------------------------------------------
const VALID_DIFFICULTIES = new Set(["easy", "medium", "hard"]);

function sanitizeStringArray(arr, maxLen = 48) {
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
    if (Number.isInteger(n) && validSet.has(n)) unique.add(n);
  }
  return Array.from(unique).sort((a, b) => a - b);
}

function sanitizeSavePayload(rawBody, existingDoc = null, isRegisteredOwner = false, options = {}) {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) return null;
  const body = !rawBody.saveVersion || Number(rawBody.saveVersion) < 2 ? migrateLegacySaveFields(rawBody) : rawBody;
  const playerId = sanitizePlayerId(body.playerId);
  if (!playerId) return null;

  const difficulty = VALID_DIFFICULTIES.has(body.difficulty) ? body.difficulty : existingDoc?.difficulty || "medium";
  const isSolo = body.companionMode === "solo" || body.companionEnabled === false;
  const companionMode = isSolo ? "solo" : "companion";
  const companionEnabled = !isSolo;
  const currentLevel =
    Number.isInteger(body.currentLevel) && VALID_LEVEL_IDS.has(body.currentLevel)
      ? body.currentLevel
      : existingDoc?.currentLevel || 1;
  const currentMission =
    Number.isInteger(body.currentMission) && VALID_MISSION_IDS.has(body.currentMission)
      ? body.currentMission
      : existingDoc?.currentMission || 1;
  const checkpoint =
    typeof body.checkpoint === "string" && body.checkpoint.length <= 64
      ? body.checkpoint.trim()
      : `m${currentMission}_start`;

  const collectedClues = sanitizeStringArray(body.collectedClues, 64);
  const collectedFragments = sanitizeStringArray(body.collectedFragments, 64);
  const collectedCoins = sanitizeStringArray(body.collectedCoins, 512);
  const recoveredLanterns = sanitizeStringArray(body.recoveredLanterns, 36);
  const inventoryKeys = Array.isArray(body.inventoryKeys)
    ? sanitizeStringArray(body.inventoryKeys, 32)
    : existingDoc?.inventoryKeys || ["key_cottage_porch"];
  const openedDoors = Array.isArray(body.openedDoors)
    ? sanitizeStringArray(body.openedDoors, 64)
    : existingDoc?.openedDoors || [];
  const unlockedUpgrades = sanitizeStringArray(body.unlockedUpgrades, 24);
  const completedMissions = sanitizeNumberArray(body.completedMissions, VALID_MISSION_IDS);
  const completedOptionalChallenges = sanitizeStringArray(
    body.completedOptionalChallenges ?? existingDoc?.completedOptionalChallenges ?? [],
    48
  );
  const discoveredRegions = sanitizeNumberArray(
    Array.isArray(body.discoveredRegions) && body.discoveredRegions.length
      ? body.discoveredRegions
      : existingDoc?.discoveredRegions || [1],
    VALID_LEVEL_IDS
  );
  if (!discoveredRegions.includes(1)) discoveredRegions.unshift(1);
  if (VALID_LEVEL_IDS.has(currentLevel) && !discoveredRegions.includes(currentLevel)) {
    discoveredRegions.push(currentLevel);
    discoveredRegions.sort((a, b) => a - b);
  }
  const unlockedShortcuts = sanitizeStringArray(
    body.unlockedShortcuts ?? existingDoc?.unlockedShortcuts ?? [],
    48
  );
  const freeRoamFestival = Boolean(
    body.freeRoamFestival || existingDoc?.freeRoamFestival || body.campaignCompleted || completedMissions.includes(18)
  );
  const unlockedAchievements = sanitizeStringArray(body.unlockedAchievements, 48);
  const claimedAchievementRewards = sanitizeStringArray(
    body.claimedAchievementRewards ?? existingDoc?.claimedAchievementRewards ?? [],
    48
  );
  const claimedRescueKeyRewards = sanitizeStringArray(
    isRegisteredOwner && existingDoc
      ? existingDoc.claimedRescueKeyRewards || []
      : body.claimedRescueKeyRewards ?? existingDoc?.claimedRescueKeyRewards ?? [],
    48
  );
  const clientRescueKeys =
    Number.isInteger(body.rescueKeys) && body.rescueKeys >= 0 ? Math.min(99, body.rescueKeys) : 0;
  const rescueKeys =
    isRegisteredOwner && existingDoc
      ? Number.isInteger(existingDoc.rescueKeys) && existingDoc.rescueKeys >= 0
        ? existingDoc.rescueKeys
        : 0
      : clientRescueKeys;
  const hintBoosts = sanitizeStringArray(
    body.hintBoosts ?? existingDoc?.hintBoosts ?? [],
    48
  );
  const campaignCompleted = Boolean(body.campaignCompleted || body.chapterCompleted || existingDoc?.campaignCompleted || freeRoamFestival);
  const hasSeenIntro = Boolean(body.hasSeenIntro);

  // Registered accounts preserve server-authoritative coins/scores/cosmetics against direct client tampering
  const clientCoins = Number.isInteger(body.coins) && body.coins >= 0 ? Math.min(99999, body.coins) : 0;
  const coins = isRegisteredOwner && existingDoc ? Math.max(existingDoc.coins || 0, Math.min(clientCoins, (existingDoc.coins || 0) + 350)) : clientCoins;

  const rawRewards = Array.isArray(body.rewardHistory)
    ? body.rewardHistory
    : existingDoc?.rewardHistory || [];
  const rewardMap = new Map();
  for (const r of rawRewards) {
    if (r && typeof r.id === "string" && typeof r.title === "string") {
      const rid = r.id.slice(0, 64);
      if (!rewardMap.has(rid)) {
        rewardMap.set(rid, {
          id: rid,
          title: r.title.slice(0, 80),
          coins: Number.isInteger(r.coins) ? Math.max(0, Math.min(250, r.coins)) : 0,
          missionId: Number.isInteger(r.missionId) ? r.missionId : 1,
        });
      }
    }
  }
  const rewardHistory = Array.from(rewardMap.values()).slice(-64);

  const rawSettings =
    body.settings && typeof body.settings === "object" && !Array.isArray(body.settings) ? body.settings : {};
  const settingsSolo = rawSettings.companionMode === "solo" || rawSettings.companionEnabled === false || isSolo;
  const touchMode =
    rawSettings.touchControls === "on" || rawSettings.touchControls === true
      ? "on"
      : rawSettings.touchControls === "off"
      ? "off"
      : "auto";
  const settings = {
    sfxVolume: typeof rawSettings.sfxVolume === "number" ? Math.min(1, Math.max(0, rawSettings.sfxVolume)) : 0.75,
    musicVolume: typeof rawSettings.musicVolume === "number" ? Math.min(1, Math.max(0, rawSettings.musicVolume)) : 0.55,
    ambientVolume: typeof rawSettings.ambientVolume === "number" ? Math.min(1, Math.max(0, rawSettings.ambientVolume)) : 0.7,
    birdVolume: typeof rawSettings.birdVolume === "number" ? Math.min(1, Math.max(0, rawSettings.birdVolume)) : 0.75,
    windVolume: typeof rawSettings.windVolume === "number" ? Math.min(1, Math.max(0, rawSettings.windVolume)) : 0.6,
    waterVolume: typeof rawSettings.waterVolume === "number" ? Math.min(1, Math.max(0, rawSettings.waterVolume)) : 0.7,
    villageVolume: typeof rawSettings.villageVolume === "number" ? Math.min(1, Math.max(0, rawSettings.villageVolume)) : 0.55,
    voiceVolume: typeof rawSettings.voiceVolume === "number" ? Math.min(1, Math.max(0, rawSettings.voiceVolume)) : 0.9,
    muted: Boolean(rawSettings.muted),
    musicMuted: Boolean(rawSettings.musicMuted),
    ambientMuted: Boolean(rawSettings.ambientMuted),
    voiceMuted: Boolean(rawSettings.voiceMuted),
    textOnlyDialogue: Boolean(rawSettings.textOnlyDialogue),
    companionMode: settingsSolo ? "solo" : "companion",
    companionEnabled: !settingsSolo,
    heroineVoiceURI: typeof rawSettings.heroineVoiceURI === "string" ? rawSettings.heroineVoiceURI.slice(0, 160) : "",
    mikoVoiceURI: typeof rawSettings.mikoVoiceURI === "string" ? rawSettings.mikoVoiceURI.slice(0, 160) : "",
    showControls: rawSettings.showControls !== undefined ? Boolean(rawSettings.showControls) : true,
    touchControls: touchMode,
    lowGraphics: Boolean(rawSettings.lowGraphics),
  };

  const rawProgress =
    body.progress && typeof body.progress === "object" && !Array.isArray(body.progress) ? body.progress : {};
  const progress = {
    checkpointX:
      typeof rawProgress.checkpointX === "number" && Number.isFinite(rawProgress.checkpointX)
        ? Math.max(0, Math.min(10000, rawProgress.checkpointX))
        : 200,
    checkpointY:
      typeof rawProgress.checkpointY === "number" && Number.isFinite(rawProgress.checkpointY)
        ? Math.max(0, Math.min(10000, rawProgress.checkpointY))
        : 900,
    deaths: Number.isInteger(rawProgress.deaths) && rawProgress.deaths >= 0 ? rawProgress.deaths : 0,
    switchesSolved: sanitizeStringArray(rawProgress.switchesSolved, 64),
    completedObjectives: sanitizeStringArray(rawProgress.completedObjectives, 96),
    skippedObstacles: sanitizeStringArray(
      isRegisteredOwner && existingDoc
        ? [...(existingDoc.progress?.skippedObstacles || []), ...(rawProgress.skippedObstacles || [])]
        : rawProgress.skippedObstacles,
      64
    ),
    revealedSecrets: sanitizeStringArray(rawProgress.revealedSecrets, 48),
    collectedMissionItems: sanitizeStringArray(rawProgress.collectedMissionItems, 48),
  };

  let ownedCosmetics = existingDoc?.ownedCosmetics || [...STARTER_COSMETICS];
  if (options.allowGuestCosmetics && !existingDoc && Array.isArray(body.ownedCosmetics)) {
    const mergedOwned = new Set(STARTER_COSMETICS);
    for (const cid of body.ownedCosmetics) {
      if (typeof cid === "string" && ALL_COSMETIC_IDS.has(cid)) {
        mergedOwned.add(cid);
      }
    }
    ownedCosmetics = Array.from(mergedOwned);
  }
  const ownedSet = new Set(ownedCosmetics);
  const avatar = sanitizeAvatarConfig(body.avatar || existingDoc?.avatar, ownedSet);

  return {
    saveVersion: 2,
    playerId,
    difficulty,
    companionMode,
    companionEnabled,
    currentLevel,
    currentMission,
    checkpoint,
    coins,
    totalScore: existingDoc?.totalScore || 0,
    collectedCoins,
    rewardHistory,
    collectedClues,
    collectedFragments,
    recoveredLanterns,
    inventoryKeys,
    openedDoors,
    unlockedUpgrades,
    completedMissions,
    completedOptionalChallenges,
    discoveredRegions,
    unlockedShortcuts,
    freeRoamFestival,
    unlockedAchievements,
    claimedAchievementRewards,
    rescueKeys,
    claimedRescueKeyRewards,
    hintBoosts,
    campaignCompleted,
    hasSeenIntro,
    avatar,
    ownedCosmetics,
    missionBestScores: existingDoc?.missionBestScores || {},
    missionBestTimes: existingDoc?.missionBestTimes || {},
    settings,
    progress,
    updatedAt: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// API Routes: Health & Auth
// ---------------------------------------------------------------------------
app.get("/api/health", async (_req, res) => {
  if (dbStatus !== "mongodb" || !mongoClient) {
    return res.status(503).json({
      status: "error",
      ok: false,
      database: dbStatus,
      mongodbConnected: false,
      title: "JurniPop — Gulzar Village",
      realtime: "socket.io",
    });
  }
  try {
    await mongoClient.db(MONGODB_DB_NAME).command({ ping: 1 }, { maxTimeMS: 2000 });
    return res.status(200).json({
      status: "ok",
      ok: true,
      database: "mongodb",
      mongodbConnected: true,
      title: "JurniPop — Gulzar Village",
      realtime: "socket.io",
    });
  } catch (err) {
    console.warn("[JurniPop] Health check MongoDB ping failed:", err?.message || err);
    return res.status(503).json({
      status: "error",
      ok: false,
      database: "mongodb-unreachable",
      mongodbConnected: false,
      title: "JurniPop — Gulzar Village",
      realtime: "socket.io",
    });
  }
});

app.post("/api/auth/register", authRateLimiter, async (req, res) => {
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({ error: "Blocked from outside site." });
  }
  const username = sanitizeUsername(req.body?.username);
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const email = sanitizeEmail(req.body?.email);

  if (!username) {
    return res.status(400).json({ error: "Name must be 3-24 letters, numbers, _ or -." });
  }
  if (email === null) {
    return res.status(400).json({ error: "Please enter a right email or leave it empty." });
  }
  if (password.length < 6 || password.length > 128) {
    return res.status(400).json({ error: "Password must be at least 6 letters or numbers." });
  }

  try {
    const existing = await findUserByUsername(username);
    if (existing) {
      return res.status(409).json({ error: "This player name is already taken." });
    }

    const userId = `u_${crypto.randomBytes(8).toString("hex")}`;
    const userDoc = {
      userId,
      username,
      usernameLower: username.toLowerCase(),
      email,
      passwordHash: hashPassword(password),
      avatar: defaultAvatarConfig(),
      totalScore: 0,
      createdAt: new Date().toISOString(),
    };
    await saveUserDoc(userDoc);

    let initialSave = defaultSaveForUser(userId, "medium");
    const rawGuest = req.body?.guestSave;
    if (rawGuest && typeof rawGuest === "object" && !Array.isArray(rawGuest)) {
      const migrated = sanitizeSavePayload({ ...rawGuest, playerId: userId }, null, false, {
        allowGuestCosmetics: true,
      });
      if (migrated) {
        const missionBestScores = {};
        const missionBestTimes = {};
        let totalScore = 0;
        for (const mId of migrated.completedMissions) {
          const meta = MISSION_META[mId];
          if (!meta) continue;
          const maxScore = computeValidatedMissionScore({
            missionId: mId,
            difficulty: migrated.difficulty,
            companionMode: migrated.companionMode,
            elapsedSeconds: 8,
            livesRemaining: 3,
            cluesFound: meta.clues + 2,
            lanternsCollected: meta.lanterns,
            missionCoinsEarned: 240,
          })?.score || 1200;
          const rawScore = Number(rawGuest.missionBestScores?.[mId] ?? rawGuest.missionBestScores?.[String(mId)] ?? 0);
          const baselineScore = computeValidatedMissionScore({
            missionId: mId,
            difficulty: migrated.difficulty,
            companionMode: migrated.companionMode,
            elapsedSeconds: meta.parTimeSec,
            livesRemaining: 3,
            cluesFound: 0,
            lanternsCollected: meta.lanterns,
            missionCoinsEarned: 0,
          })?.score || meta.baseScore;
          const safeScore = Number.isFinite(rawScore) && rawScore > 0
            ? Math.min(maxScore, Math.round(rawScore))
            : baselineScore;
          missionBestScores[mId] = safeScore;
          totalScore += safeScore;

          const rawTime = Number(rawGuest.missionBestTimes?.[mId] ?? rawGuest.missionBestTimes?.[String(mId)] ?? 0);
          if (Number.isFinite(rawTime) && rawTime >= 8 && rawTime <= 3600) {
            missionBestTimes[mId] = Math.round(rawTime);
          }
        }

        const earnedGuestKeys = [];
        for (const achId of migrated.unlockedAchievements || []) {
          if (RESCUE_KEY_ACHIEVEMENTS[achId]) earnedGuestKeys.push(`ach:${achId}`);
        }
        for (const mId of migrated.completedMissions || []) {
          if (RESCUE_KEY_MILESTONES[mId]) earnedGuestKeys.push(`mission:${mId}`);
        }
        const uniqueClaimedKeys = Array.from(new Set(earnedGuestKeys));
        const usedKeysCount = (migrated.progress?.skippedObstacles || []).length;
        const legitimateRescueKeys = Math.max(0, uniqueClaimedKeys.length - usedKeysCount);

        initialSave = {
          ...initialSave,
          ...migrated,
          playerId: userId,
          coins: Math.min(2500, Math.max(0, migrated.coins || 0)),
          rescueKeys: legitimateRescueKeys,
          claimedRescueKeyRewards: uniqueClaimedKeys,
          totalScore,
          missionBestScores,
          missionBestTimes,
        };
      }
    }

    if (req.body?.companionMode === "solo") {
      initialSave.companionMode = "solo";
      initialSave.companionEnabled = false;
      initialSave.settings.companionMode = "solo";
      initialSave.settings.companionEnabled = false;
    } else if (req.body?.companionMode === "companion") {
      initialSave.companionMode = "companion";
      initialSave.companionEnabled = true;
      initialSave.settings.companionMode = "companion";
      initialSave.settings.companionEnabled = true;
    }

    userDoc.avatar = initialSave.avatar || defaultAvatarConfig();
    if (initialSave.totalScore > 0) {
      userDoc.totalScore = initialSave.totalScore;
    }
    await saveUserDoc(userDoc);
    if (initialSave.totalScore > 0) {
      const highestLevel = Math.max(
        1,
        ...(initialSave.completedMissions || []).map((m) => MISSION_META[m]?.levelId || 1)
      );
      await upsertLeaderboardEntry({
        scope: "global",
        periodKey: "all",
        userId,
        username: userDoc.username,
        score: initialSave.totalScore,
        missionsCleared: (initialSave.completedMissions || []).length,
        levelReached: highestLevel,
        companionMode: initialSave.companionMode || "companion",
        avatar: userDoc.avatar || initialSave.avatar,
        bestTimeSec:
          Object.values(initialSave.missionBestTimes || {}).reduce((a, b) => a + Number(b), 0) || null,
      });
      for (const mId of initialSave.completedMissions || []) {
        const score = initialSave.missionBestScores?.[mId] || 0;
        if (score > 0 && MISSION_META[mId]) {
          await upsertLeaderboardEntry({
            scope: "mission",
            periodKey: `m${mId}`,
            userId,
            username: userDoc.username,
            score,
            missionsCleared: initialSave.completedMissions.length,
            levelReached: MISSION_META[mId].levelId,
            companionMode: initialSave.companionMode || "companion",
            avatar: userDoc.avatar || initialSave.avatar,
            bestTimeSec: initialSave.missionBestTimes?.[mId] || null,
          });
        }
      }
    }

    await saveProgressDoc(initialSave);

    const token = signSessionToken(userDoc);
    setSessionCookie(res, req, token);

    return res.status(201).json({
      ok: true,
      token,
      user: toPublicUser(userDoc),
      save: initialSave,
      source: dbStatus,
    });
  } catch (err) {
    console.warn("[JurniPop] Register error:", err.message);
    return res.status(500).json({ error: "Could not make account. Please try again." });
  }
});

app.post("/api/auth/login", authRateLimiter, async (req, res) => {
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({ error: "Blocked from outside site." });
  }
  const username = sanitizeUsername(req.body?.username);
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!username || !password) {
    return res.status(400).json({ error: "Please enter both your name and password." });
  }

  try {
    const user = await findUserByUsername(username);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: "Wrong name or password." });
    }

    let save = await loadProgressDoc(user.userId);
    if (!save) {
      save = defaultSaveForUser(user.userId, "medium");
      await saveProgressDoc(save);
    }

    const token = signSessionToken(user);
    setSessionCookie(res, req, token);
    return res.json({
      ok: true,
      token,
      user: toPublicUser(user),
      save,
      source: dbStatus,
    });
  } catch (err) {
    console.warn("[JurniPop] Login error:", err.message);
    return res.status(500).json({ error: "Login failed." });
  }
});

app.post("/api/auth/logout", (req, res) => {
  if (req.authTokenPayload?.jti) {
    mem.revokedTokens.add(req.authTokenPayload.jti);
  }
  clearSessionCookie(res, req);
  return res.json({ ok: true });
});

app.get("/api/auth/me", readRateLimiter, async (req, res) => {
  if (!req.authUser) {
    return res.json({ authenticated: false, user: null, save: null, source: dbStatus });
  }
  let save = await loadProgressDoc(req.authUser.userId);
  if (!save) {
    save = defaultSaveForUser(req.authUser.userId);
    await saveProgressDoc(save);
  }
  return res.json({
    authenticated: true,
    user: toPublicUser(req.authUser),
    save,
    source: dbStatus,
  });
});

// ---------------------------------------------------------------------------
// API Routes: Player Progress (Ownership-Protected for Registered Accounts)
// ---------------------------------------------------------------------------
async function isRegisteredAccountId(playerId) {
  if (playerId.startsWith("u_")) return true;
  const user = await findUserById(playerId);
  return Boolean(user);
}

app.get("/api/progress/:playerId", readRateLimiter, async (req, res) => {
  const playerId = sanitizePlayerId(req.params.playerId);
  if (!playerId) return res.status(400).json({ error: "Invalid player ID." });

  const isAccount = await isRegisteredAccountId(playerId);
  if (isAccount && req.authUser?.userId !== playerId) {
    return res.status(req.authUser ? 403 : 401).json({ error: "Please log in to open your saved game." });
  }

  try {
    const record = await loadProgressDoc(playerId);
    if (!record) {
      if (!isAccount) {
        return res.json({ save: null, source: dbStatus });
      }
      return res.status(404).json({ error: "No saved game found for this player.", source: dbStatus });
    }
    return res.json({ save: record, source: dbStatus });
  } catch (err) {
    console.warn("[JurniPop] Error reading progress:", err.message);
    return res.status(503).json({ error: "Save storage is busy right now. Please try again.", source: "unavailable" });
  }
});

app.post("/api/progress/save", mutationRateLimiter, async (req, res) => {
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({ error: "Blocked from outside site." });
  }
  const rawId = sanitizePlayerId(req.body?.playerId);
  if (!rawId) return res.status(400).json({ error: "Could not read your save details." });

  const isAccount = await isRegisteredAccountId(rawId);
  if (isAccount && req.authUser?.userId !== rawId) {
    return res.status(req.authUser ? 403 : 401).json({ error: "Please log in before saving to this account." });
  }

  const existing = await loadProgressDoc(rawId);
  const payload = sanitizeSavePayload(req.body, existing, isAccount);
  if (!payload) return res.status(400).json({ error: "Could not read your save details." });

  try {
    await saveProgressDoc(payload);
    return res.json({ ok: true, save: payload, source: dbStatus });
  } catch (err) {
    console.warn("[JurniPop] Error saving progress:", err.message);
    return res.json({ ok: true, save: payload, source: "memory-fallback" });
  }
});

app.delete("/api/progress/:playerId", mutationRateLimiter, async (req, res) => {
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({ error: "Blocked from outside site." });
  }
  const playerId = sanitizePlayerId(req.params.playerId);
  if (!playerId) return res.status(400).json({ error: "Invalid player ID." });

  const isAccount = await isRegisteredAccountId(playerId);
  if (isAccount && req.authUser?.userId !== playerId) {
    return res.status(req.authUser ? 403 : 401).json({ error: "Please log in before resetting this save." });
  }

  try {
    await deleteProgressDoc(playerId);
    return res.json({ ok: true, source: dbStatus });
  } catch (err) {
    console.warn("[JurniPop] Error deleting progress:", err.message);
    return res.json({ ok: true, source: "memory-fallback" });
  }
});

// ---------------------------------------------------------------------------
// API Routes: Server-Validated Mission Completion, Leaderboards & Challenges
// ---------------------------------------------------------------------------
app.post("/api/missions/complete", mutationRateLimiter, async (req, res) => {
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({ error: "Blocked from outside site." });
  }
  const missionId = Number(req.body?.missionId);
  if (!Number.isInteger(missionId) || !MISSION_META[missionId]) {
    return res.status(400).json({ error: "Invalid mission number." });
  }

  const difficulty = VALID_DIFFICULTIES.has(req.body?.difficulty) ? req.body.difficulty : "medium";
  const companionMode = req.body?.companionMode === "solo" ? "solo" : "companion";

  const user = req.authUser;
  const userId = user?.userId || null;
  let save = user ? (await loadProgressDoc(userId)) || defaultSaveForUser(userId, difficulty) : null;

  const expectedMaxLives = computeMaxLivesForSave({
    levelId: MISSION_META[missionId].levelId,
    completedMissions: Array.from(
      new Set([
        ...(save?.completedMissions || []),
        ...(Array.isArray(req.body?.completedMissions) ? req.body.completedMissions : []),
        missionId,
      ])
    ),
    freeRoamFestival: Boolean(
      save?.freeRoamFestival || req.body?.freeRoamFestival || missionId >= 18
    ),
    unlockedAchievements: [
      ...(save?.unlockedAchievements || []),
      ...(Array.isArray(req.body?.unlockedAchievements) ? req.body.unlockedAchievements : []),
    ],
    claimedAchievementRewards: [
      ...(save?.claimedAchievementRewards || []),
      ...(Array.isArray(req.body?.claimedAchievementRewards) ? req.body.claimedAchievementRewards : []),
    ],
  });
  const validated = computeValidatedMissionScore({
    missionId,
    difficulty,
    companionMode,
    elapsedSeconds: req.body?.elapsedSeconds,
    livesRemaining: req.body?.livesRemaining,
    maxLives: expectedMaxLives,
    cluesFound: req.body?.cluesFound,
    lanternsCollected: req.body?.lanternsCollected,
    missionCoinsEarned: req.body?.missionCoinsEarned,
  });
  if (!validated) return res.status(400).json({ error: "Could not verify mission finish details." });

  // Guests receive validated score calculation for summary modal, without writing to account leaderboards
  if (!user) {
    return res.json({
      ok: true,
      validated,
      rankedSaved: false,
      completedChallenges: [],
      message: "Sign in to save your score on Top Players.",
    });
  }

  const completedSet = new Set(save.completedMissions || []);
  const isFirstClear = !completedSet.has(missionId);
  completedSet.add(missionId);

  const prevBestScore = Number(save.missionBestScores?.[missionId] || 0);
  const nextBestScore = Math.max(prevBestScore, validated.score);
  const prevBestTime = Number(save.missionBestTimes?.[missionId] || 0);
  const nextBestTime =
    prevBestTime > 0 ? Math.min(prevBestTime, validated.elapsedSeconds) : validated.elapsedSeconds;

  const rewardHistory = [...(save.rewardHistory || [])];
  let bonusCoinsAwarded = 0;
  const firstClearRewardId = `server_first_clear_m${missionId}`;
  if (isFirstClear && !rewardHistory.some((r) => r.id === firstClearRewardId)) {
    const firstClearCoins = 25;
    bonusCoinsAwarded += firstClearCoins;
    rewardHistory.push({
      id: firstClearRewardId,
      title: `${MISSION_META[missionId].title} First Clear`,
      coins: firstClearCoins,
      missionId,
    });
  }

  // Evaluate Daily & Weekly Challenges server-side
  const dayKey = getDayKey();
  const { weekKey } = getWeekWindow();
  const challengeDocs = await getChallengeMapForUser(userId, dayKey, weekKey);
  const completedChallengesNow = [];
  let challengeScoreDelta = 0;

  for (const ch of CHALLENGES_CATALOG) {
    const pk = ch.period === "daily" ? dayKey : weekKey;
    const existingCh = challengeDocs.get(`${pk}:${ch.id}`) || {
      userId,
      challengeId: ch.id,
      period: ch.period,
      periodKey: pk,
      progress: 0,
      completed: false,
      rewardClaimed: false,
      updatedAt: new Date().toISOString(),
    };

    if (existingCh.completed && existingCh.rewardClaimed) continue;

    let qualified = false;
    if (ch.id === "daily_speed_explorer" && validated.elapsedSeconds <= 180) qualified = true;
    if (ch.id === "daily_sharp_detective" && validated.cluesFound >= 2) qualified = true;
    if (ch.id === "daily_coin_hunter" && validated.validatedMissionCoins >= 30) qualified = true;
    if (
      ch.id === "weekly_unspotted_hero" &&
      (req.body?.noDamageTaken === true || validated.livesRemaining >= expectedMaxLives)
    ) {
      qualified = true;
    }
    if (ch.id === "weekly_master_explorer") qualified = true;

    if (!qualified) continue;

    const nextProg = Math.min(ch.target, (existingCh.progress || 0) + 1);
    const nowComplete = nextProg >= ch.target;
    const updatedCh = {
      ...existingCh,
      progress: nextProg,
      completed: nowComplete,
      rewardClaimed: nowComplete,
      updatedAt: new Date().toISOString(),
    };
    await saveChallengeDoc(updatedCh);

    if (nowComplete && !existingCh.rewardClaimed) {
      bonusCoinsAwarded += ch.rewardCoins;
      challengeScoreDelta += ch.rewardScore;
      completedChallengesNow.push({
        id: ch.id,
        title: ch.title,
        rewardCoins: ch.rewardCoins,
        rewardScore: ch.rewardScore,
      });
    }
  }

  const missionBestScores = { ...(save.missionBestScores || {}), [missionId]: nextBestScore };
  const missionBestTimes = { ...(save.missionBestTimes || {}), [missionId]: nextBestTime };
  const sumMissionBests = Object.values(missionBestScores).reduce((acc, v) => acc + (Number(v) || 0), 0);
  const nextTotalScore = Math.max(
    save.totalScore || 0,
    sumMissionBests + (save.challengeScoreBonus || 0) + challengeScoreDelta
  );
  const nextChallengeBonus = (save.challengeScoreBonus || 0) + challengeScoreDelta;

  const missionCoinsCredited = { ...(save.missionCoinsCredited || {}) };
  const prevMissionCredited = Number(missionCoinsCredited[missionId] || 0);
  const nextMissionCredited = Math.max(prevMissionCredited, validated.validatedMissionCoins);
  missionCoinsCredited[missionId] = nextMissionCredited;
  const missionCoinDelta = Math.max(0, nextMissionCredited - prevMissionCredited);

  const claimedCoinsRaw = Number(req.body?.coins);
  const maxAllowedCoins = (save.coins || 0) + missionCoinDelta;
  const syncedCoinsBeforeBonus = Number.isFinite(claimedCoinsRaw)
    ? Math.max(save.coins || 0, Math.min(maxAllowedCoins, Math.round(claimedCoinsRaw)))
    : maxAllowedCoins;
  const nextCoins = Math.min(99999, syncedCoinsBeforeBonus + bonusCoinsAwarded);
  const nextMission = missionId < 18 ? missionId + 1 : 18;
  const nextLevel = MISSION_META[nextMission].levelId;

  const mergedCollectedCoins = sanitizeStringArray([...(save.collectedCoins || []), ...(req.body?.collectedCoins || [])], 512);
  const mergedClues = sanitizeStringArray([...(save.collectedClues || []), ...(req.body?.collectedClues || [])], 64);
  const mergedFragments = sanitizeStringArray([...(save.collectedFragments || []), ...(req.body?.collectedFragments || [])], 64);
  const mergedLanterns = sanitizeStringArray([...(save.recoveredLanterns || []), ...(req.body?.recoveredLanterns || [])], 36);
  const mergedKeys = sanitizeStringArray([...(save.inventoryKeys || ["key_cottage_porch"]), ...(req.body?.inventoryKeys || [])], 32);
  const mergedOpenedDoors = sanitizeStringArray([...(save.openedDoors || []), ...(req.body?.openedDoors || [])], 64);
  const mergedUpgrades = sanitizeStringArray([...(save.unlockedUpgrades || []), ...(req.body?.unlockedUpgrades || [])], 24);
  const mergedAchievements = sanitizeStringArray([...(save.unlockedAchievements || []), ...(req.body?.unlockedAchievements || [])], 48);
  const mergedClaimedRewards = sanitizeStringArray(
    [...(save.claimedAchievementRewards || []), ...(req.body?.claimedAchievementRewards || [])],
    48
  );
  const mergedOptional = sanitizeStringArray([...(save.completedOptionalChallenges || []), ...(req.body?.completedOptionalChallenges || [])], 48);
  const mergedShortcuts = sanitizeStringArray([...(save.unlockedShortcuts || []), ...(req.body?.unlockedShortcuts || [])], 48);
  const mergedSkippedObstacles = sanitizeStringArray(
    [...(save.progress?.skippedObstacles || []), ...(req.body?.skippedObstacles || [])],
    64
  );
  const mergedRevealedSecrets = sanitizeStringArray(
    [...(save.progress?.revealedSecrets || []), ...(req.body?.revealedSecrets || [])],
    48
  );
  const mergedCollectedMissionItems = sanitizeStringArray(
    [...(save.progress?.collectedMissionItems || []), ...(req.body?.collectedMissionItems || [])],
    48
  );
  const mergedCompletedObjectives = sanitizeStringArray(
    [...(save.progress?.completedObjectives || []), ...(req.body?.completedObjectives || [])],
    96
  );
  const mergedSwitchesSolved = sanitizeStringArray(
    [...(save.progress?.switchesSolved || []), ...(req.body?.switchesSolved || [])],
    64
  );

  // Idempotent Rescue Key awards for Land Milestones (M3, M6, M9, M12, M15) and Achievements
  const claimedRescueSet = new Set(save.claimedRescueKeyRewards || []);
  let rescueKeyAwarded = 0;
  const milestoneDef = RESCUE_KEY_MILESTONES[missionId];
  if (milestoneDef && !claimedRescueSet.has(`mission:${missionId}`)) {
    claimedRescueSet.add(`mission:${missionId}`);
    rescueKeyAwarded += milestoneDef.keys || 1;
  }
  for (const achId of mergedAchievements) {
    const achKeyDef = RESCUE_KEY_ACHIEVEMENTS[achId];
    if (achKeyDef && !claimedRescueSet.has(`ach:${achId}`)) {
      claimedRescueSet.add(`ach:${achId}`);
      rescueKeyAwarded += achKeyDef.keys || 1;
    }
  }
  const nextRescueKeys = Math.min(99, (save.rescueKeys || 0) + rescueKeyAwarded);

  const discoveredRegions = sanitizeNumberArray(
    [...(save.discoveredRegions || [1]), ...(req.body?.discoveredRegions || []), MISSION_META[missionId].levelId, nextLevel],
    VALID_LEVEL_IDS
  );
  const freeRoamFestival = Boolean(save.freeRoamFestival || save.campaignCompleted || missionId >= 18);
  const companionEnabled = companionMode !== "solo";

  save = {
    ...save,
    saveVersion: 2,
    difficulty,
    companionMode,
    companionEnabled,
    settings: {
      ...(save.settings || {}),
      companionMode,
      companionEnabled,
    },
    currentMission: nextMission,
    currentLevel: nextLevel,
    completedMissions: Array.from(completedSet).sort((a, b) => a - b),
    completedOptionalChallenges: mergedOptional,
    discoveredRegions,
    unlockedShortcuts: mergedShortcuts,
    freeRoamFestival,
    campaignCompleted: save.campaignCompleted || missionId >= 18,
    coins: nextCoins,
    missionCoinsCredited,
    collectedCoins: mergedCollectedCoins,
    collectedClues: mergedClues,
    collectedFragments: mergedFragments,
    recoveredLanterns: mergedLanterns,
    inventoryKeys: mergedKeys,
    openedDoors: mergedOpenedDoors,
    unlockedUpgrades: mergedUpgrades,
    unlockedAchievements: mergedAchievements,
    claimedAchievementRewards: mergedClaimedRewards,
    rescueKeys: nextRescueKeys,
    claimedRescueKeyRewards: Array.from(claimedRescueSet),
    progress: {
      ...(save.progress || {}),
      switchesSolved: mergedSwitchesSolved,
      completedObjectives: mergedCompletedObjectives,
      skippedObstacles: mergedSkippedObstacles,
      revealedSecrets: mergedRevealedSecrets,
      collectedMissionItems: mergedCollectedMissionItems,
    },
    totalScore: nextTotalScore,
    challengeScoreBonus: nextChallengeBonus,
    missionBestScores,
    missionBestTimes,
    rewardHistory: rewardHistory.slice(-64),
    updatedAt: new Date().toISOString(),
  };
  await saveProgressDoc(save);

  user.totalScore = nextTotalScore;
  await saveUserDoc(user);

  const scoreRun = {
    runId: crypto.randomBytes(8).toString("hex"),
    userId,
    username: user.username,
    ...validated,
    createdAt: new Date().toISOString(),
  };
  mem.scores.push(scoreRun);
  if (cols) await cols.scores.insertOne(scoreRun);

  const highestLevel = Math.max(1, ...save.completedMissions.map((m) => MISSION_META[m]?.levelId || 1));

  // Update Global, Weekly & Per-Mission Leaderboards
  await upsertLeaderboardEntry({
    scope: "global",
    periodKey: "all",
    userId,
    username: user.username,
    score: nextTotalScore,
    missionsCleared: save.completedMissions.length,
    levelReached: highestLevel,
    companionMode,
    avatar: user.avatar || save.avatar,
    bestTimeSec: Object.values(missionBestTimes).reduce((a, b) => a + Number(b), 0),
  });

  // Weekly leaderboard tracks best per-mission score this week + weekly challenge bonuses (prevents replay farming)
  const existingWeekly = cols
    ? await cols.leaderboard.findOne({ scope: "weekly", periodKey: weekKey, userId }, { projection: { _id: 0 } })
    : mem.leaderboard.get(`weekly:${weekKey}:${userId}`);
  const weeklyMissionScores = {
    ...(existingWeekly?.missionScores || {}),
    [missionId]: Math.max(Number(existingWeekly?.missionScores?.[missionId] || 0), validated.score),
  };
  const weeklyMissionSum = Object.values(weeklyMissionScores).reduce((acc, v) => acc + (Number(v) || 0), 0);
  const weeklyChallengeBonus = (existingWeekly?.challengeBonus || 0) + challengeScoreDelta;
  const weeklyScore = weeklyMissionSum + weeklyChallengeBonus;
  await upsertLeaderboardEntry({
    scope: "weekly",
    periodKey: weekKey,
    userId,
    username: user.username,
    score: weeklyScore,
    missionScores: weeklyMissionScores,
    challengeBonus: weeklyChallengeBonus,
    missionsCleared: save.completedMissions.length,
    levelReached: highestLevel,
    companionMode,
    avatar: user.avatar || save.avatar,
    bestTimeSec: validated.elapsedSeconds,
  });

  await upsertLeaderboardEntry({
    scope: "mission",
    periodKey: `m${missionId}`,
    userId,
    username: user.username,
    score: nextBestScore,
    missionsCleared: save.completedMissions.length,
    levelReached: MISSION_META[missionId].levelId,
    companionMode,
    avatar: user.avatar || save.avatar,
    bestTimeSec: nextBestTime,
  });

  return res.json({
    ok: true,
    rankedSaved: true,
    validated,
    scoreResult: validated,
    bonusCoinsAwarded,
    rescueKeyAwarded,
    rescueKeys: nextRescueKeys,
    completedChallenges: completedChallengesNow,
    newlyCompletedChallenges: completedChallengesNow,
    totalScore: nextTotalScore,
    save,
    source: dbStatus,
  });
});

app.get("/api/leaderboard", readRateLimiter, async (req, res) => {
  const type = ["global", "weekly", "mission"].includes(req.query.type) ? req.query.type : "global";
  const missionId = Number(req.query.missionId) || 1;
  const { weekKey, weekResetAt } = getWeekWindow();
  const periodKey = type === "global" ? "all" : type === "weekly" ? weekKey : `m${Math.max(1, Math.min(18, missionId))}`;

  try {
    const entries = await queryLeaderboard(type, periodKey, 25);
    const ranked = entries.map((e, idx) => ({
      rank: idx + 1,
      userId: e.userId,
      username: e.username,
      score: e.score,
      missionsCleared: e.missionsCleared || 0,
      levelReached: e.levelReached || 1,
      companionMode: e.companionMode || "companion",
      avatar: e.avatar || defaultAvatarConfig(),
      bestTimeSec: e.bestTimeSec || null,
      updatedAt: e.updatedAt,
    }));
    const myRank = req.authUser ? ranked.find((r) => r.userId === req.authUser.userId)?.rank || null : null;
    return res.json({
      type,
      periodKey,
      weekKey,
      weekResetAt,
      entries: ranked,
      myRank,
      source: dbStatus,
    });
  } catch (err) {
    console.warn("[JurniPop] Leaderboard error:", err.message);
    return res.status(500).json({ error: "Could not load Top Players." });
  }
});

app.get("/api/challenges", readRateLimiter, async (req, res) => {
  const dayKey = getDayKey();
  const { weekKey, weekResetAt } = getWeekWindow();
  const dailyResetAt = getNextDayResetIso();

  let userMap = new Map();
  if (req.authUser) {
    userMap = await getChallengeMapForUser(req.authUser.userId, dayKey, weekKey);
  }

  const challenges = CHALLENGES_CATALOG.map((ch) => {
    const pk = ch.period === "daily" ? dayKey : weekKey;
    const state = userMap.get(`${pk}:${ch.id}`);
    return {
      ...ch,
      periodKey: pk,
      progress: state?.progress || 0,
      completed: Boolean(state?.completed),
      rewardClaimed: Boolean(state?.rewardClaimed),
    };
  });

  return res.json({
    authenticated: Boolean(req.authUser),
    dayKey,
    dailyResetAt,
    weekKey,
    weekResetAt,
    challenges,
  });
});

app.get("/api/profile/stats", readRateLimiter, async (req, res) => {
  if (!req.authUser) {
    return res.status(401).json({ error: "Please log in to see your player profile." });
  }
  const user = req.authUser;
  const save = (await loadProgressDoc(user.userId)) || defaultSaveForUser(user.userId);
  const globalEntries = await queryLeaderboard("global", "all", 200);
  const globalRankIdx = globalEntries.findIndex((e) => e.userId === user.userId);

  return res.json({
    user: toPublicUser(user),
    globalRank: globalRankIdx >= 0 ? globalRankIdx + 1 : null,
    totalRankedPlayers: globalEntries.length,
    stats: {
      totalScore: save.totalScore || user.totalScore || 0,
      coins: save.coins || 0,
      completedMissions: save.completedMissions || [],
      lanternsRecovered: (save.recoveredLanterns || []).length,
      cluesCollected: (save.collectedClues || []).length,
      fragmentsCollected: (save.collectedFragments || []).length,
      unlockedAchievements: save.unlockedAchievements || [],
      claimedAchievementRewards: save.claimedAchievementRewards || [],
      rescueKeys: save.rescueKeys || 0,
      claimedRescueKeyRewards: save.claimedRescueKeyRewards || [],
      skippedObstaclesCount: (save.progress?.skippedObstacles || []).length,
      missionBestScores: save.missionBestScores || {},
      missionBestTimes: save.missionBestTimes || {},
      companionMode: save.companionMode || "companion",
      avatar: user.avatar || save.avatar || defaultAvatarConfig(),
      ownedCosmetics: save.ownedCosmetics || ["teal_traveler", "saffron_scholar", "ivory_trim", "none"],
    },
    source: dbStatus,
  });
});

// ---------------------------------------------------------------------------
// API Routes: Rescue Keys & Verified Optional Rewarded Ads
// ---------------------------------------------------------------------------
function isRewardedAdConfigured() {
  return Boolean(REWARDED_AD_PROVIDER && REWARDED_AD_SECRET);
}

app.get("/api/rewards/config", readRateLimiter, (_req, res) => {
  const adsEnabled = isRewardedAdConfigured();
  return res.json({
    adsEnabled,
    provider: adsEnabled ? REWARDED_AD_PROVIDER : null,
    status: adsEnabled ? "connected" : "not_connected",
    unavailableReason: adsEnabled
      ? ""
      : "Rewarded ads are not connected yet. Play missions or earn badges to collect Rescue Keys.",
  });
});

app.post("/api/rewards/claim-keys", mutationRateLimiter, async (req, res) => {
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({ error: "Blocked from outside site." });
  }
  if (!req.authUser) {
    return res.status(401).json({ error: "Sign in to sync Rescue Keys to your account." });
  }

  const kind = req.body?.kind === "mission" ? "mission" : "achievement";
  const rawId = typeof req.body?.rewardId === "string" ? req.body.rewardId.trim() : String(req.body?.rewardId || "");
  if (!rawId) return res.status(400).json({ error: "Missing reward id." });

  const save = (await loadProgressDoc(req.authUser.userId)) || defaultSaveForUser(req.authUser.userId);
  const claimed = new Set(save.claimedRescueKeyRewards || []);
  let awardKeys = 0;
  let claimKey = "";

  if (kind === "achievement") {
    const def = RESCUE_KEY_ACHIEVEMENTS[rawId];
    if (!def) return res.status(400).json({ error: "No Rescue Key reward for this badge." });
    if (!(save.unlockedAchievements || []).includes(rawId)) {
      return res.status(400).json({ error: "Unlock this badge first." });
    }
    claimKey = `ach:${rawId}`;
    if (!claimed.has(claimKey)) awardKeys = def.keys || 1;
  } else {
    const mId = Number(rawId);
    const def = RESCUE_KEY_MILESTONES[mId];
    if (!def) return res.status(400).json({ error: "No Rescue Key reward for this milestone." });
    if (!(save.completedMissions || []).includes(mId)) {
      return res.status(400).json({ error: "Complete this mission first." });
    }
    claimKey = `mission:${mId}`;
    if (!claimed.has(claimKey)) awardKeys = def.keys || 1;
  }

  if (awardKeys > 0) {
    claimed.add(claimKey);
    const nextSave = {
      ...save,
      rescueKeys: Math.min(99, (save.rescueKeys || 0) + awardKeys),
      claimedRescueKeyRewards: Array.from(claimed),
      updatedAt: new Date().toISOString(),
    };
    await saveProgressDoc(nextSave);
    return res.json({
      ok: true,
      awarded: awardKeys,
      rescueKeys: nextSave.rescueKeys,
      claimedRescueKeyRewards: nextSave.claimedRescueKeyRewards,
      save: nextSave,
    });
  }

  return res.json({
    ok: true,
    awarded: 0,
    alreadyClaimed: true,
    rescueKeys: save.rescueKeys || 0,
    claimedRescueKeyRewards: Array.from(claimed),
  });
});

app.post("/api/rewards/use-rescue-key", mutationRateLimiter, async (req, res) => {
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({ error: "Blocked from outside site." });
  }
  if (!req.authUser) {
    return res.status(401).json({ error: "Sign in to spend account Rescue Keys on server." });
  }

  const missionId = Number(req.body?.missionId);
  const obstacleId = typeof req.body?.obstacleId === "string" ? req.body.obstacleId.trim().slice(0, 64) : "";
  if (!Number.isInteger(missionId) || !VALID_MISSION_IDS.has(missionId) || !obstacleId) {
    return res.status(400).json({ error: "Invalid obstacle skip request." });
  }

  const save = (await loadProgressDoc(req.authUser.userId)) || defaultSaveForUser(req.authUser.userId);
  if ((save.rescueKeys || 0) < 1) {
    return res.status(400).json({ error: "You do not have any Rescue Keys right now." });
  }

  const skipKey = `${missionId}:${obstacleId}`;
  const skipped = new Set(save.progress?.skippedObstacles || []);
  skipped.add(skipKey);

  const nextSave = {
    ...save,
    rescueKeys: Math.max(0, (save.rescueKeys || 0) - 1),
    progress: {
      ...(save.progress || {}),
      skippedObstacles: Array.from(skipped),
    },
    updatedAt: new Date().toISOString(),
  };
  await saveProgressDoc(nextSave);
  return res.json({
    ok: true,
    rescueKeys: nextSave.rescueKeys,
    skippedObstacles: nextSave.progress.skippedObstacles,
    save: nextSave,
  });
});

app.post("/api/rewards/ad-complete", mutationRateLimiter, async (req, res) => {
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({ error: "Blocked from outside site." });
  }
  if (!isRewardedAdConfigured()) {
    return res.status(503).json({
      error: "Rewarded ads are not connected on this server.",
      adsEnabled: false,
    });
  }

  const rewardChoice = typeof req.body?.rewardChoice === "string" ? req.body.rewardChoice.trim() : "";
  if (!["rescue_key", "extra_heart", "hint_boost", "bonus_coins"].includes(rewardChoice)) {
    return res.status(400).json({ error: "Please pick one of the 4 bonus rewards first." });
  }

  const claimId = typeof req.body?.claimId === "string" ? req.body.claimId.trim() : "";
  const timestamp = Number(req.body?.timestamp);
  const signature = typeof req.body?.signature === "string" ? req.body.signature.trim() : "";
  if (!claimId || !Number.isFinite(timestamp) || !signature) {
    return res.status(400).json({ error: "Missing verified ad completion proof." });
  }
  if (Math.abs(Date.now() - timestamp) > 5 * 60 * 1000) {
    return res.status(400).json({ error: "Ad reward proof expired." });
  }
  if (mem.claimedAdIds.has(claimId)) {
    return res.status(409).json({ error: "This ad reward was already claimed." });
  }

  const expectedSig = crypto
    .createHmac("sha256", REWARDED_AD_SECRET)
    .update(`${claimId}:${rewardChoice}:${timestamp}`)
    .digest("hex");
  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return res.status(403).json({ error: "Invalid ad completion signature." });
  }

  const missionId = Number(req.body?.missionId || 1);
  if (rewardChoice === "extra_heart") {
    const curLives = Number(req.body?.lives ?? 0);
    const maxLives = Math.min(6, Math.max(3, Number(req.body?.maxLives ?? 3)));
    if (curLives >= maxLives) {
      return res.status(400).json({ error: "Your hearts are already full!" });
    }
  }

  mem.claimedAdIds.add(claimId);

  let updatedSave = null;
  if (req.authUser) {
    const save = (await loadProgressDoc(req.authUser.userId)) || defaultSaveForUser(req.authUser.userId);
    const next = { ...save, updatedAt: new Date().toISOString() };
    if (rewardChoice === "rescue_key") {
      next.rescueKeys = Math.min(99, (save.rescueKeys || 0) + 1);
    } else if (rewardChoice === "bonus_coins") {
      next.coins = Math.min(99999, (save.coins || 0) + 40);
    } else if (rewardChoice === "hint_boost") {
      const boosts = new Set(save.hintBoosts || []);
      boosts.add(`m${missionId}`);
      next.hintBoosts = Array.from(boosts);
    }
    await saveProgressDoc(next);
    updatedSave = next;
  }

  return res.json({
    ok: true,
    rewardChoice,
    granted: {
      rescueKeysDelta: rewardChoice === "rescue_key" ? 1 : 0,
      heartsDelta: rewardChoice === "extra_heart" ? 1 : 0,
      coinsDelta: rewardChoice === "bonus_coins" ? 40 : 0,
      hintBoost: rewardChoice === "hint_boost",
    },
    save: updatedSave,
  });
});

app.post("/api/shop/unlock", mutationRateLimiter, async (req, res) => {
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({ error: "Blocked from outside site." });
  }
  if (!req.authUser) {
    return res.status(401).json({ error: "Please sign in to buy clothes with your coins." });
  }

  const itemId = typeof req.body?.itemId === "string" ? req.body.itemId.trim() : "";
  const allItems = [...AVATAR_CATALOG.outfits, ...AVATAR_CATALOG.trims, ...AVATAR_CATALOG.accessories];
  const item = allItems.find((x) => x.id === itemId);
  if (!item) return res.status(400).json({ error: "Item not found." });

  const save = (await loadProgressDoc(req.authUser.userId)) || defaultSaveForUser(req.authUser.userId);
  const ownedSet = new Set(save.ownedCosmetics || ["teal_traveler", "saffron_scholar", "ivory_trim", "none"]);

  if (ownedSet.has(item.id)) {
    return res.json({ ok: true, alreadyOwned: true, save });
  }
  if ((save.coins || 0) < item.cost) {
    return res.status(400).json({ error: `You need ${item.cost} Gold Coins to buy ${item.name}.` });
  }

  ownedSet.add(item.id);
  const nextSave = {
    ...save,
    coins: (save.coins || 0) - item.cost,
    ownedCosmetics: Array.from(ownedSet),
    updatedAt: new Date().toISOString(),
  };
  await saveProgressDoc(nextSave);
  return res.json({ ok: true, save: nextSave, unlocked: item });
});

app.post("/api/avatar/equip", mutationRateLimiter, async (req, res) => {
  if (!isSameOriginRequest(req)) {
    return res.status(403).json({ error: "Blocked from outside site." });
  }
  if (!req.authUser) {
    return res.status(401).json({ error: "Please sign in to save your player look." });
  }
  const save = (await loadProgressDoc(req.authUser.userId)) || defaultSaveForUser(req.authUser.userId);
  const ownedSet = new Set(save.ownedCosmetics || ["teal_traveler", "saffron_scholar", "ivory_trim", "none"]);
  const nextAvatar = sanitizeAvatarConfig(req.body?.avatar, ownedSet);

  const nextSave = {
    ...save,
    avatar: nextAvatar,
    updatedAt: new Date().toISOString(),
  };
  await saveProgressDoc(nextSave);

  req.authUser.avatar = nextAvatar;
  await saveUserDoc(req.authUser);

  // Sync live to any active hub socket belonging to this player
  for (const [sockId, p] of hubPlayersBySocket.entries()) {
    if (p.userId === req.authUser.userId) {
      p.avatar = nextAvatar;
      io?.to(hubRoomKey(p.roomId)).emit("hub:player_avatar", {
        userId: p.userId,
        avatar: nextAvatar,
        socketId: sockId,
      });
    }
  }

  return res.json({ ok: true, avatar: nextAvatar, save: nextSave });
});

// ---------------------------------------------------------------------------
// Socket.IO Real-Time Shared World Hub (Registered + Guest Explorers, Room Isolation, WebRTC Signaling)
// ---------------------------------------------------------------------------
let io = null;
const hubPlayersBySocket = new Map(); // socketId -> playerState
const DEFAULT_HUB_ROOM = "gulzar-plaza";
const PRESET_HUB_ROOMS = new Set(["gulzar-plaza", "river-pier", "snow-pass"]);

function sanitizeRoomId(raw) {
  if (typeof raw !== "string") return DEFAULT_HUB_ROOM;
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24);
  if (PRESET_HUB_ROOMS.has(cleaned)) return cleaned;
  if (/^[a-z0-9_-]{3,24}$/.test(cleaned)) return cleaned;
  return DEFAULT_HUB_ROOM;
}

function hubRoomKey(roomId) {
  return `hub:${sanitizeRoomId(roomId)}`;
}

function sanitizeGuestName(raw) {
  if (typeof raw !== "string") return "";
  const cleaned = raw.replace(/[^a-zA-Z0-9 _.-]/g, "").trim().slice(0, 20);
  return cleaned.length >= 2 ? cleaned : "";
}

function getPublicHubPlayers(roomId = DEFAULT_HUB_ROOM) {
  const safeRoom = sanitizeRoomId(roomId);
  const deduped = new Map();
  for (const p of hubPlayersBySocket.values()) {
    if (p.roomId !== safeRoom) continue;
    deduped.set(p.userId, {
      userId: p.userId,
      username: p.username,
      isGuest: Boolean(p.isGuest),
      roomId: p.roomId,
      x: p.x,
      y: p.y,
      dir: p.dir,
      moving: Boolean(p.moving),
      jumping: Boolean(p.jumping),
      avatar: p.avatar,
      gesture: p.gesture || null,
      gestureAt: p.gestureAt || 0,
      micEnabled: Boolean(p.micEnabled),
      micMuted: Boolean(p.micMuted),
      deafened: Boolean(p.deafened),
      joinedAt: p.joinedAt,
    });
  }
  return Array.from(deduped.values());
}

function findSameRoomTargetSocketId(senderPlayer, targetUserId) {
  if (!senderPlayer || typeof targetUserId !== "string") return null;
  for (const [sockId, target] of hubPlayersBySocket.entries()) {
    if (target.userId === targetUserId && target.roomId === senderPlayer.roomId) {
      return sockId;
    }
  }
  return null;
}

function attachSocketServer(httpServer) {
  io = new SocketIOServer(httpServer, {
    path: "/socket.io",
    maxHttpBufferSize: 1e5,
    cors: {
      origin(origin, callback) {
        if (origin && ALLOWED_ORIGINS.has(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
    },
    allowRequest(req, callback) {
      const origin = req.headers.origin;
      if (origin && !isAllowedOrigin(req, origin)) {
        return callback("Origin not allowed", false);
      }
      return callback(null, true);
    },
  });

  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie);
      const token = socket.handshake.auth?.token || cookies[SESSION_COOKIE_NAME];
      const decoded = verifySessionToken(token);
      if (decoded) {
        const user = await findUserById(decoded.uid);
        if (user) {
          socket.data.user = { ...user, isGuest: false };
          return next();
        }
      }

      // Guest explorers are welcome in live multiplayer without impersonating registered userIds
      const rawGuestId = sanitizePlayerId(socket.handshake.auth?.guestId);
      const guestUserId =
        rawGuestId && rawGuestId.startsWith("guest_")
          ? rawGuestId
          : `guest_${crypto.randomBytes(4).toString("hex")}`;
      const guestName = sanitizeGuestName(socket.handshake.auth?.username) || `Explorer-${guestUserId.slice(-4).toUpperCase()}`;
      const guestAvatar = sanitizeAvatarConfig(socket.handshake.auth?.avatar);

      socket.data.user = {
        userId: guestUserId,
        username: guestName,
        avatar: guestAvatar,
        isGuest: true,
      };
      return next();
    } catch {
      return next(new Error("AUTH_ERROR"));
    }
  });

  io.on("connection", (socket) => {
    const user = socket.data.user;
    const initialRoom = sanitizeRoomId(socket.handshake.auth?.roomId);

    // Remove stale duplicate socket for same userId so player list remains clean
    for (const [oldId, existing] of hubPlayersBySocket.entries()) {
      if (existing.userId === user.userId) {
        hubPlayersBySocket.delete(oldId);
        io.to(hubRoomKey(existing.roomId)).emit("hub:player_left", {
          userId: existing.userId,
          username: existing.username,
          roomId: existing.roomId,
          count: getPublicHubPlayers(existing.roomId).length,
        });
        const oldSock = io.sockets.sockets.get(oldId);
        oldSock?.disconnect(true);
      }
    }

    const roomCount = getPublicHubPlayers(initialRoom).length;
    const spawnOffset = ((roomCount * 58) % 260) - 130;
    const playerState = {
      userId: user.userId,
      username: user.username,
      isGuest: Boolean(user.isGuest),
      roomId: initialRoom,
      x: 800 + spawnOffset,
      y: 635 + ((roomCount * 23) % 50),
      dir: "down",
      moving: false,
      jumping: false,
      avatar: user.avatar || defaultAvatarConfig(),
      gesture: null,
      gestureAt: 0,
      micEnabled: false,
      micMuted: false,
      deafened: false,
      joinedAt: Date.now(),
      lastMoveEmitAt: 0,
    };

    hubPlayersBySocket.set(socket.id, playerState);
    socket.join(hubRoomKey(initialRoom));

    // Send authoritative state snapshot to newly joined player & notify peers in same room
    socket.emit("hub:state", {
      selfUserId: user.userId,
      roomId: initialRoom,
      players: getPublicHubPlayers(initialRoom),
    });
    socket.to(hubRoomKey(initialRoom)).emit("hub:player_joined", {
      roomId: initialRoom,
      player: {
        userId: playerState.userId,
        username: playerState.username,
        isGuest: playerState.isGuest,
        roomId: playerState.roomId,
        x: playerState.x,
        y: playerState.y,
        dir: playerState.dir,
        moving: false,
        jumping: false,
        avatar: playerState.avatar,
        micEnabled: false,
        micMuted: false,
        deafened: false,
        joinedAt: playerState.joinedAt,
      },
      count: getPublicHubPlayers(initialRoom).length,
    });

    socket.on("hub:join_room", (payload) => {
      const p = hubPlayersBySocket.get(socket.id);
      if (!p) return;
      const nextRoom = sanitizeRoomId(payload?.roomId);
      if (nextRoom === p.roomId) {
        socket.emit("hub:state", {
          selfUserId: p.userId,
          roomId: p.roomId,
          players: getPublicHubPlayers(p.roomId),
        });
        return;
      }

      const prevRoom = p.roomId;
      socket.leave(hubRoomKey(prevRoom));
      p.roomId = nextRoom;
      const nextCount = getPublicHubPlayers(nextRoom).length;
      const offset = ((nextCount * 58) % 260) - 130;
      p.x = 800 + offset;
      p.y = 635 + ((nextCount * 23) % 50);
      p.dir = "down";
      p.moving = false;
      p.jumping = false;
      p.gesture = null;

      io.to(hubRoomKey(prevRoom)).emit("hub:player_left", {
        userId: p.userId,
        username: p.username,
        roomId: prevRoom,
        count: getPublicHubPlayers(prevRoom).length,
      });

      socket.join(hubRoomKey(nextRoom));
      socket.emit("hub:state", {
        selfUserId: p.userId,
        roomId: nextRoom,
        players: getPublicHubPlayers(nextRoom),
      });
      socket.to(hubRoomKey(nextRoom)).emit("hub:player_joined", {
        roomId: nextRoom,
        player: {
          userId: p.userId,
          username: p.username,
          isGuest: p.isGuest,
          roomId: nextRoom,
          x: p.x,
          y: p.y,
          dir: p.dir,
          moving: false,
          jumping: false,
          avatar: p.avatar,
          micEnabled: p.micEnabled,
          micMuted: p.micMuted,
          deafened: p.deafened,
          joinedAt: p.joinedAt,
        },
        count: getPublicHubPlayers(nextRoom).length,
      });
    });

    socket.on("hub:move", (payload) => {
      const p = hubPlayersBySocket.get(socket.id);
      if (!p || !payload || typeof payload !== "object") return;
      const now = Date.now();
      if (now - p.lastMoveEmitAt < 35) return;
      p.lastMoveEmitAt = now;

      const nx = Number(payload.x);
      const ny = Number(payload.y);
      if (!Number.isFinite(nx) || !Number.isFinite(ny)) return;

      p.x = Math.max(60, Math.min(1540, Math.round(nx)));
      p.y = Math.max(60, Math.min(1020, Math.round(ny)));
      p.dir = ["up", "down", "left", "right"].includes(payload.dir) ? payload.dir : "down";
      p.moving = Boolean(payload.moving);
      p.jumping = Boolean(payload.jumping);

      socket.to(hubRoomKey(p.roomId)).emit("hub:player_moved", {
        userId: p.userId,
        roomId: p.roomId,
        x: p.x,
        y: p.y,
        dir: p.dir,
        moving: p.moving,
        jumping: p.jumping,
      });
    });

    socket.on("hub:gesture", (payload) => {
      const p = hubPlayersBySocket.get(socket.id);
      if (!p || !payload || typeof payload !== "object") return;
      const validGestures = new Set(["wave", "greet", "celebrate"]);
      if (!validGestures.has(payload.gesture)) return;

      p.gesture = payload.gesture;
      p.gestureAt = Date.now();
      io.to(hubRoomKey(p.roomId)).emit("hub:player_gesture", {
        userId: p.userId,
        username: p.username,
        roomId: p.roomId,
        gesture: p.gesture,
        at: p.gestureAt,
      });
    });

    socket.on("hub:avatar_update", (payload) => {
      const p = hubPlayersBySocket.get(socket.id);
      if (!p || !payload) return;
      p.avatar = sanitizeAvatarConfig(payload);
      io.to(hubRoomKey(p.roomId)).emit("hub:player_avatar", {
        userId: p.userId,
        roomId: p.roomId,
        avatar: p.avatar,
      });
    });

    socket.on("hub:voice_status", (payload) => {
      const p = hubPlayersBySocket.get(socket.id);
      if (!p || !payload || typeof payload !== "object") return;
      p.micEnabled = Boolean(payload.micEnabled);
      p.micMuted = Boolean(payload.micMuted);
      p.deafened = Boolean(payload.deafened);
      io.to(hubRoomKey(p.roomId)).emit("hub:player_voice", {
        userId: p.userId,
        roomId: p.roomId,
        micEnabled: p.micEnabled,
        micMuted: p.micMuted,
        deafened: p.deafened,
      });
    });

    socket.on("hub:rtc_offer", (payload) => {
      const p = hubPlayersBySocket.get(socket.id);
      if (!p || !payload || typeof payload !== "object" || !payload.sdp) return;
      const targetSocketId = findSameRoomTargetSocketId(p, payload.targetUserId);
      if (!targetSocketId) return;
      io.to(targetSocketId).emit("hub:rtc_offer", {
        fromUserId: p.userId,
        roomId: p.roomId,
        sdp: payload.sdp,
      });
    });

    socket.on("hub:rtc_answer", (payload) => {
      const p = hubPlayersBySocket.get(socket.id);
      if (!p || !payload || typeof payload !== "object" || !payload.sdp) return;
      const targetSocketId = findSameRoomTargetSocketId(p, payload.targetUserId);
      if (!targetSocketId) return;
      io.to(targetSocketId).emit("hub:rtc_answer", {
        fromUserId: p.userId,
        roomId: p.roomId,
        sdp: payload.sdp,
      });
    });

    socket.on("hub:rtc_ice", (payload) => {
      const p = hubPlayersBySocket.get(socket.id);
      if (!p || !payload || typeof payload !== "object" || !payload.candidate) return;
      const targetSocketId = findSameRoomTargetSocketId(p, payload.targetUserId);
      if (!targetSocketId) return;
      io.to(targetSocketId).emit("hub:rtc_ice", {
        fromUserId: p.userId,
        roomId: p.roomId,
        candidate: payload.candidate,
      });
    });

    socket.on("disconnect", () => {
      const p = hubPlayersBySocket.get(socket.id);
      hubPlayersBySocket.delete(socket.id);
      if (p) {
        io.to(hubRoomKey(p.roomId)).emit("hub:player_left", {
          userId: p.userId,
          username: p.username,
          roomId: p.roomId,
          count: getPublicHubPlayers(p.roomId).length,
        });
      }
    });
  });
}

// ---------------------------------------------------------------------------
// HTTP + Vite Middleware Server Startup
// ---------------------------------------------------------------------------
async function startServer() {
  await initDatabase();
  const httpServer = http.createServer(app);
  attachSocketServer(httpServer);

  const distDir = path.join(__dirname, "dist");
  const distIndexPath = path.join(distDir, "index.html");
  const hasDistBuild = fs.existsSync(distIndexPath);
  const isDevMode = process.env.NODE_ENV === "development";

  const mountProductionStatic = () => {
    app.use(express.static(distDir));
    app.get("/{*path}", (req, res) => {
      if (req.path.startsWith("/api/")) {
        return res.status(404).json({ error: "API route not found." });
      }
      if (!fs.existsSync(distIndexPath)) {
        return res.status(503).send("Production build not found. Run npm run build first.");
      }
      return res.sendFile(distIndexPath);
    });
  };

  if (process.env.NODE_ENV === "production" || (!isDevMode && hasDistBuild)) {
    mountProductionStatic();
  } else {
    try {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          ws: { server: httpServer },
        },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } catch (err) {
      if (hasDistBuild) {
        console.warn("[JurniPop] Vite unavailable, serving dist build:", err?.message || err);
        mountProductionStatic();
      } else {
        throw err;
      }
    }
  }

  httpServer.listen(PORT, HOST, () => {
    console.info(`[JurniPop] Server listening at http://${HOST}:${PORT} (${dbStatus})`);
  });

  const shutdown = () => {
    httpServer.close(() => {
      if (mongoClient) {
        mongoClient.close().catch(() => {}).finally(() => process.exit(0));
      } else {
        process.exit(0);
      }
    });
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

startServer().catch((err) => {
  console.error("[JurniPop] Fatal startup error:", err);
  process.exit(1);
});

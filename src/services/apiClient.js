// Client API Helper for Auth, Server-Validated Scoring, Leaderboards, Challenges & Cosmetic Shop

let inMemoryAuthToken = "";

export function setAuthToken(token) {
  inMemoryAuthToken = typeof token === "string" ? token : "";
}

export function getAuthToken() {
  return inMemoryAuthToken;
}

export async function apiFetch(url, options = {}) {
  const headers = {
    ...(options.headers || {}),
  };
  if (inMemoryAuthToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${inMemoryAuthToken}`;
  }
  if (options.body && typeof options.body === "object" && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(url, {
    credentials: "include",
    ...options,
    headers,
    body:
      options.body && typeof options.body === "object" && !(options.body instanceof FormData)
        ? JSON.stringify(options.body)
        : options.body,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export async function registerAccount({
  username,
  password,
  email = "",
  companionMode = "companion",
  guestSave = null,
}) {
  const data = await apiFetch("/api/auth/register", {
    method: "POST",
    body: { username, password, email, companionMode, guestSave },
  });
  if (data.token) setAuthToken(data.token);
  return data;
}

export async function loginAccount({ username, password }) {
  const data = await apiFetch("/api/auth/login", {
    method: "POST",
    body: { username, password },
  });
  if (data.token) setAuthToken(data.token);
  return data;
}

export async function logoutAccount() {
  try {
    await apiFetch("/api/auth/logout", { method: "POST" });
  } finally {
    setAuthToken("");
  }
}

export async function fetchCurrentSession() {
  return apiFetch("/api/auth/me");
}

export async function submitValidatedMissionComplete(payload) {
  return apiFetch("/api/missions/complete", {
    method: "POST",
    body: payload,
  });
}

export async function fetchLeaderboard(type = "global", missionId = 1) {
  const qs = new URLSearchParams({ type, missionId: String(missionId) });
  return apiFetch(`/api/leaderboard?${qs.toString()}`);
}

export async function fetchChallenges() {
  return apiFetch("/api/challenges");
}

export async function fetchProfileStats() {
  return apiFetch("/api/profile/stats");
}

export async function unlockCosmeticItem(itemId) {
  return apiFetch("/api/shop/unlock", {
    method: "POST",
    body: { itemId },
  });
}

export async function equipAvatarConfig(avatar) {
  return apiFetch("/api/avatar/equip", {
    method: "POST",
    body: { avatar },
  });
}

export async function fetchRewardsConfig() {
  return apiFetch("/api/rewards/config");
}

export async function claimRescueKeyReward(payload) {
  return apiFetch("/api/rewards/claim-keys", {
    method: "POST",
    body: payload,
  });
}

export async function useRescueKeyOnServer(payload) {
  return apiFetch("/api/rewards/use-rescue-key", {
    method: "POST",
    body: payload,
  });
}

export async function completeRewardedAdBonus(payload) {
  return apiFetch("/api/rewards/ad-complete", {
    method: "POST",
    body: payload,
  });
}


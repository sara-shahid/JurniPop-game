import { useEffect, useState } from "react";
import { X, User, Award, Trophy, Coins, Lamp, Compass, LogOut, LogIn, Heart, KeyRound, Shirt } from "lucide-react";
import { ACHIEVEMENTS, ACHIEVEMENT_HEALTH_REWARDS, LANTERNS, MISSIONS } from "../data/gameData.js";
import { fetchProfileStats } from "../services/apiClient.js";

function fmtTime(sec) {
  if (!sec) return "--";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function ProfileStatsModal({
  currentUser,
  saveData,
  onOpenOutfitShop,
  onOpenAuth,
  onLogout,
  onClose,
}) {
  const [tab, setTab] = useState("stats"); // stats | achievements
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!currentUser) return;
    let cancelled = false;
    fetchProfileStats()
      .then((res) => {
        if (!cancelled) setStats(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const unlockedSet = new Set(saveData?.unlockedAchievements || []);
  const claimedSet = new Set(saveData?.claimedAchievementRewards || []);
  const bestScores = stats?.missionBestScores || saveData?.missionBestScores || {};
  const bestTimes = stats?.missionBestTimes || saveData?.missionBestTimes || {};
  const totalScore = stats?.totalScore ?? saveData?.totalScore ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141E30]/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="My Profile & Scores"
    >
      <div className="w-full max-w-3xl max-h-[92dvh] bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/75 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-[#141E30] text-[#F4EBDD] border-b border-[#E8B45B]/45">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-[#E8B45B]" />
            <h2 className="font-display text-lg sm:text-xl font-bold">
              My Profile &amp; Scores
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
            aria-label="Close Profile"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {/* Identity Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white/85 border border-[#1E3046]/25 p-4 shadow-sm">
            <div className="space-y-0.5 max-w-md">
              <p className="text-xs font-bold uppercase tracking-wider text-[#3E7180]">
                {currentUser ? "Saved Player" : "Guest Player"}
              </p>
              <h3 className="font-display text-2xl font-bold text-[#141E30]">
                {currentUser?.username || saveData?.playerId || "Player"}
              </h3>
              <p className="text-xs text-[#2A1E17]/75 mt-0.5">
                Play Style:{" "}
                <strong className="text-[#141E30]">
                  {saveData?.companionMode === "solo" ? "Play Alone (Solo)" : "With Miko"}
                </strong>
                {stats?.globalRank ? ` · Rank #${stats.globalRank}` : ""}
              </p>
              {!currentUser && (
                <p className="text-[11px] text-[#7D321B] pt-1 leading-relaxed">
                  Guest progress is saved only in this browser and can be lost if browser data is cleared.
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenOutfitShop && (
                <button
                  type="button"
                  onClick={onOpenOutfitShop}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E8B45B] text-[#141E30] text-xs font-bold hover:bg-[#DFC498] cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <Shirt className="w-3.5 h-3.5" />
                  <span>Outfit Shop</span>
                </button>
              )}
              {currentUser ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C56B4B] text-[#F4EBDD] text-xs font-bold hover:bg-[#a85437] cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#141E30] text-[#E8B45B] text-xs font-bold hover:bg-[#3E7180] hover:text-[#F4EBDD] cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Create Account / Sign In</span>
                </button>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("stats")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                tab === "stats"
                  ? "bg-[#141E30] text-[#E8B45B]"
                  : "bg-[#EAD4B0] text-[#141E30]/80 hover:bg-[#DFC498]"
              }`}
            >
              Scores &amp; Best Times
            </button>
            <button
              type="button"
              onClick={() => setTab("achievements")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                tab === "achievements"
                  ? "bg-[#141E30] text-[#E8B45B]"
                  : "bg-[#EAD4B0] text-[#141E30]/80 hover:bg-[#DFC498]"
              }`}
            >
              Badges ({unlockedSet.size}/{ACHIEVEMENTS.length})
            </button>
          </div>

          {tab === "stats" ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="rounded-xl bg-white/80 border border-[#1E3046]/20 p-3.5 text-center">
                  <Trophy className="w-4 h-4 text-[#E8B45B] mx-auto mb-1" />
                  <p className="text-xs text-[#3E7180] font-semibold">Total Score</p>
                  <p className="font-mono tabular-nums text-xl font-bold text-[#141E30]">
                    {totalScore.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-white/80 border border-[#1E3046]/20 p-3.5 text-center">
                  <Coins className="w-4 h-4 text-[#C56B4B] mx-auto mb-1" />
                  <p className="text-xs text-[#3E7180] font-semibold">Gold Coins</p>
                  <p className="font-mono tabular-nums text-xl font-bold text-[#141E30]">
                    {saveData?.coins || 0}
                  </p>
                </div>
                <div className="rounded-xl bg-white/80 border border-[#1E3046]/20 p-3.5 text-center">
                  <Lamp className="w-4 h-4 text-[#E8B45B] mx-auto mb-1" />
                  <p className="text-xs text-[#3E7180] font-semibold">Lamps</p>
                  <p className="font-mono tabular-nums text-xl font-bold text-[#141E30]">
                    {(saveData?.recoveredLanterns || []).length}/{LANTERNS.length}
                  </p>
                </div>
                <div className="rounded-xl bg-white/80 border border-[#1E3046]/20 p-3.5 text-center">
                  <KeyRound className="w-4 h-4 text-[#C56B4B] mx-auto mb-1" />
                  <p className="text-xs text-[#3E7180] font-semibold">Rescue Keys</p>
                  <p className="font-mono tabular-nums text-xl font-bold text-[#141E30]">
                    {stats?.rescueKeys ?? saveData?.rescueKeys ?? 0}
                  </p>
                </div>
                <div className="rounded-xl bg-white/80 border border-[#1E3046]/20 p-3.5 text-center">
                  <Compass className="w-4 h-4 text-[#3E7180] mx-auto mb-1" />
                  <p className="text-xs text-[#3E7180] font-semibold">Missions Done</p>
                  <p className="font-mono tabular-nums text-xl font-bold text-[#141E30]">
                    {(saveData?.completedMissions || []).length}/18
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <h4 className="font-display text-sm font-bold text-[#141E30]">
                  Best Scores &amp; Times
                </h4>
                <div className="grid sm:grid-cols-2 gap-3">
                  {MISSIONS.map((m) => {
                    const s = bestScores[String(m.id)] || bestScores[m.id] || 0;
                    const t = bestTimes[String(m.id)] || bestTimes[m.id] || 0;
                    return (
                      <div
                        key={m.id}
                        className="flex items-center justify-between rounded-xl bg-white/75 border border-[#1E3046]/18 px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#141E30]">
                            M{m.id}: {m.title}
                          </p>
                          <p className="text-[#3E7180]">Best Time: {fmtTime(t)}</p>
                        </div>
                        <span className="font-mono tabular-nums text-sm font-bold text-[#C56B4B]">
                          {s > 0 ? `${s} pts` : "--"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {ACHIEVEMENTS.map((a) => {
                const unlocked = unlockedSet.has(a.id);
                const rewardClaimed = claimedSet.has(a.id);
                const rewardLabel =
                  a.rewardText || ACHIEVEMENT_HEALTH_REWARDS[a.id]?.badgeLabel || "";
                return (
                  <div
                    key={a.id}
                    className={`rounded-xl p-4 border ${
                      unlocked
                        ? "bg-white border-[#E8B45B] shadow-sm"
                        : "bg-[#EAD4B0]/55 border-[#1E3046]/20 opacity-75"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="inline-flex items-center gap-1.5 font-bold text-sm text-[#141E30]">
                        <Award className={`w-4 h-4 ${unlocked ? "text-[#E8B45B]" : "text-[#3E7180]/60"}`} />
                        <span>{a.title}</span>
                      </span>
                      <span className={`text-[11px] font-bold ${unlocked ? "text-[#5E7347]" : "text-[#5C3D28]"}`}>
                        {unlocked ? (rewardClaimed ? "Won · Bonus Used" : "Won") : "Locked"}
                      </span>
                    </div>
                    <p className="text-xs text-[#2A1E17]/80">{a.description}</p>
                    {rewardLabel && (
                      <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#3E7180]">
                        <Heart className="w-3 h-3 fill-[#C56B4B] text-[#C56B4B] shrink-0" />
                        <span>Reward: {rewardLabel}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

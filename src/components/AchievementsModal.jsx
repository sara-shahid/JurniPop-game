import { X, Trophy, CheckCircle2, Lock, Heart } from "lucide-react";
import { ACHIEVEMENTS, ACHIEVEMENT_HEALTH_REWARDS } from "../data/gameData.js";

export default function AchievementsModal({
  unlockedAchievements = [],
  claimedAchievementRewards = [],
  onClose,
}) {
  const unlockedSet = new Set(unlockedAchievements);
  const claimedSet = new Set(claimedAchievementRewards);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F1610]/82 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Badges"
    >
      <div className="w-full max-w-3xl max-h-[86vh] bg-[#F4EBDD] text-[#2A1E17] border-2 border-[#A67C4B]/70 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#362419] text-[#F4EBDD] border-b border-[#E8B45B]/45">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-[#E8B45B]" />
            <h2 className="font-display text-xl font-bold">Badges</h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-mono tabular-nums text-xs sm:text-sm text-[#E8B45B]">
              {unlockedSet.size} / {ACHIEVEMENTS.length} Won
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#5C3D28] cursor-pointer"
              aria-label="Close Badges"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 grid sm:grid-cols-2 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedSet.has(ach.id);
            const rewardClaimed = claimedSet.has(ach.id);
            const rewardText =
              ach.rewardText || ACHIEVEMENT_HEALTH_REWARDS[ach.id]?.badgeLabel || "";
            return (
              <div
                key={ach.id}
                className={`rounded-xl p-4 border transition-colors ${
                  unlocked
                    ? "bg-white/80 border-[#5E7347]/50 shadow-sm"
                    : "bg-[#EAD4B0]/65 border-[#5C3D28]/20 opacity-85"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-display text-base font-bold text-[#2A1E17]">
                    {ach.title}
                  </span>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5E7347]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{rewardClaimed ? "Won · Bonus Used" : "Won"}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5C3D28]/65">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Locked</span>
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-[#C56B4B] mb-1.5">{ach.sector}</p>
                <p className="text-sm text-[#2A1E17]/80 leading-snug">{ach.description}</p>
                {rewardText && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#3E7180]">
                    <Heart className="w-3.5 h-3.5 fill-[#C56B4B] text-[#C56B4B] shrink-0" />
                    <span>Reward: {rewardText}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

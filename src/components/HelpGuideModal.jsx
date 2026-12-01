import { useState } from "react";
import {
  X,
  HelpCircle,
  Lightbulb,
  MapPin,
  CheckCircle2,
  KeyRound,
  Tv,
  AlertCircle,
  Heart,
  Coins,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import { REWARDED_AD_REWARDS } from "../data/gameData.js";

const REWARD_ICONS = {
  rescue_key: KeyRound,
  extra_heart: Heart,
  hint_boost: Lightbulb,
  bonus_coins: Coins,
};

export default function HelpGuideModal({
  guidance,
  rewardsConfig,
  busy = false,
  errorMessage = "",
  statusMessage = "",
  onRevealHintTier,
  onUseRescueKey,
  onRequestAdReward,
  onClose,
}) {
  const [revealedTier, setRevealedTier] = useState(() =>
    Math.max(1, Number(guidance?.hintTierUnlocked || 0))
  );
  const [confirmSkipOpen, setConfirmSkipOpen] = useState(false);
  const [selectedReward, setSelectedReward] = useState("rescue_key");

  if (!guidance) return null;

  const activeTier = Math.max(revealedTier, Number(guidance.hintTierUnlocked || 0));
  const rescueKeys = Number(guidance.rescueKeys || 0);
  const obstacle = guidance.rescueObstacle || {};
  const adsEnabled = Boolean(rewardsConfig?.adsEnabled);
  const heartsFull = (guidance.lives ?? 3) >= (guidance.maxLives ?? 3);

  const handleRevealTier = (tier) => {
    const next = Math.max(activeTier, tier);
    setRevealedTier(next);
    onRevealHintTier?.(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141E30]/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Help Me and Mission Guide"
    >
      <div className="w-full max-w-2xl max-h-[92dvh] bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 bg-[#141E30] text-[#F4EBDD] border-b border-[#E8B45B]/45">
          <div className="flex items-center gap-2.5 min-w-0">
            <HelpCircle className="w-5 h-5 text-[#E8B45B] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold truncate">
                Help Me · Mission {guidance.missionId}
              </h2>
              <p className="text-[11px] text-[#DFC498] truncate">
                {guidance.missionTitle || `Mission ${guidance.missionId}`} · Step {guidance.stepIndex} of {guidance.totalSteps}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#1E3046] border border-[#E8B45B]/45 px-2.5 py-1 text-xs font-mono font-bold text-[#FFE59E]">
              <KeyRound className="w-3.5 h-3.5 text-[#E8B45B]" />
              <span>{rescueKeys}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
              aria-label="Close Help Guide"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {/* Current Step Banner */}
          <div className="rounded-xl bg-[#141E30] text-[#F4EBDD] border border-[#E8B45B]/55 p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E8B45B]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>What To Do Now</span>
              </span>
              <span className="text-[11px] font-mono text-[#8FB7A6]">
                Hints are free · 0 score penalty
              </span>
            </div>
            <p className="text-sm sm:text-base font-bold text-[#FFE59E] leading-snug">
              {guidance.currentObjective}
            </p>
            {guidance.target?.label && (
              <p className="inline-flex items-center gap-1 text-xs text-[#DFC498]">
                <MapPin className="w-3.5 h-3.5 text-[#E8B45B] shrink-0" />
                <span>Target on map: {guidance.target.label}</span>
              </p>
            )}
          </div>

          {(errorMessage || statusMessage) && (
            <div
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold border flex items-center gap-2 ${
                errorMessage
                  ? "bg-[#C56B4B]/15 border-[#C56B4B] text-[#7D321B]"
                  : "bg-[#5E7347]/15 border-[#5E7347] text-[#2F5D46]"
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage || statusMessage}</span>
            </div>
          )}

          {/* 3 Levels of Hints */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#141E30] flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-[#C56B4B]" />
                <span>Step-by-Step Hints</span>
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleRevealTier(1)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                    activeTier >= 1
                      ? "bg-[#141E30] text-[#E8B45B] border-[#141E30]"
                      : "bg-white text-[#141E30] border-[#1E3046]/25 hover:bg-[#EAD4B0]"
                  }`}
                >
                  1. Small Clue
                </button>
                <button
                  type="button"
                  onClick={() => handleRevealTier(2)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                    activeTier >= 2
                      ? "bg-[#3E7180] text-[#F4EBDD] border-[#3E7180]"
                      : "bg-white text-[#141E30] border-[#1E3046]/25 hover:bg-[#EAD4B0]"
                  }`}
                >
                  2. Clear Direction
                </button>
                <button
                  type="button"
                  onClick={() => handleRevealTier(3)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                    activeTier >= 3
                      ? "bg-[#C56B4B] text-[#F4EBDD] border-[#C56B4B]"
                      : "bg-white text-[#141E30] border-[#1E3046]/25 hover:bg-[#EAD4B0]"
                  }`}
                >
                  3. Full Solution
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {/* Hint 1 */}
              <div className="rounded-xl bg-white/85 border border-[#1E3046]/20 p-3.5 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C3D28]">
                  Hint 1 · Small Clue
                </p>
                <p className="text-xs sm:text-sm text-[#141E30] leading-relaxed">
                  {guidance.hint1}
                </p>
              </div>

              {/* Hint 2 */}
              {activeTier >= 2 ? (
                <div className="rounded-xl bg-[#3E7180]/12 border border-[#3E7180]/45 p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#3E7180]">
                      Hint 2 · Clear Direction
                    </p>
                    <span className="text-[11px] font-bold text-[#2F5D46]">
                      Map Highlight ON
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#141E30] leading-relaxed">
                    {guidance.hint2}
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleRevealTier(2)}
                  className="w-full rounded-xl border border-dashed border-[#3E7180]/55 bg-white/55 hover:bg-[#3E7180]/10 px-4 py-2.5 text-xs font-bold text-[#3E7180] cursor-pointer text-left flex items-center justify-between"
                >
                  <span>Need a clearer direction? Show Hint 2 &amp; highlight spot on map</span>
                  <span>Show Hint 2</span>
                </button>
              )}

              {/* Hint 3 */}
              {activeTier >= 3 ? (
                <div className="rounded-xl bg-[#EAD4B0]/85 border border-[#C56B4B]/55 p-3.5 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A241E]">
                    Hint 3 · Full Solution
                  </p>
                  <p className="text-xs sm:text-sm text-[#141E30] font-medium leading-relaxed">
                    {guidance.hint3}
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleRevealTier(3)}
                  className="w-full rounded-xl border border-dashed border-[#C56B4B]/55 bg-white/55 hover:bg-[#C56B4B]/10 px-4 py-2.5 text-xs font-bold text-[#8A241E] cursor-pointer text-left flex items-center justify-between"
                >
                  <span>Still stuck? Show Hint 3 (exact step-by-step answer)</span>
                  <span>Show Hint 3</span>
                </button>
              )}
            </div>
          </section>

          {/* Rescue Key Section */}
          <section className="rounded-xl bg-white/90 border border-[#E8B45B]/75 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#C56B4B]" />
                <h3 className="font-display text-base font-bold text-[#141E30]">
                  Rescue Key
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-[#5C3D28]">
                Keys Owned: {rescueKeys}
              </span>
            </div>

            <p className="text-xs text-[#2A1E17]/80 leading-relaxed">
              A Rescue Key lets you skip one hard step and move right to the next step. Earn Rescue Keys by clearing lands (Missions 3, 6, 9, 12, 15) and earning adventure badges.
            </p>

            {obstacle.canSkip ? (
              !confirmSkipOpen ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#EAD4B0]/55 border border-[#A67C4B]/40 p-3">
                  <div className="text-xs">
                    <span className="block font-semibold text-[#5C3D28]">Current Obstacle</span>
                    <strong className="text-sm text-[#141E30]">{obstacle.label}</strong>
                  </div>
                  <button
                    type="button"
                    disabled={busy || rescueKeys < 1}
                    onClick={() => setConfirmSkipOpen(true)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                      rescueKeys >= 1 && !busy
                        ? "bg-[#141E30] text-[#E8B45B] hover:bg-[#C56B4B] hover:text-[#F4EBDD] cursor-pointer"
                        : "bg-[#EAD4B0] text-[#5C3D28]/60 cursor-not-allowed"
                    }`}
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>{rescueKeys >= 1 ? "Use 1 Rescue Key" : "No Rescue Keys Left"}</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-lg bg-[#141E30] text-[#F4EBDD] border border-[#E8B45B] p-3.5 space-y-3">
                  <p className="text-xs sm:text-sm font-medium text-[#FFE59E]">
                    {obstacle.confirmMessage}
                  </p>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmSkipOpen(false)}
                      className="px-3 py-1.5 rounded-lg border border-[#F4EBDD]/30 text-xs font-semibold text-[#DFC498] hover:bg-[#1E3046] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        await onUseRescueKey?.(obstacle.id);
                        setConfirmSkipOpen(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#E8B45B] text-[#141E30] text-xs font-bold hover:bg-[#F4EBDD] cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Yes, Skip This Step</span>
                    </button>
                  </div>
                </div>
              )
            ) : (
              <div className="rounded-lg bg-[#EAD4B0]/55 border border-[#A67C4B]/40 p-3 flex items-start gap-2 text-xs text-[#5C3D28]">
                <ShieldAlert className="w-4 h-4 text-[#C56B4B] shrink-0 mt-0.5" />
                <span>{obstacle.blockedReason || "This step cannot be skipped with a Rescue Key."}</span>
              </div>
            )}
          </section>

          {/* Optional Bonus Rewards (Watch Ad for Reward) */}
          <section className="rounded-xl bg-white/90 border border-[#1E3046]/25 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Tv className="w-4 h-4 text-[#3E7180]" />
                <h3 className="font-display text-base font-bold text-[#141E30]">
                  Optional Bonus Rewards
                </h3>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  adsEnabled
                    ? "bg-[#5E7347]/20 text-[#2F5D46]"
                    : "bg-[#C56B4B]/15 text-[#8A241E]"
                }`}
              >
                {adsEnabled ? "Ads Connected" : "Not Connected · Unavailable"}
              </span>
            </div>

            <p className="text-xs text-[#2A1E17]/80 leading-relaxed">
              {adsEnabled
                ? "Pick one bonus reward below and watch a short optional video to claim it."
                : rewardsConfig?.unavailableReason ||
                  "Rewarded ads are not connected yet. Play missions or earn badges to collect Rescue Keys."}
            </p>

            <div className="grid sm:grid-cols-2 gap-2">
              {REWARDED_AD_REWARDS.map((item) => {
                const Icon = REWARD_ICONS[item.id] || Sparkles;
                const isHeartBlocked = item.id === "extra_heart" && heartsFull;
                const isSelected = selectedReward === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!adsEnabled || isHeartBlocked}
                    onClick={() => setSelectedReward(item.id)}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-colors ${
                      !adsEnabled || isHeartBlocked
                        ? "bg-[#EAD4B0]/35 border-[#1E3046]/15 opacity-65 cursor-not-allowed"
                        : isSelected
                        ? "bg-[#141E30] text-[#F4EBDD] border-[#E8B45B] cursor-pointer"
                        : "bg-white border-[#1E3046]/20 hover:border-[#3E7180] cursor-pointer"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isSelected && adsEnabled ? "text-[#E8B45B]" : "text-[#C56B4B]"
                      }`}
                    />
                    <div className="min-w-0 text-xs">
                      <p className="font-bold">
                        {item.title}
                        {isHeartBlocked ? " (Hearts Full)" : ""}
                      </p>
                      <p className={isSelected && adsEnabled ? "text-[#DFC498]" : "text-[#5C3D28]"}>
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!adsEnabled || busy || (selectedReward === "extra_heart" && heartsFull)}
                onClick={() => onRequestAdReward?.(selectedReward)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap ${
                  adsEnabled && !busy && !(selectedReward === "extra_heart" && heartsFull)
                    ? "bg-[#3E7180] text-[#F4EBDD] hover:bg-[#141E30] cursor-pointer"
                    : "bg-[#EAD4B0] text-[#5C3D28]/70 cursor-not-allowed"
                }`}
              >
                <Tv className="w-3.5 h-3.5" />
                <span>{adsEnabled ? "Watch Ad for Bonus" : "Watch Ad Unavailable"}</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

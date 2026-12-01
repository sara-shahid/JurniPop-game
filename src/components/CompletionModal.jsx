import { useState } from "react";
import {
  ArrowRight,
  Award,
  Home,
  RotateCcw,
  BookOpen,
  Compass,
  Sparkles,
  Trophy,
  Heart,
  Clock,
  Footprints,
  KeyRound,
} from "lucide-react";
import {
  ASSETS,
  CLUES,
  DIFFICULTIES,
  LANTERNS,
  computeMaxLivesForProgress,
  getLevelById,
  getMissionById,
} from "../data/gameData.js";

function CompletionPortrait({ src, alt }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-20 h-24 rounded-lg bg-[#EAD4B0] border-2 border-[#E8B45B] flex items-center justify-center shrink-0">
        <Compass className="w-7 h-7 text-[#141E30]" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-20 h-24 rounded-lg object-cover object-top border-2 border-[#E8B45B] shrink-0 shadow-md"
    />
  );
}

function fmtSec(sec) {
  if (!sec) return "--";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function CompletionModal({
  missionId,
  difficulty,
  companionMode = "companion",
  coins = 0,
  missionCoinsEarned = 0,
  elapsedSeconds = 0,
  livesRemaining = 3,
  maxLives,
  scoreResult = null,
  newlyCompletedChallenges = [],
  recoveredLanterns = [],
  collectedClues = [],
  collectedFragments = [],
  grantedUpgrade = null,
  rescueKeyAwarded = 0,
  rescueKeys = 0,
  freeRoamFestival = false,
  unlockedAchievements = [],
  claimedAchievementRewards = [],
  onNextMission,
  onKeepExploring,
  onOpenAtlas,
  onReplayMission,
  onOpenJournal,
  onOpenLeaderboard,
  onReturnTitle,
}) {
  const isFinalComplete = missionId >= 18;
  const mission = getMissionById(missionId);
  const level = getLevelById(mission.levelId);
  const diffLabel = DIFFICULTIES[difficulty]?.label || "Medium";
  const showHeroPortrait = isFinalComplete || companionMode === "solo";
  const resolvedMaxLives =
    maxLives ??
    scoreResult?.maxLives ??
    computeMaxLivesForProgress({
      levelId: mission.levelId,
      freeRoamFestival: Boolean(freeRoamFestival || isFinalComplete),
      unlockedAchievements,
      claimedAchievementRewards,
    });

  const summaryStory = {
    1: "You moved the yard family to high ground first, placed the sandbag stone at the crack, and opened the relief gate before floodwater could rise!",
    2: "Sneaking quietly through cover bushes, you tricked the guard, stopped all 3 metal traps, and set the silver foxes free in the Olive Grove!",
    3: "Riding fast down Market Road on the Teal Bicycle, you picked up the chilled medicine pack and dodged moving carts to reach the Health Post in time!",
    4: "Climbing the hill trail past fast wood carts, you reached the upper ridge and pulled the Catch-Brake to make Whispering Hills safe again!",
    5: "Staying in clean air above the smoke, you warned both ridge hikers away from the fire and signaled Safe at Lookout Chhaumri!",
    6: "You unlocked the guarded yard gate, slipped past the guard to find the Fake Wood Book behind a hidden wall, and gave it to Ranger Salma!",
    7: "Crossing swift canal water, you tied the stuck ferry rope and pulled both dock winches in time to make the North Footbridge safe!",
    8: "Opening Night-Lotus pads across the water, you crept past the guard and traps to take a dirty-water sample and shut off the factory pipe!",
    9: "Stepping away from charging wild boars, you led both boars to east hillside clover with tossed pebbles and sounded the Orchard All-Clear!",
    10: "Timing the ocean waves along the dry middle sand path, you crossed the strong water and lit the Storm Warning Beacon on the Outer Sandbar!",
    11: "By turning off all 3 bright beach lights and keeping your Lamp [F] off near the nests, every baby sea turtle reached the dark sea safely!",
    12: "Getting past the Cove guard—through the side door or boardwalk rope swing—you found the Stolen Boat List behind the Indigo Wall and told Coast Rangers!",
    13: "Warming up by trail fires and staying off cracking pond ice, you pulled the Winter Supply Sled along the safe edge and lit the Lodge Lamp!",
    14: "Closing the snowy cliff gate first instead of walking under falling snow, you opened the hot-water tap and melted Crystal Cave's path!",
    15: "Hiding behind ridge rocks between strong wind gusts, you carried the Warm Care Pack from the Warm-Spring Spot to the Lift crew!",
    16: "Swinging across the sky moat to drop the Sky Bridge, you dodged the thief and falling debris to guide Elder Tariq safely to the Clinic!",
    17: "You turned off the power switch before stepping into the wet puddle to help West Terrace, cleared the blocked drain, locked the awning, and warned East Terrace!",
    18: "Facing Summit lightning, wind, and the last trouble-maker, you rang the Summit Valley Bell and lit all 3 Valley Sky Lamps—clearing the storm and opening Free-Roam Festival Mode!",
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141E30]/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isFinalComplete ? "Festival of Lights Complete" : "Mission Finished"}
    >
      <div className="w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/75 rounded-2xl shadow-2xl animate-jurni-enter">
        <div className="shrink-0 bg-[#141E30] text-[#F4EBDD] px-4 sm:px-6 py-3 sm:py-4 border-b border-[#E8B45B]/45 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E8B45B]">
            {isFinalComplete
              ? "Festival of Lights Complete · All 6 Lands"
              : `${level.badge}: ${level.name} · Mission ${mission.id} Done`}
          </p>
          <span className="text-xs text-[#DFC498] font-mono">
            {companionMode === "solo" ? "Solo" : "With Miko"} · {diffLabel}
          </span>
        </div>

        <div className="p-4 sm:p-7 space-y-5 overflow-y-auto">
          <div className="flex items-start gap-4">
            <CompletionPortrait
              src={showHeroPortrait ? ASSETS.heroinePortrait : ASSETS.mikoPortrait}
              alt={showHeroPortrait ? "Burka Avenger" : "Miko"}
            />
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141E30]">
                {isFinalComplete ? "Festival of Lights Unlocked!" : mission.title}
              </h2>
              <p className="text-sm text-[#2A1E17]/85 leading-relaxed">
                {summaryStory[missionId] || "Mission finished!"}
              </p>
            </div>
          </div>

          {mission?.worldChange && (
            <div className="rounded-xl bg-[#EAD4B0]/65 border border-[#A67C4B]/45 px-4 py-3 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#C56B4B] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C3D28]">
                  What Changed in Gulzar Valley
                </p>
                <p className="text-sm font-semibold text-[#141E30] leading-snug">
                  {mission.worldChange}
                </p>
              </div>
            </div>
          )}

          {/* Validated Score Breakdown */}
          {scoreResult && (
            <div className="rounded-xl bg-white/85 border border-[#1E3046]/25 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3E7180]">
                  <Trophy className="w-4 h-4 text-[#E8B45B]" />
                  <span>Mission Score</span>
                </span>
                <span className="font-mono tabular-nums text-2xl font-bold text-[#141E30]">
                  +{scoreResult.score} pts
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-[11px] pt-2 border-t border-[#1E3046]/12">
                <div>
                  <span className="block text-[#5C3D28]">Base</span>
                  <strong className="font-mono">{scoreResult.breakdown?.basePoints}</strong>
                </div>
                <div>
                  <span className="block text-[#5C3D28]">Speed</span>
                  <strong className="font-mono">+{scoreResult.breakdown?.speedBonus}</strong>
                </div>
                <div>
                  <span className="block text-[#5C3D28]">Hearts</span>
                  <strong className="font-mono">+{scoreResult.breakdown?.livesBonus}</strong>
                </div>
                <div>
                  <span className="block text-[#5C3D28]">Clues</span>
                  <strong className="font-mono">+{scoreResult.breakdown?.clueBonus}</strong>
                </div>
                <div>
                  <span className="block text-[#5C3D28]">Lamps</span>
                  <strong className="font-mono">+{scoreResult.breakdown?.lanternBonus}</strong>
                </div>
                <div>
                  <span className="block text-[#5C3D28]">Bonus</span>
                  <strong className="font-mono">x{scoreResult.breakdown?.difficultyMultiplier}</strong>
                </div>
              </div>
            </div>
          )}

          {newlyCompletedChallenges.length > 0 && (
            <div className="rounded-xl bg-[#5E7347]/12 border border-[#5E7347]/40 p-3.5 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5E7347]">
                Task Finished!
              </p>
              {newlyCompletedChallenges.map((c) => (
                <div key={c.id} className="flex items-center justify-between text-xs font-semibold text-[#141E30]">
                  <span>{c.title}</span>
                  <span className="font-mono text-[#C56B4B]">
                    +{c.rewardCoins} Coins · +{c.rewardScore} Score
                  </span>
                </div>
              ))}
            </div>
          )}

          {grantedUpgrade && (
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#3E7180]/12 border border-[#3E7180]/40 text-sm text-[#141E30]">
              <Sparkles className="w-5 h-5 text-[#3E7180] shrink-0" />
              <div>
                <p className="font-bold text-[#141E30]">
                  New Upgrade Earned: {grantedUpgrade.name}
                </p>
                <p className="text-xs text-[#2A1E17]/80">{grantedUpgrade.description}</p>
              </div>
            </div>
          )}

          {rescueKeyAwarded > 0 && (
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#E8B45B]/25 border border-[#E8B45B] text-sm text-[#141E30]">
              <KeyRound className="w-5 h-5 text-[#C56B4B] shrink-0" />
              <div>
                <p className="font-bold text-[#141E30]">
                  +{rescueKeyAwarded} Rescue Key Earned! (Total: {rescueKeys})
                </p>
                <p className="text-xs text-[#5C3D28]">
                  Use a Rescue Key inside Help Me [H] anytime to skip one tough obstacle.
                </p>
              </div>
            </div>
          )}

          {/* Stats Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-y border-[#1E3046]/15 text-center">
            <div>
              <p className="text-xs font-medium text-[#3E7180]">Lamps</p>
              <p className="font-mono tabular-nums text-lg font-bold text-[#E8B45B] bg-[#141E30] rounded px-2 py-0.5 inline-block mt-1">
                {recoveredLanterns.length}/{LANTERNS.length}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#3E7180]">Gold Coins</p>
              <p className="font-mono tabular-nums text-lg font-bold text-[#C56B4B] mt-1">
                {coins}
              </p>
              {missionCoinsEarned > 0 && (
                <p className="text-[11px] font-semibold text-[#5E7347]">
                  +{missionCoinsEarned} earned
                </p>
              )}
            </div>
            <div>
              <p className="text-xs font-medium text-[#3E7180]">Time &amp; Clues</p>
              <p className="font-mono tabular-nums text-sm font-bold text-[#141E30] mt-1.5 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#3E7180]" />
                <span>{fmtSec(elapsedSeconds)} · {collectedClues.length}/{CLUES.length}</span>
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#3E7180]">Hearts Left</p>
              <p className="font-mono tabular-nums text-lg font-bold text-[#C56B4B] mt-1 inline-flex items-center gap-1">
                <Heart className="w-4 h-4 fill-[#C56B4B] text-[#C56B4B]" />
                <span>{livesRemaining}/{resolvedMaxLives}</span>
              </p>
            </div>
          </div>

          {(isFinalComplete || freeRoamFestival) && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-[#EAD4B0]/85 border border-[#A67C4B]/45 text-sm text-[#141E30]">
              <Award className="w-6 h-6 text-[#C56B4B] shrink-0" />
              <span>
                Free-Roam Festival Mode is unlocked across all 6 lands! {recoveredLanterns.length}/{LANTERNS.length} lamps, {collectedFragments.length}/18 sparks, and all stats are saved.
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {onOpenAtlas && (
                <button
                  type="button"
                  onClick={onOpenAtlas}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EAD4B0] text-[#141E30] border border-[#1E3046]/25 text-xs font-semibold hover:bg-[#DFC498] cursor-pointer whitespace-nowrap"
                >
                  <Compass className="w-3.5 h-3.5 text-[#C56B4B]" />
                  <span>Valley Atlas</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenJournal}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EAD4B0] text-[#141E30] border border-[#1E3046]/25 text-xs font-semibold hover:bg-[#DFC498] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#3E7180]" />
                <span>Clue Book</span>
              </button>
              {onOpenLeaderboard && (
                <button
                  type="button"
                  onClick={onOpenLeaderboard}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EAD4B0] text-[#141E30] border border-[#1E3046]/25 text-xs font-semibold hover:bg-[#DFC498] cursor-pointer whitespace-nowrap"
                >
                  <Trophy className="w-3.5 h-3.5 text-[#C56B4B]" />
                  <span>Top Players</span>
                </button>
              )}
              <button
                type="button"
                onClick={onReturnTitle}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EAD4B0] text-[#141E30] border border-[#1E3046]/25 text-xs font-semibold hover:bg-[#DFC498] cursor-pointer whitespace-nowrap"
              >
                <Home className="w-3.5 h-3.5 text-[#141E30]" />
                <span>Menu</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onKeepExploring && (
                <button
                  type="button"
                  onClick={onKeepExploring}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#3E7180] text-[#F4EBDD] font-semibold text-xs hover:bg-[#1E3046] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Footprints className="w-3.5 h-3.5" />
                  <span>Keep Exploring</span>
                </button>
              )}

              {isFinalComplete ? (
                <button
                  type="button"
                  onClick={onReplayMission}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#141E30] text-[#E8B45B] font-semibold text-sm hover:bg-[#3E7180] hover:text-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap shadow-md"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNextMission}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#141E30] text-[#E8B45B] font-semibold text-sm hover:bg-[#3E7180] hover:text-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap shadow-md"
                >
                  <span>Next: Mission {missionId + 1}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

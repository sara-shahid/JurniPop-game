import { ArrowRight, Award, Home, RotateCcw, BookOpen } from "lucide-react";
import { ASSETS, DIFFICULTIES, getMissionById } from "../data/gameData.js";

export default function CompletionModal({
  missionId,
  difficulty,
  collectedClues,
  collectedFragments,
  onNextMission,
  onReplayMission,
  onOpenJournal,
  onReturnTitle,
}) {
  const isChapterComplete = missionId >= 3;
  const mission = getMissionById(missionId);
  const diffLabel = DIFFICULTIES[difficulty]?.label || "Medium";

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0d1522]/90 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isChapterComplete ? "Chapter 1 Complete" : "Mission Complete"}
    >
      <div className="w-full max-w-xl bg-[#182536] border border-[#E8B45B]/35 rounded-xl shadow-2xl overflow-hidden">
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-4">
            <img
              src={isChapterComplete ? ASSETS.heroinePortrait : ASSETS.mikoPortrait}
              alt={isChapterComplete ? "Zoya holding the recovered brass fanoos" : "Miko"}
              referrerPolicy="no-referrer"
              className="w-20 h-24 rounded-lg object-cover object-top border border-[#E8B45B]/40 shrink-0"
            />
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#E8B45B] tracking-wide">
                {isChapterComplete ? "Chapter 1 Complete" : `${mission.code} Cleared`}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4EBDD]">
                {isChapterComplete ? "The Lanterns Return to the Bazaar" : mission.title}
              </h2>
              <p className="text-sm text-[#F4EBDD]/80 leading-relaxed">
                {isChapterComplete
                  ? "Beneath Godown No. 3, Zoya and Miko unsealed the sunken astrolabe chamber and restored all fourteen brass fanoos lanterns to the night bazaar."
                  : missionId === 1
                  ? "With the charred oil receipt and bent bracket secured, the trail leads straight into the locked Cloth Lane."
                  : "The iron lattice gate is raised and the night watch orders confirm it—all stolen lanterns were hauled inside Godown No. 3."}
              </p>
            </div>
          </div>

          {/* Stats Summary */}
          <div className="grid grid-cols-3 gap-3 py-4 border-y border-[#F4EBDD]/12 text-center">
            <div>
              <p className="text-xs text-[#F4EBDD]/65">Clues Logged</p>
              <p className="font-mono tabular-nums text-xl font-bold text-[#E8B45B] mt-1">
                {collectedClues.length} / 6
              </p>
            </div>
            <div>
              <p className="text-xs text-[#F4EBDD]/65">Fragments</p>
              <p className="font-mono tabular-nums text-xl font-bold text-[#8FB7A6] mt-1">
                {collectedFragments.length} / 10
              </p>
            </div>
            <div>
              <p className="text-xs text-[#F4EBDD]/65">Difficulty</p>
              <p className="text-xl font-bold text-[#F4EBDD] mt-1">{diffLabel}</p>
            </div>
          </div>

          {isChapterComplete && (
            <div className="flex items-center gap-3 p-4 rounded-lg bg-[#26394A] border border-[#E8B45B]/25 text-sm text-[#F4EBDD]/90">
              <Award className="w-6 h-6 text-[#E8B45B] shrink-0" />
              <span>
                Your expedition progress, clues, and completion record have been saved to your profile.
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenJournal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#26394A] text-[#F4EBDD] border border-[#F4EBDD]/15 text-sm font-medium hover:bg-[#3E7180] transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#E8B45B]" />
                <span>Review Journal</span>
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#26394A] text-[#F4EBDD] border border-[#F4EBDD]/15 text-sm font-medium hover:bg-[#3E7180] transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Title Screen</span>
              </button>
            </div>

            {isChapterComplete ? (
              <button
                type="button"
                onClick={onReplayMission}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#E8B45B] text-[#182536] font-semibold text-sm hover:bg-[#F4EBDD] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay Godown Stretch</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onNextMission}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#E8B45B] text-[#182536] font-semibold text-sm hover:bg-[#F4EBDD] transition-colors cursor-pointer"
              >
                <span>Continue to Mission {missionId + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

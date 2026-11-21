import { Play, RotateCcw, BookOpen, Settings, Home, Flag } from "lucide-react";

export default function PauseModal({
  missionTitle,
  onResume,
  onRestartCheckpoint,
  onRestartMission,
  onOpenJournal,
  onOpenSettings,
  onExitToTitle,
}) {
  return (
    <div
      className="fixed inset-0 z-40 bg-[#0d1522]/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Game Paused"
    >
      <div className="w-full max-w-md bg-[#182536] border border-[#F4EBDD]/20 rounded-xl shadow-2xl p-6 space-y-5">
        <div className="text-center space-y-1 border-b border-[#F4EBDD]/12 pb-4">
          <p className="text-xs font-semibold text-[#E8B45B]">Expedition Paused</p>
          <h2 className="font-display text-2xl font-bold text-[#F4EBDD]">{missionTitle}</h2>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-md bg-[#E8B45B] text-[#182536] font-semibold text-sm hover:bg-[#F4EBDD] transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Resume Game</span>
          </button>

          <button
            type="button"
            onClick={onRestartCheckpoint}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#26394A] text-[#F4EBDD] border border-[#F4EBDD]/15 text-sm font-medium hover:bg-[#3E7180] transition-colors cursor-pointer"
          >
            <Flag className="w-4 h-4 text-[#E8B45B]" />
            <span>Return to Latest Checkpoint</span>
          </button>

          <button
            type="button"
            onClick={onRestartMission}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#26394A] text-[#F4EBDD] border border-[#F4EBDD]/15 text-sm font-medium hover:bg-[#3E7180] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#8FB7A6]" />
            <span>Restart Sector</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenJournal}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-md bg-[#26394A] text-[#F4EBDD] border border-[#F4EBDD]/15 text-sm font-medium hover:bg-[#3E7180] transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#E8B45B]" />
              <span>Clue Journal</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-md bg-[#26394A] text-[#F4EBDD] border border-[#F4EBDD]/15 text-sm font-medium hover:bg-[#3E7180] transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4 text-[#8FB7A6]" />
              <span>Settings</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onExitToTitle}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#C56B4B]/20 text-[#F4EBDD] border border-[#C56B4B]/40 text-sm font-medium hover:bg-[#C56B4B] transition-colors cursor-pointer mt-2"
          >
            <Home className="w-4 h-4" />
            <span>Save &amp; Return to Title</span>
          </button>
        </div>
      </div>
    </div>
  );
}

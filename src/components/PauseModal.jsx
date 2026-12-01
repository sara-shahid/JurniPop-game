import { Play, RotateCcw, BookOpen, Settings, Home, Flag, Compass, Shirt } from "lucide-react";

export default function PauseModal({
  missionTitle,
  onResume,
  onRestartCheckpoint,
  onRestartMission,
  onOpenAtlas,
  onOpenOutfitShop,
  onOpenJournal,
  onOpenSettings,
  onExitToTitle,
}) {
  return (
    <div
      className="fixed inset-0 z-40 bg-[#1F1610]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Game Paused"
    >
      <div className="w-full max-w-md max-h-[92dvh] bg-[#F4EBDD] text-[#2A1E17] border-2 border-[#A67C4B]/60 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        <div className="shrink-0 text-center space-y-1 bg-[#362419] text-[#F4EBDD] px-5 py-3 sm:px-6 sm:py-4 border-b border-[#E8B45B]/45">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E8B45B]">
            Game Paused
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold">{missionTitle}</h2>
        </div>

        <div className="p-4 sm:p-6 space-y-2.5 overflow-y-auto">
          <button
            type="button"
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#E8B45B] text-[#2A1E17] font-semibold text-sm hover:bg-[#DFC498] transition-colors cursor-pointer whitespace-nowrap shadow-sm"
          >
            <Play className="w-4 h-4" />
            <span>Keep Playing</span>
          </button>

          {onOpenAtlas && (
            <button
              type="button"
              onClick={onOpenAtlas}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#141E30] text-[#E8B45B] text-sm font-semibold hover:bg-[#3E7180] hover:text-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap shadow-sm"
            >
              <Compass className="w-4 h-4" />
              <span>Valley Atlas Map [M]</span>
            </button>
          )}

          {onOpenOutfitShop && (
            <button
              type="button"
              onClick={onOpenOutfitShop}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#1E3046] text-[#F4EBDD] border border-[#E8B45B]/55 text-sm font-semibold hover:bg-[#3E7180] transition-colors cursor-pointer whitespace-nowrap shadow-sm"
            >
              <Shirt className="w-4 h-4 text-[#E8B45B]" />
              <span>Outfit Shop</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRestartCheckpoint}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#EAD4B0] text-[#2A1E17] border border-[#A67C4B]/40 text-sm font-medium hover:bg-[#DFC498] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Flag className="w-4 h-4 text-[#C56B4B]" />
            <span>Back to Last Save Point</span>
          </button>

          <button
            type="button"
            onClick={onRestartMission}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#EAD4B0] text-[#2A1E17] border border-[#A67C4B]/40 text-sm font-medium hover:bg-[#DFC498] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 text-[#5E7347]" />
            <span>Restart Mission</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenJournal}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#EAD4B0] text-[#2A1E17] border border-[#A67C4B]/40 text-sm font-medium hover:bg-[#DFC498] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-[#3E7180]" />
              <span>Clue Book</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#EAD4B0] text-[#2A1E17] border border-[#A67C4B]/40 text-sm font-medium hover:bg-[#DFC498] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Settings className="w-4 h-4 text-[#5E7347]" />
              <span>Settings</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onExitToTitle}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#C56B4B] text-[#F4EBDD] text-sm font-semibold hover:bg-[#A95538] transition-colors cursor-pointer mt-2 whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>Save &amp; Exit</span>
          </button>
        </div>
      </div>
    </div>
  );
}

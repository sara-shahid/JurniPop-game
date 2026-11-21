import {
  BookOpen,
  Flame,
  HelpCircle,
  Pause,
  Anchor,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  EyeOff,
  Hand,
} from "lucide-react";
import { ASSETS } from "../data/gameData.js";

export default function GameplayHUD({
  hud,
  mikoMessage,
  onDismissMiko,
  onTogglePause,
  onOpenJournal,
  onTriggerAction,
  onVirtualInput,
  showControls,
  touchControls,
}) {
  const detection = hud?.detection || 0;
  const detectionState = hud?.isHiding
    ? "Hidden"
    : detection >= 70
    ? "Alert!"
    : detection >= 25
    ? "Suspicious"
    : "Unseen";

  const meterColor =
    detection >= 70 ? "bg-[#C56B4B]" : detection >= 25 ? "bg-[#E8B45B]" : "bg-[#8FB7A6]";

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
      {/* Top Bar */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#182536]/92 border border-[#F4EBDD]/15 px-4 py-2.5 shadow-lg">
        {/* Left: Mission & Objective Status */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-xs text-[#E8B45B] font-semibold">
            <span>Mission {hud?.missionId || 1}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#F4EBDD] font-display text-sm">{hud?.missionTitle || "Bazaar"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-[#F4EBDD]/80 mt-0.5">
            <span>
              Clues: {hud?.cluesFound || 0}/{hud?.cluesTotal || 2}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Fragments: {hud?.fragmentsFound || 0}/{hud?.fragmentsTotal || 3}
            </span>
            {(hud?.switchesTotal || 0) > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className={hud.switchesDone >= hud.switchesTotal ? "text-[#8FB7A6]" : "text-[#E8B45B]"}>
                  Switch: {hud.switchesDone}/{hud.switchesTotal}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Center: Stealth Detection Meter */}
        <div className="flex items-center gap-3 min-w-[180px]">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-medium text-[#F4EBDD]/80">{detectionState}</span>
              <span className="font-mono tabular-nums text-[#F4EBDD]/75">{detection}%</span>
            </div>
            <div className="h-2 w-36 sm:w-44 rounded-full bg-[#26394A] overflow-hidden border border-[#F4EBDD]/10">
              <div
                className={`h-full transition-all duration-100 ${meterColor}`}
                style={{ width: `${hud?.isHiding ? 0 : detection}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right: Tool States & Menu Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onTriggerAction("fanoos")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              hud?.fanoosActive
                ? "bg-[#E8B45B] text-[#182536]"
                : "bg-[#26394A] text-[#F4EBDD]/85 border border-[#F4EBDD]/15 hover:bg-[#3E7180]"
            }`}
            title="Toggle Brass Fanoos (F)"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Fanoos [F]</span>
          </button>

          <button
            type="button"
            onClick={() => onTriggerAction("grapple")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#26394A] text-[#F4EBDD]/90 border border-[#F4EBDD]/15 text-xs font-semibold hover:bg-[#3E7180] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Use Rescue Line near Anchor (Q)"
          >
            <Anchor className="w-3.5 h-3.5 text-[#E8B45B]" />
            <span className="hidden sm:inline">Line [Q]</span>
          </button>

          <button
            type="button"
            onClick={() => onTriggerAction("hint")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#26394A] text-[#F4EBDD]/90 border border-[#F4EBDD]/15 text-xs font-semibold hover:bg-[#3E7180] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Ask Miko for a Hint (H)"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#C56B4B]" />
            <span className="hidden md:inline">Hint [H]</span>
          </button>

          <button
            type="button"
            onClick={onOpenJournal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#26394A] text-[#F4EBDD]/90 border border-[#F4EBDD]/15 text-xs font-semibold hover:bg-[#3E7180] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Open Clue Journal (J)"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#8FB7A6]" />
            <span className="hidden md:inline">Journal [J]</span>
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#26394A] text-[#F4EBDD] border border-[#F4EBDD]/20 text-xs font-semibold hover:bg-[#C56B4B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Pause Menu (Esc)"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>Pause</span>
          </button>
        </div>
      </div>

      {/* Bottom Area: Miko Dialogue + Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          {/* Miko Hint / Dialogue Box */}
          {mikoMessage ? (
            <div className="pointer-events-auto max-w-lg flex items-center gap-3 rounded-lg bg-[#182536]/95 border border-[#E8B45B]/40 p-3 shadow-xl">
              <img
                src={ASSETS.mikoPortrait}
                alt="Miko"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-md object-cover border border-[#E8B45B]/40 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#C56B4B]">Miko</span>
                  <button
                    type="button"
                    onClick={onDismissMiko}
                    className="text-xs text-[#F4EBDD]/50 hover:text-[#F4EBDD] cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-[#F4EBDD] leading-snug mt-0.5">
                  {mikoMessage}
                </p>
              </div>
            </div>
          ) : (
            <div />
          )}

          {/* Optional On-Screen Touch / Click Controls */}
          {touchControls && (
            <div className="pointer-events-auto flex items-center gap-2 rounded-lg bg-[#182536]/90 border border-[#F4EBDD]/15 p-2">
              <button
                type="button"
                onMouseDown={() => onVirtualInput("left", true)}
                onMouseUp={() => onVirtualInput("left", false)}
                onMouseLeave={() => onVirtualInput("left", false)}
                onTouchStart={(e) => {
                  e.preventDefault();
                  onVirtualInput("left", true);
                }}
                onTouchEnd={() => onVirtualInput("left", false)}
                className="w-11 h-11 rounded bg-[#26394A] flex items-center justify-center text-[#F4EBDD] active:bg-[#E8B45B] active:text-[#182536] cursor-pointer"
                aria-label="Move Left"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onMouseDown={() => onVirtualInput("right", true)}
                onMouseUp={() => onVirtualInput("right", false)}
                onMouseLeave={() => onVirtualInput("right", false)}
                onTouchStart={(e) => {
                  e.preventDefault();
                  onVirtualInput("right", true);
                }}
                onTouchEnd={() => onVirtualInput("right", false)}
                className="w-11 h-11 rounded bg-[#26394A] flex items-center justify-center text-[#F4EBDD] active:bg-[#E8B45B] active:text-[#182536] cursor-pointer"
                aria-label="Move Right"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onVirtualInput("jump", true)}
                className="w-11 h-11 rounded bg-[#3E7180] flex items-center justify-center text-[#F4EBDD] active:bg-[#E8B45B] active:text-[#182536] cursor-pointer"
                aria-label="Jump"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
              <button
                type="button"
                onMouseDown={() => onVirtualInput("crouch", true)}
                onMouseUp={() => onVirtualInput("crouch", false)}
                onMouseLeave={() => onVirtualInput("crouch", false)}
                onTouchStart={(e) => {
                  e.preventDefault();
                  onVirtualInput("crouch", true);
                }}
                onTouchEnd={() => onVirtualInput("crouch", false)}
                className="w-11 h-11 rounded bg-[#26394A] flex items-center justify-center text-[#8FB7A6] active:bg-[#8FB7A6] active:text-[#182536] cursor-pointer"
                aria-label="Crouch and Hide"
              >
                <EyeOff className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onTriggerAction("interact")}
                className="px-3 h-11 rounded bg-[#E8B45B] text-[#182536] text-xs font-bold flex items-center gap-1 cursor-pointer"
                aria-label="Interact"
              >
                <Hand className="w-4 h-4" />
                <span>Use</span>
              </button>
            </div>
          )}
        </div>

        {showControls && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#F4EBDD]/65 px-1">
            <span>Move: A/D or Arrows · Jump: Space/W · Hide in Alcove: S · Interact: E · Fanoos: F · Rescue Line: Q</span>
            <span className="font-mono">Checkpoint: {hud?.checkpointName || "Sector Start"}</span>
          </div>
        )}
      </div>
    </div>
  );
}

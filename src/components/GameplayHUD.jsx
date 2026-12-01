import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Flame,
  HelpCircle,
  Pause,
  Anchor,
  Coins,
  Compass,
  Hand,
  Heart,
  Trophy,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  CheckCircle2,
  ChevronRight,
  Zap,
  Lamp,
  KeyRound,
  ArrowUp,
  Waves,
  Flag,
  Wind,
  Thermometer,
  EyeOff,
  Users,
  Mic,
  MicOff,
  Eye,
} from "lucide-react";
import ExpressivePortrait from "./ExpressivePortrait.jsx";

const KEY_LABELS = {
  key_cottage_porch: "Tea House Key",
  key_ivy_house: "Ivy House Key",
  key_haveli_seal: "Greenhouse Key",
  m3_pier_key: "Pier Key",
  m3_farhan_compass: "Farhan's Gold Compass",
  key_cargo_manifest: "Cargo Key",
  key_frost_pass: "Lodge Key",
  m5_keep_key: "Citadel Lift Pass",
  key_citadel_archive: "Citadel Key",
};

function VirtualJoystick({ onStickChange }) {
  const padRef = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activePointer = useRef(null);
  const maxR = 32;

  const updateFromClient = (clientX, clientY) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onStickChange?.(dx / maxR, dy / maxR);
  };

  const reset = () => {
    activePointer.current = null;
    setKnob({ x: 0, y: 0 });
    onStickChange?.(0, 0);
  };

  useEffect(() => {
    const handleBlur = () => reset();
    window.addEventListener("blur", handleBlur);
    return () => window.removeEventListener("blur", handleBlur);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={padRef}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        activePointer.current = e.pointerId;
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointer.current === e.pointerId) {
          updateFromClient(e.clientX, e.clientY);
        }
      }}
      onPointerUp={(e) => {
        if (activePointer.current === e.pointerId) reset();
      }}
      onPointerCancel={reset}
      onLostPointerCapture={reset}
      className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#141E30]/90 border-2 border-[#E8B45B]/60 touch-none select-none flex items-center justify-center shadow-lg cursor-grab active:cursor-grabbing shrink-0"
      aria-label="Move Joystick"
    >
      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-[#F4EBDD]/25 pointer-events-none" />
      <div
        className="absolute w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#E8B45B] border-2 border-[#F4EBDD] shadow-md pointer-events-none"
        style={{ transform: `translate3d(${knob.x}px, ${knob.y}px, 0)` }}
      />
    </div>
  );
}

export function GameplayTopNav({
  hud,
  settings,
  onTriggerAction,
  onOpenAtlas,
  onOpenJournal,
  onSelectMissionFocus,
  onToggleVoice,
  onToggleMute,
  onTogglePause,
  onReturnFocus,
}) {
  const isMuted = Boolean(settings?.muted);
  const isVoiceOn = !isMuted && !settings?.voiceMuted && !settings?.textOnlyDialogue;
  const lives = hud?.lives ?? 3;
  const maxLives = hud?.maxLives ?? 3;
  const isSwing = hud?.pocketMode === "swing";
  const pocketTitle = isSwing ? "Rope Swing (Q)" : "Toss Chime Pebble (Q)";

  const handleActionClick = (e, fn) => {
    e.currentTarget.blur();
    fn?.();
    onReturnFocus?.();
  };

  return (
    <header
      data-testid="gameplay-top-nav"
      className="shrink-0 relative z-30 w-full bg-[#141E30] border-b border-[#E8B45B]/40 px-2.5 sm:px-4 py-1.5 sm:py-2 text-[#F4EBDD] shadow-md"
    >
      <div className="w-full flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1">
        {/* Left: Hearts, Coins, Lamps, Optional Side Tasks, Level Mission Switcher */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-0.5 sm:gap-1" aria-label={`Hearts: ${lives} of ${maxLives}`}>
            {Array.from({ length: maxLives }).map((_, i) => (
              <Heart
                key={i}
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                  i < lives
                    ? "fill-[#C56B4B] text-[#E8B45B]"
                    : "text-[#F4EBDD]/25"
                }`}
              />
            ))}
          </div>

          <span className="inline-flex items-center gap-1 font-mono text-xs sm:text-sm tabular-nums font-bold text-[#FFE59E]">
            <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E8B45B]" />
            <span>{hud?.coins ?? 0}</span>
          </span>

          <span className="hidden sm:inline-flex items-center gap-1 font-mono text-xs tabular-nums text-[#DFC498]" title="Valley Lamps Lit">
            <Lamp className="w-3.5 h-3.5 text-[#E8B45B]" />
            <span>{hud?.lanternsRecovered ?? 0}/{hud?.lanternsTotal ?? 18}</span>
          </span>

          <span
            className="inline-flex items-center gap-1 font-mono text-xs sm:text-sm tabular-nums font-bold text-[#FFE59E]"
            title="Rescue Keys (skip 1 hard step in Help Me)"
          >
            <KeyRound className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E8B45B]" />
            <span>{hud?.rescueKeys ?? 0}</span>
          </span>

          {typeof hud?.optionalTotal === "number" && hud.optionalTotal > 0 && (
            <span
              className="hidden md:inline-flex items-center gap-1 font-mono text-xs tabular-nums text-[#8FB7A6]"
              title="Side Tasks in This Land"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{hud?.optionalDone ?? 0}/{hud.optionalTotal}</span>
            </span>
          )}

          {/* Compact Mission Switcher inside current land */}
          {Array.isArray(hud?.levelMissions) && hud.levelMissions.length > 0 && (
            <div className="hidden sm:inline-flex items-center gap-0.5 bg-[#1E3046] border border-[#E8B45B]/25 rounded-md p-0.5">
              {hud.levelMissions.map((m) => {
                const isActive = m.id === hud.missionId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={(e) => handleActionClick(e, () => onSelectMissionFocus?.(m.id))}
                    className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? "bg-[#E8B45B] text-[#141E30]"
                        : m.done
                        ? "text-[#8FB7A6] hover:bg-[#3E7180]/40"
                        : "text-[#DFC498] hover:bg-[#3E7180]/40"
                    }`}
                    title={`Mission ${m.id}: ${m.title}`}
                  >
                    Mission {m.id}
                  </button>
                );
              })}
            </div>
          )}

          {Array.isArray(hud?.inventoryKeys) && hud.inventoryKeys.length > 0 && (
            <span
              className="hidden xl:inline-flex items-center gap-1 text-xs font-medium text-[#FFE59E]"
              title={hud.inventoryKeys.map((id) => KEY_LABELS[id] || id).join(", ")}
            >
              <KeyRound className="w-3.5 h-3.5 text-[#E8B45B] shrink-0" />
              <span className="max-w-[140px] truncate">
                {hud.inventoryKeys.map((id) => KEY_LABELS[id] || id).join(" · ")}
              </span>
            </span>
          )}
        </div>

        {/* Center: Current Objective + Tide/Festival Indicator */}
        <div className="order-last basis-full md:order-none md:basis-auto md:flex-1 md:min-w-[150px] md:max-w-xl flex items-center md:justify-center gap-1.5 text-[11px] sm:text-xs border-t border-[#E8B45B]/15 pt-1 md:border-t-0 md:pt-0">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#E8B45B] shrink-0" />
          {typeof hud?.guidanceStepIndex === "number" && typeof hud?.guidanceTotalSteps === "number" && (
            <span className="px-1.5 py-0.5 rounded bg-[#1E3046] text-[#E8B45B] font-mono text-[10px] font-bold shrink-0">
              {hud.guidanceStepIndex}/{hud.guidanceTotalSteps}
            </span>
          )}
          <span className="font-semibold text-[#F4EBDD] truncate">
            {hud?.activeObjective || "Explore Gulzar Valley"}
          </span>
          {hud?.timedText && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#C56B4B]/85 text-[#FFE59E] text-[10px] font-mono font-bold shrink-0">
              <span>{hud.timedText}</span>
            </span>
          )}
          {hud?.tideState && (
            <span className="hidden lg:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#3E7180]/40 text-[#FFE59E] text-[10px] font-mono shrink-0">
              <Waves className="w-3 h-3" />
              <span>{hud.tideState}</span>
            </span>
          )}
          {hud?.freeRoamFestival && (
            <span className="hidden xl:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#E8B45B]/20 text-[#FFE59E] text-[10px] font-bold shrink-0">
              <Sparkles className="w-3 h-3" />
              <span>Festival Roam</span>
            </span>
          )}
        </div>

        {/* Right: 5-Role Tools, Valley Atlas, Clue Book, Audio, Pause */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => handleActionClick(e, () => onTriggerAction("fanoos"))}
            className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              hud?.fanoosActive
                ? "bg-[#E8B45B] text-[#141E30]"
                : "bg-[#1E3046] text-[#F4EBDD] hover:bg-[#3E7180]"
            }`}
            title="Turn on Lamp (F)"
            aria-label="Turn on Lamp"
          >
            <Flame className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">[F]</span>
          </button>

          <button
            type="button"
            onClick={(e) => handleActionClick(e, () => onTriggerAction("pocket"))}
            className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              isSwing
                ? "bg-[#E8B45B] text-[#141E30]"
                : "bg-[#1E3046] text-[#F4EBDD] hover:bg-[#3E7180]"
            }`}
            title={pocketTitle}
            aria-label={pocketTitle}
          >
            {isSwing ? (
              <Anchor className="w-3.5 h-3.5" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-[#E8B45B]" />
            )}
            <span className="hidden xl:inline">{hud?.pocketLabel || "Pebble"}</span>
            <span className="hidden lg:inline">[Q]</span>
          </button>

          <button
            type="button"
            onClick={(e) => handleActionClick(e, () => onTriggerAction("hint"))}
            className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              hud?.hintBoostActive
                ? "bg-[#E8B45B] text-[#141E30]"
                : "bg-[#1E3046] text-[#F4EBDD] hover:bg-[#3E7180]"
            }`}
            title="Help Me & Step-by-Step Hints (H)"
            aria-label="Help Me & Step-by-Step Hints"
          >
            <HelpCircle
              className={`w-3.5 h-3.5 ${hud?.hintBoostActive ? "text-[#141E30]" : "text-[#E8B45B]"}`}
            />
            <span className="hidden md:inline">Help</span>
            <span className="hidden lg:inline">[H]</span>
          </button>

          {onOpenAtlas && (
            <button
              type="button"
              onClick={(e) => handleActionClick(e, onOpenAtlas)}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#1E3046] text-[#F4EBDD] text-xs font-semibold hover:bg-[#3E7180] transition-colors whitespace-nowrap cursor-pointer"
              title="Open Valley Atlas Map (M)"
              aria-label="Open Valley Atlas Map"
            >
              <Compass className="w-3.5 h-3.5 text-[#E8B45B]" />
              <span className="hidden lg:inline">[M]</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => handleActionClick(e, onOpenJournal)}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#1E3046] text-[#F4EBDD] text-xs font-semibold hover:bg-[#3E7180] transition-colors whitespace-nowrap cursor-pointer"
            title="Open Clue Book (J)"
            aria-label="Open Clue Book"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#DFC498]" />
            <span className="hidden lg:inline">[J]</span>
          </button>

          {onToggleVoice && (
            <button
              type="button"
              onClick={(e) => handleActionClick(e, onToggleVoice)}
              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 cursor-pointer whitespace-nowrap ${
                isVoiceOn
                  ? "bg-[#1E3046] text-[#8FB7A6] hover:bg-[#3E7180]"
                  : "bg-[#1E3046] text-[#C56B4B] hover:bg-[#3E7180]"
              }`}
              title={isVoiceOn ? "Turn Character Voices Off" : "Turn Character Voices On"}
              aria-label={isVoiceOn ? "Turn Character Voices Off" : "Turn Character Voices On"}
            >
              {isVoiceOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
              <span className="hidden xl:inline">{isVoiceOn ? "Voice On" : "Voice Off"}</span>
            </button>
          )}

          {onToggleMute && (
            <button
              type="button"
              onClick={(e) => handleActionClick(e, onToggleMute)}
              className="inline-flex items-center justify-center p-1.5 rounded-lg bg-[#1E3046] text-[#DFC498] hover:bg-[#3E7180] transition-colors shrink-0 cursor-pointer"
              title={isMuted ? "Turn Sound On" : "Mute Sound"}
              aria-label={isMuted ? "Turn Sound On" : "Mute Sound"}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-[#C56B4B]" /> : <Volume2 className="w-4 h-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={(e) => handleActionClick(e, onTogglePause)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#C56B4B] text-[#F4EBDD] text-xs font-semibold hover:bg-[#E8B45B] hover:text-[#141E30] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Pause Game (Esc)"
          >
            <Pause className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pause</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default function GameplayHUD({
  hud,
  conversation,
  lineIndex = 0,
  textHidden = false,
  voicePlaying = false,
  voiceMode = "text-only",
  canReplay = false,
  onReplayConversation,
  onNextLine,
  onSkipText,
  onSkipVoice,
  onDismissConversation,
  onToggleVoice,
  onTriggerAction,
  onVirtualInput,
  onVirtualStick,
  onReturnFocus,
  settings,
  showControls,
  touchControls,
  achievementToast,
}) {
  const activeLine = conversation?.lines?.[lineIndex] || null;
  const totalLines = conversation?.lines?.length || 0;
  const hasMoreLines = lineIndex + 1 < totalLines;
  const isMuted = Boolean(settings?.muted);
  const voiceIsAudible =
    !isMuted &&
    !settings?.voiceMuted &&
    !settings?.textOnlyDialogue &&
    voiceMode !== "text-only";
  const voiceBadgeLabel =
    voiceMode === "prerecorded"
      ? "Character Voice"
      : voiceIsAudible
      ? "Voice On"
      : "Voice Off";

  const isSwing = hud?.pocketMode === "swing";
  const showSurvivalBar =
    hud?.usesAirGauge ||
    hud?.usesWarmthGauge ||
    hud?.windPhase ||
    hud?.hasEscort ||
    hud?.isHiding ||
    hud?.isSneak ||
    hud?.isSwimming;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4">
      {/* Subtle Low-Health Edge Vignette when at 1 heart */}
      {hud?.lives === 1 && (
        <div
          className="pointer-events-none absolute inset-0 border-4 border-[#C56B4B]/55 shadow-[inset_0_0_48px_rgba(197,107,75,0.45)] animate-pulse"
          aria-hidden="true"
        />
      )}

      {/* Top-Left Compact Environmental & Stealth Status Strip (shown only when relevant) */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        {showSurvivalBar ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {hud?.usesAirGauge && (
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#141E30]/90 border border-[#76C7D8]/45 px-2.5 py-1 text-[11px] font-semibold text-[#F4EBDD] shadow">
                <Wind className="w-3.5 h-3.5 text-[#76C7D8]" />
                <span>Air</span>
                <div className="w-16 h-2 rounded-full bg-[#1E3046] overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      (hud.airLevel ?? 100) < 35 ? "bg-[#E85D2A]" : "bg-[#76C7D8]"
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, hud.airLevel ?? 100))}%` }}
                  />
                </div>
                <span className="font-mono text-[10px]">{hud.airLevel ?? 100}%</span>
              </div>
            )}

            {hud?.usesWarmthGauge && (
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#141E30]/90 border border-[#E8B45B]/45 px-2.5 py-1 text-[11px] font-semibold text-[#F4EBDD] shadow">
                <Thermometer className="w-3.5 h-3.5 text-[#FF9B42]" />
                <span>Warmth</span>
                <div className="w-16 h-2 rounded-full bg-[#1E3046] overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      (hud.warmthLevel ?? 100) < 30 ? "bg-[#E85D2A]" : "bg-[#FF9B42]"
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, hud.warmthLevel ?? 100))}%` }}
                  />
                </div>
                <span className="font-mono text-[10px]">{hud.warmthLevel ?? 100}%</span>
              </div>
            )}

            {hud?.windPhase && hud.windPhase !== "calm" && (
              <div
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold border shadow ${
                  hud.windSheltered
                    ? "bg-[#1E3046]/90 border-[#8FB7A6] text-[#8FB7A6]"
                    : hud.windPhase === "blowing"
                    ? "bg-[#8A241E]/90 border-[#FFE59E] text-[#FFE59E]"
                    : "bg-[#B8791B]/90 border-[#FFE59E] text-[#F4EBDD]"
                }`}
              >
                <Wind className="w-3.5 h-3.5" />
                <span>
                  {hud.windSheltered
                    ? "Out of the Wind"
                    : hud.windPhase === "blowing"
                    ? "Strong Wind! Hide Behind Rocks"
                    : "Wind Picking Up!"}
                </span>
              </div>
            )}

            {hud?.hasEscort && (
              <div className="inline-flex items-center gap-1 rounded-lg bg-[#141E30]/90 border border-[#E8B45B]/45 px-2.5 py-1 text-[11px] font-semibold text-[#FFE59E] shadow">
                <Users className="w-3.5 h-3.5" />
                <span>{hud.escortFollowing ? "Elder: Coming" : "Elder: Waiting [E]"}</span>
              </div>
            )}

            {(hud?.isHiding || hud?.isSneak) && (
              <div
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold border shadow ${
                  hud.isHiding
                    ? "bg-[#2F5D46]/90 border-[#8FB7A6] text-[#F4EBDD]"
                    : "bg-[#141E30]/90 border-[#DFC498]/45 text-[#DFC498]"
                }`}
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>{hud.isHiding ? "Hidden in Cover" : "Sneaking"}</span>
              </div>
            )}

            {hud?.isSwimming && (
              <div className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold border bg-[#1B4965]/92 border-[#76C7D8] text-[#FFE59E] shadow">
                <Waves className="w-3.5 h-3.5 text-[#76C7D8]" />
                <span>Swimming · [C] Stroke · [Space] Hop</span>
              </div>
            )}
          </div>
        ) : (
          <div />
        )}

        {/* Achievement Unlock Toast inside Zone 2 */}
        {achievementToast && (
          <div className="pointer-events-none flex items-center gap-3 rounded-xl bg-[#141E30]/95 border border-[#E8B45B] px-3.5 py-2 shadow-xl animate-jurni-enter max-w-[320px]">
            <Trophy className="w-5 h-5 text-[#E8B45B] shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E8B45B]">
                Badge Won!
              </p>
              <p className="text-sm font-bold text-[#F4EBDD] truncate">{achievementToast.title}</p>
              {achievementToast.rewardText && (
                <p className="text-[11px] font-semibold text-[#8FB7A6] truncate">
                  ♥ {achievementToast.rewardText}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Area: Dialogue Box + Optional 5-Role Touch Controls */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-end justify-between gap-2.5">
          {activeLine && !textHidden ? (
            <div className="pointer-events-auto w-full max-w-xl flex items-center gap-2.5 sm:gap-3 rounded-xl bg-[#F4EBDD]/96 text-[#141E30] border-2 border-[#E8B45B]/75 p-2.5 sm:p-3 shadow-xl animate-jurni-enter">
              <ExpressivePortrait
                speaker={activeLine.speaker}
                mood={activeLine.mood || "warm"}
                isSpeaking={voicePlaying && voiceIsAudible}
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span
                      className={`text-xs font-bold uppercase tracking-wider ${
                        activeLine.speaker === "Burka Avenger" || activeLine.speaker === "Heroine"
                          ? "text-[#141E30]"
                          : activeLine.speaker === "Miko"
                          ? "text-[#C56B4B]"
                          : "text-[#3E7180]"
                      }`}
                    >
                      {activeLine.speaker === "Heroine" ? "Burka Avenger" : activeLine.speaker}
                    </span>
                    {onToggleVoice ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onToggleVoice();
                          onReturnFocus?.();
                        }}
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                          voiceIsAudible
                            ? "bg-[#3E7180]/15 text-[#1E3046] hover:bg-[#3E7180]/25"
                            : "bg-[#C56B4B]/15 text-[#8A241E] hover:bg-[#C56B4B]/25"
                        }`}
                        title={voiceIsAudible ? "Turn Character Voices Off" : "Turn Character Voices On"}
                      >
                        {voiceIsAudible ? <Mic className="w-2.5 h-2.5" /> : <MicOff className="w-2.5 h-2.5" />}
                        <span>{voiceBadgeLabel}</span>
                      </button>
                    ) : (
                      <span className="text-[10px] font-semibold text-[#3E7180]">
                        {voiceBadgeLabel}
                      </span>
                    )}
                    {totalLines > 1 && (
                      <span className="text-[10px] font-mono text-[#5C3D28]/70">
                        {lineIndex + 1}/{totalLines}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {onReplayConversation && voiceIsAudible && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onReplayConversation();
                          onReturnFocus?.();
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5C3D28] hover:text-[#141E30] cursor-pointer whitespace-nowrap"
                        title="Hear dialogue again (R)"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Hear Again</span>
                      </button>
                    )}
                    {voicePlaying && voiceIsAudible && onSkipVoice && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onSkipVoice();
                          onReturnFocus?.();
                        }}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#EAD4B0]/90 text-[11px] font-semibold text-[#5C3D28] hover:bg-[#E8B45B] hover:text-[#141E30] cursor-pointer whitespace-nowrap"
                        title="Stop spoken voice only; keep dialogue text open"
                      >
                        <VolumeX className="w-3 h-3" />
                        <span>Skip Voice</span>
                      </button>
                    )}
                    {onSkipText && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onSkipText();
                          onReturnFocus?.();
                        }}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#EAD4B0]/90 text-[11px] font-semibold text-[#1E3046] hover:bg-[#E8B45B] cursor-pointer whitespace-nowrap"
                        title="Hide dialogue box now; let current character voice finish"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Skip Text</span>
                      </button>
                    )}
                    {hasMoreLines && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onNextLine();
                          onReturnFocus?.();
                        }}
                        className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#3E7180] hover:text-[#141E30] cursor-pointer whitespace-nowrap"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onDismissConversation();
                        onReturnFocus?.();
                      }}
                      className="text-[11px] font-bold text-[#8A241E] hover:text-[#141E30] cursor-pointer whitespace-nowrap"
                      title="Close written dialogue and stop spoken voice"
                    >
                      Skip All
                    </button>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-[#141E30] leading-snug mt-1">
                  {activeLine.text}
                </p>
              </div>
            </div>
          ) : activeLine && textHidden && voicePlaying && voiceIsAudible ? (
            <div className="pointer-events-auto inline-flex items-center gap-2 rounded-lg bg-[#141E30]/90 border border-[#E8B45B]/50 px-2.5 py-1.5 text-xs text-[#FFE59E] shadow-lg">
              <Mic className="w-3.5 h-3.5 text-[#E8B45B] animate-pulse shrink-0" />
              <span className="font-medium truncate max-w-[160px]">
                {activeLine.speaker === "Heroine" ? "Burka Avenger" : activeLine.speaker} speaking
              </span>
              {onSkipVoice && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSkipVoice();
                    onReturnFocus?.();
                  }}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#C56B4B] text-[#F4EBDD] text-[11px] font-semibold hover:bg-[#E8B45B] hover:text-[#141E30] cursor-pointer whitespace-nowrap"
                  title="Stop spoken voice"
                >
                  <VolumeX className="w-3 h-3" />
                  <span>Skip Voice</span>
                </button>
              )}
            </div>
          ) : canReplay && onReplayConversation ? (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onReplayConversation();
                onReturnFocus?.();
              }}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg bg-[#141E30]/88 border border-[#E8B45B]/35 px-2.5 py-1.5 text-xs font-medium text-[#DFC498] hover:text-[#FFE59E] cursor-pointer"
              title="Hear Last Line Again (R)"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#E8B45B]" />
              <span>Hear Again [R]</span>
            </button>
          ) : (
            <div />
          )}

          {touchControls && (
            <div className="pointer-events-auto w-full flex items-end justify-between gap-2 pt-1">
              {/* Role 1: Move Joystick */}
              <div className="flex items-end gap-1.5 sm:gap-2">
                <VirtualJoystick onStickChange={onVirtualStick} />
              </div>

              {/* Roles 2–5: Sneak, Lamp [F], Contextual Pocket Swing/Pebble [Q], Dash [C], Hop [Space], Contextual Interact [E] */}
              <div className="flex flex-col items-end gap-1.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.blur();
                      onVirtualInput?.("sneak", !hud?.isSneak);
                    }}
                    className={`px-2.5 h-9 rounded-lg border text-[11px] font-bold flex items-center gap-1 touch-none select-none cursor-pointer ${
                      hud?.isSneak
                        ? "bg-[#8FB7A6] border-[#F4EBDD] text-[#141E30]"
                        : "bg-[#141E30]/90 border-[#E8B45B]/45 text-[#F4EBDD]"
                    }`}
                    aria-label="Toggle Sneak"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Sneak</span>
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.blur();
                      onTriggerAction("fanoos");
                    }}
                    className={`px-2.5 sm:px-3 h-9 rounded-lg border text-[11px] font-bold flex items-center gap-1 touch-none select-none cursor-pointer ${
                      hud?.fanoosActive
                        ? "bg-[#E8B45B] border-[#F4EBDD] text-[#141E30]"
                        : "bg-[#141E30]/90 border-[#E8B45B]/45 text-[#F4EBDD]"
                    }`}
                    aria-label="Turn Lamp on or off"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>Lamp</span>
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.blur();
                      onTriggerAction("pocket");
                    }}
                    className={`px-2.5 sm:px-3 h-9 rounded-lg border text-[11px] font-bold flex items-center gap-1 touch-none select-none cursor-pointer ${
                      isSwing
                        ? "bg-[#E8B45B] border-[#F4EBDD] text-[#141E30]"
                        : "bg-[#141E30]/90 border-[#E8B45B]/45 text-[#F4EBDD]"
                    }`}
                    aria-label={isSwing ? "Swing on Rope" : "Toss Chime Pebble"}
                  >
                    {isSwing ? (
                      <Anchor className="w-3.5 h-3.5" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-[#E8B45B]" />
                    )}
                    <span>{hud?.pocketLabel || "Pebble"}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 rounded-2xl bg-[#141E30]/92 border border-[#E8B45B]/40 p-1 sm:p-1.5 shadow-lg">
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.blur();
                      onTriggerAction("dash");
                    }}
                    className="px-2 sm:px-3 h-10 sm:h-12 rounded-xl bg-[#C56B4B] text-[#F4EBDD] text-[11px] sm:text-xs font-bold flex items-center gap-1 touch-none select-none cursor-pointer whitespace-nowrap active:scale-95"
                    aria-label="Dash"
                  >
                    <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>Dash</span>
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.blur();
                      onTriggerAction("jump");
                    }}
                    className="px-2.5 sm:px-3 h-10 sm:h-12 rounded-xl bg-[#3E7180] text-[#F4EBDD] text-[11px] sm:text-xs font-bold flex items-center gap-1 touch-none select-none cursor-pointer whitespace-nowrap active:scale-95"
                    aria-label="Hop"
                  >
                    <ArrowUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>Hop</span>
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.blur();
                      onTriggerAction("interact");
                    }}
                    className={`px-2.5 sm:px-3.5 h-10 sm:h-12 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1 touch-none select-none cursor-pointer whitespace-nowrap active:scale-95 transition-colors ${
                      hud?.interactVerb
                        ? "bg-[#E8B45B] text-[#141E30] ring-2 ring-[#F4EBDD]"
                        : "bg-[#1E3046] text-[#DFC498] border border-[#E8B45B]/35"
                    }`}
                    aria-label={hud?.interactVerb || "Use"}
                  >
                    <Hand className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>{hud?.interactVerb || "Use"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {showControls && !touchControls && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#F4EBDD]/85 bg-[#141E30]/82 rounded-lg px-3 py-1">
            <span>
              Move: WASD/Arrows · Sneak: Shift · Hop: Space · Dash: C · Use: E · Lamp: F · Pebble/Swing: Q · Atlas: M · Help: H
            </span>
            <span className="font-mono text-[#E8B45B]">
              {hud?.levelName ? `${hud.levelName} · ` : ""}
              {hud?.missionTitle || "Gulzar Village"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

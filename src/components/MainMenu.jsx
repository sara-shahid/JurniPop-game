import { useState } from "react";
import {
  Play,
  RotateCcw,
  Globe,
  Map,
  User,
  Trophy,
  Target,
  Settings,
  HelpCircle,
  Sparkles,
  LogIn,
  Compass,
  Shirt,
} from "lucide-react";
import { ASSETS } from "../data/gameData.js";
import { soundFX } from "../game/soundEffects.js";
import PWAInstallButton from "./PWAInstallButton.jsx";

export default function MainMenu({
  currentUser,
  saveData,
  hasExistingSave,
  onContinueGame,
  onPlayAdventure,
  onOpenWorldHub,
  onOpenLevelSelect,
  onOpenAtlas,
  onOpenOutfitShop,
  onOpenProfile,
  onOpenLeaderboard,
  onOpenChallenges,
  onOpenSettings,
  onOpenHowToPlay,
  onReplayIntro,
  onOpenAuth,
}) {
  const [backdropFailed, setBackdropFailed] = useState(false);

  const companionLabel =
    saveData?.companionMode === "solo" ? "Solo Mode" : "With Miko";

  return (
    <main
      onPointerDown={() => {
        soundFX.unlock();
        soundFX.setMusicState("menu");
      }}
      className="relative h-[100dvh] w-full overflow-y-auto overflow-x-hidden bg-[#141E30] text-[#F4EBDD] animate-jurni-enter"
    >
      {!backdropFailed && (
        <img
          src={ASSETS.openingTerrace}
          alt="JurniPop sunlit Gulzar Village terrace featuring Burka Avenger and Miko"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="fixed inset-0 h-full w-full object-cover object-center animate-jurni-backdrop pointer-events-none"
        />
      )}

      {/* Navy Dusk & Indigo architectural scrim leaving Burka Avenger & Miko luminous on the right */}
      <div className="fixed inset-0 bg-gradient-to-r from-[#141E30]/94 via-[#141E30]/58 to-transparent pointer-events-none" />
      <div className="fixed inset-0 bg-gradient-to-t from-[#141E30]/75 via-transparent to-[#141E30]/35 pointer-events-none" />

      {/* Subtle Lamp Motes */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <span className="animate-jurni-mote absolute left-[12%] top-[28%] h-2 w-2 rounded-full bg-[#E8B45B]/80 blur-[1px]" />
        <span
          className="animate-jurni-mote absolute left-[34%] top-[62%] h-1.5 w-1.5 rounded-full bg-[#F4EBDD]/75"
          style={{ animationDelay: "1.6s" }}
        />
        <span
          className="animate-jurni-mote absolute right-[20%] top-[20%] h-1.5 w-1.5 rounded-full bg-[#F4EBDD]/65"
          style={{ animationDelay: "0.9s" }}
        />
      </div>

      <div className="relative z-10 min-h-full w-full max-w-[1360px] mx-auto px-4 sm:px-8 md:px-10 py-4 sm:py-6 flex flex-col justify-between gap-4">
        {/* Top Row: Emblem & Account Control */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-0.5 sm:space-y-1">
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#E8B45B]">
              2D Adventure · 6 Lands · 18 Missions
            </p>
            <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-wide text-[#F4EBDD] drop-shadow-lg">
              JurniPop
            </h1>
            {saveData?.freeRoamFestival && (
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFE59E]">
                <Sparkles className="w-3.5 h-3.5 text-[#E8B45B]" />
                <span>Free-Roam Festival Active</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton />
            {currentUser ? (
              <button
                type="button"
                onClick={onOpenProfile}
                className="inline-flex items-center gap-2 rounded-xl bg-[#141E30]/90 border border-[#E8B45B]/45 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs hover:bg-[#1E3046] hover:border-[#E8B45B] transition-colors cursor-pointer whitespace-nowrap shadow-md"
              >
                <User className="w-3.5 h-3.5 text-[#E8B45B]" />
                <span className="font-semibold text-[#FFE59E]">{currentUser.username}</span>
                <span aria-hidden="true" className="text-[#DFC498]/40">·</span>
                <span className="text-[#DFC498]">Profile</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 rounded-xl bg-[#141E30]/90 border border-[#E8B45B]/55 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold text-[#E8B45B] hover:bg-[#1E3046] hover:text-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap shadow-md"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In / Join</span>
              </button>
            )}
          </div>
        </div>

        {/* Center-Left Clean Game Menu Controls */}
        <div className="w-full max-w-[390px] space-y-2 my-auto">
          {hasExistingSave && (
            <button
              type="button"
              onClick={onContinueGame}
              className="w-full flex items-center justify-between gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-[#E8B45B] border border-[#F4EBDD]/70 text-[#141E30] hover:bg-[#F4EBDD] transition-colors shadow-lg cursor-pointer"
            >
              <span className="flex items-center gap-2.5 sm:gap-3 font-bold text-sm sm:text-base whitespace-nowrap">
                <Play className="w-4 h-4 shrink-0" />
                <span>Keep Playing</span>
              </span>
              <span className="font-mono text-[11px] sm:text-xs tabular-nums opacity-85 truncate">
                Mission {saveData.currentMission || 1} · {companionLabel}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onPlayAdventure}
            className={`w-full flex items-center justify-between gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl border transition-colors cursor-pointer shadow-md ${
              hasExistingSave
                ? "bg-[#1E3046]/92 border-[#E8B45B]/45 text-[#F4EBDD] hover:bg-[#3E7180]"
                : "bg-[#E8B45B] border-[#F4EBDD]/70 text-[#141E30] hover:bg-[#F4EBDD]"
            }`}
          >
            <span className="flex items-center gap-2.5 sm:gap-3 font-bold text-sm sm:text-base whitespace-nowrap">
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>Play Game</span>
            </span>
            <span className="text-[11px] sm:text-xs opacity-85 whitespace-nowrap">Pick Solo or Miko</span>
          </button>

          <button
            type="button"
            onClick={onOpenWorldHub}
            className="w-full flex items-center justify-between gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-[#1E3046]/92 border border-[#3E7180]/70 text-[#F4EBDD] hover:bg-[#3E7180] transition-colors cursor-pointer shadow-md"
          >
            <span className="flex items-center gap-2.5 sm:gap-3 font-semibold text-sm whitespace-nowrap">
              <Globe className="w-4 h-4 text-[#E8B45B] shrink-0" />
              <span>World Hub (Online)</span>
            </span>
            <span className="text-[11px] sm:text-xs text-[#DFC498] whitespace-nowrap">Meet Players</span>
          </button>

          {onOpenOutfitShop && (
            <button
              type="button"
              onClick={onOpenOutfitShop}
              className="w-full flex items-center justify-between gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-[#1E3046]/92 border border-[#E8B45B]/45 text-[#F4EBDD] hover:bg-[#3E7180] hover:border-[#E8B45B] transition-colors cursor-pointer shadow-md"
            >
              <span className="flex items-center gap-2.5 sm:gap-3 font-semibold text-sm whitespace-nowrap">
                <Shirt className="w-4 h-4 text-[#E8B45B] shrink-0" />
                <span>Outfit Shop</span>
              </span>
              <span className="font-mono text-[11px] sm:text-xs text-[#FFE59E] whitespace-nowrap">
                {saveData?.coins || 0} Coins
              </span>
            </button>
          )}

          <div className="grid grid-cols-12 gap-2">
            <button
              type="button"
              onClick={onOpenLevelSelect}
              className="col-span-8 flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#1E3046]/88 border border-[#F4EBDD]/18 text-[#F4EBDD] hover:border-[#E8B45B]/70 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 font-medium text-sm whitespace-nowrap">
                <Map className="w-4 h-4 text-[#E8B45B] shrink-0" />
                <span>Levels &amp; Missions</span>
              </span>
              <span className="font-mono text-[11px] sm:text-xs tabular-nums text-[#DFC498] whitespace-nowrap">
                {(saveData.completedMissions || []).length}/18
              </span>
            </button>

            {onOpenAtlas && (
              <button
                type="button"
                onClick={onOpenAtlas}
                className="col-span-4 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#1E3046]/88 border border-[#F4EBDD]/18 text-[#F4EBDD] hover:border-[#E8B45B]/70 transition-colors cursor-pointer text-xs sm:text-sm font-medium whitespace-nowrap"
                title="Open Valley Atlas Map"
              >
                <Compass className="w-4 h-4 text-[#E8B45B] shrink-0" />
                <span>Atlas</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenProfile}
              className="flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-[#1E3046]/88 border border-[#F4EBDD]/18 text-[#F4EBDD] hover:border-[#E8B45B]/70 transition-colors cursor-pointer text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              <User className="w-4 h-4 text-[#E8B45B] shrink-0" />
              <span>My Profile</span>
            </button>

            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-[#1E3046]/88 border border-[#F4EBDD]/18 text-[#F4EBDD] hover:border-[#E8B45B]/70 transition-colors cursor-pointer text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              <Trophy className="w-4 h-4 text-[#E8B45B] shrink-0" />
              <span>Top Players</span>
            </button>

            <button
              type="button"
              onClick={onOpenChallenges}
              className="flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-[#1E3046]/88 border border-[#F4EBDD]/18 text-[#F4EBDD] hover:border-[#E8B45B]/70 transition-colors cursor-pointer text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              <Target className="w-4 h-4 text-[#C56B4B] shrink-0" />
              <span>Daily Tasks</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-[#1E3046]/88 border border-[#F4EBDD]/18 text-[#F4EBDD] hover:border-[#E8B45B]/70 transition-colors cursor-pointer text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              <Settings className="w-4 h-4 text-[#8FB7A6] shrink-0" />
              <span>Settings</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenHowToPlay}
            className="w-full flex items-center justify-between gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-[#1E3046]/78 border border-[#F4EBDD]/15 text-[#DFC498] hover:text-[#F4EBDD] hover:border-[#E8B45B]/60 transition-colors cursor-pointer text-sm font-medium"
          >
            <span className="flex items-center gap-2.5 sm:gap-3 whitespace-nowrap">
              <HelpCircle className="w-4 h-4 text-[#E8B45B] shrink-0" />
              <span>How to Play</span>
            </span>
            <span className="text-[11px] sm:text-xs opacity-75 whitespace-nowrap">Keys &amp; Help</span>
          </button>
        </div>

        {/* Bottom Subtle Story Replay Action */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#DFC498]/85">
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141E30]/85 border border-[#F4EBDD]/18 text-[#F4EBDD] hover:border-[#E8B45B] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E8B45B]" />
            <span>Story Intro</span>
          </button>

          <span className="font-mono text-[#E8B45B]">
            Score: {(saveData?.totalScore || 0).toLocaleString()} · Coins: {saveData?.coins || 0} · Rescue Keys: {saveData?.rescueKeys || 0}
          </span>
        </div>
      </div>
    </main>
  );
}

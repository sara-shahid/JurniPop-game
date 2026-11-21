import { useState } from "react";
import { Compass, BookOpen, Settings, Play, RotateCcw, Shield, Sparkles, User } from "lucide-react";
import { ASSETS, DIFFICULTIES, MISSIONS } from "../data/gameData.js";

function PortraitFrame({ src, alt, fallbackTitle, aspectClass }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${aspectClass} w-full rounded-lg bg-[#26394A] border border-[#F4EBDD]/15 flex flex-col items-center justify-center p-6 text-center`}
      >
        <Compass className="w-8 h-8 text-[#E8B45B] mb-2" />
        <span className="font-display text-sm text-[#F4EBDD]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${aspectClass} w-full rounded-lg object-cover object-top border border-[#F4EBDD]/15`}
    />
  );
}

export default function TitleScreen({
  saveData,
  hasExistingSave,
  difficulty,
  onSelectDifficulty,
  onNewGame,
  onContinueGame,
  onStartMission,
  onOpenJournal,
  onOpenSettings,
  onChangePlayerId,
  dbMode,
}) {
  const [playerInput, setPlayerInput] = useState(saveData.playerId || "explorer_1");
  const [profileNotice, setProfileNotice] = useState("");
  const [backdropFailed, setBackdropFailed] = useState(false);

  const selectedDiff = DIFFICULTIES[difficulty] || DIFFICULTIES.medium;
  const completedSet = new Set(saveData.completedMissions || []);
  const maxUnlockedMission = Math.min(
    3,
    Math.max(saveData.currentMission || 1, ...Array.from(completedSet).map((m) => m + 1), 1)
  );

  const handleProfileApply = async (e) => {
    e.preventDefault();
    const result = await onChangePlayerId(playerInput);
    if (result?.ok) {
      setProfileNotice(
        result.found
          ? `Loaded saved expedition for ${result.playerId}.`
          : `Ready as ${result.playerId}.`
      );
    } else {
      setProfileNotice("Use 2-48 letters, numbers, underscores, or hyphens.");
    }
  };

  return (
    <div className="min-h-screen bg-[#182536] text-[#F4EBDD] flex flex-col">
      {/* Three-zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#182536]/95 backdrop-blur-sm border-b border-[#F4EBDD]/10">
        <div className="max-w-[1280px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-wider text-[#E8B45B] whitespace-nowrap shrink-0"
          >
            JurniPop
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#F4EBDD]/80">
            <a
              href="#missions"
              className="hover:text-[#E8B45B] transition-colors whitespace-nowrap shrink-0"
            >
              Missions
            </a>
            <a
              href="#characters"
              className="hover:text-[#E8B45B] transition-colors whitespace-nowrap shrink-0"
            >
              Characters
            </a>
            <button
              type="button"
              onClick={onOpenJournal}
              className="hover:text-[#E8B45B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Clue Journal
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="hover:text-[#E8B45B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Settings
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={hasExistingSave ? onContinueGame : onNewGame}
              className="px-4 py-2 rounded-md bg-[#E8B45B] text-[#182536] text-sm font-semibold hover:bg-[#F4EBDD] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F4EBDD]"
            >
              {hasExistingSave ? "Continue Game" : "Start Adventure"}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="relative overflow-hidden border-b border-[#F4EBDD]/10">
        {!backdropFailed && (
          <img
            src={ASSETS.titleBackdrop}
            alt="Moonlit Pakistani-inspired bazaar street with lanterns and truck-art rickshaw"
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-50"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#182536] via-[#182536]/88 to-[#182536]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#182536] via-transparent to-[#182536]/50" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-6 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-[#E8B45B]">
              <span>Chapter 1</span>
              <span aria-hidden="true">·</span>
              <span>The Dark Lantern Bazaar</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#8FB7A6]">2D Stealth &amp; Puzzle Adventure</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] text-[#F4EBDD] max-w-2xl">
              The Dark Lantern Bazaar
            </h1>

            <p className="text-base sm:text-lg text-[#F4EBDD]/85 leading-relaxed max-w-xl">
              Fourteen brass fanoos lanterns vanished from the old city before dusk. Traverse moonlit rooftops, evade the night watch, uncover hidden phosphor clues, and reveal what lies beneath Godown No. 3.
            </p>

            {/* Difficulty Selector */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-3 max-w-xl">
                <span className="text-sm font-semibold text-[#F4EBDD]">Difficulty</span>
                <span className="text-xs text-[#F4EBDD]/70">
                  {selectedDiff.subtitle} · Hints: {selectedDiff.hintFrequency}
                </span>
              </div>

              <div className="inline-flex p-1 rounded-lg bg-[#26394A]/90 border border-[#F4EBDD]/15 gap-1">
                {Object.values(DIFFICULTIES).map((diff) => {
                  const active = difficulty === diff.id;
                  return (
                    <button
                      key={diff.id}
                      type="button"
                      onClick={() => onSelectDifficulty(diff.id)}
                      className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? "bg-[#E8B45B] text-[#182536]"
                          : "text-[#F4EBDD]/80 hover:text-[#F4EBDD] hover:bg-[#182536]/50"
                      }`}
                    >
                      {diff.label}
                    </button>
                  );
                })}
              </div>

              <p className="text-sm text-[#F4EBDD]/75 max-w-xl">{selectedDiff.description}</p>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {hasExistingSave && (
                <button
                  type="button"
                  onClick={onContinueGame}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#E8B45B] text-[#182536] font-semibold text-sm hover:bg-[#F4EBDD] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Continue Mission {saveData.currentMission}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onNewGame}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-md font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  hasExistingSave
                    ? "bg-[#26394A] text-[#F4EBDD] border border-[#F4EBDD]/20 hover:bg-[#3E7180]"
                    : "bg-[#E8B45B] text-[#182536] hover:bg-[#F4EBDD]"
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>New Game</span>
              </button>

              <button
                type="button"
                onClick={onOpenJournal}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-md bg-[#26394A]/80 text-[#F4EBDD] border border-[#F4EBDD]/15 text-sm font-medium hover:bg-[#26394A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#E8B45B]" />
                <span>Clue Journal</span>
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-md bg-[#26394A]/80 text-[#F4EBDD] border border-[#F4EBDD]/15 text-sm font-medium hover:bg-[#26394A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Settings className="w-4 h-4 text-[#8FB7A6]" />
                <span>Settings</span>
              </button>
            </div>

            {/* Explorer Profile Switcher for Express/MongoDB Persistence */}
            <form
              onSubmit={handleProfileApply}
              className="pt-3 flex flex-wrap items-center gap-2 text-xs text-[#F4EBDD]/75"
            >
              <label htmlFor="player-id-input" className="inline-flex items-center gap-1.5 font-medium">
                <User className="w-3.5 h-3.5 text-[#E8B45B]" />
                <span>Player ID:</span>
              </label>
              <input
                id="player-id-input"
                type="text"
                value={playerInput}
                onChange={(e) => setPlayerInput(e.target.value)}
                maxLength={48}
                className="px-2.5 py-1.5 rounded bg-[#26394A] border border-[#F4EBDD]/20 text-[#F4EBDD] font-mono text-xs focus:outline-none focus:border-[#E8B45B]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-[#3E7180] text-[#F4EBDD] font-medium hover:bg-[#4c8899] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Load / Switch
              </button>
              <span className="text-[#8FB7A6]">
                Storage: {dbMode === "mongodb" ? "MongoDB Connected" : dbMode === "memory-fallback" ? "Server Memory + Local Sync" : "Local Fallback"}
              </span>
              {profileNotice && <span className="w-full text-[#E8B45B]">{profileNotice}</span>}
            </form>
          </div>

          {/* Right Column: Heroine & Miko Quick Preview */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-4 items-stretch">
            <div className="bg-[#26394A]/90 border border-[#F4EBDD]/15 rounded-xl p-3 flex flex-col">
              <PortraitFrame
                src={ASSETS.heroinePortrait}
                alt="Heroine in navy embroidered hood with burgundy lining holding brass fanoos"
                fallbackTitle="The Investigator"
                aspectClass="aspect-[3/4]"
              />
              <div className="pt-3">
                <p className="text-xs text-[#E8B45B] font-medium">Protagonist</p>
                <p className="font-display text-base font-bold text-[#F4EBDD]">Zoya</p>
                <p className="text-xs text-[#F4EBDD]/70 mt-1">
                  Equipped with Rescue Line &amp; Brass Fanoos
                </p>
              </div>
            </div>

            <div className="bg-[#26394A]/90 border border-[#F4EBDD]/15 rounded-xl p-3 flex flex-col justify-between">
              <PortraitFrame
                src={ASSETS.mikoPortrait}
                alt="Miko companion wearing terracotta-orange jacket and clue satchel"
                fallbackTitle="Miko"
                aspectClass="aspect-square"
              />
              <div className="pt-3">
                <p className="text-xs text-[#C56B4B] font-medium">Companion</p>
                <p className="font-display text-base font-bold text-[#F4EBDD]">Miko</p>
                <p className="text-xs text-[#F4EBDD]/70 mt-1">
                  Bazaar scout, keen eyes, and dry humor on dark rooftops.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#F4EBDD]/10 text-xs font-mono tabular-nums text-[#8FB7A6]">
                Clues: {(saveData.collectedClues || []).length} / 6
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 1 Missions Breakdown */}
      <section id="missions" className="max-w-[1280px] mx-auto w-full px-6 py-12 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#E8B45B] tracking-wide">
              Chapter 1 Progression
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4EBDD] mt-1">
              Three Connected Bazaar Sectors
            </h2>
          </div>
          <p className="text-sm text-[#F4EBDD]/70 max-w-md">
            Checkpoints preserve your collected clues automatically. Unlock each sector in sequence or replay completed missions.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {MISSIONS.map((m) => {
            const isCompleted = completedSet.has(m.id);
            const isUnlocked = m.id <= maxUnlockedMission || isCompleted;
            const cluesFoundInMission = m.requiredClues.filter((cid) =>
              (saveData.collectedClues || []).includes(cid)
            ).length;

            return (
              <article
                key={m.id}
                className="bg-[#26394A] border border-[#F4EBDD]/12 rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#E8B45B]">
                      {m.code} · {m.urduSign}
                    </span>
                    <span
                      className={`font-medium ${
                        isCompleted
                          ? "text-[#8FB7A6]"
                          : isUnlocked
                          ? "text-[#F4EBDD]/80"
                          : "text-[#F4EBDD]/45"
                      }`}
                    >
                      {isCompleted ? "Completed" : isUnlocked ? "Available" : "Locked"}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#F4EBDD]">{m.title}</h3>
                  <p className="text-sm text-[#F4EBDD]/75 leading-relaxed">{m.briefing}</p>
                </div>

                <div className="space-y-4 pt-3 border-t border-[#F4EBDD]/10">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#F4EBDD]/75">
                    <span>
                      Clues: {cluesFoundInMission}/{m.requiredClues.length}
                    </span>
                    <span>{m.requiresSwitch ? "Stealth + Switch Puzzle" : "Traversal + Clues"}</span>
                  </div>

                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => onStartMission(m.id)}
                    className={`w-full py-2.5 px-4 rounded-md text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isUnlocked
                        ? "bg-[#3E7180] text-[#F4EBDD] hover:bg-[#E8B45B] hover:text-[#182536]"
                        : "bg-[#182536]/60 text-[#F4EBDD]/40 cursor-not-allowed"
                    }`}
                  >
                    {isCompleted
                      ? `Replay ${m.code}`
                      : isUnlocked
                      ? `Play ${m.code}`
                      : `Complete Mission ${m.id - 1} First`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Characters & Signature Tools */}
      <section
        id="characters"
        className="max-w-[1280px] mx-auto w-full px-6 py-10 border-t border-[#F4EBDD]/10 grid md:grid-cols-2 gap-8"
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[#E8B45B]">
            <Compass className="w-5 h-5" />
            <h3 className="font-display text-xl font-bold text-[#F4EBDD]">
              Rescue Line [Q]
            </h3>
          </div>
          <p className="text-sm text-[#F4EBDD]/75 leading-relaxed">
            Latch onto antique brass anchor rings suspended above bazaar alleys and warehouse chasms to swing smoothly across gaps no jump can reach.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[#8FB7A6]">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-display text-xl font-bold text-[#F4EBDD]">
              Brass Fanoos [F] &amp; Stealth [S]
            </h3>
          </div>
          <p className="text-sm text-[#F4EBDD]/75 leading-relaxed">
            Raise your Fanoos to illuminate pitch-black warehouse corridors and expose hidden phosphor wall marks—or extinguish it and crouch inside draped cloth alcoves when watchmen patrol nearby.
          </p>
        </div>
      </section>

      <footer className="mt-auto border-t border-[#F4EBDD]/10 py-6 px-6">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#F4EBDD]/60">
          <span>JurniPop · Chapter 1: The Dark Lantern Bazaar</span>
          <span className="inline-flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-[#8FB7A6]" />
            <span>Controls: A/D Move · Space/W Jump · S Hide · F Fanoos · Q Rescue Line · E Interact</span>
          </span>
        </div>
      </footer>
    </div>
  );
}

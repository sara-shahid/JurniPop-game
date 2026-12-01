import { useEffect, useState } from "react";
import { ArrowRight, FastForward, Compass } from "lucide-react";
import { ASSETS, CHARACTER_INTRO } from "../data/gameData.js";
import { voiceManager } from "../game/voiceManager.js";

function FullBodyArt({ src, alt, fallbackName }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="aspect-[3/4] w-full rounded-xl bg-[#EAD4B0] border border-[#A67C4B]/40 flex flex-col items-center justify-center p-6 text-[#2A1E17]">
        <Compass className="w-8 h-8 text-[#C56B4B] mb-2" />
        <span className="font-display text-lg font-bold">{fallbackName}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="aspect-[3/4] w-full max-h-[420px] object-cover object-top rounded-xl border-2 border-[#C56B4B]/45 shadow-lg"
    />
  );
}

export default function CharacterIntroScreen({
  settings,
  companionEnabled = true,
  onContinue,
  onSkip,
}) {
  const [lineIndex, setLineIndex] = useState(0);
  const rawLines = CHARACTER_INTRO.dialogue;
  const filteredLines = companionEnabled
    ? rawLines
    : rawLines.filter((l) => l.speaker !== "Miko");
  const lines = filteredLines.length
    ? filteredLines
    : [
        {
          speaker: "Burka Avenger",
          line: "Morning light is over Gulzar Village. Let's search quietly on our own.",
        },
      ];
  const safeIndex = Math.min(lineIndex, lines.length - 1);
  const activeLine = lines[safeIndex];
  const isLastLine = safeIndex >= lines.length - 1;

  useEffect(() => {
    if (!activeLine) return undefined;
    voiceManager.configure({ ...(settings || {}), companionEnabled });
    voiceManager.speakLine({
      speaker: activeLine.speaker,
      text: activeLine.line,
    });
    return () => {
      voiceManager.stop();
    };
  }, [activeLine, settings, companionEnabled]);

  const handleNextOrContinue = () => {
    voiceManager.stop();
    if (!isLastLine) {
      setLineIndex((i) => i + 1);
    } else {
      onContinue();
    }
  };

  return (
    <main className="min-h-[100dvh] w-full overflow-x-hidden bg-gradient-to-br from-[#F4EBDD] via-[#EAD4B0] to-[#D8B886] text-[#2A1E17] flex flex-col justify-between px-4 py-4 sm:px-10 sm:py-8 animate-jurni-enter">
      {/* Header Row */}
      <div className="max-w-[1200px] w-full mx-auto flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#5E7347]">
            {companionEnabled ? "Meet Your Team" : "Solo Story"}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A1E17]">
            {companionEnabled ? "Meet the Heroes" : "Burka Avenger · Solo"}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            voiceManager.stop();
            onSkip();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#3B281E]/12 hover:bg-[#3B281E]/20 text-[#2A1E17] text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Skip Intro</span>
          <FastForward className="w-4 h-4" />
        </button>
      </div>

      {/* Full-Body Character Showcase */}
      <div
        className={`max-w-[1200px] w-full mx-auto grid ${
          companionEnabled ? "md:grid-cols-2" : "max-w-2xl grid-cols-1"
        } gap-6 sm:gap-8 my-6 items-stretch`}
      >
        {/* Heroine — subtle navy costume accent */}
        <article className="bg-[#F4EBDD]/90 border border-[#1E3046]/35 rounded-2xl p-4 sm:p-5 shadow-md grid sm:grid-cols-12 gap-5 items-center">
          <div className="sm:col-span-6">
            <FullBodyArt
              src={ASSETS.heroineFullBody}
              alt="Full-body illustration of Burka Avenger in navy-blue gold-embroidered outfit with burgundy cape lining and dark brown hair"
              fallbackName={CHARACTER_INTRO.heroine.name}
            />
          </div>
          <div className="sm:col-span-6 space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1E3046]">
              {CHARACTER_INTRO.heroine.role}
            </span>
            <h2 className="font-display text-2xl font-bold text-[#2A1E17]">
              {CHARACTER_INTRO.heroine.name}
            </h2>
            <p className="text-sm text-[#2A1E17]/85 leading-relaxed">
              {CHARACTER_INTRO.heroine.bio}
            </p>
            <div className="pt-2 border-t border-[#5C3D28]/15 text-xs font-medium text-[#5C3D28]">
              Tools: Rope · Lamp [F] · Clue Book
            </div>
          </div>
        </article>

        {/* Companion: Miko (hidden completely in Solo mode) */}
        {companionEnabled && (
          <article className="bg-[#F4EBDD]/90 border border-[#C56B4B]/40 rounded-2xl p-4 sm:p-5 shadow-md grid sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-6">
              <FullBodyArt
                src={ASSETS.mikoFullBody}
                alt="Full-body illustration of Miko wearing terracotta-orange jacket, navy trousers, and clue satchel"
                fallbackName={CHARACTER_INTRO.miko.name}
              />
            </div>
            <div className="sm:col-span-6 space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#C56B4B]">
                {CHARACTER_INTRO.miko.role}
              </span>
              <h2 className="font-display text-2xl font-bold text-[#2A1E17]">
                {CHARACTER_INTRO.miko.name}
              </h2>
              <p className="text-sm text-[#2A1E17]/85 leading-relaxed">
                {CHARACTER_INTRO.miko.bio}
              </p>
              <div className="pt-2 border-t border-[#5C3D28]/15 text-xs font-medium text-[#5C3D28]">
                Role: Fast Hints · Clue Notes
              </div>
            </div>
          </article>
        )}
      </div>

      {/* Introductory Dialogue Bar — Carved Natural Wood */}
      <div className="max-w-[1200px] w-full mx-auto bg-[#362419] text-[#F4EBDD] rounded-xl border border-[#E8B45B]/55 p-5 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className={activeLine.speaker === "Miko" ? "text-[#C56B4B]" : "text-[#E8B45B]"}>
              {activeLine.speaker}
            </span>
            <span aria-hidden="true" className="text-[#F4EBDD]/40">·</span>
            <span className="font-mono text-[#DFC498]/75 tabular-nums">
              {safeIndex + 1} / {lines.length}
            </span>
          </div>
          <p className="text-sm sm:text-base text-[#F4EBDD] leading-relaxed">
            &ldquo;{activeLine.line}&rdquo;
          </p>
        </div>

        <button
          type="button"
          onClick={handleNextOrContinue}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E8B45B] text-[#2A1E17] font-semibold text-sm hover:bg-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>{isLastLine ? "Continue" : "Next"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </main>
  );
}

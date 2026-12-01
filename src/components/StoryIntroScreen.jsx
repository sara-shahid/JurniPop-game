import { useState } from "react";
import { ArrowLeft, Compass, Flame, Sparkles, Play, Map } from "lucide-react";
import { ASSETS } from "../data/gameData.js";

export default function StoryIntroScreen({
  difficulty,
  onSelectDifficulty,
  onStartFirstLevel,
  onOpenLevelSelect,
  onBackToMenu,
}) {
  const [artFailed, setArtFailed] = useState(false);

  return (
    <main className="relative min-h-[100dvh] w-full overflow-x-hidden bg-gradient-to-br from-[#F4EBDD] via-[#EAD4B0] to-[#D6B684] text-[#2A1E17] flex items-center justify-center p-3 sm:p-6 animate-jurni-enter">
      <div className="w-full max-w-4xl bg-[#F4EBDD]/96 border-2 border-[#A67C4B]/45 rounded-2xl shadow-2xl overflow-hidden grid md:grid-cols-12">
        {/* Left Atmospheric Art Column */}
        <div className="md:col-span-5 relative min-h-[240px] bg-[#5C3D28]">
          {!artFailed && (
            <img
              src={ASSETS.storySunset}
              alt="Sunlit Gulzar Valley arches, trees, and glowing lamps"
              referrerPolicy="no-referrer"
              onError={() => setArtFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#2C1F17]/90 via-[#3B281E]/25 to-transparent" />
          <div className="relative z-10 h-full flex flex-col justify-end p-6 text-[#F4EBDD]">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#E8B45B]">
              6 Connected Lands · 18 Missions
            </span>
            <h2 className="font-display text-2xl font-bold mt-1">
              Gulzar Valley &amp; Beyond
            </h2>
          </div>
        </div>

        {/* Right Briefing & Challenges Column */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5E7347]">
                Story Intro
              </span>
              <button
                type="button"
                onClick={onBackToMenu}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C3D28] hover:text-[#C56B4B] cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Main Menu</span>
              </button>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A1E17]">
              Journey Across Gulzar Valley
            </h1>

            <p className="text-sm sm:text-base text-[#2A1E17]/85 leading-relaxed">
              Begin in sunny Gulzar Village, travel through breezy Whispering Hills, Lotus Canal, Sunset Cove, and Crystal Frost Ridge, and reach the Starlit Citadel for the Festival of Lights!
            </p>

            {/* Core Tools Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#5C3D28]/15">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#3E7180]">
                  <Sparkles className="w-4 h-4" />
                  <span>Pocket Tool [Q]</span>
                </div>
                <p className="text-xs text-[#2A1E17]/75">
                  Swing across gaps on Gold Rope Rings or toss Chime Pebbles for bells and wild boars.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#C56B4B]">
                  <Flame className="w-4 h-4" />
                  <span>Lamp [F]</span>
                </div>
                <p className="text-xs text-[#2A1E17]/75">
                  Find hidden walls, open lotus pads, and melt frost doors.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#5E7347]">
                  <Compass className="w-4 h-4" />
                  <span>Valley Atlas [M]</span>
                </div>
                <p className="text-xs text-[#2A1E17]/75">
                  Walk connecting trails across all 6 lands or fast-travel anytime.
                </p>
              </div>
            </div>

            {/* Difficulty Picker */}
            <div className="pt-2 space-y-2">
              <span className="block text-xs font-bold uppercase tracking-wider text-[#5C3D28]">
                Choose Difficulty
              </span>
              <div className="inline-flex p-1 rounded-lg bg-[#DFC498]/70 border border-[#A67C4B]/30 gap-1">
                {["easy", "medium", "hard"].map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectDifficulty(id)}
                    className={`px-4 py-1.5 rounded-md text-xs font-bold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                      difficulty === id
                        ? "bg-[#3B281E] text-[#E8B45B] shadow-sm"
                        : "text-[#2A1E17]/75 hover:text-[#2A1E17]"
                    }`}
                  >
                    {id}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#5C3D28]/15">
            <button
              type="button"
              onClick={onOpenLevelSelect}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#EAD4B0] border border-[#A67C4B]/40 text-[#2A1E17] text-sm font-semibold hover:bg-[#DFC498] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Map className="w-4 h-4 text-[#3E7180]" />
              <span>See All 6 Lands</span>
            </button>

            <button
              type="button"
              onClick={onStartFirstLevel}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#3B281E] text-[#E8B45B] text-sm font-semibold hover:bg-[#C56B4B] hover:text-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap shadow-md"
            >
              <Play className="w-4 h-4" />
              <span>Start in Gulzar Village</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

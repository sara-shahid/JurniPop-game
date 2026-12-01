import { useState } from "react";
import { ArrowLeft, CheckCircle2, Lock, Play, Compass, Lamp, Flag, Sparkles } from "lucide-react";
import {
  DIFFICULTIES,
  LANTERNS,
  LEVELS,
  OPTIONAL_CHALLENGES,
  getMissionsForLevel,
} from "../data/gameData.js";

function LevelPreview({ src, title }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="h-28 w-full bg-[#5C3D28] flex items-center justify-center text-[#E8B45B]">
        <Compass className="w-7 h-7" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-28 sm:h-full w-full object-cover"
    />
  );
}

export default function LevelSelectScreen({
  saveData,
  difficulty,
  onSelectDifficulty,
  onStartMission,
  onOpenAtlas,
  onBack,
}) {
  const completedSet = new Set(saveData.completedMissions || []);
  const freeRoam = Boolean(saveData.freeRoamFestival || completedSet.has(18));
  const maxUnlocked = freeRoam
    ? 18
    : Math.min(
        18,
        Math.max(saveData.currentMission || 1, ...Array.from(completedSet).map((m) => m + 1), 1)
      );
  const collectedClues = new Set(saveData.collectedClues || []);
  const recoveredSet = new Set(saveData.recoveredLanterns || []);
  const optionalSet = new Set(saveData.completedOptionalChallenges || []);

  return (
    <main className="min-h-[100dvh] w-full overflow-x-hidden bg-gradient-to-br from-[#F4EBDD] via-[#EAD4B0] to-[#D8B886] text-[#2A1E17] px-4 sm:px-6 py-5 sm:py-8 animate-jurni-enter">
      <div className="max-w-[1220px] mx-auto space-y-6 sm:space-y-8">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3E7180] hover:text-[#C56B4B] cursor-pointer mb-1 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Main Menu</span>
            </button>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#2A1E17]">
              Gulzar Valley · 6 Lands &amp; 18 Missions
            </h1>
            <p className="text-xs sm:text-sm text-[#5C3D28]">
              Explore 6 connected lands, 18 missions, and 12 bonus side tasks ({recoveredSet.size}/{LANTERNS.length} lamps · {optionalSet.size}/{OPTIONAL_CHALLENGES.length} side tasks).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onOpenAtlas && (
              <button
                type="button"
                onClick={onOpenAtlas}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#141E30] text-[#E8B45B] text-xs font-bold hover:bg-[#3E7180] hover:text-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap shadow-sm"
              >
                <Compass className="w-4 h-4" />
                <span>Open Valley Atlas</span>
              </button>
            )}

            {/* Difficulty Selector */}
            <div className="flex flex-col items-start sm:items-end gap-1">
              <span className="text-xs font-semibold text-[#5C3D28]">
                Difficulty: {DIFFICULTIES[difficulty]?.subtitle}
              </span>
              <div className="inline-flex flex-wrap p-1 rounded-lg bg-[#DFC498]/80 border border-[#A67C4B]/35 gap-1">
                {Object.values(DIFFICULTIES).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onSelectDifficulty(d.id)}
                    className={`px-3 sm:px-4 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      difficulty === d.id
                        ? "bg-[#3B281E] text-[#E8B45B] shadow-sm"
                        : "text-[#2A1E17]/75 hover:text-[#2A1E17]"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {freeRoam && (
          <div className="rounded-xl bg-[#141E30] text-[#F4EBDD] border border-[#E8B45B]/55 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm">
              <Sparkles className="w-5 h-5 text-[#E8B45B] shrink-0" />
              <span>
                <strong>Free-Roam Festival Mode Active:</strong> Every land, gate, and mission across Gulzar Valley is unlocked!
              </span>
            </div>
          </div>
        )}

        {/* 6 Levels -> 3 Missions Inside Each Level */}
        <div className="space-y-6">
          {LEVELS.map((level) => {
            const levelMissions = getMissionsForLevel(level.id);
            const levelLanterns = LANTERNS.filter((l) => l.levelId === level.id);
            const levelLanternsDone = levelLanterns.filter((l) => recoveredSet.has(l.id)).length;
            const levelOptional = OPTIONAL_CHALLENGES.filter((c) => c.levelId === level.id);
            const levelOptionalDone = levelOptional.filter((c) => optionalSet.has(c.id)).length;

            return (
              <section
                key={level.id}
                className="rounded-2xl bg-[#F4EBDD]/92 border-2 border-[#A67C4B]/45 shadow-lg overflow-hidden"
              >
                <div className="grid md:grid-cols-12 bg-[#362419] text-[#F4EBDD] border-b border-[#E8B45B]/35">
                  <div className="md:col-span-3 relative">
                    <LevelPreview src={level.image} title={level.name} />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#362419]/80 hidden md:block" />
                  </div>
                  <div className="md:col-span-9 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#E8B45B]">
                        <span>{level.badge}</span>
                        <span>·</span>
                        <span>{level.timeLabel}</span>
                      </div>
                      <h2 className="font-display text-2xl font-bold">
                        {level.name}{" "}
                        {level.urduLabel && (
                          <span className="text-base font-normal text-[#DFC498]/85 ml-1">
                            ({level.urduLabel})
                          </span>
                        )}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#DFC498]">{level.subtitle}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2A1E17]/80 border border-[#E8B45B]/35 text-xs font-mono text-[#FFE59E]">
                        <Lamp className="w-4 h-4 text-[#E8B45B]" />
                        <span>
                          Lamps: {levelLanternsDone}/{levelLanterns.length}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2A1E17]/80 border border-[#3E7180]/45 text-xs font-mono text-[#8FB7A6]">
                        <Flag className="w-3.5 h-3.5" />
                        <span>
                          Side Tasks: {levelOptionalDone}/{levelOptional.length}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Three Missions Inside Each Level */}
                <div className="p-4 sm:p-5 grid md:grid-cols-3 gap-4">
                  {levelMissions.map((mission) => {
                    const isCompleted = completedSet.has(mission.id);
                    const isUnlocked = freeRoam || mission.id <= maxUnlocked || isCompleted;
                    const cluesInMission = mission.requiredClues.filter((id) =>
                      collectedClues.has(id)
                    ).length;
                    const lanternsInMission = (mission.lanternIds || []).filter((id) =>
                      recoveredSet.has(id)
                    ).length;

                    return (
                      <article
                        key={mission.id}
                        className={`rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all ${
                          isUnlocked
                            ? "bg-white/80 border-[#A67C4B]/45 shadow-sm"
                            : "bg-[#DFC8A2]/55 border-[#5C3D28]/20 opacity-80"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs font-bold">
                            <span className="text-[#C56B4B]">
                              Mission {mission.id} · {mission.activityType}
                            </span>
                            {isCompleted ? (
                              <span className="inline-flex items-center gap-1 text-[#5E7347]">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Done</span>
                              </span>
                            ) : isUnlocked ? (
                              <span className="text-[#3E7180]">Open</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[#5C3D28]/70">
                                <Lock className="w-3.5 h-3.5" />
                                <span>Locked</span>
                              </span>
                            )}
                          </div>

                          <h3 className="font-display text-lg sm:text-xl font-bold text-[#2A1E17]">
                            {mission.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#2A1E17]/80 leading-relaxed">
                            {mission.subtitle}
                          </p>
                        </div>

                        <div className="space-y-3 pt-3 border-t border-[#5C3D28]/15">
                          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#5C3D28]">
                            <span>
                              Lamps: {lanternsInMission}/{(mission.lanternIds || []).length}
                            </span>
                            <span>
                              Clues: {cluesInMission}/{mission.requiredClues.length}
                            </span>
                          </div>

                          <button
                            type="button"
                            disabled={!isUnlocked}
                            onClick={() => onStartMission(mission.id)}
                            className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                              isUnlocked
                                ? "bg-[#3B281E] text-[#E8B45B] hover:bg-[#C56B4B] hover:text-[#F4EBDD] cursor-pointer shadow-sm"
                                : "bg-[#5C3D28]/20 text-[#2A1E17]/45 cursor-not-allowed"
                            }`}
                          >
                            {isUnlocked ? (
                              <>
                                <Play className="w-4 h-4" />
                                <span>
                                  {isCompleted ? `Play Again: Mission ${mission.id}` : `Play Mission ${mission.id}`}
                                </span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-4 h-4" />
                                <span>Finish Mission {mission.id - 1}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}

import { useState } from "react";
import {
  X,
  Compass,
  MapPin,
  Lamp,
  Sparkles,
  CheckCircle2,
  Lock,
  Navigation,
  Play,
  Flag,
} from "lucide-react";
import {
  LANTERNS,
  LEVELS,
  MISSIONS,
  OPTIONAL_CHALLENGES,
} from "../data/gameData.js";

export default function ValleyAtlasMap({
  saveData,
  currentLevelId = 1,
  activeMissionId = 1,
  isInGame = false,
  onTravelToLevel,
  onStartMission,
  onClose,
}) {
  const [selectedLevelId, setSelectedLevelId] = useState(currentLevelId || 1);

  const completedSet = new Set(saveData?.completedMissions || []);
  const recoveredSet = new Set(saveData?.recoveredLanterns || []);
  const optionalSet = new Set(saveData?.completedOptionalChallenges || []);
  const discoveredSet = new Set(
    Array.isArray(saveData?.discoveredRegions) && saveData.discoveredRegions.length
      ? saveData.discoveredRegions
      : [1]
  );
  const freeRoam = Boolean(saveData?.freeRoamFestival || completedSet.has(18));

  const maxUnlockedMission = freeRoam
    ? 18
    : Math.min(
        18,
        Math.max(saveData?.currentMission || 1, ...Array.from(completedSet).map((m) => m + 1), 1)
      );

  const selectedLevel = LEVELS.find((l) => l.id === selectedLevelId) || LEVELS[0];
  const selectedMissions = MISSIONS.filter((m) => m.levelId === selectedLevel.id);
  const selectedLanterns = LANTERNS.filter((l) => l.levelId === selectedLevel.id);
  const selectedOptional = OPTIONAL_CHALLENGES.filter((c) => c.levelId === selectedLevel.id);

  const isRegionUnlocked = (lvl) => {
    if (freeRoam || discoveredSet.has(lvl.id) || lvl.id === 1) return true;
    return lvl.missionIds.some((mId) => mId <= maxUnlockedMission || completedSet.has(mId));
  };

  // Build unique edges between connected levels
  const edges = [];
  const seenEdges = new Set();
  for (const lvl of LEVELS) {
    for (const targetId of lvl.connectedTo || []) {
      const key = lvl.id < targetId ? `${lvl.id}-${targetId}` : `${targetId}-${lvl.id}`;
      if (seenEdges.has(key)) continue;
      seenEdges.add(key);
      const target = LEVELS.find((l) => l.id === targetId);
      if (target) {
        edges.push({
          key,
          from: lvl,
          to: target,
          isFestivalLoop: (lvl.id === 6 && target.id === 1) || (lvl.id === 1 && target.id === 6),
        });
      }
    }
  }

  const selectedUnlocked = isRegionUnlocked(selectedLevel);
  const selectedDoneLanterns = selectedLanterns.filter((l) => recoveredSet.has(l.id)).length;
  const selectedDoneOptional = selectedOptional.filter((c) => optionalSet.has(c.id)).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141E30]/85 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Valley Atlas Map"
    >
      <div className="w-full max-w-5xl max-h-[94dvh] bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        {/* Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 bg-[#141E30] text-[#F4EBDD] border-b border-[#E8B45B]/45">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-[#E8B45B]" />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold">
                Gulzar Valley Atlas
              </h2>
              <p className="text-[11px] text-[#DFC498]">
                {freeRoam
                  ? "Free-Roam Festival Mode: All 6 connected lands open to travel!"
                  : "Walk through trails to connect all 6 lands, or jump back to any land you visited."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {freeRoam && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#E8B45B] text-[#141E30] px-2.5 py-1 text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Festival Open</span>
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
              aria-label="Close Valley Atlas"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-3.5 sm:p-6 grid lg:grid-cols-12 gap-4 sm:gap-5">
          {/* Left: Interactive Connected Map */}
          <div className="lg:col-span-7 space-y-3">
            <div className="relative w-full aspect-[16/10] min-h-[240px] rounded-xl border-2 border-[#A67C4B]/55 bg-gradient-to-br from-[#EFE0C2] via-[#E4CCA0] to-[#D4B37E] overflow-hidden shadow-inner">
              {/* Decorative contour grid + compass rose */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="valleyRiver" x1="0" y1="0.8" x2="1" y2="0.2">
                    <stop offset="0%" stopColor="#3E7180" stopOpacity="0.25" />
                    <stop offset="50%" stopColor="#4F97AC" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#A6D0E3" stopOpacity="0.22" />
                  </linearGradient>
                </defs>
                {/* Gentle river / valley stream */}
                <path
                  d="M 5 85 Q 32 58, 52 64 T 94 25"
                  fill="none"
                  stroke="url(#valleyRiver)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />

                {/* Connected trails */}
                {edges.map((edge) => {
                  const openEdge =
                    freeRoam ||
                    (isRegionUnlocked(edge.from) && isRegionUnlocked(edge.to));
                  return (
                    <line
                      key={edge.key}
                      x1={edge.from.atlasPos.x}
                      y1={edge.from.atlasPos.y}
                      x2={edge.to.atlasPos.x}
                      y2={edge.to.atlasPos.y}
                      stroke={
                        edge.isFestivalLoop
                          ? "#C56B4B"
                          : openEdge
                          ? "#3B281E"
                          : "#5C3D28"
                      }
                      strokeWidth={edge.isFestivalLoop ? "0.9" : "1.4"}
                      strokeDasharray={
                        edge.isFestivalLoop || !openEdge ? "2.5 2" : undefined
                      }
                      strokeOpacity={openEdge ? 0.85 : 0.35}
                    />
                  );
                })}
              </svg>

              {/* Compass badge */}
              <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[#141E30]/82 text-[#E8B45B] text-[10px] font-bold tracking-wider uppercase pointer-events-none">
                Gulzar Valley · 6 Lands
              </div>

              {/* Region Nodes */}
              {LEVELS.map((lvl) => {
                const unlocked = isRegionUnlocked(lvl);
                const isSelected = lvl.id === selectedLevel.id;
                const isCurrent = lvl.id === currentLevelId;
                const doneCount = lvl.missionIds.filter((mId) => completedSet.has(mId)).length;
                const allDone = doneCount === lvl.missionIds.length;

                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setSelectedLevelId(lvl.id)}
                    style={{
                      left: `${lvl.atlasPos.x}%`,
                      top: `${lvl.atlasPos.y}%`,
                      transform: "translate(-50%, -50%)",
                    }}
                    className={`absolute z-10 flex flex-col items-center gap-0.5 cursor-pointer group transition-transform ${
                      isSelected ? "scale-110 z-20" : "hover:scale-105"
                    }`}
                  >
                    <span
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center font-mono text-xs font-bold shadow-md transition-colors ${
                        isSelected
                          ? "bg-[#E8B45B] border-[#141E30] text-[#141E30] ring-4 ring-[#141E30]/25"
                          : allDone
                          ? "bg-[#5E7347] border-[#F4EBDD] text-[#F4EBDD]"
                          : unlocked
                          ? "bg-[#141E30] border-[#E8B45B] text-[#FFE59E]"
                          : "bg-[#8D7355] border-[#F4EBDD]/70 text-[#F4EBDD]/80"
                      }`}
                    >
                      {unlocked ? lvl.id : <Lock className="w-3.5 h-3.5" />}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] sm:text-[11px] font-bold whitespace-nowrap shadow-sm border ${
                        isCurrent
                          ? "bg-[#C56B4B] text-[#F4EBDD] border-[#F4EBDD]"
                          : isSelected
                          ? "bg-[#141E30] text-[#E8B45B] border-[#E8B45B]/60"
                          : "bg-[#F4EBDD]/95 text-[#141E30] border-[#5C3D28]/30"
                      }`}
                    >
                      {lvl.name.split(" ")[0]} {doneCount}/3
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C3D28] px-1">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C56B4B] inline-block" />
                  <span>You Are Here</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#141E30] border border-[#E8B45B] inline-block" />
                  <span>Open Land</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#5E7347] inline-block" />
                  <span>All 3 Missions Done</span>
                </span>
              </div>
              <span className="font-mono font-semibold text-[#141E30]">
                Lamps: {recoveredSet.size}/{LANTERNS.length} · Side Tasks: {optionalSet.size}/{OPTIONAL_CHALLENGES.length}
              </span>
            </div>
          </div>

          {/* Right: Selected Region Details & Travel */}
          <div className="lg:col-span-5 rounded-xl bg-white/85 border border-[#A67C4B]/45 p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C56B4B]">
                    <span>{selectedLevel.badge}</span>
                    <span>·</span>
                    <span>{selectedLevel.timeLabel}</span>
                    {selectedLevel.urduLabel && (
                      <>
                        <span>·</span>
                        <span className="font-normal text-[#3E7180]">{selectedLevel.urduLabel}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#141E30] mt-0.5">
                    {selectedLevel.name}
                  </h3>
                </div>
                {currentLevelId === selectedLevel.id && isInGame && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#C56B4B]/15 text-[#C56B4B] text-[11px] font-bold whitespace-nowrap">
                    <MapPin className="w-3 h-3" />
                    <span>Here</span>
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-[#2A1E17]/85 leading-relaxed">
                {selectedLevel.subtitle}
              </p>

              {/* Region stats */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-[#F4EBDD] border border-[#A67C4B]/30 px-3 py-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[#5C3D28] font-medium">
                    <Lamp className="w-3.5 h-3.5 text-[#E8B45B]" />
                    <span>Lamps</span>
                  </span>
                  <strong className="font-mono text-[#141E30]">
                    {selectedDoneLanterns}/{selectedLanterns.length}
                  </strong>
                </div>
                <div className="rounded-lg bg-[#F4EBDD] border border-[#A67C4B]/30 px-3 py-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[#5C3D28] font-medium">
                    <Flag className="w-3.5 h-3.5 text-[#3E7180]" />
                    <span>Side Tasks</span>
                  </span>
                  <strong className="font-mono text-[#141E30]">
                    {selectedDoneOptional}/{selectedOptional.length}
                  </strong>
                </div>
              </div>

              {/* Connected To */}
              <div className="text-xs text-[#3E7180]">
                <span className="font-semibold text-[#141E30]">Walkable Trails To: </span>
                {(selectedLevel.connectedTo || [])
                  .map((id) => LEVELS.find((l) => l.id === id)?.name)
                  .filter(Boolean)
                  .join(" · ")}
              </div>

              {/* 3 Missions in Selected Region */}
              <div className="space-y-2 pt-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C3D28]">
                  Missions in {selectedLevel.name}
                </p>
                {selectedMissions.map((m) => {
                  const done = completedSet.has(m.id);
                  const mOpen = freeRoam || m.id <= maxUnlockedMission || done;
                  const isActive = isInGame && activeMissionId === m.id;
                  return (
                    <div
                      key={m.id}
                      className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 text-xs ${
                        isActive
                          ? "bg-[#E8B45B]/25 border-[#E8B45B]"
                          : mOpen
                          ? "bg-[#F4EBDD]/70 border-[#A67C4B]/35"
                          : "bg-[#EAD4B0]/45 border-[#5C3D28]/20 opacity-75"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-bold text-[#141E30]">
                          <span className="text-[#C56B4B] shrink-0">Mission {m.id}:</span>
                          <span className="truncate">{m.title}</span>
                        </div>
                        <p className="text-[11px] text-[#5C3D28] truncate">{m.activityType}</p>
                      </div>
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-[#5E7347] shrink-0" />
                      ) : mOpen ? (
                        onStartMission ? (
                          <button
                            type="button"
                            onClick={() => onStartMission(m.id)}
                            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#141E30] text-[#E8B45B] font-semibold hover:bg-[#3E7180] hover:text-[#F4EBDD] cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            <span>{isInGame ? "Focus" : "Play"}</span>
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-[#3E7180] shrink-0">Open</span>
                        )
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[#5C3D28]/60 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Travel CTA */}
            <div className="pt-3 border-t border-[#1E3046]/15 flex flex-wrap items-center justify-between gap-2">
              {selectedUnlocked ? (
                <button
                  type="button"
                  onClick={() => {
                    if (onTravelToLevel) {
                      onTravelToLevel(selectedLevel.id);
                    } else if (onStartMission) {
                      onStartMission(selectedLevel.missionIds[0]);
                    }
                    onClose?.();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#141E30] text-[#E8B45B] font-bold text-sm hover:bg-[#3E7180] hover:text-[#F4EBDD] transition-colors cursor-pointer shadow-md"
                >
                  <Navigation className="w-4 h-4" />
                  <span>
                    {isInGame && currentLevelId === selectedLevel.id
                      ? `Stay in ${selectedLevel.name}`
                      : `Travel to ${selectedLevel.name}`}
                  </span>
                </button>
              ) : (
                <div className="w-full text-center py-2 px-3 rounded-lg bg-[#EAD4B0]/70 text-xs font-semibold text-[#5C3D28]">
                  <Lock className="w-3.5 h-3.5 inline mr-1.5" />
                  <span>{selectedLevel.unlockRule}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

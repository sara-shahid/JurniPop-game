import { X, BookOpen, CheckCircle2, Lock } from "lucide-react";
import { ASSETS, CLUES, MISSIONS } from "../data/gameData.js";

export default function JournalModal({ collectedClues = [], collectedFragments = [], onClose }) {
  const clueSet = new Set(collectedClues);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0d1522]/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Clue Journal"
    >
      <div className="w-full max-w-4xl max-h-[88vh] bg-[#182536] border border-[#F4EBDD]/20 rounded-xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#F4EBDD]/12 bg-[#26394A]/60">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#E8B45B]" />
            <h2 className="font-display text-xl font-bold text-[#F4EBDD]">
              Clue Journal — The Dark Lantern Bazaar
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[#F4EBDD]/75 hover:text-[#F4EBDD] hover:bg-[#182536] cursor-pointer"
            aria-label="Close Journal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-6">
          {/* Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F4EBDD]/10 text-sm">
            <div className="flex items-center gap-3">
              <img
                src={ASSETS.heroinePortrait}
                alt="Zoya"
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-md object-cover object-top border border-[#E8B45B]/40"
              />
              <div>
                <p className="font-semibold text-[#F4EBDD]">Investigation Progress</p>
                <p className="text-xs text-[#F4EBDD]/70">
                  Examine rooftops, shine your Fanoos on shadowed walls, and unlock sealed lanes.
                </p>
              </div>
            </div>
            <div className="font-mono tabular-nums text-xs sm:text-sm text-[#E8B45B]">
              Clues: {collectedClues.length} / {CLUES.length} · Fragments: {collectedFragments.length} / 10
            </div>
          </div>

          {/* Clues grouped by Mission */}
          <div className="space-y-6">
            {MISSIONS.map((mission) => {
              const missionClues = CLUES.filter((c) => c.mission === mission.id);
              return (
                <div key={mission.id} className="space-y-3">
                  <h3 className="font-display text-base font-bold text-[#E8B45B]">
                    {mission.code}: {mission.title}
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {missionClues.map((clue) => {
                      const found = clueSet.has(clue.id);
                      return (
                        <div
                          key={clue.id}
                          className={`rounded-lg p-4 border ${
                            found
                              ? "bg-[#26394A] border-[#8FB7A6]/40"
                              : "bg-[#26394A]/40 border-[#F4EBDD]/10"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="font-semibold text-sm text-[#F4EBDD]">
                              {found ? clue.title : "Undiscovered Evidence"}
                            </span>
                            {found ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8FB7A6]">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Recorded</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#F4EBDD]/50">
                                <Lock className="w-3.5 h-3.5" />
                                <span>Unfound</span>
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-[#E8B45B]/85 mb-2">
                            Location: {clue.location}
                            {clue.requiresFanoos ? " · Requires Fanoos [F]" : ""}
                          </p>

                          <p className="text-xs sm:text-sm text-[#F4EBDD]/80 leading-relaxed">
                            {found
                              ? clue.summary
                              : "Explore this sector carefully and press [E] near glowing evidence scrolls or Fanoos wall marks."}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

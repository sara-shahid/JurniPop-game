import { useState } from "react";
import { X, BookOpen, CheckCircle2, Lock, Compass, Coins, Lamp, Sparkles, Link2, Flag } from "lucide-react";
import {
  ASSETS,
  CLUES,
  LANTERNS,
  LEVELS,
  LIVING_EVIDENCE_LINKS,
  MISSIONS,
  OPTIONAL_CHALLENGES,
  UPGRADES,
} from "../data/gameData.js";

function JournalPortrait() {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-11 h-11 rounded-md bg-[#EAD4B0] border border-[#1E3046]/40 flex items-center justify-center shrink-0">
        <Compass className="w-5 h-5 text-[#1E3046]" />
      </div>
    );
  }

  return (
    <img
      src={ASSETS.heroinePortrait}
      alt="Burka Avenger"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-11 h-11 rounded-md object-cover object-top border-2 border-[#141E30]/60 shrink-0"
    />
  );
}

export default function JournalModal({
  collectedClues = [],
  collectedFragments = [],
  recoveredLanterns = [],
  unlockedUpgrades = [],
  completedOptionalChallenges = [],
  coins = 0,
  rewardHistory = [],
  onClose,
}) {
  const [tab, setTab] = useState("clues"); // clues | deductions | lanterns | optional | upgrades
  const clueSet = new Set(collectedClues);
  const lanternSet = new Set(recoveredLanterns);
  const upgradeSet = new Set(unlockedUpgrades);
  const optionalSet = new Set(completedOptionalChallenges);

  const unlockedDeductionsCount = LIVING_EVIDENCE_LINKS.filter((link) =>
    link.clueIds.every((id) => clueSet.has(id))
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141E30]/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Clue Book"
    >
      <div className="w-full max-w-4xl max-h-[92dvh] bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/75 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        <div className="shrink-0 flex items-center justify-between gap-4 px-4 sm:px-6 py-3 sm:py-4 bg-[#141E30] text-[#F4EBDD] border-b border-[#E8B45B]/45">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#E8B45B]" />
            <h2 className="font-display text-lg sm:text-xl font-bold">
              Clue Book &amp; Story Matches
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
            aria-label="Close Clue Book"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1E3046]/15 text-sm">
            <div className="flex items-center gap-3">
              <JournalPortrait />
              <div>
                <p className="font-semibold text-[#141E30]">Clues, Linked Hints &amp; Lamps</p>
                <p className="text-xs text-[#3E7180]">
                  Find pairs of matching clues in a mission to unlock helpful story hints.
                </p>
              </div>
            </div>
            <div className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#C56B4B] flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 text-[#141E30]">
                <Lamp className="w-4 h-4 text-[#E8B45B]" />
                <span>{recoveredLanterns.length}/{LANTERNS.length}</span>
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-[#141E30]">
                <Coins className="w-4 h-4 text-[#E8B45B]" />
                <span>{coins}</span>
              </span>
              <span>·</span>
              <span>Clues: {collectedClues.length}/{CLUES.length}</span>
              <span>·</span>
              <span>Sparks: {collectedFragments.length}/18</span>
            </div>
          </div>

          {/* Section Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("clues")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === "clues"
                  ? "bg-[#141E30] text-[#E8B45B]"
                  : "bg-[#EAD4B0] text-[#141E30]/80 hover:bg-[#DFC498]"
              }`}
            >
              Clues ({collectedClues.length}/{CLUES.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("deductions")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === "deductions"
                  ? "bg-[#141E30] text-[#E8B45B]"
                  : "bg-[#EAD4B0] text-[#141E30]/80 hover:bg-[#DFC498]"
              }`}
            >
              Linked Clues ({unlockedDeductionsCount}/{LIVING_EVIDENCE_LINKS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("lanterns")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === "lanterns"
                  ? "bg-[#141E30] text-[#E8B45B]"
                  : "bg-[#EAD4B0] text-[#141E30]/80 hover:bg-[#DFC498]"
              }`}
            >
              Lamps ({recoveredLanterns.length}/{LANTERNS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("optional")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === "optional"
                  ? "bg-[#141E30] text-[#E8B45B]"
                  : "bg-[#EAD4B0] text-[#141E30]/80 hover:bg-[#DFC498]"
              }`}
            >
              Side Tasks ({optionalSet.size}/{OPTIONAL_CHALLENGES.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("upgrades")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === "upgrades"
                  ? "bg-[#141E30] text-[#E8B45B]"
                  : "bg-[#EAD4B0] text-[#141E30]/80 hover:bg-[#DFC498]"
              }`}
            >
              Upgrades ({unlockedUpgrades.length}/{UPGRADES.length})
            </button>
          </div>

          {tab === "clues" && (
            <div className="space-y-6">
              {MISSIONS.map((mission) => {
                const missionClues = CLUES.filter((c) => c.mission === mission.id);
                return (
                  <div key={mission.id} className="space-y-3">
                    <h3 className="font-display text-base font-bold text-[#141E30]">
                      Mission {mission.id}: {mission.title}
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {missionClues.map((clue) => {
                        const found = clueSet.has(clue.id);
                        return (
                          <div
                            key={clue.id}
                            className={`rounded-xl p-4 border ${
                              found
                                ? "bg-white/85 border-[#5E7347]/45 shadow-sm"
                                : "bg-[#EAD4B0]/65 border-[#1E3046]/20 opacity-85"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="font-semibold text-sm text-[#141E30]">
                                {found ? clue.title : "Hidden Clue"}
                              </span>
                              {found ? (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5E7347]">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Found</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#141E30]/65">
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Not Found</span>
                                </span>
                              )}
                            </div>

                            <p className="text-xs font-medium text-[#3E7180] mb-2">
                              Place: {clue.location}
                              {clue.requiresFanoos ? " · Needs Lamp [F]" : ""}
                            </p>

                            <p className="text-xs sm:text-sm text-[#2A1E17]/80 leading-relaxed">
                              {found
                                ? clue.summary
                                : "Look around this place and press [E] near notes or glowing wall marks."}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "deductions" && (
            <div className="grid md:grid-cols-2 gap-4">
              {LIVING_EVIDENCE_LINKS.map((link) => {
                const matched = link.clueIds.filter((id) => clueSet.has(id)).length;
                const unlocked = matched >= link.clueIds.length;
                return (
                  <div
                    key={link.id}
                    className={`rounded-xl p-4 border space-y-2 ${
                      unlocked
                        ? "bg-white border-[#3E7180]/60 shadow-sm"
                        : "bg-[#EAD4B0]/55 border-[#1E3046]/20 opacity-85"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#141E30]">
                        <Link2 className={`w-4 h-4 ${unlocked ? "text-[#3E7180]" : "text-[#5C3D28]/60"}`} />
                        <span>{unlocked ? link.title : `Mission ${link.missionId} Story Link`}</span>
                      </span>
                      <span className={`font-mono text-xs font-bold ${unlocked ? "text-[#5E7347]" : "text-[#C56B4B]"}`}>
                        {matched}/{link.clueIds.length} Clues
                      </span>
                    </div>
                    <p className="text-xs text-[#2A1E17]/85 leading-relaxed">
                      {unlocked
                        ? link.insight
                        : `Find both clues in Mission ${link.missionId} to unlock this hint.`}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "lanterns" && (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
              {LANTERNS.map((l) => {
                const found = lanternSet.has(l.id);
                return (
                  <div
                    key={l.id}
                    className={`rounded-xl p-3.5 border ${
                      found
                        ? "bg-white/85 border-[#E8B45B] shadow-sm"
                        : "bg-[#EAD4B0]/55 border-[#1E3046]/20 opacity-80"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <span className="text-[#C56B4B]">Lamp #{l.number}</span>
                      <span className={found ? "text-[#5E7347]" : "text-[#141E30]/60"}>
                        {found ? "Lit" : `Mission ${l.missionId}`}
                      </span>
                    </div>
                    <p className="font-semibold text-sm text-[#141E30]">
                      {found ? l.name : "Dark Lamp"}
                    </p>
                    <p className="text-xs text-[#3E7180] mt-1">{l.place}</p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "optional" && (
            <div className="grid md:grid-cols-2 gap-3.5">
              {OPTIONAL_CHALLENGES.map((ch) => {
                const done = optionalSet.has(ch.id);
                const lvl = LEVELS.find((l) => l.id === ch.levelId);
                return (
                  <div
                    key={ch.id}
                    className={`rounded-xl p-4 border space-y-1.5 ${
                      done
                        ? "bg-white border-[#5E7347]/55 shadow-sm"
                        : "bg-[#EAD4B0]/55 border-[#1E3046]/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="inline-flex items-center gap-1.5 text-[#3E7180]">
                        <Flag className="w-3.5 h-3.5" />
                        <span>{lvl ? lvl.name : `Level ${ch.levelId}`}</span>
                      </span>
                      <span className={done ? "text-[#5E7347]" : "text-[#C56B4B] font-mono"}>
                        {done ? "Done!" : `+${ch.rewardCoins} Coins`}
                      </span>
                    </div>
                    <p className="font-display text-sm font-bold text-[#141E30]">{ch.title}</p>
                    <p className="text-xs text-[#2A1E17]/80 leading-relaxed">{ch.description}</p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "upgrades" && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-3 gap-3">
                {UPGRADES.map((u) => {
                  const unlocked = upgradeSet.has(u.id);
                  return (
                    <div
                      key={u.id}
                      className={`rounded-xl p-4 border ${
                        unlocked
                          ? "bg-white/85 border-[#3E7180]/55 shadow-sm"
                          : "bg-[#EAD4B0]/55 border-[#1E3046]/20 opacity-75"
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-bold mb-1">
                        <Sparkles className={`w-4 h-4 ${unlocked ? "text-[#3E7180]" : "text-[#5C3D28]/50"}`} />
                        <span className={unlocked ? "text-[#141E30]" : "text-[#5C3D28]"}>
                          {u.name}
                        </span>
                      </div>
                      <p className="text-xs text-[#2A1E17]/80 leading-snug">{u.description}</p>
                      <p className="text-[11px] font-mono text-[#3E7180] mt-2">
                        {unlocked ? "Active" : `Opens after Mission ${u.unlockedByMission}`}
                      </p>
                    </div>
                  );
                })}
              </div>

              {rewardHistory.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-display text-sm font-bold text-[#141E30]">Reward Log</h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[...rewardHistory].reverse().map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between gap-3 rounded-xl bg-white/80 border border-[#1E3046]/25 px-4 py-3 shadow-sm"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#141E30]">{entry.title}</p>
                          <p className="text-xs text-[#3E7180]">Mission {entry.missionId}</p>
                        </div>
                        <span className="font-mono text-sm font-bold text-[#C56B4B]">
                          +{entry.coins} Coins
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

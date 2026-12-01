import { useState } from "react";
import { User, Users, Check, ArrowRight, X, Shield } from "lucide-react";
import { ASSETS } from "../data/gameData.js";

export default function CompanionSelectModal({
  initialMode = "companion",
  onConfirm,
  onCancel,
}) {
  const [selected, setSelected] = useState(initialMode === "solo" ? "solo" : "companion");

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141E30]/84 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Choose Adventure Companion Mode"
    >
      <div className="w-full max-w-2xl max-h-[92dvh] bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/75 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-[#141E30] text-[#F4EBDD] border-b border-[#E8B45B]/45">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8B45B]">
              Before You Start
            </p>
            <h2 className="font-display text-lg sm:text-2xl font-bold">
              Choose How to Play
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
            aria-label="Cancel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Option A: Solo */}
            <button
              type="button"
              onClick={() => setSelected("solo")}
              className={`text-left rounded-xl p-5 border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                selected === "solo"
                  ? "bg-white border-[#141E30] shadow-lg"
                  : "bg-[#EAD4B0]/55 border-[#1E3046]/25 hover:border-[#3E7180]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-11 h-11 rounded-lg bg-[#141E30] text-[#E8B45B] flex items-center justify-center">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#3E7180]">
                        Choice A
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#141E30]">
                        Play Alone (Solo)
                      </h3>
                    </div>
                  </div>
                  {selected === "solo" && (
                    <span className="w-6 h-6 rounded-full bg-[#141E30] text-[#E8B45B] flex items-center justify-center">
                      <Check className="w-4 h-4" />
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[#2A1E17]/85 leading-relaxed">
                  Walk through Gulzar Village on your own, using your clue notes and Lamp light.
                </p>
              </div>

              <div className="pt-2 border-t border-[#141E30]/12 flex items-center justify-between text-xs font-medium text-[#3E7180]">
                <span>Quiet solo play</span>
                <span className="font-mono">Same Fair Score</span>
              </div>
            </button>

            {/* Option B: With Miko */}
            <button
              type="button"
              onClick={() => setSelected("companion")}
              className={`text-left rounded-xl p-5 border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                selected === "companion"
                  ? "bg-white border-[#C56B4B] shadow-lg"
                  : "bg-[#EAD4B0]/55 border-[#1E3046]/25 hover:border-[#C56B4B]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={ASSETS.mikoPortrait}
                      alt="Miko"
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-lg object-cover object-top border border-[#C56B4B]"
                    />
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#C56B4B]">
                        Choice B
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#141E30]">
                        Play With Miko
                      </h3>
                    </div>
                  </div>
                  {selected === "companion" && (
                    <span className="w-6 h-6 rounded-full bg-[#C56B4B] text-[#F4EBDD] flex items-center justify-center">
                      <Check className="w-4 h-4" />
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[#2A1E17]/85 leading-relaxed">
                  Explore with your friend Miko. He walks with you, tells fun jokes, and points to nearby clues.
                </p>
              </div>

              <div className="pt-2 border-t border-[#141E30]/12 flex items-center justify-between text-xs font-medium text-[#C56B4B]">
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  <span>Fun Team Talk</span>
                </span>
                <span className="font-mono">Same Fair Score</span>
              </div>
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl bg-[#3E7180]/10 border border-[#3E7180]/30 px-4 py-3 text-xs text-[#141E30]">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#3E7180] shrink-0" />
              <span>
                Both ways give the exact same points and rewards. You can change this anytime in Settings.
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-lg border border-[#1E3046]/25 text-xs font-semibold text-[#141E30] hover:bg-[#EAD4B0] cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(selected)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#141E30] text-[#E8B45B] text-sm font-semibold hover:bg-[#3E7180] hover:text-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap shadow-md"
            >
              <span>Start Game</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

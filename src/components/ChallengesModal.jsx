import { useEffect, useState } from "react";
import { X, Target, CheckCircle2, Coins, Calendar } from "lucide-react";
import { fetchChallenges } from "../services/apiClient.js";

export default function ChallengesModal({ currentUser, onClose }) {
  const [data, setData] = useState({ challenges: [], dayKey: "", weekKey: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchChallenges()
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const daily = (data.challenges || []).filter((c) => c.period === "daily");
  const weekly = (data.challenges || []).filter((c) => c.period === "weekly");

  const renderCard = (c) => {
    const pct = Math.min(100, Math.round(((c.progress || 0) / Math.max(1, c.target)) * 100));
    return (
      <div
        key={c.id}
        className={`rounded-xl p-4 border ${
          c.completed
            ? "bg-white border-[#5E7347]/55 shadow-sm"
            : "bg-white/75 border-[#1E3046]/20"
        } space-y-2.5`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="font-display text-base font-bold text-[#141E30]">{c.title}</h4>
            <p className="text-xs text-[#2A1E17]/80 mt-0.5">{c.description}</p>
          </div>
          {c.completed ? (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5E7347] shrink-0">
              <CheckCircle2 className="w-4 h-4" />
              <span>Done</span>
            </span>
          ) : (
            <span className="font-mono text-xs tabular-nums font-semibold text-[#3E7180] shrink-0">
              {c.progress || 0}/{c.target}
            </span>
          )}
        </div>

        <div className="h-2 w-full rounded-full bg-[#141E30]/12 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              c.completed ? "bg-[#5E7347]" : "bg-[#E8B45B]"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-[#5C3D28]">
          <span className="inline-flex items-center gap-1 text-[#C56B4B] font-semibold">
            <Coins className="w-3.5 h-3.5 text-[#E8B45B]" />
            <span>+{c.rewardCoins} Coins</span>
          </span>
          <span className="font-semibold text-[#141E30]">+{c.rewardScore} Score</span>
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141E30]/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Daily & Weekly Tasks"
    >
      <div className="w-full max-w-2xl max-h-[92dvh] bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/75 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-[#141E30] text-[#F4EBDD] border-b border-[#E8B45B]/45">
          <div className="flex items-center gap-2.5">
            <Target className="w-5 h-5 text-[#E8B45B]" />
            <h2 className="font-display text-lg sm:text-xl font-bold">Daily &amp; Weekly Tasks</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
            aria-label="Close Tasks"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {!currentUser && (
            <div className="rounded-xl bg-[#3E7180]/12 border border-[#3E7180]/35 px-4 py-3 text-xs text-[#141E30]">
              Log in with an account to earn bonus coins and points when you finish missions.
            </div>
          )}

          {loading ? (
            <p className="py-10 text-center text-sm text-[#3E7180]">Loading tasks...</p>
          ) : (
            <>
              <section className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#3E7180]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    <span>Daily Tasks</span>
                  </span>
                  <span className="font-mono text-[#5C3D28]">{data.dayKey}</span>
                </div>
                <div className="space-y-3">{daily.map(renderCard)}</div>
              </section>

              <section className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#C56B4B]">
                  <span>Weekly Tasks</span>
                  <span className="font-mono text-[#5C3D28]">{data.weekKey}</span>
                </div>
                <div className="space-y-3">{weekly.map(renderCard)}</div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

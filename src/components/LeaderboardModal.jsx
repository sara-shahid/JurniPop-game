import { useEffect, useState } from "react";
import { X, Trophy, CalendarClock, Medal, RefreshCw } from "lucide-react";
import { MISSIONS } from "../data/gameData.js";
import { fetchLeaderboard } from "../services/apiClient.js";

function formatDuration(sec) {
  if (!sec || sec <= 0) return "--";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatResetCountdown(iso) {
  if (!iso) return "";
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return "Resetting soon";
  const hours = Math.floor(ms / 3600000);
  const days = Math.floor(hours / 24);
  const remH = hours % 24;
  return days > 0 ? `Resets in ${days}d ${remH}h` : `Resets in ${remH}h`;
}

export default function LeaderboardModal({ currentUser, onClose }) {
  const [tab, setTab] = useState("global"); // global | weekly | mission
  const [missionId, setMissionId] = useState(1);
  const [data, setData] = useState({ entries: [], weekKey: "", weekResetAt: "" });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const loadBoard = async (nextTab = tab, nextMission = missionId) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetchLeaderboard(nextTab, nextMission);
      setData(res);
    } catch (err) {
      setErrorMsg(err?.message || "Could not load leaderboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBoard(tab, missionId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, missionId]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141E30]/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Top Players"
    >
      <div className="w-full max-w-3xl max-h-[92dvh] bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/75 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-[#141E30] text-[#F4EBDD] border-b border-[#E8B45B]/45">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-[#E8B45B]" />
            <h2 className="font-display text-lg sm:text-xl font-bold">Top Players</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadBoard(tab, missionId)}
              className="p-2 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
              aria-label="Refresh List"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
              aria-label="Close Top Players"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {/* Tabs + Weekly Reset Info */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "global", label: "All Time" },
                { id: "weekly", label: "This Week" },
                { id: "mission", label: "By Mission" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    tab === t.id
                      ? "bg-[#141E30] text-[#E8B45B]"
                      : "bg-[#EAD4B0] text-[#141E30]/80 hover:bg-[#DFC498]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === "weekly" && data.weekResetAt && (
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3E7180]">
                <CalendarClock className="w-4 h-4" />
                <span>
                  {data.weekKey} · {formatResetCountdown(data.weekResetAt)}
                </span>
              </div>
            )}

            {tab === "mission" && (
              <select
                value={missionId}
                onChange={(e) => setMissionId(Number(e.target.value))}
                className="rounded-lg border border-[#1E3046]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#141E30]"
                aria-label="Choose Mission"
              >
                {MISSIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    Mission {m.id}: {m.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          {errorMsg && (
            <p className="rounded-lg bg-[#C56B4B]/15 border border-[#C56B4B]/40 px-4 py-2.5 text-xs text-[#7D321B]">
              {errorMsg}
            </p>
          )}

          {loading ? (
            <p className="py-10 text-center text-sm text-[#3E7180] font-medium">
              Loading scores...
            </p>
          ) : (data.entries || []).length === 0 ? (
            <div className="rounded-xl bg-white/70 border border-[#1E3046]/20 p-8 text-center space-y-1">
              <p className="font-display text-base font-bold text-[#141E30]">
                No Scores Yet
              </p>
              <p className="text-xs text-[#2A1E17]/75">
                Log in and finish a mission to get your name on this list!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#1E3046]/20 bg-white/80">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#141E30]/8 text-[11px] uppercase tracking-wider text-[#3E7180]">
                  <tr>
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Player</th>
                    <th className="px-4 py-3 text-right">Score</th>
                    {tab === "mission" ? (
                      <>
                        <th className="px-4 py-3 text-right">Best Time</th>
                        <th className="px-4 py-3 text-right">Mode</th>
                      </>
                    ) : (
                      <th className="px-4 py-3 text-right">Missions / Plays</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E3046]/10">
                  {data.entries.map((row) => {
                    const isMe = currentUser && row.userId === currentUser.userId;
                    return (
                      <tr
                        key={`${row.userId}_${row.rank}`}
                        className={isMe ? "bg-[#E8B45B]/20 font-semibold" : "hover:bg-[#F4EBDD]/60"}
                      >
                        <td className="px-4 py-3 font-mono tabular-nums font-bold">
                          <span className="inline-flex items-center gap-1.5">
                            {row.rank <= 3 && (
                              <Medal
                                className={`w-4 h-4 ${
                                  row.rank === 1
                                    ? "text-[#D4962A]"
                                    : row.rank === 2
                                    ? "text-[#6E7F8D]"
                                    : "text-[#C56B4B]"
                                }`}
                              />
                            )}
                            <span>#{row.rank}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#141E30]">
                          {row.username}
                          {isMe ? " (You)" : ""}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-[#141E30]">
                          {(row.score || 0).toLocaleString()}
                        </td>
                        {tab === "mission" ? (
                          <>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-[#3E7180]">
                              {formatDuration(row.bestTimeSec)}
                            </td>
                            <td className="px-4 py-3 text-right text-xs text-[#2A1E17]/80 capitalize">
                              {row.companionMode === "solo" ? "Solo" : "With Miko"}
                            </td>
                          </>
                        ) : (
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-[#3E7180]">
                            {tab === "weekly" ? `${row.runs || 0} runs` : `${row.completedMissions || 0}/18`}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { X, ShieldCheck, LogIn, UserPlus, AlertCircle } from "lucide-react";
import { loginAccount, registerAccount } from "../services/apiClient.js";

export default function AuthModal({
  defaultCompanionMode = "companion",
  guestSave = null,
  onAuthSuccess,
  onClose,
}) {
  const [mode, setMode] = useState("login"); // login | register
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companionMode, setCompanionMode] = useState(defaultCompanionMode);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const hasGuestProgress = Boolean(
    guestSave &&
      ((guestSave.coins || 0) > 0 ||
        (guestSave.completedMissions?.length || 0) > 0 ||
        (guestSave.recoveredLanterns?.length || 0) > 0 ||
        (guestSave.collectedClues?.length || 0) > 0 ||
        (guestSave.collectedCoins?.length || 0) > 0)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      const res =
        mode === "register"
          ? await registerAccount({ username, password, email, companionMode, guestSave })
          : await loginAccount({ username, password });
      onAuthSuccess?.(res);
    } catch (err) {
      setErrorMsg(err?.message || "Could not sign in. Please check your username and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141E30]/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Player Account"
    >
      <div className="w-full max-w-md max-h-[92dvh] bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/70 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-[#141E30] text-[#F4EBDD] border-b border-[#E8B45B]/45">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#E8B45B]" />
            <h2 className="font-display text-lg sm:text-xl font-bold">Player Account</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
            aria-label="Close Account Window"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#141E30]/10 border border-[#141E30]/15">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg("");
              }}
              className={`py-2 px-3 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                mode === "login"
                  ? "bg-[#141E30] text-[#E8B45B] shadow-sm"
                  : "text-[#141E30]/75 hover:text-[#141E30]"
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setErrorMsg("");
              }}
              className={`py-2 px-3 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                mode === "register"
                  ? "bg-[#141E30] text-[#E8B45B] shadow-sm"
                  : "text-[#141E30]/75 hover:text-[#141E30]"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>

          <p className="text-xs text-[#2A1E17]/80 leading-relaxed">
            {mode === "register"
              ? "Create an account to join the Online World Hub, save your progress and outfits online, and appear on Top Players."
              : "Sign in to load your saved progress, best scores, and outfits."}
          </p>

          {mode === "register" && hasGuestProgress && (
            <div className="rounded-lg bg-[#5E7347]/15 border border-[#5E7347]/40 px-3 py-2 text-xs text-[#2D401E]">
              Your guest progress (coins, outfits, lamps, clues, and finished missions) will move into your new account right away.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#141E30]">Username</span>
              <input
                type="text"
                required
                minLength={3}
                maxLength={24}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Tariq123"
                className="w-full rounded-lg border border-[#1E3046]/30 bg-white px-3.5 py-2.5 text-sm text-[#141E30] focus:outline-none focus:border-[#3E7180]"
              />
            </label>

            {mode === "register" && (
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#141E30]">Email (Optional)</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-lg border border-[#1E3046]/30 bg-white px-3.5 py-2.5 text-sm text-[#141E30] focus:outline-none focus:border-[#3E7180]"
                />
              </label>
            )}

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#141E30]">Password</span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="6 or more letters/numbers"
                className="w-full rounded-lg border border-[#1E3046]/30 bg-white px-3.5 py-2.5 text-sm text-[#141E30] focus:outline-none focus:border-[#3E7180]"
              />
            </label>

            {mode === "register" && (
              <div className="space-y-1.5 pt-1">
                <span className="text-xs font-semibold text-[#141E30]">How You Like to Play</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCompanionMode("companion")}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                      companionMode === "companion"
                        ? "bg-[#3E7180] border-[#141E30] text-[#F4EBDD]"
                        : "bg-white border-[#1E3046]/25 text-[#141E30]"
                    }`}
                  >
                    With Miko
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompanionMode("solo")}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                      companionMode === "solo"
                        ? "bg-[#3E7180] border-[#141E30] text-[#F4EBDD]"
                        : "bg-white border-[#1E3046]/25 text-[#141E30]"
                    }`}
                  >
                    Play Alone (Solo)
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-lg bg-[#C56B4B]/15 border border-[#C56B4B]/45 px-3 py-2 text-xs text-[#7D321B]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#C56B4B]" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg border border-[#1E3046]/25 text-xs font-semibold text-[#141E30] hover:bg-[#EAD4B0] cursor-pointer whitespace-nowrap"
              >
                Play as Guest
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-lg bg-[#141E30] text-[#E8B45B] text-sm font-semibold hover:bg-[#3E7180] hover:text-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                {loading
                  ? "Checking..."
                  : mode === "register"
                  ? "Create Account"
                  : "Sign In"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

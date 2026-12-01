import { useEffect, useState } from "react";
import { ASSETS } from "../data/gameData.js";
import { fetchCurrentSession } from "../services/apiClient.js";
import { checkBackendHealth, loadPlayerProgress } from "../services/saveService.js";

const LOADING_TIPS = [
  "Tip: Press [F] to shine your Lamp on hidden walls and dark rooms.",
  "Tip: Solo mode and Miko mode both give the exact same fair points.",
  "Tip: Press [Q] near gold rings to swing across roofs and water.",
  "Tip: Press [Space] to jump over low wooden fences while exploring.",
  "Tip: Visit the Online World Hub to change your clothes and wave to other players.",
];

function preloadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ ok: true, src });
    img.onerror = () => resolve({ ok: false, src });
    img.src = src;
  });
}

export default function LoadingScreen({ playerId, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("Getting the game ready...");
  const [tipIndex, setTipIndex] = useState(0);
  const [warningText, setWarningText] = useState("");
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTipIndex((i) => (i + 1) % LOADING_TIPS.length);
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function runInitialization() {
      const assetUrls = [
        ASSETS.openingTerrace,
        ASSETS.heroinePortrait,
        ASSETS.mikoPortrait,
      ];
      const totalSteps = assetUrls.length + 4;
      let completedSteps = 0;
      let failedAssets = 0;

      const advance = (message) => {
        completedSteps += 1;
        if (cancelled) return;
        const pct = Math.min(100, Math.round((completedSteps / totalSteps) * 100));
        setProgress(pct);
        if (message) setStatusText(message);
      };

      setStatusText("Getting the game ready...");

      // 1. Preload essential opening visual assets (other screens lazy-load on open)
      await Promise.all(
        assetUrls.map(async (url) => {
          const res = await preloadImage(url);
          if (!res.ok) failedAssets += 1;
          advance("Preparing Gulzar Village...");
        })
      );

      // 2. Warm up Phaser game engine module
      let phaserOk = true;
      try {
        await import("phaser");
      } catch {
        phaserOk = false;
      }
      advance("Starting game world...");

      // 3. Check Express backend & database availability
      let health = { status: "offline", database: "localStorage" };
      try {
        health = await checkBackendHealth();
      } catch {
        // Fallback handled gracefully
      }
      advance("Checking your account...");

      // 4. Restore authenticated session if cookie is valid
      let authSession = { authenticated: false, user: null, save: null };
      try {
        authSession = await fetchCurrentSession();
      } catch {
        // Guest fallback
      }
      advance("Loading saved game...");

      // 5. Load player save state (prefer authenticated user save if signed in)
      let saveResult = { save: null, source: "none" };
      if (authSession?.authenticated && authSession.save) {
        saveResult = { save: authSession.save, source: authSession.source || "server" };
      } else {
        try {
          saveResult = await loadPlayerProgress(playerId);
        } catch {
          // Fallback handled gracefully
        }
      }
      advance("Ready to play!");

      if (cancelled) return;

      if (failedAssets > 0 || !phaserOk) {
        setWarningText(
          "Some pictures loaded with simple colors. You can still play normally."
        );
      }

      setFadingOut(true);
      setTimeout(() => {
        if (!cancelled) {
          onComplete({
            health,
            saveResult,
            authUser: authSession?.authenticated ? authSession.user : null,
          });
        }
      }, 280);
    }

    runInitialization();
    return () => {
      cancelled = true;
    };
  }, [playerId, onComplete]);

  const [backdropFailed, setBackdropFailed] = useState(false);

  return (
    <main
      className={`relative h-screen w-screen overflow-hidden bg-[#141E30] text-[#F4EBDD] transition-opacity duration-300 ${
        fadingOut ? "opacity-0" : "opacity-100"
      }`}
    >
      {!backdropFailed && (
        <img
          src={ASSETS.openingTerrace}
          alt="Burka Avenger and Miko overlooking sunlit Gulzar Village"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center animate-jurni-backdrop"
        />
      )}

      {/* Navy Dusk atmospheric gradient scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#141E30]/94 via-[#141E30]/38 to-[#141E30]/52" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#141E30]/82 via-[#1E3046]/25 to-transparent" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span className="animate-jurni-mote absolute left-[18%] top-[34%] h-2 w-2 rounded-full bg-[#E8B45B]/80 blur-[1px]" />
        <span
          className="animate-jurni-mote absolute left-[42%] top-[24%] h-1.5 w-1.5 rounded-full bg-[#F4EBDD]/75"
          style={{ animationDelay: "1.2s" }}
        />
        <span
          className="animate-jurni-mote absolute right-[28%] top-[28%] h-2 w-2 rounded-full bg-[#E8B45B]/75"
          style={{ animationDelay: "2.4s" }}
        />
      </div>

      <div className="relative z-10 h-full w-full max-w-[1360px] mx-auto px-8 py-10 flex flex-col justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#E8B45B]">
            Story Game · Gulzar Village
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-wide text-[#F4EBDD] drop-shadow-md">
            JurniPop
          </h1>
        </div>

        <div className="w-full max-w-xl space-y-3">
          <p className="text-xs sm:text-sm text-[#DFC498] font-medium">
            {LOADING_TIPS[tipIndex]}
          </p>

          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="font-medium text-[#F4EBDD]">{statusText}</span>
            <span className="font-mono tabular-nums font-semibold text-[#E8B45B]">
              {progress}%
            </span>
          </div>

          <div
            className="h-3.5 w-full rounded-full bg-[#1E3046]/95 border border-[#E8B45B]/55 p-0.5 shadow-lg"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#3E7180] via-[#E8B45B] to-[#F4EBDD] transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>

          {warningText && <p className="text-xs text-[#E8B45B]">{warningText}</p>}
        </div>
      </div>
    </main>
  );
}

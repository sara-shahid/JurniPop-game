import { useState } from "react";
import { Download, Share, X } from "lucide-react";
import { usePWA } from "../hooks/usePWA.js";

export default function PWAInstallButton({ compact = false }) {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWA();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (!canInstall && !isIOS) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (canInstall) {
            promptInstall();
          } else if (isIOS) {
            setShowIOSGuide(true);
          }
        }}
        className={`inline-flex items-center gap-1.5 rounded-xl bg-[#141E30]/90 border border-[#E8B45B]/55 text-[#FFE59E] hover:bg-[#1E3046] hover:text-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap shadow-md ${
          compact ? "px-3 py-1.5 text-xs font-semibold" : "px-3.5 py-2 text-xs font-semibold"
        }`}
        title="Install JurniPop on your phone or computer"
      >
        {isIOS && !canInstall ? (
          <Share className="w-3.5 h-3.5 text-[#E8B45B]" />
        ) : (
          <Download className="w-3.5 h-3.5 text-[#E8B45B]" />
        )}
        <span>Install App</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 bg-[#141E30]/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Install JurniPop on iPhone or iPad"
        >
          <div className="w-full max-w-sm rounded-2xl bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B] p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Add JurniPop to Home Screen</h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1.5 rounded-md hover:bg-[#EAD4B0] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#2A1E17]/85 leading-relaxed">
              <li>Tap the <strong>Share</strong> button in Safari.</li>
              <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
              <li>Tap <strong>Add</strong> to play JurniPop full-screen anytime.</li>
            </ol>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="px-4 py-2 rounded-lg bg-[#141E30] text-[#E8B45B] text-xs font-bold cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

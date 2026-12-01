import { WifiOff } from "lucide-react";
import { usePWA } from "../hooks/usePWA.js";

export default function OfflineIndicator() {
  const { isOnline } = usePWA();
  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 rounded-xl bg-[#141E30]/95 border border-[#E8B45B]/60 px-3.5 py-2 text-xs font-semibold text-[#FFE59E] shadow-xl"
      role="status"
      aria-live="polite"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#C56B4B] shrink-0" />
      <span>Offline mode — solo progress saves here and syncs when online.</span>
    </div>
  );
}

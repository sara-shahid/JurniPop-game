import { X, Settings, Volume2 } from "lucide-react";

export default function SettingsModal({ settings, onUpdateSettings, playerId, dbMode, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#0d1522]/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Game Settings"
    >
      <div className="w-full max-w-lg bg-[#182536] border border-[#F4EBDD]/20 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F4EBDD]/12 bg-[#26394A]/60">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-[#E8B45B]" />
            <h2 className="font-display text-xl font-bold text-[#F4EBDD]">Settings</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[#F4EBDD]/75 hover:text-[#F4EBDD] hover:bg-[#182536] cursor-pointer"
            aria-label="Close Settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Volume */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 font-medium text-[#F4EBDD]">
                <Volume2 className="w-4 h-4 text-[#E8B45B]" />
                <span>Sound Effects Volume</span>
              </span>
              <span className="font-mono tabular-nums text-xs text-[#E8B45B]">
                {settings.muted ? "Muted" : `${Math.round(settings.sfxVolume * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.sfxVolume}
              onChange={(e) =>
                onUpdateSettings({ ...settings, sfxVolume: Number(e.target.value), muted: false })
              }
              className="w-full accent-[#E8B45B] cursor-pointer"
            />
          </div>

          {/* Toggles */}
          <label className="flex items-center justify-between gap-4 py-2 border-t border-[#F4EBDD]/10 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[#F4EBDD]">Mute All Audio</p>
              <p className="text-xs text-[#F4EBDD]/65">Disable synthesized footsteps, chimes, and alerts</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(settings.muted)}
              onChange={(e) => onUpdateSettings({ ...settings, muted: e.target.checked })}
              className="w-4 h-4 accent-[#E8B45B] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-2 border-t border-[#F4EBDD]/10 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[#F4EBDD]">Show Control Key Legend</p>
              <p className="text-xs text-[#F4EBDD]/65">Display keyboard bindings along bottom HUD</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(settings.showControls)}
              onChange={(e) => onUpdateSettings({ ...settings, showControls: e.target.checked })}
              className="w-4 h-4 accent-[#E8B45B] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-2 border-t border-[#F4EBDD]/10 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[#F4EBDD]">On-Screen Touch Buttons</p>
              <p className="text-xs text-[#F4EBDD]/65">Enable clickable movement and action buttons during play</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(settings.touchControls)}
              onChange={(e) => onUpdateSettings({ ...settings, touchControls: e.target.checked })}
              className="w-4 h-4 accent-[#E8B45B] cursor-pointer"
            />
          </label>

          {/* Persistence Summary */}
          <div className="pt-3 border-t border-[#F4EBDD]/10 flex items-center justify-between text-xs text-[#F4EBDD]/70">
            <span>
              Explorer ID: <strong className="font-mono text-[#F4EBDD]">{playerId}</strong>
            </span>
            <span className="text-[#8FB7A6]">
              Backend: {dbMode === "mongodb" ? "MongoDB" : "Fallback Sync"}
            </span>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-md bg-[#E8B45B] text-[#182536] text-sm font-semibold hover:bg-[#F4EBDD] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

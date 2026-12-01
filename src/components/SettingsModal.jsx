import { useEffect, useState } from "react";
import { X, Settings, Volume2, Music, MessageSquare, AlertTriangle, Play, Square, Trees } from "lucide-react";
import { voiceManager } from "../game/voiceManager.js";

export default function SettingsModal({ settings, onUpdateSettings, playerId, dbMode, onClose }) {
  const musicVol = settings.musicVolume ?? 0.55;
  const musicMuted = Boolean(settings.musicMuted);
  const ambientVol = settings.ambientVolume ?? 0.7;
  const ambientMuted = Boolean(settings.ambientMuted);
  const birdVol = settings.birdVolume ?? 0.75;
  const windVol = settings.windVolume ?? 0.6;
  const waterVol = settings.waterVolume ?? 0.7;
  const villageVol = settings.villageVolume ?? 0.55;
  const voiceVol = settings.voiceVolume ?? 0.9;
  const voiceMuted = Boolean(settings.voiceMuted);
  const textOnlyDialogue = Boolean(settings.textOnlyDialogue);

  const [voiceDiag, setVoiceDiag] = useState(() => voiceManager.getVoiceDiagnostics());
  const [testProgress, setTestProgress] = useState(null);
  const [voiceTestNote, setVoiceTestNote] = useState("");

  useEffect(() => {
    voiceManager.configure(settings);
    setVoiceDiag(voiceManager.getVoiceDiagnostics());
    const unsub = voiceManager.subscribe(() => {
      setVoiceDiag(voiceManager.getVoiceDiagnostics());
    });
    return () => {
      unsub();
    };
  }, [settings]);

  const engineStatus = voiceManager.getEngineStatus();

  const runVoiceTest = (mode) => {
    voiceManager.configure(settings);
    const res = voiceManager.testCharacterVoices({
      mode,
      onLineStart: (line, idx, total) => {
        setTestProgress({ speaker: line.speaker, idx: idx + 1, total, text: line.text });
        setVoiceTestNote("");
      },
      onComplete: () => {
        setTestProgress(null);
        setVoiceTestNote(
          mode === "compare"
            ? "Voice compare finished."
            : "Talk test finished."
        );
      },
    });
    if (!res.ok) {
      setTestProgress(null);
      setVoiceTestNote("Character voices are muted or Text-Only Mode is on.");
    }
  };

  const handleStopTest = () => {
    voiceManager.stop();
    setTestProgress(null);
    setVoiceTestNote("Test stopped.");
  };

  const companionMode =
    settings.companionMode === "solo" || settings.companionEnabled === false ? "solo" : "companion";

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141E30]/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
    >
      <div className="w-full max-w-lg max-h-[92dvh] bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/75 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-[#141E30] text-[#F4EBDD] border-b border-[#E8B45B]/45">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-[#E8B45B]" />
            <h2 className="font-display text-lg sm:text-xl font-bold">Settings</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              voiceManager.stop();
              onClose();
            }}
            className="p-2 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
            aria-label="Close Settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 flex-1 min-h-0 overflow-y-auto">
          {/* Play Style (Solo vs With Miko) */}
          <div className="space-y-2 pb-3 border-b border-[#1E3046]/15">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-[#141E30]">Play Style</span>
              <span className="text-xs font-medium text-[#3E7180]">Same Fair Points</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    companionMode: "companion",
                    companionEnabled: true,
                  })
                }
                className={`py-2 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                  companionMode === "companion"
                    ? "bg-[#141E30] border-[#141E30] text-[#E8B45B]"
                    : "bg-white/80 border-[#1E3046]/25 text-[#141E30] hover:bg-[#EAD4B0]"
                }`}
              >
                Play With Miko
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    companionMode: "solo",
                    companionEnabled: false,
                  })
                }
                className={`py-2 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                  companionMode === "solo"
                    ? "bg-[#141E30] border-[#141E30] text-[#E8B45B]"
                    : "bg-white/80 border-[#1E3046]/25 text-[#141E30] hover:bg-[#EAD4B0]"
                }`}
              >
                Play Alone (Solo)
              </button>
            </div>
          </div>

          {/* Music Volume */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 font-semibold text-[#2A1E17]">
                <Music className="w-4 h-4 text-[#3E7180]" />
                <span>Music Volume</span>
              </span>
              <span className="font-mono tabular-nums text-xs font-bold text-[#5C3D28]">
                {settings.muted || musicMuted ? "Muted" : `${Math.round(musicVol * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={musicVol}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  musicVolume: Number(e.target.value),
                  musicMuted: false,
                  muted: false,
                })
              }
              className="w-full accent-[#3E7180] cursor-pointer"
            />
          </div>

          {/* SFX Volume */}
          <div className="space-y-2 pt-2 border-t border-[#5C3D28]/15">
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 font-semibold text-[#2A1E17]">
                <Volume2 className="w-4 h-4 text-[#C56B4B]" />
                <span>Game Sound Volume</span>
              </span>
              <span className="font-mono tabular-nums text-xs font-bold text-[#5C3D28]">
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
              className="w-full accent-[#C56B4B] cursor-pointer"
            />
          </div>

          {/* Environmental Sound Volume */}
          <div className="space-y-2 pt-2 border-t border-[#5C3D28]/15">
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 font-semibold text-[#2A1E17]">
                <Trees className="w-4 h-4 text-[#5E7347]" />
                <span>Nature &amp; World Sounds</span>
              </span>
              <span className="font-mono tabular-nums text-xs font-bold text-[#5C3D28]">
                {settings.muted || ambientMuted ? "Muted" : `${Math.round(ambientVol * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={ambientVol}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  ambientVolume: Number(e.target.value),
                  ambientMuted: false,
                  muted: false,
                })
              }
              className="w-full accent-[#5E7347] cursor-pointer"
            />

            <div className="grid sm:grid-cols-2 gap-x-4 gap-y-2.5 pt-2">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-[#2A1E17]/85">
                  <span className="font-medium">Birds Singing</span>
                  <span className="font-mono tabular-nums text-[11px] text-[#5C3D28]">
                    {Math.round(birdVol * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={birdVol}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      birdVolume: Number(e.target.value),
                      ambientMuted: false,
                      muted: false,
                    })
                  }
                  className="w-full accent-[#5E7347] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-[#2A1E17]/85">
                  <span className="font-medium">Morning Wind</span>
                  <span className="font-mono tabular-nums text-[11px] text-[#5C3D28]">
                    {Math.round(windVol * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={windVol}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      windVolume: Number(e.target.value),
                      ambientMuted: false,
                      muted: false,
                    })
                  }
                  className="w-full accent-[#5E7347] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-[#2A1E17]/85">
                  <span className="font-medium">River Water</span>
                  <span className="font-mono tabular-nums text-[11px] text-[#5C3D28]">
                    {Math.round(waterVol * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={waterVol}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      waterVolume: Number(e.target.value),
                      ambientMuted: false,
                      muted: false,
                    })
                  }
                  className="w-full accent-[#3E7180] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-[#2A1E17]/85">
                  <span className="font-medium">Village Sounds</span>
                  <span className="font-mono tabular-nums text-[11px] text-[#5C3D28]">
                    {Math.round(villageVol * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={villageVol}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      villageVolume: Number(e.target.value),
                      ambientMuted: false,
                      muted: false,
                    })
                  }
                  className="w-full accent-[#A67C4B] cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Character Voices & Identity Differentiation */}
          <div className="space-y-3 pt-2 border-t border-[#5C3D28]/15">
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 font-semibold text-[#2A1E17]">
                <MessageSquare className="w-4 h-4 text-[#5E7347]" />
                <span>Character Voice Volume</span>
              </span>
              <span className="font-mono tabular-nums text-xs font-bold text-[#5C3D28]">
                {settings.muted || voiceMuted || textOnlyDialogue
                  ? "Off"
                  : `${Math.round(voiceVol * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={voiceVol}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  voiceVolume: Number(e.target.value),
                  voiceMuted: false,
                  textOnlyDialogue: false,
                  muted: false,
                })
              }
              className="w-full accent-[#5E7347] cursor-pointer"
            />

            <div className="rounded-lg bg-[#EAD4B0]/65 border border-[#A67C4B]/35 p-3 text-xs text-[#2A1E17]/90 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  Voice Type:{" "}
                  <strong className="text-[#1E3046]">{engineStatus.label}</strong>
                </span>
                <div className="flex items-center gap-1.5">
                  {testProgress ? (
                    <button
                      type="button"
                      onClick={handleStopTest}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#C56B4B] text-[#F4EBDD] text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <Square className="w-3 h-3" />
                      <span>Stop</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => runVoiceTest("compare")}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#3E7180] text-[#F4EBDD] text-[11px] font-semibold hover:bg-[#1E3046] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3 h-3" />
                        <span>Compare Two Voices</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => runVoiceTest("conversation")}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#3B281E] text-[#E8B45B] text-[11px] font-semibold hover:bg-[#C56B4B] hover:text-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3 h-3" />
                        <span>Test Full Talk</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {voiceDiag.usingPrerecordedLibrary ? (
                <div className="grid sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded bg-[#F4EBDD]/85 border border-[#1E3046]/25 px-2.5 py-1.5">
                    <span className="block font-bold text-[#1E3046]">Burka Avenger</span>
                    <span className="text-[#5C3D28]">Calm, clear woman&apos;s voice</span>
                  </div>
                  <div className="rounded bg-[#F4EBDD]/85 border border-[#C56B4B]/30 px-2.5 py-1.5">
                    <span className="block font-bold text-[#C56B4B]">Miko</span>
                    <span className="text-[#5C3D28]">Bright, lively child&apos;s voice</span>
                  </div>
                </div>
              ) : (
                <>
                  {voiceDiag.availableVoices.length > 0 && (
                    <div className="grid sm:grid-cols-2 gap-2 pt-1">
                      <label className="space-y-1">
                        <span className="block text-[11px] font-semibold text-[#1E3046]">
                          Burka Avenger Voice (Calm Woman)
                        </span>
                        <select
                          value={settings.heroineVoiceURI || ""}
                          onChange={(e) =>
                            onUpdateSettings({ ...settings, heroineVoiceURI: e.target.value })
                          }
                          className="w-full rounded border border-[#A67C4B]/50 bg-[#F4EBDD] px-2 py-1 text-[11px] text-[#2A1E17]"
                        >
                          <option value="">Auto ({voiceDiag.heroineVoiceName})</option>
                          {voiceDiag.availableVoices.map((v) => (
                            <option key={v.voiceURI} value={v.voiceURI}>
                              {v.name} ({v.gender})
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="block text-[11px] font-semibold text-[#C56B4B]">
                          Miko Voice (Young Child)
                        </span>
                        <select
                          value={settings.mikoVoiceURI || ""}
                          onChange={(e) =>
                            onUpdateSettings({ ...settings, mikoVoiceURI: e.target.value })
                          }
                          className="w-full rounded border border-[#A67C4B]/50 bg-[#F4EBDD] px-2 py-1 text-[11px] text-[#2A1E17]"
                        >
                          <option value="">Auto ({voiceDiag.mikoVoiceName})</option>
                          {voiceDiag.availableVoices.map((v) => (
                            <option key={v.voiceURI} value={v.voiceURI}>
                              {v.name} ({v.gender})
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  )}

                  {!voiceDiag.distinctVoiceIdentities && (
                    <div className="flex items-start gap-2 rounded bg-[#C56B4B]/12 border border-[#C56B4B]/35 px-2.5 py-2 text-[11px] text-[#5C3D28]">
                      <AlertTriangle className="w-4 h-4 text-[#C56B4B] shrink-0 mt-0.5" />
                      <span>
                        Your device only has {voiceDiag.totalEnglishVoices} English voice(s) without separate voice styles.
                      </span>
                    </div>
                  )}
                </>
              )}

              {testProgress && (
                <div className="rounded bg-[#F4EBDD] border border-[#3E7180]/35 px-2.5 py-2 text-[11px] space-y-0.5">
                  <p className="font-bold text-[#1E3046]">
                    Talking ({testProgress.idx}/{testProgress.total}): {testProgress.speaker}
                  </p>
                  <p className="text-[#2A1E17]/85">{testProgress.text}</p>
                </div>
              )}

              {voiceTestNote && !testProgress && (
                <p className="text-[11px] font-semibold text-[#3E7180]">{voiceTestNote}</p>
              )}
            </div>
          </div>

          {/* Toggles */}
          <label className="flex items-center justify-between gap-4 py-2 border-t border-[#5C3D28]/15 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#2A1E17]">Character Voices (On / Off)</p>
              <p className="text-xs text-[#5C3D28]">Hear character voices while story text shows on screen</p>
            </div>
            <input
              type="checkbox"
              checked={!voiceMuted && !textOnlyDialogue}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  voiceMuted: !e.target.checked,
                  textOnlyDialogue: false,
                })
              }
              className="w-4 h-4 accent-[#5E7347] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-2 border-t border-[#5C3D28]/15 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#2A1E17]">Text-Only Story Mode</p>
              <p className="text-xs text-[#5C3D28]">Read written story boxes cleanly with voices off</p>
            </div>
            <input
              type="checkbox"
              checked={textOnlyDialogue}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  textOnlyDialogue: e.target.checked,
                  voiceMuted: e.target.checked,
                })
              }
              className="w-4 h-4 accent-[#3E7180] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-2 border-t border-[#5C3D28]/15 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#2A1E17]">Turn off Music</p>
              <p className="text-xs text-[#5C3D28]">Keep nature and game sounds on without music</p>
            </div>
            <input
              type="checkbox"
              checked={musicMuted}
              onChange={(e) => onUpdateSettings({ ...settings, musicMuted: e.target.checked })}
              className="w-4 h-4 accent-[#3E7180] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-2 border-t border-[#5C3D28]/15 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#2A1E17]">Turn off Nature Sounds</p>
              <p className="text-xs text-[#5C3D28]">Turn off birds, water, wind, rain, and night sounds</p>
            </div>
            <input
              type="checkbox"
              checked={ambientMuted}
              onChange={(e) => onUpdateSettings({ ...settings, ambientMuted: e.target.checked })}
              className="w-4 h-4 accent-[#5E7347] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-2 border-t border-[#5C3D28]/15 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#2A1E17]">Mute All Sound</p>
              <p className="text-xs text-[#5C3D28]">Turn off music, game sounds, and talking voices</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(settings.muted)}
              onChange={(e) => onUpdateSettings({ ...settings, muted: e.target.checked })}
              className="w-4 h-4 accent-[#C56B4B] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-2 border-t border-[#5C3D28]/15 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#2A1E17]">Show Key Bar</p>
              <p className="text-xs text-[#5C3D28]">Show helper keys along the bottom of the screen</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(settings.showControls)}
              onChange={(e) => onUpdateSettings({ ...settings, showControls: e.target.checked })}
              className="w-4 h-4 accent-[#C56B4B] cursor-pointer"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 py-2 border-t border-[#5C3D28]/15">
            <div>
              <p className="text-sm font-semibold text-[#2A1E17]">Screen Touch Buttons</p>
              <p className="text-xs text-[#5C3D28]">
                Auto shows touch controls on phones and tablets
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-[#A67C4B]/45 bg-[#EAD4B0]/55 p-0.5 text-xs font-semibold">
              {[
                { id: "auto", label: "Auto" },
                { id: "on", label: "On" },
                { id: "off", label: "Off" },
              ].map((opt) => {
                const currentTouch =
                  settings.touchControls === true || settings.touchControls === "on"
                    ? "on"
                    : settings.touchControls === "off"
                    ? "off"
                    : "auto";
                const active = currentTouch === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, touchControls: opt.id })}
                    className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                      active
                        ? "bg-[#3B281E] text-[#E8B45B]"
                        : "text-[#2A1E17]/75 hover:text-[#2A1E17]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center justify-between gap-4 py-2 border-t border-[#5C3D28]/15 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#2A1E17]">Low Graphics Mode</p>
              <p className="text-xs text-[#5C3D28]">
                Turns off extra rain, snow, and dust effects for faster speed on older phones
              </p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(settings.lowGraphics)}
              onChange={(e) => onUpdateSettings({ ...settings, lowGraphics: e.target.checked })}
              className="w-4 h-4 accent-[#3E7180] cursor-pointer"
            />
          </label>

          {/* Persistence Summary */}
          <div className="pt-3 border-t border-[#5C3D28]/15 flex items-center justify-between text-xs text-[#5C3D28]">
            <span>
              Player ID: <strong className="font-mono text-[#2A1E17]">{playerId}</strong>
            </span>
            <span className="font-semibold text-[#5E7347]">
              Save: {dbMode === "mongodb" ? "Cloud DB" : "Local Sync"}
            </span>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg bg-[#3B281E] text-[#E8B45B] text-sm font-semibold hover:bg-[#C56B4B] hover:text-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

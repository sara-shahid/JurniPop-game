import { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import {
  ArrowLeft,
  Compass,
  Coins,
  Shirt,
  Smile,
  Sparkles,
  Users,
  Wifi,
  WifiOff,
  DoorOpen,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  LogIn,
  MapPin,
  X,
  ArrowRight,
  Loader2,
  ArrowUp,
  Hand,
} from "lucide-react";
import { AVATAR_CATALOG } from "../data/avatarCatalog.js";
import { DIFFICULTIES, LEVELS, MISSIONS } from "../data/gameData.js";
import { WorldHubScene } from "../game/WorldHubScene.js";
import { shouldEnableTouchControls } from "../hooks/usePWA.js";
import { equipAvatarConfig, unlockCosmeticItem } from "../services/apiClient.js";
import { savePlayerProgress } from "../services/saveService.js";
import { worldHubSocket } from "../services/socketService.js";
import { voiceChatService } from "../services/voiceChatService.js";
import OutfitShopModal from "./OutfitShopModal.jsx";

const HUB_ROOMS = [
  { id: "gulzar-plaza", label: "Gulzar Plaza" },
  { id: "river-pier", label: "River Pier" },
  { id: "snow-pass", label: "Snow Pass" },
];

export default function WorldHubView({
  currentUser,
  saveData,
  onSavePatch,
  onRequireAuth,
  onLaunchMission,
  onOpenLevelSelect,
  onExitHub,
}) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const gameRef = useRef(null);

  const [hubState, setHubState] = useState(() => worldHubSocket.getSnapshot());
  const [voiceState, setVoiceState] = useState(() => voiceChatService.getSnapshot());
  const [showPlayersPopup, setShowPlayersPopup] = useState(false);
  const [micErrorDismissed, setMicErrorDismissed] = useState(false);
  const [roomInput, setRoomInput] = useState("");
  const [showWardrobe, setShowWardrobe] = useState(false);
  const [showMissionModal, setShowMissionModal] = useState(false);
  const [selectedMissionId, setSelectedMissionId] = useState(saveData?.currentMission || 1);
  const [selectedDifficulty, setSelectedDifficulty] = useState(saveData?.difficulty || "medium");
  const [selectedCompanion, setSelectedCompanion] = useState(
    saveData?.companionMode === "solo" || saveData?.companionEnabled === false ? "solo" : "companion"
  );
  const [isLaunchingMission, setIsLaunchingMission] = useState(false);
  const [missionLaunchError, setMissionLaunchError] = useState("");
  const [nearbyPrompt, setNearbyPrompt] = useState("");
  const [hubStickKnob, setHubStickKnob] = useState({ x: 0, y: 0 });
  const hubPadRef = useRef(null);
  const hubStickPtrRef = useRef(null);
  const roomInputRef = useRef(null);

  const localDisplayName = currentUser?.username || "Guest Player";
  const touchControlsEnabled = shouldEnableTouchControls(saveData?.settings?.touchControls);

  const focusGameCanvas = () => {
    const active = document.activeElement;
    if (active && active !== containerRef.current && typeof active.blur === "function") {
      active.blur();
    }
    containerRef.current?.focus?.({ preventScroll: true });
  };

  useEffect(() => {
    voiceChatService.startSession();
    const unsubVoice = voiceChatService.subscribe((snap) => {
      setVoiceState(snap);
      if (snap.permissionError) {
        setMicErrorDismissed(false);
      }
      sceneRef.current?.setVoiceActivity?.({ speakingUserIds: snap.speakingUserIds });
    });

    worldHubSocket.connect({
      username: localDisplayName,
      avatar: saveData?.avatar,
      roomId: worldHubSocket.roomId || hubState.roomId || "gulzar-plaza",
    });
    const unsubSocket = worldHubSocket.subscribe((_ev, _payload, snap) => {
      setHubState(snap);
    });

    const containerEl = containerRef.current;
    if (!containerEl) {
      return () => {
        unsubVoice();
        unsubSocket();
        voiceChatService.destroy();
        worldHubSocket.scheduleDisconnect(120);
      };
    }

    const scene = new WorldHubScene({
      currentUser: {
        userId: currentUser?.userId || "",
        username: localDisplayName,
      },
      initialAvatar: saveData?.avatar,
      roomId: worldHubSocket.roomId || hubState.roomId || "gulzar-plaza",
      lowGraphics: Boolean(saveData?.settings?.lowGraphics),
      callbacks: {
        onEnterMissions: () => {
          setMissionLaunchError("");
          setShowMissionModal(true);
        },
        onOpenCustomizer: () => setShowWardrobe(true),
        onPromptChange: (label) => setNearbyPrompt(label || ""),
      },
    });
    sceneRef.current = scene;

    const initW = Math.max(300, Math.round(containerEl.clientWidth || window.innerWidth || 1280));
    const initH = Math.max(220, Math.round(containerEl.clientHeight || window.innerHeight || 720));

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerEl,
      width: initW,
      height: initH,
      backgroundColor: "#141E30",
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: initW,
        height: initH,
      },
      physics: {
        default: "arcade",
        arcade: { gravity: { y: 0 }, debug: false },
      },
      scene: [scene],
    });
    gameRef.current = game;
    containerEl.focus?.({ preventScroll: true });

    const syncGameSize = () => {
      if (!containerRef.current || !gameRef.current?.scale) return;
      const w = Math.round(containerRef.current.clientWidth || 0);
      const h = Math.round(containerRef.current.clientHeight || 0);
      if (w >= 120 && h >= 120) {
        gameRef.current.scale.resize(w, h);
      }
    };

    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => syncGameSize());
      ro.observe(containerEl);
    }
    window.addEventListener("resize", syncGameSize);

    return () => {
      unsubVoice();
      unsubSocket();
      if (ro) ro.disconnect();
      window.removeEventListener("resize", syncGameSize);
      voiceChatService.destroy();
      worldHubSocket.scheduleDisconnect(120);
      sceneRef.current = null;
      game.destroy(true);
      gameRef.current = null;
    };
    // Reconnect only when signed-in account changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.userId]);

  useEffect(() => {
    const paused = showWardrobe || showMissionModal;
    sceneRef.current?.setPaused?.(paused);
    if (!paused) {
      focusGameCanvas();
    }
  }, [showWardrobe, showMissionModal]);

  useEffect(() => {
    sceneRef.current?.setSettings?.(saveData?.settings || {});
  }, [saveData?.settings]);

  const ownedSet = new Set(
    saveData?.ownedCosmetics || ["teal_traveler", "saffron_scholar", "ivory_trim", "none"]
  );
  const currentAvatar = saveData?.avatar || {
    outfitId: "teal_traveler",
    trimId: "ivory_trim",
    accessoryId: "none",
  };

  const selfId = hubState.selfUserId || currentUser?.userId;
  const onlinePlayers = hubState.players || [];
  const otherPlayers = onlinePlayers.filter((p) => p.userId !== selfId);
  const speakingSet = new Set(voiceState.speakingUserIds || []);
  const isSelfSpeaking = Boolean(selfId && speakingSet.has(selfId));

  const handleRoomSwitch = (targetRoom) => {
    const cleaned = String(targetRoom || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "")
      .slice(0, 24);
    if (cleaned.length < 3) {
      focusGameCanvas();
      return;
    }
    worldHubSocket.switchRoom(cleaned);
    sceneRef.current?.setRoomTheme?.(cleaned);
    setRoomInput("");
    roomInputRef.current?.blur?.();
    focusGameCanvas();
  };

  const handleCompactMicAction = async () => {
    if (!voiceState.micEnabled) {
      setMicErrorDismissed(false);
      await voiceChatService.enableMic();
    } else {
      voiceChatService.toggleMicMuted();
    }
    focusGameCanvas();
  };

  const findHubCatalogItem = (itemId) => {
    for (const group of [
      AVATAR_CATALOG.outfits,
      AVATAR_CATALOG.trims,
      AVATAR_CATALOG.accessories,
    ]) {
      const hit = group.find((x) => x.id === itemId);
      if (hit) return hit;
    }
    return null;
  };

  const handleEquipHubAvatar = async (nextAvatar) => {
    const cleanAvatar = {
      outfitId: nextAvatar?.outfitId || currentAvatar.outfitId,
      trimId: nextAvatar?.trimId || currentAvatar.trimId,
      accessoryId: nextAvatar?.accessoryId || currentAvatar.accessoryId,
    };
    if (!currentUser) {
      const nextSave = { ...saveData, avatar: cleanAvatar };
      await savePlayerProgress(nextSave);
      onSavePatch?.(nextSave);
      sceneRef.current?.updateLocalAvatar?.(cleanAvatar);
      worldHubSocket.sendAvatarUpdate(cleanAvatar);
      return { ok: true, avatar: cleanAvatar };
    }
    const eqRes = await equipAvatarConfig(cleanAvatar);
    const nextSave = eqRes?.save
      ? { ...saveData, ...eqRes.save, avatar: eqRes.save.avatar || cleanAvatar }
      : { ...saveData, avatar: cleanAvatar };
    onSavePatch?.(nextSave);
    sceneRef.current?.updateLocalAvatar?.(nextSave.avatar);
    worldHubSocket.sendAvatarUpdate(nextSave.avatar);
    return { ok: true, avatar: nextSave.avatar };
  };

  const handleBuyHubCosmetic = async (itemId, targetAvatar) => {
    const item = findHubCatalogItem(itemId);
    if (!item) return { ok: false, error: "Outfit item not found." };
    const cleanAvatar = {
      outfitId: targetAvatar?.outfitId || currentAvatar.outfitId,
      trimId: targetAvatar?.trimId || currentAvatar.trimId,
      accessoryId: targetAvatar?.accessoryId || currentAvatar.accessoryId,
    };
    if (item.cost === 0 || ownedSet.has(item.id)) {
      return handleEquipHubAvatar(cleanAvatar);
    }
    const currentCoins = Number(saveData?.coins || 0);
    if (currentCoins < item.cost) {
      return {
        ok: false,
        error: `You need ${item.cost - currentCoins} more Gold Coins to buy ${item.name}.`,
      };
    }

    if (!currentUser) {
      const nextSave = {
        ...saveData,
        coins: Math.max(0, currentCoins - item.cost),
        ownedCosmetics: Array.from(new Set([...ownedSet, item.id])),
        avatar: cleanAvatar,
      };
      await savePlayerProgress(nextSave);
      onSavePatch?.(nextSave);
      sceneRef.current?.updateLocalAvatar?.(cleanAvatar);
      worldHubSocket.sendAvatarUpdate(cleanAvatar);
      return { ok: true, avatar: cleanAvatar };
    }

    const res = await unlockCosmeticItem(item.id);
    const nextOwned = res?.save?.ownedCosmetics || Array.from(new Set([...ownedSet, item.id]));
    const nextCoins = res?.save?.coins ?? Math.max(0, currentCoins - item.cost);
    const eqRes = await equipAvatarConfig(cleanAvatar);
    const mergedSave = {
      ...saveData,
      ...(res?.save || {}),
      ...(eqRes?.save || {}),
      ownedCosmetics: nextOwned,
      coins: nextCoins,
      avatar: eqRes?.save?.avatar || cleanAvatar,
    };
    onSavePatch?.(mergedSave);
    sceneRef.current?.updateLocalAvatar?.(mergedSave.avatar);
    worldHubSocket.sendAvatarUpdate(mergedSave.avatar);
    return { ok: true, avatar: mergedSave.avatar };
  };

  const handleConfirmEnterMission = async () => {
    if (isLaunchingMission) return;
    setMissionLaunchError("");
    setIsLaunchingMission(true);
    try {
      await onLaunchMission?.(selectedMissionId, selectedCompanion, selectedDifficulty);
    } catch (err) {
      setMissionLaunchError(err?.message || "Could not start the mission. Please try again.");
      setIsLaunchingMission(false);
    }
  };

  const updateHubStick = (clientX, clientY) => {
    const rect = hubPadRef.current?.getBoundingClientRect();
    if (!rect) return;
    const maxR = 30;
    let dx = clientX - (rect.left + rect.width / 2);
    let dy = clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setHubStickKnob({ x: dx, y: dy });
    sceneRef.current?.setVirtualStick?.(dx / maxR, dy / maxR);
  };

  const resetHubStick = () => {
    hubStickPtrRef.current = null;
    setHubStickKnob({ x: 0, y: 0 });
    sceneRef.current?.setVirtualStick?.(0, 0);
  };

  const chosenMission = MISSIONS.find((m) => m.id === selectedMissionId) || MISSIONS[0];
  const currentRoomLabel = HUB_ROOMS.find((r) => r.id === hubState.roomId)?.label || hubState.roomId;

  const micVisualState = !voiceState.micEnabled
    ? "disconnected"
    : voiceState.micMuted
    ? "muted"
    : "enabled";

  return (
    <div className="relative w-full h-[100dvh] flex flex-col bg-[#141E30] overflow-hidden">
      {/* Zone 1: Top Navigation Bar structurally separate ABOVE the playable canvas */}
      <header
        data-testid="hub-top-nav"
        className="shrink-0 relative z-30 w-full bg-[#141E30] border-b border-[#E8B45B]/40 px-2.5 sm:px-4 py-1.5 sm:py-2 text-[#F4EBDD] shadow-md"
      >
        <div className="w-full flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onExitHub();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#1E3046] border border-[#E8B45B]/35 text-xs font-semibold hover:bg-[#C56B4B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Menu</span>
            </button>
            <div className="min-w-0">
              <p className="font-display text-xs sm:text-sm md:text-base font-bold text-[#F4EBDD] truncate">
                World Hub · {currentRoomLabel}
              </p>
              <div className="flex items-center gap-1.5 text-[11px] text-[#DFC498]">
                {hubState.status === "connected" ? (
                  <span className="inline-flex items-center gap-1 text-[#A7D3B8]">
                    <Wifi className="w-3 h-3 shrink-0" />
                    <span>Connected</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#E8B45B] truncate">
                    <WifiOff className="w-3 h-3 shrink-0" />
                    <span className="truncate">{hubState.lastError || hubState.status}</span>
                  </span>
                )}
                {!currentUser && (
                  <>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onRequireAuth();
                      }}
                      className="inline-flex items-center gap-1 text-[#FFE59E] hover:underline font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <LogIn className="w-3 h-3" />
                      <span>Log In</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Quick Actions (stay on row 1 on mobile/tablet) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 xl:order-last">
            <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg bg-[#1E3046] border border-[#E8B45B]/30 font-mono text-xs tabular-nums text-[#FFE59E]">
              <Coins className="w-3.5 h-3.5 text-[#E8B45B]" />
              <span>{saveData?.coins || 0}</span>
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                setShowWardrobe((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#3E7180] text-[#F4EBDD] text-xs font-semibold hover:bg-[#E8B45B] hover:text-[#141E30] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Shirt className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clothes</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                setMissionLaunchError("");
                setShowMissionModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#E8B45B] text-[#141E30] text-xs font-bold hover:bg-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap shadow"
            >
              <DoorOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Play Missions</span>
              <span className="sm:hidden">Play</span>
            </button>
          </div>

          {/* Room Switcher (compact horizontal strip below row 1 on < xl, inline on xl+) */}
          <div className="order-last basis-full xl:order-none xl:basis-auto flex items-center gap-1.5 overflow-x-auto pb-0.5 xl:pb-0">
            {HUB_ROOMS.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleRoomSwitch(room.id);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  hubState.roomId === room.id
                    ? "bg-[#E8B45B] text-[#141E30]"
                    : "bg-[#1E3046] text-[#DFC498] hover:bg-[#3E7180] hover:text-[#F4EBDD]"
                }`}
              >
                <MapPin className="w-3 h-3" />
                <span>{room.label}</span>
              </button>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRoomSwitch(roomInput);
              }}
              className="flex items-center gap-1 shrink-0"
            >
              <input
                ref={roomInputRef}
                type="text"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.currentTarget.blur();
                    focusGameCanvas();
                  }
                }}
                placeholder="Room name"
                maxLength={20}
                className="w-24 sm:w-28 px-2 py-1 rounded-lg bg-[#1E3046] border border-[#E8B45B]/30 text-xs text-[#F4EBDD] placeholder:text-[#DFC498]/55 focus:outline-none focus:border-[#E8B45B]"
              />
              <button
                type="submit"
                onClick={(e) => e.currentTarget.blur()}
                className="px-2.5 py-1 rounded-lg bg-[#3E7180] text-[#F4EBDD] text-xs font-semibold hover:bg-[#E8B45B] hover:text-[#141E30] cursor-pointer whitespace-nowrap"
              >
                Join
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Zone 2: Playable Game Viewport */}
      <div className="game-touch-surface relative flex-1 min-h-0 w-full overflow-hidden select-none">
        <div
          ref={containerRef}
          tabIndex={0}
          onPointerDown={() => focusGameCanvas()}
          className="w-full h-full outline-none"
        />

        {/* Compact Online Players Trigger + Compact Microphone Control (never blocks center or touch joystick) */}
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4">
          <div className="flex flex-col items-start gap-2">
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                data-testid="online-players-btn"
                aria-expanded={showPlayersPopup}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setShowPlayersPopup((v) => !v);
                  focusGameCanvas();
                }}
                className={`inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold shadow-lg transition-colors cursor-pointer whitespace-nowrap ${
                  showPlayersPopup
                    ? "bg-[#E8B45B] border-[#F4EBDD] text-[#141E30]"
                    : "bg-[#141E30]/92 border-[#E8B45B]/45 text-[#F4EBDD] hover:bg-[#1E3046]"
                }`}
                title="Show connected players and voice settings"
              >
                <Users className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Players</span>
                <span className="font-mono tabular-nums px-1.5 py-0.5 rounded bg-black/20 text-[11px]">
                  {onlinePlayers.length}
                </span>
              </button>

              <button
                type="button"
                data-testid="compact-mic-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleCompactMicAction();
                }}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold shadow-lg transition-colors cursor-pointer whitespace-nowrap ${
                  micVisualState === "enabled"
                    ? isSelfSpeaking
                      ? "bg-[#3F7A52] border-[#62D98B] text-[#F4EBDD]"
                      : "bg-[#5E7347] border-[#A7D3B8]/60 text-[#F4EBDD]"
                    : micVisualState === "muted"
                    ? "bg-[#C56B4B] border-[#FFE59E]/50 text-[#F4EBDD]"
                    : "bg-[#141E30]/92 border-[#E8B45B]/35 text-[#DFC498] hover:bg-[#1E3046] hover:text-[#F4EBDD]"
                }`}
                aria-label={
                  micVisualState === "enabled"
                    ? "Voice Enabled — Click to Mute"
                    : micVisualState === "muted"
                    ? "Microphone Muted — Click to Unmute"
                    : "Voice Disconnected — Click to Enable Microphone"
                }
                title={
                  micVisualState === "enabled"
                    ? "Voice Enabled (Click to Mute)"
                    : micVisualState === "muted"
                    ? "Muted (Click to Unmute)"
                    : "Disconnected (Click to Enable Mic)"
                }
              >
                {micVisualState === "enabled" ? (
                  <Mic className="w-4 h-4 shrink-0" />
                ) : (
                  <MicOff className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {micVisualState === "enabled"
                    ? isSelfSpeaking
                      ? "Talking"
                      : "Voice On"
                    : micVisualState === "muted"
                    ? "Muted"
                    : "Mic Off"}
                </span>
              </button>
            </div>

            {voiceState.permissionError && !micErrorDismissed && (
              <div className="pointer-events-auto max-w-xs flex items-start gap-2 rounded-xl bg-[#141E30]/95 border border-[#C56B4B]/70 px-3 py-2 text-[11px] text-[#FFB49A] shadow-lg">
                <span className="flex-1 leading-snug">{voiceState.permissionError}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setMicErrorDismissed(true);
                    focusGameCanvas();
                  }}
                  className="text-[#DFC498] hover:text-[#F4EBDD] cursor-pointer shrink-0"
                  aria-label="Dismiss microphone notice"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Compact Online Players Popup (non-blocking, does NOT freeze movement) */}
            {showPlayersPopup && (
              <div
                data-testid="online-players-popup"
                className="pointer-events-auto w-72 max-w-[calc(100vw-24px)] rounded-xl bg-[#141E30]/96 border border-[#E8B45B]/55 p-3 text-[#F4EBDD] shadow-2xl space-y-2.5 animate-jurni-enter"
                role="region"
                aria-label="Online Players List"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#E8B45B]/20 pb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E8B45B]">
                    <Users className="w-3.5 h-3.5" />
                    <span>Online Players ({onlinePlayers.length})</span>
                  </span>
                  <button
                    type="button"
                    data-testid="close-players-popup-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setShowPlayersPopup(false);
                      focusGameCanvas();
                    }}
                    className="p-1 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
                    aria-label="Close Online Players"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1 max-h-36 overflow-y-auto pr-0.5 text-xs">
                  <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded bg-[#1E3046]">
                    <span className="font-semibold text-[#FFE59E] truncate">
                      {localDisplayName} (You)
                    </span>
                    <span
                      className={`text-[10px] font-semibold shrink-0 ${
                        isSelfSpeaking
                          ? "text-[#62D98B]"
                          : voiceState.micEnabled
                          ? voiceState.micMuted
                            ? "text-[#FFB49A]"
                            : "text-[#A7D3B8]"
                          : "text-[#DFC498]/75"
                      }`}
                    >
                      {isSelfSpeaking
                        ? "Talking"
                        : voiceState.micEnabled
                        ? voiceState.micMuted
                          ? "Muted"
                          : "Voice On"
                        : "Mic Off"}
                    </span>
                  </div>

                  {otherPlayers.length === 0 ? (
                    <p className="text-[11px] text-[#DFC498]/85 px-1 py-1">
                      Open another tab or invite a friend to this room to see them live.
                    </p>
                  ) : (
                    otherPlayers.map((p) => {
                      const isSpk = speakingSet.has(p.userId);
                      return (
                        <div
                          key={p.userId}
                          className="flex items-center justify-between gap-2 px-2 py-1.5 rounded bg-[#1E3046]/65"
                        >
                          <span className="font-medium text-[#F4EBDD] truncate">{p.username}</span>
                          <span
                            className={`text-[10px] font-semibold shrink-0 ${
                              isSpk
                                ? "text-[#62D98B]"
                                : p.micEnabled
                                ? p.micMuted
                                  ? "text-[#FFB49A]"
                                  : "text-[#A7D3B8]"
                                : "text-[#DFC498]/75"
                            }`}
                          >
                            {isSpk
                              ? "Talking"
                              : p.micEnabled
                              ? p.micMuted
                                ? "Muted"
                                : "Voice On"
                              : p.deafened
                              ? "Sound Off"
                              : "Mic Off"}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Voice Sound & Disconnect Controls inside Popup */}
                <div className="pt-2 border-t border-[#E8B45B]/20 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        voiceChatService.toggleDeafened();
                        focusGameCanvas();
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        voiceState.deafened
                          ? "bg-[#C56B4B] text-[#F4EBDD]"
                          : "bg-[#1E3046] text-[#DFC498] hover:bg-[#3E7180]"
                      }`}
                    >
                      {voiceState.deafened ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>{voiceState.deafened ? "Sound Off" : "Voice Sound"}</span>
                    </button>

                    {voiceState.micEnabled && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.currentTarget.blur();
                          voiceChatService.disableMic();
                          focusGameCanvas();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1E3046] text-[#FFB49A] hover:bg-[#C56B4B] hover:text-[#F4EBDD] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <MicOff className="w-3.5 h-3.5" />
                        <span>Disconnect Mic</span>
                      </button>
                    )}
                  </div>

                  <label className="flex items-center gap-2 text-[11px] text-[#DFC498]">
                    <span className="shrink-0">Voice Vol</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={voiceState.remoteVolume ?? 0.9}
                      onChange={(e) => voiceChatService.setRemoteVolume(Number(e.target.value))}
                      className="w-full accent-[#E8B45B] cursor-pointer"
                      aria-label="Voice chat sound volume"
                    />
                    <span className="font-mono text-[10px] w-8 text-right tabular-nums">
                      {Math.round((voiceState.remoteVolume ?? 0.9) * 100)}%
                    </span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Controls Row: Virtual Joystick + Action Buttons + Emotes */}
          <div className="flex flex-col items-end gap-2 w-full">
            {touchControlsEnabled && (
              <div className="pointer-events-auto w-full flex items-end justify-between gap-2">
                <div
                  ref={hubPadRef}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    hubStickPtrRef.current = e.pointerId;
                    updateHubStick(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (hubStickPtrRef.current === e.pointerId) {
                      updateHubStick(e.clientX, e.clientY);
                    }
                  }}
                  onPointerUp={(e) => {
                    if (hubStickPtrRef.current === e.pointerId) resetHubStick();
                  }}
                  onPointerCancel={resetHubStick}
                  onLostPointerCapture={resetHubStick}
                  className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#141E30]/90 border-2 border-[#E8B45B]/60 touch-none select-none flex items-center justify-center shadow-lg shrink-0"
                  aria-label="Move Joystick"
                >
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#F4EBDD]/25 pointer-events-none" />
                  <div
                    className="absolute w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#E8B45B] border-2 border-[#F4EBDD] shadow-md pointer-events-none"
                    style={{ transform: `translate3d(${hubStickKnob.x}px, ${hubStickKnob.y}px, 0)` }}
                  />
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 rounded-xl bg-[#141E30]/92 border border-[#E8B45B]/40 p-1 sm:p-1.5 shadow-lg">
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.blur();
                      sceneRef.current?.triggerJump?.();
                      focusGameCanvas();
                    }}
                    className="px-2.5 sm:px-3 h-10 sm:h-11 rounded-lg bg-[#3E7180] text-[#F4EBDD] text-xs font-bold flex items-center gap-1 touch-none select-none cursor-pointer"
                    aria-label="Jump"
                  >
                    <ArrowUp className="w-4 h-4" />
                    <span>Jump</span>
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.blur();
                      sceneRef.current?.triggerInteract?.();
                      focusGameCanvas();
                    }}
                    className={`px-3 sm:px-3.5 h-10 sm:h-11 rounded-lg text-xs font-bold flex items-center gap-1 touch-none select-none cursor-pointer ${
                      nearbyPrompt
                        ? "bg-[#E8B45B] text-[#141E30] ring-2 ring-[#F4EBDD]"
                        : "bg-[#1E3046] text-[#DFC498] border border-[#E8B45B]/35"
                    }`}
                    aria-label={nearbyPrompt || "Use"}
                  >
                    <Hand className="w-4 h-4" />
                    <span>{nearbyPrompt || "Use"}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 rounded-xl bg-[#141E30]/92 border border-[#E8B45B]/35 px-2.5 sm:px-3 py-1.5 text-xs text-[#F4EBDD] shadow-lg">
              <span className="text-[#DFC498] font-medium hidden md:inline">
                WASD/Arrows Move · Space Jump · E Use ·
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  sceneRef.current?.triggerLocalGesture("wave");
                  focusGameCanvas();
                }}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded bg-[#1E3046] hover:bg-[#3E7180] text-[#F4EBDD] font-semibold cursor-pointer whitespace-nowrap"
              >
                <Smile className="w-3.5 h-3.5 text-[#E8B45B]" />
                <span>Wave</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  sceneRef.current?.triggerLocalGesture("greet");
                  focusGameCanvas();
                }}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded bg-[#1E3046] hover:bg-[#3E7180] text-[#F4EBDD] font-semibold cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5 text-[#8FB7A6]" />
                <span>Salam</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  sceneRef.current?.triggerLocalGesture("celebrate");
                  focusGameCanvas();
                }}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded bg-[#1E3046] hover:bg-[#C56B4B] text-[#F4EBDD] font-semibold cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E8B45B]" />
                <span>Cheer</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mission Entry Modal (launched directly from Hub Play Missions button or Gate [E]) */}
      {showMissionModal && (
        <div
          className="fixed inset-0 z-40 bg-[#141E30]/82 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Choose a Mission"
        >
          <div className="w-full max-w-3xl max-h-[88vh] bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/75 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
            <div className="flex items-center justify-between px-6 py-4 bg-[#141E30] text-[#F4EBDD] border-b border-[#E8B45B]/45">
              <div className="flex items-center gap-2.5">
                <DoorOpen className="w-5 h-5 text-[#E8B45B]" />
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold">
                    Missions Gate · Pick Where to Go
                  </h2>
                  <p className="text-xs text-[#DFC498]">
                    Pick your mission, game level, and play alone or with Miko.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isLaunchingMission}
                onClick={() => setShowMissionModal(false)}
                className="p-2 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
                aria-label="Close Mission List"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
              {/* Levels -> Missions Selector */}
              <div className="space-y-4">
                {LEVELS.map((lvl) => (
                  <div key={lvl.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#3E7180]">
                        {lvl.badge} · {lvl.name}
                      </h3>
                      <span className="text-[11px] text-[#5C3D28]">{lvl.subtitle}</span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {MISSIONS.filter((m) => m.levelId === lvl.id).map((m) => {
                        const active = selectedMissionId === m.id;
                        const cleared = saveData?.completedMissions?.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setSelectedMissionId(m.id)}
                            className={`text-left rounded-xl p-3.5 border-2 transition-all cursor-pointer ${
                              active
                                ? "bg-white border-[#141E30] ring-2 ring-[#E8B45B] shadow-md"
                                : "bg-white/70 border-[#1E3046]/20 hover:border-[#3E7180]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C56B4B]">
                                Mission {m.id} · {m.timeLabel}
                              </span>
                              {cleared && (
                                <span className="text-[11px] font-bold text-[#5E7347]">Done</span>
                              )}
                            </div>
                            <p className="font-display text-base font-bold text-[#141E30] mt-0.5">
                              {m.title}
                            </p>
                            <p className="text-xs text-[#2A1E17]/80 line-clamp-2 mt-1">
                              {m.subtitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Difficulty + Companion Mode */}
              <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-[#141E30]/15">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#3E7180]">
                    Game Level
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.values(DIFFICULTIES).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDifficulty(d.id)}
                        className={`py-2 px-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                          selectedDifficulty === d.id
                            ? "bg-[#141E30] border-[#141E30] text-[#E8B45B]"
                            : "bg-white/80 border-[#1E3046]/25 text-[#141E30] hover:bg-[#EAD4B0]"
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#3E7180]">
                    Play Style
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCompanion("companion")}
                      className={`py-2 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                        selectedCompanion === "companion"
                          ? "bg-[#C56B4B] border-[#C56B4B] text-[#F4EBDD]"
                          : "bg-white/80 border-[#1E3046]/25 text-[#141E30] hover:bg-[#EAD4B0]"
                      }`}
                    >
                      With Miko
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedCompanion("solo")}
                      className={`py-2 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                        selectedCompanion === "solo"
                          ? "bg-[#141E30] border-[#141E30] text-[#E8B45B]"
                          : "bg-white/80 border-[#1E3046]/25 text-[#141E30] hover:bg-[#EAD4B0]"
                      }`}
                    >
                      Play Alone (Solo)
                    </button>
                  </div>
                </div>
              </div>

              {missionLaunchError && (
                <div className="rounded-lg bg-[#C56B4B]/15 border border-[#C56B4B]/50 px-3.5 py-2 text-xs font-semibold text-[#7D2E1D]">
                  {missionLaunchError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#141E30]/15">
                <button
                  type="button"
                  disabled={isLaunchingMission}
                  onClick={() => {
                    setShowMissionModal(false);
                    onOpenLevelSelect?.();
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[#1E3046]/25 text-xs font-semibold text-[#141E30] hover:bg-[#EAD4B0] cursor-pointer"
                >
                  See All Levels
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isLaunchingMission}
                    onClick={() => setShowMissionModal(false)}
                    className="px-4 py-2 rounded-lg border border-[#1E3046]/25 text-xs font-semibold text-[#141E30] hover:bg-[#EAD4B0] cursor-pointer"
                  >
                    Stay Here
                  </button>
                  <button
                    type="button"
                    disabled={isLaunchingMission}
                    onClick={handleConfirmEnterMission}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#141E30] text-[#E8B45B] text-sm font-bold hover:bg-[#3E7180] hover:text-[#F4EBDD] transition-colors cursor-pointer whitespace-nowrap shadow-md disabled:opacity-65"
                  >
                    {isLaunchingMission ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Opening Mission {chosenMission.id}...</span>
                      </>
                    ) : (
                      <>
                        <span>Start Mission {chosenMission.id}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showWardrobe && (
        <OutfitShopModal
          saveData={saveData}
          currentUser={currentUser}
          onBuyCosmetic={handleBuyHubCosmetic}
          onEquipAvatar={handleEquipHubAvatar}
          onClose={() => setShowWardrobe(false)}
        />
      )}
    </div>
  );
}

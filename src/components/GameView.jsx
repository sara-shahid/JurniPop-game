import { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import { BazaarScene } from "../game/BazaarScene.js";
import GameplayHUD from "./GameplayHUD.jsx";

export default function GameView({
  missionId,
  difficulty,
  saveData,
  restartSeed,
  isPaused,
  onTogglePause,
  onOpenJournal,
  onSaveCheckpoint,
  onMissionComplete,
  sceneRefOut,
}) {
  const containerRef = useRef(null);
  const gameRef = useRef(null);
  const sceneRef = useRef(null);
  const [hud, setHud] = useState({
    missionId,
    missionTitle: "",
    difficulty,
    detection: 0,
    isHiding: false,
    fanoosActive: missionId === 3,
    cluesFound: 0,
    cluesTotal: 2,
    fragmentsFound: 0,
    fragmentsTotal: 3,
    switchesDone: 0,
    switchesTotal: 0,
    checkpointName: "Sector Start",
  });
  const [mikoMessage, setMikoMessage] = useState("");

  // Keep latest callbacks in refs so Phaser scene never uses stale closures
  const callbacksRef = useRef({
    onTogglePause,
    onOpenJournal,
    onSaveCheckpoint,
    onMissionComplete,
  });

  useEffect(() => {
    callbacksRef.current = {
      onTogglePause,
      onOpenJournal,
      onSaveCheckpoint,
      onMissionComplete,
    };
  }, [onTogglePause, onOpenJournal, onSaveCheckpoint, onMissionComplete]);

  useEffect(() => {
    if (!containerRef.current) return undefined;

    const scene = new BazaarScene({
      missionId,
      difficultyId: difficulty,
      saveSnapshot: saveData,
      callbacks: {
        onHudUpdate: (state) => setHud(state),
        onMikoDialogue: (msg) => setMikoMessage(msg),
        onTogglePause: () => callbacksRef.current.onTogglePause?.(),
        onOpenJournal: () => callbacksRef.current.onOpenJournal?.(),
        onSaveCheckpoint: (patch) => callbacksRef.current.onSaveCheckpoint?.(patch),
        onMissionComplete: (summary) => callbacksRef.current.onMissionComplete?.(summary),
      },
    });
    sceneRef.current = scene;
    if (sceneRefOut) sceneRefOut.current = scene;

    const config = {
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: 1280,
      height: 720,
      backgroundColor: "#182536",
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      physics: {
        default: "arcade",
        arcade: {
          gravity: { y: 0 },
          debug: false,
        },
      },
      scene: [scene],
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    return () => {
      if (sceneRefOut) sceneRefOut.current = null;
      sceneRef.current = null;
      game.destroy(true);
      gameRef.current = null;
    };
    // Intentionally reboot Phaser only when missionId, difficulty, or explicit restartSeed changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missionId, difficulty, restartSeed]);

  useEffect(() => {
    sceneRef.current?.setPaused?.(isPaused);
  }, [isPaused]);

  const handleTriggerAction = (action) => {
    sceneRef.current?.triggerAction?.(action);
  };

  const handleVirtualInput = (control, active) => {
    sceneRef.current?.setVirtualInput?.(control, active);
  };

  return (
    <div className="relative w-full h-screen bg-[#0e1724] overflow-hidden select-none">
      <div ref={containerRef} className="w-full h-full" />
      <GameplayHUD
        hud={hud}
        mikoMessage={mikoMessage}
        onDismissMiko={() => setMikoMessage("")}
        onTogglePause={onTogglePause}
        onOpenJournal={onOpenJournal}
        onTriggerAction={handleTriggerAction}
        onVirtualInput={handleVirtualInput}
        showControls={saveData?.settings?.showControls ?? true}
        touchControls={saveData?.settings?.touchControls ?? false}
      />
    </div>
  );
}

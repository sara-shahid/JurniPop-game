import { useCallback, useEffect, useRef, useState } from "react";
import TitleScreen from "./components/TitleScreen.jsx";
import GameView from "./components/GameView.jsx";
import JournalModal from "./components/JournalModal.jsx";
import SettingsModal from "./components/SettingsModal.jsx";
import PauseModal from "./components/PauseModal.jsx";
import CompletionModal from "./components/CompletionModal.jsx";
import { getMissionById } from "./data/gameData.js";
import { soundFX } from "./game/soundEffects.js";
import {
  checkBackendHealth,
  createDefaultSave,
  getOrCreatePlayerId,
  loadPlayerProgress,
  resetPlayerProgress,
  savePlayerProgress,
  setActivePlayerId,
} from "./services/saveService.js";

export default function App() {
  const [playerId, setPlayerId] = useState(() => getOrCreatePlayerId());
  const [saveData, setSaveData] = useState(() => createDefaultSave(getOrCreatePlayerId()));
  const [hasExistingSave, setHasExistingSave] = useState(false);
  const [dbMode, setDbMode] = useState("memory-fallback");

  const [screen, setScreen] = useState("title"); // "title" | "playing"
  const [activeMission, setActiveMission] = useState(1);
  const [restartSeed, setRestartSeed] = useState(0);

  const [isPaused, setIsPaused] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [completedSummary, setCompletedSummary] = useState(null);

  const sceneRef = useRef(null);

  const loadForPlayer = useCallback(async (targetPlayerId) => {
    const { save } = await loadPlayerProgress(targetPlayerId);
    if (save) {
      setSaveData(save);
      setHasExistingSave(true);
      soundFX.configure(save.settings || {});
      return true;
    }
    const fresh = createDefaultSave(targetPlayerId);
    setSaveData(fresh);
    setHasExistingSave(false);
    soundFX.configure(fresh.settings);
    return false;
  }, []);

  useEffect(() => {
    checkBackendHealth().then((health) => {
      if (health?.database) setDbMode(health.database);
    });
    loadForPlayer(playerId);
  }, [playerId, loadForPlayer]);

  const persistSave = useCallback(async (nextSave) => {
    setSaveData(nextSave);
    setHasExistingSave(true);
    const res = await savePlayerProgress(nextSave);
    if (res?.source) setDbMode(res.source);
  }, []);

  const handleSelectDifficulty = (diffId) => {
    const next = { ...saveData, difficulty: diffId };
    setSaveData(next);
    if (hasExistingSave) {
      persistSave(next);
    }
  };

  const handleChangePlayerId = async (rawId) => {
    const cleaned = setActivePlayerId(rawId);
    if (!cleaned) return { ok: false };
    setPlayerId(cleaned);
    const found = await loadForPlayer(cleaned);
    return { ok: true, found, playerId: cleaned };
  };

  const handleNewGame = async () => {
    await resetPlayerProgress(playerId);
    const fresh = createDefaultSave(playerId, saveData.difficulty, saveData.settings);
    await persistSave(fresh);
    setActiveMission(1);
    setCompletedSummary(null);
    setIsPaused(false);
    setRestartSeed((s) => s + 1);
    setScreen("playing");
  };

  const handleContinueGame = () => {
    setCompletedSummary(null);
    setIsPaused(false);
    setActiveMission(saveData.currentMission || 1);
    setRestartSeed((s) => s + 1);
    setScreen("playing");
  };

  const handleStartMission = async (missionId) => {
    const next = {
      ...saveData,
      currentMission: missionId,
      checkpoint: `m${missionId}_start`,
      progress: {
        ...saveData.progress,
        checkpointX: 110,
        checkpointY: 530,
      },
    };
    await persistSave(next);
    setCompletedSummary(null);
    setIsPaused(false);
    setActiveMission(missionId);
    setRestartSeed((s) => s + 1);
    setScreen("playing");
  };

  const handleSaveCheckpoint = useCallback(
    (patch) => {
      setSaveData((prev) => {
        const mergedClues = Array.from(
          new Set([...(prev.collectedClues || []), ...(patch.collectedClues || [])])
        );
        const mergedFragments = Array.from(
          new Set([...(prev.collectedFragments || []), ...(patch.collectedFragments || [])])
        );
        const mergedSwitches = Array.from(
          new Set([
            ...(prev.progress?.switchesSolved || []),
            ...(patch.progress?.switchesSolved || []),
          ])
        );
        const next = {
          ...prev,
          currentMission: patch.currentMission || prev.currentMission,
          checkpoint: patch.checkpoint || prev.checkpoint,
          collectedClues: mergedClues,
          collectedFragments: mergedFragments,
          progress: {
            ...prev.progress,
            ...patch.progress,
            switchesSolved: mergedSwitches,
          },
        };
        savePlayerProgress(next).then((res) => {
          if (res?.source) setDbMode(res.source);
        });
        setHasExistingSave(true);
        return next;
      });
    },
    []
  );

  const handleMissionComplete = useCallback(
    (summary) => {
      setSaveData((prev) => {
        const completedSet = new Set(prev.completedMissions || []);
        completedSet.add(summary.missionId);
        const nextMission = summary.missionId < 3 ? summary.missionId + 1 : 3;
        const chapterCompleted = prev.chapterCompleted || summary.missionId >= 3;

        const next = {
          ...prev,
          currentMission: nextMission,
          checkpoint: `m${nextMission}_start`,
          completedMissions: Array.from(completedSet).sort((a, b) => a - b),
          chapterCompleted,
          collectedClues: Array.from(
            new Set([...(prev.collectedClues || []), ...(summary.collectedClues || [])])
          ),
          collectedFragments: Array.from(
            new Set([...(prev.collectedFragments || []), ...(summary.collectedFragments || [])])
          ),
          progress: {
            ...prev.progress,
            checkpointX: 110,
            checkpointY: 530,
            switchesSolved: Array.from(
              new Set([
                ...(prev.progress?.switchesSolved || []),
                ...(summary.switchesSolved || []),
              ])
            ),
          },
        };
        savePlayerProgress(next);
        setHasExistingSave(true);
        return next;
      });
      setCompletedSummary(summary);
    },
    []
  );

  const handleUpdateSettings = (nextSettings) => {
    soundFX.configure(nextSettings);
    const next = { ...saveData, settings: nextSettings };
    persistSave(next);
  };

  const gameEffectivelyPaused =
    screen === "playing" && (isPaused || showJournal || showSettings || Boolean(completedSummary));

  const currentMissionMeta = getMissionById(activeMission);

  return (
    <>
      {screen === "title" ? (
        <TitleScreen
          saveData={saveData}
          hasExistingSave={hasExistingSave}
          difficulty={saveData.difficulty}
          onSelectDifficulty={handleSelectDifficulty}
          onNewGame={handleNewGame}
          onContinueGame={handleContinueGame}
          onStartMission={handleStartMission}
          onOpenJournal={() => setShowJournal(true)}
          onOpenSettings={() => setShowSettings(true)}
          onChangePlayerId={handleChangePlayerId}
          dbMode={dbMode}
        />
      ) : (
        <GameView
          missionId={activeMission}
          difficulty={saveData.difficulty}
          saveData={saveData}
          restartSeed={restartSeed}
          isPaused={gameEffectivelyPaused}
          onTogglePause={() => {
            if (!completedSummary) setIsPaused((p) => !p);
          }}
          onOpenJournal={() => setShowJournal(true)}
          onSaveCheckpoint={handleSaveCheckpoint}
          onMissionComplete={handleMissionComplete}
          sceneRefOut={sceneRef}
        />
      )}

      {screen === "playing" && isPaused && !completedSummary && !showJournal && !showSettings && (
        <PauseModal
          missionTitle={`${currentMissionMeta.code}: ${currentMissionMeta.title}`}
          onResume={() => setIsPaused(false)}
          onRestartCheckpoint={() => {
            setIsPaused(false);
            sceneRef.current?.respawnAtCheckpoint?.("manual");
          }}
          onRestartMission={() => {
            setIsPaused(false);
            handleStartMission(activeMission);
          }}
          onOpenJournal={() => setShowJournal(true)}
          onOpenSettings={() => setShowSettings(true)}
          onExitToTitle={() => {
            setIsPaused(false);
            setScreen("title");
          }}
        />
      )}

      {completedSummary && (
        <CompletionModal
          missionId={completedSummary.missionId}
          difficulty={saveData.difficulty}
          collectedClues={saveData.collectedClues || []}
          collectedFragments={saveData.collectedFragments || []}
          onNextMission={() => {
            const nextId = Math.min(3, completedSummary.missionId + 1);
            setCompletedSummary(null);
            setActiveMission(nextId);
            setRestartSeed((s) => s + 1);
          }}
          onReplayMission={() => {
            setCompletedSummary(null);
            handleStartMission(completedSummary.missionId);
          }}
          onOpenJournal={() => setShowJournal(true)}
          onReturnTitle={() => {
            setCompletedSummary(null);
            setScreen("title");
          }}
        />
      )}

      {showJournal && (
        <JournalModal
          collectedClues={saveData.collectedClues || []}
          collectedFragments={saveData.collectedFragments || []}
          onClose={() => setShowJournal(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={saveData.settings}
          onUpdateSettings={handleUpdateSettings}
          playerId={playerId}
          dbMode={dbMode}
          onClose={() => setShowSettings(false)}
        />
      )}
    </>
  );
}

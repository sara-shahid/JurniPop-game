import { useCallback, useEffect, useRef, useState } from "react";
import LoadingScreen from "./components/LoadingScreen.jsx";
import MainMenu from "./components/MainMenu.jsx";
import CharacterIntroScreen from "./components/CharacterIntroScreen.jsx";
import StoryIntroScreen from "./components/StoryIntroScreen.jsx";
import LevelSelectScreen from "./components/LevelSelectScreen.jsx";
import WorldHubView from "./components/WorldHubView.jsx";
import GameView from "./components/GameView.jsx";
import JournalModal from "./components/JournalModal.jsx";
import SettingsModal from "./components/SettingsModal.jsx";
import AchievementsModal from "./components/AchievementsModal.jsx";
import PauseModal from "./components/PauseModal.jsx";
import CompletionModal from "./components/CompletionModal.jsx";
import AuthModal from "./components/AuthModal.jsx";
import CompanionSelectModal from "./components/CompanionSelectModal.jsx";
import LeaderboardModal from "./components/LeaderboardModal.jsx";
import ChallengesModal from "./components/ChallengesModal.jsx";
import ProfileStatsModal from "./components/ProfileStatsModal.jsx";
import HowToPlayModal from "./components/HowToPlayModal.jsx";
import ValleyAtlasMap from "./components/ValleyAtlasMap.jsx";
import OutfitShopModal from "./components/OutfitShopModal.jsx";
import OfflineIndicator from "./components/OfflineIndicator.jsx";
import { AVATAR_CATALOG } from "./data/avatarCatalog.js";
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_HEALTH_REWARDS,
  MISSIONS,
  computeMaxLivesForProgress,
  getMissionById,
} from "./data/gameData.js";
import { getMissionObjectiveIds } from "./game/missionGuide.js";
import { LEVEL_CONFIGS, LEVEL_MAPS } from "./game/levels.js";
import { soundFX } from "./game/soundEffects.js";
import { voiceManager } from "./game/voiceManager.js";
import {
  claimRescueKeyReward,
  equipAvatarConfig,
  logoutAccount,
  submitValidatedMissionComplete,
  unlockCosmeticItem,
} from "./services/apiClient.js";
import {
  createDefaultSave,
  getOrCreatePlayerId,
  loadPlayerProgress,
  resetPlayerProgress,
  savePlayerProgress,
  setActivePlayerId,
  syncPendingProgress,
  writeLocalSave,
} from "./services/saveService.js";

function computeClientPreviewScore(summary, difficulty) {
  const multMap = { easy: 0.9, medium: 1.0, hard: 1.25 };
  const mult = multMap[difficulty] || 1.0;
  const basePoints = 250 + (summary.missionId || 1) * 90;
  const livesBonus = (summary.livesRemaining ?? 3) * 75;
  const speedBonus = Math.max(0, Math.round((1 - Math.min(1, (summary.elapsedSeconds || 180) / 240)) * 220));
  const clueBonus = (summary.collectedClues?.length || 0) * 60;
  const lanternBonus = (summary.recoveredLanterns?.length || 1) * 90;
  const coinBonus = Math.round((summary.missionCoinsEarned || 0) * 0.5);
  return {
    score: Math.round((basePoints + livesBonus + speedBonus + clueBonus + lanternBonus + coinBonus) * mult),
    breakdown: {
      basePoints,
      livesBonus,
      speedBonus,
      clueBonus,
      lanternBonus,
      coinBonus,
      difficultyMultiplier: mult,
    },
  };
}

const DIFFICULTY_CONTINUES = { easy: 2, medium: 1, hard: 0 };

export default function App() {
  const [playerId, setPlayerId] = useState(() => getOrCreatePlayerId());
  const [currentUser, setCurrentUser] = useState(null);
  const [saveData, setSaveData] = useState(() => createDefaultSave(getOrCreatePlayerId()));
  const [hasExistingSave, setHasExistingSave] = useState(false);
  const [dbMode, setDbMode] = useState("memory-fallback");

  // Screen: "loading" | "menu" | "worldHub" | "charIntro" | "storyIntro" | "levelSelect" | "playing"
  const [screen, setScreen] = useState("loading");
  const [missionReturnTarget, setMissionReturnTarget] = useState("menu"); // menu | worldHub
  const [introReplayMode, setIntroReplayMode] = useState(false);
  const [activeMission, setActiveMission] = useState(1);
  const [entrySpawn, setEntrySpawn] = useState(null);
  const [restartSeed, setRestartSeed] = useState(0);
  const [continuesRemaining, setContinuesRemaining] = useState(1);

  const [isPaused, setIsPaused] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [showAtlas, setShowAtlas] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCompanionModal, setShowCompanionModal] = useState(false);
  const [pendingPlayKind, setPendingPlayKind] = useState("new"); // new | mission
  const [pendingMissionId, setPendingMissionId] = useState(1);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showChallenges, setShowChallenges] = useState(false);
  const [showProfileStats, setShowProfileStats] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showOutfitShop, setShowOutfitShop] = useState(false);

  const [completedSummary, setCompletedSummary] = useState(null);
  const [achievementToast, setAchievementToast] = useState(null);

  const sceneRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const handleOnline = () => {
      syncPendingProgress(playerId)
        .then((res) => {
          if (res?.synced && res.save) {
            setSaveData(res.save);
            if (res.source) setDbMode(res.source);
          }
        })
        .catch(() => {});
    };
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("online", handleOnline);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [playerId]);

  const handleLoadingComplete = useCallback(
    ({ health, saveResult, authUser }) => {
      if (health?.database) setDbMode(health.database);
      if (authUser?.userId) {
        setCurrentUser(authUser);
        setPlayerId(authUser.userId);
      }
      if (saveResult?.save) {
        setSaveData(saveResult.save);
        setHasExistingSave(true);
        soundFX.configure(saveResult.save.settings || {});
        voiceManager.configure(saveResult.save.settings || {});
      } else {
        const targetId = authUser?.userId || playerId;
        const fresh = createDefaultSave(targetId);
        setSaveData(fresh);
        setHasExistingSave(false);
        soundFX.configure(fresh.settings);
        voiceManager.configure(fresh.settings);
      }
      setScreen("menu");
    },
    [playerId]
  );

  const persistSave = useCallback(async (nextSave) => {
    setSaveData(nextSave);
    setHasExistingSave(true);
    const res = await savePlayerProgress(nextSave);
    if (res?.source) setDbMode(res.source);
  }, []);

  const handleAuthSuccess = async (res) => {
    setShowAuthModal(false);
    if (res?.user) {
      setCurrentUser(res.user);
      setPlayerId(res.user.userId);
    }
    if (res?.save) {
      writeLocalSave(res.save);
      setSaveData(res.save);
      setHasExistingSave(true);
      soundFX.configure(res.save.settings || {});
      voiceManager.configure(res.save.settings || {});
    } else if (res?.user?.userId) {
      const loaded = await loadPlayerProgress(res.user.userId);
      if (loaded?.save) {
        setSaveData(loaded.save);
        setHasExistingSave(true);
      }
    }
  };

  const handleLogout = async () => {
    await logoutAccount();
    setCurrentUser(null);
    const guestId = setActivePlayerId(`explorer_${Math.random().toString(36).slice(2, 7)}`) || "explorer_1";
    setPlayerId(guestId);
    const fresh = createDefaultSave(guestId);
    setSaveData(fresh);
    setHasExistingSave(false);
    setScreen("menu");
  };

  const handleSelectDifficulty = (diffId) => {
    const next = { ...saveData, difficulty: diffId };
    setSaveData(next);
    if (hasExistingSave) {
      persistSave(next);
    }
  };

  const launchNewGameWithCompanion = async (chosenMode) => {
    const mode = chosenMode === "solo" ? "solo" : "companion";
    const companionEnabled = mode !== "solo";
    if (!currentUser) {
      await resetPlayerProgress(playerId);
    }
    const nextSettings = {
      ...(saveData.settings || {}),
      companionMode: mode,
      companionEnabled,
    };
    const fresh = createDefaultSave(playerId, saveData.difficulty, nextSettings, mode);
    if (saveData.avatar) {
      fresh.avatar = saveData.avatar;
      fresh.ownedCosmetics = saveData.ownedCosmetics || fresh.ownedCosmetics;
    }
    if (currentUser) {
      fresh.totalScore = saveData.totalScore || 0;
    }
    await persistSave(fresh);
    setMissionReturnTarget("menu");
    setCompletedSummary(null);
    setIsPaused(false);
    setIntroReplayMode(false);
    setContinuesRemaining(DIFFICULTY_CONTINUES[fresh.difficulty] ?? 1);
    setScreen("charIntro");
  };

  const handlePlayAdventureClick = () => {
    setPendingPlayKind("new");
    setShowCompanionModal(true);
  };

  const handleContinueGame = () => {
    if (!hasExistingSave) return;
    setMissionReturnTarget("menu");
    setCompletedSummary(null);
    setIsPaused(false);
    setEntrySpawn(null);
    setActiveMission(saveData.currentMission || 1);
    setContinuesRemaining(DIFFICULTY_CONTINUES[saveData.difficulty] ?? 1);
    setRestartSeed((s) => s + 1);
    setScreen("playing");
  };

  const handleReplayIntro = () => {
    setIntroReplayMode(true);
    setScreen("charIntro");
  };

  const handleCharacterIntroContinue = () => {
    if (introReplayMode) {
      setScreen("storyIntro");
    } else {
      const updated = { ...saveData, hasSeenIntro: true };
      persistSave(updated);
      setScreen("storyIntro");
    }
  };

  const handleSkipIntro = () => {
    if (introReplayMode) {
      setIntroReplayMode(false);
      setScreen("menu");
      return;
    }
    const updated = { ...saveData, hasSeenIntro: true };
    persistSave(updated);
    setEntrySpawn(null);
    setActiveMission(1);
    setRestartSeed((s) => s + 1);
    setScreen("playing");
  };

  const handleStartMission = async (
    missionId,
    overrideCompanionMode = null,
    overrideDifficulty = null,
    returnTarget = null,
    customEntrySpawn = null
  ) => {
    const spawn = customEntrySpawn || LEVEL_CONFIGS[missionId]?.spawn || { x: 200, y: 900 };
    const missionMeta = getMissionById(missionId);
    const prefix = `m${missionId}_`;
    const resetSpec = getMissionObjectiveIds(missionId);
    const objectiveResetSet = new Set(resetSpec.objectiveIds || []);
    const itemResetSet = new Set(resetSpec.itemIds || []);
    const secretResetSet = new Set(resetSpec.secretIds || []);
    const doorResetSet = new Set(resetSpec.doorIds || []);

    const filteredSwitches = (saveData.progress?.switchesSolved || []).filter(
      (id) => !id.startsWith(prefix)
    );
    const filteredObjectives = (saveData.progress?.completedObjectives || []).filter(
      (id) => !id.startsWith(prefix) && !objectiveResetSet.has(id)
    );
    const filteredMissionItems = (saveData.progress?.collectedMissionItems || []).filter(
      (id) => !itemResetSet.has(id)
    );
    const filteredSecrets = (saveData.progress?.revealedSecrets || []).filter(
      (id) => !secretResetSet.has(id)
    );
    const filteredSkippedObstacles = (saveData.progress?.skippedObstacles || []).filter(
      (id) => !id.startsWith(`${missionId}:`)
    );
    const filteredOpenedDoors = (saveData.openedDoors || []).filter(
      (id) => !doorResetSet.has(id)
    );
    const companionMode =
      overrideCompanionMode || saveData.companionMode || saveData.settings?.companionMode || "companion";
    const companionEnabled = companionMode !== "solo";
    const difficulty = overrideDifficulty || saveData.difficulty || "medium";
    if (returnTarget) {
      setMissionReturnTarget(returnTarget);
    }
    const discoveredRegions = Array.from(
      new Set([...(saveData.discoveredRegions || [1]), missionMeta.levelId])
    );

    const next = {
      ...saveData,
      hasSeenIntro: true,
      difficulty,
      companionMode,
      companionEnabled,
      settings: { ...(saveData.settings || {}), companionMode, companionEnabled },
      currentLevel: missionMeta.levelId,
      currentMission: missionId,
      discoveredRegions,
      checkpoint: `m${missionId}_start`,
      inventoryKeys:
        saveData.inventoryKeys?.length ? saveData.inventoryKeys : ["key_cottage_porch"],
      openedDoors: filteredOpenedDoors,
      progress: {
        ...saveData.progress,
        checkpointX: spawn.x,
        checkpointY: spawn.y,
        checkpointUsedCount: 0,
        reachedCheckpoints: [],
        switchesSolved: filteredSwitches,
        completedObjectives: filteredObjectives,
        collectedMissionItems: filteredMissionItems,
        revealedSecrets: filteredSecrets,
        skippedObstacles: filteredSkippedObstacles,
      },
    };
    await persistSave(next);
    setCompletedSummary(null);
    setIsPaused(false);
    setShowAtlas(false);
    setEntrySpawn(customEntrySpawn || null);
    setActiveMission(missionId);
    setContinuesRemaining(DIFFICULTY_CONTINUES[difficulty] ?? 1);
    setRestartSeed((s) => s + 1);
    setScreen("playing");
  };

  const handleContinueFromCheckpoint = useCallback(() => {
    setContinuesRemaining((prev) => {
      if (prev <= 0) return 0;
      return prev - 1;
    });
    setCompletedSummary(null);
    setIsPaused(false);
    setShowAtlas(false);
    setEntrySpawn(null);
    setRestartSeed((s) => s + 1);
    setScreen("playing");
  }, []);

  const handleRegionTransition = useCallback(
    async ({ targetLevelId, targetSpawn }) => {
      const lvlId = Number(targetLevelId) || 1;
      const levelMissions = MISSIONS.filter((m) => m.levelId === lvlId);
      const completedSet = new Set(saveData.completedMissions || []);
      const targetMission =
        levelMissions.find((m) => !completedSet.has(m.id)) || levelMissions[0] || getMissionById(1);
      const spawn = targetSpawn || LEVEL_MAPS[lvlId]?.spawn || { x: 200, y: 900 };
      const discoveredRegions = Array.from(new Set([...(saveData.discoveredRegions || [1]), lvlId]));

      const next = {
        ...saveData,
        hasSeenIntro: true,
        currentLevel: lvlId,
        currentMission: targetMission.id,
        discoveredRegions,
        checkpoint: `level${lvlId}_arrival`,
        progress: {
          ...saveData.progress,
          checkpointX: spawn.x,
          checkpointY: spawn.y,
        },
      };
      await persistSave(next);
      setCompletedSummary(null);
      setIsPaused(false);
      setShowAtlas(false);
      setEntrySpawn(spawn);
      setActiveMission(targetMission.id);
      setContinuesRemaining(DIFFICULTY_CONTINUES[saveData.difficulty] ?? 1);
      setRestartSeed((s) => s + 1);
      setScreen("playing");
    },
    [saveData, persistSave]
  );

  const handleAtlasTravel = (targetLevelId) => {
    const lvlId = Number(targetLevelId) || 1;
    const levelMissions = MISSIONS.filter((m) => m.levelId === lvlId);
    const completedSet = new Set(saveData.completedMissions || []);
    const targetMission =
      levelMissions.find((m) => !completedSet.has(m.id)) || levelMissions[0] || getMissionById(1);
    const spawn = LEVEL_MAPS[lvlId]?.spawn || LEVEL_CONFIGS[targetMission.id]?.spawn || { x: 200, y: 900 };

    if (screen === "playing" && !completedSummary) {
      if (getMissionById(activeMission).levelId === lvlId) {
        setShowAtlas(false);
        return;
      }
      handleRegionTransition({ targetLevelId: lvlId, targetSpawn: spawn });
      return;
    }

    setCompletedSummary(null);
    handleStartMission(targetMission.id, null, null, null, spawn);
  };

  const handleOptionalChallengeComplete = useCallback(({ challenge }) => {
    if (!challenge?.id) return;
    setSaveData((prev) => {
      const set = new Set(prev.completedOptionalChallenges || []);
      if (set.has(challenge.id)) return prev;
      set.add(challenge.id);
      return {
        ...prev,
        completedOptionalChallenges: Array.from(set),
      };
    });
  }, []);

  const handleAchievementUnlocked = useCallback(
    (payload) => {
      const achievementId = typeof payload === "string" ? payload : payload?.id;
      if (!achievementId) return;
      const meta = ACHIEVEMENTS.find((a) => a.id === achievementId);
      const rewardApplied = typeof payload === "object" ? Boolean(payload?.rewardApplied) : true;
      const rescueKeyAwarded =
        typeof payload === "object" ? Number(payload?.rescueKeyAwarded || 0) : 0;
      const rewardText =
        (typeof payload === "object" && payload?.rewardLabel) ||
        ACHIEVEMENT_HEALTH_REWARDS[achievementId]?.badgeLabel ||
        meta?.rewardText ||
        "";
      if (meta) {
        setAchievementToast({
          ...meta,
          rewardText,
          rewardApplied,
        });
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setAchievementToast(null), 4000);
      }

      setSaveData((prev) => {
        const unlockedSet = new Set(prev.unlockedAchievements || []);
        const claimedSet = new Set(prev.claimedAchievementRewards || []);
        const rescueClaimedSet = new Set(prev.claimedRescueKeyRewards || []);
        const hadUnlocked = unlockedSet.has(achievementId);
        const hadClaimed = claimedSet.has(achievementId);
        const achRescueKey = `ach:${achievementId}`;
        const hadRescueKey = rescueClaimedSet.has(achRescueKey);
        unlockedSet.add(achievementId);
        if (rewardApplied) claimedSet.add(achievementId);
        if (rescueKeyAwarded > 0) rescueClaimedSet.add(achRescueKey);

        const nextRescueKeys =
          rescueKeyAwarded > 0 && !hadRescueKey
            ? Math.min(99, (prev.rescueKeys || 0) + rescueKeyAwarded)
            : typeof payload === "object" && Number.isInteger(payload?.rescueKeys)
            ? Math.max(prev.rescueKeys || 0, payload.rescueKeys)
            : prev.rescueKeys || 0;

        if (hadUnlocked && (!rewardApplied || hadClaimed) && (rescueKeyAwarded <= 0 || hadRescueKey)) {
          return prev;
        }
        const next = {
          ...prev,
          unlockedAchievements: Array.from(unlockedSet),
          claimedAchievementRewards: Array.from(claimedSet),
          rescueKeys: nextRescueKeys,
          claimedRescueKeyRewards: Array.from(rescueClaimedSet),
        };
        savePlayerProgress(next).then(() => {
          if (currentUser && rescueKeyAwarded > 0 && !hadRescueKey) {
            claimRescueKeyReward({ kind: "achievement", rewardId: achievementId })
              .then((res) => {
                if (res?.save) {
                  writeLocalSave(res.save);
                  setSaveData(res.save);
                }
              })
              .catch(() => {});
          }
        });
        return next;
      });
    },
    [currentUser]
  );

  const mergeRewardHistory = (existing = [], incoming = []) => {
    const map = new Map();
    for (const item of existing) {
      if (item?.id) map.set(item.id, item);
    }
    for (const item of incoming) {
      if (item?.id && !map.has(item.id)) map.set(item.id, item);
    }
    return Array.from(map.values()).slice(-64);
  };

  const handleSaveCheckpoint = useCallback((patch) => {
    setSaveData((prev) => {
      const mergedClues = Array.from(
        new Set([...(prev.collectedClues || []), ...(patch.collectedClues || [])])
      );
      const mergedFragments = Array.from(
        new Set([...(prev.collectedFragments || []), ...(patch.collectedFragments || [])])
      );
      const mergedCollectedCoins = Array.from(
        new Set([...(prev.collectedCoins || []), ...(patch.collectedCoins || [])])
      );
      const mergedLanterns = Array.from(
        new Set([...(prev.recoveredLanterns || []), ...(patch.recoveredLanterns || [])])
      );
      const mergedUpgrades = Array.from(
        new Set([...(prev.unlockedUpgrades || []), ...(patch.unlockedUpgrades || [])])
      );
      const mergedSwitches = Array.from(
        new Set([
          ...(prev.progress?.switchesSolved || []),
          ...(patch.progress?.switchesSolved || []),
        ])
      );
      const mergedObjectives = Array.from(
        new Set([
          ...(prev.progress?.completedObjectives || []),
          ...(patch.progress?.completedObjectives || []),
        ])
      );
      const mergedAchievements = Array.from(
        new Set([...(prev.unlockedAchievements || []), ...(patch.unlockedAchievements || [])])
      );
      const mergedClaimedRewards = Array.from(
        new Set([
          ...(prev.claimedAchievementRewards || []),
          ...(patch.claimedAchievementRewards || []),
        ])
      );
      const mergedKeys = Array.from(
        new Set([...(prev.inventoryKeys || ["key_cottage_porch"]), ...(patch.inventoryKeys || [])])
      );
      const mergedOpenedDoors = Array.from(
        new Set([...(prev.openedDoors || []), ...(patch.openedDoors || [])])
      );
      const mergedDiscoveredRegions = Array.from(
        new Set([...(prev.discoveredRegions || [1]), ...(patch.discoveredRegions || [])])
      );
      const mergedOptionalChallenges = Array.from(
        new Set([...(prev.completedOptionalChallenges || []), ...(patch.completedOptionalChallenges || [])])
      );
      const mergedShortcuts = Array.from(
        new Set([...(prev.unlockedShortcuts || []), ...(patch.unlockedShortcuts || [])])
      );
      const mergedClaimedRescueKeys = Array.from(
        new Set([
          ...(prev.claimedRescueKeyRewards || []),
          ...(patch.claimedRescueKeyRewards || []),
        ])
      );
      const mergedHintBoosts = Array.from(
        new Set([...(prev.hintBoosts || []), ...(patch.hintBoosts || [])])
      );
      const mergedSkippedObstacles = Array.from(
        new Set([
          ...(prev.progress?.skippedObstacles || []),
          ...(patch.progress?.skippedObstacles || []),
        ])
      );
      const mergedRevealedSecrets = Array.from(
        new Set([
          ...(prev.progress?.revealedSecrets || []),
          ...(patch.progress?.revealedSecrets || []),
        ])
      );
      const mergedCollectedMissionItems = Array.from(
        new Set([
          ...(prev.progress?.collectedMissionItems || []),
          ...(patch.progress?.collectedMissionItems || []),
        ])
      );
      const curMission = patch.currentMission || prev.currentMission;
      const nextRescueKeys = Number.isInteger(patch.rescueKeys)
        ? Math.max(0, Math.min(99, patch.rescueKeys))
        : prev.rescueKeys || 0;

      const next = {
        ...prev,
        currentLevel: getMissionById(curMission).levelId,
        currentMission: curMission,
        checkpoint: patch.checkpoint || prev.checkpoint,
        coins: Math.max(prev.coins || 0, Number.isInteger(patch.coins) ? patch.coins : 0),
        collectedCoins: mergedCollectedCoins,
        rewardHistory: mergeRewardHistory(prev.rewardHistory, patch.rewardHistory),
        collectedClues: mergedClues,
        collectedFragments: mergedFragments,
        recoveredLanterns: mergedLanterns,
        discoveredRegions: mergedDiscoveredRegions,
        completedOptionalChallenges: mergedOptionalChallenges,
        unlockedShortcuts: mergedShortcuts,
        freeRoamFestival: Boolean(prev.freeRoamFestival || patch.freeRoamFestival),
        inventoryKeys: mergedKeys,
        openedDoors: mergedOpenedDoors,
        unlockedUpgrades: mergedUpgrades,
        unlockedAchievements: mergedAchievements,
        claimedAchievementRewards: mergedClaimedRewards,
        rescueKeys: nextRescueKeys,
        claimedRescueKeyRewards: mergedClaimedRescueKeys,
        hintBoosts: mergedHintBoosts,
        progress: {
          ...prev.progress,
          ...patch.progress,
          switchesSolved: mergedSwitches,
          completedObjectives: mergedObjectives,
          skippedObstacles: mergedSkippedObstacles,
          revealedSecrets: mergedRevealedSecrets,
          collectedMissionItems: mergedCollectedMissionItems,
        },
      };
      savePlayerProgress(next).then((res) => {
        if (res?.source) setDbMode(res.source);
      });
      setHasExistingSave(true);
      return next;
    });
  }, []);

  const handleMissionComplete = useCallback(
    async (summary) => {
      const clientPreview = computeClientPreviewScore(summary, saveData.difficulty);
      setCompletedSummary({
        ...summary,
        scoreResult: clientPreview,
        newlyCompletedChallenges: [],
      });

      if (currentUser) {
        try {
          const resolvedMaxLives =
            summary.maxLives ??
            computeMaxLivesForProgress({
              levelId: summary.levelId || getMissionById(summary.missionId).levelId,
              completedMissions: saveData.completedMissions || [],
              freeRoamFestival: Boolean(saveData.freeRoamFestival),
              unlockedAchievements:
                summary.unlockedAchievements || saveData.unlockedAchievements || [],
              claimedAchievementRewards:
                summary.claimedAchievementRewards || saveData.claimedAchievementRewards || [],
            });
          const serverRes = await submitValidatedMissionComplete({
            missionId: summary.missionId,
            difficulty: saveData.difficulty,
            companionMode: summary.companionMode || saveData.companionMode || "companion",
            elapsedSeconds: summary.elapsedSeconds,
            livesRemaining: summary.livesRemaining,
            maxLives: resolvedMaxLives,
            noDamageTaken: Boolean(summary.noDamageTaken),
            cluesFound: summary.collectedClues?.length || 0,
            lanternsCollected: summary.recoveredLanterns?.length || 1,
            missionCoinsEarned: summary.missionCoinsEarned || 0,
            coins: summary.coins,
            collectedCoins: summary.collectedCoins || [],
            rewardHistory: summary.rewardHistory || [],
            collectedClues: summary.collectedClues || [],
            collectedFragments: summary.collectedFragments || [],
            recoveredLanterns: summary.recoveredLanterns || [],
            unlockedUpgrades: summary.unlockedUpgrades || [],
            unlockedAchievements: summary.unlockedAchievements || [],
            claimedAchievementRewards:
              summary.claimedAchievementRewards || saveData.claimedAchievementRewards || [],
            inventoryKeys: summary.inventoryKeys || [],
            openedDoors: summary.openedDoors || [],
            discoveredRegions: summary.discoveredRegions || saveData.discoveredRegions || [1],
            completedOptionalChallenges:
              summary.completedOptionalChallenges || saveData.completedOptionalChallenges || [],
            unlockedShortcuts: summary.unlockedShortcuts || saveData.unlockedShortcuts || [],
            freeRoamFestival: Boolean(
              summary.freeRoamFestival || saveData.freeRoamFestival || summary.missionId >= 18
            ),
            switchesSolved: summary.switchesSolved || [],
            completedObjectives: summary.completedObjectives || [],
            skippedObstacles: summary.skippedObstacles || saveData.progress?.skippedObstacles || [],
            revealedSecrets: summary.revealedSecrets || saveData.progress?.revealedSecrets || [],
            collectedMissionItems:
              summary.collectedMissionItems || saveData.progress?.collectedMissionItems || [],
            claimedRescueKeyRewards:
              summary.claimedRescueKeyRewards || saveData.claimedRescueKeyRewards || [],
            hintBoosts: summary.hintBoosts || saveData.hintBoosts || [],
          });
          if (serverRes?.save) {
            writeLocalSave(serverRes.save);
            setSaveData(serverRes.save);
            setHasExistingSave(true);
          }
          setCompletedSummary({
            ...summary,
            coins: serverRes?.save?.coins ?? summary.coins,
            freeRoamFestival: Boolean(serverRes?.save?.freeRoamFestival || summary.freeRoamFestival),
            rescueKeyAwarded: serverRes?.rescueKeyAwarded ?? summary.rescueKeyAwarded ?? 0,
            rescueKeys: serverRes?.rescueKeys ?? summary.rescueKeys ?? saveData.rescueKeys ?? 0,
            scoreResult: serverRes?.scoreResult || serverRes?.validated || clientPreview,
            newlyCompletedChallenges:
              serverRes?.newlyCompletedChallenges || serverRes?.completedChallenges || [],
          });
          return;
        } catch {
          // Fall through cleanly to savePlayerProgress if request failed
        }
      }

      setSaveData((prev) => {
        const completedSet = new Set(prev.completedMissions || []);
        completedSet.add(summary.missionId);
        const nextMission = summary.missionId < 18 ? summary.missionId + 1 : 18;
        const nextSpawn = LEVEL_CONFIGS[nextMission]?.spawn || { x: 200, y: 900 };
        const campaignCompleted = prev.campaignCompleted || summary.missionId >= 18;
        const freeRoamFestival = Boolean(
          prev.freeRoamFestival || summary.freeRoamFestival || campaignCompleted
        );
        const prevBest = prev.missionBestScores?.[summary.missionId] || 0;
        const prevBestTime = prev.missionBestTimes?.[summary.missionId] || 0;
        const nextElapsed = Math.max(8, Math.round(summary.elapsedSeconds || 180));
        const nextTotalScore = (prev.totalScore || 0) + (clientPreview.score || 0);
        const nextMissionLevelId = getMissionById(nextMission).levelId;

        const mergedClaimedRescueKeys = Array.from(
          new Set([
            ...(prev.claimedRescueKeyRewards || []),
            ...(summary.claimedRescueKeyRewards || []),
          ])
        );
        const nextGuestRescueKeys = Number.isInteger(summary.rescueKeys)
          ? Math.max(0, Math.min(99, summary.rescueKeys))
          : prev.rescueKeys || 0;

        const next = {
          ...prev,
          currentLevel: nextMissionLevelId,
          currentMission: nextMission,
          checkpoint: `m${nextMission}_start`,
          completedMissions: Array.from(completedSet).sort((a, b) => a - b),
          campaignCompleted,
          freeRoamFestival,
          discoveredRegions: Array.from(
            new Set([
              ...(prev.discoveredRegions || [1]),
              ...(summary.discoveredRegions || []),
              nextMissionLevelId,
            ])
          ),
          completedOptionalChallenges: Array.from(
            new Set([
              ...(prev.completedOptionalChallenges || []),
              ...(summary.completedOptionalChallenges || []),
            ])
          ),
          unlockedShortcuts: Array.from(
            new Set([
              ...(prev.unlockedShortcuts || []),
              ...(summary.unlockedShortcuts || []),
            ])
          ),
          totalScore: nextTotalScore,
          missionBestScores: {
            ...(prev.missionBestScores || {}),
            [summary.missionId]: Math.max(prevBest, clientPreview.score || 0),
          },
          missionBestTimes: {
            ...(prev.missionBestTimes || {}),
            [summary.missionId]:
              prevBestTime > 0 ? Math.min(prevBestTime, nextElapsed) : nextElapsed,
          },
          coins: Math.max(prev.coins || 0, Number.isInteger(summary.coins) ? summary.coins : 0),
          collectedCoins: Array.from(
            new Set([...(prev.collectedCoins || []), ...(summary.collectedCoins || [])])
          ),
          rewardHistory: mergeRewardHistory(prev.rewardHistory, summary.rewardHistory),
          collectedClues: Array.from(
            new Set([...(prev.collectedClues || []), ...(summary.collectedClues || [])])
          ),
          collectedFragments: Array.from(
            new Set([...(prev.collectedFragments || []), ...(summary.collectedFragments || [])])
          ),
          recoveredLanterns: Array.from(
            new Set([...(prev.recoveredLanterns || []), ...(summary.recoveredLanterns || [])])
          ),
          inventoryKeys: Array.from(
            new Set([...(prev.inventoryKeys || ["key_cottage_porch"]), ...(summary.inventoryKeys || [])])
          ),
          openedDoors: Array.from(
            new Set([...(prev.openedDoors || []), ...(summary.openedDoors || [])])
          ),
          unlockedUpgrades: Array.from(
            new Set([...(prev.unlockedUpgrades || []), ...(summary.unlockedUpgrades || [])])
          ),
          unlockedAchievements: Array.from(
            new Set([
              ...(prev.unlockedAchievements || []),
              ...(summary.unlockedAchievements || []),
            ])
          ),
          claimedAchievementRewards: Array.from(
            new Set([
              ...(prev.claimedAchievementRewards || []),
              ...(summary.claimedAchievementRewards || []),
            ])
          ),
          rescueKeys: nextGuestRescueKeys,
          claimedRescueKeyRewards: mergedClaimedRescueKeys,
          hintBoosts: Array.from(
            new Set([...(prev.hintBoosts || []), ...(summary.hintBoosts || [])])
          ),
          progress: {
            ...prev.progress,
            checkpointX: nextSpawn.x,
            checkpointY: nextSpawn.y,
            switchesSolved: Array.from(
              new Set([
                ...(prev.progress?.switchesSolved || []),
                ...(summary.switchesSolved || []),
              ])
            ),
            completedObjectives: Array.from(
              new Set([
                ...(prev.progress?.completedObjectives || []),
                ...(summary.completedObjectives || []),
              ])
            ),
            skippedObstacles: Array.from(
              new Set([
                ...(prev.progress?.skippedObstacles || []),
                ...(summary.skippedObstacles || []),
              ])
            ),
            revealedSecrets: Array.from(
              new Set([
                ...(prev.progress?.revealedSecrets || []),
                ...(summary.revealedSecrets || []),
              ])
            ),
            collectedMissionItems: Array.from(
              new Set([
                ...(prev.progress?.collectedMissionItems || []),
                ...(summary.collectedMissionItems || []),
              ])
            ),
          },
        };
        savePlayerProgress(next);
        setHasExistingSave(true);
        return next;
      });
    },
    [
      currentUser,
      saveData.difficulty,
      saveData.companionMode,
      saveData.discoveredRegions,
      saveData.completedOptionalChallenges,
      saveData.unlockedShortcuts,
      saveData.freeRoamFestival,
      saveData.completedMissions,
      saveData.unlockedAchievements,
      saveData.claimedAchievementRewards,
      saveData.rescueKeys,
      saveData.claimedRescueKeyRewards,
      saveData.hintBoosts,
      saveData.progress?.skippedObstacles,
      saveData.progress?.revealedSecrets,
      saveData.progress?.collectedMissionItems,
    ]
  );

  const handleUpdateSettings = (nextSettings) => {
    soundFX.configure(nextSettings);
    voiceManager.configure(nextSettings);
    if (screen === "menu" && !nextSettings.muted && !nextSettings.musicMuted) {
      soundFX.setMusicState("menu");
    }
    const nextCompanion =
      nextSettings.companionMode === "solo" || nextSettings.companionEnabled === false
        ? "solo"
        : nextSettings.companionMode === "companion"
        ? "companion"
        : saveData.companionMode || "companion";
    const companionEnabled = nextCompanion !== "solo";
    const syncedSettings = {
      ...nextSettings,
      companionMode: nextCompanion,
      companionEnabled,
    };
    const next = {
      ...saveData,
      companionMode: nextCompanion,
      companionEnabled,
      settings: syncedSettings,
    };
    persistSave(next);
  };

  const findCatalogItem = (itemId) => {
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

  const handleEquipAvatar = async (nextAvatar) => {
    const cleanAvatar = {
      outfitId: nextAvatar?.outfitId || saveData?.avatar?.outfitId || "teal_traveler",
      trimId: nextAvatar?.trimId || saveData?.avatar?.trimId || "ivory_trim",
      accessoryId: nextAvatar?.accessoryId || saveData?.avatar?.accessoryId || "none",
    };
    if (currentUser) {
      const eqRes = await equipAvatarConfig(cleanAvatar);
      const nextSave = eqRes?.save
        ? { ...saveData, ...eqRes.save, avatar: eqRes.save.avatar || cleanAvatar }
        : { ...saveData, avatar: cleanAvatar };
      writeLocalSave(nextSave);
      setSaveData(nextSave);
      setHasExistingSave(true);
      setCurrentUser((prev) => (prev ? { ...prev, avatar: nextSave.avatar } : prev));
      sceneRef.current?.updateHeroineOutfit?.(nextSave.avatar);
      return { ok: true, avatar: nextSave.avatar };
    }
    const nextSave = { ...saveData, avatar: cleanAvatar };
    await persistSave(nextSave);
    sceneRef.current?.updateHeroineOutfit?.(cleanAvatar);
    return { ok: true, avatar: cleanAvatar };
  };

  const handleBuyCosmetic = async (itemId, targetAvatar) => {
    const item = findCatalogItem(itemId);
    if (!item) return { ok: false, error: "Outfit item not found." };
    const ownedSet = new Set(
      saveData?.ownedCosmetics || ["teal_traveler", "saffron_scholar", "ivory_trim", "none"]
    );
    const cleanAvatar = {
      outfitId: targetAvatar?.outfitId || saveData?.avatar?.outfitId || "teal_traveler",
      trimId: targetAvatar?.trimId || saveData?.avatar?.trimId || "ivory_trim",
      accessoryId: targetAvatar?.accessoryId || saveData?.avatar?.accessoryId || "none",
    };
    if (item.cost === 0 || ownedSet.has(item.id)) {
      return handleEquipAvatar(cleanAvatar);
    }
    const currentCoins = Number(saveData?.coins || 0);
    if (currentCoins < item.cost) {
      return {
        ok: false,
        error: `You need ${item.cost - currentCoins} more Gold Coins to buy ${item.name}.`,
      };
    }

    if (currentUser) {
      const unlockRes = await unlockCosmeticItem(item.id);
      const unlockedSave = unlockRes?.save || saveData;
      const eqRes = await equipAvatarConfig(cleanAvatar);
      const nextSave = {
        ...saveData,
        ...unlockedSave,
        ...(eqRes?.save || {}),
        coins: unlockedSave?.coins ?? Math.max(0, currentCoins - item.cost),
        ownedCosmetics:
          unlockedSave?.ownedCosmetics || Array.from(new Set([...ownedSet, item.id])),
        avatar: eqRes?.save?.avatar || cleanAvatar,
      };
      writeLocalSave(nextSave);
      setSaveData(nextSave);
      setHasExistingSave(true);
      setCurrentUser((prev) => (prev ? { ...prev, avatar: nextSave.avatar } : prev));
      sceneRef.current?.adjustCoinsAfterShopPurchase?.(item.cost);
      sceneRef.current?.updateHeroineOutfit?.(nextSave.avatar);
      return { ok: true, avatar: nextSave.avatar };
    }

    const nextOwned = Array.from(new Set([...ownedSet, item.id]));
    const nextSave = {
      ...saveData,
      coins: Math.max(0, currentCoins - item.cost),
      ownedCosmetics: nextOwned,
      avatar: cleanAvatar,
    };
    await persistSave(nextSave);
    sceneRef.current?.adjustCoinsAfterShopPurchase?.(item.cost);
    sceneRef.current?.updateHeroineOutfit?.(cleanAvatar);
    return { ok: true, avatar: cleanAvatar };
  };

  const gameEffectivelyPaused =
    screen === "playing" &&
    (isPaused ||
      showJournal ||
      showAtlas ||
      showSettings ||
      showAchievements ||
      showOutfitShop ||
      Boolean(completedSummary));

  const currentMissionMeta = getMissionById(activeMission);

  return (
    <>
      {screen === "loading" && (
        <LoadingScreen playerId={playerId} onComplete={handleLoadingComplete} />
      )}

      {screen === "menu" && (
        <MainMenu
          currentUser={currentUser}
          saveData={saveData}
          hasExistingSave={hasExistingSave}
          onContinueGame={handleContinueGame}
          onPlayAdventure={handlePlayAdventureClick}
          onOpenWorldHub={() => setScreen("worldHub")}
          onOpenLevelSelect={() => {
            setMissionReturnTarget("menu");
            setScreen("levelSelect");
          }}
          onOpenAtlas={() => setShowAtlas(true)}
          onOpenOutfitShop={() => setShowOutfitShop(true)}
          onOpenProfile={() => setShowProfileStats(true)}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onOpenChallenges={() => setShowChallenges(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onReplayIntro={handleReplayIntro}
          onOpenAuth={() => setShowAuthModal(true)}
        />
      )}

      {screen === "worldHub" && (
        <WorldHubView
          currentUser={currentUser}
          saveData={saveData}
          onSavePatch={(nextSave) => {
            writeLocalSave(nextSave);
            setSaveData(nextSave);
            setHasExistingSave(true);
          }}
          onRequireAuth={() => setShowAuthModal(true)}
          onLaunchMission={(mId, compMode, diffId) =>
            handleStartMission(mId, compMode, diffId, "worldHub")
          }
          onOpenLevelSelect={() => {
            setMissionReturnTarget("worldHub");
            setScreen("levelSelect");
          }}
          onExitHub={() => setScreen("menu")}
        />
      )}

      {screen === "charIntro" && (
        <CharacterIntroScreen
          settings={saveData.settings}
          companionEnabled={saveData.companionEnabled !== false && saveData.companionMode !== "solo"}
          onContinue={handleCharacterIntroContinue}
          onSkip={handleSkipIntro}
        />
      )}

      {screen === "storyIntro" && (
        <StoryIntroScreen
          difficulty={saveData.difficulty}
          onSelectDifficulty={handleSelectDifficulty}
          onStartFirstLevel={() => {
            setIntroReplayMode(false);
            handleStartMission(1);
          }}
          onOpenLevelSelect={() => {
            setIntroReplayMode(false);
            setMissionReturnTarget("menu");
            setScreen("levelSelect");
          }}
          onBackToMenu={() => {
            setIntroReplayMode(false);
            setScreen("menu");
          }}
        />
      )}

      {screen === "levelSelect" && (
        <LevelSelectScreen
          saveData={saveData}
          difficulty={saveData.difficulty}
          onSelectDifficulty={handleSelectDifficulty}
          onStartMission={(mId) => {
            setPendingMissionId(mId);
            setPendingPlayKind("mission");
            setShowCompanionModal(true);
          }}
          onOpenAtlas={() => setShowAtlas(true)}
          onBack={() => setScreen(missionReturnTarget === "worldHub" ? "worldHub" : "menu")}
        />
      )}

      {screen === "playing" && (
        <GameView
          missionId={activeMission}
          difficulty={saveData.difficulty}
          saveData={saveData}
          currentUser={currentUser}
          onSyncServerSave={(srvSave) => {
            if (srvSave) {
              writeLocalSave(srvSave);
              setSaveData(srvSave);
              setHasExistingSave(true);
            }
          }}
          entrySpawn={entrySpawn}
          restartSeed={restartSeed}
          isPaused={gameEffectivelyPaused}
          onTogglePause={() => {
            if (!completedSummary) setIsPaused((p) => !p);
          }}
          onOpenAtlas={() => setShowAtlas(true)}
          onOpenJournal={() => setShowJournal(true)}
          onUpdateSettings={handleUpdateSettings}
          onSaveCheckpoint={handleSaveCheckpoint}
          onMissionComplete={handleMissionComplete}
          onRegionTransition={handleRegionTransition}
          onOptionalChallengeComplete={handleOptionalChallengeComplete}
          continuesRemaining={continuesRemaining}
          onContinueCheckpoint={handleContinueFromCheckpoint}
          onRetryMission={() => handleStartMission(activeMission)}
          onExitToMenu={() => {
            setIsPaused(false);
            setScreen(missionReturnTarget === "worldHub" ? "worldHub" : "menu");
          }}
          onAchievementUnlocked={handleAchievementUnlocked}
          sceneRefOut={sceneRef}
          achievementToast={achievementToast}
        />
      )}

      {screen === "playing" &&
        isPaused &&
        !completedSummary &&
        !showJournal &&
        !showAtlas &&
        !showSettings &&
        !showOutfitShop && (
          <PauseModal
            missionTitle={`Level ${currentMissionMeta.levelId} · Mission ${currentMissionMeta.id}: ${currentMissionMeta.title}`}
            onResume={() => setIsPaused(false)}
            onRestartCheckpoint={() => {
              setIsPaused(false);
              sceneRef.current?.respawnAtCheckpoint?.("manual");
            }}
            onRestartMission={() => {
              setIsPaused(false);
              handleStartMission(activeMission);
            }}
            onOpenAtlas={() => {
              setIsPaused(false);
              setShowAtlas(true);
            }}
            onOpenOutfitShop={() => setShowOutfitShop(true)}
            onOpenJournal={() => setShowJournal(true)}
            onOpenSettings={() => setShowSettings(true)}
            onExitToTitle={() => {
              setIsPaused(false);
              setScreen(missionReturnTarget === "worldHub" ? "worldHub" : "menu");
            }}
          />
        )}

      {completedSummary && (
        <CompletionModal
          missionId={completedSummary.missionId}
          difficulty={saveData.difficulty}
          companionMode={completedSummary.companionMode || saveData.companionMode}
          coins={saveData.coins || 0}
          missionCoinsEarned={completedSummary.missionCoinsEarned || 0}
          elapsedSeconds={completedSummary.elapsedSeconds || 0}
          livesRemaining={completedSummary.livesRemaining ?? 3}
          maxLives={
            completedSummary.maxLives ??
            completedSummary.scoreResult?.maxLives ??
            computeMaxLivesForProgress({
              levelId: getMissionById(completedSummary.missionId).levelId,
              completedMissions: saveData.completedMissions || [],
              freeRoamFestival: Boolean(saveData.freeRoamFestival || completedSummary.freeRoamFestival),
              unlockedAchievements: saveData.unlockedAchievements || [],
              claimedAchievementRewards: saveData.claimedAchievementRewards || [],
            })
          }
          scoreResult={completedSummary.scoreResult}
          newlyCompletedChallenges={completedSummary.newlyCompletedChallenges || []}
          recoveredLanterns={saveData.recoveredLanterns || []}
          collectedClues={saveData.collectedClues || []}
          collectedFragments={saveData.collectedFragments || []}
          grantedUpgrade={completedSummary.grantedUpgrade}
          rescueKeyAwarded={completedSummary.rescueKeyAwarded || 0}
          rescueKeys={completedSummary.rescueKeys ?? saveData.rescueKeys ?? 0}
          freeRoamFestival={Boolean(saveData.freeRoamFestival || completedSummary.freeRoamFestival)}
          unlockedAchievements={saveData.unlockedAchievements || []}
          claimedAchievementRewards={saveData.claimedAchievementRewards || []}
          onNextMission={() => {
            const nextId = Math.min(18, completedSummary.missionId + 1);
            setCompletedSummary(null);
            handleStartMission(nextId);
          }}
          onKeepExploring={() => setCompletedSummary(null)}
          onOpenAtlas={() => setShowAtlas(true)}
          onReplayMission={() => {
            setCompletedSummary(null);
            handleStartMission(completedSummary.missionId);
          }}
          onOpenJournal={() => setShowJournal(true)}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onReturnTitle={() => {
            setCompletedSummary(null);
            setScreen(missionReturnTarget === "worldHub" ? "worldHub" : "menu");
          }}
        />
      )}

      {showCompanionModal && (
        <CompanionSelectModal
          initialMode={saveData.companionMode || "companion"}
          onConfirm={(mode) => {
            setShowCompanionModal(false);
            if (pendingPlayKind === "new") {
              launchNewGameWithCompanion(mode);
            } else {
              handleStartMission(pendingMissionId, mode);
            }
          }}
          onCancel={() => setShowCompanionModal(false)}
        />
      )}

      {showAuthModal && (
        <AuthModal
          defaultCompanionMode={saveData.companionMode || "companion"}
          guestSave={!currentUser && hasExistingSave ? saveData : null}
          onAuthSuccess={handleAuthSuccess}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal
          currentUser={currentUser}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {showChallenges && (
        <ChallengesModal
          currentUser={currentUser}
          onClose={() => setShowChallenges(false)}
        />
      )}

      {showProfileStats && (
        <ProfileStatsModal
          currentUser={currentUser}
          saveData={saveData}
          onOpenOutfitShop={() => {
            setShowProfileStats(false);
            setShowOutfitShop(true);
          }}
          onOpenAuth={() => {
            setShowProfileStats(false);
            setShowAuthModal(true);
          }}
          onLogout={async () => {
            await handleLogout();
            setShowProfileStats(false);
          }}
          onClose={() => setShowProfileStats(false)}
        />
      )}

      {showOutfitShop && (
        <OutfitShopModal
          saveData={saveData}
          currentUser={currentUser}
          onBuyCosmetic={handleBuyCosmetic}
          onEquipAvatar={handleEquipAvatar}
          onClose={() => setShowOutfitShop(false)}
        />
      )}

      {showHowToPlay && <HowToPlayModal onClose={() => setShowHowToPlay(false)} />}

      {showAtlas && (
        <ValleyAtlasMap
          saveData={saveData}
          currentLevelId={currentMissionMeta.levelId}
          activeMissionId={activeMission}
          isInGame={screen === "playing"}
          onTravelToLevel={handleAtlasTravel}
          onStartMission={(mId) => {
            setShowAtlas(false);
            if (screen === "playing" && getMissionById(mId).levelId === currentMissionMeta.levelId) {
              sceneRef.current?.setActiveMissionFocus?.(mId);
              setActiveMission(mId);
              return;
            }
            handleStartMission(mId);
          }}
          onClose={() => setShowAtlas(false)}
        />
      )}

      {showJournal && (
        <JournalModal
          collectedClues={saveData.collectedClues || []}
          collectedFragments={saveData.collectedFragments || []}
          recoveredLanterns={saveData.recoveredLanterns || []}
          unlockedUpgrades={saveData.unlockedUpgrades || []}
          completedOptionalChallenges={saveData.completedOptionalChallenges || []}
          coins={saveData.coins || 0}
          rewardHistory={saveData.rewardHistory || []}
          onClose={() => setShowJournal(false)}
        />
      )}

      {showAchievements && (
        <AchievementsModal
          unlockedAchievements={saveData.unlockedAchievements || []}
          claimedAchievementRewards={saveData.claimedAchievementRewards || []}
          onClose={() => setShowAchievements(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={saveData.settings}
          onUpdateSettings={handleUpdateSettings}
          playerId={currentUser?.username || playerId}
          dbMode={dbMode}
          onClose={() => setShowSettings(false)}
        />
      )}

      <OfflineIndicator />
    </>
  );
}

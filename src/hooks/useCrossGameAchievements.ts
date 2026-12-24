import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ACHIEVEMENTS,
  type AchievementDefinition,
  evaluateAchievements,
  isCrossGameStorageKey,
  readCrossGameSnapshot,
} from '../data/achievements';
import type { PersistedSteamState } from '../types/steam';
import { playAchievementChime } from '../utils/achievementAudio';

const ACHIEVEMENT_BY_ID = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));

interface UseCrossGameAchievementsOptions {
  state: PersistedSteamState;
  totalGames: number;
  isGameRunning: boolean;
  latchAchievements: (ids: string[]) => string[];
}

export function useCrossGameAchievements({
  state,
  totalGames,
  isGameRunning,
  latchAchievements,
}: UseCrossGameAchievementsOptions) {
  const [queue, setQueue] = useState<AchievementDefinition[]>([]);
  const [activeToast, setActiveToast] = useState<AchievementDefinition | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const enqueueUnlockedIds = useCallback((ids: string[]) => {
    const defs = ids
      .map((id) => ACHIEVEMENT_BY_ID.get(id))
      .filter((d): d is AchievementDefinition => Boolean(d));
    if (defs.length === 0) return;

    playAchievementChime();
    setQueue((prev) => [...prev, ...defs]);
  }, []);

  const syncAchievements = useCallback(() => {
    const snapshot = readCrossGameSnapshot();
    const earned = evaluateAchievements(snapshot, stateRef.current, totalGames);
    const newlyUnlocked = latchAchievements(earned);
    if (newlyUnlocked.length > 0) {
      enqueueUnlockedIds(newlyUnlocked);
    }
    return newlyUnlocked;
  }, [enqueueUnlockedIds, latchAchievements, totalGames]);

  // Promote queued achievement toasts one at a time
  useEffect(() => {
    if (activeToast || queue.length === 0) return;
    const [next, ...rest] = queue;
    setActiveToast(next);
    setQueue(rest);
  }, [activeToast, queue]);

  // Auto-dismiss active toast after 4.4s
  useEffect(() => {
    if (!activeToast) return;
    const timer = window.setTimeout(() => {
      setActiveToast(null);
    }, 4400);
    return () => window.clearTimeout(timer);
  }, [activeToast]);

  // Re-evaluate when launcher-side progression changes (claiming, installing, launching)
  useEffect(() => {
    syncAchievements();
  }, [
    state.claimedSlugs.length,
    state.installedSlugs.length,
    Object.keys(state.lastPlayedAt).length,
    syncAchievements,
  ]);

  // Listen to real-time cross-game storage events from same-origin tabs/iframes
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (isCrossGameStorageKey(e.key)) {
        syncAchievements();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [syncAchievements]);

  // Fallback poll while GameLaunchOverlay iframe is open
  useEffect(() => {
    if (!isGameRunning) return;
    const interval = window.setInterval(syncAchievements, 2500);
    return () => window.clearInterval(interval);
  }, [isGameRunning, syncAchievements]);

  const dismissToast = useCallback(() => {
    setActiveToast(null);
  }, []);

  return {
    activeToast,
    dismissToast,
    syncAchievements,
    enqueueUnlockedIds,
  };
}

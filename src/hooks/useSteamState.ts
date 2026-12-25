import { useCallback, useEffect, useRef, useState } from 'react';
import { siteConfig } from '../data/siteConfig';
import type { ActiveDownload, GameManifest, PersistedSteamState } from '../types/steam';
import { resolveAssetUrl } from '../utils/format';

const STORAGE_KEY = 'steam-holiday-launcher:v1';
const PLAYTIME_FLUSH_INTERVAL_MS = 12000;

function getUrlRecipientName(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('for') ?? params.get('to') ?? params.get('name');
  if (!raw) return null;
  const trimmed = raw.trim().slice(0, 28);
  return trimmed.length > 0 ? trimmed : null;
}

function createDefaultState(): PersistedSteamState {
  return {
    profileName: getUrlRecipientName() ?? siteConfig.defaultProfileName,
    claimedSlugs: [],
    installedSlugs: [],
    favoriteSlugs: [],
    playtimeSeconds: {},
    lastPlayedAt: {},
    recentSessions: [],
    snowEnabled: true,
    unlockedAchievements: [],
    achievementUnlockedAt: {},
  };
}

function loadState(validSlugs: Set<string>): PersistedSteamState {
  const fallback = createDefaultState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedSteamState>;
    const urlName = getUrlRecipientName();
    return {
      profileName: urlName ?? parsed.profileName ?? fallback.profileName,
      claimedSlugs: Array.isArray(parsed.claimedSlugs)
        ? parsed.claimedSlugs.filter((s) => validSlugs.has(s))
        : [],
      installedSlugs: Array.isArray(parsed.installedSlugs)
        ? parsed.installedSlugs.filter((s) => validSlugs.has(s))
        : [],
      favoriteSlugs: Array.isArray(parsed.favoriteSlugs)
        ? parsed.favoriteSlugs.filter((s) => validSlugs.has(s))
        : [],
      playtimeSeconds: parsed.playtimeSeconds ?? {},
      lastPlayedAt: parsed.lastPlayedAt ?? {},
      recentSessions: Array.isArray(parsed.recentSessions)
        ? parsed.recentSessions.filter((s) => validSlugs.has(s.slug)).slice(0, 40)
        : [],
      snowEnabled: typeof parsed.snowEnabled === 'boolean' ? parsed.snowEnabled : true,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? Array.from(
            new Set(
              parsed.unlockedAchievements.filter((s): s is string => typeof s === 'string'),
            ),
          )
        : [],
      achievementUnlockedAt:
        parsed.achievementUnlockedAt && typeof parsed.achievementUnlockedAt === 'object'
          ? parsed.achievementUnlockedAt
          : {},
    };
  } catch {
    return fallback;
  }
}

export function useSteamState(games: GameManifest[]) {
  const validSlugs = useRef(new Set(games.map((g) => g.slug)));
  const [state, setState] = useState<PersistedSteamState>(() =>
    loadState(validSlugs.current),
  );
  const [activeDownload, setActiveDownload] = useState<ActiveDownload | null>(null);
  const [downloadingSlug, setDownloadingSlug] = useState<string | null>(null);
  const [downloadQueue, setDownloadQueue] = useState<string[]>([]);
  const [runningSlug, setRunningSlug] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const sessionStartRef = useRef<{
    slug: string;
    startedAtMs: number;
    accountedSeconds: number;
  } | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);
  const stateRef = useRef<PersistedSteamState>(state);
  stateRef.current = state;

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Clean up toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        window.clearTimeout(toastTimeoutRef.current);
        toastTimeoutRef.current = null;
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  }, []);

  // Promote next queued slug into active downloadingSlug
  useEffect(() => {
    if (downloadingSlug || downloadQueue.length === 0) return;
    const nextSlug = downloadQueue[0];
    setDownloadQueue((prev) => prev.slice(1));
    setDownloadingSlug(nextSlug);
  }, [downloadingSlug, downloadQueue]);

  // Run 2.4s simulated Steam install bar for downloadingSlug
  useEffect(() => {
    if (!downloadingSlug) return;
    const game = games.find((g) => g.slug === downloadingSlug);
    if (!game) {
      setDownloadingSlug(null);
      return;
    }

    const totalDurationMs = 2400;
    const startTime = performance.now();
    const totalMB = Math.max(24, game.installSizeMB || 128);

    setActiveDownload({
      slug: game.slug,
      title: game.title,
      icon: game.assets.icon,
      totalMB,
      downloadedMB: 0,
      progress: 0,
      speedMBps: Number((totalMB / 2.4).toFixed(1)),
    });

    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const ratio = Math.min(1, elapsed / totalDurationMs);
      const eased = 1 - Math.pow(1 - ratio, 1.8);
      const progress = Math.min(100, Math.round(eased * 100));
      const downloadedMB = Number((totalMB * eased).toFixed(1));
      const jitter = 0.85 + Math.sin(elapsed / 180) * 0.22;
      const speedMBps = Number(((totalMB / 2.4) * jitter).toFixed(1));

      if (ratio >= 1) {
        window.clearInterval(timer);
        setActiveDownload(null);
        setDownloadingSlug(null);
        setState((prev) => ({
          ...prev,
          installedSlugs: prev.installedSlugs.includes(game.slug)
            ? prev.installedSlugs
            : [...prev.installedSlugs, game.slug],
        }));
        showToast(`${game.title} finished installing and is ready to play!`);
      } else {
        setActiveDownload({
          slug: game.slug,
          title: game.title,
          icon: game.assets.icon,
          totalMB,
          downloadedMB,
          progress,
          speedMBps,
        });
      }
    }, 60);

    return () => window.clearInterval(timer);
  }, [downloadingSlug, games, showToast]);

  // Track real playtime while running in overlay (throttled persistence to avoid 1s localStorage thrash)
  useEffect(() => {
    if (!runningSlug) return;
    const slug = runningSlug;
    sessionStartRef.current = { slug, startedAtMs: Date.now(), accountedSeconds: 0 };
    const nowIso = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      lastPlayedAt: { ...prev.lastPlayedAt, [slug]: nowIso },
    }));

    const flushPeriodic = (syncStorage: boolean) => {
      const s = sessionStartRef.current;
      if (!s || s.slug !== slug) return;
      const totalElapsed = Math.max(0, Math.floor((Date.now() - s.startedAtMs) / 1000));
      const delta = totalElapsed - s.accountedSeconds;
      if (delta <= 0 && !syncStorage) return;
      s.accountedSeconds = totalElapsed;
      const timestamp = new Date().toISOString();

      if (syncStorage) {
        const base = stateRef.current;
        const next: PersistedSteamState = {
          ...base,
          lastPlayedAt: { ...base.lastPlayedAt, [slug]: timestamp },
          playtimeSeconds:
            delta > 0
              ? {
                  ...base.playtimeSeconds,
                  [slug]: (base.playtimeSeconds[slug] ?? 0) + delta,
                }
              : base.playtimeSeconds,
        };
        stateRef.current = next;
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
      }

      setState((prev) => ({
        ...prev,
        lastPlayedAt: { ...prev.lastPlayedAt, [slug]: timestamp },
        playtimeSeconds:
          delta > 0
            ? {
                ...prev.playtimeSeconds,
                [slug]: (prev.playtimeSeconds[slug] ?? 0) + delta,
              }
            : prev.playtimeSeconds,
      }));
    };

    const flushFinalSync = () => {
      const s = sessionStartRef.current;
      if (!s || s.slug !== slug) return;
      sessionStartRef.current = null;
      const totalElapsed = Math.max(0, Math.floor((Date.now() - s.startedAtMs) / 1000));
      const delta = Math.max(0, totalElapsed - s.accountedSeconds);
      const durationSeconds = Math.max(1, totalElapsed);
      const timestamp = new Date().toISOString();
      const base = stateRef.current;

      const next: PersistedSteamState = {
        ...base,
        lastPlayedAt: { ...base.lastPlayedAt, [slug]: timestamp },
        playtimeSeconds:
          delta > 0
            ? {
                ...base.playtimeSeconds,
                [slug]: (base.playtimeSeconds[slug] ?? 0) + delta,
              }
            : base.playtimeSeconds,
        recentSessions: [
          {
            slug,
            startedAt: new Date(s.startedAtMs).toISOString(),
            durationSeconds,
          },
          ...base.recentSessions,
        ].slice(0, 40),
      };
      stateRef.current = next;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPeriodic(true);
      }
    };

    const interval = window.setInterval(
      () => flushPeriodic(false),
      PLAYTIME_FLUSH_INTERVAL_MS,
    );
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', flushFinalSync);
    window.addEventListener('beforeunload', flushFinalSync);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', flushFinalSync);
      window.removeEventListener('beforeunload', flushFinalSync);

      const startInfo = sessionStartRef.current;
      if (startInfo && startInfo.slug === slug) {
        sessionStartRef.current = null;
        const totalElapsed = Math.max(
          0,
          Math.floor((Date.now() - startInfo.startedAtMs) / 1000),
        );
        const delta = Math.max(0, totalElapsed - startInfo.accountedSeconds);
        const durationSeconds = Math.max(1, totalElapsed);
        const timestamp = new Date().toISOString();
        setState((prev) => ({
          ...prev,
          lastPlayedAt: { ...prev.lastPlayedAt, [slug]: timestamp },
          playtimeSeconds:
            delta > 0
              ? {
                  ...prev.playtimeSeconds,
                  [slug]: (prev.playtimeSeconds[slug] ?? 0) + delta,
                }
              : prev.playtimeSeconds,
          recentSessions: [
            {
              slug,
              startedAt: new Date(startInfo.startedAtMs).toISOString(),
              durationSeconds,
            },
            ...prev.recentSessions,
          ].slice(0, 40),
        }));
      }
    };
  }, [runningSlug]);

  const claimGame = useCallback(
    (slug: string) => {
      const game = games.find((g) => g.slug === slug);
      setState((prev) => {
        if (prev.claimedSlugs.includes(slug)) return prev;
        return { ...prev, claimedSlugs: [...prev.claimedSlugs, slug] };
      });
      if (game) showToast(`Added "${game.title}" to your pretend Library!`);
    },
    [games, showToast],
  );

  const claimAllGames = useCallback(() => {
    const allSlugs = games.map((g) => g.slug);
    setState((prev) => ({
      ...prev,
      claimedSlugs: Array.from(new Set([...prev.claimedSlugs, ...allSlugs])),
    }));
    showToast(`Noice! Claimed all ${games.length} Holiday Collection games!`);
  }, [games, showToast]);

  const latchAchievements = useCallback((ids: string[]): string[] => {
    if (ids.length === 0) return [];
    const current = stateRef.current;
    const existingSet = new Set(current.unlockedAchievements);
    const newlyUnlocked = Array.from(new Set(ids)).filter((id) => !existingSet.has(id));
    if (newlyUnlocked.length === 0) return [];

    const nowIso = new Date().toISOString();
    const nextUnlockedAt = { ...current.achievementUnlockedAt };
    for (const id of newlyUnlocked) {
      if (!nextUnlockedAt[id]) {
        nextUnlockedAt[id] = nowIso;
      }
    }

    const nextState: PersistedSteamState = {
      ...current,
      unlockedAchievements: [...current.unlockedAchievements, ...newlyUnlocked],
      achievementUnlockedAt: nextUnlockedAt,
    };
    stateRef.current = nextState;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore storage quota errors
    }

    setState((prev) => {
      const prevSet = new Set(prev.unlockedAchievements);
      const merged = [...prev.unlockedAchievements];
      const mergedAt = { ...prev.achievementUnlockedAt };
      for (const id of newlyUnlocked) {
        if (!prevSet.has(id)) {
          merged.push(id);
          prevSet.add(id);
        }
        if (!mergedAt[id]) {
          mergedAt[id] = nowIso;
        }
      }
      return {
        ...prev,
        unlockedAchievements: merged,
        achievementUnlockedAt: mergedAt,
      };
    });

    return newlyUnlocked;
  }, []);

  const startInstall = useCallback(
    (slug: string) => {
      if (state.installedSlugs.includes(slug)) return;
      if (activeDownload?.slug === slug || downloadQueue.includes(slug)) return;
      setDownloadQueue((prev) => [...prev, slug]);
    },
    [activeDownload, downloadQueue, state.installedSlugs],
  );

  const uninstallGame = useCallback(
    (slug: string) => {
      if (runningSlug === slug) setRunningSlug(null);
      const game = games.find((g) => g.slug === slug);
      setState((prev) => ({
        ...prev,
        installedSlugs: prev.installedSlugs.filter((s) => s !== slug),
      }));
      if (game) showToast(`Uninstalled ${game.title}.`);
    },
    [games, runningSlug, showToast],
  );

  const toggleFavorite = useCallback((slug: string) => {
    setState((prev) => ({
      ...prev,
      favoriteSlugs: prev.favoriteSlugs.includes(slug)
        ? prev.favoriteSlugs.filter((s) => s !== slug)
        : [...prev.favoriteSlugs, slug],
    }));
  }, []);

  const launchGame = useCallback((game: GameManifest) => {
    if (game.embedAllowed === false) {
      window.open(resolveAssetUrl(game.playUrl), '_blank', 'noopener,noreferrer');
      setState((prev) => ({
        ...prev,
        lastPlayedAt: { ...prev.lastPlayedAt, [game.slug]: new Date().toISOString() },
      }));
      return;
    }
    setRunningSlug(game.slug);
  }, []);

  const stopGame = useCallback(() => {
    setRunningSlug(null);
  }, []);

  const setProfileName = useCallback((name: string) => {
    const clean = name.trim().slice(0, 28);
    if (!clean) return;
    setState((prev) => ({ ...prev, profileName: clean }));
  }, []);

  const toggleSnow = useCallback(() => {
    setState((prev) => ({ ...prev, snowEnabled: !prev.snowEnabled }));
  }, []);

  const resetProgress = useCallback(() => {
    setRunningSlug(null);
    setActiveDownload(null);
    setDownloadingSlug(null);
    setDownloadQueue([]);
    const fresh = createDefaultState();
    setState(fresh);
    showToast('Reset Winter Sale & Library state.');
  }, [showToast]);

  return {
    state,
    activeDownload,
    downloadQueue,
    runningSlug,
    toastMessage,
    claimGame,
    claimAllGames,
    latchAchievements,
    startInstall,
    uninstallGame,
    toggleFavorite,
    launchGame,
    stopGame,
    setProfileName,
    toggleSnow,
    resetProgress,
  };
}

import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AchievementToast } from './components/AchievementToast';
import { HolidayLoadingScreen } from './components/HolidayLoadingScreen';
import { ParodyRibbon } from './components/ParodyRibbon';
import { SteamBottomBar } from './components/SteamBottomBar';
import { SteamTopBar } from './components/SteamTopBar';
import { WinterSaleStorefront } from './components/WinterSaleStorefront';
import { WinterSnowfall } from './components/WinterSnowfall';
import { allGames, getGameBySlug } from './data/gamesLoader';
import { useCrossGameAchievements } from './hooks/useCrossGameAchievements';
import { useSteamState } from './hooks/useSteamState';
import type { ActiveRoute } from './types/steam';

const loadStoreGamePage = () => import('./components/StoreGamePage');
const loadLibraryView = () => import('./components/LibraryView');

const StoreGamePage = lazy(() =>
  loadStoreGamePage().then((m) => ({ default: m.StoreGamePage })),
);
const LibraryView = lazy(() =>
  loadLibraryView().then((m) => ({ default: m.LibraryView })),
);
const GameLaunchOverlay = lazy(() =>
  import('./components/GameLaunchOverlay').then((m) => ({
    default: m.GameLaunchOverlay,
  })),
);
const GiftAntivirusModal = lazy(() =>
  import('./components/GiftAntivirusModal').then((m) => ({
    default: m.GiftAntivirusModal,
  })),
);
const HolidayWrappedModal = lazy(() =>
  import('./components/HolidayWrappedModal').then((m) => ({
    default: m.HolidayWrappedModal,
  })),
);

function parseHashRoute(): ActiveRoute {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const parts = hash.split('/').filter(Boolean);
  if (parts[0] === 'store' && parts[1]) {
    return { view: 'store-game', slug: decodeURIComponent(parts[1]) };
  }
  if (parts[0] === 'library' && parts[1]) {
    return { view: 'library-game', slug: decodeURIComponent(parts[1]) };
  }
  if (parts[0] === 'library') {
    return { view: 'library-home' };
  }
  return { view: 'store-home' };
}

function routeToHash(route: ActiveRoute): string {
  switch (route.view) {
    case 'store-home':
      return '#/store';
    case 'store-game':
      return `#/store/${encodeURIComponent(route.slug)}`;
    case 'library-home':
      return '#/library';
    case 'library-game':
      return `#/library/${encodeURIComponent(route.slug)}`;
  }
}

function routesEqual(a: ActiveRoute, b: ActiveRoute): boolean {
  if (a.view !== b.view) return false;
  if ('slug' in a && 'slug' in b) return a.slug === b.slug;
  return true;
}

interface NavHistoryState {
  entries: ActiveRoute[];
  index: number;
}

export const App: React.FC = () => {
  const [navState, setNavState] = useState<NavHistoryState>(() => ({
    entries: [parseHashRoute()],
    index: 0,
  }));
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [bundleModalOpen, setBundleModalOpen] = useState(false);
  const [wrappedModalOpen, setWrappedModalOpen] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [loaderRunId, setLoaderRunId] = useState(0);

  // Warm-prefetch secondary view chunks during browser idle time after initial load
  useEffect(() => {
    if (showLoader) return;
    const prefetch = () => {
      void loadStoreGamePage();
      void loadLibraryView();
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(prefetch, { timeout: 1800 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 600);
    return () => window.clearTimeout(timer);
  }, [showLoader]);

  const handleCompleteLoader = useCallback(() => {
    setShowLoader(false);
  }, []);

  const handleReplayLoader = useCallback(() => {
    setLoaderRunId((id) => id + 1);
    setShowLoader(true);
  }, []);

  const storeHomeScrollRef = useRef<HTMLDivElement>(null);
  const storeGameScrollRef = useRef<HTMLDivElement>(null);

  const route = navState.entries[navState.index] ?? { view: 'store-home' };

  const {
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
  } = useSteamState(allGames);

  // Sync URL hash with current route
  useEffect(() => {
    const targetHash = routeToHash(route);
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', `${window.location.search}${targetHash}`);
    }
  }, [route]);

  // Handle manual browser hash changes
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setNavState((prev) => {
        const current = prev.entries[prev.index];
        if (current && routesEqual(current, parsed)) return prev;
        const sliced = prev.entries.slice(0, prev.index + 1);
        const entries = [...sliced, parsed];
        return { entries, index: entries.length - 1 };
      });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Reset inner scroll containers when route changes
  useEffect(() => {
    if (route.view === 'store-home' && storeHomeScrollRef.current) {
      storeHomeScrollRef.current.scrollTop = 0;
    } else if (route.view === 'store-game' && storeGameScrollRef.current) {
      storeGameScrollRef.current.scrollTop = 0;
    }
  }, [route]);

  const navigate = useCallback((next: ActiveRoute) => {
    setNavState((prev) => {
      const current = prev.entries[prev.index];
      if (current && routesEqual(current, next)) return prev;
      const sliced = prev.entries.slice(0, prev.index + 1);
      const entries = [...sliced, next];
      return { entries, index: entries.length - 1 };
    });
    if (next.view === 'store-home' && storeHomeScrollRef.current) {
      storeHomeScrollRef.current.scrollTop = 0;
    } else if (next.view === 'store-game' && storeGameScrollRef.current) {
      storeGameScrollRef.current.scrollTop = 0;
    }
  }, []);

  const goBack = useCallback(() => {
    setNavState((prev) => ({
      ...prev,
      index: Math.max(0, prev.index - 1),
    }));
  }, []);

  const goForward = useCallback(() => {
    setNavState((prev) => ({
      ...prev,
      index: Math.min(prev.entries.length - 1, prev.index + 1),
    }));
  }, []);

  const runningGame = useMemo(
    () => (runningSlug ? getGameBySlug(runningSlug) ?? null : null),
    [runningSlug],
  );

  const { activeToast, dismissToast, enqueueUnlockedIds } =
    useCrossGameAchievements({
      state,
      totalGames: allGames.length,
      isGameRunning: Boolean(runningGame),
      latchAchievements,
    });

  const handleRequestClaimBundle = useCallback(() => {
    if (state.claimedSlugs.length >= allGames.length && allGames.length > 0) {
      claimAllGames();
      return;
    }
    setBundleModalOpen(true);
  }, [state.claimedSlugs.length, claimAllGames]);

  const handleCompleteBundleClaim = useCallback(() => {
    setBundleModalOpen(false);
    claimAllGames();
    const newly = latchAchievements(['unwrapped-gift']);
    if (newly.length > 0) {
      enqueueUnlockedIds(newly);
    }
  }, [claimAllGames, latchAchievements, enqueueUnlockedIds]);

  const activeStoreGame =
    route.view === 'store-game' ? getGameBySlug(route.slug) : undefined;

  const isLibraryView = route.view === 'library-home' || route.view === 'library-game';

  return (
    <div className="h-screen flex flex-col bg-[#12231c] text-[#c7d5e0] overflow-hidden">
      {/* Animated Holiday Loading Screen with Progress Bar */}
      {showLoader && (
        <HolidayLoadingScreen
          key={loaderRunId}
          games={allGames}
          profileName={state.profileName}
          onComplete={handleCompleteLoader}
        />
      )}

      {/* Realistic Winter Snowfall across Launcher views (paused while loading or in-game) */}
      <WinterSnowfall enabled={state.snowEnabled && !runningGame && !showLoader} />

      <ParodyRibbon />

      <SteamTopBar
        route={route}
        canGoBack={navState.index > 0}
        canGoForward={navState.index < navState.entries.length - 1}
        onBack={goBack}
        onForward={goForward}
        onNavigate={navigate}
        profileName={state.profileName}
        onChangeProfileName={setProfileName}
        claimedCount={state.claimedSlugs.length}
        totalCount={allGames.length}
        snowEnabled={state.snowEnabled}
        onToggleSnow={toggleSnow}
        onReplayLoader={handleReplayLoader}
        onClaimAll={handleRequestClaimBundle}
        onResetProgress={resetProgress}
        onOpenMobileSidebar={
          isLibraryView ? () => setMobileSidebarOpen(true) : undefined
        }
      />

      {/* Main Scrollable Viewport */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {route.view === 'store-home' && (
          <div ref={storeHomeScrollRef} className="flex-1 overflow-y-auto">
            <WinterSaleStorefront
              games={allGames}
              claimedSlugs={state.claimedSlugs}
              profileName={state.profileName}
              onNavigate={navigate}
              onClaimGame={claimGame}
              onClaimAll={handleRequestClaimBundle}
            />
          </div>
        )}

        {route.view === 'store-game' && (
          <div ref={storeGameScrollRef} className="flex-1 overflow-y-auto">
            {activeStoreGame ? (
              <Suspense
                fallback={
                  <div className="p-12 text-center text-xs uppercase tracking-widest text-[#f4cc66]">
                    Loading Store Page...
                  </div>
                }
              >
                <StoreGamePage
                  key={activeStoreGame.slug}
                  game={activeStoreGame}
                  isClaimed={state.claimedSlugs.includes(activeStoreGame.slug)}
                  paused={Boolean(runningGame)}
                  onNavigate={navigate}
                  onClaimGame={claimGame}
                />
              </Suspense>
            ) : (
              <div className="p-12 text-center text-sm text-[#8f98a0]">
                Game not found.{' '}
                <button
                  type="button"
                  onClick={() => navigate({ view: 'store-home' })}
                  className="text-[#f4cc66] hover:underline ml-1 cursor-pointer"
                >
                  Return to Winter Sale
                </button>
              </div>
            )}
          </div>
        )}

        {(route.view === 'library-home' || route.view === 'library-game') && (
          <Suspense
            fallback={
              <div className="flex-1 flex items-center justify-center bg-[#172d24] text-xs uppercase tracking-widest text-[#f4cc66]">
                Opening Your Stocking...
              </div>
            }
          >
            <LibraryView
              allGames={allGames}
              state={state}
              route={route}
              activeDownload={activeDownload}
              downloadQueue={downloadQueue}
              runningSlug={runningSlug}
              mobileSidebarOpen={mobileSidebarOpen}
              onCloseMobileSidebar={() => setMobileSidebarOpen(false)}
              onNavigate={navigate}
              onStartInstall={startInstall}
              onUninstall={uninstallGame}
              onToggleFavorite={toggleFavorite}
              onLaunchGame={launchGame}
              onStopGame={stopGame}
              onClaimAll={handleRequestClaimBundle}
              onOpenWrapped={() => setWrappedModalOpen(true)}
            />
          </Suspense>
        )}
      </div>

      <SteamBottomBar
        activeDownload={activeDownload}
        queuedCount={downloadQueue.length}
        runningGame={runningGame}
        installedCount={state.installedSlugs.length}
        claimedCount={state.claimedSlugs.length}
        onNavigate={navigate}
      />

      {/* Fullscreen In-App Game Overlay */}
      {runningGame && (
        <Suspense fallback={null}>
          <GameLaunchOverlay game={runningGame} onExit={stopGame} />
        </Suspense>
      )}

      {/* Playful Antivirus Gift-Claim Modal */}
      {bundleModalOpen && (
        <Suspense fallback={null}>
          <GiftAntivirusModal
            open={bundleModalOpen}
            totalGames={allGames.length}
            profileName={state.profileName}
            onCancel={() => setBundleModalOpen(false)}
            onCompleteClaim={handleCompleteBundleClaim}
          />
        </Suspense>
      )}

      {/* 2026 Holiday Wrapped Modal */}
      {wrappedModalOpen && (
        <Suspense fallback={null}>
          <HolidayWrappedModal
            open={wrappedModalOpen}
            state={state}
            totalGames={allGames.length}
            onClose={() => setWrappedModalOpen(false)}
          />
        </Suspense>
      )}

      {/* Live Cross-Game Achievement Toast (z-[60] floats above GameLaunchOverlay) */}
      <AchievementToast achievement={activeToast} onDismiss={dismissToast} />

      {/* Subtle Bottom-Right Steam Notification Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-12 right-4 z-50 max-w-sm bg-[#1d382d] border border-[#4c6b22] shadow-[0_8px_24px_rgba(0,0,0,0.65)] rounded-sm px-4 py-3 flex items-center gap-2.5 text-xs text-white"
        >
          <CheckCircle2 className="w-4 h-4 text-[#beee11] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default App;

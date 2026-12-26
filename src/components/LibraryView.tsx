import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Clock,
  Download,
  ExternalLink,
  Gift,
  Home,
  Images,
  Lock,
  Play,
  Search,
  Settings,
  Sparkles,
  Square,
  Star,
  Store,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import type {
  ActiveDownload,
  ActiveRoute,
  GameManifest,
  PersistedSteamState,
} from '../types/steam';
import { formatLastPlayed, formatPlaytime, resolveAssetUrl } from '../utils/format';
import { ComputerNotice } from './ComputerNotice';

interface LibraryViewProps {
  allGames: GameManifest[];
  state: PersistedSteamState;
  route: Extract<ActiveRoute, { view: 'library-home' | 'library-game' }>;
  activeDownload: ActiveDownload | null;
  downloadQueue: string[];
  runningSlug: string | null;
  mobileSidebarOpen: boolean;
  onCloseMobileSidebar: () => void;
  onNavigate: (route: ActiveRoute) => void;
  onStartInstall: (slug: string) => void;
  onUninstall: (slug: string) => void;
  onToggleFavorite: (slug: string) => void;
  onLaunchGame: (game: GameManifest) => void;
  onStopGame: () => void;
  onClaimAll: () => void;
  onOpenWrapped: () => void;
}

type SortMode = 'alpha' | 'recent' | 'playtime';

export const LibraryView: React.FC<LibraryViewProps> = ({
  allGames,
  state,
  route,
  activeDownload,
  downloadQueue,
  runningSlug,
  mobileSidebarOpen,
  onCloseMobileSidebar,
  onNavigate,
  onStartInstall,
  onUninstall,
  onToggleFavorite,
  onLaunchGame,
  onStopGame,
  onClaimAll,
  onOpenWrapped,
}) => {
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('alpha');
  const [readyOnly, setReadyOnly] = useState(false);
  const [gearOpen, setGearOpen] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const gearRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!gearOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (gearRef.current && !gearRef.current.contains(e.target as Node)) {
        setGearOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGearOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [gearOpen]);

  const claimedGames = useMemo(
    () => allGames.filter((g) => state.claimedSlugs.includes(g.slug)),
    [allGames, state.claimedSlugs],
  );
  const unclaimedCount = Math.max(0, allGames.length - claimedGames.length);

  const filteredSidebarGames = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    let list = claimedGames.filter((g) => {
      if (q && !g.title.toLowerCase().includes(q)) return false;
      if (readyOnly && !state.installedSlugs.includes(g.slug)) return false;
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortMode === 'playtime') {
        return (state.playtimeSeconds[b.slug] ?? 0) - (state.playtimeSeconds[a.slug] ?? 0);
      }
      if (sortMode === 'recent') {
        const ta = state.lastPlayedAt[a.slug] ? Date.parse(state.lastPlayedAt[a.slug]) : 0;
        const tb = state.lastPlayedAt[b.slug] ? Date.parse(state.lastPlayedAt[b.slug]) : 0;
        return tb - ta;
      }
      return a.title.localeCompare(b.title);
    });
    return list;
  }, [
    claimedGames,
    sidebarSearch,
    readyOnly,
    sortMode,
    state.installedSlugs,
    state.playtimeSeconds,
    state.lastPlayedAt,
  ]);

  const favoriteSidebarGames = useMemo(
    () => filteredSidebarGames.filter((g) => state.favoriteSlugs.includes(g.slug)),
    [filteredSidebarGames, state.favoriteSlugs],
  );

  const selectedGame =
    route.view === 'library-game'
      ? claimedGames.find((g) => g.slug === route.slug) ??
        allGames.find((g) => g.slug === route.slug)
      : undefined;

  const recentPlayedGames = useMemo(
    () =>
      claimedGames
        .filter((g) => Boolean(state.lastPlayedAt[g.slug]))
        .sort(
          (a, b) =>
            Date.parse(state.lastPlayedAt[b.slug] ?? '0') -
            Date.parse(state.lastPlayedAt[a.slug] ?? '0'),
        ),
    [claimedGames, state.lastPlayedAt],
  );

  const selectGame = (slug: string) => {
    setGearOpen(false);
    onCloseMobileSidebar();
    onNavigate({ view: 'library-game', slug });
  };

  const renderSidebarRow = (game: GameManifest) => {
    const isSelected = route.view === 'library-game' && route.slug === game.slug;
    const isInstalled = state.installedSlugs.includes(game.slug);
    const isRunning = runningSlug === game.slug;
    const isDownloading = activeDownload?.slug === game.slug;
    const isQueued = downloadQueue.includes(game.slug);

    return (
      <button
        key={game.slug}
        type="button"
        onClick={() => selectGame(game.slug)}
        className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-left text-[12.5px] transition-colors cursor-pointer ${
          isSelected
            ? 'bg-[#284e3f] text-white font-medium'
            : 'hover:bg-[#1e3a2f] text-[#c7d5e0]'
        }`}
      >
        <img
          src={resolveAssetUrl(game.assets.icon)}
          alt=""
          width={18}
          height={18}
          loading="lazy"
          decoding="async"
          className={`w-4.5 h-4.5 rounded-[2px] object-cover shrink-0 ${
            !isInstalled && !isDownloading ? 'opacity-50 grayscale' : ''
          }`}
        />
        <span
          className={`flex-1 truncate ${
            isRunning
              ? 'text-[#a4d007] font-semibold'
              : isInstalled
                ? 'text-[#e3ebf2]'
                : 'text-[#848f9c]'
          }`}
        >
          {game.title}
        </span>
        {isRunning && (
          <span className="text-[10px] font-bold uppercase text-[#a4d007] shrink-0">
            Running
          </span>
        )}
        {isDownloading && (
          <span className="text-[10px] font-mono text-[#f4cc66] shrink-0">
            {activeDownload.progress}%
          </span>
        )}
        {isQueued && !isDownloading && (
          <span className="text-[10px] text-[#f4cc66] shrink-0">Queued</span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#152921] border-r border-[#0e1c16] select-none">
      {/* Top Home Button */}
      <div className="p-2.5 border-b border-[#1d382d] flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            onCloseMobileSidebar();
            onNavigate({ view: 'library-home' });
          }}
          className={`flex-1 flex items-center gap-2 px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors cursor-pointer ${
            route.view === 'library-home'
              ? 'bg-[#2b5343] text-white'
              : 'bg-[#1d382d] text-[#c7d5e0] hover:bg-[#25483a] hover:text-white'
          }`}
        >
          <Home className="w-3.5 h-3.5 text-[#f4cc66]" />
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={onCloseMobileSidebar}
          className="md:hidden p-1.5 rounded bg-[#1d382d] text-[#c7d5e0]"
          aria-label="Close Stocking sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-2.5 space-y-2 border-b border-[#1d382d]">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#7d8794] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="Search by Name"
            className="w-full bg-[#1c372c] border border-[#25473a] focus:border-[#f4cc66] rounded-sm pl-8 pr-2.5 py-1 text-xs text-white placeholder-[#7d8794] outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-1.5 text-[11px]">
          <button
            type="button"
            onClick={() => setReadyOnly((v) => !v)}
            title="Show only installed games"
            className={`px-2 py-1 rounded-sm flex items-center gap-1 transition-colors cursor-pointer ${
              readyOnly
                ? 'bg-[#205f45] text-[#ffde8c] border border-[#e7be55]'
                : 'bg-[#1c372c] text-[#8f98a0] hover:text-white border border-transparent'
            }`}
          >
            <Play className="w-3 h-3" />
            <span>Installed</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setSortMode((m) =>
                m === 'alpha' ? 'recent' : m === 'recent' ? 'playtime' : 'alpha',
              )
            }
            className="px-2 py-1 rounded-sm bg-[#1c372c] text-[#8f98a0] hover:text-white flex items-center gap-1 cursor-pointer"
            title="Cycle sort order"
          >
            <ArrowUpDown className="w-3 h-3" />
            <span>
              {sortMode === 'alpha'
                ? 'A–Z'
                : sortMode === 'recent'
                  ? 'Recent'
                  : 'Playtime'}
            </span>
          </button>
        </div>
      </div>

      {/* Scrollable Game Lists */}
      <div className="flex-1 overflow-y-auto py-2 space-y-4">
        {claimedGames.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-[#7d8794] space-y-2.5">
            <p>No games claimed yet.</p>
            <button
              type="button"
              onClick={() => {
                onCloseMobileSidebar();
                onNavigate({ view: 'store-home' });
              }}
              className="px-3 py-1.5 rounded-sm text-xs font-semibold steam-btn-store-green cursor-pointer"
            >
              Visit Winter Sale
            </button>
          </div>
        ) : (
          <>
            {favoriteSidebarGames.length > 0 && (
              <div>
                <div className="px-3 mb-1 text-[10.5px] font-bold uppercase tracking-wider text-[#f4cc66] flex items-center gap-1.5">
                  <Star className="w-3 h-3 fill-[#ffd166] text-[#ffd166]" />
                  Favorites ({favoriteSidebarGames.length})
                </div>
                <div>{favoriteSidebarGames.map(renderSidebarRow)}</div>
              </div>
            )}

            <div>
              <div className="px-3 mb-1 text-[10.5px] font-bold uppercase tracking-wider text-[#7a8594]">
                Games ({filteredSidebarGames.length})
              </div>
              {filteredSidebarGames.length === 0 ? (
                <div className="px-3 py-2 text-xs text-[#6f7987]">No matches.</div>
              ) : (
                <div>{filteredSidebarGames.map(renderSidebarRow)}</div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Unclaimed Store Reminder Footer inside Sidebar */}
      {unclaimedCount > 0 && (
        <div className="p-2.5 border-t border-[#1d382d] bg-[#11221b]">
          <button
            type="button"
            onClick={() => {
              onCloseMobileSidebar();
              onNavigate({ view: 'store-home' });
            }}
            className="w-full px-2.5 py-2 rounded-sm bg-[#213429] hover:bg-[#2b4435] border border-[#4c6b22]/70 text-left flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Gift className="w-4 h-4 text-[#beee11] shrink-0" />
            <div className="leading-tight min-w-0">
              <div className="text-[11px] font-bold text-[#beee11]">
                {unclaimedCount} Free {unclaimedCount === 1 ? 'Gift' : 'Gifts'} Waiting
              </div>
              <div className="text-[10.5px] text-[#d3cbb9] truncate">
                Claim in Winter Sale →
              </div>
            </div>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-1 min-h-0 bg-[#172d24] relative">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block w-[260px] shrink-0 h-full overflow-hidden">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="w-[270px] max-w-[85vw] h-full shadow-2xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/65"
            onClick={onCloseMobileSidebar}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Right Pane: Library Home OR Game Detail */}
      <main className="flex-1 overflow-y-auto min-w-0 bg-gradient-to-b from-[#1b352b] via-[#172d24] to-[#14271f]">
        {route.view === 'library-home' || !selectedGame ? (
          /* ================= LIBRARY HOME ================= */
          <div className="max-w-[1160px] mx-auto px-4 sm:px-7 py-6 space-y-8">
            {claimedGames.length === 0 ? (
              <div className="mt-8 bg-gradient-to-br from-[#1d382d] to-[#172c23] border border-[#2b5343] rounded-sm p-8 sm:p-10 text-center max-w-2xl mx-auto shadow-xl">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#b82030]/20 border border-[#ffd166]/40 flex items-center justify-center mb-4">
                  <Gift className="w-8 h-8 text-[#ffd166]" />
                </div>
                <h1 className="text-2xl font-bold text-white">
                  Your Stocking Is Waiting!
                </h1>
                <p className="mt-2.5 text-sm text-[#a6b5c4] max-w-md mx-auto leading-relaxed">
                  You haven&apos;t claimed your Christmas games yet. Head over to the{' '}
                  <strong className="text-white">Winter Sale Storefront</strong> to browse
                  trailers and claim them at <span className="text-[#beee11] font-semibold">100% Off</span>—or unwrap the whole collection right now.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate({ view: 'store-home' })}
                    className="px-5 py-2.5 rounded-sm text-sm font-semibold bg-[#285946] hover:bg-[#357a5e] text-white flex items-center gap-2 cursor-pointer"
                  >
                    <Store className="w-4 h-4" />
                    Browse Winter Sale
                  </button>
                  <button
                    type="button"
                    onClick={onClaimAll}
                    className="px-5 py-2.5 rounded-sm text-sm font-bold steam-btn-store-green flex items-center gap-2 cursor-pointer"
                  >
                    <Gift className="w-4 h-4 text-[#beee11]" />
                    Claim All {allGames.length} Free Games
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* WHAT'S NEW SHELF */}
                <section>
                  <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#8f98a0] mb-3 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#f4cc66]" />
                    What&apos;s New
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {claimedGames.map((game) => {
                      const latestPatch = game.patchNotes[0];
                      if (!latestPatch) return null;
                      return (
                        <button
                          key={game.slug}
                          type="button"
                          onClick={() => selectGame(game.slug)}
                          className="group text-left bg-[#1d382d] hover:bg-[#234437] border border-[#284e3f] hover:border-[#f4cc66]/60 rounded-sm overflow-hidden shadow transition-all cursor-pointer"
                        >
                          <div className="relative aspect-[920/430] overflow-hidden bg-[#11211b]">
                            <img
                              src={resolveAssetUrl(game.assets.header)}
                              alt={game.title}
                              width={920}
                              height={430}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                            />
                            <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[10px] font-bold uppercase bg-[#ffc83d] text-[#2a1a08] rounded-[2px]">
                              {latestPatch.badge ?? latestPatch.version}
                            </span>
                          </div>
                          <div className="p-3">
                            <div className="text-[11px] text-[#7f8c9a] flex items-center justify-between">
                              <span className="truncate font-semibold text-[#cec6b3]">
                                {game.title}
                              </span>
                              <span>{latestPatch.date}</span>
                            </div>
                            <div className="text-xs font-semibold text-white mt-1 line-clamp-1">
                              {latestPatch.title}
                            </div>
                            <p className="text-[11.5px] text-[#9aa6b2] mt-1 line-clamp-2">
                              {latestPatch.summary}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* RECENT GAMES (if any played) */}
                {recentPlayedGames.length > 0 && (
                  <section>
                    <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#8f98a0] mb-3">
                      Recent Games
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {recentPlayedGames.map((game) => (
                        <button
                          key={game.slug}
                          type="button"
                          onClick={() => selectGame(game.slug)}
                          className="group relative aspect-[920/430] rounded-sm overflow-hidden border border-[#284d3e] hover:border-[#f4cc66] shadow-lg text-left cursor-pointer"
                        >
                          <img
                            src={resolveAssetUrl(game.assets.header)}
                            alt={game.title}
                            width={920}
                            height={430}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-3 pt-8 flex items-end justify-between">
                            <div>
                              <div className="text-sm font-bold text-white">{game.title}</div>
                              <div className="text-[11px] text-[#d1c9b7]">
                                Last played {formatLastPlayed(state.lastPlayedAt[game.slug])} ·{' '}
                                {formatPlaytime(state.playtimeSeconds[game.slug] ?? 0)}
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* ALL CLAIMED GAMES SHELF (Authentic 600x900 Vertical Capsules!) */}
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#8f98a0]">
                      All Games ({claimedGames.length})
                    </h2>
                    {unclaimedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => onNavigate({ view: 'store-home' })}
                        className="text-xs text-[#beee11] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        +{unclaimedCount} more free in Winter Sale
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {claimedGames.map((game) => {
                      const isInstalled = state.installedSlugs.includes(game.slug);
                      const isFavorite = state.favoriteSlugs.includes(game.slug);
                      const playtime = state.playtimeSeconds[game.slug] ?? 0;

                      return (
                        <div
                          key={game.slug}
                          className="group relative flex flex-col"
                        >
                          <button
                            type="button"
                            onClick={() => selectGame(game.slug)}
                            className="relative aspect-[2/3] w-full rounded-sm overflow-hidden bg-[#11211b] border border-[#25493b] group-hover:border-[#f4cc66] shadow-[0_8px_20px_rgba(0,0,0,0.45)] transition-all duration-200 group-hover:-translate-y-1 cursor-pointer"
                          >
                            <img
                              src={resolveAssetUrl(game.assets.libraryCapsule)}
                              alt={game.title}
                              width={600}
                              height={900}
                              loading="lazy"
                              decoding="async"
                              className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                                !isInstalled ? 'opacity-80' : ''
                              }`}
                            />
                            <span
                              className={`absolute top-2 left-2 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[2px] shadow ${
                                isInstalled
                                  ? 'bg-[#5ba32b]/95 text-white'
                                  : 'bg-[#ffc83d]/90 text-[#2a1a08]'
                              }`}
                            >
                              {isInstalled ? 'Ready' : 'Install'}
                            </span>
                            {isFavorite && (
                              <span className="absolute top-2 right-2 p-1 rounded-full bg-black/65">
                                <Star className="w-3.5 h-3.5 fill-[#ffd166] text-[#ffd166]" />
                              </span>
                            )}
                            {playtime > 0 && (
                              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-2 pt-5 flex justify-end">
                                <span className="text-[10.5px] text-[#c7d5e0] font-medium">
                                  {formatPlaytime(playtime)}
                                </span>
                              </div>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </>
            )}

            {/* HOLIDAY PASSPORT / TROPHY SHELF + 2026 HOLIDAY WRAPPED */}
            <section className="bg-[#172c23] border border-[#274c3d] rounded-sm p-4 sm:p-5 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#ffd166] flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-[#ffd166]" />
                    Holiday Passport · Trophy Shelf ({state.unlockedAchievements.length} /{' '}
                    {ACHIEVEMENTS.length})
                  </div>
                  <p className="text-[11.5px] text-[#b8ac8f] mt-0.5">
                    Live cross-game achievements synced automatically across all 4 Holiday worlds.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onOpenWrapped}
                  className="px-3.5 py-2 rounded-sm text-xs font-bold bg-gradient-to-r from-[#265e48] to-[#234d3d] hover:from-[#30775a] hover:to-[#2c614d] border border-[#ffd166]/55 text-[#fff4d4] flex items-center gap-2 cursor-pointer shadow"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#ffd166]" />
                  <span>2026 Holiday Wrapped</span>
                </button>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-[#0e1c16] rounded-full overflow-hidden mb-4">
                <div
                  className="h-full bg-gradient-to-r from-[#beee11] to-[#ffd166] transition-all duration-300"
                  style={{
                    width: `${Math.round(
                      (state.unlockedAchievements.length / Math.max(1, ACHIEVEMENTS.length)) *
                        100,
                    )}%`,
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {ACHIEVEMENTS.map((ach) => {
                  const unlocked = state.unlockedAchievements.includes(ach.id);
                  const unlockedAt = state.achievementUnlockedAt[ach.id];
                  return (
                    <div
                      key={ach.id}
                      className={`rounded-sm border p-3 flex items-start gap-2.5 transition-colors ${
                        unlocked
                          ? 'bg-[#222f26] border-[#4c6b22] text-white'
                          : 'bg-[#13251e] border-[#214034] text-[#7c8a99]'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-sm flex items-center justify-center text-lg shrink-0 border ${
                          unlocked
                            ? 'bg-[#2f4520] border-[#beee11]/60'
                            : 'bg-[#0f1d18] border-[#244638] grayscale opacity-60'
                        }`}
                      >
                        {unlocked ? (
                          <span aria-hidden="true">{ach.badgeEmoji}</span>
                        ) : (
                          <Lock className="w-4 h-4 text-[#616e7c]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`text-xs font-bold truncate ${
                              unlocked ? 'text-[#e8f5d6]' : 'text-[#9aa7b5]'
                            }`}
                          >
                            {ach.title}
                          </span>
                          <span className="text-[9.5px] uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] bg-black/30 text-[#c1b79f] shrink-0">
                            {ach.scopeLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-snug line-clamp-2">
                          {ach.description}
                        </p>
                        {unlocked && unlockedAt && (
                          <div className="mt-1 text-[10px] text-[#a4d007]">
                            Unlocked {formatLastPlayed(unlockedAt)}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        ) : (
          /* ================= LIBRARY GAME DETAIL PAGE ================= */
          (() => {
            const game = selectedGame;
            const isClaimed = state.claimedSlugs.includes(game.slug);
            const isInstalled = state.installedSlugs.includes(game.slug);
            const isFavorite = state.favoriteSlugs.includes(game.slug);
            const isRunning = runningSlug === game.slug;
            const isDownloading = activeDownload?.slug === game.slug;
            const isQueued = downloadQueue.includes(game.slug);
            const playtime = state.playtimeSeconds[game.slug] ?? 0;
            const lastPlayed = state.lastPlayedAt[game.slug];

            const gameSessions = state.recentSessions.filter((s) => s.slug === game.slug);

            return (
              <div className="pb-14">
                {/* WIDE HERO BANNER + TRANSPARENT LOGO OVERLAY */}
                <div className="relative w-full h-[230px] sm:h-[310px] lg:h-[340px] overflow-hidden bg-[#0f1d17]">
                  <img
                    src={resolveAssetUrl(game.assets.hero)}
                    alt={`${game.title} hero artwork`}
                    className="w-full h-full object-cover object-center"
                  />
                  {/* Steam Hero Gradient Fade */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#172d24] via-[#172d24]/25 to-black/20" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#172d24]/70 via-transparent to-transparent" />

                  {/* Floating Transparent Game Logo */}
                  <div
                    className={`absolute left-5 sm:left-8 right-5 max-w-[460px] pointer-events-none ${
                      game.logoPosition === 'center-left'
                        ? 'top-1/2 -translate-y-1/2'
                        : 'bottom-6 sm:bottom-8'
                    }`}
                  >
                    <img
                      src={resolveAssetUrl(game.assets.logo)}
                      alt={game.title}
                      className="max-h-[100px] sm:max-h-[135px] w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]"
                    />
                  </div>
                </div>

                {/* STEAM ACTION BAR (PLAY / INSTALL + STATS + GEAR) */}
                <div className="bg-[#1b352b]/90 border-y border-[#244638] px-4 sm:px-8 py-4 backdrop-blur-sm">
                  <ComputerNotice game={game} className="max-w-[1100px] mx-auto mb-4" />
                  <div className="max-w-[1100px] mx-auto flex flex-wrap items-center justify-between gap-4">
                    {/* Left: Primary Button + Stats */}
                    <div className="flex flex-wrap items-center gap-5 sm:gap-7">
                      {!isClaimed ? (
                        <button
                          type="button"
                          onClick={() => onNavigate({ view: 'store-game', slug: game.slug })}
                          className="min-w-[168px] h-11 px-6 rounded-[3px] text-sm font-bold uppercase tracking-wider steam-btn-store-green flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Gift className="w-4 h-4 text-[#beee11]" />
                          Claim in Store
                        </button>
                      ) : isRunning ? (
                        <button
                          type="button"
                          onClick={onStopGame}
                          className="min-w-[168px] h-11 px-6 rounded-[3px] text-sm font-bold uppercase tracking-wider text-white steam-btn-stop flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Square className="w-4 h-4 fill-white" />
                          Stop
                        </button>
                      ) : isDownloading ? (
                        <div className="min-w-[195px] h-11 px-4 rounded-[3px] bg-[#1b4635] border border-[#e7be55] flex flex-col justify-center">
                          <div className="flex items-center justify-between text-[11px] font-bold text-white mb-1">
                            <span>INSTALLING...</span>
                            <span className="text-[#f4cc66] font-mono">
                              {activeDownload.progress}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-[#0e221a] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#ffc83d] transition-all duration-75"
                              style={{ width: `${activeDownload.progress}%` }}
                            />
                          </div>
                        </div>
                      ) : isQueued ? (
                        <div className="min-w-[168px] h-11 px-5 rounded-[3px] bg-[#204235] text-[#cfc7b5] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2">
                          <Download className="w-4 h-4 animate-bounce" />
                          Queued...
                        </div>
                      ) : isInstalled ? (
                        <button
                          type="button"
                          onClick={() => onLaunchGame(game)}
                          className="min-w-[168px] h-11 px-7 rounded-[3px] text-[15px] font-bold uppercase tracking-[0.08em] text-white steam-btn-play flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Play className="w-5 h-5 fill-white" />
                          Play
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onStartInstall(game.slug)}
                          className="min-w-[168px] h-11 px-6 rounded-[3px] text-[15px] font-bold uppercase tracking-[0.08em] text-white steam-btn-install flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          Install
                        </button>
                      )}

                      {/* Steam Stats Row */}
                      <div className="flex items-center gap-6 text-xs">
                        <div>
                          <div className="text-[10.5px] uppercase tracking-wider text-[#7e8a98] font-semibold">
                            Last Played
                          </div>
                          <div className="text-[#c7d5e0] font-medium mt-0.5">
                            {formatLastPlayed(lastPlayed)}
                          </div>
                        </div>

                        <div>
                          <div className="text-[10.5px] uppercase tracking-wider text-[#7e8a98] font-semibold flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Play Time
                          </div>
                          <div className="text-[#c7d5e0] font-medium mt-0.5">
                            {formatPlaytime(playtime)}
                          </div>
                        </div>

                        <div className="hidden sm:block">
                          <div className="text-[10.5px] uppercase tracking-wider text-[#7e8a98] font-semibold">
                            Disk Usage
                          </div>
                          <div className="text-[#c7d5e0] font-medium mt-0.5">
                            {isInstalled ? `${game.installSizeMB} MB` : 'Not Installed'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right: Favorite, Direct Link, Gear Manage */}
                    <div className="flex items-center gap-2 relative">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(game.slug)}
                        title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                        className={`p-2 rounded-sm border transition-colors cursor-pointer ${
                          isFavorite
                            ? 'bg-[#3b3421] border-[#d4a533] text-[#ffd166]'
                            : 'bg-[#234336] border-[#2d5847] text-[#9aa6b2] hover:text-white'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${isFavorite ? 'fill-[#ffd166]' : ''}`} />
                      </button>

                      <a
                        href={resolveAssetUrl(game.playUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open game directly in a new tab"
                        className="p-2 rounded-sm bg-[#234336] border border-[#2d5847] text-[#9aa6b2] hover:text-white transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>

                      <div ref={gearRef} className="relative">
                        <button
                          type="button"
                          onClick={() => setGearOpen((v) => !v)}
                          title="Manage game"
                          aria-expanded={gearOpen}
                          className="p-2 rounded-sm bg-[#234336] border border-[#2d5847] text-[#9aa6b2] hover:text-white transition-colors cursor-pointer"
                        >
                          <Settings className="w-4 h-4" />
                        </button>
                        {gearOpen && (
                          <div className="absolute right-0 top-full mt-1.5 w-48 bg-[#1d382d] border border-[#2f5c4a] rounded-sm shadow-xl py-1 z-30 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setGearOpen(false);
                                onNavigate({ view: 'store-game', slug: game.slug });
                              }}
                              className="w-full text-left px-3 py-1.5 hover:bg-[#2a5242] text-[#c7d5e0] hover:text-white flex items-center gap-2 cursor-pointer"
                            >
                              <Store className="w-3.5 h-3.5 text-[#f4cc66]" />
                              View Store Page
                            </button>
                            <a
                              href={resolveAssetUrl(game.playUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setGearOpen(false)}
                              className="w-full text-left px-3 py-1.5 hover:bg-[#2a5242] text-[#c7d5e0] hover:text-white flex items-center gap-2"
                            >
                              <ExternalLink className="w-3.5 h-3.5 text-[#f4cc66]" />
                              Launch in New Tab
                            </a>
                            {isInstalled && (
                              <>
                                <div className="my-1 border-t border-[#295040]" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setGearOpen(false);
                                    onUninstall(game.slug);
                                  }}
                                  className="w-full text-left px-3 py-1.5 hover:bg-[#57292c] text-[#e5989b] hover:text-white flex items-center gap-2 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  Uninstall Game
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sub-Navigation Bar (Authentic Steam Library Links) */}
                <div className="px-4 sm:px-8 border-b border-[#214034] bg-[#162b22]">
                  <div className="max-w-[1100px] mx-auto flex items-center gap-5 h-10 text-xs font-medium text-[#9aa7b5] overflow-x-auto">
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'store-game', slug: game.slug })}
                      className="hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Store Page
                    </button>
                    <a
                      href={resolveAssetUrl(game.playUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors whitespace-nowrap"
                    >
                      Direct Game Link
                    </a>
                    <span className="text-[#3f7a63]">•</span>
                    <span className="text-[#788492] whitespace-nowrap">
                      App ID {game.appId}
                    </span>
                  </div>
                </div>

                {/* TWO-COLUMN LIBRARY DETAIL BODY */}
                <div className="max-w-[1100px] mx-auto px-4 sm:px-8 mt-6 grid grid-cols-1 lg:grid-cols-[1.8fr_1fr] gap-6 items-start">
                  {/* LEFT COLUMN: WHAT'S NEW + ACTIVITY */}
                  <div className="space-y-7 min-w-0">
                    {/* WHAT'S NEW / PATCH NOTES */}
                    <section>
                      <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#8f98a0] mb-3">
                        What&apos;s New &amp; Patch Notes
                      </h2>
                      <div className="space-y-3.5">
                        {game.patchNotes.map((patch) => (
                          <article
                            key={patch.id}
                            className="bg-[#1d382d] border border-[#284d3e] rounded-sm p-4 sm:p-5 shadow"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wider bg-[#ffc83d]/20 text-[#f4cc66] border border-[#ffc83d]/40 rounded-[2px]">
                                  {patch.badge ?? patch.version}
                                </span>
                                <span className="text-xs text-[#7e8a98] font-mono">
                                  {patch.version}
                                </span>
                              </div>
                              <span className="text-xs text-[#7e8a98]">{patch.date}</span>
                            </div>

                            <h3 className="text-base font-semibold text-white">
                              {patch.title}
                            </h3>
                            <p className="mt-1.5 text-[13px] text-[#cfc7b5] leading-relaxed">
                              {patch.summary}
                            </p>

                            {patch.highlights.length > 0 && (
                              <ul className="mt-3 space-y-1 text-xs text-[#c7d5e0] list-disc list-inside bg-[#172d24] p-3 rounded-sm border border-[#234437]">
                                {patch.highlights.map((h, i) => (
                                  <li key={i}>{h}</li>
                                ))}
                              </ul>
                            )}
                          </article>
                        ))}
                      </div>
                    </section>

                    {/* ACTIVITY TIMELINE */}
                    <section>
                      <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#8f98a0] mb-3">
                        Activity
                      </h2>
                      <div className="space-y-3">
                        {/* Local Play Sessions First */}
                        {gameSessions.map((sess, idx) => (
                          <div
                            key={`${sess.startedAt}-${idx}`}
                            className="bg-[#1b352b] border-l-2 border-[#75b022] border-y border-r border-y-[#25493b] border-r-[#25493b] rounded-r-sm p-3.5 flex items-center justify-between gap-3"
                          >
                            <div>
                              <div className="text-xs font-semibold text-white">
                                {state.profileName} played {game.title}
                              </div>
                              <div className="text-[11.5px] text-[#9aa8b6] mt-0.5">
                                Session length: {formatPlaytime(sess.durationSeconds)}
                              </div>
                            </div>
                            <span className="text-[11px] text-[#7e8a98] shrink-0">
                              {formatLastPlayed(sess.startedAt)}
                            </span>
                          </div>
                        ))}

                        {/* Curated Dev Activity Entries */}
                        {game.activityEntries.map((entry) => (
                          <div
                            key={entry.id}
                            className="bg-[#1c362b] border border-[#264b3c] rounded-sm p-4"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px] text-[#7e8a98] mb-1">
                              <span className="font-semibold text-[#f4cc66]">
                                {entry.author}
                              </span>
                              <span>{entry.date}</span>
                            </div>
                            <div className="text-sm font-semibold text-white">
                              {entry.title}
                            </div>
                            <p className="mt-1 text-xs text-[#aebbc8] leading-relaxed">
                              {entry.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>

                  {/* RIGHT COLUMN: CONTROLS, SCREENSHOTS, GAME INFO */}
                  <aside className="space-y-5">
                    {/* Quick Controls */}
                    {game.controls.length > 0 && (
                      <div className="bg-[#1c372c] border border-[#274b3d] rounded-sm p-4">
                        <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#8f98a0] mb-3">
                          How to Play / Controls
                        </h3>
                        <div className="space-y-2 text-xs">
                          {game.controls.map((c, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#244639] last:border-0 last:pb-0"
                            >
                              <kbd className="px-2 py-0.5 rounded-[2px] bg-[#12241d] border border-[#2e5948] font-mono text-[11px] text-white">
                                {c.input}
                              </kbd>
                              <span className="text-[#c7d5e0] text-right">{c.action}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Screenshots Gallery */}
                    {game.assets.screenshots.length > 0 && (
                      <div className="bg-[#1c372c] border border-[#274b3d] rounded-sm p-4">
                        <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#8f98a0] mb-3 flex items-center gap-1.5">
                          <Images className="w-3.5 h-3.5 text-[#f4cc66]" />
                          Screenshots ({game.assets.screenshots.length})
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                          {game.assets.screenshots.map((shot, idx) => {
                            const url = resolveAssetUrl(shot);
                            const thumbUrl = resolveAssetUrl(
                              game.assets.screenshotThumbs?.[idx] ?? shot,
                            );
                            return (
                              <button
                                key={shot}
                                type="button"
                                onClick={() => setLightboxSrc(url)}
                                className="aspect-video rounded-[2px] overflow-hidden border border-[#2a5242] hover:border-[#f4cc66] cursor-zoom-in"
                              >
                                <img
                                  src={thumbUrl}
                                  alt={`${game.title} screenshot ${idx + 1}`}
                                  width={360}
                                  height={202}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover hover:scale-105 transition-transform"
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Game Info & Tags */}
                    <div className="bg-[#1c372c] border border-[#274b3d] rounded-sm p-4 space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#8f98a0]">
                        Game Details
                      </h3>
                      <p className="text-xs text-[#aebbc8] leading-relaxed">
                        {game.shortDescription}
                      </p>
                      <div className="text-xs space-y-1 text-[#8f98a0]">
                        <div>
                          Developer: <span className="text-[#f4cc66]">{game.developer}</span>
                        </div>
                        <div>
                          Released: <span className="text-[#c7d5e0]">{game.releaseDate}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {game.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 text-[10.5px] bg-[#152921] border border-[#284d3e] text-[#c7bda7] rounded-[2px]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </aside>
                </div>
              </div>
            );
          })()
        )}
      </main>

      {/* Lightbox for Library Screenshots */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxSrc(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Close preview"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxSrc}
            alt="Game screenshot"
            className="max-w-full max-h-[90vh] object-contain rounded shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

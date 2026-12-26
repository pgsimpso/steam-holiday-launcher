import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Gift,
  Library,
  Monitor,
  Search,
  Sparkles,
  Tag,
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import type { ActiveRoute, GameManifest } from '../types/steam';
import { formatPrice, resolveAssetUrl } from '../utils/format';
import { HolidayBannerArt } from './HolidayBannerArt';

interface WinterSaleStorefrontProps {
  games: GameManifest[];
  claimedSlugs: string[];
  profileName: string;
  onNavigate: (route: ActiveRoute) => void;
  onClaimGame: (slug: string) => void;
  onClaimAll: () => void;
}

export const WinterSaleStorefront: React.FC<WinterSaleStorefrontProps> = ({
  games,
  claimedSlugs,
  profileName,
  onNavigate,
  onClaimGame,
  onClaimAll,
}) => {
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [hoveredPreview, setHoveredPreview] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return games;
    return games.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q)) ||
        g.genres.some((genre) => genre.toLowerCase().includes(q)),
    );
  }, [games, searchQuery]);

  const safeFeaturedIdx = games.length > 0 ? featuredIndex % games.length : 0;
  const featuredGame = games[safeFeaturedIdx];

  const totalRetailValue = useMemo(
    () => games.reduce((sum, g) => sum + (g.originalPrice || 0), 0),
    [games],
  );
  const allClaimed = games.length > 0 && claimedSlugs.length >= games.length;

  const handlePrevFeatured = () => {
    if (games.length <= 1) return;
    setHoveredPreview(null);
    setFeaturedIndex((i) => (i - 1 + games.length) % games.length);
  };

  const handleNextFeatured = () => {
    if (games.length <= 1) return;
    setHoveredPreview(null);
    setFeaturedIndex((i) => (i + 1) % games.length);
  };

  return (
    <div className="min-h-full bg-[#1a352a] text-[#c7d5e0] pb-16">
      {/* Classic Steam Store Sub-Nav Gradient Bar */}
      <div className="max-w-[1060px] mx-auto px-3 sm:px-6 pt-4 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-sm bg-gradient-to-r from-[#2f7b5d]/90 via-[#286f53]/90 to-[#1b4f3a]/95 border border-[#e7be55]/40 shadow-md">
          <div className="flex items-center flex-wrap gap-3 sm:gap-5 text-[12.5px] font-semibold text-[#e5eef6]">
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Gift Shop
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-white transition-colors cursor-pointer"
            >
              Featured
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('holiday-bundle')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:text-white transition-colors text-[#ffd166] cursor-pointer"
            >
              Holiday Bundle
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'library-home' })}
              className="hover:text-white transition-colors cursor-pointer"
            >
              In Stocking ({claimedSlugs.length}/{games.length})
            </button>
          </div>

          <div className="relative flex-1 sm:flex-initial sm:w-56">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="search the winter sale"
              className="w-full bg-[#2f7b5d]/70 border border-[#184130] focus:border-[#f4cc66] rounded-sm pl-2.5 pr-8 py-1 text-xs text-white placeholder-[#cdc5b1] outline-none italic"
            />
            <Search className="w-3.5 h-3.5 text-[#12231c] bg-[#f4cc66] p-0.5 rounded-[2px] absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Extra-Festive Christmas Winter Sale Banner */}
      <HolidayBannerArt
        profileName={profileName}
        totalGames={games.length}
        claimedCount={claimedSlugs.length}
        onClaimAll={onClaimAll}
        onOpenLibrary={() => onNavigate({ view: 'library-home' })}
      />

      <div className="max-w-[1060px] mx-auto px-3 sm:px-6 mt-7 space-y-10">
        {/* Personal Holiday Gift Note */}
        <div className="bg-gradient-to-r from-[#153729] via-[#1b4836] to-[#153729] border border-[#378666]/60 rounded-sm p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-lg">
          <div className="w-11 h-11 rounded-sm bg-[#b82030]/90 border border-[#ffd166]/60 flex items-center justify-center shrink-0 shadow">
            <Gift className="w-6 h-6 text-[#fff5d6]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs uppercase tracking-[0.14em] font-bold text-[#ffd166]">
              Personal Holiday Gift Note · To: {profileName}
            </div>
            <p className="mt-1 text-sm text-[#dce9f5] leading-relaxed">
              {siteConfig.giftNoteBody}
            </p>
          </div>
        </div>

        {/* FEATURED & RECOMMENDED Carousel */}
        {featuredGame && (
          <section id="featured">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[14px] font-semibold uppercase tracking-[0.12em] text-white">
                Featured &amp; Recommended
              </h2>
              {games.length > 1 && (
                <span className="text-xs text-[#8f98a0]">
                  {safeFeaturedIdx + 1} / {games.length}
                </span>
              )}
            </div>

            <div className="relative group">
              {/* Left / Right Steam Carousel Arrows */}
              {games.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevFeatured}
                    aria-label="Previous featured game"
                    className="hidden lg:flex items-center justify-center absolute -left-11 top-1/2 -translate-y-1/2 w-10 h-24 bg-gradient-to-r from-black/50 to-black/15 hover:from-[#f4cc66]/30 hover:to-transparent text-white rounded-l-sm transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-7 h-7" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextFeatured}
                    aria-label="Next featured game"
                    className="hidden lg:flex items-center justify-center absolute -right-11 top-1/2 -translate-y-1/2 w-10 h-24 bg-gradient-to-l from-black/50 to-black/15 hover:from-[#f4cc66]/30 hover:to-transparent text-white rounded-r-sm transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-7 h-7" />
                  </button>
                </>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] bg-[#0e2019] shadow-[0_8px_28px_rgba(0,0,0,0.6)] border border-[#224839] overflow-hidden rounded-sm">
                {/* Main Featured Visual */}
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ view: 'store-game', slug: featuredGame.slug })
                  }
                  className="relative aspect-[1232/706] w-full overflow-hidden bg-[#0a1711] text-left cursor-pointer group/img"
                >
                  <img
                    src={resolveAssetUrl(
                      hoveredPreview ?? featuredGame.assets.mainCapsule,
                    )}
                    alt={featuredGame.title}
                    width={1232}
                    height={706}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover/img:scale-[1.015]"
                  />
                  {claimedSlugs.includes(featuredGame.slug) && (
                    <div className="absolute top-3 left-0 bg-[#f4cc66] text-[#0d241b] text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 shadow">
                      IN STOCKING
                    </div>
                  )}
                </button>

                {/* Right Info Panel (Real Steam 2x2 Thumbnail Grid + Pricing) */}
                <div className="p-4 sm:p-5 flex flex-col justify-between bg-gradient-to-b from-[#0c1e17] to-[#112b20]">
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ view: 'store-game', slug: featuredGame.slug })
                      }
                      className="text-left text-xl sm:text-2xl font-light text-white hover:text-[#f4cc66] transition-colors cursor-pointer"
                    >
                      {featuredGame.title}
                    </button>

                    {/* 2x2 Hoverable Screenshots (Just like Steam!) */}
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      {featuredGame.assets.screenshots.slice(0, 4).map((shot, idx) => {
                        const thumb = featuredGame.assets.screenshotThumbs?.[idx] ?? shot;
                        return (
                          <button
                            key={shot}
                            type="button"
                            onMouseEnter={() => setHoveredPreview(shot)}
                            onMouseLeave={() => setHoveredPreview(null)}
                            onClick={() =>
                              onNavigate({ view: 'store-game', slug: featuredGame.slug })
                            }
                            className="aspect-video overflow-hidden bg-[#173127] border border-transparent hover:border-[#f4cc66] opacity-85 hover:opacity-100 transition-all cursor-pointer"
                          >
                            <img
                              src={resolveAssetUrl(thumb)}
                              alt={`${featuredGame.title} screenshot ${idx + 1}`}
                              width={360}
                              height={202}
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-4">
                      <div className="text-[15px] text-white font-medium">
                        {claimedSlugs.includes(featuredGame.slug)
                          ? 'In Your Stocking'
                          : 'Now Available — Holiday Gift'}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {featuredGame.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 text-[11px] bg-[#224839] text-[#cdc4b0] rounded-[2px]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Price & Action Row */}
                  <div className="mt-5 pt-3 border-t border-[#204436] flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center bg-[#0a1b14] rounded-[2px] overflow-hidden">
                      <span className="px-2 py-1 bg-[#4c6b22] text-[#beee11] font-extrabold text-sm">
                        -{featuredGame.discountPercent}%
                      </span>
                      <div className="px-2.5 py-0.5 flex flex-col leading-tight text-right">
                        <span className="text-[10px] text-[#738895] line-through">
                          {formatPrice(featuredGame.originalPrice)}
                        </span>
                        <span className="text-[13px] font-bold text-[#beee11]">FREE</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {claimedSlugs.includes(featuredGame.slug) ? (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate({
                              view: 'library-game',
                              slug: featuredGame.slug,
                            })
                          }
                          className="px-3 py-1.5 rounded-sm text-xs font-semibold bg-[#285946] hover:bg-[#337a5d] text-[#d7eeff] flex items-center gap-1.5 cursor-pointer"
                        >
                          <Library className="w-3.5 h-3.5" />
                          In Stocking
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onClaimGame(featuredGame.slug)}
                          className="px-3 py-1.5 rounded-sm text-xs font-bold steam-btn-store-green cursor-pointer"
                        >
                          Put in Stocking
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ view: 'store-game', slug: featuredGame.slug })
                        }
                        className="px-3 py-1.5 rounded-sm text-xs bg-[#224235] hover:bg-[#2f5b49] text-white cursor-pointer"
                      >
                        Store Page
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pagination Dots */}
              {games.length > 1 && (
                <div className="flex items-center justify-center gap-2 mt-3">
                  {games.map((g, idx) => (
                    <button
                      key={g.slug}
                      type="button"
                      onClick={() => {
                        setHoveredPreview(null);
                        setFeaturedIndex(idx);
                      }}
                      aria-label={`Feature ${g.title}`}
                      className={`h-2 rounded-sm transition-all cursor-pointer ${
                        idx === safeFeaturedIdx
                          ? 'w-7 bg-[#f4cc66]'
                          : 'w-4 bg-[#305e4c] hover:bg-[#e7be55]'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* HOLIDAY COLLECTION BUNDLE */}
        <section
          id="holiday-bundle"
          className="relative overflow-hidden rounded-sm border border-[#4c6b22]/80 bg-gradient-to-r from-[#153327] via-[#1c342b] to-[#153327] p-5 sm:p-6 shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#beee11]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Holiday Gift Bundle · {games.length} {games.length === 1 ? 'Item' : 'Items'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                {siteConfig.bundleTitle}
              </h2>
              <p className="text-sm text-[#c7d5e0]">{siteConfig.bundleSubtitle}</p>

              {/* Mini Capsule Strip */}
              <div className="flex flex-wrap gap-2 pt-2">
                {games.map((g) => (
                  <button
                    key={g.slug}
                    type="button"
                    onClick={() => onNavigate({ view: 'store-game', slug: g.slug })}
                    title={g.title}
                    className="relative w-28 aspect-[920/430] rounded-[2px] overflow-hidden border border-[#366955] hover:border-[#f4cc66] transition-colors cursor-pointer"
                  >
                    <img
                      src={resolveAssetUrl(g.assets.smallCapsule || g.assets.header)}
                      alt={g.title}
                      width={462}
                      height={174}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    {claimedSlugs.includes(g.slug) && (
                      <span className="absolute bottom-0.5 right-0.5 bg-[#4c6b22] text-[#beee11] rounded-full p-0.5">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-3 shrink-0">
              <div className="inline-flex items-center bg-[#0c1e17] border border-[#2a5242] rounded-sm overflow-hidden">
                <span className="px-3 py-2 bg-[#4c6b22] text-[#beee11] font-black text-lg">
                  -100%
                </span>
                <div className="px-3 py-1 text-right">
                  <div className="text-xs text-[#738895] line-through">
                    {formatPrice(totalRetailValue)}
                  </div>
                  <div className="text-base font-extrabold text-[#beee11]">FREE GIFT</div>
                </div>
              </div>

              {allClaimed ? (
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'library-home' })}
                  className="px-5 py-2.5 rounded-sm text-sm font-bold steam-btn-play text-white flex items-center gap-2 cursor-pointer"
                >
                  <Library className="w-4 h-4" />
                  All Claimed — Open Stocking
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClaimAll}
                  className="px-5 py-2.5 rounded-sm text-sm font-bold steam-btn-store-green flex items-center gap-2 cursor-pointer shadow-lg"
                >
                  <Gift className="w-4 h-4 text-[#beee11]" />
                  Claim Holiday Bundle
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ALL WINTER SALE GAMES GRID */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[14px] font-semibold uppercase tracking-[0.12em] text-white flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#f4cc66]" />
              Winter Sale Catalog ({filteredGames.length})
            </h2>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-[#f4cc66] hover:underline"
              >
                Clear filter
              </button>
            )}
          </div>

          {filteredGames.length === 0 ? (
            <div className="bg-[#152b22] border border-[#264c3d] rounded-sm p-8 text-center text-sm text-[#8f98a0]">
              No Winter Sale games matched &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredGames.map((game) => {
                const isClaimed = claimedSlugs.includes(game.slug);
                return (
                  <article
                    key={game.slug}
                    className="flex flex-col bg-[#152b22] border border-[#224839] hover:border-[#f4cc66]/80 rounded-sm overflow-hidden shadow-lg transition-all hover:-translate-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'store-game', slug: game.slug })}
                      className="relative aspect-[920/430] w-full overflow-hidden bg-[#0d1c16] cursor-pointer group"
                    >
                      <img
                        src={resolveAssetUrl(game.assets.header)}
                        alt={game.title}
                        width={920}
                        height={430}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {isClaimed && (
                        <span className="absolute top-2.5 left-0 bg-[#f4cc66] text-[#0d241b] text-[10.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 shadow">
                          IN STOCKING
                        </span>
                      )}
                    </button>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <button
                          type="button"
                          onClick={() => onNavigate({ view: 'store-game', slug: game.slug })}
                          className="text-left text-base font-semibold text-white hover:text-[#f4cc66] transition-colors cursor-pointer"
                        >
                          {game.title}
                        </button>
                        <p className="mt-1 text-xs text-[#c2b8a0] line-clamp-2 leading-relaxed">
                          {game.tagline}
                        </p>

                        <div className="mt-2.5 flex items-center gap-2 text-[11px]">
                          <span className="text-[#f4cc66] font-semibold">
                            {game.reviewSummary}
                          </span>
                          <span className="text-[#6d7f90]">
                            ({game.positivePercent}% of {game.reviewCount})
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap gap-1">
                          {game.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-1.5 py-0.5 text-[10.5px] bg-[#1f4234] text-[#c3b9a2] rounded-[2px]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-[#204335] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Monitor className="w-3.5 h-3.5 text-[#7c94a8]" />
                          <div className="flex items-center bg-[#0c1e17] rounded-[2px] overflow-hidden">
                            <span className="px-1.5 py-0.5 bg-[#4c6b22] text-[#beee11] font-bold text-xs">
                              -{game.discountPercent}%
                            </span>
                            <span className="px-1.5 text-[11px] text-[#738895] line-through">
                              {formatPrice(game.originalPrice)}
                            </span>
                            <span className="pr-2 text-xs font-bold text-[#beee11]">FREE</span>
                          </div>
                        </div>

                        {isClaimed ? (
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({ view: 'library-game', slug: game.slug })
                            }
                            className="px-2.5 py-1 rounded-[2px] text-xs font-semibold bg-[#285946] hover:bg-[#357a5e] text-white cursor-pointer"
                          >
                            Stocking
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onClaimGame(game.slug)}
                            className="px-2.5 py-1 rounded-[2px] text-xs font-bold steam-btn-store-green cursor-pointer"
                          >
                            Put in Stocking
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

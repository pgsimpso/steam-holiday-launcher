import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Film,
  Gamepad2,
  Gift,
  Library,
  Monitor,
  Play,
  Smile,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import type { ActiveRoute, GameManifest } from '../types/steam';
import { ComputerNotice } from './ComputerNotice';
import { formatPrice, resolveAssetUrl } from '../utils/format';

interface StoreGamePageProps {
  game: GameManifest;
  isClaimed: boolean;
  paused?: boolean;
  onNavigate: (route: ActiveRoute) => void;
  onClaimGame: (slug: string) => void;
}

type MediaItem =
  | { type: 'video'; src: string; poster: string; label: string }
  | { type: 'image'; src: string; thumb: string; label: string };

export const StoreGamePage: React.FC<StoreGamePageProps> = ({
  game,
  isClaimed,
  paused = false,
  onNavigate,
  onClaimGame,
}) => {
  const mediaItems = useMemo<MediaItem[]>(() => {
    const list: MediaItem[] = [];
    if (game.assets.trailers && game.assets.trailers.length > 0) {
      game.assets.trailers.forEach((t, i) => {
        list.push({
          type: 'video',
          src: resolveAssetUrl(t.src),
          poster: resolveAssetUrl(
            t.poster ?? game.assets.trailerPoster ?? game.assets.screenshots[0] ?? game.assets.mainCapsule,
          ),
          label: t.label || `Trailer ${i + 1}`,
        });
      });
    } else if (game.assets.trailer) {
      list.push({
        type: 'video',
        src: resolveAssetUrl(game.assets.trailer),
        poster: resolveAssetUrl(
          game.assets.trailerPoster ?? game.assets.screenshots[0] ?? game.assets.mainCapsule,
        ),
        label: 'Official Trailer',
      });
    }
    game.assets.screenshots.forEach((shot, i) => {
      const thumb = game.assets.screenshotThumbs?.[i] ?? shot;
      list.push({
        type: 'image',
        src: resolveAssetUrl(shot),
        thumb: resolveAssetUrl(thumb),
        label: `Screenshot ${i + 1}`,
      });
    });
    return list;
  }, [game]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [votedHelpful, setVotedHelpful] = useState<Record<string, boolean>>({});
  const [votedFunny, setVotedFunny] = useState<Record<string, boolean>>({});
  const videoRef = useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    if (paused && videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
  }, [paused]);

  const safeIndex = Math.min(activeIndex, Math.max(0, mediaItems.length - 1));
  const activeMedia = mediaItems[safeIndex];

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      if (videoRef.current) videoRef.current.muted = next;
      return next;
    });
  };

  return (
    <div className="min-h-full bg-gradient-to-b from-[#1a352a] via-[#173026] to-[#12271f] text-[#c7d5e0] pb-16">
      <div className="max-w-[980px] mx-auto px-3 sm:px-6 pt-5">
        {/* Breadcrumb & Game Title Header */}
        <div className="text-[12px] text-[#8f98a0] flex items-center gap-1.5 mb-2 flex-wrap">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'store-home' })}
            className="hover:text-white cursor-pointer"
          >
            All Games
          </button>
          <span>&gt;</span>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'store-home' })}
            className="hover:text-white cursor-pointer"
          >
            Winter Sale 2026
          </button>
          <span>&gt;</span>
          <span className="text-[#c7d5e0]">{game.title}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h1 className="text-2xl sm:text-3xl font-normal text-white tracking-tight">
            {game.title}
          </h1>
          <div className="flex items-center gap-2">
            {isClaimed ? (
              <button
                type="button"
                onClick={() => onNavigate({ view: 'library-game', slug: game.slug })}
                className="px-3.5 py-1.5 rounded-[2px] text-xs font-semibold bg-[#285946] hover:bg-[#377c60] text-[#f4cc66] hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Library className="w-3.5 h-3.5" />
                View in Stocking
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate({ view: 'store-home' })}
                className="px-3.5 py-1.5 rounded-[2px] text-xs bg-[#224235] hover:bg-[#2f5b49] text-[#c7d5e0] hover:text-white cursor-pointer"
              >
                Back to Winter Sale
              </button>
            )}
          </div>
        </div>

        <ComputerNotice game={game} className="mb-4" />

        {/* Main Hero Showcase Box (Video/Screenshots + Right Metadata Column) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.68fr_1fr] gap-4 bg-gradient-to-b from-[#0d1e18] to-[#10271e] p-3 sm:p-4 rounded-sm border border-[#204436] shadow-[0_8px_28px_rgba(0,0,0,0.45)]">
          {/* Left: Media Player & Strip */}
          <div className="min-w-0">
            <div className="relative aspect-video bg-black rounded-[2px] overflow-hidden border border-[#1c3b2e]">
              {activeMedia?.type === 'video' ? (
                <div className="relative w-full h-full">
                  <video
                    ref={videoRef}
                    key={activeMedia.src}
                    src={activeMedia.src}
                    poster={activeMedia.poster}
                    autoPlay={!paused}
                    loop
                    muted={muted}
                    playsInline
                    controls
                    className="w-full h-full object-contain bg-black"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-black/75 text-[#d7eeff] text-[11px] font-semibold tracking-wide border border-white/15 pointer-events-none">
                    {activeMedia.label}
                  </div>
                  <button
                    type="button"
                    onClick={toggleMute}
                    title={muted ? 'Unmute trailer' : 'Mute trailer'}
                    className="absolute top-3 right-3 px-2.5 py-1.5 rounded-sm bg-black/75 hover:bg-black/90 text-white text-xs flex items-center gap-1.5 border border-white/15 cursor-pointer"
                  >
                    {muted ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-[#ff8a8a]" />
                        <span>Unmute</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-[#f4cc66]" />
                        <span>Sound On</span>
                      </>
                    )}
                  </button>
                </div>
              ) : activeMedia?.type === 'image' ? (
                <button
                  type="button"
                  onClick={() => setLightboxSrc(activeMedia.src)}
                  className="w-full h-full block cursor-zoom-in"
                >
                  <img
                    src={activeMedia.src}
                    alt={`${game.title} — ${activeMedia.label}`}
                    decoding="async"
                    className="w-full h-full object-contain bg-black"
                  />
                </button>
              ) : null}
            </div>

            {/* Thumbnail Strip */}
            {mediaItems.length > 1 && (
              <div className="mt-2.5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex(
                      (i) => (i - 1 + mediaItems.length) % mediaItems.length,
                    )
                  }
                  className="p-1.5 bg-[#1a352a] hover:bg-[#285342] text-[#f4cc66] rounded-[2px] shrink-0 cursor-pointer"
                  aria-label="Previous media"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex-1 flex gap-1.5 overflow-x-auto pb-1">
                  {mediaItems.map((item, idx) => {
                    const isSelected = idx === safeIndex;
                    return (
                      <button
                        key={`${item.type}-${idx}`}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`relative w-28 aspect-video shrink-0 rounded-[2px] overflow-hidden border-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#d2e8ff] opacity-100 scale-[1.01]'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={item.type === 'video' ? item.poster : item.thumb}
                          alt={item.label}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                        {item.type === 'video' && (
                          <div className="absolute inset-0 bg-black/35 flex flex-col items-center justify-center">
                            <span className="w-7 h-7 rounded-full bg-black/75 border border-white/70 flex items-center justify-center">
                              <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                            </span>
                            <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[9.5px] font-semibold text-[#d8ecff] px-1 py-0.5 truncate text-center">
                              {item.label}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => (i + 1) % mediaItems.length)}
                  className="p-1.5 bg-[#1a352a] hover:bg-[#285342] text-[#f4cc66] rounded-[2px] shrink-0 cursor-pointer"
                  aria-label="Next media"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Right: Header Capsule & Metadata */}
          <div className="flex flex-col justify-between gap-3">
            <div>
              <div className="aspect-[920/430] w-full rounded-[2px] overflow-hidden bg-[#091611] border border-[#224738]">
                <img
                  src={resolveAssetUrl(game.assets.header)}
                  alt={game.title}
                  width={920}
                  height={430}
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="mt-3 text-[13px] text-[#c6d4df] leading-relaxed">
                {game.shortDescription}
              </p>

              {/* Classic Steam Key-Value Metadata Grid */}
              <dl className="mt-3.5 space-y-1.5 text-[11.5px]">
                <div className="grid grid-cols-[110px_1fr] gap-2">
                  <dt className="uppercase text-[#627382] font-medium">All Reviews:</dt>
                  <dd>
                    <span className="text-[#f4cc66] font-semibold">
                      {game.reviewSummary}
                    </span>{' '}
                    <span className="text-[#627382]">
                      ({game.positivePercent}% of {game.reviewCount})
                    </span>
                  </dd>
                </div>
                <div className="grid grid-cols-[110px_1fr] gap-2">
                  <dt className="uppercase text-[#627382] font-medium">Release Date:</dt>
                  <dd className="text-[#c1b69e]">{game.releaseDate}</dd>
                </div>
                <div className="grid grid-cols-[110px_1fr] gap-2">
                  <dt className="uppercase text-[#627382] font-medium">Developer:</dt>
                  <dd className="text-[#f4cc66]">{game.developer}</dd>
                </div>
                <div className="grid grid-cols-[110px_1fr] gap-2">
                  <dt className="uppercase text-[#627382] font-medium">Publisher:</dt>
                  <dd className="text-[#f4cc66]">{game.publisher}</dd>
                </div>
              </dl>
            </div>

            {/* User-Defined Tags */}
            <div className="pt-2 border-t border-[#1d3d30]">
              <div className="text-[11px] text-[#627382] mb-1.5">
                Popular user-defined tags for this product:
              </div>
              <div className="flex flex-wrap gap-1">
                {game.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 text-[11px] bg-[#1f4637] hover:bg-[#2f6851] text-[#f5cd67] rounded-[2px] transition-colors"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Lower Two-Column Body */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1.85fr_1fr] gap-6 items-start">
          {/* Left Main Content */}
          <div className="space-y-7 min-w-0">
            {/* In-Library Banner OR 100% Off Winter Sale Purchase Box */}
            {isClaimed ? (
              <div className="rounded-sm border border-[#4c6b22] bg-gradient-to-r from-[#243928] via-[#1c2e24] to-[#193329] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-md">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#beee11]">
                    <Check className="w-4 h-4" />
                    In Your Stocking
                  </div>
                  <h2 className="text-lg font-semibold text-white mt-0.5">
                    {game.title} is already in your Stocking
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'library-game', slug: game.slug })}
                  className="px-5 py-2.5 rounded-sm text-sm font-bold steam-btn-play text-white flex items-center gap-2 cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4" />
                  Go to Stocking
                </button>
              </div>
            ) : (
              <div className="relative rounded-sm border border-[#305d4b] bg-gradient-to-r from-[#26493b] to-[#1c3a2e] p-4 sm:p-5 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider font-bold text-[#ffd166] flex items-center gap-1.5">
                      <Gift className="w-3.5 h-3.5" />
                      WINTER SALE GIFT PROMOTION! Offer never ends
                    </div>
                    <h2 className="text-xl font-medium text-white mt-0.5">
                      Claim {game.title}
                    </h2>
                  </div>
                  <Monitor className="w-5 h-5 text-[#c4baa2]" />
                </div>

                <div className="mt-4 flex justify-end">
                  <div className="inline-flex items-center bg-black/80 p-1 rounded-[2px] gap-1 shadow-lg">
                    <span className="px-2.5 py-1.5 bg-[#4c6b22] text-[#beee11] font-extrabold text-base">
                      -{game.discountPercent}%
                    </span>
                    <div className="px-2.5 py-0.5 text-right leading-tight">
                      <div className="text-[11px] text-[#738895] line-through">
                        {formatPrice(game.originalPrice)}
                      </div>
                      <div className="text-sm font-bold text-[#beee11]">FREE</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onClaimGame(game.slug)}
                      className="ml-1 px-5 py-2 rounded-[2px] text-sm font-bold steam-btn-store-green cursor-pointer"
                    >
                      Put in Stocking
                    </button>
                  </div>
                </div>
                <p className="mt-3 text-xs text-[#c7d5e0] sm:text-right">
                  {siteConfig.parodyClaimNote}
                </p>
              </div>
            )}

            {/* ABOUT THIS GAME */}
            <section>
              <h2 className="text-[13.5px] font-semibold uppercase tracking-[0.12em] text-white pb-1.5 border-b border-[#378666]/60 mb-4">
                About This Game
              </h2>
              <div className="space-y-5 text-[13.5px] leading-relaxed text-[#acb9c5]">
                {game.aboutSections.map((sec, idx) => (
                  <div key={idx}>
                    <h3 className="text-[15px] font-semibold text-[#f4cc66] mb-1.5">
                      {sec.heading}
                    </h3>
                    <p>{sec.body}</p>
                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="mt-2.5 space-y-1.5 list-disc list-inside text-[#c7d5e0]">
                        {sec.bullets.map((b, bi) => (
                          <li key={bi}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* SYSTEM REQUIREMENTS (Fun / Joke Specs) */}
            <section>
              <h2 className="text-[13.5px] font-semibold uppercase tracking-[0.12em] text-white pb-1.5 border-b border-[#378666]/60 mb-4">
                System Requirements
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[12px]">
                {(
                  [
                    ['Minimum', game.systemRequirements.minimum],
                    ['Recommended', game.systemRequirements.recommended],
                  ] as const
                ).map(([label, spec]) => (
                  <div
                    key={label}
                    className="bg-[#132a21] border border-[#204335] rounded-sm p-3.5 space-y-1.5"
                  >
                    <div className="uppercase text-[11px] font-bold tracking-wider text-[#f4cc66] mb-2">
                      {label}:
                    </div>
                    <p>
                      <span className="text-[#6d8091]">OS: </span>
                      <span className="text-[#c7d5e0]">{spec.os}</span>
                    </p>
                    <p>
                      <span className="text-[#6d8091]">Processor: </span>
                      <span className="text-[#c7d5e0]">{spec.processor}</span>
                    </p>
                    <p>
                      <span className="text-[#6d8091]">Memory: </span>
                      <span className="text-[#c7d5e0]">{spec.memory}</span>
                    </p>
                    <p>
                      <span className="text-[#6d8091]">Graphics: </span>
                      <span className="text-[#c7d5e0]">{spec.graphics}</span>
                    </p>
                    <p>
                      <span className="text-[#6d8091]">Storage: </span>
                      <span className="text-[#c7d5e0]">{spec.storage}</span>
                    </p>
                    {spec.additionalNotes && (
                      <p className="pt-1 text-[#c4baa3] italic">
                        <span className="text-[#6d8091] not-italic">Additional Notes: </span>
                        {spec.additionalNotes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* CUSTOMER REVIEWS */}
            <section>
              <div className="flex items-center justify-between pb-1.5 border-b border-[#378666]/60 mb-4">
                <h2 className="text-[13.5px] font-semibold uppercase tracking-[0.12em] text-white">
                  Customer Reviews
                </h2>
                <span className="text-xs text-[#f4cc66] font-semibold">
                  {game.reviewSummary} ({game.positivePercent}%)
                </span>
              </div>

              <div className="space-y-3">
                {game.reviews.map((rev) => {
                  const helpfulActive = Boolean(votedHelpful[rev.id]);
                  const funnyActive = Boolean(votedFunny[rev.id]);
                  return (
                    <article
                      key={rev.id}
                      className="bg-[#152b22] border border-[#214336] rounded-sm p-4 grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-4"
                    >
                      {/* Reviewer Author Info */}
                      <div className="flex sm:flex-col items-center sm:items-start gap-2.5">
                        <div
                          className="w-10 h-10 rounded-[2px] flex items-center justify-center font-bold text-sm text-white border border-white/20 shrink-0"
                          style={{ backgroundColor: rev.avatarColor }}
                        >
                          {rev.avatarInitials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#c1dbf4] truncate">
                            {rev.author}
                          </div>
                          <div className="text-[11px] text-[#7a8f9e]">
                            {rev.hoursOnRecord} on record
                          </div>
                        </div>
                      </div>

                      {/* Review Body */}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5 bg-[#11221b] p-2 rounded-[2px] mb-2.5">
                          <span
                            className={`w-8 h-8 rounded-[2px] flex items-center justify-center shrink-0 ${
                              rev.recommended
                                ? 'bg-[#22654a] text-[#f4cc66]'
                                : 'bg-[#4a1e24] text-[#ff6b6b]'
                            }`}
                          >
                            {rev.recommended ? (
                              <ThumbsUp className="w-4 h-4" />
                            ) : (
                              <ThumbsDown className="w-4 h-4" />
                            )}
                          </span>
                          <div>
                            <div className="text-sm font-semibold text-[#d6d7d8]">
                              {rev.recommended ? 'Recommended' : 'Not Recommended'}
                            </div>
                            <div className="text-[11px] text-[#7a8f9e]">
                              Posted: {rev.datePosted}
                            </div>
                          </div>
                        </div>

                        <p className="text-[13px] text-[#c7d5e0] leading-relaxed whitespace-pre-line">
                          {rev.body}
                        </p>

                        <div className="mt-3 pt-2.5 border-t border-[#204335] flex items-center gap-2 flex-wrap text-[11px] text-[#8091a2]">
                          <span>Was this review helpful?</span>
                          <button
                            type="button"
                            onClick={() =>
                              setVotedHelpful((p) => ({ ...p, [rev.id]: !p[rev.id] }))
                            }
                            className={`px-2 py-0.5 rounded-[2px] inline-flex items-center gap-1 cursor-pointer transition-colors ${
                              helpfulActive
                                ? 'bg-[#f4cc66] text-[#13241d] font-semibold'
                                : 'bg-[#1f4637] text-[#f4cc66] hover:bg-[#2b614b]'
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                            Yes ({rev.helpfulCount + (helpfulActive ? 1 : 0)})
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setVotedFunny((p) => ({ ...p, [rev.id]: !p[rev.id] }))
                            }
                            className={`px-2 py-0.5 rounded-[2px] inline-flex items-center gap-1 cursor-pointer transition-colors ${
                              funnyActive
                                ? 'bg-[#ffd166] text-[#13241d] font-semibold'
                                : 'bg-[#1f4637] text-[#f4cc66] hover:bg-[#2b614b]'
                            }`}
                          >
                            <Smile className="w-3 h-3" />
                            Funny ({rev.funnyCount + (funnyActive ? 1 : 0)})
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Sidebar Cards */}
          <aside className="space-y-4">
            {/* Steam Features List */}
            <div className="bg-[#11251d] border border-[#204335] rounded-sm p-3.5 space-y-1.5">
              {game.features.map((feat) => (
                <div
                  key={feat}
                  className="flex items-center gap-2.5 bg-[#183127] px-2.5 py-1.5 rounded-[2px] text-xs text-[#f4cc66]"
                >
                  <Gamepad2 className="w-3.5 h-3.5 text-[#d1cab8] shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            {/* Technical Details */}
            <div className="bg-[#11251d] border border-[#204335] rounded-sm p-3.5 text-xs space-y-2 text-[#8f98a0]">
              <div>
                <span className="text-[#627382] uppercase text-[10.5px]">Title: </span>
                <span className="text-[#c7d5e0]">{game.title}</span>
              </div>
              <div>
                <span className="text-[#627382] uppercase text-[10.5px]">Genre: </span>
                <span className="text-[#f4cc66]">{game.genres.join(', ')}</span>
              </div>
              <div>
                <span className="text-[#627382] uppercase text-[10.5px]">App ID: </span>
                <span className="font-mono text-[#c7d5e0]">{game.appId}</span>
              </div>
              <div>
                <span className="text-[#627382] uppercase text-[10.5px]">Est. Install Size: </span>
                <span className="text-[#c7d5e0]">{game.installSizeMB} MB</span>
              </div>
              {(game.assets.trailer || (game.assets.trailers && game.assets.trailers.length > 0)) && (
                <div className="pt-1 flex items-center gap-1.5 text-[#beee11]">
                  <Film className="w-3.5 h-3.5" />
                  <span>
                    {game.assets.trailers && game.assets.trailers.length > 1
                      ? `Includes ${game.assets.trailers.length} HD Trailers`
                      : 'Includes Official HD Trailer'}
                  </span>
                </div>
              )}
            </div>

            {/* Quick Controls Card */}
            {game.controls.length > 0 && (
              <div className="bg-[#11251d] border border-[#204335] rounded-sm p-3.5">
                <h3 className="text-[11px] uppercase tracking-wider font-bold text-[#f4cc66] mb-2.5">
                  Controls Quick Reference
                </h3>
                <div className="space-y-1.5 text-xs">
                  {game.controls.map((c, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 py-1 border-b border-[#1b382c] last:border-0"
                    >
                      <kbd className="px-1.5 py-0.5 bg-[#1c3f31] border border-[#336a54] rounded-[2px] font-mono text-[11px] text-white">
                        {c.input}
                      </kbd>
                      <span className="text-[#d3cbba] text-right">{c.action}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Screenshot Lightbox */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxSrc(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Close screenshot preview"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxSrc}
            alt="Screenshot preview"
            className="max-w-full max-h-[90vh] object-contain rounded shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

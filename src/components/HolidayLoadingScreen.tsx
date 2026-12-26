import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import type { GameManifest } from '../types/steam';
import { resolveAssetUrl } from '../utils/format';

interface HolidayLoadingScreenProps {
  games: GameManifest[];
  profileName: string;
  onComplete: () => void;
}

const BOOT_MESSAGES: Array<{ upTo: number; text: string }> = [
  { upTo: 22, text: 'Warming up the Steamed Cocoa kettle...' },
  { upTo: 46, text: "Polishing Rudolph's WebGL 2 shaders..." },
  { upTo: 70, text: 'Applying -100% Winter Sale discounts...' },
  { upTo: 92, text: 'Stuffing four handcrafted worlds in your stocking...' },
  { upTo: 100, text: 'Ready! Opening the Steamed Cocoa Winter Sale...' },
];

function getStatusMessage(pct: number): string {
  for (const m of BOOT_MESSAGES) {
    if (pct <= m.upTo) return m.text;
  }
  return BOOT_MESSAGES[BOOT_MESSAGES.length - 1].text;
}

export const HolidayLoadingScreen: React.FC<HolidayLoadingScreenProps> = ({
  games,
  profileName,
  onComplete,
}) => {
  // Preload & decode ONLY the critical above-the-fold featured images (~85 KB total!)
  const criticalUrls = useMemo(() => {
    const urls: string[] = [];
    const featured = games[0];
    if (featured) {
      urls.push(resolveAssetUrl(featured.assets.mainCapsule));
      const thumbs = featured.assets.screenshotThumbs ?? featured.assets.screenshots;
      thumbs.slice(0, 4).forEach((t) => urls.push(resolveAssetUrl(t)));
    }
    return Array.from(new Set(urls.filter(Boolean)));
  }, [games]);

  const [loadedAssets, setLoadedAssets] = useState(0);
  const [displayProgress, setDisplayProgress] = useState(8);
  const [exiting, setExiting] = useState(false);

  const loadedRef = useRef(0);
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const triggerExit = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setDisplayProgress(100);
    setExiting(true);
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 340);
  };

  useEffect(() => {
    let cancelled = false;
    const total = criticalUrls.length;
    if (total === 0) {
      loadedRef.current = 1;
      setLoadedAssets(1);
      return;
    }

    const markDone = () => {
      if (cancelled) return;
      loadedRef.current += 1;
      setLoadedAssets(loadedRef.current);
    };

    criticalUrls.forEach((url) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      if (typeof img.decode === 'function') {
        img.decode().then(markDone).catch(markDone);
      } else {
        img.onload = markDone;
        img.onerror = markDone;
      }
    });

    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) {
        loadedRef.current = total;
        setLoadedAssets(total);
      }
    }, 3200);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, [criticalUrls]);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const minDurationMs = reducedMotion ? 220 : 1250;
    const total = Math.max(1, criticalUrls.length);
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (finishedRef.current) return;
      const elapsed = now - start;
      const timeRatio = Math.min(1, elapsed / minDurationMs);
      const easedTime = 1 - Math.pow(1 - timeRatio, 2.2);
      const assetRatio = Math.min(1, loadedRef.current / total);

      const targetPct =
        assetRatio >= 1
          ? Math.round(8 + easedTime * 92)
          : Math.min(94, Math.round(8 + Math.min(easedTime, 0.35 + assetRatio * 0.65) * 90));

      setDisplayProgress((prev) => Math.max(prev, targetPct));

      if (assetRatio >= 1 && timeRatio >= 1) {
        setDisplayProgress(100);
        window.setTimeout(() => triggerExit(), reducedMotion ? 60 : 200);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [criticalUrls.length]);

  const totalCount = Math.max(1, criticalUrls.length);
  const clampedLoaded = Math.min(totalCount, loadedAssets);
  const isComplete = displayProgress >= 100;

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={displayProgress}
      aria-label="Loading Steamed Cocoa Winter Sale"
      className={`fixed inset-0 z-[80] flex items-center justify-center p-4 select-none transition-all duration-350 ${
        exiting ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 80% 65% at 50% 30%, #244738 0%, #142820 52%, #0c1712 100%)',
      }}
    >
      {/* Subtle twinkling starfield */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <svg className="w-full h-full opacity-55" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
          <circle cx="140" cy="110" r="1.6" fill="#fff5e6" />
          <circle cx="290" cy="70" r="1.3" fill="#ffd166" />
          <circle cx="460" cy="135" r="1.8" fill="#fff5e6" />
          <circle cx="740" cy="90" r="1.5" fill="#f4cc66" />
          <circle cx="920" cy="140" r="1.8" fill="#ffd166" />
          <circle cx="1060" cy="88" r="1.4" fill="#fff5e6" />
          <circle cx="210" cy="560" r="1.3" fill="#f4cc66" />
          <circle cx="980" cy="590" r="1.6" fill="#fff5e6" />
        </svg>
      </div>

      {/* Steamed Cocoa Holiday Boot Card (Evergreen + Crimson + Warm Gold) */}
      <div className="relative w-full max-w-[520px] rounded-sm bg-gradient-to-b from-[#1a3328] to-[#12231c] border border-[#3a6b54]/80 shadow-[0_24px_70px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Top candy-cane / festive crimson-gold-emerald ribbon */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#b82030] via-[#f4cc66] to-[#75b022]" />

        <div className="p-6 sm:p-7">
          {/* Header Row: Steaming Cocoa Mug Emblem + Title + Percentage */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="relative w-12 h-12 rounded-full bg-gradient-to-b from-[#5c1b22] to-[#3c1419] border border-[#f4cc66]/75 flex items-center justify-center shadow-[0_0_20px_rgba(244,204,102,0.28)] shrink-0">
                <svg className="w-7 h-7" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <path
                    d="M22 18c-5-5 5-8 0-14M36 18c-5-5 5-8 0-14"
                    stroke="#fff5f0"
                    strokeWidth="4"
                    strokeLinecap="round"
                    className="loader-steam-wisp"
                  />
                  <path d="M46 30h5a8 8 0 0 1 0 18h-5" stroke="#e63946" strokeWidth="5" />
                  <path d="M10 24h38v24a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10z" fill="#e63946" />
                  <path d="M10 24h38v6H10z" fill="#fff5f0" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#f4cc66]">
                    {siteConfig.brandTitle} · {siteConfig.saleBadge}
                  </span>
                </div>
                <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Welcome back, {profileName}
                </h1>
              </div>
            </div>

            <span className="font-mono text-xl font-extrabold text-[#f4cc66] tabular-nums">
              {displayProgress}%
            </span>
          </div>

          {/* Animated Scenic Sleigh Track Stage */}
          <div className="relative mt-5 h-[96px] rounded-sm bg-gradient-to-b from-[#0b1b18] via-[#122e27] to-[#194036] border border-[#2d5b4a] overflow-hidden">
            {/* Snowy Evergreen Skyline & Glowing Destination Cabin at 100% */}
            <svg
              viewBox="0 0 460 96"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              {/* Soft northern aurora arc */}
              <path
                d="M0,34 Q130,10 260,30 T460,22 L460,48 Q300,36 160,50 T0,48 Z"
                fill="#4ce0b3"
                opacity="0.14"
              />
              {/* Glowing golden full moon */}
              <circle cx="388" cy="24" r="13" fill="#fff5cc" opacity="0.92" />
              <circle cx="388" cy="24" r="24" fill="#ffe699" opacity="0.2" />
              {/* Pine trees */}
              <polygon points="28,84 38,54 48,84" fill="#0d3028" />
              <polygon points="56,84 68,46 80,84" fill="#124034" />
              <polygon points="118,84 127,58 136,84" fill="#0d3028" />
              <polygon points="184,84 195,50 206,84" fill="#123d32" />
              <polygon points="262,84 273,54 284,84" fill="#0d3028" />
              <polygon points="330,84 342,48 354,84" fill="#134236" />
              {/* Cozy snowy cottage waiting at 100% */}
              <g transform="translate(402, 54)">
                <rect x="0" y="8" width="38" height="24" fill="#5b3824" rx="1" />
                <polygon points="-5,9 19,-7 43,9" fill="#b82030" />
                <path d="M-6,10 L19,-9 L44,10 L39,12 L19,-3 L-1,12 Z" fill="#eef8ff" />
                <rect x="6" y="15" width="9" height="9" fill="#ffd978" rx="1" />
                <rect x="23" y="15" width="9" height="9" fill="#ffd978" rx="1" />
                <rect x="28" y="-6" width="6" height="10" fill="#7c3a30" />
                <circle cx="31" cy="-11" r="3" fill="#ffffff" opacity="0.35" />
              </g>
              {/* Snow hill floor */}
              <path d="M0,84 Q120,76 240,83 T460,80 L460,96 L0,96 Z" fill="#e5f3fc" />
            </svg>

            {/* Glowing Golden-Crimson Stardust Wake Trail behind Santa's Sleigh */}
            <div
              className="absolute top-[37px] left-0 h-[6px] pointer-events-none"
              style={{
                width: `calc(${(displayProgress * 0.72).toFixed(2)}% + 22px)`,
                background:
                  'linear-gradient(90deg, rgba(184,32,48,0) 0%, rgba(230,57,70,0.45) 45%, rgba(255,209,102,0.95) 100%)',
                filter: 'blur(1.5px)',
              }}
            />

            {/* Santa's Turbo Sleigh + Rudolph dynamically riding the progress bar */}
            <div
              className="absolute top-[16px] pointer-events-none will-change-transform"
              style={{
                left: `calc(${(displayProgress * 0.72).toFixed(2)}% + 8px)`,
              }}
            >
              <svg
                width="96"
                height="44"
                viewBox="0 0 96 44"
                className="loader-sleigh-bob overflow-visible"
                aria-hidden="true"
              >
                <circle cx="4" cy="24" r="2" fill="#ffd166" opacity="0.9" />
                <circle cx="11" cy="20" r="1.4" fill="#ff7582" opacity="0.85" />
                <line x1="48" y1="22" x2="77" y2="17" stroke="#ffd166" strokeWidth="1.2" opacity="0.9" />
                <rect x="20" y="13" width="9" height="8" rx="1" fill="#4ce0b3" />
                <rect x="23" y="13" width="3" height="8" fill="#ffd166" />
                <circle cx="36" cy="14" r="4.5" fill="#ffd8be" />
                <path d="M32,15 Q36,21 41,15 Z" fill="#ffffff" />
                <path d="M31,11 Q36,3 42,11 Z" fill="#d92638" />
                <circle cx="43" cy="11" r="1.8" fill="#ffffff" />
                <rect x="31" y="18" width="10" height="8" rx="2" fill="#d92638" />
                <path
                  d="M17,22 L47,22 C52,22 54,17 50,15 C48,14 45,19 42,21 L20,21 Z"
                  fill="#c81e2f"
                />
                <rect x="19" y="22" width="28" height="6" rx="1.5" fill="#b01727" stroke="#ffd166" strokeWidth="1" />
                <path
                  d="M14,32 L51,32 C55,32 57,28 55,26"
                  fill="none"
                  stroke="#ffd166"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <g transform="translate(74, 19)">
                  <ellipse cx="0" cy="2" rx="8" ry="4" fill="#8b5a34" />
                  <path d="M5,0 L10,-5 L13,-4 L9,2 Z" fill="#8b5a34" />
                  <ellipse cx="12" cy="-4" rx="4.2" ry="2.6" fill="#9d683d" />
                  <path d="M9,-6 L11,-12 M11,-9 L14,-11" stroke="#d9ae82" strokeWidth="1.4" strokeLinecap="round" />
                  <path d="M-5,5 L-9,11 M-1,5 L-3,11 M4,5 L8,11 M7,3 L12,7" stroke="#6d4324" strokeWidth="1.7" strokeLinecap="round" />
                  <circle cx="16.5" cy="-4" r="4.8" fill="#ff3b4a" opacity="0.45" />
                  <circle cx="16.5" cy="-4" r="2.1" fill="#ff3b4a" />
                </g>
              </svg>
            </div>

            {isComplete && (
              <div className="absolute right-4 top-3 text-[#ffd166] animate-ping">
                <Sparkles className="w-5 h-5" />
              </div>
            )}
          </div>

          {/* Festive Progress Bar (Crimson -> Gold -> Holiday Green on completion) */}
          <div className="mt-4">
            <div className="w-full h-2.5 bg-[#0c1a14] border border-[#2d5646] rounded-full overflow-hidden p-[1px]">
              <div
                className={`h-full rounded-full transition-colors duration-200 ${
                  isComplete
                    ? 'bg-gradient-to-r from-[#5ba32b] via-[#8ed629] to-[#beee11]'
                    : 'bg-gradient-to-r from-[#b82030] via-[#e65c42] to-[#f4cc66]'
                }`}
                style={{ width: `${displayProgress}%` }}
              />
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
              <span className="text-[#dce9e2] font-medium truncate">
                {getStatusMessage(displayProgress)}
              </span>
              <span className="text-[11px] text-[#90b2a2] font-mono shrink-0">
                {clampedLoaded}/{totalCount} assets
              </span>
            </div>
          </div>

          {/* Footer + Skip */}
          <div className="mt-4 pt-3 border-t border-[#264c3d] flex items-center justify-between text-[11px] text-[#7ea190]">
            <span>{siteConfig.studioName} · Holiday Steam Parody</span>
            <button
              type="button"
              onClick={triggerExit}
              className="text-[#f4cc66] hover:text-white transition-colors cursor-pointer"
            >
              Skip →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Gamepad2,
  Keyboard,
  Loader2,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import type { GameManifest } from '../types/steam';
import { resolveAssetUrl } from '../utils/format';

interface GameLaunchOverlayProps {
  game: GameManifest;
  onExit: () => void;
}

export const GameLaunchOverlay: React.FC<GameLaunchOverlayProps> = ({
  game,
  onExit,
}) => {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showControls, setShowControls] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const overlayContainerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);

  const resolvedPlayUrl = resolveAssetUrl(game.playUrl);

  useEffect(() => {
    const start = Date.now();
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [game.slug]);

  useEffect(() => {
    setIsLoading(true);
    const fallbackTimer = window.setTimeout(() => {
      setIsLoading(false);
    }, 8000);
    return () => window.clearTimeout(fallbackTimer);
  }, [game.slug, resolvedPlayUrl]);

  const closeControlsAndFocus = useCallback(() => {
    setShowControls(false);
    iframeRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!showControls) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (controlsRef.current && !controlsRef.current.contains(e.target as Node)) {
        closeControlsAndFocus();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeControlsAndFocus();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showControls, closeControlsAndFocus]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      if (!document.fullscreenElement) {
        iframeRef.current?.focus();
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const handleToggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (overlayContainerRef.current?.requestFullscreen) {
        await overlayContainerRef.current.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen API errors in restricted contexts
    }
    iframeRef.current?.focus();
  };

  const handleIframeLoad = () => {
    setIsLoading(false);
    iframeRef.current?.focus();
  };

  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const secs = String(elapsedSec % 60).padStart(2, '0');

  return (
    <div
      ref={overlayContainerRef}
      className="fixed inset-0 z-50 flex flex-col bg-[#0b1511]"
    >
      {/* Thin Steam In-Game Top Bar (Does not steal Escape key from the game) */}
      <div className="h-10 bg-[#12231c] border-b border-[#234336] px-3 flex items-center justify-between gap-3 shrink-0 select-none">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={resolveAssetUrl(game.assets.icon)}
            alt=""
            className="w-5 h-5 rounded-[2px] object-cover shrink-0"
          />
          <span className="text-xs sm:text-sm font-semibold text-white truncate">
            {game.title}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-[#243922] text-[#a4d007] text-[10.5px] font-bold uppercase tracking-wider">
            <Gamepad2 className="w-3 h-3" />
            In-Game · {mins}:{secs}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0 relative">
          {game.controls.length > 0 && (
            <div ref={controlsRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  if (showControls) {
                    closeControlsAndFocus();
                  } else {
                    setShowControls(true);
                  }
                }}
                aria-expanded={showControls}
                className="px-2.5 py-1 rounded-sm bg-[#1e3a2e] hover:bg-[#284d3e] text-xs text-[#c7d5e0] hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Keyboard className="w-3.5 h-3.5 text-[#f4cc66]" />
                <span className="hidden sm:inline">Controls</span>
              </button>
              {showControls && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-[#193026] border border-[#2f5c4a] rounded-sm shadow-2xl p-3 z-50">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#f4cc66] mb-2">
                    Controls
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {game.controls.map((c, i) => (
                      <div key={i} className="flex items-center justify-between gap-2">
                        <kbd className="px-1.5 py-0.5 bg-[#0f1d18] border border-[#2b5343] rounded-[2px] font-mono text-[11px] text-white">
                          {c.input}
                        </kbd>
                        <span className="text-[#c7d5e0] text-right">{c.action}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            className="px-2.5 py-1 rounded-sm bg-[#1e3a2e] hover:bg-[#284d3e] text-xs text-[#c7d5e0] hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 text-[#f4cc66]" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 text-[#f4cc66]" />
            )}
            <span className="hidden sm:inline">
              {isFullscreen ? 'Windowed' : 'Fullscreen'}
            </span>
          </button>

          <a
            href={resolvedPlayUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onExit()}
            className="px-2.5 py-1 rounded-sm bg-[#1e3a2e] hover:bg-[#284d3e] text-xs text-[#c7d5e0] hover:text-white flex items-center gap-1.5"
            title="If the game prefers its own tab, open it directly"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#f4cc66]" />
            <span className="hidden sm:inline">Open in New Tab</span>
          </a>

          <button
            type="button"
            onClick={onExit}
            className="px-3 py-1 rounded-sm bg-[#8a282e] hover:bg-[#b5333b] text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Exit Game</span>
          </button>
        </div>
      </div>

      {/* Live Game Iframe */}
      <div className="flex-1 relative bg-black">
        <iframe
          ref={iframeRef}
          src={resolvedPlayUrl}
          title={game.title}
          onLoad={handleIframeLoad}
          className="w-full h-full border-0 block bg-black"
          allow="autoplay; fullscreen; gamepad; pointer-lock; clipboard-read; clipboard-write"
          allowFullScreen
        />
        {isLoading && (
          <div className="absolute inset-0 bg-[#0b1511]/90 flex flex-col items-center justify-center gap-3 pointer-events-none select-none z-10">
            <Loader2 className="w-8 h-8 text-[#f4cc66] animate-spin" />
            <div className="text-sm font-medium text-[#c7d5e0]">
              Launching {game.title}...
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

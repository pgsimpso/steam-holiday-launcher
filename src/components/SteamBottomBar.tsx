import React from 'react';
import { Download, Gamepad2, PlusSquare, Sparkles } from 'lucide-react';
import type { ActiveDownload, ActiveRoute, GameManifest } from '../types/steam';

interface SteamBottomBarProps {
  activeDownload: ActiveDownload | null;
  queuedCount: number;
  runningGame: GameManifest | null;
  installedCount: number;
  claimedCount: number;
  onNavigate: (route: ActiveRoute) => void;
}

export const SteamBottomBar: React.FC<SteamBottomBarProps> = ({
  activeDownload,
  queuedCount,
  runningGame,
  installedCount,
  claimedCount,
  onNavigate,
}) => {
  return (
    <footer className="sticky bottom-0 z-40 select-none h-9 bg-[#3c1419] border-t border-[#5b1e26] px-3 flex items-center justify-between text-[11.5px] text-[#8f98a0] gap-3">
      {/* Left: Add / Claim Games */}
      <button
        type="button"
        onClick={() => onNavigate({ view: 'store-home' })}
        className="flex items-center gap-1.5 hover:text-white transition-colors shrink-0"
      >
        <PlusSquare className="w-3.5 h-3.5 text-[#f4cc66]" />
        <span className="hidden sm:inline">Winter Sale Store</span>
        <span className="sm:hidden">Store</span>
      </button>

      {/* Center: Authentic Steam Downloads Status Bar */}
      <div className="flex-1 max-w-md flex items-center justify-center min-w-0">
        {activeDownload ? (
          <div className="w-full flex items-center gap-2.5 bg-[#4f1a21] border border-[#732630] rounded-sm px-2.5 py-1">
            <Download className="w-3.5 h-3.5 text-[#ffc83d] animate-pulse shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-[10.5px] leading-none mb-1 gap-2">
                <span className="text-white font-semibold truncate">
                  Installing {activeDownload.title}
                  {queuedCount > 0 ? ` (+${queuedCount} queued)` : ''}
                </span>
                <span className="text-[#f4cc66] font-mono shrink-0">
                  {activeDownload.progress}% · {activeDownload.speedMBps} MB/s
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#331116] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#ffc83d] to-[#f4cc66] transition-all duration-75"
                  style={{ width: `${activeDownload.progress}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-[#7f8994]">
            <Download className="w-3.5 h-3.5 text-[#f4cc66]/70" />
            <span className="uppercase tracking-wider text-[10.5px] font-semibold">
              Manage Downloads
            </span>
            <span className="hidden md:inline text-[#732630]">—</span>
            <span className="hidden md:inline text-[#8f98a0]">
              {installedCount} of {claimedCount} installed
            </span>
          </div>
        )}
      </div>

      {/* Right: Live Running Status / Holiday Tag */}
      <div className="flex items-center gap-2 shrink-0">
        {runningGame ? (
          <button
            type="button"
            onClick={() => onNavigate({ view: 'library-game', slug: runningGame.slug })}
            className="flex items-center gap-1.5 text-[#a4d007] font-semibold hover:text-[#beee11]"
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span className="max-w-[140px] truncate">Playing {runningGame.title}</span>
          </button>
        ) : (
          <div className="flex items-center gap-1.5 text-[#7f8994]">
            <Sparkles className="w-3.5 h-3.5 text-[#ffd166]" />
            <span className="hidden sm:inline">Holiday Edition</span>
          </div>
        )}
      </div>
    </footer>
  );
};

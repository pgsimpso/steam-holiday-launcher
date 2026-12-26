import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  Gift,
  Menu,
  Pencil,
  RotateCcw,
  Snowflake,
  Sparkles,
  User,
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import type { ActiveRoute } from '../types/steam';

interface SteamTopBarProps {
  route: ActiveRoute;
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
  onNavigate: (route: ActiveRoute) => void;
  profileName: string;
  onChangeProfileName: (name: string) => void;
  claimedCount: number;
  totalCount: number;
  snowEnabled: boolean;
  onToggleSnow: () => void;
  onReplayLoader?: () => void;
  onClaimAll: () => void;
  onResetProgress: () => void;
  onOpenMobileSidebar?: () => void;
}

export const SteamTopBar: React.FC<SteamTopBarProps> = ({
  route,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  onNavigate,
  profileName,
  onChangeProfileName,
  claimedCount,
  totalCount,
  snowEnabled,
  onToggleSnow,
  onReplayLoader,
  onClaimAll,
  onResetProgress,
  onOpenMobileSidebar,
}) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(profileName);
  const [showNotif, setShowNotif] = useState(false);
  const menuBarRef = useRef<HTMLDivElement>(null);

  const isStore = route.view === 'store-home' || route.view === 'store-game';
  const isLibrary = route.view === 'library-home' || route.view === 'library-game';
  const unclaimedCount = Math.max(0, totalCount - claimedCount);

  useEffect(() => {
    setDraftName(profileName);
  }, [profileName]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setShowNotif(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const commitName = () => {
    if (draftName.trim()) {
      onChangeProfileName(draftName.trim());
    } else {
      setDraftName(profileName);
    }
    setEditingName(false);
  };

  return (
    <header
      ref={menuBarRef}
      className="sticky top-0 z-40 select-none bg-[#3c1419] border-b border-[#2a0e12] shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
    >
      {/* Classic Desktop Steam Menu Strip */}
      <div className="hidden md:flex items-center justify-between px-3 h-7 text-[11.5px] text-[#8b929a] border-b border-[#4e1a21]">
        <div className="flex items-center gap-0.5">
          {/* Steam Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'steam' ? null : 'steam')}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-[#63212a] hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path d="M22 18c-5-5 5-8 0-14M36 18c-5-5 5-8 0-14" stroke="#fff5f0" strokeWidth="4" strokeLinecap="round" />
                <path d="M46 30h5a8 8 0 0 1 0 18h-5" stroke="#e63946" strokeWidth="5" />
                <path d="M10 24h38v24a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10z" fill="#e63946" />
                <path d="M10 24h38v6H10z" fill="#fff5f0" />
              </svg>
              <span className="font-bold text-[#fff5f0]">{siteConfig.brandTitle}</span>
            </button>
            {openMenu === 'steam' && (
              <div className="absolute left-0 top-full mt-0.5 w-52 bg-[#531c23] border border-[#732630] shadow-xl py-1 z-50 text-[12px] text-[#c7d5e0]">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setEditingName(true);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#732630] hover:text-white flex items-center gap-2"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#f4cc66]" />
                  Change Profile Name...
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onToggleSnow();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#732630] hover:text-white flex items-center gap-2"
                >
                  <Snowflake className="w-3.5 h-3.5 text-[#f4cc66]" />
                  {snowEnabled ? 'Disable Storefront Snow' : 'Enable Storefront Snow'}
                </button>
                {onReplayLoader && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onReplayLoader();
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-[#732630] hover:text-white flex items-center gap-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#ffd166]" />
                    Replay Holiday Loader
                  </button>
                )}
                <div className="my-1 border-t border-[#732630]" />
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onResetProgress();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#57292c] hover:text-white flex items-center gap-2 text-[#e09a9e]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Gifts &amp; Stocking
                </button>
              </div>
            )}
          </div>

          {/* View Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'view' ? null : 'view')}
              className="px-2 py-0.5 rounded hover:bg-[#63212a] hover:text-white transition-colors"
            >
              View
            </button>
            {openMenu === 'view' && (
              <div className="absolute left-0 top-full mt-0.5 w-48 bg-[#531c23] border border-[#732630] shadow-xl py-1 z-50 text-[12px] text-[#c7d5e0]">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigate({ view: 'store-home' });
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#732630] hover:text-white"
                >
                  Gift Shop
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigate({ view: 'library-home' });
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#732630] hover:text-white"
                >
                  My Stocking ({claimedCount})
                </button>
              </div>
            )}
          </div>

          {/* Games Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'games' ? null : 'games')}
              className="px-2 py-0.5 rounded hover:bg-[#63212a] hover:text-white transition-colors"
            >
              Games
            </button>
            {openMenu === 'games' && (
              <div className="absolute left-0 top-full mt-0.5 w-56 bg-[#531c23] border border-[#732630] shadow-xl py-1 z-50 text-[12px] text-[#c7d5e0]">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onClaimAll();
                    onNavigate({ view: 'library-home' });
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#732630] hover:text-white flex items-center gap-2"
                >
                  <Gift className="w-3.5 h-3.5 text-[#beee11]" />
                  Claim Holiday Bundle (100% Off)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigate({ view: 'library-home' });
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#732630] hover:text-white"
                >
                  View My Stocking
                </button>
              </div>
            )}
          </div>

          <span className="px-2 py-0.5 text-[#5e656f] cursor-default">Help</span>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-[#7a828c]">
          <span className="text-[#f4cc66]/80 font-medium">{siteConfig.saleBadge}</span>
          <span>•</span>
          <span>{siteConfig.studioName}</span>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="flex items-center justify-between px-3 md:px-4 h-12 gap-2">
        <div className="flex items-center gap-2 md:gap-4 min-w-0">
          {/* Mobile Library Drawer Button */}
          {isLibrary && onOpenMobileSidebar && (
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              className="md:hidden p-1.5 rounded bg-[#551c24] text-[#c7d5e0] hover:text-white"
              aria-label="Open Stocking sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          {/* Back / Forward Navigation Arrows */}
          <div className="hidden sm:flex items-center gap-0.5">
            <button
              type="button"
              onClick={onBack}
              disabled={!canGoBack}
              title="Back"
              className={`p-1.5 rounded transition-colors ${
                canGoBack
                  ? 'text-[#c7d5e0] hover:text-white hover:bg-[#5b1e26]'
                  : 'text-[#732630] cursor-default'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onForward}
              disabled={!canGoForward}
              title="Forward"
              className={`p-1.5 rounded transition-colors ${
                canGoForward
                  ? 'text-[#c7d5e0] hover:text-white hover:bg-[#5b1e26]'
                  : 'text-[#732630] cursor-default'
              }`}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Steam Tabs: STORE & LIBRARY */}
          <nav className="flex items-center gap-4 md:gap-6 h-12" aria-label="Primary Steam Navigation">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'store-home' })}
              className={`relative h-full flex items-center text-[13px] sm:text-[15px] md:text-[17px] font-bold tracking-[0.06em] uppercase transition-colors ${
                isStore
                  ? 'text-[#ffc83d] drop-shadow-[0_0_8px_rgba(255,200,61,0.35)]'
                  : 'text-[#dcdedf] hover:text-white'
              }`}
            >
              <span className="hidden sm:inline whitespace-pre">GIFT </span>SHOP
              {isStore && (
                <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#ffc83d] rounded-t" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'library-home' })}
              className={`relative h-full flex items-center gap-2 text-[13px] sm:text-[15px] md:text-[17px] font-bold tracking-[0.06em] uppercase transition-colors ${
                isLibrary
                  ? 'text-[#ffc83d] drop-shadow-[0_0_8px_rgba(255,200,61,0.35)]'
                  : 'text-[#dcdedf] hover:text-white'
              }`}
            >
              <span>STOCKING</span>
              <span
                className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-sm leading-none ${
                  claimedCount > 0
                    ? 'bg-[#732630] text-[#f4cc66]'
                    : 'bg-[#531c23] text-[#7a828c]'
                }`}
              >
                {claimedCount}/{totalCount}
              </span>
              {isLibrary && (
                <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#ffc83d] rounded-t" />
              )}
            </button>
          </nav>
        </div>

        {/* Right Controls: Snow Toggle, Gift Bell, Profile Pill */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Snowfall toggle */}
          <button
            type="button"
            onClick={onToggleSnow}
            title={snowEnabled ? 'Turn off snowfall' : 'Turn on snowfall'}
            className={`p-1.5 rounded transition-colors ${
              snowEnabled
                ? 'bg-[#6f252f] text-[#ffde8c] hover:bg-[#732630]'
                : 'bg-[#531c23] text-[#6e7782] hover:text-[#c7d5e0]'
            }`}
          >
            <Snowflake className="w-4 h-4" />
          </button>

          {/* Notification Bell (Holiday Gifts indicator) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotif((v) => !v)}
              title="Holiday Notifications"
              className={`relative p-1.5 rounded transition-colors ${
                unclaimedCount > 0
                  ? 'bg-[#4c6b22] text-[#beee11] hover:bg-[#5c8229]'
                  : 'bg-[#531c23] text-[#8f98a0] hover:text-white'
              }`}
            >
              <Bell className="w-4 h-4" />
              {unclaimedCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#beee11] text-[#3c1419] text-[10px] font-extrabold flex items-center justify-center">
                  {unclaimedCount}
                </span>
              )}
            </button>

            {showNotif && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-[#531c23] border border-[#732630] shadow-2xl rounded-sm p-3 z-50">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f4cc66] mb-2">
                  <Gift className="w-4 h-4 text-[#beee11]" />
                  Holiday Gift Notifications
                </div>
                {unclaimedCount > 0 ? (
                  <>
                    <p className="text-xs text-[#c7d5e0] leading-relaxed mb-3">
                      You have <strong className="text-white">{unclaimedCount}</strong> unclaimed
                      Winter Sale {unclaimedCount === 1 ? 'game' : 'games'} waiting at{' '}
                      <span className="text-[#beee11] font-semibold">100% OFF</span>!
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowNotif(false);
                          onClaimAll();
                          onNavigate({ view: 'library-home' });
                        }}
                        className="flex-1 py-1.5 px-2.5 rounded-sm text-xs font-semibold steam-btn-store-green"
                      >
                        Claim All Free
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowNotif(false);
                          onNavigate({ view: 'store-home' });
                        }}
                        className="py-1.5 px-2.5 rounded-sm text-xs bg-[#6a232d] text-[#c7d5e0] hover:bg-[#732630]"
                      >
                        Browse
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-[#c1b69d]">
                    You&apos;ve claimed every game in the Holiday Collection! Head to your Stocking
                    to install and play.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Profile Pill (Editable Friend Name) */}
          <div className="flex items-center bg-[#551c24] border border-[#732630] rounded-sm px-2 py-1 gap-2">
            <div className="w-6 h-6 rounded-sm bg-gradient-to-br from-[#e7be55] to-[#701a26] border border-[#e7be55] flex items-center justify-center shrink-0">
              <User className="w-3.5 h-3.5 text-[#d7f0ff]" />
            </div>

            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commitName();
                }}
                className="flex items-center gap-1"
              >
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onBlur={commitName}
                  autoFocus
                  maxLength={28}
                  className="w-24 sm:w-28 bg-[#361217] border border-[#f4cc66] text-white text-xs px-1.5 py-0.5 rounded-sm outline-none"
                />
                <button
                  type="submit"
                  className="text-[#beee11] hover:text-white"
                  aria-label="Save name"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setEditingName(true)}
                title="Click to personalize your display name"
                className="flex items-center gap-2 text-left group"
              >
                <div className="leading-tight">
                  <div className="text-[12px] font-semibold text-[#e7be55] group-hover:text-white transition-colors max-w-[110px] sm:max-w-[140px] truncate">
                    {profileName}
                  </div>
                  <div className="hidden sm:block text-[10px] text-[#8f98a0]">
                    {siteConfig.walletBalance}
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

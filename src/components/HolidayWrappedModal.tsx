import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Flame,
  Gamepad2,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  type CrossGameSnapshot,
  readCrossGameSnapshot,
} from '../data/achievements';
import type { PersistedSteamState } from '../types/steam';
import { formatPlaytime } from '../utils/format';

interface HolidayWrappedModalProps {
  open: boolean;
  state: PersistedSteamState;
  totalGames: number;
  onClose: () => void;
}

interface ArchetypeResult {
  name: string;
  title: string;
  loreQuote: string;
  accent: string;
  emoji: string;
}

function computeArchetype(
  snap: CrossGameSnapshot,
  state: PersistedSteamState,
): ArchetypeResult {
  const ashScore =
    (snap.ashfall.cluesCount * 15) +
    (snap.ashfall.fiend ? 40 : 0) +
    (snap.ashfall.bell ? 60 : 0) +
    ((snap.ashfall.level - 1) * 50) +
    (snap.ashfall.bestVigils * 25) +
    Math.min(40, Math.floor((state.playtimeSeconds['ashfall'] ?? 0) / 30));

  const cbScore =
    (snap.cloverbrook.dogsRescued * 18) +
    (snap.cloverbrook.bridgeRepaired ? 30 : 0) +
    (snap.cloverbrook.donatedCount * 12) +
    (snap.cloverbrook.heartEvents * 14) +
    (snap.cloverbrook.bakedCount * 10) +
    Math.min(40, Math.floor((state.playtimeSeconds['cloverbrook-pack'] ?? 0) / 30));

  const siScore =
    Math.min(40, Math.floor(snap.smush.bells / 150)) +
    (snap.smush.houseUpgraded ? 35 : 0) +
    (snap.smush.donations * 10) +
    (snap.smush.gachaSpinsToday * 12) +
    (snap.smush.visitedIslands * 14) +
    Math.min(40, Math.floor((state.playtimeSeconds['smush-island'] ?? 0) / 30));

  const scScore =
    Math.min(50, Math.floor(snap.sickleclaw.kills / 12)) +
    (snap.sickleclaw.evoCount * 22) +
    (snap.sickleclaw.won ? 60 : 0) +
    Math.min(35, Math.floor(snap.sickleclaw.bestTime / 15)) +
    Math.min(40, Math.floor((state.playtimeSeconds['sickleclaw'] ?? 0) / 30));

  const gamesPlayedCount = [
    snap.ashfall.hasSave,
    snap.cloverbrook.hasSave,
    snap.smush.hasSave,
    snap.sickleclaw.hasSave,
  ].filter(Boolean).length;

  const achCount = state.unlockedAchievements.length;

  if (gamesPlayedCount >= 3 && achCount >= 6) {
    return {
      name: 'The Wizard',
      title: 'Architect of Overnight Holiday Gifts',
      loreQuote:
        '"I\'ve never heard of these companies, but it is all my fault—now I can conduct business!"',
      accent: '#66c0f4',
      emoji: '🧙‍♂️',
    };
  }

  const maxScore = Math.max(ashScore, cbScore, siScore, scScore);
  if (maxScore === 0) {
    return {
      name: 'The Wizard',
      title: 'Freshly Unwrapped Raid Starter',
      loreQuote:
        '"Is today a chores day or a games day? Every day is gaming day."',
      accent: '#66c0f4',
      emoji: '🎁',
    };
  }

  if (scScore === maxScore || ashScore === maxScore) {
    if (ashScore >= scScore) {
      return {
        name: 'The Tinker',
        title: 'Road-Warrior Relic Hunter',
        loreQuote:
          '"Better than being trapped in Indiana! Asterisk Victory * still counts."',
        accent: '#e08b46',
        emoji: '🔧',
      };
    }
    return {
      name: 'The Tinker',
      title: 'Apex Velociraptor Boomerang Specialist',
      loreQuote:
        '"Sauropods with hair? I think not. Certified Noice!"',
      accent: '#e04836',
      emoji: '🦖',
    };
  }

  if (siScore === maxScore) {
    if (snap.smush.gachaSpinsToday >= 3 || snap.smush.donations >= 4 || achCount >= 4) {
      return {
        name: 'The Strategist',
        title: 'Most Popular in the Gaming Group',
        loreQuote:
          '"The graphics are unreal! Stop trying to dim my RGB light!!"',
        accent: '#ffd166',
        emoji: '✨',
      };
    }
    return {
      name: 'The Hex-Crafter',
      title: 'Master of Poking Wool & Felt Curios',
      loreQuote:
        '"Thank you for not poisoning the cookies this year. (You are welcome.)"',
      accent: '#c77dff',
      emoji: '🧶',
    };
  }

  return {
    name: 'The Squire',
    title: 'Loyal Pack Handler & Option 3 Diplomat',
    loreQuote:
      '"Option 3 (more formal): She did not say no—now let\'s go walk the pack!"',
    accent: '#8ed629',
    emoji: '🐕',
  };
}

// Ashfall saves the run number starting at 1, so run 1 is "NG" and run 2 is "NG+1".
function formatAshfallCycle(level: number): string {
  return level > 1 ? `NG+${level - 1}` : 'NG';
}

// The page address without its query string or hash, so a personal ?for= name is not shared.
function getShareUrl(): string {
  return `${window.location.origin}${window.location.pathname}`;
}

export const HolidayWrappedModal: React.FC<HolidayWrappedModalProps> = ({
  open,
  state,
  totalGames,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const snapshot = useMemo(
    () => (open ? readCrossGameSnapshot() : readCrossGameSnapshot()),
    [open, state.unlockedAchievements.length, state.playtimeSeconds],
  );

  const archetype = useMemo(
    () => computeArchetype(snapshot, state),
    [snapshot, state],
  );

  const totalPlaytimeSec = useMemo(
    () =>
      Object.values(state.playtimeSeconds).reduce((sum, sec) => sum + (sec || 0), 0),
    [state.playtimeSeconds],
  );

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const unlockedCount = state.unlockedAchievements.length;
  const totalAch = ACHIEVEMENTS.length;

  const buildDiscordMarkdown = () => {
    const lines = [
      `🎄 **2026 HOLIDAY WRAPPED — ${state.profileName}** 🎄`,
      `**Archetype:** ${archetype.emoji} **${archetype.name}** — *${archetype.title}*`,
      `> ${archetype.loreQuote}`,
      `🏆 **Trophies:** ${unlockedCount}/${totalAch} | 🎁 **Library:** ${state.claimedSlugs.length}/${totalGames} | ⏱️ **Launcher Time:** ${formatPlaytime(totalPlaytimeSec)}`,
      ``,
      `🔥 **Ashfall:** ${formatAshfallCycle(snapshot.ashfall.level)} · Clues ${snapshot.ashfall.cluesCount}/3 · Fiend ${snapshot.ashfall.fiend ? 'Slain' : 'Unbroken'} · Vigils ${snapshot.ashfall.bestVigils}`,
      `🐾 **Cloverbrook Pack:** ${snapshot.cloverbrook.dogsRescued} Dogs Rescued · Museum ${snapshot.cloverbrook.donatedCount} · Bridge ${snapshot.cloverbrook.bridgeRepaired ? 'Repaired' : 'Out'}`,
      `🧶 **Smush Island:** ${snapshot.smush.bells.toLocaleString()} Bells · Museum ${snapshot.smush.donations} · Islands ${snapshot.smush.visitedIslands}`,
      `🦖 **Sickleclaw:** ${snapshot.sickleclaw.kills.toLocaleString()} Kills · Best ${snapshot.sickleclaw.bestTime}s · ${snapshot.sickleclaw.evoCount} Evos`,
      ``,
      `*Certified Noice · Christmas 2026 Gaming Group Collection*`,
      `🎁 **Open the card:** ${getShareUrl()}`,
    ];
    return lines.join('\n');
  };

  const handleCopyDiscord = async () => {
    const text = buildDiscordMarkdown();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 1200, 675);
    bg.addColorStop(0, '#0c1826');
    bg.addColorStop(0.5, '#172b40');
    bg.addColorStop(1, '#11221d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 675);

    // Border frame
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 1152, 627);

    ctx.strokeStyle = 'rgba(102, 192, 244, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 1128, 603);

    // Header badge
    ctx.fillStyle = '#beee11';
    ctx.font = 'bold 20px "Segoe UI", sans-serif';
    ctx.fillText('NOT-REALLY-STEAM WINTER SALE 2026 · GAMING GROUP WRAPPED', 64, 86);

    // Recipient + Archetype
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px "Segoe UI", sans-serif';
    ctx.fillText(`${state.profileName}'s Holiday Wrapped`, 64, 146);

    ctx.fillStyle = archetype.accent;
    ctx.font = 'bold 30px "Segoe UI", sans-serif';
    ctx.fillText(`${archetype.name} — ${archetype.title}`, 64, 194);

    ctx.fillStyle = '#c7d5e0';
    ctx.font = 'italic 20px "Segoe UI", sans-serif';
    ctx.fillText(archetype.loreQuote.slice(0, 96), 64, 232);

    // Top summary pills
    const pills = [
      `TROPHIES: ${unlockedCount} / ${totalAch}`,
      `CLAIMED: ${state.claimedSlugs.length} / ${totalGames}`,
      `PLAYTIME: ${formatPlaytime(totalPlaytimeSec)}`,
    ];
    pills.forEach((label, idx) => {
      const x = 64 + idx * 365;
      ctx.fillStyle = 'rgba(15, 25, 36, 0.85)';
      ctx.fillRect(x, 264, 340, 56);
      ctx.strokeStyle = '#3a688d';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, 264, 340, 56);
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 22px "Segoe UI", sans-serif';
      ctx.fillText(label, x + 22, 300);
    });

    // 4 Game Stat Boxes
    const cards = [
      {
        title: 'Ashfall: St. Jude Parish',
        color: '#e08b46',
        line1: `${formatAshfallCycle(snapshot.ashfall.level)} · Clues ${snapshot.ashfall.cluesCount}/3`,
        line2: `Ash Fiend: ${snapshot.ashfall.fiend ? 'Slain' : 'Unbroken'} · Vigils: ${snapshot.ashfall.bestVigils}`,
      },
      {
        title: 'Cloverbrook Pack',
        color: '#8ed629',
        line1: `${snapshot.cloverbrook.dogsRescued} Dogs Rescued · Museum: ${snapshot.cloverbrook.donatedCount}`,
        line2: `Suspicion Bridge: ${snapshot.cloverbrook.bridgeRepaired ? 'Repaired' : 'Out'}`,
      },
      {
        title: 'Smush Island',
        color: '#f4a261',
        line1: `${snapshot.smush.bells.toLocaleString()} Bells · Museum: ${snapshot.smush.donations}`,
        line2: `Islands Visited: ${snapshot.smush.visitedIslands} · Gacha Today: ${snapshot.smush.gachaSpinsToday}/5`,
      },
      {
        title: 'Sickleclaw',
        color: '#e04836',
        line1: `${snapshot.sickleclaw.kills.toLocaleString()} Kills · Evolutions: ${snapshot.sickleclaw.evoCount}`,
        line2: `Best Run: ${snapshot.sickleclaw.bestTime}s · Best Level: ${snapshot.sickleclaw.bestLevel}`,
      },
    ];

    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 64 + col * 546;
      const y = 348 + row * 124;
      ctx.fillStyle = 'rgba(13, 21, 30, 0.9)';
      ctx.fillRect(x, y, 526, 106);
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 526, 106);

      ctx.fillStyle = c.color;
      ctx.font = 'bold 22px "Segoe UI", sans-serif';
      ctx.fillText(c.title, x + 20, y + 34);

      ctx.fillStyle = '#ffffff';
      ctx.font = '18px "Segoe UI", sans-serif';
      ctx.fillText(c.line1, x + 20, y + 64);

      ctx.fillStyle = '#9eb6ca';
      ctx.font = '17px "Segoe UI", sans-serif';
      ctx.fillText(c.line2, x + 20, y + 90);
    });

    ctx.fillStyle = '#8fa8be';
    ctx.font = '16px "Segoe UI", sans-serif';
    ctx.fillText(
      'Christmas 2026 Gaming Group Showcase · Certified Noice',
      64,
      622,
    );

    const link = document.createElement('a');
    link.download = '2026-holiday-wrapped.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-[55] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wrapped-modal-title"
        className="w-full max-w-2xl bg-gradient-to-b from-[#162436] via-[#18222e] to-[#121922] border border-[#ffd166]/60 rounded-sm shadow-[0_24px_70px_rgba(0,0,0,0.85)] overflow-hidden text-[#c7d5e0] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Festive Header */}
        <div className="bg-gradient-to-r from-[#1f3b54] via-[#274c3c] to-[#1f3b54] border-b border-[#ffd166]/35 px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#ffd166]" />
            <div>
              <div className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#beee11]">
                Not-Really-Steam Winter Sale 2026 · Personal Recap
              </div>
              <h2
                id="wrapped-modal-title"
                className="text-lg sm:text-xl font-black text-white leading-tight"
              >
                {state.profileName}&apos;s 2026 Holiday Wrapped
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Holiday Wrapped"
            className="p-1.5 rounded bg-black/30 hover:bg-black/50 text-[#c7d5e0] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Archetype Showcase */}
          <div className="bg-[#0f1822] border border-[#2c445c] rounded-sm p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div
              className="w-14 h-14 rounded-sm flex items-center justify-center text-3xl shrink-0 border"
              style={{
                borderColor: archetype.accent,
                backgroundColor: 'rgba(255,255,255,0.04)',
              }}
            >
              <span aria-hidden="true">{archetype.emoji}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div
                className="text-[11px] font-extrabold uppercase tracking-[0.14em]"
                style={{ color: archetype.accent }}
              >
                Your Gaming Group Archetype · {archetype.name}
              </div>
              <div className="text-lg font-bold text-white mt-0.5">
                {archetype.title}
              </div>
              <p className="mt-1 text-xs italic text-[#9eb6ca] leading-relaxed">
                {archetype.loreQuote}
              </p>
            </div>
          </div>

          {/* Summary Bar */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-[#121c27] border border-[#26384c] rounded-sm p-3">
              <div className="text-[10.5px] uppercase tracking-wider text-[#7f96ab] font-bold flex items-center justify-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-[#ffd166]" />
                Trophies
              </div>
              <div className="text-lg font-black text-white mt-0.5">
                {unlockedCount} / {totalAch}
              </div>
            </div>
            <div className="bg-[#121c27] border border-[#26384c] rounded-sm p-3">
              <div className="text-[10.5px] uppercase tracking-wider text-[#7f96ab] font-bold flex items-center justify-center gap-1">
                <Gamepad2 className="w-3.5 h-3.5 text-[#66c0f4]" />
                Claimed
              </div>
              <div className="text-lg font-black text-white mt-0.5">
                {state.claimedSlugs.length} / {totalGames}
              </div>
            </div>
            <div className="bg-[#121c27] border border-[#26384c] rounded-sm p-3">
              <div className="text-[10.5px] uppercase tracking-wider text-[#7f96ab] font-bold flex items-center justify-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#beee11]" />
                Play Time
              </div>
              <div className="text-lg font-black text-white mt-0.5">
                {formatPlaytime(totalPlaytimeSec)}
              </div>
            </div>
          </div>

          {/* 4-Game Cross-Save Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-[#141d28] border border-[#e08b46]/45 rounded-sm p-3.5">
              <div className="font-bold text-[#e08b46]">Ashfall: St. Jude Parish</div>
              <div className="mt-1 text-[#d7e5f2]">
                Cycle {formatAshfallCycle(snapshot.ashfall.level)} · Clues {snapshot.ashfall.cluesCount}/3 ·{' '}
                {snapshot.ashfall.fiend ? 'Ash Fiend Slain' : 'Ash Fiend Active'}
              </div>
              <div className="text-[11px] text-[#8ba0b4] mt-0.5">
                Practice Vigils Cleared: {snapshot.ashfall.bestVigils}
                {snapshot.ashfall.bestTimeSeconds
                  ? ` (Best ${Math.round(snapshot.ashfall.bestTimeSeconds)}s)`
                  : ''}
              </div>
            </div>

            <div className="bg-[#141d28] border border-[#8ed629]/45 rounded-sm p-3.5">
              <div className="font-bold text-[#8ed629]">Cloverbrook Pack</div>
              <div className="mt-1 text-[#d7e5f2]">
                {snapshot.cloverbrook.dogsRescued} Dogs Rescued · Museum{' '}
                {snapshot.cloverbrook.donatedCount}
              </div>
              <div className="text-[11px] text-[#8ba0b4] mt-0.5">
                Suspicion Bridge:{' '}
                {snapshot.cloverbrook.bridgeRepaired ? 'Repaired' : 'Awaiting Repair'} ·
                Heart Events: {snapshot.cloverbrook.heartEvents}
              </div>
            </div>

            <div className="bg-[#141d28] border border-[#f4a261]/45 rounded-sm p-3.5">
              <div className="font-bold text-[#f4a261]">Smush Island</div>
              <div className="mt-1 text-[#d7e5f2]">
                {snapshot.smush.bells.toLocaleString()} Bells · Museum{' '}
                {snapshot.smush.donations}
              </div>
              <div className="text-[11px] text-[#8ba0b4] mt-0.5">
                Islands Visited: {snapshot.smush.visitedIslands} · Gacha Spins Today:{' '}
                {snapshot.smush.gachaSpinsToday}/5
              </div>
            </div>

            <div className="bg-[#141d28] border border-[#e04836]/45 rounded-sm p-3.5">
              <div className="font-bold text-[#e04836]">Sickleclaw</div>
              <div className="mt-1 text-[#d7e5f2]">
                {snapshot.sickleclaw.kills.toLocaleString()} Total Kills ·{' '}
                {snapshot.sickleclaw.evoCount} Evolutions
              </div>
              <div className="text-[11px] text-[#8ba0b4] mt-0.5">
                Best Run: {snapshot.sickleclaw.bestTime}s · Best Level:{' '}
                {snapshot.sickleclaw.bestLevel}
              </div>
            </div>
          </div>

          {/* 1-Click Share Actions */}
          <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleCopyDiscord}
              className="px-4 py-2 rounded-sm text-xs font-bold bg-[#5865F2] hover:bg-[#4752C4] text-white flex items-center gap-2 cursor-pointer shadow"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#beee11]" />
                  <span>Copied for Discord!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy for Discord</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              className="px-4 py-2 rounded-sm text-xs font-bold steam-btn-store-green flex items-center gap-2 cursor-pointer shadow"
            >
              <Download className="w-4 h-4 text-[#beee11]" />
              <span>Download PNG Card</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

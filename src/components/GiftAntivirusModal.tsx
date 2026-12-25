import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Gift, ShieldAlert, Sparkles, Terminal, X } from 'lucide-react';
import { playUnwrapChime } from '../utils/achievementAudio';

interface GiftAntivirusModalProps {
  open: boolean;
  totalGames: number;
  profileName: string;
  onCancel: () => void;
  onCompleteClaim: () => void;
}

interface ConfettiPiece {
  id: number;
  left: string;
  color: string;
  delay: string;
  dx: string;
  dy: string;
  rot: string;
}

export const GiftAntivirusModal: React.FC<GiftAntivirusModalProps> = ({
  open,
  totalGames,
  profileName,
  onCancel,
  onCompleteClaim,
}) => {
  const [stage, setStage] = useState<'scan' | 'unwrap'>('scan');

  const confetti = useMemo<ConfettiPiece[]>(() => {
    const colors = ['#beee11', '#ffd166', '#66c0f4', '#ff5d6c', '#4ce0b3', '#ffffff'];
    return Array.from({ length: 28 }, (_, i) => {
      const angle = (i / 28) * Math.PI * 2;
      const dist = 90 + ((i * 37) % 120);
      return {
        id: i,
        left: `${50 + Math.cos(angle) * 14}%`,
        color: colors[i % colors.length],
        delay: `${(i % 5) * 45}ms`,
        dx: `${Math.round(Math.cos(angle) * dist)}px`,
        dy: `${Math.round(Math.sin(angle) * dist - 30)}px`,
        rot: `${(i * 47) % 360}deg`,
      };
    });
  }, []);

  useEffect(() => {
    if (open) {
      setStage('scan');
    }
  }, [open]);

  useEffect(() => {
    if (!open || stage !== 'scan') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, stage, onCancel]);

  useEffect(() => {
    if (!open || stage !== 'unwrap') return;
    playUnwrapChime();
    const timer = window.setTimeout(() => {
      onCompleteClaim();
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [open, stage, onCompleteClaim]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[55] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => {
        if (stage === 'scan') onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gift-av-title"
        className="relative w-full max-w-lg bg-[#18202c] border border-[#3e5268] rounded-sm shadow-[0_20px_60px_rgba(0,0,0,0.85)] overflow-hidden text-[#c7d5e0]"
        onClick={(e) => e.stopPropagation()}
      >
        {stage === 'scan' ? (
          <>
            {/* Faux Windows Defender / Antivirus Header */}
            <div className="bg-gradient-to-r from-[#571d24] via-[#76252f] to-[#47181e] border-b border-[#ff6b6b]/35 px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldAlert className="w-5 h-5 text-[#ffd166] shrink-0" />
                <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#ffe8b3] truncate">
                  Holiday Security Guard · Quarantine Alert
                </span>
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Close security modal"
                className="p-1 text-[#f3b6bc] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-sm bg-[#3a2026] border border-[#ff6b6b]/40 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-[#ff7b7b]" />
                </div>
                <div>
                  <h2
                    id="gift-av-title"
                    className="text-base sm:text-lg font-bold text-white leading-snug"
                  >
                    Overnight Gift Executable Detected — Suspiciously AI-Assisted
                  </h2>
                  <p className="mt-1 text-xs text-[#9cb4c9]">
                    Recipient: <strong className="text-[#ffd166]">{profileName}</strong> ·
                    Payload: {totalGames} Free Holiday Games (`-100%` discount)
                  </p>
                </div>
              </div>

              <div className="bg-[#10161e] border border-[#263445] rounded-sm p-3.5 font-mono text-[11.5px] space-y-1.5 text-[#a9c2d6]">
                <div className="flex items-center gap-2 text-[#66c0f4]">
                  <Terminal className="w-3.5 h-3.5 shrink-0" />
                  <span>&gt; Checking chores status before raid start...</span>
                </div>
                <div className="text-[#beee11] pl-5">
                  ✓ Your real Steam account: NOT TOUCHED (this is a parody)
                </div>
                <div className="text-[#beee11] pl-5">
                  ✓ Chores status: DEFERRED (Official Games Day Verified)
                </div>
                <div className="pl-5 text-[#d7e6f4]">
                  ✓ Diplomacy scan: &ldquo;On the Verge of Being Friends&rdquo;
                </div>
                <div className="pl-5 text-[#ffd166]">
                  ! Cookie toxicity: 0% (Thank you for not poisoning the cookies this year)
                </div>
                <div className="pl-5 text-[#8ea5b8]">
                  ! Origin note: I&apos;ve never heard of these companies, but it is all my fault.
                </div>
              </div>

              <p className="text-xs text-[#b5c7d8] leading-relaxed">
                Warning: Running this bundle may cause sudden bouts of{' '}
                <span className="text-[#beee11] font-semibold">Noice!</span>, unscheduled
                dog-walk BRBs, and conducting official Christmas business.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-4 py-2 rounded-sm text-xs bg-[#26313e] hover:bg-[#324152] text-[#c7d5e0] hover:text-white cursor-pointer"
                >
                  Wait, Checking With My Partner
                </button>
                <button
                  type="button"
                  onClick={() => setStage('unwrap')}
                  className="px-4 py-2.5 rounded-sm text-xs sm:text-sm font-bold steam-btn-store-green flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <Gift className="w-4 h-4 text-[#beee11]" />
                  That&apos;s Exactly What a Traitor Would Say
                </button>
              </div>
            </div>
          </>
        ) : (
          /* 1.2s Gift Unwrap Shimmer + Confetti Celebration */
          <div className="relative p-8 sm:p-10 text-center overflow-hidden bg-gradient-to-b from-[#17283b] via-[#1c3329] to-[#162230]">
            <style>{`
              @keyframes giftConfettiBurst {
                0% { transform: translate(0, 0) rotate(0deg) scale(0.9); opacity: 1; }
                75% { opacity: 1; }
                100% { transform: translate(var(--confetti-dx, 60px), var(--confetti-dy, -80px)) rotate(var(--confetti-rot, 240deg)) scale(0.7); opacity: 0; }
              }
              @keyframes giftUnwrapPulse {
                0%, 100% { transform: scale(1); filter: brightness(1); }
                50% { transform: scale(1.08); filter: brightness(1.22); }
              }
              .gift-confetti-piece {
                position: absolute;
                width: 8px;
                height: 8px;
                border-radius: 2px;
                animation: giftConfettiBurst 1.15s cubic-bezier(0.16, 1, 0.3, 1) forwards;
              }
              .gift-unwrap-pulse {
                animation: giftUnwrapPulse 0.6s ease-in-out infinite;
              }
              @media (prefers-reduced-motion: reduce) {
                .gift-confetti-piece, .gift-unwrap-pulse { animation: none !important; }
              }
            `}</style>
            {/* Confetti burst */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {confetti.map((c) => (
                <span
                  key={c.id}
                  className="gift-confetti-piece"
                  style={
                    {
                      left: c.left,
                      top: '48%',
                      backgroundColor: c.color,
                      animationDelay: c.delay,
                      '--confetti-dx': c.dx,
                      '--confetti-dy': c.dy,
                      '--confetti-rot': c.rot,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>

            <div className="relative z-10 flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#beee11]/25 to-[#ffd166]/25 border-2 border-[#ffd166] flex items-center justify-center shadow-[0_0_32px_rgba(255,209,102,0.5)] gift-unwrap-pulse">
                <Gift className="w-10 h-10 text-[#ffd166]" />
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#4c6b22] border border-[#beee11]/60 text-[#beee11] text-xs font-extrabold uppercase tracking-[0.16em]">
                <Sparkles className="w-3.5 h-3.5" />
                Noice! Unwrapping Bundle...
              </div>
              <h3 className="mt-3 text-xl font-black text-white">
                Now You Can Conduct Business!
              </h3>
              <p className="mt-1 text-xs text-[#c7dff2]">
                Adding all {totalGames} Holiday Collection titles to {profileName}&apos;s Stocking...
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

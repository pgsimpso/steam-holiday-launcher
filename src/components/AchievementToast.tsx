import React from 'react';
import { Sparkles, Trophy, X } from 'lucide-react';
import type { AchievementDefinition } from '../data/achievements';

interface AchievementToastProps {
  achievement: AchievementDefinition | null;
  onDismiss: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({
  achievement,
  onDismiss,
}) => {
  if (!achievement) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-12 right-4 z-[60] w-[340px] max-w-[calc(100vw-2rem)] bg-gradient-to-r from-[#1a3228] via-[#203f33] to-[#182e25] border border-[#ffd166]/70 shadow-[0_12px_34px_rgba(0,0,0,0.75)] rounded-sm p-3.5 flex items-start gap-3 text-white"
    >
      <div className="w-11 h-11 rounded-sm bg-gradient-to-br from-[#3c5722] to-[#233616] border border-[#beee11]/60 flex items-center justify-center text-xl shrink-0 shadow-inner">
        <span aria-hidden="true">{achievement.badgeEmoji}</span>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#beee11]">
            <Trophy className="w-3 h-3 text-[#ffd166]" />
            Achievement Unlocked
          </span>
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[2px] bg-[#ffd166]/20 border border-[#ffd166]/45 text-[9.5px] font-extrabold uppercase tracking-wider text-[#ffd166]">
            <Sparkles className="w-2.5 h-2.5" />
            Noice!
          </span>
        </div>

        <div className="mt-1 text-sm font-bold text-white leading-tight truncate">
          {achievement.title}
        </div>
        <div className="mt-0.5 text-[11px] text-[#cdc4b0] line-clamp-2 leading-snug">
          {achievement.scopeLabel} · {achievement.description}
        </div>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss achievement notification"
        className="p-0.5 text-[#7c92a6] hover:text-white transition-colors shrink-0 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

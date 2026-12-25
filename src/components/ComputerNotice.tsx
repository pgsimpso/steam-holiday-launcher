import React from 'react';
import { Monitor } from 'lucide-react';
import { useIsTouchVisitor } from '../hooks/useIsTouchVisitor';
import type { GameManifest } from '../types/steam';

interface ComputerNoticeProps {
  game: GameManifest;
  className?: string;
}

/** Tells phone and tablet visitors that a game has no touch movement. */
export const ComputerNotice: React.FC<ComputerNoticeProps> = ({ game, className = '' }) => {
  const isTouchVisitor = useIsTouchVisitor();
  if (!game.needsComputer || !isTouchVisitor) return null;

  return (
    <div
      role="note"
      className={`flex items-start gap-3 rounded-sm border border-[#d4a533]/60 bg-[#3b3421] px-3.5 py-3 ${className}`}
    >
      <Monitor className="w-5 h-5 mt-0.5 text-[#ffd166] shrink-0" />
      <div className="text-[13px] leading-snug text-[#e3dcc8]">
        <div className="font-semibold text-[#ffd166]">Best on a computer</div>
        <p className="mt-0.5">
          {game.title} has no touch controls for moving around. Open this page on a computer
          to play with a keyboard or controller.
        </p>
      </div>
    </div>
  );
};

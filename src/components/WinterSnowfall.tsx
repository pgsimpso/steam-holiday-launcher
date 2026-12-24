import React, { useEffect, useMemo, useState } from 'react';

interface WinterSnowfallProps {
  enabled: boolean;
}

interface Flake {
  id: number;
  leftPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  opacity: number;
}

export const WinterSnowfall: React.FC<WinterSnowfallProps> = ({ enabled }) => {
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const flakes = useMemo<Flake[]>(() => {
    // Deterministic pseudo-random flake distribution for zero layout jitter
    return Array.from({ length: 38 }, (_, i) => {
      const seed = (i * 9301 + 49297) % 233280;
      const rand1 = seed / 233280;
      const rand2 = ((i * 4253 + 17389) % 233280) / 233280;
      const rand3 = ((i * 7919 + 31415) % 233280) / 233280;
      return {
        id: i,
        leftPercent: Number((rand1 * 100).toFixed(2)),
        sizePx: Math.round(3 + rand2 * 4.5),
        durationSec: Number((10 + rand3 * 14).toFixed(1)),
        delaySec: Number((-rand2 * 18).toFixed(1)),
        driftPx: Math.round((rand3 - 0.5) * 85),
        opacity: Number((0.24 + rand1 * 0.42).toFixed(2)),
      };
    });
  }, []);

  if (!enabled || reducedMotion) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
      aria-hidden="true"
    >
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={
            {
              left: `${f.leftPercent}%`,
              width: `${f.sizePx}px`,
              height: `${f.sizePx}px`,
              animationDuration: `${f.durationSec}s`,
              animationDelay: `${f.delaySec}s`,
              '--flake-drift': `${f.driftPx}px`,
              '--flake-opacity': f.opacity,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};

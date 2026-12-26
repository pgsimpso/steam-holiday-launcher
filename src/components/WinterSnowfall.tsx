import React, { useEffect, useRef, useState } from 'react';

interface WinterSnowfallProps {
  enabled: boolean;
}

interface Flake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  depth: number; // 0 = far background, 1 = near foreground
  alpha: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  swayFreq2: number;
  rotation: number;
  rotSpeed: number;
  tumblePhase: number;
  tumbleSpeed: number;
  spriteIdx: number; // 0: far powder, 1: soft snow clump, 2: foreground bokeh, 3-4: gossamer crystals
}

/** Pre-bake soft powder, organic snow-clump tufts, bokeh, and gossamer 6-arm crystals once */
function buildSnowSprites(): HTMLCanvasElement[] {
  const sprites: HTMLCanvasElement[] = [];

  // 0: Cool pale distant powder speck
  {
    const size = 16;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (ctx) {
      const r = size / 2;
      const g = ctx.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, 'rgba(224,240,255,0.95)');
      g.addColorStop(0.42, 'rgba(205,228,248,0.45)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(r, r, r, 0, Math.PI * 2);
      ctx.fill();
    }
    sprites.push(c);
  }

  // 1: Organic slightly-irregular mid-layer snow clump (natural cottony aggregate of snow grains)
  {
    const size = 28;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (ctx) {
      const lobes = [
        { x: 14, y: 14, r: 9.5, a: 0.9 },
        { x: 11.2, y: 12.2, r: 6.5, a: 0.72 },
        { x: 16.8, y: 15.2, r: 6.8, a: 0.68 },
        { x: 15.2, y: 11.0, r: 5.2, a: 0.6 },
        { x: 12.0, y: 16.6, r: 5.5, a: 0.55 },
      ];
      for (const l of lobes) {
        const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
        g.addColorStop(0, `rgba(255,255,255,${l.a})`);
        g.addColorStop(0.55, `rgba(232,245,255,${l.a * 0.42})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    sprites.push(c);
  }

  // 2: Soft out-of-focus foreground depth-of-field bokeh snow puff
  {
    const size = 40;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (ctx) {
      const r = size / 2;
      const g = ctx.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, 'rgba(255,253,250,0.82)');
      g.addColorStop(0.38, 'rgba(235,246,255,0.36)');
      g.addColorStop(0.72, 'rgba(218,238,255,0.11)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(r, r, r, 0, Math.PI * 2);
      ctx.fill();
    }
    sprites.push(c);
  }

  // 3 & 4: Gossamer 6-point crystalline snowflakes (soft icy bloom + fine dendritic branches)
  for (let variant = 0; variant < 2; variant++) {
    const size = 40;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (ctx) {
      const cx = size / 2;
      const cy = size / 2;
      const armLen = variant === 0 ? 14 : 12;

      // Soft icy glow halo so crystal blends atmospherically rather than looking like flat clip art
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, size / 2);
      halo.addColorStop(0, 'rgba(255,255,255,0.52)');
      halo.addColorStop(0.45, 'rgba(225,244,255,0.2)');
      halo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, size, size);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(244,251,255,0.78)';
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.lineWidth = variant === 0 ? 1.15 : 1.3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -armLen);
        ctx.stroke();

        // Fine crystalline chevrons
        ctx.lineWidth = 0.9;
        const b1 = armLen * 0.54;
        const b2 = armLen * 0.8;
        ctx.beginPath();
        ctx.moveTo(0, -b1);
        ctx.lineTo(-3.4, -b1 - 2.6);
        ctx.moveTo(0, -b1);
        ctx.lineTo(3.4, -b1 - 2.6);
        if (variant === 0) {
          ctx.moveTo(0, -b2);
          ctx.lineTo(-2.1, -b2 - 1.8);
          ctx.moveTo(0, -b2);
          ctx.lineTo(2.1, -b2 - 1.8);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    sprites.push(c);
  }

  return sprites;
}

function createFlake(width: number, height: number, spawnAtTop = false): Flake {
  // Stratified 3-layer atmospheric depth: 50% fine distant powder, 36% cottony mid-snow, 14% soft near bokeh/crystals
  const tier = Math.random();
  let depth: number;
  let size: number;
  let vy: number;
  let alpha: number;
  let spriteIdx: number;

  if (tier < 0.5) {
    depth = 0.08 + Math.random() * 0.26;
    size = 2.6 + Math.random() * 2.8;
    vy = 14 + Math.random() * 17;
    alpha = 0.2 + Math.random() * 0.24;
    spriteIdx = 0;
  } else if (tier < 0.86) {
    depth = 0.38 + Math.random() * 0.32;
    size = 6.2 + Math.random() * 5.2;
    vy = 30 + Math.random() * 26;
    alpha = 0.4 + Math.random() * 0.32;
    spriteIdx = Math.random() < 0.22 ? 3 : 1;
  } else {
    depth = 0.74 + Math.random() * 0.26;
    size = 11.5 + Math.random() * 9.5;
    vy = 54 + Math.random() * 36;
    alpha = 0.36 + Math.random() * 0.32;
    spriteIdx = Math.random() < 0.32 ? (Math.random() < 0.5 ? 3 : 4) : 2;
  }

  return {
    x: Math.random() * (width + 120) - 60,
    y: spawnAtTop ? -size - Math.random() * 48 : Math.random() * height,
    vx: 0,
    vy,
    size,
    depth,
    alpha,
    swayAmp: 11 + (1 - depth * 0.45) * 26 + Math.random() * 15,
    swayFreq: 0.42 + Math.random() * 0.85,
    swayFreq2: 1.05 + Math.random() * 1.15,
    swayPhase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * (spriteIdx >= 3 ? 1.1 : 0.45),
    tumblePhase: Math.random() * Math.PI * 2,
    tumbleSpeed: 0.8 + Math.random() * 1.5,
    spriteIdx,
  };
}

export const WinterSnowfall: React.FC<WinterSnowfallProps> = ({ enabled }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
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

  useEffect(() => {
    if (!enabled || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const sprites = buildSnowSprites();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Scale density cleanly with screen area (~75 on mobile, ~165 on desktop)
    const count = Math.max(70, Math.min(165, Math.round((width * height) / 9600)));
    const flakes: Flake[] = Array.from({ length: count }, () =>
      createFlake(width, height, false),
    );

    // Subtle pointer air current (flakes gently swirl around cursor movement)
    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
    const onPointerMove = (e: PointerEvent) => {
      if (pointer.active) {
        pointer.vx = Math.max(-40, Math.min(40, (e.clientX - pointer.x) * 0.45));
        pointer.vy = Math.max(-40, Math.min(40, (e.clientY - pointer.y) * 0.35));
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;
    let lastTime = performance.now();
    let simTime = 0;
    let paused = document.hidden;

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) lastTime = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (paused) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      simTime += dt;

      // Decay cursor breeze smoothly
      pointer.vx *= 0.9;
      pointer.vy *= 0.9;

      // Rolling organic winter wind gust (slow multi-harmonic swell + light breeze)
      const windGust =
        Math.sin(simTime * 0.24) * 18 +
        Math.sin(simTime * 0.61 + 1.4) * 9 +
        Math.cos(simTime * 0.11) * 10;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];

        // Individual fluttering turbulence (two-frequency horizontal leaf/snow flutter)
        const flutter =
          Math.sin(simTime * f.swayFreq + f.swayPhase) * f.swayAmp +
          Math.sin(simTime * f.swayFreq2 + f.swayPhase * 1.7) * (f.swayAmp * 0.32);

        // Lighter distant powder drifts more evenly with gusts; foreground feels deeper parallax
        const targetVx = windGust * (0.45 + f.depth * 0.75) + flutter;
        f.vx += (targetVx - f.vx) * Math.min(1, dt * 2.8);

        // Subtle air eddy near cursor on mid/near flakes
        if (pointer.active && f.depth > 0.35) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 14400 && distSq > 4) {
            const dist = Math.sqrt(distSq);
            const influence = (1 - dist / 120) * f.depth;
            f.vx += (pointer.vx * 1.8 + (dx / dist) * 28) * influence * dt * 6;
            f.y += (pointer.vy * 0.8 + (dy / dist) * 14) * influence * dt * 3;
          }
        }

        // Slight vertical buoyancy variation so flakes gently lift on strong gusts
        const verticalBreath = 1 + Math.sin(simTime * f.swayFreq * 0.9 + f.swayPhase) * 0.14;
        f.x += f.vx * dt;
        f.y += f.vy * verticalBreath * dt;
        f.rotation += f.rotSpeed * dt;
        f.tumblePhase += f.tumbleSpeed * dt;

        // Seamless horizontal & vertical wrapping
        const pad = f.size + 24;
        if (f.y > height + pad) {
          const fresh = createFlake(width, height, true);
          flakes[i] = fresh;
          continue;
        }
        if (f.x > width + pad) f.x = -pad;
        else if (f.x < -pad) f.x = width + pad;

        // Soft top/bottom atmospheric edge fade so flakes never pop abruptly
        const topFade = Math.min(1, Math.max(0, (f.y + 12) / 36));
        const bottomFade = Math.min(1, Math.max(0, (height - f.y + 12) / 48));
        const edgeFade = topFade * bottomFade;
        if (edgeFade <= 0.01) continue;

        const sprite = sprites[f.spriteIdx];
        const half = f.size / 2;
        ctx.globalAlpha = f.alpha * edgeFade;

        if (f.spriteIdx >= 3) {
          // Delicate 3D tumbling foreshortening as ice crystals flutter in the breeze
          const tumbleScale = 0.55 + 0.45 * Math.abs(Math.cos(f.tumblePhase));
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rotation);
          ctx.scale(1, tumbleScale);
          ctx.drawImage(sprite, -half, -half, f.size, f.size);
          ctx.restore();
        } else if (f.spriteIdx === 1) {
          // Organic rotating snow clumps
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rotation);
          ctx.drawImage(sprite, -half, -half, f.size, f.size);
          ctx.restore();
        } else if (f.spriteIdx === 2) {
          // Subtle velocity-aligned motion elongation on fast foreground bokeh
          const tilt = Math.atan2(f.vx, f.vy) * 0.35;
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(-tilt);
          ctx.scale(0.92, 1.14);
          ctx.drawImage(sprite, -half, -half, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(sprite, f.x - half, f.y - half, f.size, f.size);
        }
      }

      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled, reducedMotion]);

  if (!enabled || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-20"
    />
  );
};

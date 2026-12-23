import React, { useRef, useState } from 'react';
import { personal } from '../../data/personal';
import { useReducedMotion } from '../../lib/hooks';

interface CreatorPortraitProps {
  variant?: 'hero' | 'about';
  className?: string;
}

/**
 * Renders Dileep Prasad Deo's exact original photograph (`public/images/profile.jpg`)
 * with ZERO facial edits, filters, AI enhancements, overlays, or distortions.
 * All futuristic styling (animated cyan & violet orbital rings, HUD corners,
 * glowing border, glassmorphism bezel) lives strictly OUTSIDE the image.
 */
export const CreatorPortrait: React.FC<CreatorPortraitProps> = ({
  variant = 'hero',
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [imgError, setImgError] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const isHero = variant === 'hero';

  return (
    <div
      className={`relative mx-auto w-full ${
        isHero ? 'max-w-[360px] lg:max-w-[390px]' : 'max-w-[320px]'
      } ${className}`}
      style={{ perspective: '1200px' }}
    >
      {/* Animated Cyan & Violet Orbital Rings BEHIND the photograph */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-7 sm:-inset-9 rounded-full border border-dashed border-cyan-neon/35 animate-spin-slow"
      >
        <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-cyan-neon shadow-[0_0_18px_#22D3EE]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 sm:-inset-5 rounded-full border border-violet-electric/40 animate-spin-reverse-slow"
      >
        <span className="absolute bottom-0 left-1/2 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-violet-electric shadow-[0_0_18px_#8B5CF6]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.16)_0%,rgba(139,92,246,0.14)_45%,transparent_72%)] blur-2xl"
      />

      {/* Interactive Parallax Frame */}
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={resetTilt}
        data-cursor-label="CREATOR"
        className="group relative will-change-transform"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition:
            tilt.rx === 0 && tilt.ry === 0
              ? 'transform 0.55s cubic-bezier(0.22,1,0.36,1)'
              : 'transform 0.1s linear',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Floating HUD Status Badges (Outside the face area) */}
        {isHero && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-4 top-6 z-30 hidden items-center gap-1.5 rounded-full border border-cyan-neon/45 bg-void/90 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-cyan-neon shadow-glow-cyan backdrop-blur-md sm:flex animate-float-slow"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-neon" />
              AI &amp; ML
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 bottom-20 z-30 hidden items-center gap-1.5 rounded-full border border-violet-electric/50 bg-void/90 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-violet-soft shadow-glow-violet backdrop-blur-md sm:flex animate-float-slow"
              style={{ animationDelay: '1.1s' }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-violet-electric" />
              VISION
            </div>
          </>
        )}

        {/* Holographic Glass Bezel */}
        <div className="animated-border-glow relative overflow-hidden rounded-[28px] bg-obsidian/95 p-2.5 shadow-[0_28px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          {/* Top HUD header strip (above image, never covering face) */}
          <div className="mb-2 flex items-center justify-between px-2 font-mono text-[9px] uppercase tracking-[0.2em]">
            <span className="inline-flex items-center gap-1.5 text-cyan-neon">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-neon animate-pulse" />
              {isHero ? 'IDENTITY // DILEEP.DEO' : 'PROFILE // VERIFIED'}
            </span>
            <span className="text-ink-muted">ID-01</span>
          </div>

          {/* Unaltered Original Photograph — aspect-square matches source cleanly */}
          <div className="relative aspect-square w-full overflow-hidden rounded-[20px] border border-cyan-neon/25 bg-[#020714]">
            {imgError ? (
              <div className="flex h-full w-full items-center justify-center p-6 text-center font-mono text-xs text-ink-secondary">
                {personal.fullName}
              </div>
            ) : (
              <img
                src={personal.profilePhoto}
                alt={`${personal.fullName} — original portrait`}
                loading={isHero ? 'eager' : 'lazy'}
                decoding="async"
                className="block h-full w-full object-contain select-none"
                onError={() => setImgError(true)}
              />
            )}
          </div>

          {/* Bottom HUD footer strip (below image, never covering face) */}
          <div className="mt-2 flex items-center justify-between px-2 pb-0.5 font-mono text-[9px] uppercase tracking-[0.18em]">
            <span className="text-ink-primary font-semibold truncate pr-2">
              {personal.brand}
            </span>
            <span className="text-violet-soft shrink-0">
              {personal.location.split(',')[0]}
            </span>
          </div>

          {/* Corner HUD reticles on outer bezel */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1.5 top-1.5 h-4 w-4 rounded-tl-xl border-l-2 border-t-2 border-cyan-neon/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-1.5 top-1.5 h-4 w-4 rounded-tr-xl border-r-2 border-t-2 border-violet-electric/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 left-1.5 h-4 w-4 rounded-bl-xl border-b-2 border-l-2 border-violet-electric/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 right-1.5 h-4 w-4 rounded-br-xl border-b-2 border-r-2 border-cyan-neon/70"
          />
        </div>
      </div>
    </div>
  );
};

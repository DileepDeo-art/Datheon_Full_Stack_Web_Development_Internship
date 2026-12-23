import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { useMediaQuery, useReducedMotion } from '../../lib/hooks';
import { gameAudio } from '../../lib/audioEngine';
import { ErrorBoundary } from '../ui/ErrorBoundary';

const GameIntroScene = lazy(() => import('../canvas/GameIntroScene'));

export type LaunchTarget = 'home' | 'projects' | 'about' | 'contact';

interface CinematicPreloaderProps {
  onComplete: (target?: LaunchTarget) => void;
}

const LOADING_MESSAGES = [
  'INITIALIZING WORLD',
  'LOADING DIGITAL ENVIRONMENT',
  'PREPARING PORTFOLIO',
  'SYNCHRONIZING PROJECT DATABASE',
  'ESTABLISHING CONNECTION',
  'ENTERING EXPERIENCE',
] as const;

const LOADING_TIPS = [
  'TIP: Press Ctrl + K anytime inside the portfolio to open the quick command navigator.',
  'TIP: Every project card opens an interactive dossier — use Left/Right arrows to browse.',
  'TIP: Toggle Dark & Light mode from the navigation bar; your preference is saved automatically.',
  'TIP: Toggle ambient audio above for subtle synthesized sci-fi sound design.',
  'TIP: The Skills constellation maps how Python, OpenCV, MediaPipe, and React connect.',
] as const;

const MENU_ITEMS: { id: LaunchTarget; label: string; hint: string }[] = [
  { id: 'home', label: 'ENTER EXPERIENCE', hint: 'LAUNCH MAIN PORTFOLIO' },
  { id: 'projects', label: 'EXPLORE PROJECTS', hint: '8 AI · CV · FULL-STACK BUILDS' },
  { id: 'about', label: 'ABOUT DEVELOPER', hint: 'DILEEP PRASAD DEO · SRM IST' },
  { id: 'contact', label: 'CONTACT', hint: 'DIRECT COMMUNICATION TERMINAL' },
];

/**
 * Performant CSS fallback scene for reduced-motion, low-power, or WebGL-error environments.
 */
const CorridorFallback: React.FC<{ progress: number }> = ({ progress }) => (
  <div className="absolute inset-0 overflow-hidden bg-[#020306]" aria-hidden="true">
    {/* Distant glowing horizon portal */}
    <div
      className="absolute left-1/2 top-[44%] h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px] transition-opacity duration-700"
      style={{
        opacity: 0.22 + (progress / 100) * 0.45,
        background:
          'radial-gradient(circle, rgba(34,211,238,0.48) 0%, rgba(139,92,246,0.36) 45%, transparent 72%)',
      }}
    />
    {/* Architectural perspective corridor beams */}
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="h-[68vh] w-px -translate-x-[32vw] -skew-x-[12deg] bg-gradient-to-b from-cyan-400/5 via-cyan-400/40 to-transparent" />
      <div className="h-[68vh] w-px translate-x-[32vw] skew-x-[12deg] bg-gradient-to-b from-violet-400/5 via-violet-400/40 to-transparent" />
      <div className="h-[46vh] w-px -translate-x-[18vw] -skew-x-[8deg] bg-gradient-to-b from-transparent via-cyan-300/25 to-transparent" />
      <div className="h-[46vh] w-px translate-x-[18vw] skew-x-[8deg] bg-gradient-to-b from-transparent via-violet-300/25 to-transparent" />
    </div>
    {/* Wet floor grid horizon */}
    <div
      className="absolute inset-x-0 bottom-0 h-[45%] bg-cyber-grid opacity-45"
      style={{ transform: 'perspective(460px) rotateX(68deg)', transformOrigin: 'bottom center' }}
    />
    {/* Central subtle monolith ring */}
    <div className="absolute left-1/2 top-[44%] h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/30 animate-spin-slow sm:h-80 sm:w-80" />
    <div className="absolute left-1/2 top-[44%] h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/35 animate-spin-reverse-slow sm:h-60 sm:w-60" />
  </div>
);

export const CinematicPreloader: React.FC<CinematicPreloaderProps> = ({ onComplete }) => {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const reducedMotion = useReducedMotion();

  const [phase, setPhase] = useState<'loading' | 'menu' | 'launching'>('loading');
  const [progress, setProgress] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  const [activeMenuIdx, setActiveMenuIdx] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  const sceneReadyRef = useRef(false);
  const assetsReadyRef = useRef(false);
  const finishRef = useRef(onComplete);
  finishRef.current = onComplete;
  const launchingRef = useRef(false);

  const handleSceneReady = useCallback(() => {
    sceneReadyRef.current = true;
  }, []);

  const handleToggleSound = () => {
    const next = gameAudio.toggle();
    setSoundOn(next);
    if (next) gameAudio.playHover();
  };

  const launchInto = useCallback(
    (target: LaunchTarget = 'home') => {
      if (launchingRef.current) return;
      launchingRef.current = true;
      gameAudio.playConfirm();
      setPhase('launching');
      const delay = reducedMotion ? 140 : 780;
      window.setTimeout(() => {
        gameAudio.fadeOutAndStop();
        finishRef.current(target);
      }, delay);
    },
    [reducedMotion]
  );

  // Track real DOM + fonts readiness with strict safety cap
  useEffect(() => {
    let active = true;
    const markAssetsReady = () => {
      if (active) assetsReadyRef.current = true;
    };

    const fontsPromise =
      typeof document !== 'undefined' && 'fonts' in document
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    const domPromise = new Promise<void>((resolve) => {
      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        resolve();
      } else {
        window.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
      }
    });

    const safetyCap = window.setTimeout(() => {
      assetsReadyRef.current = true;
      sceneReadyRef.current = true;
    }, 2600);

    void Promise.all([fontsPromise, domPromise]).then(markAssetsReady);

    return () => {
      active = false;
      window.clearTimeout(safetyCap);
    };
  }, []);

  // Rotate loading tips cleanly during load
  useEffect(() => {
    if (phase !== 'loading') return;
    const id = window.setInterval(() => {
      setTipIndex((prev) => (prev + 1) % LOADING_TIPS.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, [phase]);

  // Smooth non-blocking loading progression (~2.3s - 3.2s max)
  useEffect(() => {
    if (reducedMotion) {
      setProgress(100);
      const t = window.setTimeout(() => setPhase('menu'), 260);
      return () => window.clearTimeout(t);
    }

    const minMs = 2350;
    const maxMs = 3400;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / minMs);
      const eased = 1 - Math.pow(1 - ratio, 2.15);
      let pct = Math.round(eased * 100);

      // Briefly pause near completion until assets/scene resolve (never exceeds maxMs)
      if (pct >= 94 && !(assetsReadyRef.current && sceneReadyRef.current) && elapsed < maxMs) {
        pct = 94;
      }

      setProgress(pct);

      if (pct < 100) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          setPhase((prev) => (prev === 'loading' ? 'menu' : prev));
        }, 280);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  // Keyboard navigation on Game Main Menu (Up / Down / Enter / Escape)
  useEffect(() => {
    if (phase !== 'menu') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setActiveMenuIdx((prev) => {
          const next = (prev + 1) % MENU_ITEMS.length;
          gameAudio.playHover();
          return next;
        });
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setActiveMenuIdx((prev) => {
          const next = (prev - 1 + MENU_ITEMS.length) % MENU_ITEMS.length;
          gameAudio.playHover();
          return next;
        });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        launchInto(MENU_ITEMS[activeMenuIdx].id);
      } else if (e.key === 'Escape') {
        launchInto('home');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, activeMenuIdx, launchInto]);

  // Stop ambient drone cleanly on unmount
  useEffect(() => {
    return () => {
      gameAudio.fadeOutAndStop();
    };
  }, []);

  const msgIdx = Math.min(
    LOADING_MESSAGES.length - 1,
    Math.floor((progress / 100) * LOADING_MESSAGES.length)
  );
  const statusMessage = LOADING_MESSAGES[msgIdx];

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{
        opacity: phase === 'launching' ? 0 : 1,
        scale: phase === 'launching' ? 1.09 : 1,
        filter: phase === 'launching' ? 'blur(8px)' : 'blur(0px)',
      }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[200] overflow-hidden bg-[#020306] text-[#F5F5F7] select-none"
      role="dialog"
      aria-modal="true"
      aria-label="DILEEP.DEO Game Launch Experience"
    >
      {/* Live 3D Sci-Fi Monolith Corridor Scene (with low-power/reduced-motion fallback) */}
      <ErrorBoundary fallback={<CorridorFallback progress={progress} />}>
        {reducedMotion ? (
          <CorridorFallback progress={progress} />
        ) : (
          <Suspense fallback={<CorridorFallback progress={progress} />}>
            <GameIntroScene
              progress={progress}
              inMenu={phase === 'menu'}
              launching={phase === 'launching'}
              isMobile={isMobile}
              onReady={handleSceneReady}
            />
          </Suspense>
        )}
      </ErrorBoundary>

      {/* Atmospheric vignette + ultra-subtle cinema letterbox bars */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_32%,rgba(2,3,6,0.72)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#020306]/90 to-transparent sm:h-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#020306] via-[#020306]/75 to-transparent"
      />
      <div
        aria-hidden="true"
        className="scanline-overlay pointer-events-none absolute inset-0 opacity-25"
      />

      {/* Top HUD Bar: Edition tag, Sound Toggle & Skip */}
      <div className="relative z-20 flex items-center justify-between px-5 pt-5 sm:px-9 sm:pt-7">
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-slate-300/85">
          <span className="inline-block h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_12px_#22D3EE] animate-pulse" />
          <span className="hidden sm:inline">DILEEP.DEO //</span>
          <span className="text-cyan-300">
            {phase === 'loading' ? 'SYSTEM BOOT' : phase === 'menu' ? 'MAIN MENU' : 'LAUNCHING'}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Visible Sound Toggle — Muted by Default */}
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundOn ? 'Mute ambient sound' : 'Enable ambient sound'}
            aria-pressed={soundOn}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] backdrop-blur-md transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 ${
              soundOn
                ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.22)]'
                : 'border-white/20 bg-[#04070E]/65 text-slate-300 hover:border-white/40 hover:text-white'
            }`}
          >
            {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{soundOn ? 'Audio On' : 'Audio Off'}</span>
          </button>

          {/* Instant Skip directly into the live portfolio */}
          <button
            type="button"
            onClick={() => launchInto('home')}
            className="rounded-full border border-white/20 bg-[#04070E]/65 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-200 backdrop-blur-md transition-all hover:border-cyan-400/60 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400"
          >
            Skip →
          </button>
        </div>
      </div>

      {/* Center / Foreground Content — Cross-fades from Loading Screen into AAA Main Menu */}
      <AnimatePresence mode="wait">
        {phase === 'loading' ? (
          <motion.div
            key="aaa-loading-phase"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-5 pb-8 pt-24 sm:px-12 sm:pb-12"
          >
            {/* Subtle Center Title Reveal emerging as the corridor lights ignite */}
            <div className="my-auto flex flex-col items-center text-center">
              <motion.p
                initial={{ opacity: 0, letterSpacing: '0.42em' }}
                animate={{ opacity: progress >= 15 ? 0.85 : 0, letterSpacing: '0.32em' }}
                transition={{ duration: 0.9 }}
                className="mb-3 font-mono text-[10px] uppercase text-cyan-300 sm:text-xs"
              >
                DIGITAL PORTFOLIO EXPERIENCE
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, scale: 0.94, filter: 'blur(10px)' }}
                animate={{
                  opacity: progress >= 20 ? 1 : 0.15,
                  scale: 1,
                  filter: progress >= 35 ? 'blur(0px)' : 'blur(4px)',
                }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="font-display font-extrabold uppercase tracking-[0.18em] drop-shadow-[0_12px_40px_rgba(0,0,0,0.95)]"
                style={{ fontSize: 'clamp(2.4rem, 7.6vw, 6.2rem)' }}
              >
                <span className="bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  DILEEP
                </span>
                <span className="text-cyan-400 drop-shadow-[0_0_24px_rgba(34,211,238,0.85)]">.</span>
                <span className="bg-gradient-to-r from-[#8B5CF6] via-[#38BDF8] to-[#22D3EE] bg-clip-text text-transparent">
                  DEO
                </span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: progress >= 40 ? 0.8 : 0 }}
                className="mt-3 font-mono text-[10px] uppercase tracking-[0.26em] text-slate-300 sm:text-[11px]"
              >
                DEVELOPER <span className="mx-2 text-cyan-400">•</span> AI &amp; MACHINE LEARNING{' '}
                <span className="mx-2 text-cyan-400">•</span> DIGITAL PORTFOLIO
              </motion.p>
            </div>

            {/* Bottom AAA Game Loading HUD */}
            <div className="mx-auto w-full max-w-[1280px] space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.26em] text-cyan-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
                    <motion.span
                      key={statusMessage}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {statusMessage}
                    </motion.span>
                  </div>
                  <motion.p
                    key={tipIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.72 }}
                    className="max-w-xl font-mono text-[10px] tracking-[0.06em] text-slate-300"
                  >
                    {LOADING_TIPS[tipIndex]}
                  </motion.p>
                </div>

                <div className="font-mono text-2xl font-semibold tabular-nums tracking-wider text-white sm:text-3xl">
                  {String(progress).padStart(3, '0')}
                  <span className="ml-0.5 text-sm text-cyan-400">%</span>
                </div>
              </div>

              {/* Razor-sharp AAA cinematic progress bar */}
              <div className="relative h-[3px] w-full overflow-hidden bg-white/12">
                <div
                  className="h-full bg-gradient-to-r from-[#8B5CF6] via-[#3B82F6] to-[#22D3EE] shadow-[0_0_20px_rgba(34,211,238,0.9)] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
                {/* Tiny vertical notch ticks */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex justify-between px-[16.6%]"
                >
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span key={i} className="h-full w-px bg-[#020306]/70" />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="aaa-menu-phase"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 z-10 flex flex-col justify-end px-6 pb-12 pt-24 sm:px-14 sm:pb-16 lg:px-20 lg:justify-center"
          >
            <div className="w-full max-w-[1320px] mx-auto">
              {/* Game Title Card */}
              <div className="mb-10 sm:mb-12">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.34em] text-cyan-300/90 sm:text-xs">
                  BUILD 2026 // PERSONAL EDITION
                </p>
                <h1
                  className="font-display font-extrabold uppercase leading-[0.9] tracking-[0.14em] drop-shadow-[0_14px_48px_rgba(0,0,0,0.95)]"
                  style={{ fontSize: 'clamp(2.8rem, 7.2vw, 6.4rem)' }}
                >
                  <span className="bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                    DILEEP
                  </span>
                  <span className="text-cyan-400 drop-shadow-[0_0_24px_rgba(34,211,238,0.9)]">.</span>
                  <span className="bg-gradient-to-r from-[#8B5CF6] via-[#38BDF8] to-[#22D3EE] bg-clip-text text-transparent">
                    DEO
                  </span>
                </h1>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.26em] text-slate-300 sm:text-xs">
                  <span>DEVELOPER</span>
                  <span className="h-1 w-1 rounded-full bg-cyan-400" />
                  <span>AI &amp; MACHINE LEARNING</span>
                  <span className="h-1 w-1 rounded-full bg-violet-400" />
                  <span>DIGITAL PORTFOLIO</span>
                </div>
              </div>

              {/* Vertical AAA Game Main Menu */}
              <nav
                aria-label="Launch Menu"
                className="flex max-w-md flex-col items-start gap-2.5 sm:gap-3"
              >
                {MENU_ITEMS.map((item, idx) => {
                  const isActive = activeMenuIdx === idx;
                  const isPrimary = item.id === 'home';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => {
                        if (activeMenuIdx !== idx) {
                          setActiveMenuIdx(idx);
                          gameAudio.playHover();
                        }
                      }}
                      onFocus={() => setActiveMenuIdx(idx)}
                      onClick={() => launchInto(item.id)}
                      className={`group relative flex w-full items-center justify-between overflow-hidden px-5 py-3.5 text-left transition-all duration-300 focus-visible:outline-none ${
                        isActive
                          ? 'bg-gradient-to-r from-cyan-400/20 via-violet-500/12 to-transparent text-white translate-x-2'
                          : 'bg-transparent text-slate-300/85 hover:text-white'
                      }`}
                    >
                      {/* Glowing active vertical blade */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-0 w-[3px] transition-all duration-300 ${
                          isActive
                            ? 'bg-gradient-to-b from-cyan-300 via-cyan-400 to-violet-400 shadow-[0_0_16px_rgba(34,211,238,0.9)] opacity-100'
                            : 'bg-white/20 opacity-0 group-hover:opacity-60'
                        }`}
                      />
                      {/* Bottom hairline divider */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-white/15 to-transparent"
                      />

                      <div className="flex flex-col">
                        <span
                          className={`font-heading tracking-[0.22em] transition-all ${
                            isPrimary ? 'text-base font-bold sm:text-lg' : 'text-sm font-semibold sm:text-base'
                          } ${isActive ? 'text-white' : 'text-slate-300'}`}
                        >
                          {item.label}
                        </span>
                        <span
                          className={`mt-0.5 font-mono text-[9px] uppercase tracking-[0.2em] transition-colors ${
                            isActive ? 'text-cyan-300' : 'text-slate-500'
                          }`}
                        >
                          {item.hint}
                        </span>
                      </div>

                      <ChevronRight
                        className={`h-4 w-4 shrink-0 transition-all duration-300 ${
                          isActive
                            ? 'translate-x-0 text-cyan-300 opacity-100'
                            : '-translate-x-2 text-slate-400 opacity-0'
                        }`}
                      />
                    </button>
                  );
                })}
              </nav>

              {/* Subtle Bottom Control Legend */}
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[9px] uppercase tracking-[0.22em] text-slate-400">
                <span>
                  <kbd className="mr-1.5 border border-white/20 bg-white/5 px-1.5 py-0.5 text-slate-200">
                    ↑ / ↓
                  </kbd>
                  Select
                </span>
                <span>
                  <kbd className="mr-1.5 border border-white/20 bg-white/5 px-1.5 py-0.5 text-slate-200">
                    Enter
                  </kbd>
                  Confirm
                </span>
                <span>
                  <kbd className="mr-1.5 border border-white/20 bg-white/5 px-1.5 py-0.5 text-slate-200">
                    Esc
                  </kbd>
                  Enter Experience
                </span>
                <span className="ml-auto hidden text-slate-500 md:inline">
                  © 2026 DILEEP PRASAD DEO
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

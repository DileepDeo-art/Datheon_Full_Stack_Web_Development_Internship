import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { personal } from '../../data/personal';
import { social } from '../../data/social';
import { useMediaQuery, useReducedMotion } from '../../lib/hooks';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { MagneticButton } from '../ui/MagneticButton';
import { ResumeButton } from '../ui/ResumeButton';
import { CreatorPortrait } from '../ui/CreatorPortrait';
import { AnimatedEmailIcon, CopyEmailButton } from '../ui/CopyEmailButton';
import { WebGLFallback } from '../canvas/WebGLFallback';

const HeroUniverse = lazy(() => import('../canvas/HeroUniverse'));

interface HeroSectionProps {
  ready: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ ready }) => {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const reducedMotion = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);
  const [spot, setSpot] = useState({ x: 50, y: 40 });

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % personal.roles.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  const handleHeroMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <section
      id="home"
      onMouseMove={handleHeroMove}
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-void pt-24 pb-16 sm:pt-28"
    >
      {/* 3D Interactive Universe Background (lazy loaded with fallback) */}
      <ErrorBoundary fallback={<WebGLFallback />}>
        {reducedMotion ? (
          <WebGLFallback />
        ) : (
          <Suspense fallback={<WebGLFallback />}>
            <HeroUniverse isMobile={isMobile} />
          </Suspense>
        )}
      </ErrorBoundary>

      {/* Subtle mouse-tracking atmospheric spotlight */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background: `radial-gradient(540px circle at ${spot.x}% ${spot.y}%, rgba(34, 211, 238, 0.085), rgba(139, 92, 246, 0.05) 38%, transparent 72%)`,
          }}
        />
      )}

      {/* Subtle holographic scanlines */}
      <div
        aria-hidden="true"
        className="scanline-overlay pointer-events-none absolute inset-0 opacity-30"
      />

      {/* Top HUD coordinates */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-24 hidden justify-between px-12 font-mono text-[9px] uppercase tracking-[0.28em] text-ink-muted/70 xl:flex"
      >
        <span>DILEEP.DEO // 28.6519° N · 77.1200° E</span>
        <span className="flex items-center gap-2 text-cyan-neon/75">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-neon animate-pulse" />
          NEURAL CORE // ACTIVE
        </span>
      </div>

      {/* Main Content Composition */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Left: Personal Identity, Monumental Headline & CTAs */}
          <div className="lg:col-span-7 xl:col-span-8">
            {/* Official Personal Identity Line */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="mb-4"
            >
              <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-neon/35 bg-obsidian/75 px-4 py-1.5 backdrop-blur-md shadow-[0_0_24px_rgba(34,211,238,0.12)]">
                <span className="h-2 w-2 rounded-full bg-cyan-neon shadow-[0_0_10px_#22D3EE]" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-ink-primary">
                  DILEEP PRASAD DEO
                </span>
              </div>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-neon sm:text-[11px]">
                {personal.educationSummary.degree} — {personal.educationSummary.specialization}
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-ink-secondary sm:text-[10px]">
                AI &amp; ML ENTHUSIAST <span className="mx-1.5 text-ink-muted">|</span> SOFTWARE
                DEVELOPER <span className="mx-1.5 text-ink-muted">|</span> COMPUTER VISION
                EXPLORER
              </p>
            </motion.div>

            {/* Giant Staggered 3D Headline */}
            <h1
              className="font-display font-extrabold uppercase leading-[0.9] tracking-[-0.035em] text-ink-primary"
              style={{
                fontSize: 'clamp(2.45rem, 6vw, 5.75rem)',
                perspective: '1000px',
              }}
            >
              {personal.heroHeadline.map((line, lineIdx) => {
                const isGradientLine = lineIdx === 1 || lineIdx === 3;
                return (
                  <span key={line} className="block overflow-hidden pb-1">
                    <motion.span
                      className={`inline-block ${isGradientLine ? 'text-gradient-universe' : 'text-ink-primary'}`}
                      initial={{ y: '105%', rotateX: -28, opacity: 0, filter: 'blur(10px)' }}
                      animate={
                        ready
                          ? { y: '0%', rotateX: 0, opacity: 1, filter: 'blur(0px)' }
                          : { y: '105%', rotateX: -28, opacity: 0, filter: 'blur(10px)' }
                      }
                      transition={{
                        duration: 0.85,
                        delay: 0.08 + lineIdx * 0.1,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {line}
                    </motion.span>
                  </span>
                );
              })}
            </h1>

            {/* Dynamic Role Ticker */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.65, delay: 0.5 }}
              className="mt-6 flex flex-wrap items-center gap-3 text-base sm:text-lg"
            >
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-violet-soft">
                DILEEP.DEO //
              </span>
              <div className="relative h-7 min-w-[240px] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={personal.roles[roleIndex]}
                    initial={{ y: 20, opacity: 0, filter: 'blur(4px)' }}
                    animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                    exit={{ y: -20, opacity: 0, filter: 'blur(4px)' }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 font-editorial font-medium tracking-wide text-cyan-neon"
                  >
                    {personal.roles[roleIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Primary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.65, delay: 0.64 }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <MagneticButton
                href="#projects"
                variant="primary"
                cursorLabel="EXPLORE"
                ariaLabel="Explore Projects"
              >
                <span>EXPLORE PROJECTS</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </MagneticButton>

              <ResumeButton variant="secondary" />

              <MagneticButton
                href="#contact"
                variant="secondary"
                cursorLabel="CONTACT"
                ariaLabel="Jump to Contact section"
              >
                <AnimatedEmailIcon className="h-4 w-4 text-cyan-neon" />
                <span>CONTACT ME</span>
              </MagneticButton>
            </motion.div>

            {/* Verified Social & Direct Email Bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={ready ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.65, delay: 0.78 }}
              className="mt-7 flex flex-wrap items-center gap-2.5"
            >
              <a
                href={social.github.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-label="GITHUB"
                aria-label="Visit Dileep Prasad Deo on GitHub"
                className="group inline-flex items-center gap-2 rounded-full border border-white/12 bg-obsidian/70 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-secondary backdrop-blur-md transition-all duration-300 hover:border-cyan-neon/55 hover:text-ink-primary hover:shadow-[0_0_22px_rgba(34,211,238,0.2)]"
              >
                <Github className="h-3.5 w-3.5 text-ink-primary transition-colors group-hover:text-cyan-neon" />
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <a
                href={social.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-label="LINKEDIN"
                aria-label="Visit Dileep Prasad Deo on LinkedIn"
                className="group inline-flex items-center gap-2 rounded-full border border-white/12 bg-obsidian/70 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-secondary backdrop-blur-md transition-all duration-300 hover:border-blue-electric/65 hover:text-ink-primary hover:shadow-[0_0_22px_rgba(59,130,246,0.26)]"
              >
                <Linkedin className="h-3.5 w-3.5 text-[#38BDF8] transition-colors group-hover:text-cyan-neon" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3 w-3 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/12 bg-obsidian/70 py-1 pl-3.5 pr-1.5 backdrop-blur-md">
                <a
                  href={`mailto:${social.email.address}`}
                  className="font-mono text-[10px] text-ink-secondary transition-colors hover:text-cyan-neon sm:text-[11px]"
                >
                  {social.email.address}
                </a>
                <CopyEmailButton compact />
              </div>
            </motion.div>
          </div>

          {/* Right: Original Unaltered Portrait in Holographic Orbital Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={ready ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.92, y: 24 }}
            transition={{ duration: 0.85, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="px-4 sm:px-6 lg:col-span-5 lg:px-2 xl:col-span-4"
          >
            <CreatorPortrait variant="hero" />
          </motion.div>
        </div>
      </div>

      {/* Animated Scroll Indicator */}
      <motion.a
        href="#about"
        aria-label="Scroll down to About section"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : { opacity: 0 }}
        transition={{ delay: 1.0, duration: 0.6 }}
        className="group absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[9px] uppercase tracking-[0.28em] text-ink-secondary transition-colors hover:text-cyan-neon md:flex"
      >
        <span>Scroll to Explore</span>
        <span className="relative flex h-9 w-5 items-start justify-center rounded-full border border-white/20 p-1 group-hover:border-cyan-neon/60">
          <motion.span
            animate={reducedMotion ? undefined : { y: [0, 14, 0], opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-2 w-1 rounded-full bg-cyan-neon"
          />
        </span>
        <ArrowDown className="h-3 w-3 opacity-60" />
      </motion.a>
    </section>
  );
};

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { navigation } from '../../data/navigation';
import { personal } from '../../data/personal';
import { useLiveClock } from '../../lib/hooks';
import { BrandLogo } from '../ui/BrandLogo';
import { ThemeToggle } from '../ui/ThemeToggle';

interface NavbarProps {
  activeSection: string;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { time } = useLiveClock(personal.timezone);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-[75] transition-all duration-500 ${
          scrolled ? 'py-3 px-4 sm:px-6' : 'py-5 px-5 sm:px-8 lg:px-10'
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1380px] items-center justify-between transition-all duration-500 ${
            scrolled
              ? 'relative overflow-hidden rounded-full border border-white/12 bg-obsidian/85 px-5 py-2.5 shadow-[0_18px_52px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl'
              : 'rounded-full border border-transparent bg-transparent px-1 py-1'
          }`}
        >
          {scrolled && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-neon/65 to-transparent"
            />
          )}

          {/* Brand Logo */}
          <a
            href="#home"
            aria-label="DILEEP.DEO Home"
            data-cursor-label="HOME"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-neon rounded-lg shrink-0"
          >
            <BrandLogo />
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex">
            {navigation.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`relative whitespace-nowrap rounded-full px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-neon xl:px-3.5 xl:text-[11px] ${
                    isActive ? 'text-ink-primary font-semibold' : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 z-0 rounded-full border border-cyan-neon/40 bg-gradient-to-r from-violet-electric/20 via-blue-electric/15 to-cyan-neon/20"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Theme Toggle + Clock + Mobile Toggle */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <ThemeToggle compact />

            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-ink-secondary xl:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-neon opacity-65" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-neon" />
              </span>
              <span className="text-ink-primary">IST</span>
              <span className="tabular-nums text-ink-primary">{time}</span>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-elevated/85 text-ink-primary backdrop-blur-md transition-all hover:border-cyan-neon/60 hover:text-cyan-neon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-neon lg:hidden"
            >
              <motion.span
                key={mobileOpen ? 'close' : 'menu'}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-center"
              >
                {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
              </motion.span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen animated mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            initial={{ opacity: 0, clipPath: 'circle(0% at calc(100% - 2.5rem) 2.5rem)' }}
            animate={{ opacity: 1, clipPath: 'circle(150% at calc(100% - 2.5rem) 2.5rem)' }}
            exit={{ opacity: 0, clipPath: 'circle(0% at calc(100% - 2.5rem) 2.5rem)' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[74] flex flex-col justify-between bg-void/98 px-6 pb-10 pt-24 backdrop-blur-2xl lg:hidden"
          >
            <div className="pointer-events-none absolute inset-0 bg-cyber-grid opacity-30" aria-hidden="true" />
            <nav aria-label="Mobile navigation" className="relative z-10 flex flex-col gap-1.5 overflow-y-auto">
              {navigation.map((item, idx) => {
                const isActive = activeSection === item.id;
                return (
                  <motion.a
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + idx * 0.045, duration: 0.34 }}
                    className={`group flex items-baseline gap-4 border-b border-white/[0.07] py-3.5 font-display text-2xl font-bold tracking-tight transition-colors sm:text-3xl ${
                      isActive ? 'text-gradient-universe' : 'text-ink-primary hover:text-cyan-neon'
                    }`}
                  >
                    <span className="font-mono text-xs text-violet-soft">{item.index}</span>
                    <span>{item.label}</span>
                  </motion.a>
                );
              })}
            </nav>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <ThemeToggle />
              <div className="font-mono text-[11px] text-ink-secondary">
                <span className="mr-3">{personal.location}</span>
                <span className="tabular-nums text-cyan-neon">IST {time}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

import React from 'react';
import { Github, Linkedin, RotateCcw } from 'lucide-react';
import { navigation } from '../../data/navigation';
import { personal } from '../../data/personal';
import { social } from '../../data/social';
import { BrandLogo } from '../ui/BrandLogo';
import { AnimatedEmailIcon, CopyEmailButton } from '../ui/CopyEmailButton';

interface FooterProps {
  onReplayIntro: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onReplayIntro }) => (
  <footer className="relative overflow-hidden bg-void pt-16 pb-10">
    <div aria-hidden="true" className="cyber-divider pointer-events-none absolute inset-x-0 top-0" />
    {/* Ambient horizon glow */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[80%] -translate-x-1/2 rounded-full bg-violet-electric/15 blur-[120px]"
    />

    <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
      <div className="grid grid-cols-1 gap-10 pb-14 md:grid-cols-12">
        <div className="md:col-span-5 space-y-4">
          <BrandLogo />
          <p className="max-w-sm text-sm leading-relaxed text-ink-secondary">
            {personal.educationSummary.degree} ({personal.educationSummary.specialization}) student at{' '}
            {personal.educationSummary.institute}. Building curious experiments at the intersection of AI,
            computer vision, and modern software.
          </p>

          {/* Direct Email row */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <a
              href={`mailto:${social.email.address}`}
              className="group inline-flex items-center gap-2 rounded-full border border-white/12 bg-obsidian/70 px-4 py-2 font-mono text-[11px] text-ink-primary transition-colors hover:border-cyan-neon/55 hover:text-cyan-neon"
            >
              <AnimatedEmailIcon className="h-3.5 w-3.5 text-cyan-neon" />
              <span className="break-all">{social.email.address}</span>
            </a>
            <CopyEmailButton compact />
          </div>

          {/* Verified Social Pills */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href={social.github.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-secondary transition-all hover:border-cyan-neon/50 hover:text-ink-primary hover:shadow-[0_0_18px_rgba(34,211,238,0.18)]"
            >
              <Github className="h-3.5 w-3.5" />
              GitHub
            </a>
            <a
              href={social.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-secondary transition-all hover:border-blue-electric/60 hover:text-ink-primary hover:shadow-[0_0_18px_rgba(59,130,246,0.22)]"
            >
              <Linkedin className="h-3.5 w-3.5 text-[#38BDF8]" />
              LinkedIn
            </a>
            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-secondary transition-colors hover:border-violet-electric/60 hover:text-ink-primary"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay Intro
            </button>
          </div>
        </div>

        <div className="md:col-span-3 space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink-muted">
            Coordinates
          </p>
          <ul className="space-y-2">
            {navigation.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className="text-sm text-ink-secondary transition-colors hover:text-cyan-neon"
                >
                  <span className="mr-2 font-mono text-[10px] text-ink-muted">{item.index}</span>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4 space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink-muted">
            Identity Snapshot
          </p>
          <div className="hud-panel space-y-2.5 rounded-2xl p-4 font-mono text-[11px] text-ink-secondary">
            <div className="flex justify-between gap-2">
              <span>NAME</span>
              <span className="text-ink-primary">{personal.fullName}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>BASE</span>
              <span className="text-ink-primary">{personal.location}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>LANGUAGES</span>
              <span className="text-ink-primary">{personal.languages.join(' / ')}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>GRADUATION</span>
              <span className="text-ink-primary">Expected {personal.educationSummary.expectedGraduation}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Monumental watermark */}
      <div className="overflow-hidden border-t border-white/[0.07] pt-8">
        <p
          aria-hidden="true"
          className="select-none text-center font-display text-[clamp(3.1rem,14vw,11.5rem)] font-extrabold leading-[0.82] tracking-tighter text-stroke-subtle opacity-45"
        >
          DILEEP<span className="text-cyan-neon/50">.</span>DEO
        </p>
      </div>

      <div className="mt-6 flex flex-col items-center justify-between gap-3 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted sm:flex-row">
        <p>© {new Date().getFullYear()} {personal.fullName} · {personal.brand}</p>
        <p>Crafted with React · TypeScript · Three.js · GSAP · Framer Motion</p>
      </div>
    </div>
  </footer>
);

import React from 'react';
import { ArrowLeft, Compass } from 'lucide-react';
import { MagneticButton } from '../ui/MagneticButton';

interface NotFoundViewProps {
  onReturnHome: () => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onReturnHome }) => (
  <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-void px-6 text-center">
    <div className="pointer-events-none absolute inset-0 bg-cyber-grid opacity-40" aria-hidden="true" />
    <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-electric/20 blur-[110px]" />

    <div className="relative z-10 max-w-lg">
      <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-neon/40 bg-obsidian text-cyan-neon shadow-glow-cyan">
        <Compass className="h-7 w-7" />
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-violet-soft">
        Signal Lost // Error 404
      </p>
      <h1 className="mt-3 font-display text-7xl font-extrabold tracking-tighter text-gradient-universe sm:text-8xl">
        404
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
        You drifted beyond the mapped coordinates of DILEEP.DEO. Let&apos;s navigate back to the
        central universe.
      </p>
      <div className="mt-8">
        <MagneticButton variant="primary" onClick={onReturnHome} cursorLabel="RETURN">
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Universe</span>
        </MagneticButton>
      </div>
    </div>
  </main>
);

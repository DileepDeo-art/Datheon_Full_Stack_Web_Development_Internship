import React from 'react';

export const BrandLogo: React.FC<{ compact?: boolean; className?: string }> = ({
  compact = false,
  className = '',
}) => (
  <span className={`group inline-flex items-center gap-2.5 select-none ${className}`}>
    <span className="relative flex h-8 w-8 shrink-0 items-center justify-center">
      <svg
        width="32"
        height="32"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="transition-transform duration-500 group-hover:rotate-[30deg]"
      >
        <defs>
          <linearGradient id="brand-hex-grad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="50%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <polygon
          points="32,4 57,18 57,46 32,60 7,46 7,18"
          stroke="url(#brand-hex-grad)"
          strokeWidth="2.4"
          fill="rgba(8,11,18,0.9)"
        />
        <polygon
          points="32,12 50,22 50,42 32,52 14,42 14,22"
          stroke="rgba(34,211,238,0.22)"
          strokeWidth="1"
          fill="none"
        />
        <path
          d="M21 20H30.5C37.5 20 41.8 24.4 41.8 32C41.8 39.6 37.5 44 30.5 44H21V20ZM26 24.7V39.3H29.9C34.2 39.3 36.4 36.8 36.4 32C36.4 27.2 34.2 24.7 29.9 24.7H26Z"
          fill="#F5F5F7"
        />
        <circle cx="45.5" cy="40.5" r="3" fill="#22D3EE" />
      </svg>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-cyan-neon/20 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100"
      />
    </span>
    {!compact && (
      <span className="font-display text-base font-extrabold tracking-[0.16em] text-ink-primary">
        DILEEP<span className="text-cyan-neon drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]">.</span>
        <span className="text-gradient-accent">DEO</span>
      </span>
    )}
  </span>
);

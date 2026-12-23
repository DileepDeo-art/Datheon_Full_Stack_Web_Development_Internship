import React, { useRef, useState } from 'react';
import { useReducedMotion } from '../../lib/hooks';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  href?: string;
  target?: string;
  rel?: string;
  download?: string | boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  strength?: number;
  cursorLabel?: string;
  ariaLabel?: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'custom';
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  onClick,
  href,
  target,
  rel,
  download,
  disabled = false,
  type = 'button',
  strength = 0.28,
  cursorLabel,
  ariaLabel,
  variant = 'custom',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const reducedMotion = useReducedMotion();

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x: dx, y: dy });
  };

  const handleLeave = () => setOffset({ x: 0, y: 0 });

  const baseVariant =
    variant === 'primary'
      ? 'group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-violet-electric via-blue-electric to-cyan-neon px-7 py-3.5 text-sm font-semibold tracking-wider text-white shadow-glow-violet transition-shadow duration-300 hover:shadow-glow-cyan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-neon focus-visible:ring-offset-2 focus-visible:ring-offset-void'
      : variant === 'secondary'
        ? 'group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full border border-white/15 bg-elevated/70 px-7 py-3.5 text-sm font-medium tracking-wider text-ink-primary backdrop-blur-md transition-all duration-300 hover:border-cyan-neon/60 hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-electric focus-visible:ring-offset-2 focus-visible:ring-offset-void'
        : variant === 'ghost'
          ? 'group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-4 py-2 text-xs font-mono uppercase tracking-[0.18em] text-ink-secondary transition-colors duration-200 hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-neon'
          : '';

  const content = (
    <>
      {variant !== 'custom' && !disabled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
    </>
  );

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="inline-block will-change-transform"
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: offset.x === 0 && offset.y === 0 ? 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)' : 'transform 0.12s linear',
      }}
    >
      {href && !disabled ? (
        <a
          href={href}
          target={target}
          rel={rel}
          download={download}
          onClick={onClick}
          aria-label={ariaLabel}
          data-cursor-label={cursorLabel}
          className={`${baseVariant} ${className} active:scale-[0.97]`}
        >
          {content}
        </a>
      ) : (
        <button
          type={type}
          onClick={onClick}
          disabled={disabled}
          aria-label={ariaLabel}
          data-cursor-label={disabled ? undefined : cursorLabel}
          className={`${baseVariant} ${className} ${
            disabled ? 'cursor-not-allowed opacity-55' : 'active:scale-[0.97]'
          }`}
        >
          {content}
        </button>
      )}
    </div>
  );
};

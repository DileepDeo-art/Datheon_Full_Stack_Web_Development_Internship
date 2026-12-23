import React, { useRef, useState } from 'react';
import { useReducedMotion } from '../../lib/hooks';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  cursorLabel?: string;
  maxTilt?: number;
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  onClick,
  cursorLabel,
  maxTilt = 6,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [state, setState] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setState({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleLeave = () => setState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  return (
    <div style={{ perspective: '1200px' }} className="h-full">
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        onClick={onClick}
        data-cursor-label={cursorLabel}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
        onKeyDown={
          onClick
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onClick();
                }
              }
            : undefined
        }
        className={`relative h-full will-change-transform ${className}`}
        style={{
          transform: `rotateX(${state.rx}deg) rotateY(${state.ry}deg)`,
          transition: state.active
            ? 'transform 0.08s linear'
            : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Dynamic spotlight sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: state.active ? 1 : 0,
            background: `radial-gradient(420px circle at ${state.gx}% ${state.gy}%, rgba(34, 211, 238, 0.14), rgba(139, 92, 246, 0.08) 38%, transparent 68%)`,
          }}
        />
        {children}
      </div>
    </div>
  );
};

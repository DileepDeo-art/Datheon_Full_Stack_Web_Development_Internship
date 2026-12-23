import React, { useEffect, useRef, useState } from 'react';
import { useMediaQuery, useReducedMotion } from '../../lib/hooks';

export const CustomCursor: React.FC = () => {
  const isFinePointer = useMediaQuery('(pointer: fine) and (min-width: 1024px)');
  const reducedMotion = useReducedMotion();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string>('');
  const [cursorState, setCursorState] = useState<'default' | 'hover' | 'label' | 'pressed'>('default');

  useEffect(() => {
    if (!isFinePointer || reducedMotion) {
      document.body.classList.remove('custom-cursor-active');
      return;
    }

    document.body.classList.add('custom-cursor-active');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const handleMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const labelled = target?.closest('[data-cursor-label]') as HTMLElement | null;
      const interactive = target?.closest('a, button, [role="button"], input, textarea, select') as HTMLElement | null;

      if (labelled) {
        const lbl = labelled.getAttribute('data-cursor-label') || '';
        setCursorLabel(lbl);
        setCursorState('label');
      } else if (interactive) {
        setCursorLabel('');
        setCursorState('hover');
      } else {
        setCursorLabel('');
        setCursorState('default');
      }
    };

    const handleDown = () => setCursorState((prev) => (prev === 'label' ? prev : 'pressed'));
    const handleUp = () => setCursorState((prev) => (prev === 'pressed' ? 'default' : prev));
    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);

    const animate = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
      window.cancelAnimationFrame(rafId);
    };
  }, [isFinePointer, reducedMotion]);

  if (!isFinePointer || reducedMotion) return null;

  const isLabel = cursorState === 'label' && cursorLabel;
  const ringSize = isLabel ? 96 : cursorState === 'hover' ? 54 : cursorState === 'pressed' ? 28 : 38;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
      style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.25s ease' }}
      aria-hidden="true"
    >
      {/* Outer ring */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 flex items-center justify-center rounded-full will-change-transform"
        style={{
          width: `${ringSize}px`,
          height: `${ringSize}px`,
          border: isLabel
            ? '1px solid rgba(34, 211, 238, 0.85)'
            : cursorState === 'hover'
              ? '1px solid rgba(139, 92, 246, 0.85)'
              : '1px solid rgba(245, 245, 247, 0.35)',
          backgroundColor: isLabel
            ? 'rgba(5, 6, 8, 0.84)'
            : cursorState === 'hover'
              ? 'rgba(139, 92, 246, 0.12)'
              : 'transparent',
          backdropFilter: isLabel ? 'blur(8px)' : 'none',
          boxShadow: isLabel
            ? '0 0 28px rgba(34, 211, 238, 0.25)'
            : cursorState === 'hover'
              ? '0 0 22px rgba(139, 92, 246, 0.22)'
              : 'none',
          transition: 'width 0.28s cubic-bezier(0.22,1,0.36,1), height 0.28s cubic-bezier(0.22,1,0.36,1), background-color 0.25s ease, border-color 0.25s ease',
        }}
      >
        {isLabel && (
          <span
            ref={labelRef}
            className="font-mono text-[9px] font-semibold tracking-[0.18em] text-cyan-neon uppercase text-center px-1 leading-tight"
          >
            {cursorLabel}
          </span>
        )}
      </div>

      {/* Inner core dot */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 rounded-full will-change-transform"
        style={{
          width: isLabel ? '0px' : '6px',
          height: isLabel ? '0px' : '6px',
          backgroundColor: cursorState === 'hover' ? '#22D3EE' : '#F5F5F7',
          boxShadow: '0 0 10px rgba(34, 211, 238, 0.85)',
          transition: 'width 0.2s ease, height 0.2s ease, background-color 0.2s ease',
        }}
      />
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { navigation } from '../../data/navigation';

interface ScrollProgressProps {
  activeSection: string;
}

export const ScrollProgress: React.FC<ScrollProgressProps> = ({ activeSection }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      setProgress(p);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Top laser progress hairline */}
      <div
        className="pointer-events-none fixed left-0 right-0 top-0 z-[80] h-[2px] bg-white/[0.04]"
        aria-hidden="true"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-violet-electric via-blue-electric to-cyan-neon shadow-[0_0_12px_rgba(34,211,238,0.6)]"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* Desktop right-edge orbital section rail */}
      <nav
        aria-label="Section progress navigation"
        className="fixed right-5 top-1/2 z-[60] hidden -translate-y-1/2 flex-col items-end gap-4 xl:flex"
      >
        {navigation.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              aria-label={`Jump to ${item.label}`}
              className="group flex items-center gap-2.5 py-0.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-neon rounded"
            >
              <span
                className={`font-mono text-[9px] uppercase tracking-[0.2em] transition-all duration-300 ${
                  isActive
                    ? 'opacity-100 translate-x-0 text-cyan-neon'
                    : 'opacity-0 translate-x-2 text-ink-secondary group-hover:opacity-100 group-hover:translate-x-0'
                }`}
              >
                {item.index} {item.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'h-6 w-[3px] bg-gradient-to-b from-violet-electric to-cyan-neon shadow-[0_0_10px_rgba(34,211,238,0.75)]'
                    : 'h-1.5 w-1.5 bg-white/25 group-hover:bg-cyan-neon/70 group-hover:scale-125'
                }`}
              />
            </a>
          );
        })}
      </nav>
    </>
  );
};

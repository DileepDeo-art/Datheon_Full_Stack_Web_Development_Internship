import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../lib/theme';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  compact = false,
  className = '',
}) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`group inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-elevated/75 text-ink-primary backdrop-blur-md transition-all duration-300 hover:border-cyan-neon/60 hover:text-cyan-neon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-neon ${
        compact ? 'h-9 w-9' : 'px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em]'
      } ${className}`}
    >
      <span className="relative flex h-4 w-4 items-center justify-center">
        {isDark ? (
          <Sun className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
        ) : (
          <Moon className="h-4 w-4 transition-transform duration-500 group-hover:-rotate-12" />
        )}
      </span>
      {!compact && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
    </button>
  );
};

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: 'rgb(var(--c-void) / <alpha-value>)',
        obsidian: 'rgb(var(--c-obsidian) / <alpha-value>)',
        elevated: 'rgb(var(--c-elevated) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        violet: {
          electric: '#8B5CF6',
          deep: '#5B21B6',
          soft: 'rgb(var(--c-violet-soft) / <alpha-value>)',
        },
        cyan: {
          neon: 'rgb(var(--c-cyan-accent) / <alpha-value>)',
          soft: '#67E8F9',
        },
        blue: {
          electric: '#3B82F6',
        },
        ink: {
          primary: 'rgb(var(--c-ink-primary) / <alpha-value>)',
          secondary: 'rgb(var(--c-ink-secondary) / <alpha-value>)',
          muted: 'rgb(var(--c-ink-muted) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['"Syne"', '"Space Grotesk"', 'sans-serif'],
        heading: ['"Space Grotesk"', '"Sora"', 'sans-serif'],
        editorial: ['"Sora"', '"Inter"', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 24s linear infinite',
        'spin-reverse-slow': 'spin-reverse 32s linear infinite',
        'float-slow': 'float 7s ease-in-out infinite',
        'sweep': 'sweep 2.8s linear infinite',
      },
      keyframes: {
        'spin-reverse': {
          from: { transform: 'rotate(360deg)' },
          to: { transform: 'rotate(0deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        sweep: {
          '0%': { transform: 'translateX(-120%) skewX(-18deg)' },
          '100%': { transform: 'translateX(220%) skewX(-18deg)' },
        },
      },
      boxShadow: {
        'glow-violet': '0 0 40px -8px rgba(139, 92, 246, 0.45)',
        'glow-cyan': '0 0 40px -8px rgba(34, 211, 238, 0.4)',
        'glow-blue': '0 0 40px -8px rgba(59, 130, 246, 0.35)',
      },
    },
  },
  plugins: [],
};

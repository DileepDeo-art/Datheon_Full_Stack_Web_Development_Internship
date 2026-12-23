import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Command, Sparkles, Terminal, X } from 'lucide-react';
import { projects } from '../../data/projects';
import { personal } from '../../data/personal';
import { navigation } from '../../data/navigation';

interface NeuralTerminalProps {
  onSelectProject: (slug: string) => void;
  onReplayIntro: () => void;
}

interface CommandItem {
  id: string;
  group: 'Navigation' | 'Projects' | 'Actions';
  label: string;
  sublabel: string;
  action: () => void;
}

export const NeuralTerminal: React.FC<NeuralTerminalProps> = ({
  onSelectProject,
  onReplayIntro,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [open]);

  const commands = useMemo<CommandItem[]>(() => {
    const navItems: CommandItem[] = navigation.map((n) => ({
      id: `nav-${n.id}`,
      group: 'Navigation',
      label: `Jump to ${n.label}`,
      sublabel: `Section ${n.index}`,
      action: () => {
        document.querySelector(n.href)?.scrollIntoView({ behavior: 'smooth' });
        setOpen(false);
      },
    }));

    const projItems: CommandItem[] = projects.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Projects',
      label: p.title,
      sublabel: `${p.status} · ${p.subtitle}`,
      action: () => {
        onSelectProject(p.slug);
        setOpen(false);
      },
    }));

    const actionItems: CommandItem[] = [
      {
        id: 'act-intro',
        group: 'Actions',
        label: 'Replay Opening Sequence',
        sublabel: 'Trigger the 9-scene cinematic preloader',
        action: () => {
          setOpen(false);
          onReplayIntro();
        },
      },
      {
        id: 'act-github',
        group: 'Actions',
        label: 'Open GitHub Profile',
        sublabel: 'github.com/DileepDeo-art',
        action: () => {
          window.open('https://github.com/DileepDeo-art', '_blank', 'noopener,noreferrer');
          setOpen(false);
        },
      },
      {
        id: 'act-linkedin',
        group: 'Actions',
        label: 'Open LinkedIn Profile',
        sublabel: 'linkedin.com/in/dileep-prasad-deo-3380103a8',
        action: () => {
          window.open(
            'https://www.linkedin.com/in/dileep-prasad-deo-3380103a8/',
            '_blank',
            'noopener,noreferrer'
          );
          setOpen(false);
        },
      },
      {
        id: 'act-email',
        group: 'Actions',
        label: 'Email Dileep Prasad Deo',
        sublabel: 'dileepdeo2006@gmail.com',
        action: () => {
          window.location.href = 'mailto:dileepdeo2006@gmail.com';
          setOpen(false);
        },
      },
      {
        id: 'act-omnilang',
        group: 'Actions',
        label: 'Launch OMNILANG AI Live',
        sublabel: 'omnilang-ai.vercel.app',
        action: () => {
          window.open('https://omnilang-ai.vercel.app', '_blank', 'noopener,noreferrer');
          setOpen(false);
        },
      },
    ];

    return [...navItems, ...projItems, ...actionItems];
  }, [onReplayIntro, onSelectProject]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.sublabel.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  return (
    <>
      {/* Subtle floating explorer trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open Universe Command Navigator (Ctrl+K)"
        data-cursor-label="EXPLORE"
        className="fixed bottom-6 left-6 z-[65] hidden items-center gap-2 rounded-full border border-white/10 bg-obsidian/80 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-secondary backdrop-blur-xl transition-all duration-300 hover:border-cyan-neon/50 hover:text-ink-primary hover:shadow-glow-cyan md:inline-flex"
      >
        <Terminal className="h-3.5 w-3.5 text-cyan-neon" />
        <span>Command</span>
        <kbd className="ml-1 inline-flex items-center gap-0.5 rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[9px] text-ink-primary">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[140] flex items-start justify-center bg-void/80 px-4 pt-[14vh] backdrop-blur-md"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="DILEEP.DEO Universe Command Palette"
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/12 bg-obsidian/95 shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
                <Sparkles className="h-4 w-4 text-cyan-neon shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Navigate DILEEP.DEO — search projects, sections, actions..."
                  className="w-full bg-transparent text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close command palette"
                  className="rounded-lg p-1 text-ink-secondary hover:bg-white/5 hover:text-ink-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[52vh] overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <p className="py-10 text-center font-mono text-xs text-ink-secondary">
                    No matching coordinates found for &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  filtered.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.action}
                      className="group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.06]"
                    >
                      <div>
                        <p className="text-sm font-medium text-ink-primary group-hover:text-cyan-neon transition-colors">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-ink-secondary">{item.sublabel}</p>
                      </div>
                      <span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-ink-muted">
                        {item.group}
                        <ArrowRight className="h-3 w-3 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 group-hover:text-cyan-neon" />
                      </span>
                    </button>
                  ))
                )}
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.08] bg-void/60 px-4 py-2.5 font-mono text-[10px] text-ink-muted">
                <span>Interactive navigator experiment (local only · no AI backend)</span>
                <span className="text-violet-soft">{personal.brand}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

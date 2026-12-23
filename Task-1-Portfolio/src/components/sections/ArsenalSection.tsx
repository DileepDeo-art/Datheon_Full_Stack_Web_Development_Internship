import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { SkillCategoryKey, SkillNode, skillCategories, skills } from '../../data/skills';

const accentColor: Record<SkillNode['accent'], { dot: string; ring: string; text: string }> = {
  violet: {
    dot: 'bg-violet-electric shadow-[0_0_18px_rgba(139,92,246,0.75)]',
    ring: 'border-violet-electric/55 bg-violet-electric/15',
    text: 'text-violet-soft',
  },
  cyan: {
    dot: 'bg-cyan-neon shadow-[0_0_18px_rgba(34,211,238,0.75)]',
    ring: 'border-cyan-neon/55 bg-cyan-neon/15',
    text: 'text-cyan-neon',
  },
  blue: {
    dot: 'bg-blue-electric shadow-[0_0_18px_rgba(59,130,246,0.75)]',
    ring: 'border-blue-electric/55 bg-blue-electric/15',
    text: 'text-blue-300',
  },
};

export const ArsenalSection: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<SkillCategoryKey>('all');
  const [selected, setSelected] = useState<SkillNode>(skills[0]); // Python by default

  const edges = useMemo(() => {
    const seen = new Set<string>();
    const list: { from: SkillNode; to: SkillNode; key: string }[] = [];
    for (const s of skills) {
      for (const targetId of s.connections) {
        const key = [s.id, targetId].sort().join('--');
        if (seen.has(key)) continue;
        seen.add(key);
        const target = skills.find((x) => x.id === targetId);
        if (target) list.push({ from: s, to: target, key });
      }
    }
    return list;
  }, []);

  const isHighlighted = (node: SkillNode) =>
    activeCategory === 'all' || node.category === activeCategory;

  const isConnectedToSelected = (node: SkillNode) =>
    selected.id === node.id ||
    selected.connections.includes(node.id) ||
    node.connections.includes(selected.id);

  const visibleList = useMemo(
    () =>
      activeCategory === 'all'
        ? skills
        : skills.filter((s) => s.category === activeCategory),
    [activeCategory]
  );

  return (
    <section
      id="arsenal"
      className="relative overflow-hidden bg-void py-24 sm:py-32"
    >
      <div aria-hidden="true" className="cyber-divider pointer-events-none absolute inset-x-0 top-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(139,92,246,0.14),transparent_58%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-5 flex items-center gap-4">
              <span className="font-mono text-xs tracking-[0.26em] text-cyan-neon">04</span>
              <span className="h-px w-12 bg-gradient-to-r from-cyan-neon to-transparent" />
              <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-ink-secondary">
                Technology Constellation
              </span>
            </div>
            <h2
              className="font-display font-extrabold uppercase leading-[0.92] tracking-[-0.03em] text-ink-primary"
              style={{ fontSize: 'clamp(2.4rem, 5.5vw, 4.7rem)' }}
            >
              MY DIGITAL{' '}
              <span className="text-gradient-universe">ARSENAL.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-ink-secondary">
            Explore how languages, AI frameworks, vision models, and web tools connect inside my
            workflow. Honest descriptive labels only — no arbitrary percentages.
          </p>
        </div>

        {/* Category Filters */}
        <div className="mb-10 flex flex-wrap gap-2">
          {skillCategories.map((cat) => {
            const active = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`relative rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition-all ${
                  active
                    ? 'border border-cyan-neon/60 bg-cyan-neon/15 text-ink-primary shadow-[0_0_24px_rgba(34,211,238,0.18)]'
                    : 'border border-white/10 bg-obsidian/60 text-ink-secondary hover:border-white/25 hover:text-ink-primary'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Interactive Constellation Stage (Desktop / Tablet) + Inspector */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Map */}
          <div className="hud-panel relative hidden min-h-[470px] overflow-hidden rounded-[30px] p-4 md:block lg:col-span-8">
            <div className="pointer-events-none absolute inset-0 bg-cyber-grid-fine opacity-45" />
            {/* Animated radar sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 opacity-30"
            >
              <div
                className="h-full w-full rounded-full animate-radar-spin"
                style={{
                  background:
                    'conic-gradient(from 0deg, transparent 0deg, transparent 300deg, rgba(34,211,238,0.28) 360deg)',
                }}
              />
            </div>
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-neon/[0.08]" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-electric/[0.09]" />

            {/* Connection filaments SVG */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {edges.map(({ from, to, key }) => {
                const activeEdge =
                  (selected.id === from.id || selected.id === to.id) &&
                  (isHighlighted(from) || isHighlighted(to));
                const dim = activeCategory !== 'all' && !isHighlighted(from) && !isHighlighted(to);
                return (
                  <line
                    key={key}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={activeEdge ? '#22D3EE' : '#6366F1'}
                    strokeWidth={activeEdge ? 0.38 : 0.16}
                    strokeOpacity={activeEdge ? 0.85 : dim ? 0.04 : 0.22}
                  />
                );
              })}
            </svg>

            {/* Constellation Nodes */}
            {skills.map((node) => {
              const highlighted = isHighlighted(node);
              const isSelected = selected.id === node.id;
              const linked = isConnectedToSelected(node);
              const palette = accentColor[node.accent];
              const dotSize =
                node.size === 'lg' ? 'h-3.5 w-3.5' : node.size === 'md' ? 'h-2.5 w-2.5' : 'h-2 w-2';

              return (
                <button
                  key={node.id}
                  type="button"
                  onMouseEnter={() => setSelected(node)}
                  onFocus={() => setSelected(node)}
                  onClick={() => setSelected(node)}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  aria-label={`${node.name} — ${node.categoryLabel}`}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 transition-all duration-300 focus-visible:outline-none ${
                    highlighted || linked ? 'opacity-100 z-20' : 'opacity-20 z-10'
                  } ${isSelected ? 'scale-110 z-30' : 'hover:scale-105'}`}
                >
                  <span
                    className={`flex items-center justify-center rounded-full border p-1.5 transition-all ${
                      isSelected
                        ? `${palette.ring} scale-125`
                        : 'border-white/10 bg-void/70 group-hover:border-cyan-neon/50'
                    }`}
                  >
                    <span className={`block rounded-full ${dotSize} ${palette.dot}`} />
                  </span>
                  <span
                    className={`whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[9px] tracking-[0.08em] backdrop-blur-sm transition-colors ${
                      isSelected
                        ? 'bg-void/90 text-ink-primary border border-cyan-neon/40'
                        : 'bg-void/65 text-ink-secondary group-hover:text-ink-primary'
                    }`}
                  >
                    {node.name}
                  </span>
                </button>
              );
            })}

            <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-ink-muted">
              <span>Hover or select any node to trace links</span>
              <span>{skills.length} Technologies Mapped</span>
            </div>
          </div>

          {/* Right Inspector Panel */}
          <div className="hud-panel animated-border-glow flex flex-col justify-between rounded-[30px] p-7 lg:col-span-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-void/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-neon">
                    <Sparkles className="h-3 w-3" />
                    {selected.categoryLabel}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                    Node Active
                  </span>
                </div>

                <h3 className="font-display text-3xl font-extrabold tracking-tight text-ink-primary">
                  {selected.name}
                </h3>

                <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-violet-electric/35 bg-violet-electric/12 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-violet-soft">
                  {selected.level}
                </div>

                <p className="mt-5 text-sm leading-relaxed text-ink-secondary">
                  {selected.description}
                </p>

                <div className="mt-7 border-t border-white/[0.08] pt-5">
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                    Connected Technologies
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selected.connections.map((connId) => {
                      const target = skills.find((s) => s.id === connId);
                      if (!target) return null;
                      return (
                        <button
                          key={connId}
                          type="button"
                          onClick={() => setSelected(target)}
                          className="rounded-full border border-white/12 bg-void/70 px-3 py-1 font-mono text-[10px] text-ink-secondary transition-colors hover:border-cyan-neon/50 hover:text-cyan-neon"
                        >
                          {target.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <p className="mt-8 border-t border-white/[0.06] pt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-ink-muted">
              Proficiency labels reflect honest academic &amp; project usage.
            </p>
          </div>
        </div>

        {/* Mobile / Compact Interactive Grid */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:hidden">
          {visibleList.map((node) => {
            const active = selected.id === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelected(node)}
                className={`rounded-2xl border p-3.5 text-left transition-all ${
                  active
                    ? 'border-cyan-neon/60 bg-cyan-neon/10'
                    : 'border-white/10 bg-obsidian/70'
                }`}
              >
                <p className="font-heading text-sm font-semibold text-ink-primary">{node.name}</p>
                <p className="mt-0.5 font-mono text-[9px] text-ink-muted">{node.level}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

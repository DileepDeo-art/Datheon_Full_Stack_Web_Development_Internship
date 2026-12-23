import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Github, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  ProjectCategory,
  ProjectItem,
  ProjectStatus,
  projectFilterCategories,
  projectStatuses,
  projects,
} from '../../data/projects';
import { SmartImage } from '../ui/SmartImage';
import { ProjectArtwork } from './ProjectArtwork';
import { TiltCard } from './TiltCard';

interface ProjectArchiveProps {
  onSelectProject: (project: ProjectItem) => void;
}

export const ProjectArchive: React.FC<ProjectArchiveProps> = ({ onSelectProject }) => {
  const [activeCategory, setActiveCategory] = useState<'All' | ProjectCategory>('All');
  const [activeStatus, setActiveStatus] = useState<'All' | ProjectStatus>('All');
  const [activeTech, setActiveTech] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const allTechnologies = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      p.technologies.forEach((t) => {
        if (!t.includes('Updating')) set.add(t);
      });
    });
    return ['All', ...Array.from(set).sort()];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const catOk =
        activeCategory === 'All' || p.filterCategories.includes(activeCategory);
      const statusOk = activeStatus === 'All' || p.status === activeStatus;
      const techOk = activeTech === 'All' || p.technologies.includes(activeTech);
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q));
      return catOk && statusOk && techOk && qOk;
    });
  }, [activeCategory, activeStatus, activeTech, query]);

  const hasFilters =
    activeCategory !== 'All' || activeStatus !== 'All' || activeTech !== 'All' || query.trim() !== '';

  const resetAll = () => {
    setActiveCategory('All');
    setActiveStatus('All');
    setActiveTech('All');
    setQuery('');
  };

  return (
    <section
      id="archive"
      className="relative overflow-hidden bg-obsidian py-24 sm:py-32"
    >
      <div aria-hidden="true" className="cyber-divider pointer-events-none absolute inset-x-0 top-0" />
      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-cyan-neon mb-3">
              Complete Project Archive // {projects.length} Entries
            </p>
            <h2
              className="font-display font-extrabold uppercase leading-[0.94] tracking-[-0.03em] text-ink-primary"
              style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4rem)' }}
            >
              ALL <span className="text-gradient-accent">EXPERIMENTS.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px] sm:flex-initial sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects or stack..."
                aria-label="Search projects"
                className="w-full rounded-full border border-white/12 bg-void/80 py-2.5 pl-10 pr-4 text-sm text-ink-primary placeholder:text-ink-muted focus:border-cyan-neon/60 focus:outline-none focus:ring-1 focus:ring-cyan-neon/40"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                showFilters || activeStatus !== 'All' || activeTech !== 'All'
                  ? 'border-cyan-neon/50 bg-cyan-neon/10 text-cyan-neon'
                  : 'border-white/12 bg-void/80 text-ink-secondary hover:text-ink-primary'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Refine</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {projectFilterCategories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`relative rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? 'text-void font-semibold'
                    : 'border border-white/10 text-ink-secondary hover:border-white/25 hover:text-ink-primary'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="archive-cat-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 z-0 rounded-full bg-gradient-to-r from-violet-electric via-blue-electric to-cyan-neon"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Secondary Refine Drawer: Status + Technology */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mb-8 overflow-hidden"
            >
              <div className="grid grid-cols-1 gap-5 rounded-2xl border border-white/10 bg-void/70 p-5 md:grid-cols-2">
                <div>
                  <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                    Filter by Status
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {projectStatuses.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setActiveStatus(st)}
                        className={`rounded-full border px-3 py-1 font-mono text-[10px] transition-colors ${
                          activeStatus === st
                            ? 'border-cyan-neon/60 bg-cyan-neon/15 text-cyan-neon'
                            : 'border-white/10 text-ink-secondary hover:border-white/25 hover:text-ink-primary'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                    Filter by Technology
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {allTechnologies.map((tech) => (
                      <button
                        key={tech}
                        type="button"
                        onClick={() => setActiveTech(tech)}
                        className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                          activeTech === tech
                            ? 'border-violet-electric/60 bg-violet-electric/20 text-violet-soft'
                            : 'border-white/10 text-ink-secondary hover:border-white/25 hover:text-ink-primary'
                        }`}
                      >
                        {tech}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Result Count */}
        <div
          aria-live="polite"
          className="mb-8 flex items-center justify-between border-b border-white/[0.08] pb-4 font-mono text-[11px] text-ink-secondary"
        >
          <span>
            Showing <strong className="text-ink-primary">{filtered.length}</strong> of{' '}
            {projects.length} documented projects
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-cyan-neon hover:underline"
            >
              <X className="h-3 w-3" />
              Reset filters
            </button>
          )}
        </div>

        {/* Archive Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-void/50 py-20 text-center">
            <p className="font-display text-xl font-bold text-ink-primary">
              No projects match those filters.
            </p>
            <p className="mt-2 text-sm text-ink-secondary">
              Try clearing a technology filter or broadening your search term.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-5 rounded-full border border-cyan-neon/50 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-cyan-neon hover:bg-cyan-neon/10"
            >
              Show All {projects.length} Projects
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((project) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <TiltCard
                    maxTilt={5}
                    cursorLabel="VIEW PROJECT"
                    onClick={() => onSelectProject(project)}
                    className="holo-card group flex flex-col overflow-hidden rounded-3xl border border-white/[0.09] bg-void/85 transition-colors duration-300 hover:border-cyan-neon/45"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <SmartImage
                        src={project.thumbnail}
                        alt={`${project.title} thumbnail`}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        fallback={<ProjectArtwork theme={project.visualTheme} />}
                      />
                      <span className="absolute left-3.5 top-3.5 rounded-full border border-white/20 bg-[#040507]/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[#F5F5F7] backdrop-blur-md">
                        {project.number}
                      </span>
                      <span className="absolute right-3.5 top-3.5 rounded-full border border-cyan-400/40 bg-[#040507]/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan-300 backdrop-blur-md">
                        {project.status}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-xl font-bold tracking-tight text-ink-primary group-hover:text-cyan-neon transition-colors">
                        {project.title}
                      </h3>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                        {project.subtitle}
                      </p>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-secondary line-clamp-3">
                        {project.shortDescription}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[9px] text-ink-secondary"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.technologies.length > 4 && (
                          <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[9px] text-ink-muted">
                            +{project.technologies.length - 4}
                          </span>
                        )}
                      </div>

                      <div
                        className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-primary transition-colors hover:text-cyan-neon"
                        >
                          <span>Details</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        <div className="flex items-center gap-2">
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} GitHub repository`}
                              className="rounded-full border border-white/12 p-1.5 text-ink-secondary transition-colors hover:border-cyan-neon/50 hover:text-ink-primary"
                            >
                              <Github className="h-3.5 w-3.5" />
                            </a>
                          )}
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} live site`}
                              className="rounded-full border border-cyan-neon/35 p-1.5 text-cyan-neon transition-colors hover:bg-cyan-neon/10"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
};

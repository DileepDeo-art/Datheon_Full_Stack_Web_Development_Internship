import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Github, Sparkles } from 'lucide-react';
import { ProjectItem, projects } from '../../data/projects';
import { SmartImage } from '../ui/SmartImage';
import { ProjectArtwork } from './ProjectArtwork';
import { TiltCard } from './TiltCard';

interface FeaturedProjectsProps {
  onSelectProject: (project: ProjectItem) => void;
}

const statusTone: Record<ProjectItem['status'], string> = {
  'Live Web App': 'border-cyan-neon/45 bg-cyan-neon/10 text-cyan-neon',
  'Active Development': 'border-violet-electric/45 bg-violet-electric/12 text-violet-soft',
  'Experimental Build': 'border-blue-electric/45 bg-blue-electric/12 text-blue-300',
  Prototype: 'border-white/20 bg-white/[0.06] text-ink-primary',
  'Details Updating': 'border-dashed border-white/25 bg-white/[0.03] text-ink-secondary',
};

export const FeaturedProjects: React.FC<FeaturedProjectsProps> = ({ onSelectProject }) => {
  const featured = projects.filter((p) => p.featured);

  return (
    <section id="projects" className="relative overflow-hidden bg-void py-24 sm:py-32">
      <div aria-hidden="true" className="cyber-divider pointer-events-none absolute inset-x-0 top-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(59,130,246,0.14),transparent_46%),radial-gradient(ellipse_at_12%_60%,rgba(139,92,246,0.15),transparent_48%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="mb-5 flex items-center gap-4">
              <span className="font-mono text-xs tracking-[0.26em] text-violet-soft">03</span>
              <span className="h-px w-12 bg-gradient-to-r from-violet-electric to-transparent" />
              <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-ink-secondary">
                Selected Works · Featured Universe
              </span>
            </div>
            <h2
              className="font-display font-extrabold uppercase leading-[0.92] tracking-[-0.03em] text-ink-primary"
              style={{ fontSize: 'clamp(2.5rem, 5.6vw, 4.8rem)' }}
            >
              FEATURED{' '}
              <span className="text-gradient-universe">SYSTEMS.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-ink-secondary">
            Four flagship builds across multilingual AI, pose-based fitness recognition, and
            touchless computer vision — each crafted with its own interactive identity.
          </p>
        </div>

        {/* Alternating Editorial Showcases */}
        <div className="space-y-16 lg:space-y-24">
          {featured.map((project, idx) => {
            const isFullBleed = project.featuredLayout === 'fullbleed';
            const isPanoramic = project.featuredLayout === 'panoramic';
            const isSplitRight = project.featuredLayout === 'split-right';

            if (isFullBleed) {
              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="group"
                >
                  <TiltCard
                    maxTilt={3.2}
                    cursorLabel="VIEW PROJECT"
                    onClick={() => onSelectProject(project)}
                    className="holo-card animated-border-glow overflow-hidden rounded-[32px] bg-obsidian/92 shadow-[0_32px_90px_rgba(0,0,0,0.72)] transition-colors duration-500"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12">
                      {/* Large cinematic artwork stage */}
                      <div className="relative min-h-[300px] sm:min-h-[390px] lg:col-span-7 lg:min-h-[460px] overflow-hidden">
                        <SmartImage
                          src={project.preview}
                          alt={`${project.title} preview`}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          fallback={<ProjectArtwork theme={project.visualTheme} />}
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-obsidian" />
                        <span className="absolute left-6 top-6 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/45 bg-[#040507]/80 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300 backdrop-blur-md">
                          <Sparkles className="h-3 w-3" />
                          Flagship // {project.number}
                        </span>
                      </div>

                      {/* Editorial narrative */}
                      <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5 lg:p-12">
                        <div>
                          <div className="mb-4 flex flex-wrap items-center gap-2.5">
                            <span
                              className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] ${statusTone[project.status]}`}
                            >
                              {project.status}
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                              {project.subtitle}
                            </span>
                          </div>
                          <h3 className="font-display text-3xl font-extrabold tracking-tight text-ink-primary sm:text-5xl">
                            {project.title}
                          </h3>
                          <p className="mt-5 text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                            {project.shortDescription}
                          </p>
                          <div className="mt-6 flex flex-wrap gap-2">
                            {project.technologies.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[10px] text-ink-secondary"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div
                          className="mt-9 flex flex-wrap items-center gap-3 pt-6 border-t border-white/[0.08]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectProject(project)}
                            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-electric to-cyan-neon px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-transform hover:scale-[1.03]"
                          >
                            <span>View Details</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-cyan-neon/40 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-neon transition-colors hover:bg-cyan-neon/10"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Live Demo
                            </a>
                          )}
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-secondary transition-colors hover:border-white/35 hover:text-ink-primary"
                            >
                              <Github className="h-3.5 w-3.5" />
                              Code
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                </motion.article>
              );
            }

            if (isPanoramic) {
              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="group"
                >
                  <TiltCard
                    maxTilt={3.5}
                    cursorLabel="VIEW PROJECT"
                    onClick={() => onSelectProject(project)}
                    className="holo-card animated-border-glow relative overflow-hidden rounded-[32px] bg-obsidian transition-colors duration-500"
                  >
                    <div className="relative h-[340px] sm:h-[400px] w-full overflow-hidden">
                      <SmartImage
                        src={project.preview}
                        alt={`${project.title} preview`}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        fallback={<ProjectArtwork theme={project.visualTheme} />}
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040507] via-[#040507]/65 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10 lg:p-12 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between text-[#F5F5F7]">
                        <div className="max-w-2xl">
                          <div className="mb-3 flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-xs text-violet-300">
                              // {project.number}
                            </span>
                            <span
                              className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] ${statusTone[project.status]}`}
                            >
                              {project.status}
                            </span>
                          </div>
                          <h3 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                            {project.title}
                          </h3>
                          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                            {project.shortDescription}
                          </p>
                        </div>

                        <div
                          className="flex flex-wrap items-center gap-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectProject(project)}
                            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#040507]/85 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white backdrop-blur-md transition-colors hover:border-cyan-400 hover:text-cyan-300"
                          >
                            <span>View Details</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#040507]/75 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-200 backdrop-blur-md transition-colors hover:text-white"
                            >
                              <Github className="h-3.5 w-3.5" />
                              GitHub
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                </motion.article>
              );
            }

            // Asymmetric Split Layouts (Left / Right alternating)
            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.22 }}
                transition={{ duration: 0.8, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
              >
                <div
                  className={`lg:col-span-7 ${isSplitRight ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  <TiltCard
                    maxTilt={4.5}
                    cursorLabel="VIEW PROJECT"
                    onClick={() => onSelectProject(project)}
                    className="holo-card group overflow-hidden rounded-[28px] border border-white/10 bg-obsidian transition-colors duration-500 hover:border-violet-electric/50"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <SmartImage
                        src={project.preview}
                        alt={`${project.title} preview`}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        fallback={<ProjectArtwork theme={project.visualTheme} />}
                      />
                    </div>
                  </TiltCard>
                </div>

                <div
                  className={`lg:col-span-5 ${isSplitRight ? 'lg:order-1' : 'lg:order-2'}`}
                >
                  <div className="flex flex-wrap items-center gap-2.5 mb-4">
                    <span className="font-mono text-xs tracking-[0.2em] text-cyan-neon">
                      {project.number}
                    </span>
                    <span
                      className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] ${statusTone[project.status]}`}
                    >
                      {project.status}
                    </span>
                  </div>
                  <h3 className="font-display text-3xl font-extrabold tracking-tight text-ink-primary sm:text-4xl">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.16em] text-ink-muted">
                    {project.subtitle}
                  </p>
                  <p className="mt-5 text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                    {project.shortDescription}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/10 bg-elevated/60 px-3 py-1 font-mono text-[10px] text-ink-secondary"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      data-cursor-label="OPEN"
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-elevated/80 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-primary transition-all hover:border-cyan-neon hover:text-cyan-neon"
                    >
                      <span>View Details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-secondary transition-colors hover:border-white/35 hover:text-ink-primary"
                      >
                        <Github className="h-3.5 w-3.5" />
                        Source
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

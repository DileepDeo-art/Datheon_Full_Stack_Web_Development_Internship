import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  Github,
  Layers,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import { ProjectItem, projects } from '../../data/projects';
import { SmartImage } from '../ui/SmartImage';
import { ProjectArtwork } from './ProjectArtwork';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onNavigate: (project: ProjectItem) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onNavigate,
}) => {
  const [galleryIdx, setGalleryIdx] = useState(0);

  useEffect(() => {
    setGalleryIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const currentIdx = projects.findIndex((p) => p.id === project.id);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') {
        const next = projects[(currentIdx + 1) % projects.length];
        onNavigate(next);
      } else if (e.key === 'ArrowLeft') {
        const prev = projects[(currentIdx - 1 + projects.length) % projects.length];
        onNavigate(prev);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose, onNavigate]);

  const currentIdx = project ? projects.findIndex((p) => p.id === project.id) : -1;
  const prevProject =
    currentIdx >= 0 ? projects[(currentIdx - 1 + projects.length) % projects.length] : null;
  const nextProject =
    currentIdx >= 0 ? projects[(currentIdx + 1) % projects.length] : null;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[150] flex items-center justify-center bg-void/90 p-0 sm:p-5 lg:p-8 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} project dossier`}
        >
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 36, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="animated-border-glow relative flex h-full w-full max-w-5xl flex-col overflow-hidden bg-obsidian sm:h-[90vh] sm:rounded-[30px] sm:shadow-[0_40px_120px_rgba(0,0,0,0.9)]"
          >
            {/* Sticky Top Bar */}
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-obsidian/95 px-5 py-4 backdrop-blur-md sm:px-8">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-cyan-neon">
                  DILEEP.DEO // PROJECT {project.number}
                </span>
                <span className="hidden h-3 w-px bg-white/15 sm:inline-block" />
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-ink-secondary sm:inline-block">
                  {project.status}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project detail view"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-ink-secondary transition-colors hover:border-cyan-neon/60 hover:text-ink-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-7 sm:px-8 sm:py-10">
              {/* Hero Media Gallery */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-void">
                <SmartImage
                  src={project.gallery[galleryIdx] || project.preview}
                  alt={`${project.title} screenshot ${galleryIdx + 1}`}
                  className="h-full w-full object-cover"
                  fallback={<ProjectArtwork theme={project.visualTheme} />}
                />
                {project.gallery.length > 1 && (
                  <div className="absolute bottom-3 right-3 flex items-center gap-2 rounded-full border border-white/15 bg-void/80 px-2 py-1 backdrop-blur-md">
                    {project.gallery.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setGalleryIdx(idx)}
                        aria-label={`View gallery slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          galleryIdx === idx ? 'w-6 bg-cyan-neon' : 'w-2 bg-white/30 hover:bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Title & Links */}
              <div className="mt-8 flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-soft">
                    {project.category}
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink-primary sm:text-5xl">
                    {project.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-ink-secondary">{project.subtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-electric to-cyan-neon px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Live Website
                    </a>
                  )}
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-elevated px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-primary transition-colors hover:border-cyan-neon/60"
                    >
                      <Github className="h-4 w-4" />
                      GitHub Repo
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-white/15 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                      Repo link not yet published
                    </span>
                  )}
                </div>
              </div>

              {/* Status Banner */}
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-cyan-neon/20 bg-cyan-neon/[0.04] p-4 text-xs text-ink-secondary">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-cyan-neon" />
                <div>
                  <span className="font-mono uppercase tracking-[0.16em] text-cyan-neon">
                    Status: {project.status}
                  </span>
                  <p className="mt-0.5">{project.statusNote}</p>
                </div>
              </div>

              {/* Overview & Objective */}
              <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
                <div className="md:col-span-7 space-y-4">
                  <h3 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
                    <Compass className="h-3.5 w-3.5 text-violet-soft" />
                    Overview
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                    {project.fullDescription}
                  </p>
                </div>
                <div className="md:col-span-5 rounded-2xl border border-white/[0.08] bg-void/65 p-5 space-y-3">
                  <h3 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
                    <Target className="h-3.5 w-3.5 text-cyan-neon" />
                    Problem Statement / Objective
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-primary/90">{project.objective}</p>
                </div>
              </div>

              {/* Features & Stack */}
              <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-12">
                <div className="md:col-span-7">
                  <h3 className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
                    <CheckCircle2 className="h-3.5 w-3.5 text-cyan-neon" />
                    Core Features
                  </h3>
                  <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {project.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-void/50 p-3 text-xs leading-relaxed text-ink-primary/90"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-neon" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-5">
                  <h3 className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
                    <Layers className="h-3.5 w-3.5 text-violet-soft" />
                    Technology Stack
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/12 bg-elevated px-3.5 py-1.5 font-mono text-xs text-ink-primary"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {project.modules && (
                    <div className="mt-6">
                      <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                        Modules
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {project.modules.map((m) => (
                          <span
                            key={m}
                            className="rounded-md border border-violet-electric/25 bg-violet-electric/10 px-2.5 py-1 font-mono text-[10px] text-violet-soft"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Technical Implementation & Challenges */}
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.08] bg-void/55 p-6">
                  <h3 className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
                    <Wrench className="h-3.5 w-3.5 text-blue-electric" />
                    Technical Implementation
                  </h3>
                  <ul className="space-y-2.5 text-xs leading-relaxed text-ink-secondary">
                    {project.technicalNotes.map((note) => (
                      <li key={note} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-blue-electric" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-void/55 p-6">
                  <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
                    Challenges &amp; Learnings
                  </h3>
                  <ul className="space-y-2.5 text-xs leading-relaxed text-ink-secondary">
                    {project.challenges.map((c) => (
                      <li key={c} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-violet-soft" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Future Improvements (Explicitly Marked Planned) */}
              <div className="mt-6 rounded-2xl border border-dashed border-violet-electric/30 bg-violet-electric/[0.04] p-6">
                <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.22em] text-violet-soft">
                  Future Improvements (Planned)
                </h3>
                <ul className="space-y-2 text-xs leading-relaxed text-ink-secondary">
                  {project.futureImprovements.map((imp) => (
                    <li key={imp} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan-neon" />
                      <span>{imp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Footer Prev / Next Switcher */}
            <div className="flex items-center justify-between border-t border-white/[0.08] bg-void/90 px-5 py-4 sm:px-8">
              {prevProject && (
                <button
                  type="button"
                  onClick={() => onNavigate(prevProject)}
                  className="group flex items-center gap-2.5 text-left transition-colors hover:text-cyan-neon"
                >
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
                      Previous
                    </p>
                    <p className="text-xs font-semibold text-ink-primary group-hover:text-cyan-neon">
                      {prevProject.title}
                    </p>
                  </div>
                </button>
              )}

              {nextProject && (
                <button
                  type="button"
                  onClick={() => onNavigate(nextProject)}
                  className="group flex items-center gap-2.5 text-right transition-colors hover:text-cyan-neon"
                >
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
                      Next
                    </p>
                    <p className="text-xs font-semibold text-ink-primary group-hover:text-cyan-neon">
                      {nextProject.title}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

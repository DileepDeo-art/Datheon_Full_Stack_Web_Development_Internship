import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileClock,
  FileText,
  GraduationCap,
} from 'lucide-react';
import { personal } from '../../data/personal';
import { useAssetAvailable } from '../../lib/assetCheck';
import { MagneticButton } from '../ui/MagneticButton';

export const ResumeSection: React.FC = () => {
  const { available, checking } = useAssetAvailable(personal.resumePath, 'pdf');
  const [showPreview, setShowPreview] = useState(false);

  return (
    <section
      id="resume"
      className="relative overflow-hidden bg-void py-24 sm:py-32"
    >
      <div aria-hidden="true" className="cyber-divider pointer-events-none absolute inset-x-0 top-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,rgba(139,92,246,0.12),transparent_48%),radial-gradient(ellipse_at_22%_70%,rgba(34,211,238,0.1),transparent_48%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-5 flex items-center gap-4">
              <span className="font-mono text-xs tracking-[0.26em] text-cyan-neon">06</span>
              <span className="h-px w-12 bg-gradient-to-r from-cyan-neon to-transparent" />
              <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-ink-secondary">
                Curriculum Vitae
              </span>
            </div>
            <h2
              className="font-display font-extrabold uppercase leading-[0.92] tracking-[-0.03em] text-ink-primary"
              style={{ fontSize: 'clamp(2.4rem, 5.4vw, 4.5rem)' }}
            >
              RESUME &amp;{' '}
              <span className="text-gradient-universe">DOSSIER.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-ink-secondary">
            A concise PDF snapshot of my education, technical stack, certification, and project
            work — ready to view inline or download directly.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="hud-panel animated-border-glow overflow-hidden rounded-[32px] p-6 sm:p-10"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Visual Resume Dossier Card */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-[360px] overflow-hidden rounded-2xl border border-white/12 bg-obsidian p-6 shadow-2xl">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-electric via-blue-electric to-cyan-neon" />
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-cyan-neon">
                      {personal.brand} // CV
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-ink-primary">
                      {personal.fullName}
                    </h3>
                    <p className="mt-0.5 font-mono text-[10px] text-ink-secondary">
                      B.Tech CSE · AI &amp; ML
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-neon/35 bg-cyan-neon/10 text-cyan-neon">
                    <FileText className="h-5 w-5" />
                  </div>
                </div>

                {/* Stylized document skeleton */}
                <div className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5">
                  <div className="h-2 w-28 rounded-full bg-violet-electric/45" />
                  <div className="h-1.5 w-full rounded-full bg-white/10" />
                  <div className="h-1.5 w-11/12 rounded-full bg-white/10" />
                  <div className="pt-2 h-2 w-24 rounded-full bg-cyan-neon/45" />
                  <div className="h-1.5 w-full rounded-full bg-white/10" />
                  <div className="h-1.5 w-4/5 rounded-full bg-white/10" />
                  <div className="pt-2 grid grid-cols-3 gap-2">
                    <div className="h-6 rounded-md border border-white/10 bg-white/[0.04]" />
                    <div className="h-6 rounded-md border border-white/10 bg-white/[0.04]" />
                    <div className="h-6 rounded-md border border-white/10 bg-white/[0.04]" />
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 font-mono text-[10px] text-ink-muted">
                  <span className="truncate pr-2">{personal.resumeFileName}</span>
                  <span className={available ? 'text-cyan-neon shrink-0' : 'text-ink-muted shrink-0'}>
                    {checking ? 'Checking…' : available ? 'PDF Ready' : 'Unavailable'}
                  </span>
                </div>
              </div>
            </div>

            {/* Info & Actions */}
            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-void/65 p-4">
                  <GraduationCap className="mb-2 h-4 w-4 text-violet-soft" />
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                    Education
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink-primary">
                    {personal.educationSummary.institute}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {personal.educationSummary.year} · CGPA {personal.educationSummary.cgpa}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-void/65 p-4">
                  <Award className="mb-2 h-4 w-4 text-cyan-neon" />
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                    Certification
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink-primary">
                    Python for Data Science &amp; ML
                  </p>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    Udemy / Pierian Training · Dec 2025
                  </p>
                </div>
              </div>

              {available ? (
                <div className="flex flex-wrap items-center gap-3.5">
                  <MagneticButton
                    href={personal.resumePath}
                    download={personal.resumeFileName}
                    variant="primary"
                    cursorLabel="DOWNLOAD"
                    ariaLabel="Download Dileep Prasad Deo Resume PDF"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Resume</span>
                  </MagneticButton>

                  <MagneticButton
                    href={personal.resumePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                    cursorLabel="OPEN PDF"
                    ariaLabel="Open Resume PDF in new tab"
                  >
                    <ExternalLink className="h-4 w-4 text-cyan-neon" />
                    <span>Open PDF</span>
                  </MagneticButton>

                  <button
                    type="button"
                    onClick={() => setShowPreview((prev) => !prev)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-elevated/65 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-primary transition-colors hover:border-cyan-neon/60 hover:text-cyan-neon"
                  >
                    {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    <span>{showPreview ? 'Hide Preview' : 'Preview Inline'}</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-start gap-3 rounded-2xl border border-dashed border-white/20 bg-void/60 p-4 text-sm text-ink-secondary">
                  <FileClock className="mt-0.5 h-5 w-5 shrink-0 text-violet-soft" />
                  <div>
                    <p className="font-semibold text-ink-primary">
                      {checking ? 'Checking resume file…' : 'Resume PDF currently unavailable'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed">
                      Place the PDF at{' '}
                      <code className="rounded bg-elevated px-1.5 py-0.5 text-ink-primary">
                        public{personal.resumePath}
                      </code>{' '}
                      to enable viewing and downloads automatically.
                    </p>
                  </div>
                </div>
              )}

              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                Source path: public{personal.resumePath}
              </p>
            </div>
          </div>

          {/* Optional Inline PDF Preview Drawer */}
          {available && showPreview && (
            <div className="mt-8 overflow-hidden rounded-2xl border border-white/12 bg-void">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-secondary">
                <span>Inline PDF Preview — {personal.resumeFileName}</span>
                <a
                  href={personal.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-neon hover:underline"
                >
                  Open full screen ↗
                </a>
              </div>
              <iframe
                src={personal.resumePath}
                title={`${personal.fullName} Resume PDF Preview`}
                className="h-[580px] w-full bg-white"
              />
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

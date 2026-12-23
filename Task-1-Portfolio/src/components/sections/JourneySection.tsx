import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, Compass, GraduationCap, ShieldCheck } from 'lucide-react';
import { journeyMilestones } from '../../data/education';
import { useReducedMotion } from '../../lib/hooks';
import { SmartImage } from '../ui/SmartImage';

gsap.registerPlugin(ScrollTrigger);

export const JourneySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !beamRef.current || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        beamRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 65%',
            end: 'bottom 70%',
            scrub: 0.6,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const iconFor = (type: string) =>
    type === 'education' ? GraduationCap : type === 'certification' ? Award : Compass;

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="relative overflow-hidden bg-obsidian py-24 sm:py-32"
    >
      <div aria-hidden="true" className="cyber-divider pointer-events-none absolute inset-x-0 top-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_22%_30%,rgba(59,130,246,0.12),transparent_48%),radial-gradient(ellipse_at_80%_75%,rgba(139,92,246,0.14),transparent_50%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="mb-16 max-w-2xl">
          <div className="mb-5 flex items-center gap-4">
            <span className="font-mono text-xs tracking-[0.26em] text-violet-soft">05</span>
            <span className="h-px w-12 bg-gradient-to-r from-violet-electric to-transparent" />
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-ink-secondary">
              Education &amp; Certifications
            </span>
          </div>
          <h2
            className="font-display font-extrabold uppercase leading-[0.92] tracking-[-0.03em] text-ink-primary"
            style={{ fontSize: 'clamp(2.4rem, 5.5vw, 4.7rem)' }}
          >
            THE JOURNEY{' '}
            <span className="text-gradient-accent">SO FAR.</span>
          </h2>
        </div>

        {/* Vertical Scroll-Scrubbed Timeline */}
        <div className="relative">
          {/* Background track */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-5 top-0 w-px bg-white/10 md:left-1/2 md:-translate-x-1/2"
          />
          {/* Animated luminous beam */}
          <div
            ref={beamRef}
            aria-hidden="true"
            className="absolute bottom-0 left-5 top-0 w-[2px] origin-top bg-gradient-to-b from-violet-electric via-blue-electric to-cyan-neon shadow-[0_0_16px_rgba(34,211,238,0.65)] md:left-1/2 md:-translate-x-1/2"
          />

          <div className="space-y-12 md:space-y-16">
            {journeyMilestones.map((m, idx) => {
              const Icon = iconFor(m.type);
              const isLeft = idx % 2 === 0;
              return (
                <div
                  key={m.id}
                  className="relative grid grid-cols-1 items-start md:grid-cols-2 md:gap-12"
                >
                  {/* Timeline Node Marker */}
                  <div
                    aria-hidden="true"
                    className="absolute left-5 top-7 z-20 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-cyan-neon/50 bg-void shadow-glow-cyan md:left-1/2"
                  >
                    <Icon className="h-4 w-4 text-cyan-neon" />
                  </div>

                  {/* Content Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 28, x: isLeft ? -20 : 20 }}
                    whileInView={{ opacity: 1, y: 0, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className={`pl-14 md:pl-0 ${
                      isLeft ? 'md:col-start-1 md:pr-8' : 'md:col-start-2 md:pl-8'
                    }`}
                  >
                    <article className="hud-panel holo-card rounded-3xl p-7 transition-colors duration-300 hover:border-cyan-neon/40 sm:p-8">
                      <span className="inline-flex items-center rounded-full border border-white/12 bg-elevated/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-neon">
                        {m.period}
                      </span>

                      <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink-primary">
                        {m.title}
                      </h3>
                      <p className="mt-1 font-heading text-sm font-medium text-violet-soft">
                        {m.organization}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-ink-muted">{m.subtitle}</p>
                      <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                        {m.description}
                      </p>

                      <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {m.highlights.map((h) => (
                          <li
                            key={h}
                            className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[11px] text-ink-primary/90"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-electric" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Certificate Visual Placeholder Slot */}
                      {m.certificatePlaceholder && (
                        <div className="mt-6 overflow-hidden rounded-2xl border border-dashed border-cyan-neon/30 bg-gradient-to-br from-elevated/60 to-void">
                          <div className="aspect-[16/8] w-full">
                            <SmartImage
                              src={m.certificatePlaceholder.imagePath}
                              alt={`${m.title} certificate`}
                              fallback={
                                <div className="flex h-full w-full flex-col items-center justify-center p-5 text-center">
                                  <ShieldCheck className="mb-2 h-7 w-7 text-cyan-neon/80" />
                                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-neon">
                                    {m.certificatePlaceholder.label}
                                  </p>
                                  <p className="mt-1 text-xs text-ink-secondary">
                                    {m.certificatePlaceholder.instructor} ·{' '}
                                    {m.certificatePlaceholder.duration} ·{' '}
                                    {m.certificatePlaceholder.completed}
                                  </p>
                                  <p className="mt-1.5 font-mono text-[9px] text-ink-muted">
                                    Optional image: public{m.certificatePlaceholder.imagePath}
                                  </p>
                                </div>
                              }
                            />
                          </div>
                        </div>
                      )}
                    </article>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Brain, Cpu, Eye, Layers, MapPin, Languages, GraduationCap } from 'lucide-react';
import { personal } from '../../data/personal';
import { useReducedMotion } from '../../lib/hooks';
import { CreatorPortrait } from '../ui/CreatorPortrait';

gsap.registerPlugin(ScrollTrigger);

const pillarIcons = [Brain, Eye, Layers, Cpu];

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const wordsContainerRef = useRef<HTMLParagraphElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !wordsContainerRef.current) return;

    const ctx = gsap.context(() => {
      const words = wordsContainerRef.current!.querySelectorAll('.manifesto-word');
      gsap.fromTo(
        words,
        { opacity: 0.16, y: 8 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: wordsContainerRef.current,
            start: 'top 82%',
            end: 'bottom 48%',
            scrub: 0.6,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const manifestoWords = personal.manifestoWords.split(' ');

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden bg-obsidian py-24 sm:py-32 lg:py-40"
    >
      <div aria-hidden="true" className="cyber-divider pointer-events-none absolute inset-x-0 top-0" />
      {/* Distinct ambient composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(139,92,246,0.16),transparent_48%),radial-gradient(ellipse_at_88%_75%,rgba(34,211,238,0.12),transparent_48%)]"
      />
      {/* Animated holographic orbital ring system */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-16 h-[430px] w-[430px] rounded-full border border-dashed border-violet-electric/18 animate-spin-slow"
      >
        <span className="absolute left-1/2 -top-1.5 h-3 w-3 -translate-x-1/2 rounded-full bg-violet-electric shadow-[0_0_16px_#8B5CF6]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 top-32 h-[300px] w-[300px] rounded-full border border-cyan-neon/16 animate-spin-reverse-slow"
      >
        <span className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-cyan-neon shadow-[0_0_14px_#22D3EE]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        {/* Section Eyebrow */}
        <div className="mb-10 flex items-center gap-4">
          <span className="font-mono text-xs tracking-[0.26em] text-cyan-neon">02</span>
          <span className="h-px w-12 bg-gradient-to-r from-cyan-neon to-transparent" />
          <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-ink-secondary">
            Identity &amp; Philosophy
          </span>
        </div>

        {/* Giant Asymmetric Editorial Headline + Original Profile Photo */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <h2
              className="font-display font-extrabold uppercase leading-[0.9] tracking-[-0.03em] text-ink-primary"
              style={{ fontSize: 'clamp(2.8rem, 6.2vw, 5.4rem)' }}
            >
              BEYOND
              <br />
              <span className="text-stroke-subtle">THE</span>{' '}
              <span className="text-gradient-accent">CODE.</span>
            </h2>

            <p className="max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              {personal.introduction}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="px-4 sm:px-6 lg:col-span-5"
          >
            <CreatorPortrait variant="about" />
          </motion.div>
        </div>

        {/* Scroll-Scrubbed Word-Reveal Manifesto */}
        <div className="my-16 border-y border-white/[0.08] py-14 sm:my-20 sm:py-20">
          <p
            ref={wordsContainerRef}
            className="max-w-5xl font-editorial font-light leading-[1.35] tracking-[-0.015em] text-ink-primary"
            style={{ fontSize: 'clamp(1.45rem, 3.1vw, 2.55rem)' }}
          >
            {manifestoWords.map((word, idx) => (
              <span key={`${word}-${idx}`} className="manifesto-word inline-block mr-[0.28em] will-change-transform">
                {word}
              </span>
            ))}
          </p>
        </div>

        {/* Verified Profile Spec Ribbon */}
        <div className="mb-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: GraduationCap,
              label: 'Academic Path',
              value: `B.Tech CSE · AI & ML`,
              sub: `${personal.educationSummary.year} · Class of ${personal.educationSummary.expectedGraduation}`,
            },
            {
              icon: Brain,
              label: 'Current Standing',
              value: `CGPA ${personal.educationSummary.cgpa}`,
              sub: 'SRM IST, Delhi NCR',
            },
            {
              icon: MapPin,
              label: 'Base Coordinates',
              value: personal.location,
              sub: 'IST · UTC +05:30',
            },
            {
              icon: Languages,
              label: 'Languages',
              value: personal.languages.join(' & '),
              sub: 'Spoken & Written',
            },
          ].map((spec, idx) => (
            <motion.div
              key={spec.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, delay: idx * 0.08 }}
              className="hud-panel holo-card group relative overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:border-cyan-neon/40"
            >
              <spec.icon className="mb-3 h-4 w-4 text-cyan-neon" />
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                {spec.label}
              </p>
              <p className="mt-1 font-heading text-base font-semibold text-ink-primary">
                {spec.value}
              </p>
              <p className="mt-0.5 text-xs text-ink-secondary">{spec.sub}</p>
            </motion.div>
          ))}
        </div>

        {/* Interactive Curiosity Pillars — Asymmetric Open Editorial Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:pb-8">
          {personal.pillars.map((pillar, idx) => {
            const Icon = pillarIcons[idx % pillarIcons.length];
            const accentClass =
              pillar.accent === 'cyan'
                ? 'group-hover:border-cyan-neon/50 text-cyan-neon'
                : pillar.accent === 'blue'
                  ? 'group-hover:border-blue-electric/50 text-blue-electric'
                  : 'group-hover:border-violet-electric/50 text-violet-soft';

            return (
              <motion.article
                key={pillar.index}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, delay: idx * 0.09, ease: [0.22, 1, 0.36, 1] }}
                className={`hud-panel holo-card group relative overflow-hidden rounded-3xl p-7 sm:p-9 transition-all duration-500 ${accentClass.split(' ')[0]} ${
                  idx % 2 === 1 ? 'md:translate-y-8' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className="font-mono text-xs tracking-[0.24em] text-ink-muted">
                    PILLAR // {pillar.index}
                  </span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-void/80">
                    <Icon className={`h-5 w-5 ${accentClass.split(' ')[1]}`} />
                  </div>
                </div>
                <h3 className="mt-7 font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-[1.7rem]">
                  {pillar.title}
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                  {pillar.description}
                </p>
                {/* Bottom ambient glow accent */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full bg-current opacity-[0.06] blur-3xl transition-opacity duration-500 group-hover:opacity-[0.14]"
                />
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

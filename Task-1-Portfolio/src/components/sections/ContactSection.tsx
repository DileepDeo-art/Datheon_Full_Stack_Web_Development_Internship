import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Github, Linkedin, Send, User } from 'lucide-react';
import { personal } from '../../data/personal';
import { social } from '../../data/social';
import { MagneticButton } from '../ui/MagneticButton';
import { ResumeButton } from '../ui/ResumeButton';
import { AnimatedEmailIcon, CopyEmailButton } from '../ui/CopyEmailButton';

export const ContactSection: React.FC = () => {
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');

  const handleDraftMail = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Hello Dileep — from ${senderName.trim() || 'DILEEP.DEO visitor'}`
    );
    const body = encodeURIComponent(
      message.trim() || 'Hi Dileep, I explored DILEEP.DEO and would love to connect.'
    );
    window.location.href = `mailto:${social.email.address}?subject=${subject}&body=${body}`;
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-obsidian py-28 sm:py-36"
    >
      <div aria-hidden="true" className="cyber-divider pointer-events-none absolute inset-x-0 top-0" />

      {/* Floating Orbital Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-electric/15 animate-spin-slow"
      >
        <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-violet-electric shadow-[0_0_20px_#8B5CF6]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-neon/15 animate-spin-reverse-slow"
      >
        <span className="absolute bottom-0 left-1/2 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-cyan-neon shadow-[0_0_18px_#22D3EE]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(139,92,246,0.16),transparent_55%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.26em] text-cyan-neon">
            <span>07</span>
            <span className="h-px w-8 bg-cyan-neon/60" />
            <span>Communication Terminal</span>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-extrabold uppercase leading-[0.9] tracking-[-0.035em] text-ink-primary"
            style={{ fontSize: 'clamp(2.6rem, 6.6vw, 5.9rem)' }}
          >
            LET&apos;S CREATE
            <br />
            <span className="text-gradient-universe">SOMETHING</span>
            <br />
            IMPOSSIBLE.
          </motion.h2>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            Open to conversations about AI, machine learning, computer vision, creative software
            builds, and learning collaborations.
          </p>

          {/* Primary Action Row */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton
              href={`mailto:${social.email.address}`}
              variant="primary"
              cursorLabel="EMAIL"
              ariaLabel={`Send email to ${social.email.address}`}
            >
              <AnimatedEmailIcon className="h-4 w-4 text-white" />
              <span>Send Email</span>
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton
              href={social.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              cursorLabel="LINKEDIN"
              ariaLabel="Connect with Dileep Prasad Deo on LinkedIn"
            >
              <Linkedin className="h-4 w-4 text-[#38BDF8]" />
              <span>LinkedIn</span>
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>

            <ResumeButton variant="secondary" />
          </div>
        </div>

        {/* Futuristic Communication Terminal Shell */}
        <div className="hud-panel animated-border-glow mx-auto mt-16 max-w-4xl overflow-hidden rounded-[28px]">
          {/* Terminal Top Bar */}
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-void/80 px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-secondary">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-violet-electric" />
              <span className="h-2 w-2 rounded-full bg-blue-electric" />
              <span className="h-2 w-2 rounded-full bg-cyan-neon" />
              <span className="ml-2 text-ink-primary">DILEEP.DEO // COMMS TERMINAL</span>
            </div>
            <span className="hidden items-center gap-1.5 text-cyan-neon sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-neon animate-pulse" />
              ONLINE
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:p-7 md:grid-cols-12">
            {/* Verified Identity & Channel Cards */}
            <div className="space-y-4 md:col-span-6">
              {/* Name Identity Plate */}
              <div className="rounded-2xl border border-white/10 bg-void/80 p-4 backdrop-blur-md">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                  <User className="h-3.5 w-3.5 text-violet-soft" />
                  Creator Identity
                </span>
                <p className="mt-1.5 font-display text-lg font-bold tracking-tight text-ink-primary">
                  {personal.fullName}
                </p>
                <p className="font-mono text-[10px] text-cyan-neon">{personal.brand}</p>
              </div>

              {/* Official Email Card */}
              <div className="group rounded-2xl border border-cyan-neon/25 bg-void/80 p-5 backdrop-blur-md transition-colors hover:border-cyan-neon/55">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-neon">
                    <AnimatedEmailIcon className="h-3.5 w-3.5" />
                    Direct Email
                  </span>
                  <CopyEmailButton compact />
                </div>
                <a
                  href={`mailto:${social.email.address}`}
                  className="mt-2.5 block break-all font-heading text-base font-semibold text-ink-primary transition-colors hover:text-cyan-neon sm:text-lg"
                >
                  {social.email.address}
                </a>
              </div>

              {/* Official LinkedIn Card */}
              <a
                href={social.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-label="LINKEDIN"
                className="group block rounded-2xl border border-white/10 bg-void/80 p-5 backdrop-blur-md transition-all duration-300 hover:border-blue-electric/60 hover:shadow-[0_0_28px_rgba(59,130,246,0.2)]"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#38BDF8]">
                    <Linkedin className="h-3.5 w-3.5" />
                    LinkedIn Profile
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-ink-muted transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-neon" />
                </div>
                <p className="mt-2 font-heading text-sm font-semibold text-ink-primary group-hover:text-cyan-neon transition-colors break-all">
                  {social.linkedin.handleLabel}
                </p>
              </a>

              {/* GitHub Card */}
              <a
                href={social.github.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-label="GITHUB"
                className="group flex items-center justify-between rounded-2xl border border-white/10 bg-void/80 px-5 py-4 backdrop-blur-md transition-all duration-300 hover:border-violet-electric/55 hover:shadow-[0_0_24px_rgba(139,92,246,0.18)]"
              >
                <div className="flex items-center gap-3">
                  <Github className="h-4 w-4 text-violet-soft" />
                  <span className="font-mono text-xs text-ink-primary group-hover:text-cyan-neon transition-colors">
                    github.com/{social.github.username}
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-ink-muted group-hover:text-cyan-neon" />
              </a>
            </div>

            {/* Working Direct Mail Composer */}
            <form
              onSubmit={handleDraftMail}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-void/80 p-6 backdrop-blur-md md:col-span-6"
            >
              <div className="space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-neon">
                  Quick Signal Composer
                </p>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your name"
                  aria-label="Your name"
                  className="w-full rounded-xl border border-white/10 bg-obsidian/90 px-4 py-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-cyan-neon/60 focus:outline-none focus:ring-1 focus:ring-cyan-neon/35"
                />
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your idea, experiment, or question..."
                  aria-label="Your message"
                  className="w-full resize-none rounded-xl border border-white/10 bg-obsidian/90 px-4 py-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-cyan-neon/60 focus:outline-none focus:ring-1 focus:ring-cyan-neon/35"
                />
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-electric via-blue-electric to-cyan-neon px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white shadow-glow-violet transition-all hover:shadow-glow-cyan active:scale-[0.98]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Open in Mail Client</span>
                </button>
                <p className="text-center font-mono text-[9px] text-ink-muted">
                  Launches your email client addressed directly to {social.email.address}.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

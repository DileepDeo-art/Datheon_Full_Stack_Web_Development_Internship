import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookOpen, ExternalLink, Github, GitFork, Star } from 'lucide-react';
import { social } from '../../data/social';
import { KNOWN_REPOS_FALLBACK, useGitHubData } from '../../lib/useGitHubData';

export const GitHubSection: React.FC = () => {
  const { profile, repos, status } = useGitHubData(social.github.username);

  return (
    <section
      id="github"
      className="relative overflow-hidden bg-void py-20 sm:py-28"
    >
      <div aria-hidden="true" className="cyber-divider pointer-events-none absolute inset-x-0 top-0" />
      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="hud-panel animated-border-glow overflow-hidden rounded-[32px] p-7 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Profile Column */}
            <div className="lg:col-span-4 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-void/80 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-secondary">
                <Github className="h-3.5 w-3.5 text-cyan-neon" />
                <span>Open Source Hub</span>
                {status === 'live' && (
                  <span className="ml-1 inline-flex items-center gap-1 text-cyan-neon">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-neon animate-pulse" />
                    LIVE
                  </span>
                )}
              </div>

              <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink-primary sm:text-4xl">
                @{social.github.username}
              </h2>

              <p className="text-sm leading-relaxed text-ink-secondary">
                Explore public repositories, experiments, and ongoing builds directly on GitHub.
                {status === 'unavailable' &&
                  ' Displaying verified repository shortcuts while live API telemetry is unavailable.'}
              </p>

              {/* Show live counts ONLY when returned from the real GitHub API */}
              {status === 'live' && profile && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-2xl border border-white/[0.08] bg-void/70 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                      Public Repos
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold text-ink-primary">
                      {profile.public_repos}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.08] bg-void/70 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                      Followers
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold text-cyan-neon">
                      {profile.followers}
                    </p>
                  </div>
                </div>
              )}

              <a
                href={social.github.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-label="GITHUB"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-electric to-cyan-neon px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-transform hover:scale-[1.03]"
              >
                <Github className="h-4 w-4" />
                <span>Visit GitHub Profile</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>

            {/* Public Repositories Column */}
            <div className="lg:col-span-8">
              <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
                {status === 'live' && repos.length > 0
                  ? 'Recent Public Repositories (Live GitHub API)'
                  : 'Verified Public Repository Shortcuts'}
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {status === 'live' && repos.length > 0
                  ? repos.slice(0, 6).map((repo, idx) => (
                      <motion.a
                        key={repo.id}
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: idx * 0.05 }}
                        className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-void/70 p-5 transition-all hover:border-cyan-neon/45"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="inline-flex items-center gap-2 font-heading text-base font-semibold text-ink-primary group-hover:text-cyan-neon transition-colors">
                              <BookOpen className="h-4 w-4 text-violet-soft shrink-0" />
                              <span className="truncate">{repo.name}</span>
                            </h3>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-cyan-neon" />
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-ink-secondary line-clamp-2">
                            {repo.description || 'Public repository on GitHub.'}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center gap-4 font-mono text-[10px] text-ink-muted">
                          {repo.language && (
                            <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                              <span className="h-2 w-2 rounded-full bg-cyan-neon" />
                              {repo.language}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3 w-3" />
                            {repo.stargazers_count}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <GitFork className="h-3 w-3" />
                            {repo.forks_count}
                          </span>
                        </div>
                      </motion.a>
                    ))
                  : KNOWN_REPOS_FALLBACK.map((repo, idx) => (
                      <motion.div
                        key={repo.name}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: idx * 0.06 }}
                        className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-void/70 p-5 transition-all hover:border-cyan-neon/45"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <a
                              href={repo.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 font-heading text-base font-semibold text-ink-primary hover:text-cyan-neon transition-colors"
                            >
                              <BookOpen className="h-4 w-4 text-violet-soft shrink-0" />
                              {repo.name}
                            </a>
                            <a
                              href={repo.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${repo.name} on GitHub`}
                              className="text-ink-muted hover:text-cyan-neon"
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </a>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                            {repo.description}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center justify-between font-mono text-[10px]">
                          <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                            <span className="h-2 w-2 rounded-full bg-cyan-neon" />
                            {repo.language}
                          </span>
                          {repo.homepage && (
                            <a
                              href={repo.homepage}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-cyan-neon hover:underline"
                            >
                              <ExternalLink className="h-3 w-3" />
                              Live App
                            </a>
                          )}
                        </div>
                      </motion.div>
                    ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

import React from 'react';
import { ProjectItem } from '../../data/projects';

interface ProjectArtworkProps {
  theme: ProjectItem['visualTheme'];
  className?: string;
}

/**
 * 8 completely unique bespoke SVG/CSS project universes.
 * Used as primary visual identity until the user supplies real screenshots.
 * Never uses stock photos or real human biometric imagery.
 */
export const ProjectArtwork: React.FC<ProjectArtworkProps> = ({ theme, className = '' }) => {
  return (
    <div className="artwork-stage-dark h-full w-full">
      {renderArtwork(theme, className)}
    </div>
  );
};

function renderArtwork(theme: ProjectItem['visualTheme'], className = '') {
  switch (theme) {
    case 'omnilang':
      return (
        <div
          className={`relative h-full w-full overflow-hidden bg-gradient-to-br from-[#06101B] via-[#0B1224] to-[#120922] ${className}`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_35%,rgba(34,211,238,0.28),transparent_48%),radial-gradient(circle_at_75%_65%,rgba(139,92,246,0.28),transparent_50%)]" />
          <div className="pointer-events-none absolute inset-0 bg-cyber-grid-fine opacity-55" />

          {/* Floating multilingual glyphs */}
          {[
            { text: 'नमस्ते', top: '14%', left: '8%', color: 'text-cyan-neon/65' },
            { text: 'HELLO', top: '22%', left: '72%', color: 'text-ink-primary/60' },
            { text: 'こんにちは', top: '74%', left: '10%', color: 'text-violet-soft/65' },
            { text: 'BONJOUR', top: '68%', left: '70%', color: 'text-blue-electric/70' },
            { text: 'HOLA', top: '42%', left: '78%', color: 'text-cyan-soft/55' },
            { text: 'مرحبا', top: '48%', left: '6%', color: 'text-violet-soft/55' },
          ].map((g) => (
            <span
              key={g.text}
              aria-hidden="true"
              className={`pointer-events-none absolute font-mono text-[10px] tracking-[0.2em] sm:text-xs ${g.color} animate-float-slow`}
              style={{ top: g.top, left: g.left }}
            >
              {g.text}
            </span>
          ))}

          {/* Concentric linguistic relay orb */}
          <svg viewBox="0 0 400 260" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id="omni-arc" x1="0" y1="0" x2="400" y2="260">
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="50%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>
            <g transform="translate(200,130)">
              <circle r="92" fill="none" stroke="url(#omni-arc)" strokeOpacity="0.24" strokeDasharray="4 6" />
              <circle r="64" fill="none" stroke="#22D3EE" strokeOpacity="0.35" strokeWidth="1" />
              <ellipse rx="108" ry="38" fill="none" stroke="#8B5CF6" strokeOpacity="0.4" transform="rotate(-18)" />
              <ellipse rx="108" ry="38" fill="none" stroke="#22D3EE" strokeOpacity="0.32" transform="rotate(24)" />
              <path
                d="M-76 0 Q0 -62 76 0 Q0 62 -76 0"
                fill="none"
                stroke="url(#omni-arc)"
                strokeWidth="1.4"
                strokeOpacity="0.65"
              />
              <circle r="22" fill="rgba(5,6,8,0.8)" stroke="url(#omni-arc)" strokeWidth="2" />
              <circle r="6" fill="#22D3EE" />
              <circle cx="-76" cy="0" r="4" fill="#8B5CF6" />
              <circle cx="76" cy="0" r="4" fill="#22D3EE" />
              <circle cx="0" cy="-64" r="3.5" fill="#3B82F6" />
              <circle cx="0" cy="64" r="3.5" fill="#A78BFA" />
            </g>
          </svg>

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-cyan-neon/80">
            <span>TEXT · VOICE · OCR · DOCS</span>
            <span>NLP RELAY</span>
          </div>
        </div>
      );

    case 'fitvision':
      return (
        <div
          className={`relative h-full w-full overflow-hidden bg-gradient-to-br from-[#0F0820] via-[#090D18] to-[#081622] ${className}`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_55%_42%,rgba(139,92,246,0.3),transparent_52%),radial-gradient(circle_at_25%_75%,rgba(34,211,238,0.18),transparent_48%)]" />
          <div className="pointer-events-none absolute inset-0 bg-cyber-grid opacity-55" />

          {/* Abstract skeletal pose landmark topology */}
          <svg viewBox="0 0 400 260" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id="fit-bone" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#A78BFA" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
            </defs>

            {/* Motion trajectory arcs */}
            <path d="M105 90 Q145 40 205 60" fill="none" stroke="#8B5CF6" strokeOpacity="0.38" strokeDasharray="3 5" />
            <path d="M295 90 Q255 40 195 60" fill="none" stroke="#22D3EE" strokeOpacity="0.38" strokeDasharray="3 5" />
            <circle cx="200" cy="130" r="95" fill="none" stroke="rgba(139,92,246,0.18)" strokeWidth="1" />

            {/* Stylized wireframe pose figure */}
            <g stroke="url(#fit-bone)" strokeWidth="2.4" strokeLinecap="round" fill="none">
              <circle cx="200" cy="54" r="14" strokeWidth="1.8" />
              <line x1="200" y1="68" x2="200" y2="142" />
              {/* Shoulders */}
              <line x1="156" y1="86" x2="244" y2="86" />
              {/* Arms (dynamic curl / raise angle) */}
              <polyline points="156,86 130,118 116,80" />
              <polyline points="244,86 270,118 288,82" />
              {/* Hips */}
              <line x1="176" y1="142" x2="224" y2="142" />
              {/* Legs */}
              <polyline points="176,142 158,188 152,226" />
              <polyline points="224,142 246,188 254,226" />
            </g>

            {/* Pose joints */}
            {[
              [200, 68], [156, 86], [244, 86], [130, 118], [270, 118],
              [116, 80], [288, 82], [176, 142], [224, 142], [158, 188],
              [246, 188], [152, 226], [254, 226],
            ].map(([cx, cy], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="7" fill={i % 2 === 0 ? 'rgba(34,211,238,0.22)' : 'rgba(139,92,246,0.22)'} />
                <circle cx={cx} cy={cy} r="3" fill={i % 2 === 0 ? '#22D3EE' : '#C4B5FD'} />
              </g>
            ))}

            {/* Angle arcs */}
            <path d="M138 106 A18 18 0 0 1 124 102" fill="none" stroke="#22D3EE" strokeWidth="1.2" />
            <path d="M262 106 A18 18 0 0 0 276 102" fill="none" stroke="#22D3EE" strokeWidth="1.2" />
          </svg>

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-violet-soft/90">
            <span>POSE LANDMARK TOPOLOGY</span>
            <span>SEQ · ML</span>
          </div>
        </div>
      );

    case 'ai-virtual-mouse':
      return (
        <div
          className={`relative h-full w-full overflow-hidden bg-gradient-to-br from-[#061224] via-[#090D18] to-[#0C1022] ${className}`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_68%_38%,rgba(59,130,246,0.28),transparent_52%),radial-gradient(circle_at_28%_70%,rgba(34,211,238,0.2),transparent_48%)]" />
          <div className="pointer-events-none absolute inset-0 bg-cyber-grid-fine opacity-55" />

          <svg viewBox="0 0 400 260" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {/* Gesture ray */}
            <line
              x1="175"
              y1="72"
              x2="305"
              y2="98"
              stroke="#22D3EE"
              strokeWidth="1.4"
              strokeDasharray="5 4"
              strokeOpacity="0.7"
            />
            {/* Target cursor reticle */}
            <g transform="translate(305, 98)">
              <circle r="30" fill="none" stroke="#3B82F6" strokeOpacity="0.4" />
              <circle r="18" fill="rgba(34,211,238,0.12)" stroke="#22D3EE" strokeWidth="1.2" />
              <circle r="4" fill="#F5F5F7" />
              <line x1="-38" y1="0" x2="-22" y2="0" stroke="#22D3EE" strokeOpacity="0.55" />
              <line x1="22" y1="0" x2="38" y2="0" stroke="#22D3EE" strokeOpacity="0.55" />
              <line x1="0" y1="-38" x2="0" y2="-22" stroke="#22D3EE" strokeOpacity="0.55" />
              <line x1="0" y1="22" x2="0" y2="38" stroke="#22D3EE" strokeOpacity="0.55" />
            </g>

            {/* Abstract 21-point hand skeleton */}
            <g stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" fill="none" strokeOpacity="0.9">
              <polyline points="145,212 115,176 98,148 86,126" />
              <polyline points="145,212 152,158 164,116 175,72" />
              <polyline points="145,212 168,158 186,114 198,66" />
              <polyline points="145,212 182,162 204,122 218,86" />
              <polyline points="145,212 194,174 218,144 234,118" />
              <path d="M115,176 L152,158 L168,158 L182,162 L194,174" strokeOpacity="0.45" />
            </g>

            {[
              [145, 212], [115, 176], [98, 148], [86, 126],
              [152, 158], [164, 116], [175, 72],
              [168, 158], [186, 114], [198, 66],
              [182, 162], [204, 122], [218, 86],
              [194, 174], [218, 144], [234, 118],
            ].map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={i === 6 ? 5.5 : 3.2}
                fill={i === 6 ? '#22D3EE' : '#93C5FD'}
              />
            ))}
          </svg>

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-blue-electric/90">
            <span>21-PT HAND TRACKING</span>
            <span>TOUCHLESS HCI</span>
          </div>
        </div>
      );

    case 'airboard':
      return (
        <div
          className={`relative h-full w-full overflow-hidden bg-gradient-to-br from-[#0B081C] via-[#091220] to-[#081A24] ${className}`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_55%,rgba(139,92,246,0.28),transparent_52%),radial-gradient(circle_at_70%_35%,rgba(34,211,238,0.26),transparent_48%)]" />
          <div className="pointer-events-none absolute inset-0 bg-cyber-grid opacity-45" />

          <svg viewBox="0 0 400 260" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id="air-stroke" x1="20" y1="200" x2="380" y2="60" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="50%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
              <filter id="air-glow">
                <feGaussianBlur stdDeviation="4" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Luminous flowing air-writing ribbon */}
            <path
              d="M36 178 C 82 88, 128 214, 174 128 S 254 44, 294 126 S 332 184, 360 88"
              fill="none"
              stroke="url(#air-stroke)"
              strokeWidth="5"
              strokeLinecap="round"
              filter="url(#air-glow)"
            />
            <path
              d="M52 198 C 110 132, 165 224, 224 136 S 314 78, 356 140"
              fill="none"
              stroke="#22D3EE"
              strokeWidth="1.5"
              strokeOpacity="0.45"
              strokeDasharray="6 6"
            />
            {/* Active drawing nib */}
            <g transform="translate(360,88)">
              <circle r="14" fill="rgba(34,211,238,0.22)" />
              <circle r="5" fill="#F5F5F7" />
            </g>
          </svg>

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-cyan-neon/85">
            <span>AIR-WRITING CANVAS</span>
            <span>GESTURE INK</span>
          </div>
        </div>
      );

    case 'cyberscan-v3':
      return (
        <div
          className={`relative h-full w-full overflow-hidden bg-gradient-to-br from-[#06121A] via-[#090D16] to-[#0E0B20] ${className}`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(34,211,238,0.22),transparent_52%)]" />
          <div className="pointer-events-none absolute inset-0 bg-cyber-grid-fine opacity-65" />

          {/* Abstract geometric scan mesh — strictly NO real human biometric imagery */}
          <svg viewBox="0 0 400 260" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <g transform="translate(200,126)">
              {/* Scanning brackets */}
              <path d="M-86 -58 L-86 -78 L-66 -78" fill="none" stroke="#22D3EE" strokeWidth="2" />
              <path d="M86 -58 L86 -78 L66 -78" fill="none" stroke="#22D3EE" strokeWidth="2" />
              <path d="M-86 58 L-86 78 L-66 78" fill="none" stroke="#8B5CF6" strokeWidth="2" />
              <path d="M86 58 L86 78 L66 78" fill="none" stroke="#8B5CF6" strokeWidth="2" />

              {/* Abstract faceted geometric mask mesh */}
              <polygon points="0,-64 46,-36 52,18 28,58 0,68 -28,58 -52,18 -46,-36" fill="rgba(34,211,238,0.06)" stroke="#22D3EE" strokeOpacity="0.6" strokeWidth="1.2" />
              <polygon points="0,-42 28,-20 30,14 0,40 -30,14 -28,-20" fill="none" stroke="#8B5CF6" strokeOpacity="0.55" strokeWidth="1" />
              <line x1="0" y1="-64" x2="0" y2="68" stroke="rgba(255,255,255,0.18)" strokeDasharray="3 4" />
              <line x1="-52" y1="0" x2="52" y2="0" stroke="rgba(34,211,238,0.35)" />
              <line x1="-46" y1="-36" x2="46" y2="-36" stroke="rgba(139,92,246,0.3)" />

              {/* Scan sweep beam */}
              <line x1="-98" y1="-12" x2="98" y2="-12" stroke="#22D3EE" strokeWidth="2" strokeOpacity="0.9">
                <animate attributeName="y1" values="-62;62;-62" dur="3.6s" repeatCount="indefinite" />
                <animate attributeName="y2" values="-62;62;-62" dur="3.6s" repeatCount="indefinite" />
              </line>

              {/* Synthetic nodes */}
              {[[-24, -14], [24, -14], [0, 8], [-16, 30], [16, 30], [0, -42]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="3" fill="#22D3EE" />
              ))}
            </g>
          </svg>

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-cyan-neon/80">
            <span>YUNET · SFACE · ONNX</span>
            <span>ABSTRACT MESH</span>
          </div>
        </div>
      );

    case 'classroom-attendance':
      return (
        <div
          className={`relative h-full w-full overflow-hidden bg-gradient-to-br from-[#07101F] via-[#091224] to-[#080B14] ${className}`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(59,130,246,0.26),transparent_55%)]" />
          {/* 10×10 abstract matrix depicting ~100-student target scale conceptually */}
          <div className="absolute inset-0 flex items-center justify-center p-8">
            <div className="grid grid-cols-10 gap-2 sm:gap-2.5">
              {Array.from({ length: 100 }).map((_, idx) => {
                const wave = (idx % 10) + Math.floor(idx / 10);
                const highlight = wave % 4 === 0;
                const active = wave % 3 === 1;
                return (
                  <span
                    key={idx}
                    className={`h-2.5 w-2.5 rounded-[3px] sm:h-3 sm:w-3 transition-transform ${
                      highlight
                        ? 'bg-cyan-neon/85 shadow-[0_0_8px_rgba(34,211,238,0.6)]'
                        : active
                          ? 'bg-blue-electric/55'
                          : 'bg-white/10'
                    }`}
                  />
                );
              })}
            </div>
          </div>
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-blue-electric/90">
            <span>10×10 TARGET MATRIX</span>
            <span>STREAMLIT APP</span>
          </div>
        </div>
      );

    case 'lifeos':
      return (
        <div
          className={`relative h-full w-full overflow-hidden bg-gradient-to-br from-[#100922] via-[#090D18] to-[#0B1424] ${className}`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_28%_30%,rgba(139,92,246,0.28),transparent_48%),radial-gradient(circle_at_78%_75%,rgba(59,130,246,0.22),transparent_48%)]" />
          {/* Floating modular OS tiles */}
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <div className="grid w-full max-w-[290px] grid-cols-3 gap-2.5">
              {[
                { name: 'Overview', span: 'col-span-2', accent: 'border-violet-electric/45 bg-violet-electric/15 text-ink-primary' },
                { name: 'AI Intel', span: 'col-span-1', accent: 'border-cyan-neon/45 bg-cyan-neon/10 text-cyan-neon' },
                { name: 'Academics', span: 'col-span-1', accent: 'border-white/12 bg-white/[0.04] text-ink-secondary' },
                { name: 'Career', span: 'col-span-1', accent: 'border-blue-electric/40 bg-blue-electric/12 text-blue-electric' },
                { name: 'Health', span: 'col-span-1', accent: 'border-white/12 bg-white/[0.04] text-ink-secondary' },
                { name: 'Goals', span: 'col-span-2', accent: 'border-cyan-neon/35 bg-white/[0.04] text-ink-primary' },
                { name: 'Settings', span: 'col-span-1', accent: 'border-white/10 bg-white/[0.03] text-ink-muted' },
              ].map((m) => (
                <div
                  key={m.name}
                  className={`${m.span} flex h-12 items-center justify-center rounded-xl border font-mono text-[9px] uppercase tracking-[0.16em] backdrop-blur-sm ${m.accent}`}
                >
                  {m.name}
                </div>
              ))}
            </div>
          </div>
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-violet-soft/90">
            <span>7 MODULAR DOMAINS</span>
            <span>PERSONAL OS</span>
          </div>
        </div>
      );

    case 'cybershield':
    default:
      return (
        <div
          className={`relative h-full w-full overflow-hidden bg-gradient-to-br from-[#080B14] via-[#09101E] to-[#0B091A] ${className}`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.22),transparent_52%)]" />
          <div className="pointer-events-none absolute inset-0 bg-cyber-grid opacity-45" />
          <svg viewBox="0 0 400 260" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <g transform="translate(200,126)">
              <circle r="76" fill="none" stroke="rgba(59,130,246,0.22)" strokeDasharray="4 6" />
              <path
                d="M0 -62 L52 -40 L52 10 C52 44 26 62 0 74 C-26 62 -52 44 -52 10 L-52 -40 Z"
                fill="rgba(59,130,246,0.08)"
                stroke="#3B82F6"
                strokeWidth="1.8"
                strokeOpacity="0.7"
              />
              <path
                d="M0 -42 L34 -28 L34 6 C34 28 17 41 0 50 C-17 41 -34 28 -34 6 L-34 -28 Z"
                fill="none"
                stroke="#8B5CF6"
                strokeWidth="1"
                strokeOpacity="0.55"
              />
              <circle r="5" fill="#22D3EE" opacity="0.85" />
            </g>
          </svg>
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-ink-secondary">
            <span>ARCHIVE PLACEHOLDER</span>
            <span>UPDATING</span>
          </div>
        </div>
      );
  }
}

import React, { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { social } from '../../data/social';

interface CopyEmailButtonProps {
  className?: string;
  compact?: boolean;
}

export const CopyEmailButton: React.FC<CopyEmailButtonProps> = ({
  className = '',
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(social.email.address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for older browsers / restricted clipboard permissions
      const input = document.createElement('input');
      input.value = social.email.address;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={copied ? 'Email address copied' : `Copy ${social.email.address}`}
      className={`group inline-flex items-center justify-center gap-1.5 rounded-full border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-neon ${
        copied
          ? 'border-cyan-neon/65 bg-cyan-neon/15 text-cyan-neon shadow-[0_0_18px_rgba(34,211,238,0.28)]'
          : 'border-white/15 bg-elevated/60 text-ink-secondary hover:border-cyan-neon/50 hover:text-ink-primary'
      } ${compact ? 'px-2.5 py-1 text-[9px]' : 'px-3.5 py-1.5 text-[10px]'} font-mono uppercase tracking-[0.16em] ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 shrink-0 text-cyan-neon" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover:scale-110" />
          <span>{compact ? 'Copy' : 'Copy Email'}</span>
        </>
      )}
    </button>
  );
};

export const AnimatedEmailIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <span className="relative inline-flex items-center justify-center">
    <Mail className={`${className} transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110`} />
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-cyan-neon opacity-80 animate-pulse"
    />
  </span>
);

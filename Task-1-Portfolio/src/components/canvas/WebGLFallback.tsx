import React from 'react';

export const WebGLFallback: React.FC = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_40%,rgba(139,92,246,0.2),transparent_55%),radial-gradient(ellipse_at_20%_70%,rgba(34,211,238,0.14),transparent_50%),radial-gradient(ellipse_at_80%_75%,rgba(59,130,246,0.14),transparent_52%)]" />
    <div className="absolute inset-0 bg-cyber-grid opacity-55 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_78%)]" />
    <div className="absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-electric/20 animate-spin-slow" />
    <div className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-neon/20 animate-spin-reverse-slow" />
  </div>
);

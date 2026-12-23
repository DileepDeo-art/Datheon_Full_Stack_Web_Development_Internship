import React, { useEffect, useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallback: React.ReactNode;
  loading?: 'lazy' | 'eager';
}

/**
 * Attempts to render a real image asset once the user uploads it.
 * Falls back cleanly to a custom original visual without broken image icons.
 */
export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = 'h-full w-full object-cover',
  fallback,
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [src]);

  if (failed) return <>{fallback}</>;

  return (
    <div className="relative h-full w-full overflow-hidden">
      {!loaded && <div className="absolute inset-0">{fallback}</div>}
      <img
        src={src}
        alt={alt}
        loading={loading}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`${className} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
};

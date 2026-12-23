import React from 'react';
import { Download } from 'lucide-react';
import { personal } from '../../data/personal';
import { useAssetAvailable } from '../../lib/assetCheck';
import { MagneticButton } from './MagneticButton';

interface ResumeButtonProps {
  variant?: 'primary' | 'secondary' | 'compact';
  className?: string;
}

/**
 * Renders the Download Resume button automatically when the verified PDF
 * exists at `personal.resumePath` (`/Dileep_Prasad_Deo_Resume.pdf`).
 */
export const ResumeButton: React.FC<ResumeButtonProps> = ({
  variant = 'secondary',
  className = '',
}) => {
  const { available } = useAssetAvailable(personal.resumePath, 'pdf');

  if (!available) return null;

  return (
    <MagneticButton
      href={personal.resumePath}
      download={personal.resumeFileName}
      variant={variant === 'compact' ? 'ghost' : variant}
      cursorLabel="RESUME"
      ariaLabel="Download Dileep Prasad Deo Resume PDF"
      className={className}
    >
      <Download className="h-4 w-4" />
      <span>DOWNLOAD RESUME</span>
    </MagneticButton>
  );
};

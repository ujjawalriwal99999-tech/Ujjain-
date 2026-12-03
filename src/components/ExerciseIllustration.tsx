import React, { useState } from 'react';
import { getExercisePhotoUrl } from '../data/mediaAssets';
import { PoseKey } from '../types/fitpro';

interface ExerciseIllustrationProps {
  pose: PoseKey;
  imageUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  alt?: string;
}

const SIZE_CLASSES: Record<NonNullable<ExerciseIllustrationProps['size']>, string> = {
  sm: 'w-14 h-14 rounded-2xl',
  md: 'w-20 h-20 rounded-2xl',
  lg: 'w-full aspect-[4/3] rounded-2xl',
  xl: 'w-full max-w-[340px] aspect-[4/3] rounded-3xl',
};

function renderPoseSvg(pose: PoseKey): React.ReactNode {
  switch (pose) {
    case 'pushup':
    case 'close_grip_pushup':
    case 'incline_pushup':
    case 'decline_pushup':
    case 'knee_pushup':
      return (
        <g>
          <line x1="20" y1="152" x2="180" y2="152" stroke="#171717" strokeWidth="4" strokeLinecap="round" />
          <line x1="38" y1="138" x2="144" y2="104" stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" />
          <circle cx="156" cy="96" r="11" fill="#FFFFFF" stroke="#171717" strokeWidth="3" />
          <path d="M138 106 L146 150" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" />
          <path d="M38 138 L34 150" stroke="#171717" strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          <circle cx="100" cy="54" r="12" fill="#FFFFFF" stroke="#171717" strokeWidth="3" />
          <line x1="100" y1="68" x2="100" y2="118" stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" />
          <path d="M94 118 L82 158 M106 118 L118 158" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" />
          <path d="M92 80 L64 98 M108 80 L136 98" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
        </g>
      );
  }
}

export const ExerciseIllustration: React.FC<ExerciseIllustrationProps> = ({
  pose,
  imageUrl,
  size = 'md',
  className = '',
  alt = 'Exercise demonstration',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedSrc = imageUrl ?? getExercisePhotoUrl(pose);

  return (
    <div
      className={`bg-[#E53935] overflow-hidden flex items-center justify-center shrink-0 select-none relative ${SIZE_CLASSES[size]} ${className}`}
    >
      {!imgFailed ? (
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <svg
          viewBox="0 0 200 180"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={alt}
        >
          {renderPoseSvg(pose)}
        </svg>
      )}
    </div>
  );
};

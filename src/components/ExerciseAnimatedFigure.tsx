import React from 'react';
import { POSE_DEMO_IMAGES } from '../data/mediaAssets';
import { ExerciseFigurePose } from '../types/fitpro';

interface ExerciseAnimatedFigureProps {
  pose: ExerciseFigurePose;
  compact?: boolean;
  paused?: boolean;
  className?: string;
}

const POSE_FORM_LABELS: Partial<Record<ExerciseFigurePose, string>> = {
  arm_circles: 'Arms parallel · steady circular motion',
  dynamic_chest: 'Open chest wide · squeeze shoulder blades',
  jumping_jacks: 'Soft knees · full overhead reach',
  punches: 'Core tight · crisp straight punches',
  chest_press_pulse: 'Palms pressed · shoulders down',
  knee_pushups: 'Straight back · knees anchored on mat',
  box_pushups: 'Hands under shoulders · controlled lower',
  pushup_hold: 'Rigid plank line · brace core tight',
  plank: 'Elbows under shoulders · neutral spine',
  crunches: 'Chin off chest · squeeze upper abs',
  bicycle_crunch: 'Slow rotation · elbow to opposite knee',
  leg_raises: 'Lower back flat · controlled leg lower',
  russian_twist: 'Chest lifted · rotate through torso',
  squats: 'Weight on heels · hips back & down',
  lunges: 'Front knee over ankle · upright torso',
  pushups: 'Body straight · chest toward mat',
  incline_pushups: 'Elevated hands · full chest extension',
  shoulder_taps: 'Hips steady · tap opposite shoulder',
  mountain_climber: 'Plank posture · drive knees swiftly',
  cobra_stretch: 'Hips relaxed · gentle chest lift',
  childs_pose: 'Sit back on heels · lengthen spine',
  side_stretch_left: 'Reach overhead · open side ribcage',
  side_stretch_right: 'Reach overhead · open side ribcage',
  superman: 'Lift chest & legs · squeeze lower back',
  tricep_dips: 'Elbows straight back · lower smoothly',
  bicep_curls: 'Elbows tucked · controlled arm curl',
  high_knees: 'Tall posture · drive knees up',
};

/**
 * High-clarity photorealistic real exercise posture demonstration frame.
 * Displays crisp, undistorted human athlete photos with clear posture guidance.
 */
export const ExerciseAnimatedFigure: React.FC<ExerciseAnimatedFigureProps> = ({
  pose,
  compact = false,
  paused = false,
  className = '',
}) => {
  const src = POSE_DEMO_IMAGES[pose];
  const formLabel = POSE_FORM_LABELS[pose] ?? pose.replace(/_/g, ' ');

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-white select-none ${
        compact ? 'w-16 h-12 rounded-lg border border-[#F1F2F4]' : 'w-full h-full'
      } ${className}`}
    >
      <img
        src={src}
        alt={pose.replace(/_/g, ' ')}
        referrerPolicy="no-referrer"
        className={`w-full h-full ${
          compact ? 'object-cover object-center' : 'object-contain p-1.5 transition-opacity duration-200'
        } ${paused ? 'opacity-80' : 'opacity-100'}`}
      />

      {!compact && (
        <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2">
          <span className="rounded-lg bg-white/90 backdrop-blur-sm border border-[#EAECEF] px-2.5 py-1 text-[11px] font-semibold text-[#374151] shadow-sm truncate">
            {formLabel}
          </span>
          {!paused && (
            <span className="shrink-0 rounded-lg bg-[#FEF2F2]/95 border border-[#FECACA] px-2 py-1 text-[10px] font-bold text-[#E53935] uppercase tracking-wide">
              Form View
            </span>
          )}
        </div>
      )}
    </div>
  );
};

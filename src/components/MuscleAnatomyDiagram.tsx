import React from 'react';
import { MuscleGroupKey } from '../types/fitpro';

interface MuscleAnatomyDiagramProps {
  focusAreas: MuscleGroupKey[];
}

/**
 * Dual Anterior + Posterior human anatomy vector diagram matching the Exercise Guide -> Muscle tab,
 * highlighting active primary/secondary focus zones in FitPro Red (#E53935).
 */
export const MuscleAnatomyDiagram: React.FC<MuscleAnatomyDiagramProps> = ({ focusAreas }) => {
  const has = (m: MuscleGroupKey) => focusAreas.includes(m) || focusAreas.includes('Full Body');

  const activeFill = '#E53935';
  const inactiveFill = '#4B5563';

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#F5F6FA] px-4 py-5 flex items-center justify-center gap-8 border border-[#EAECEF]">
        {/* Front View */}
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 110 210" className="w-28 h-48" aria-label="Front muscle anatomy">
            {/* Silhouette */}
            <circle cx="55" cy="20" r="11" fill="#D1D5DB" />
            <rect x="49" y="30" width="12" height="8" rx="4" fill="#D1D5DB" />
            {/* Torso base */}
            <path d="M34 40 L76 40 L70 105 L40 105 Z" fill="#D1D5DB" />
            {/* Arms base */}
            <path d="M33 42 L20 74 L17 104 L25 106 L30 78 L36 52 Z" fill="#D1D5DB" />
            <path d="M77 42 L90 74 L93 104 L85 106 L80 78 L74 52 Z" fill="#D1D5DB" />
            {/* Legs base */}
            <path d="M40 105 L53 105 L51 154 L46 196 L38 196 L37 152 Z" fill="#D1D5DB" />
            <path d="M57 105 L70 105 L73 152 L72 196 L64 196 L59 154 Z" fill="#D1D5DB" />

            {/* Shoulders (Front Delts) */}
            <ellipse cx="33" cy="46" rx="7" ry="6" fill={has('Shoulders') ? activeFill : inactiveFill} />
            <ellipse cx="77" cy="46" rx="7" ry="6" fill={has('Shoulders') ? activeFill : inactiveFill} />

            {/* Chest (Pecs) */}
            <path d="M39 45 Q47 44 54 49 L54 62 Q45 64 38 58 Z" fill={has('Chest') ? activeFill : inactiveFill} />
            <path d="M71 45 Q63 44 56 49 L56 62 Q65 64 72 58 Z" fill={has('Chest') ? activeFill : inactiveFill} />

            {/* Biceps */}
            <ellipse cx="26" cy="64" rx="4.5" ry="10" transform="rotate(14 26 64)" fill={has('Biceps') ? activeFill : inactiveFill} />
            <ellipse cx="84" cy="64" rx="4.5" ry="10" transform="rotate(-14 84 64)" fill={has('Biceps') ? activeFill : inactiveFill} />

            {/* Forearms */}
            <ellipse cx="21" cy="88" rx="3.8" ry="10" transform="rotate(8 21 88)" fill={has('Forearms') ? activeFill : inactiveFill} />
            <ellipse cx="89" cy="88" rx="3.8" ry="10" transform="rotate(-8 89 88)" fill={has('Forearms') ? activeFill : inactiveFill} />

            {/* Abs (6-pack blocks) */}
            <g fill={has('Abs') ? activeFill : inactiveFill}>
              <rect x="46" y="65" width="8" height="8" rx="2" />
              <rect x="56" y="65" width="8" height="8" rx="2" />
              <rect x="46" y="75" width="8" height="8" rx="2" />
              <rect x="56" y="75" width="8" height="8" rx="2" />
              <rect x="47" y="85" width="7" height="9" rx="2" />
              <rect x="56" y="85" width="7" height="9" rx="2" />
            </g>

            {/* Quads */}
            <ellipse cx="45" cy="130" rx="6.5" ry="18" fill={has('Legs') ? activeFill : inactiveFill} />
            <ellipse cx="65" cy="130" rx="6.5" ry="18" fill={has('Legs') ? activeFill : inactiveFill} />
          </svg>
          <span className="text-[11px] font-semibold text-[#6B7280] mt-1">Front</span>
        </div>

        {/* Back View */}
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 110 210" className="w-28 h-48" aria-label="Back muscle anatomy">
            <circle cx="55" cy="20" r="11" fill="#D1D5DB" />
            <rect x="49" y="30" width="12" height="8" rx="4" fill="#D1D5DB" />
            <path d="M34 40 L76 40 L70 105 L40 105 Z" fill="#D1D5DB" />
            <path d="M33 42 L20 74 L17 104 L25 106 L30 78 L36 52 Z" fill="#D1D5DB" />
            <path d="M77 42 L90 74 L93 104 L85 106 L80 78 L74 52 Z" fill="#D1D5DB" />
            <path d="M40 105 L53 105 L51 154 L46 196 L38 196 L37 152 Z" fill="#D1D5DB" />
            <path d="M57 105 L70 105 L73 152 L72 196 L64 196 L59 154 Z" fill="#D1D5DB" />

            {/* Rear Shoulders */}
            <ellipse cx="33" cy="46" rx="7" ry="6" fill={has('Shoulders') ? activeFill : inactiveFill} />
            <ellipse cx="77" cy="46" rx="7" ry="6" fill={has('Shoulders') ? activeFill : inactiveFill} />

            {/* Lats & Upper Back */}
            <path d="M40 44 L70 44 L64 82 L46 82 Z" fill={has('Back') ? activeFill : inactiveFill} />

            {/* Triceps */}
            <ellipse cx="26" cy="64" rx="4.5" ry="10" transform="rotate(14 26 64)" fill={has('Triceps') ? activeFill : inactiveFill} />
            <ellipse cx="84" cy="64" rx="4.5" ry="10" transform="rotate(-14 84 64)" fill={has('Triceps') ? activeFill : inactiveFill} />

            {/* Glutes */}
            <ellipse cx="47" cy="106" rx="7.5" ry="8" fill={has('Glutes') || has('Legs') ? activeFill : inactiveFill} />
            <ellipse cx="63" cy="106" rx="7.5" ry="8" fill={has('Glutes') || has('Legs') ? activeFill : inactiveFill} />

            {/* Hamstrings & Calves */}
            <ellipse cx="45" cy="136" rx="6" ry="15" fill={has('Legs') ? activeFill : inactiveFill} />
            <ellipse cx="65" cy="136" rx="6" ry="15" fill={has('Legs') ? activeFill : inactiveFill} />
            <ellipse cx="43" cy="170" rx="4.5" ry="12" fill={has('Legs') ? activeFill : inactiveFill} />
            <ellipse cx="67" cy="170" rx="4.5" ry="12" fill={has('Legs') ? activeFill : inactiveFill} />
          </svg>
          <span className="text-[11px] font-semibold text-[#6B7280] mt-1">Back</span>
        </div>
      </div>

      <div>
        <p className="text-xs font-bold tracking-wide text-[#6B7280] uppercase mb-2.5">
          Focus Area
        </p>
        <div className="flex flex-wrap gap-2">
          {focusAreas.map((muscle) => (
            <span
              key={muscle}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] px-3 py-1.5 text-xs font-semibold text-[#C62828]"
            >
              <span className="w-2 h-2 rounded-full bg-[#E53935]" />
              {muscle}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { BodyType, UserProfile } from '../types/fitpro';

interface GenderCharacterProps {
  gender: UserProfile['gender'];
}

export const GenderCartoonCharacter: React.FC<GenderCharacterProps> = ({ gender }) => {
  const isFemale = gender === 'Female';
  const isNeutral = gender === 'Non-binary' || gender === 'Prefer not to say';

  return (
    <div
      key={gender}
      data-testid="gender-cartoon-character"
      className="fitpro-pop-in flex flex-col items-center justify-center py-2"
    >
      <div className="fitpro-character-float w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-white/15 border-2 border-white/30 flex items-center justify-center shadow-lg">
        <svg
          viewBox="0 0 180 180"
          className="w-32 h-32 sm:w-36 sm:h-36"
          role="img"
          aria-label={`${gender} cartoon fitness character`}
        >
          {/* Ground shadow */}
          <ellipse cx="90" cy="166" rx="34" ry="6" fill="rgba(0,0,0,0.22)" />

          {/* Legs & Sneakers */}
          <rect x="68" y="124" width="14" height="32" rx="7" fill="#171717" />
          <rect x="98" y="124" width="14" height="32" rx="7" fill="#171717" />
          <rect x="63" y="152" width="21" height="10" rx="5" fill="#FFFFFF" />
          <rect x="96" y="152" width="21" height="10" rx="5" fill="#FFFFFF" />

          {/* Torso / Sporty Top */}
          {isFemale ? (
            <path
              d="M66 76 C66 68 114 68 114 76 L109 126 C109 130 71 130 71 126 Z"
              fill="#FFFFFF"
            />
          ) : isNeutral ? (
            <rect x="64" y="72" width="52" height="54" rx="16" fill="#FFFFFF" />
          ) : (
            <path
              d="M58 76 C58 68 122 68 122 76 L112 126 C112 130 68 130 68 126 Z"
              fill="#FFFFFF"
            />
          )}

          {/* FitPro Red Chest Stripe */}
          <rect x="78" y="88" width="24" height="6" rx="3" fill="#E53935" />

          {/* Arms flexed / waving */}
          <path
            d={isFemale ? 'M65 80 Q46 90 52 108' : 'M59 80 Q40 88 46 108'}
            stroke="#F5C6A5"
            strokeWidth={isFemale ? 10 : 12}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={isFemale ? 'M115 80 Q136 72 132 54' : 'M121 80 Q142 70 138 52'}
            stroke="#F5C6A5"
            strokeWidth={isFemale ? 10 : 12}
            strokeLinecap="round"
            fill="none"
          />
          {/* Wristband */}
          <circle cx={isFemale ? 132 : 138} cy={isFemale ? 58 : 56} r="5" fill="#FFE082" />

          {/* Neck & Head */}
          <rect x="83" y="56" width="14" height="16" rx="6" fill="#F5C6A5" />
          <circle cx="90" cy="44" r="22" fill="#F5C6A5" />

          {/* Hair */}
          {isFemale ? (
            <g>
              {/* Sporty ponytail + bangs */}
              <path d="M68 40 C68 20 112 20 112 40 C102 32 78 32 68 40 Z" fill="#171717" />
              <path d="M110 34 C128 32 132 52 122 64 C114 56 112 44 110 34 Z" fill="#171717" />
              <circle cx="111" cy="34" r="4" fill="#E53935" />
            </g>
          ) : isNeutral ? (
            <path d="M68 38 C68 18 112 18 112 38 C100 30 80 30 68 38 Z" fill="#171717" />
          ) : (
            <g>
              {/* Male spiky athletic hair + sweatband */}
              <path
                d="M68 38 L72 22 L83 28 L91 18 L100 28 L109 22 L112 38 Z"
                fill="#171717"
              />
              <rect x="69" y="33" width="42" height="5" rx="2.5" fill="#E53935" />
            </g>
          )}

          {/* Friendly cartoon face */}
          <circle cx="82" cy="45" r="2.6" fill="#171717" />
          <circle cx="98" cy="45" r="2.6" fill="#171717" />
          <path
            d="M82 54 Q90 61 98 54"
            stroke="#171717"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>
      <p className="mt-2.5 text-xs font-bold tracking-wide text-white/95">
        {gender === 'Female'
          ? 'Female Athlete Profile Selected'
          : gender === 'Male'
            ? 'Male Athlete Profile Selected'
            : 'Custom Athlete Profile Selected'}
      </p>
    </div>
  );
};

interface BodyTypeCharacterProps {
  bodyType: BodyType;
  gender: UserProfile['gender'];
}

export const BodyTypeCartoonCharacter: React.FC<BodyTypeCharacterProps> = ({
  bodyType,
  gender,
}) => {
  const isFemale = gender === 'Female';

  // Morph cartoon proportions visibly for Weak/Slim vs Fit vs Heavy/Overweight
  const shoulderW = bodyType === 'weak_slim' ? 34 : bodyType === 'fit' ? 54 : 66;
  const waistW = bodyType === 'weak_slim' ? 28 : bodyType === 'fit' ? 40 : 70;
  const armStroke = bodyType === 'weak_slim' ? 7 : bodyType === 'fit' ? 12 : 14;
  const legWidth = bodyType === 'weak_slim' ? 10 : bodyType === 'fit' ? 14 : 18;
  const xLeftShoulder = 90 - shoulderW / 2;
  const xRightShoulder = 90 + shoulderW / 2;
  const xLeftWaist = 90 - waistW / 2;
  const xRightWaist = 90 + waistW / 2;

  const caption =
    bodyType === 'weak_slim'
      ? 'Slim / Lean Build · Focus on Clean Strength & Surplus Fuel'
      : bodyType === 'fit'
        ? 'Fit Build · Focus on Lean Conditioning & Daily Protein'
        : 'Heavy Build · Focus on Joint-Safe Cardio & Fat-Loss Nutrition';

  return (
    <div
      key={`${bodyType}-${gender}`}
      data-testid="bodytype-cartoon-character"
      className="fitpro-pop-in flex flex-col items-center justify-center py-2"
    >
      <div className="fitpro-character-float w-36 h-36 rounded-3xl bg-white/15 border-2 border-white/30 flex items-center justify-center shadow-lg">
        <svg
          viewBox="0 0 180 180"
          className="w-32 h-32"
          role="img"
          aria-label={`${bodyType} body type illustration`}
        >
          <ellipse
            cx="90"
            cy="166"
            rx={bodyType === 'heavy' ? 44 : bodyType === 'fit' ? 34 : 26}
            ry="6"
            fill="rgba(0,0,0,0.22)"
          />

          {/* Legs */}
          <rect
            x={90 - legWidth - 5}
            y="122"
            width={legWidth}
            height="34"
            rx={legWidth / 2}
            fill="#171717"
          />
          <rect
            x={95}
            y="122"
            width={legWidth}
            height="34"
            rx={legWidth / 2}
            fill="#171717"
          />
          <rect x={90 - legWidth - 8} y="152" width={legWidth + 6} height="9" rx="4.5" fill="#FFFFFF" />
          <rect x={93} y="152" width={legWidth + 6} height="9" rx="4.5" fill="#FFFFFF" />

          {/* Arms matching physique */}
          <path
            d={`M ${xLeftShoulder} 78 Q ${xLeftShoulder - 16} 96 ${xLeftShoulder - 10} 114`}
            stroke="#F5C6A5"
            strokeWidth={armStroke}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M ${xRightShoulder} 78 Q ${xRightShoulder + 16} 96 ${xRightShoulder + 10} 114`}
            stroke="#F5C6A5"
            strokeWidth={armStroke}
            strokeLinecap="round"
            fill="none"
          />

          {/* Dynamic Torso Contour */}
          <path
            d={
              bodyType === 'heavy'
                ? `M ${xLeftShoulder} 72 Q 90 66 ${xRightShoulder} 72 C ${xRightWaist + 8} 96 ${xRightWaist} 128 ${xRightWaist - 4} 128 L ${xLeftWaist + 4} 128 C ${xLeftWaist} 128 ${xLeftWaist - 8} 96 ${xLeftShoulder} 72 Z`
                : `M ${xLeftShoulder} 72 Q 90 67 ${xRightShoulder} 72 L ${xRightWaist} 126 Q 90 130 ${xLeftWaist} 126 Z`
            }
            fill="#FFFFFF"
          />

          {/* Athletic Shirt Accent */}
          <rect x="79" y="88" width="22" height="5" rx="2.5" fill="#E53935" />
          {bodyType === 'fit' && (
            <path d="M80 104 L90 107 L100 104" stroke="#E53935" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          )}

          {/* Head */}
          <rect x="84" y="54" width="12" height="16" rx="5" fill="#F5C6A5" />
          <circle cx="90" cy="43" r="20" fill="#F5C6A5" />

          {isFemale ? (
            <g>
              <path d="M70 39 C70 21 110 21 110 39 C100 32 80 32 70 39 Z" fill="#171717" />
              <path d="M108 34 C124 32 126 50 118 60 C112 53 110 42 108 34 Z" fill="#171717" />
            </g>
          ) : (
            <path d="M70 37 L74 23 L84 28 L91 19 L99 28 L107 23 L110 37 Z" fill="#171717" />
          )}

          <circle cx="83" cy="44" r="2.4" fill="#171717" />
          <circle cx="97" cy="44" r="2.4" fill="#171717" />
          <path d="M83 52 Q90 58 97 52" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      </div>
      <p className="mt-2.5 text-xs font-semibold text-white/95 text-center max-w-xs">
        {caption}
      </p>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Flame,
  Heart,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { APP_IMAGES } from '../data/mediaAssets';
import {
  ActivityLevelId,
  DiscomfortArea,
  FocusAreaId,
  GenderChoice,
  MainGoalId,
  MotivationId,
  PushupLevel,
  UserSettingsProfile,
} from '../types/fitpro';
import {
  cmToFtIn,
  ftInToCm,
  kgToLbs,
  lbsToKg,
  recommendPlanFromOnboarding,
} from '../utils/fitproLogic';

interface OnboardingFlowProps {
  initialProfile: UserSettingsProfile;
  onComplete: (updatedProfile: UserSettingsProfile, startImmediately: boolean) => void;
}

interface RulerSliderProps {
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (next: number) => void;
  majorEvery: number;
  labelSuffix?: string;
}

const HorizontalRulerSlider: React.FC<RulerSliderProps> = ({
  min,
  max,
  step,
  value,
  onChange,
  majorEvery,
  labelSuffix = '',
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<{ startX: number; startValue: number } | null>(null);
  const pxPerStep = 10;

  const clampValue = (v: number) => {
    const snapped = Math.round(v / step) * step;
    const rounded = Math.round(snapped * 10) / 10;
    return Math.max(min, Math.min(max, rounded));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = { startX: e.clientX, startValue: value };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = draggingRef.current.startX - e.clientX;
    const deltaSteps = dx / pxPerStep;
    onChange(clampValue(draggingRef.current.startValue + deltaSteps * step));
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dir = e.deltaY > 0 || e.deltaX > 0 ? 1 : -1;
    onChange(clampValue(value + dir * step));
  };

  const visibleRadius = 22;
  const centerSteps = Math.round((value - min) / step);
  const totalSteps = Math.round((max - min) / step);
  const ticks: { val: number; isMajor: boolean; offsetPx: number }[] = [];

  for (
    let i = Math.max(0, centerSteps - visibleRadius);
    i <= Math.min(totalSteps, centerSteps + visibleRadius);
    i += 1
  ) {
    const tickVal = Math.round((min + i * step) * 10) / 10;
    const offsetSteps = (tickVal - value) / step;
    const isMajor = Math.abs(Math.round(tickVal / majorEvery) * majorEvery - tickVal) < 0.001;
    ticks.push({
      val: tickVal,
      isMajor,
      offsetPx: offsetSteps * pxPerStep,
    });
  }

  return (
    <div className="space-y-2">
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        role="slider"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            onChange(clampValue(value - step));
          } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            onChange(clampValue(value + step));
          }
        }}
        className="relative h-16 w-full overflow-hidden rounded-2xl bg-[#F5F6FA] border border-[#EAECEF] cursor-ew-resize touch-none select-none"
      >
        {/* Center Red Indicator Needle */}
        <div className="pointer-events-none absolute left-1/2 top-1.5 bottom-3 -translate-x-1/2 z-20 flex flex-col items-center">
          <div className="w-2.5 h-2.5 rounded-full bg-[#E53935]" />
          <div className="w-[3px] flex-1 rounded-full bg-[#E53935]" />
        </div>

        {/* Ruler ticks centered relative to current value */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {ticks.map((t) => (
            <div
              key={t.val}
              style={{ transform: `translateX(${t.offsetPx}px)` }}
              className="absolute bottom-2 flex flex-col items-center"
            >
              <div
                className={`w-[2px] rounded-full ${
                  t.isMajor ? 'h-6 bg-[#9CA3AF]' : 'h-3.5 bg-[#D1D5DB]'
                }`}
              />
              {t.isMajor && (
                <span className="mt-1 text-[10px] font-semibold text-[#6B7280] tabular-nums">
                  {Math.round(t.val)}
                  {labelSuffix}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Soft edge fade */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#F5F6FA] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#F5F6FA] to-transparent" />
      </div>
      {/* Fine-adjust accessibility range input */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label="Adjust measurement slider"
        className="w-full accent-[#E53935] h-1.5 cursor-pointer"
      />
    </div>
  );
};

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialProfile,
  onComplete,
}) => {
  const [step, setStep] = useState<number>(0);
  const [dir, setDir] = useState<'next' | 'prev'>('next');
  const [phase, setPhase] = useState<'questions' | 'generating' | 'ready'>('questions');
  const [genPercent, setGenPercent] = useState<number>(0);

  const [gender, setGender] = useState<GenderChoice>(initialProfile.gender);
  const [focusAreas, setFocusAreas] = useState<FocusAreaId[]>(
    initialProfile.focusAreas.length > 0 ? initialProfile.focusAreas : ['Full Body']
  );
  const [mainGoal, setMainGoal] = useState<MainGoalId>(initialProfile.mainGoal);
  const [motivations, setMotivations] = useState<MotivationId[]>(
    initialProfile.motivations.length > 0 ? initialProfile.motivations : ['feel_confident']
  );
  const [pushupLevel, setPushupLevel] = useState<PushupLevel>(initialProfile.pushupLevel);
  const [discomforts, setDiscomforts] = useState<DiscomfortArea[]>(
    initialProfile.discomforts.length > 0 ? initialProfile.discomforts : ['none']
  );
  const [activityLevel, setActivityLevel] = useState<ActivityLevelId>(initialProfile.activityLevel);
  const [weeklyGoalDays, setWeeklyGoalDays] = useState<number>(initialProfile.weeklyGoalDays || 4);
  const [firstDayOfWeek, setFirstDayOfWeek] = useState<'SUNDAY' | 'MONDAY' | 'SATURDAY'>(
    initialProfile.firstDayOfWeek || 'SUNDAY'
  );
  const [weightKg, setWeightKg] = useState<number>(initialProfile.weightKg || 68.5);
  const [heightCm, setHeightCm] = useState<number>(initialProfile.heightCm || 178);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>(initialProfile.weightUnit || 'kg');
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>(initialProfile.heightUnit || 'cm');

  const totalSteps = 9;

  useEffect(() => {
    if (phase !== 'generating') return;
    setGenPercent(0);
    const interval = window.setInterval(() => {
      setGenPercent((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          window.setTimeout(() => setPhase('ready'), 250);
          return 100;
        }
        return Math.min(100, prev + 4);
      });
    }, 55);
    return () => window.clearInterval(interval);
  }, [phase]);

  const goNext = () => {
    setDir('next');
    if (step < totalSteps - 1) {
      setStep((s) => s + 1);
    } else {
      setPhase('generating');
    }
  };

  const goBack = () => {
    setDir('prev');
    if (step > 0) setStep((s) => s - 1);
  };

  const toggleFocusArea = (area: FocusAreaId) => {
    if (area === 'Full Body') {
      setFocusAreas(['Full Body']);
      return;
    }
    const withoutFull = focusAreas.filter((f) => f !== 'Full Body');
    if (withoutFull.includes(area)) {
      const next = withoutFull.filter((f) => f !== area);
      setFocusAreas(next.length > 0 ? next : ['Full Body']);
    } else {
      setFocusAreas([...withoutFull, area]);
    }
  };

  const toggleMotivation = (m: MotivationId) => {
    if (motivations.includes(m)) {
      if (motivations.length > 1) {
        setMotivations(motivations.filter((item) => item !== m));
      }
    } else {
      setMotivations([...motivations, m]);
    }
  };

  const toggleDiscomfort = (d: DiscomfortArea) => {
    if (d === 'none') {
      setDiscomforts(['none']);
      return;
    }
    const cleaned = discomforts.filter((item) => item !== 'none');
    if (cleaned.includes(d)) {
      const next = cleaned.filter((item) => item !== d);
      setDiscomforts(next.length > 0 ? next : ['none']);
    } else {
      setDiscomforts([...cleaned, d]);
    }
  };

  const recommended = recommendPlanFromOnboarding({
    mainGoal,
    pushupLevel,
    focusAreas,
    weeklyGoalDays,
  });

  const buildProfile = (): UserSettingsProfile => ({
    ...initialProfile,
    onboardingCompleted: true,
    gender,
    focusAreas,
    mainGoal,
    motivations,
    pushupLevel,
    discomforts,
    activityLevel,
    weeklyGoalDays,
    firstDayOfWeek,
    weightKg,
    heightCm,
    weightUnit,
    heightUnit,
    activeChallengeId: recommended.challengeId,
  });

  if (phase === 'generating') {
    const r = 68;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - genPercent / 100);
    const checks = [
      { label: 'Analyzing your body profile', threshold: 20 },
      { label: 'Selecting targeted exercises', threshold: 45 },
      { label: 'Calibrating intensity & sets', threshold: 75 },
      { label: 'Building 28-day schedule', threshold: 95 },
    ];

    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6 py-10 max-w-md mx-auto">
        <p className="text-xs font-extrabold tracking-[0.18em] text-[#E53935] uppercase mb-6">
          GENERATING THE PLAN FOR YOU
        </p>

        <div className="relative w-44 h-44 flex items-center justify-center mb-8">
          <svg className="w-44 h-44 -rotate-90" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r={r} fill="none" stroke="#F3F4F6" strokeWidth="10" />
            <circle
              cx="80"
              cy="80"
              r={r}
              fill="none"
              stroke="#E53935"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={offset}
              className="transition-all duration-100"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-extrabold text-[#111827] tabular-nums">
              {genPercent}%
            </span>
            <span className="text-[11px] font-semibold text-[#6B7280] mt-1">
              Personalizing...
            </span>
          </div>
        </div>

        <div className="w-full space-y-3">
          {checks.map((item) => {
            const done = genPercent >= item.threshold;
            return (
              <div
                key={item.label}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 border transition-colors ${
                  done ? 'bg-[#FEF2F2] border-[#FECACA]' : 'bg-[#F9FAFB] border-[#EAECEF]'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    done ? 'bg-[#E53935] text-white' : 'bg-[#E5E7EB] text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span
                  className={`text-sm font-semibold ${
                    done ? 'text-[#111827]' : 'text-[#9CA3AF]'
                  }`}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (phase === 'ready') {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-between px-5 pt-10 pb-8 max-w-md mx-auto fitpro-slide-next">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF2F2] px-3 py-1 text-xs font-bold text-[#E53935] mb-3">
            <Sparkles className="w-3.5 h-3.5" /> PERSONALIZED FOR YOU
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111827]">
            Your plan is ready!
          </h1>
          <p className="text-sm text-[#6B7280] mt-1">
            Tailored to your goal, schedule, and starting strength.
          </p>

          {/* Red Featured Plan Card */}
          <div className="mt-6 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#E53935] to-[#B71C1C] text-white p-6 shadow-xl shadow-[#E53935]/20 min-h-[270px] flex flex-col justify-between">
            <img
              src={APP_IMAGES.shreddedTrainerBanner}
              alt={recommended.planTitle}
              style={{
                WebkitMaskImage: 'linear-gradient(to right, transparent 5%, black 55%)',
                maskImage: 'linear-gradient(to right, transparent 5%, black 55%)',
              }}
              className="absolute right-0 bottom-0 h-60 w-48 object-cover object-top opacity-85 mix-blend-multiply pointer-events-none"
            />
            <div className="relative z-10 max-w-[66%]">
              <span className="inline-block rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase">
                {recommended.level} · No Equipment
              </span>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight font-athletic uppercase">
                {recommended.planTitle}
              </h2>
              <p className="mt-2 text-xs text-white/85 font-medium">
                {recommended.durationLabel} · {recommended.frequencyLabel}
              </p>
            </div>

            <div className="relative z-10 flex items-center gap-4 pt-6">
              <div className="rounded-2xl bg-black/20 px-3.5 py-2">
                <p className="text-[10px] uppercase tracking-wider text-white/75">Goal</p>
                <p className="text-sm font-bold capitalize">{mainGoal.replace('_', ' ')}</p>
              </div>
              <div className="rounded-2xl bg-black/20 px-3.5 py-2">
                <p className="text-[10px] uppercase tracking-wider text-white/75">Weekly</p>
                <p className="text-sm font-bold">{weeklyGoalDays} Days</p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl bg-[#F5F6FA] p-3 border border-[#EAECEF]">
              <p className="text-[11px] text-[#6B7280] font-medium">Daily Time</p>
              <p className="text-sm font-extrabold text-[#111827] mt-0.5">8–18 min</p>
            </div>
            <div className="rounded-2xl bg-[#F5F6FA] p-3 border border-[#EAECEF]">
              <p className="text-[11px] text-[#6B7280] font-medium">Equipment</p>
              <p className="text-sm font-extrabold text-[#111827] mt-0.5">None</p>
            </div>
            <div className="rounded-2xl bg-[#F5F6FA] p-3 border border-[#EAECEF]">
              <p className="text-[11px] text-[#6B7280] font-medium">Focus</p>
              <p className="text-sm font-extrabold text-[#111827] mt-0.5 truncate">
                {focusAreas[0]}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-6">
          <button
            type="button"
            onClick={() => onComplete(buildProfile(), true)}
            className="w-full h-14 rounded-full bg-[#E53935] hover:bg-[#C62828] text-white font-extrabold text-base tracking-wide shadow-lg shadow-[#E53935]/25 active:scale-[0.98] transition"
          >
            START NOW
          </button>
          <button
            type="button"
            onClick={() => onComplete(buildProfile(), false)}
            className="w-full h-12 rounded-full bg-[#F5F6FA] hover:bg-[#EAECEF] text-[#111827] font-bold text-sm transition"
          >
            Go to homepage
          </button>
        </div>
      </div>
    );
  }

  const weightDisplay =
    weightUnit === 'kg' ? `${weightKg.toFixed(1)}` : `${kgToLbs(weightKg).toFixed(1)}`;
  const heightDisplay =
    heightUnit === 'cm' ? `${Math.round(heightCm)}` : cmToFtIn(heightCm).label;

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between px-5 pt-4 pb-7 max-w-md mx-auto">
      {/* Header Progress */}
      <div>
        <div className="flex items-center justify-between gap-3 h-11">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 0}
            aria-label="Previous step"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
              step === 0
                ? 'opacity-0 pointer-events-none'
                : 'bg-[#F5F6FA] text-[#111827] hover:bg-[#EAECEF]'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 h-1.5 rounded-full bg-[#EAECEF] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#E53935] transition-all duration-300"
              style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            />
          </div>

          <button
            type="button"
            onClick={() => onComplete(buildProfile(), false)}
            className="text-xs font-bold text-[#6B7280] hover:text-[#111827] px-2 py-1"
          >
            Skip
          </button>
        </div>

        {/* Step Content with Directional Slide Animation */}
        <div
          key={step}
          className={`mt-4 ${dir === 'next' ? 'fitpro-slide-next' : 'fitpro-slide-prev'}`}
        >
          {step === 0 && (
            <div>
              <h1 className="text-[26px] font-extrabold text-[#111827] leading-tight">
                What&apos;s your gender?
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">Let us know you better</p>

              <div className="mt-7 grid grid-cols-2 gap-4 items-end">
                {(['Male', 'Female'] as GenderChoice[]).map((choice) => {
                  const selected = gender === choice;
                  const img =
                    choice === 'Male'
                      ? APP_IMAGES.maleAthleteStanding
                      : APP_IMAGES.femaleAthleteStanding;
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => setGender(choice)}
                      className={`group relative rounded-3xl pt-5 pb-3 px-2 flex flex-col items-center transition-all border-2 ${
                        selected
                          ? 'bg-[#FEF2F2] border-[#E53935] shadow-md shadow-[#E53935]/10 scale-[1.02]'
                          : 'bg-[#F8F9FA] border-transparent opacity-80 hover:opacity-100'
                      }`}
                    >
                      {/* Tilted accent card behind model */}
                      <div
                        className={`w-28 h-52 rounded-2xl overflow-hidden flex items-end justify-center relative ${
                          selected ? 'bg-white shadow-sm' : 'bg-white/70'
                        }`}
                      >
                        <img
                          src={img}
                          alt={`${choice} athletic silhouette`}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <span
                        className={`mt-3 w-full py-2 rounded-full text-sm font-extrabold tracking-wide ${
                          selected
                            ? 'bg-[#E53935] text-white'
                            : 'bg-white text-[#111827] border border-[#EAECEF]'
                        }`}
                      >
                        {choice}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h1 className="text-[26px] font-extrabold text-[#111827] leading-tight">
                Please choose your focus area
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">Select one or more target zones</p>

              <div className="mt-5 grid grid-cols-12 gap-3 items-center">
                {/* Left Focus Cards */}
                <div className="col-span-6 space-y-2.5">
                  {(['Full Body', 'Arm', 'Chest', 'Abs', 'Leg'] as FocusAreaId[]).map((area) => {
                    const active = focusAreas.includes(area);
                    return (
                      <button
                        key={area}
                        type="button"
                        onClick={() => toggleFocusArea(area)}
                        className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border-2 text-left transition ${
                          active
                            ? 'border-[#E53935] bg-[#FEF2F2] text-[#111827]'
                            : 'border-[#EAECEF] bg-white text-[#374151] hover:border-[#D1D5DB]'
                        }`}
                      >
                        <span className="font-bold text-sm">{area}</span>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center ${
                            active ? 'bg-[#E53935] text-white' : 'bg-[#F3F4F6]'
                          }`}
                        >
                          {active && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Athletic Body Model + SVG Pointer Lines */}
                <div className="col-span-6 relative h-[290px] rounded-3xl bg-[#F5F6FA] overflow-hidden flex items-center justify-center border border-[#EAECEF]">
                  <img
                    src={
                      gender === 'Female'
                        ? APP_IMAGES.femaleAthleteStanding
                        : APP_IMAGES.maleAthleteStanding
                    }
                    alt="Body target preview"
                    className="h-full w-full object-cover object-top"
                  />
                  <svg viewBox="0 0 120 260" className="absolute inset-0 w-full h-full pointer-events-none">
                    {(focusAreas.includes('Arm') || focusAreas.includes('Full Body')) && (
                      <>
                        <line x1="0" y1="88" x2="36" y2="88" stroke="#E53935" strokeWidth="2.2" />
                        <circle cx="36" cy="88" r="4" fill="#E53935" />
                      </>
                    )}
                    {(focusAreas.includes('Chest') || focusAreas.includes('Full Body')) && (
                      <>
                        <line x1="0" y1="108" x2="58" y2="108" stroke="#E53935" strokeWidth="2.2" />
                        <circle cx="58" cy="108" r="4" fill="#E53935" />
                      </>
                    )}
                    {(focusAreas.includes('Abs') || focusAreas.includes('Full Body')) && (
                      <>
                        <line x1="0" y1="142" x2="60" y2="142" stroke="#E53935" strokeWidth="2.2" />
                        <circle cx="60" cy="142" r="4" fill="#E53935" />
                      </>
                    )}
                    {(focusAreas.includes('Leg') || focusAreas.includes('Full Body')) && (
                      <>
                        <line x1="0" y1="196" x2="50" y2="196" stroke="#E53935" strokeWidth="2.2" />
                        <circle cx="50" cy="196" r="4" fill="#E53935" />
                      </>
                    )}
                  </svg>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h1 className="text-[26px] font-extrabold text-[#111827] leading-tight">
                What are your main goals?
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">We customize workouts around your priority</p>

              <div className="mt-6 space-y-3">
                {[
                  {
                    id: 'lose_weight' as MainGoalId,
                    title: 'Lose Weight',
                    desc: 'Burn fat faster with high-tempo circuits',
                    img: APP_IMAGES.goalLoseWeightScale,
                  },
                  {
                    id: 'build_muscle' as MainGoalId,
                    title: 'Build Muscle',
                    desc: 'Progressive bodyweight resistance & strength',
                    img: APP_IMAGES.benchPressRed,
                  },
                  {
                    id: 'keep_fit' as MainGoalId,
                    title: 'Keep Fit',
                    desc: 'Balanced daily mobility, stamina, and tone',
                    img: APP_IMAGES.stretchingMorningFit,
                  },
                ].map((goal) => {
                  const active = mainGoal === goal.id;
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => setMainGoal(goal.id)}
                      className={`w-full flex items-center justify-between gap-3 rounded-2xl p-3.5 border-2 text-left transition ${
                        active
                          ? 'border-[#E53935] bg-[#FEF2F2]'
                          : 'border-[#EAECEF] bg-white hover:border-[#D1D5DB]'
                      }`}
                    >
                      <div className="flex-1">
                        <p className="text-base font-extrabold text-[#111827]">{goal.title}</p>
                        <p className="text-xs text-[#6B7280] mt-0.5">{goal.desc}</p>
                      </div>
                      <img
                        src={goal.img}
                        alt={goal.title}
                        className="w-20 h-16 rounded-xl object-cover shrink-0"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h1 className="text-[26px] font-extrabold text-[#111827] leading-tight">
                What motivates you the most?
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">Select everything that keeps you going</p>

              <div className="mt-6 space-y-3">
                {[
                  { id: 'feel_confident' as MotivationId, label: 'Feel Confident', Icon: Sparkles },
                  { id: 'release_stress' as MotivationId, label: 'Release Stress', Icon: Heart },
                  { id: 'improve_health' as MotivationId, label: 'Improve Health', Icon: ShieldCheck },
                  { id: 'boost_energy' as MotivationId, label: 'Boost Energy', Icon: Zap },
                ].map(({ id, label, Icon }) => {
                  const active = motivations.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleMotivation(id)}
                      className={`w-full flex items-center justify-between px-4 py-4 rounded-2xl border-2 transition ${
                        active
                          ? 'border-[#E53935] bg-[#FEF2F2]'
                          : 'border-[#EAECEF] bg-white hover:border-[#D1D5DB]'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            active ? 'bg-[#E53935] text-white' : 'bg-[#F5F6FA] text-[#111827]'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="font-bold text-[15px] text-[#111827]">{label}</span>
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          active ? 'bg-[#E53935] text-white' : 'bg-[#F3F4F6]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h1 className="text-[26px] font-extrabold text-[#111827] leading-tight">
                How many push-ups can you do at one time?
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">Helps set your starting reps cleanly</p>

              <div className="mt-6 space-y-3">
                {[
                  {
                    id: 'beginner' as PushupLevel,
                    title: 'Beginner',
                    sub: 'Fewer than 10 push-ups',
                    bars: 1,
                  },
                  {
                    id: 'intermediate' as PushupLevel,
                    title: 'Intermediate',
                    sub: '10 - 20 push-ups',
                    bars: 2,
                  },
                  {
                    id: 'advanced' as PushupLevel,
                    title: 'Advanced',
                    sub: 'More than 20 push-ups',
                    bars: 3,
                  },
                ].map((opt) => {
                  const active = pushupLevel === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPushupLevel(opt.id)}
                      className={`w-full flex items-center justify-between px-4 py-4 rounded-2xl border-2 text-left transition ${
                        active
                          ? 'border-[#E53935] bg-[#FEF2F2]'
                          : 'border-[#EAECEF] bg-white hover:border-[#D1D5DB]'
                      }`}
                    >
                      <div>
                        <p className="font-extrabold text-base text-[#111827]">{opt.title}</p>
                        <p className="text-xs text-[#6B7280] mt-0.5">{opt.sub}</p>
                      </div>
                      <div className="flex items-end gap-1 h-6">
                        {[1, 2, 3].map((b) => (
                          <span
                            key={b}
                            style={{ height: `${b * 6 + 4}px` }}
                            className={`w-1.5 rounded-full ${
                              b <= opt.bars ? 'bg-[#E53935]' : 'bg-[#E5E7EB]'
                            }`}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div>
              <h1 className="text-[26px] font-extrabold text-[#111827] leading-tight">
                Any discomfort or concerns with your body?
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">
                We&apos;ll prioritize joint-friendly alternatives when needed
              </p>

              <div className="mt-6 space-y-3">
                {[
                  { id: 'none' as DiscomfortArea, label: 'None — ready for anything' },
                  { id: 'knee' as DiscomfortArea, label: 'Knee sensitivity' },
                  { id: 'lower_back' as DiscomfortArea, label: 'Lower back stiffness' },
                  { id: 'shoulder' as DiscomfortArea, label: 'Shoulder tightness' },
                ].map((item) => {
                  const active = discomforts.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleDiscomfort(item.id)}
                      className={`w-full flex items-center justify-between px-4 py-4 rounded-2xl border-2 text-left transition ${
                        active
                          ? 'border-[#E53935] bg-[#FEF2F2]'
                          : 'border-[#EAECEF] bg-white hover:border-[#D1D5DB]'
                      }`}
                    >
                      <span className="font-bold text-[15px] text-[#111827]">{item.label}</span>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          active ? 'bg-[#E53935] text-white' : 'bg-[#F3F4F6]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 6 && (
            <div>
              <h1 className="text-[26px] font-extrabold text-[#111827] leading-tight">
                What&apos;s your activity level?
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">Outside of structured workouts</p>

              <div className="mt-6 space-y-3">
                {[
                  { id: 'sedentary' as ActivityLevelId, title: 'Sedentary', desc: 'Mostly sitting at a desk or home' },
                  { id: 'lightly_active' as ActivityLevelId, title: 'Lightly Active', desc: 'Light walking or chores each day' },
                  { id: 'moderately_active' as ActivityLevelId, title: 'Moderately Active', desc: 'On your feet or training 2–3 days/wk' },
                  { id: 'very_active' as ActivityLevelId, title: 'Very Active', desc: 'Physical job or intense training' },
                ].map((lvl) => {
                  const active = activityLevel === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setActivityLevel(lvl.id)}
                      className={`w-full px-4 py-3.5 rounded-2xl border-2 text-left transition ${
                        active
                          ? 'border-[#E53935] bg-[#FEF2F2]'
                          : 'border-[#EAECEF] bg-white hover:border-[#D1D5DB]'
                      }`}
                    >
                      <p className="font-extrabold text-[15px] text-[#111827]">{lvl.title}</p>
                      <p className="text-xs text-[#6B7280] mt-0.5">{lvl.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 7 && (
            <div>
              <h1 className="text-[26px] font-extrabold text-[#111827] leading-tight">
                Set your weekly goal
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">
                We recommend training at least 3 days weekly for steady results.
              </p>

              <div className="mt-7 rounded-3xl bg-[#F5F6FA] p-5 text-center border border-[#EAECEF]">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#E53935] uppercase tracking-wider">
                  <Flame className="w-4 h-4" /> Weekly Training Days
                </div>
                <p className="mt-2 text-4xl font-extrabold text-[#111827] tabular-nums">
                  {weeklyGoalDays} days
                </p>

                <div className="mt-5 grid grid-cols-6 gap-2">
                  {[2, 3, 4, 5, 6, 7].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setWeeklyGoalDays(d)}
                      className={`h-11 rounded-xl font-extrabold text-sm transition ${
                        weeklyGoalDays === d
                          ? 'bg-[#E53935] text-white shadow-sm'
                          : 'bg-white text-[#111827] border border-[#EAECEF]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280] mb-2.5">
                  FIRST DAY OF WEEK
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(['SUNDAY', 'MONDAY', 'SATURDAY'] as const).map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setFirstDayOfWeek(day)}
                      className={`py-2.5 rounded-xl text-xs font-extrabold transition ${
                        firstDayOfWeek === day
                          ? 'bg-[#111827] text-white'
                          : 'bg-[#F5F6FA] text-[#6B7280] border border-[#EAECEF]'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 8 && (
            <div>
              <h1 className="text-[26px] font-extrabold text-[#111827] leading-tight">
                Let us know you better
              </h1>
              <p className="text-sm text-[#6B7280] mt-1">
                Slide horizontally to set your weight and height
              </p>

              {/* Weight Section */}
              <div className="mt-5 rounded-3xl border border-[#EAECEF] bg-white p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold tracking-wider text-[#6B7280] uppercase">
                    WEIGHT
                  </span>
                  <div className="inline-flex rounded-full bg-[#F5F6FA] p-0.5 border border-[#EAECEF]">
                    {(['kg', 'lbs'] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setWeightUnit(u)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                          weightUnit === u ? 'bg-[#E53935] text-white' : 'text-[#6B7280]'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="text-center my-2">
                  <span className="text-3xl font-extrabold text-[#111827] tabular-nums">
                    {weightDisplay}
                  </span>
                  <span className="ml-1.5 text-sm font-bold text-[#6B7280]">{weightUnit}</span>
                </div>
                <HorizontalRulerSlider
                  min={weightUnit === 'kg' ? 35 : 78}
                  max={weightUnit === 'kg' ? 160 : 350}
                  step={weightUnit === 'kg' ? 0.5 : 1}
                  majorEvery={weightUnit === 'kg' ? 5 : 10}
                  value={weightUnit === 'kg' ? weightKg : kgToLbs(weightKg)}
                  onChange={(v) => setWeightKg(weightUnit === 'kg' ? v : lbsToKg(v))}
                />
              </div>

              {/* Height Section */}
              <div className="mt-4 rounded-3xl border border-[#EAECEF] bg-white p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold tracking-wider text-[#6B7280] uppercase">
                    HEIGHT
                  </span>
                  <div className="inline-flex rounded-full bg-[#F5F6FA] p-0.5 border border-[#EAECEF]">
                    {(['cm', 'ft'] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setHeightUnit(u)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                          heightUnit === u ? 'bg-[#E53935] text-white' : 'text-[#6B7280]'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="text-center my-2">
                  <span className="text-3xl font-extrabold text-[#111827] tabular-nums">
                    {heightDisplay}
                  </span>
                  {heightUnit === 'cm' && (
                    <span className="ml-1.5 text-sm font-bold text-[#6B7280]">cm</span>
                  )}
                </div>
                {heightUnit === 'cm' ? (
                  <HorizontalRulerSlider
                    min={130}
                    max={220}
                    step={1}
                    majorEvery={10}
                    value={heightCm}
                    onChange={setHeightCm}
                  />
                ) : (
                  <HorizontalRulerSlider
                    min={51}
                    max={86}
                    step={1}
                    majorEvery={6}
                    value={Math.round(heightCm / 2.54)}
                    onChange={(totalInches) => {
                      const ft = Math.floor(totalInches / 12);
                      const inch = totalInches % 12;
                      setHeightCm(ftInToCm(ft, inch));
                    }}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom NEXT / GET MY PLAN Pill Button */}
      <div className="pt-5">
        <button
          type="button"
          onClick={goNext}
          className="w-full h-14 rounded-full bg-[#E53935] hover:bg-[#C62828] text-white font-extrabold text-base tracking-wide shadow-lg shadow-[#E53935]/20 active:scale-[0.98] transition"
        >
          {step === totalSteps - 1 ? 'GET MY PLAN' : 'NEXT'}
        </button>
      </div>
    </div>
  );
};

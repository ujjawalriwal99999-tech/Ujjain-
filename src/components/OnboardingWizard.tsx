import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Dumbbell,
  Flame,
  Home,
  Scale,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import { BRAND_ASSETS, getExercisePhotoUrl } from '../data/mediaAssets';
import {
  AgeRange,
  BodyType,
  FitnessExperience,
  FitnessGoal,
  FoodPreference,
  UserProfile,
  WorkoutMode,
} from '../types/fitpro';
import {
  calculateNutritionTargets,
  getRecommendedExercisesForProfile,
} from '../utils/fitproLogic';
import {
  BodyTypeCartoonCharacter,
  GenderCartoonCharacter,
} from './CartoonCharacters';

interface OnboardingWizardProps {
  initialProfile: UserProfile;
  initialDietPreference: FoodPreference;
  onComplete: (profile: UserProfile, dietPreference: FoodPreference) => void;
  onSkip?: () => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  initialProfile,
  initialDietPreference,
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState(initialProfile.fullName || 'Aarav Mehta');
  const [ageRange, setAgeRange] = useState<AgeRange>(initialProfile.ageRange);
  const [gender, setGender] = useState<UserProfile['gender']>(
    initialProfile.gender === 'Female' || initialProfile.gender === 'Male'
      ? initialProfile.gender
      : 'Male'
  );
  const [bodyType, setBodyType] = useState<BodyType>(initialProfile.bodyType || 'fit');
  const [goal, setGoal] = useState<FitnessGoal>(initialProfile.goal || 'stay_fit');
  const [heightCm, setHeightCm] = useState(initialProfile.heightCm || '172');
  const [weightKg, setWeightKg] = useState(initialProfile.weightKg || '68');
  const [experience, setExperience] = useState<FitnessExperience>(
    initialProfile.fitnessExperience || 'Beginner'
  );
  const [preferredLocation, setPreferredLocation] = useState<WorkoutMode>(
    initialProfile.preferredLocation || 'home'
  );
  const [dietPreference, setDietPreference] = useState<FoodPreference>(initialDietPreference);
  const [nameError, setNameError] = useState('');

  const liveTargets = useMemo(() => {
    return calculateNutritionTargets({
      ageRange,
      gender,
      heightCm,
      weightKg,
      fitnessExperience: experience,
      goal,
      bodyType,
    });
  }, [ageRange, gender, heightCm, weightKg, experience, goal, bodyType]);

  const experienceExercises = useMemo(() => {
    return getRecommendedExercisesForProfile(EXERCISES, experience, preferredLocation, 4);
  }, [experience, preferredLocation]);

  const handleNext = () => {
    if (step === 1 && fullName.trim().length < 2) {
      setNameError('Please enter your name (at least 2 characters).');
      return;
    }
    setNameError('');
    if (step < 4) {
      setStep((s) => s + 1);
    } else {
      const cleanName = fullName.trim();
      const baseUsername =
        cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '') ||
        'fitpro.user';
      onComplete(
        {
          ...initialProfile,
          onboardingCompleted: true,
          fullName: cleanName,
          username: initialProfile.username || `${baseUsername}.moves`,
          ageRange,
          gender,
          bodyType,
          goal,
          heightCm,
          weightKg,
          fitnessExperience: experience,
          preferredLocation,
        },
        dietPreference
      );
    }
  };

  return (
    <div
      data-testid="onboarding-wizard"
      className="min-h-screen bg-gradient-to-br from-[#E53935] via-[#D32F2F] to-[#B71C1C] text-white flex flex-col justify-between p-4 sm:p-6 overflow-y-auto"
    >
      {/* Top Bar */}
      <header className="max-w-2xl w-full mx-auto flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2.5">
          <img
            src={BRAND_ASSETS.logo}
            alt="FitPro logo"
            className="w-9 h-9 rounded-full object-cover border border-white/30"
          />
          <div>
            <span className="font-athletic font-extrabold text-base tracking-tight text-white block leading-none">
              FitPro
            </span>
            <span className="text-[11px] text-white/80">Step {step} of 4</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((num) => (
              <span
                key={num}
                className={`h-2 rounded-full transition-all duration-200 ${
                  num <= step ? 'w-6 bg-white' : 'w-2 bg-white/35'
                }`}
              />
            ))}
          </div>
          {onSkip && (
            <button
              type="button"
              onClick={onSkip}
              className="min-h-[36px] px-3 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors ml-1"
            >
              Skip
            </button>
          )}
        </div>
      </header>

      {/* Main Step Card */}
      <main className="max-w-2xl w-full mx-auto my-6">
        {step === 1 && (
          <section key="step-1" className="fitpro-slide-up space-y-6">
            <div className="text-center space-y-1">
              <h1 className="font-athletic text-3xl sm:text-4xl font-extrabold text-white">
                Let&apos;s Personalize FitPro
              </h1>
              <p className="text-sm text-white/85">
                Tell us about yourself to build your real workout &amp; calorie plan.
              </p>
            </div>

            <div className="bg-white/12 backdrop-blur-sm border border-white/20 rounded-3xl p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="onb-name" className="block text-xs font-bold text-white/90 mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="onb-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (nameError) setNameError('');
                    }}
                    placeholder="Enter your name"
                    className="w-full min-h-[46px] px-4 rounded-2xl bg-white text-[#171717] text-sm font-semibold placeholder:text-[#777777] focus:outline-none"
                  />
                  {nameError && <p className="text-xs text-white font-semibold mt-1">{nameError}</p>}
                </div>

                <div>
                  <label htmlFor="onb-age" className="block text-xs font-bold text-white/90 mb-1.5">
                    Age Group
                  </label>
                  <select
                    id="onb-age"
                    value={ageRange}
                    onChange={(e) => setAgeRange(e.target.value as AgeRange)}
                    className="w-full min-h-[46px] px-4 rounded-2xl bg-white text-[#171717] text-sm font-semibold focus:outline-none"
                  >
                    <option value="under_18">Under 18</option>
                    <option value="18_24">18 – 24</option>
                    <option value="25_34">25 – 34</option>
                    <option value="35_44">35 – 44</option>
                    <option value="45_plus">45+</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2.5">
                <span className="block text-xs font-bold text-white/90">
                  Choose Gender
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {(['Male', 'Female'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setGender(opt)}
                      className={`min-h-[52px] rounded-2xl px-4 font-athletic font-bold text-base transition-all flex items-center justify-center gap-2 ${
                        gender === opt
                          ? 'bg-white text-[#E53935] shadow-md scale-[1.01]'
                          : 'bg-white/15 text-white hover:bg-white/25 border border-white/25'
                      }`}
                    >
                      <span>{opt}</span>
                      {gender === opt && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Animated Cartoon Character Directly Below Gender Selection */}
              <div className="pt-1 border-t border-white/20">
                <GenderCartoonCharacter gender={gender} />
              </div>
            </div>
          </section>
        )}

        {step === 2 && (
          <section key="step-2" className="fitpro-slide-up space-y-5">
            <div className="text-center space-y-1">
              <h1 className="font-athletic text-2xl sm:text-3xl font-extrabold text-white">
                Body Type &amp; Real Target
              </h1>
              <p className="text-sm text-white/85">
                Choose how you look right now and whether you want to gain or lose weight.
              </p>
            </div>

            <div className="bg-white/12 backdrop-blur-sm border border-white/20 rounded-3xl p-5 sm:p-6 space-y-5">
              {/* Body Type Selector */}
              <div className="space-y-2">
                <span className="block text-xs font-bold text-white/90">
                  Your Current Body Type
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'weak_slim', label: 'Weak / Slim', sub: 'कमज़ोर / पतला' },
                      { id: 'fit', label: 'Fit', sub: 'फिट बॉडी' },
                      { id: 'heavy', label: 'Heavy', sub: 'मोटा / भारी' },
                    ] as { id: BodyType; label: string; sub: string }[]
                  ).map((bt) => (
                    <button
                      key={bt.id}
                      type="button"
                      onClick={() => setBodyType(bt.id)}
                      className={`rounded-2xl p-3 text-center transition-all ${
                        bodyType === bt.id
                          ? 'bg-white text-[#E53935] shadow-md scale-[1.02]'
                          : 'bg-white/15 text-white hover:bg-white/25 border border-white/25'
                      }`}
                    >
                      <span className="font-athletic font-bold text-sm block">{bt.label}</span>
                      <span
                        className={`text-[11px] block mt-0.5 ${
                          bodyType === bt.id ? 'text-[#777777]' : 'text-white/80'
                        }`}
                      >
                        {bt.sub}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Live Animated Body Type Character Below */}
                <div className="pt-2">
                  <BodyTypeCartoonCharacter bodyType={bodyType} gender={gender} />
                </div>
              </div>

              {/* Goal Selector + Height / Weight */}
              <div className="space-y-3 pt-3 border-t border-white/20">
                <span className="block text-xs font-bold text-white/90">
                  Your Goal (Weight Gain or Loss)
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'lose_weight', label: 'Lose Weight', icon: TrendingDown },
                      { id: 'stay_fit', label: 'Stay Fit', icon: Scale },
                      { id: 'gain_weight', label: 'Gain Weight', icon: TrendingUp },
                    ] as { id: FitnessGoal; label: string; icon: React.ComponentType<{ className?: string }> }[]
                  ).map((g) => {
                    const Icon = g.icon;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGoal(g.id)}
                        className={`min-h-[48px] rounded-2xl px-2.5 py-2 text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                          goal === g.id
                            ? 'bg-white text-[#E53935] shadow-md'
                            : 'bg-white/15 text-white hover:bg-white/25 border border-white/25'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{g.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label htmlFor="onb-height" className="block text-xs font-bold text-white/90 mb-1">
                      Height (cm)
                    </label>
                    <input
                      id="onb-height"
                      type="number"
                      min={110}
                      max={230}
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-2xl bg-white text-[#171717] text-sm font-bold tabular-nums focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="onb-weight" className="block text-xs font-bold text-white/90 mb-1">
                      Current Weight (kg)
                    </label>
                    <input
                      id="onb-weight"
                      type="number"
                      min={30}
                      max={220}
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-2xl bg-white text-[#171717] text-sm font-bold tabular-nums focus:outline-none"
                    />
                  </div>
                </div>

                {/* Real Calculated Daily Target Preview */}
                <div className="rounded-2xl bg-black/25 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-white/90">
                    Calculated Daily Target:
                  </span>
                  <span className="font-athletic font-extrabold text-sm text-white tabular-nums">
                    {liveTargets.targetCalories} kcal · {liveTargets.targetProteinGrams}g Protein
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {step === 3 && (
          <section key="step-3" className="fitpro-slide-up space-y-5">
            <div className="text-center space-y-1">
              <h1 className="font-athletic text-2xl sm:text-3xl font-extrabold text-white">
                Experience &amp; Exercises
              </h1>
              <p className="text-sm text-white/85">
                Pick your experience level to preview real exercises tailored for you.
              </p>
            </div>

            <div className="bg-white/12 backdrop-blur-sm border border-white/20 rounded-3xl p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-3 gap-2.5">
                {(['Beginner', 'Intermediate', 'Experienced'] as FitnessExperience[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setExperience(lvl)}
                    className={`min-h-[48px] rounded-2xl px-3 text-xs sm:text-sm font-athletic font-bold transition-all ${
                      experience === lvl
                        ? 'bg-white text-[#E53935] shadow-md scale-[1.02]'
                        : 'bg-white/15 text-white hover:bg-white/25 border border-white/25'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-white/90">
                  Real Exercises Included for {experience}:
                </p>
                <div className="inline-flex bg-white/15 rounded-full p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setPreferredLocation('home')}
                    className={`px-3 py-1 rounded-full transition-colors ${
                      preferredLocation === 'home' ? 'bg-white text-[#E53935]' : 'text-white'
                    }`}
                  >
                    Home
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreferredLocation('gym')}
                    className={`px-3 py-1 rounded-full transition-colors ${
                      preferredLocation === 'gym' ? 'bg-white text-[#E53935]' : 'text-white'
                    }`}
                  >
                    Gym
                  </button>
                </div>
              </div>

              {/* Dynamic Tailored Exercises with Real Photos */}
              <div
                key={`${experience}-${preferredLocation}`}
                className="fitpro-pop-in grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                {experienceExercises.map((ex) => (
                  <div
                    key={ex.id}
                    className="rounded-2xl bg-white text-[#171717] overflow-hidden flex items-center gap-3 p-2.5 shadow-sm"
                  >
                    <img
                      src={getExercisePhotoUrl(ex.pose)}
                      alt={ex.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover bg-[#E53935] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-athletic font-bold text-sm text-[#171717] truncate">
                        {ex.name}
                      </p>
                      <p className="text-xs text-[#777777] tabular-nums mt-0.5">
                        {ex.sets} sets · {ex.repsLabel}
                      </p>
                      <p className="text-[11px] font-semibold text-[#E53935] mt-0.5">
                        {ex.difficulty}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {step === 4 && (
          <section key="step-4" className="fitpro-slide-up space-y-5">
            <div className="text-center space-y-1">
              <h1 className="font-athletic text-2xl sm:text-3xl font-extrabold text-white">
                Training Mode &amp; Desi Diet
              </h1>
              <p className="text-sm text-white/85">
                Final step — choose where you work out and your daily food preference.
              </p>
            </div>

            <div className="bg-white/12 backdrop-blur-sm border border-white/20 rounded-3xl p-5 sm:p-6 space-y-5">
              <div className="space-y-2">
                <span className="block text-xs font-bold text-white/90">
                  Where do you train?
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPreferredLocation('home')}
                    className={`rounded-2xl p-4 text-left transition-all flex items-center gap-3 ${
                      preferredLocation === 'home'
                        ? 'bg-white text-[#E53935] shadow-md'
                        : 'bg-white/15 text-white hover:bg-white/25 border border-white/25'
                    }`}
                  >
                    <Home className="w-5 h-5 shrink-0" />
                    <div>
                      <span className="font-athletic font-bold text-sm block">Home Workout</span>
                      <span className="text-[11px] opacity-80 block">Minimal gear &amp; bodyweight</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreferredLocation('gym')}
                    className={`rounded-2xl p-4 text-left transition-all flex items-center gap-3 ${
                      preferredLocation === 'gym'
                        ? 'bg-white text-[#E53935] shadow-md'
                        : 'bg-white/15 text-white hover:bg-white/25 border border-white/25'
                    }`}
                  >
                    <Dumbbell className="w-5 h-5 shrink-0" />
                    <div>
                      <span className="font-athletic font-bold text-sm block">Gym Workout</span>
                      <span className="text-[11px] opacity-80 block">Barbells, cables &amp; machines</span>
                    </div>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-bold text-white/90">
                  Your Desi Diet Preference
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'vegetarian', label: 'Veg' },
                      { id: 'eggetarian', label: 'Eggetarian' },
                      { id: 'non_vegetarian', label: 'Non-Veg' },
                    ] as { id: FoodPreference; label: string }[]
                  ).map((pref) => (
                    <button
                      key={pref.id}
                      type="button"
                      onClick={() => setDietPreference(pref.id)}
                      className={`min-h-[46px] rounded-2xl px-3 font-athletic font-bold text-sm transition-all ${
                        dietPreference === pref.id
                          ? 'bg-white text-[#E53935] shadow-md'
                          : 'bg-white/15 text-white hover:bg-white/25 border border-white/25'
                      }`}
                    >
                      {pref.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ready Summary */}
              <div className="rounded-2xl bg-white text-[#171717] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#E53935]/10 text-[#E53935] flex items-center justify-center shrink-0">
                    <Flame className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#777777]">{liveTargets.goalLabel}</p>
                    <p className="font-athletic text-base font-extrabold text-[#171717] tabular-nums">
                      {liveTargets.targetCalories} kcal · {liveTargets.targetProteinGrams}g Protein / day
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Bottom Step Navigation */}
      <footer className="max-w-2xl w-full mx-auto flex items-center gap-3 pb-2">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="min-h-[50px] px-5 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleNext}
          className="flex-1 min-h-[50px] px-6 rounded-full bg-white hover:bg-white/95 text-[#E53935] font-athletic font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-[0.99]"
        >
          <span>{step === 4 ? 'Launch My FitPro Plan' : 'Next Step'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
};

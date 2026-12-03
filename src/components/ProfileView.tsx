import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  ChevronRight,
  Crown,
  Edit3,
  FileText,
  Info,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  AgeRange,
  AppState,
  BodyType,
  BudgetTier,
  DietSettings,
  FitnessExperience,
  FitnessGoal,
  FoodPreference,
  UserProfile,
} from '../types/fitpro';
import {
  calculateActivityStreak,
  calculateNutritionTargets,
  getActiveDaysCount,
  getDateKey,
  getSafetyGuidanceForAge,
  validateProfileForm,
} from '../utils/fitproLogic';

interface ProfileViewProps {
  state: AppState;
  onUpdateProfile: (profile: UserProfile) => void;
  onUpdateDietSettings: (settings: DietSettings) => void;
  onClearAllData: () => void;
  onOpenOnboarding: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  onUpdateProfile,
  onUpdateDietSettings,
  onClearAllData,
  onOpenOnboarding,
}) => {
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftProfile, setDraftProfile] = useState<UserProfile>(state.profile);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [showSubscription, setShowSubscription] = useState(false);
  const [showInfoSheet, setShowInfoSheet] = useState<'about' | 'privacy' | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const todayKey = getDateKey();
  const totalWorkouts = state.workoutLogs.length;
  const activeDays = getActiveDaysCount(state.workoutLogs, state.mealLogs);
  const currentStreak = calculateActivityStreak(
    state.workoutLogs,
    state.mealLogs,
    todayKey
  );
  const safety = getSafetyGuidanceForAge(state.profile.ageRange);
  const targets = calculateNutritionTargets(state.profile);

  const initials =
    state.profile.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'FP';

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const updated = { ...state.profile, photoDataUrl: reader.result };
        setDraftProfile(updated);
        onUpdateProfile(updated);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateProfileForm(draftProfile);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    onUpdateProfile({
      ...draftProfile,
      username: draftProfile.username.trim().replace(/^@/, ''),
    });
    setEditingProfile(false);
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Focused Single-Page Personal Profile Card */}
      <section
        aria-label="Personal profile summary"
        className="bg-white rounded-3xl border border-[#EEEEEE] p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-full bg-[#F7F7F8] border border-[#EEEEEE] overflow-hidden flex items-center justify-center">
                {state.profile.photoDataUrl ? (
                  <img
                    src={state.profile.photoDataUrl}
                    alt={state.profile.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-athletic font-bold text-xl text-[#171717]">
                    {initials}
                  </span>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="sr-only"
                aria-label="Upload profile photo"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Edit Photo"
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#E53935] hover:bg-[#C62828] text-white flex items-center justify-center shadow-xs border-2 border-white transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="min-w-0">
              <h1 className="font-athletic text-xl sm:text-2xl font-extrabold text-[#171717] truncate">
                {state.profile.fullName}
              </h1>
              <p className="text-xs font-medium text-[#777777]">
                @{state.profile.username}
              </p>
              <p className="text-sm text-[#777777] mt-1.5 line-clamp-2">
                {state.profile.bio}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[42px] px-4 rounded-full bg-[#F7F7F8] hover:bg-[#EEEEEE] text-xs font-semibold text-[#171717] transition-colors"
            >
              Edit Photo
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftProfile(state.profile);
                setFormErrors({});
                setEditingProfile(true);
              }}
              className="min-h-[42px] px-4 rounded-full bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>

        {savedFeedback && (
          <p className="text-xs font-semibold text-[#22A06B] inline-flex items-center gap-1">
            <Check className="w-3.5 h-3.5" /> Profile updated
          </p>
        )}

        {/* Summary Counters */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#EEEEEE] text-center">
          <div>
            <p className="font-athletic text-xl font-extrabold text-[#171717] tabular-nums">
              {totalWorkouts}
            </p>
            <p className="text-xs text-[#777777]">Workouts</p>
          </div>
          <div>
            <p className="font-athletic text-xl font-extrabold text-[#171717] tabular-nums">
              {activeDays}
            </p>
            <p className="text-xs text-[#777777]">Active Days</p>
          </div>
          <div>
            <p className="font-athletic text-xl font-extrabold text-[#E53935] tabular-nums">
              {currentStreak > 0 ? `🔥 ${currentStreak}` : '0'}
            </p>
            <p className="text-xs text-[#777777]">Streak</p>
          </div>
        </div>
      </section>

      {/* Personal & Training Details on One Page */}
      <section
        aria-label="Personal training and diet details"
        className="bg-white rounded-3xl border border-[#EEEEEE] p-5 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-athletic text-base font-extrabold text-[#171717]">
            Personal Details &amp; Preferences
          </h2>
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="min-h-[36px] px-3.5 rounded-full bg-[#E53935]/10 hover:bg-[#E53935]/20 text-xs font-bold text-[#E53935] inline-flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retake Fitness Assessment</span>
          </button>
        </div>

        {/* Computed Daily Calorie & Protein Target Banner */}
        <div className="rounded-2xl bg-[#F7F7F8] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#777777]">
              {targets.goalLabel}
            </p>
            <p className="font-athletic font-extrabold text-base text-[#171717] tabular-nums mt-0.5">
              {targets.targetCalories} kcal · {targets.targetProteinGrams}g Protein / day
            </p>
          </div>
          <span className="text-xs font-semibold text-[#777777] tabular-nums">
            BMR {targets.bmr} · TDEE {targets.tdee}
          </span>
        </div>

        <div className="divide-y divide-[#EEEEEE] text-sm">
          <div className="py-3 flex items-center justify-between gap-3">
            <label htmlFor="pref-goal" className="text-[#777777]">
              Fitness Goal
            </label>
            <select
              id="pref-goal"
              value={state.profile.goal}
              onChange={(e) =>
                onUpdateProfile({
                  ...state.profile,
                  goal: e.target.value as FitnessGoal,
                })
              }
              className="min-h-[38px] px-3.5 rounded-full bg-[#F7F7F8] border border-[#EEEEEE] text-xs font-semibold text-[#171717]"
            >
              <option value="lose_weight">Lose Weight</option>
              <option value="stay_fit">Stay Fit</option>
              <option value="gain_weight">Gain Weight &amp; Muscle</option>
            </select>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <label htmlFor="pref-bodytype" className="text-[#777777]">
              Body Type
            </label>
            <select
              id="pref-bodytype"
              value={state.profile.bodyType}
              onChange={(e) =>
                onUpdateProfile({
                  ...state.profile,
                  bodyType: e.target.value as BodyType,
                })
              }
              className="min-h-[38px] px-3.5 rounded-full bg-[#F7F7F8] border border-[#EEEEEE] text-xs font-semibold text-[#171717]"
            >
              <option value="weak_slim">Slim / Lean</option>
              <option value="fit">Fit &amp; Athletic</option>
              <option value="heavy">Heavy / Broad</option>
            </select>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <label htmlFor="pref-experience" className="text-[#777777]">
              Fitness Experience
            </label>
            <select
              id="pref-experience"
              value={state.profile.fitnessExperience}
              onChange={(e) =>
                onUpdateProfile({
                  ...state.profile,
                  fitnessExperience: e.target.value as FitnessExperience,
                })
              }
              className="min-h-[38px] px-3.5 rounded-full bg-[#F7F7F8] border border-[#EEEEEE] text-xs font-semibold text-[#171717]"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Experienced">Experienced</option>
            </select>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <label htmlFor="pref-location" className="text-[#777777]">
              Preferred Workout Mode
            </label>
            <select
              id="pref-location"
              value={state.profile.preferredLocation}
              onChange={(e) =>
                onUpdateProfile({
                  ...state.profile,
                  preferredLocation: e.target.value as 'home' | 'gym',
                })
              }
              className="min-h-[38px] px-3.5 rounded-full bg-[#F7F7F8] border border-[#EEEEEE] text-xs font-semibold text-[#171717]"
            >
              <option value="home">Home Workout</option>
              <option value="gym">Gym Workout</option>
            </select>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <label htmlFor="profile-diet-pref" className="text-[#777777]">
              Food Preference
            </label>
            <select
              id="profile-diet-pref"
              value={state.dietSettings.preference}
              onChange={(e) =>
                onUpdateDietSettings({
                  ...state.dietSettings,
                  preference: e.target.value as FoodPreference,
                })
              }
              className="min-h-[38px] px-3.5 rounded-full bg-[#F7F7F8] border border-[#EEEEEE] text-xs font-semibold text-[#171717]"
            >
              <option value="vegetarian">Vegetarian</option>
              <option value="eggetarian">Eggetarian</option>
              <option value="non_vegetarian">Non-Vegetarian</option>
            </select>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <label htmlFor="profile-diet-budget" className="text-[#777777]">
              Daily Food Budget
            </label>
            <select
              id="profile-diet-budget"
              value={state.dietSettings.budget}
              onChange={(e) =>
                onUpdateDietSettings({
                  ...state.dietSettings,
                  budget: e.target.value as BudgetTier,
                })
              }
              className="min-h-[38px] px-3.5 rounded-full bg-[#F7F7F8] border border-[#EEEEEE] text-xs font-semibold text-[#171717]"
            >
              <option value="budget_friendly">Budget-Friendly</option>
              <option value="moderate_budget">Balanced Budget</option>
              <option value="flexible_budget">Flexible Budget</option>
            </select>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <label htmlFor="setting-units" className="text-[#777777]">
              Measurement Units
            </label>
            <select
              id="setting-units"
              value={state.profile.units}
              onChange={(e) =>
                onUpdateProfile({
                  ...state.profile,
                  units: e.target.value as 'Metric (kg / cm)' | 'Imperial (lb / ft)',
                })
              }
              className="min-h-[38px] px-3.5 rounded-full bg-[#F7F7F8] border border-[#EEEEEE] text-xs font-semibold text-[#171717]"
            >
              <option value="Metric (kg / cm)">Metric (kg / cm)</option>
              <option value="Imperial (lb / ft)">Imperial (lb / ft)</option>
            </select>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[#171717]">Daily Reminders</p>
              <p className="text-xs text-[#777777]">
                Workout at {state.profile.workoutReminderTime}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.profile.remindersEnabled}
              aria-label="Toggle reminders"
              onClick={() =>
                onUpdateProfile({
                  ...state.profile,
                  remindersEnabled: !state.profile.remindersEnabled,
                })
              }
              className={`w-12 h-7 rounded-full p-1 transition-colors ${
                state.profile.remindersEnabled ? 'bg-[#E53935]' : 'bg-[#CCCCCC]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  state.profile.remindersEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Subscription Plan Card */}
      <button
        type="button"
        onClick={() => setShowSubscription(true)}
        className="w-full text-left bg-white rounded-3xl border border-[#EEEEEE] hover:border-[#E53935] p-5 shadow-xs flex items-center justify-between gap-4 transition-colors"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#E53935]/10 text-[#E53935] flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#E53935]">Active Plan: Free</p>
            <h2 className="font-display text-base font-bold text-[#171717]">
              FitPro Free &amp; FitPro Plus Preview
            </h2>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-[#777777] shrink-0" />
      </button>

      {/* Separate Safety & Privacy Section with Clean Line Options */}
      <section
        aria-label="Safety and privacy"
        className="bg-white rounded-3xl border border-[#EEEEEE] p-5 sm:p-6 shadow-xs space-y-2"
      >
        <h2 className="font-athletic text-base font-extrabold text-[#171717] pb-2">
          Safety &amp; Privacy
        </h2>

        <div className="divide-y divide-[#EEEEEE] text-sm">
          {/* Line 1: Private Personal Data Toggle */}
          <div className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Lock className="w-4 h-4 text-[#777777] shrink-0" />
              <div>
                <p className="font-medium text-[#171717]">Keep Personal Details Private</p>
                <p className="text-xs text-[#777777]">
                  Age, height, and weight remain stored locally on your device only.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.profile.profilePrivate}
              aria-label="Keep personal details private"
              onClick={() =>
                onUpdateProfile({
                  ...state.profile,
                  profilePrivate: !state.profile.profilePrivate,
                })
              }
              className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                state.profile.profilePrivate ? 'bg-[#22A06B]' : 'bg-[#CCCCCC]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  state.profile.profilePrivate ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Line 2: Youth & Balanced Wellness Safeguard */}
          <div className="py-3.5 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#22A06B] shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-[#171717]">Healthy Habits Safeguard</p>
              <p className="text-xs text-[#777777] mt-0.5">{safety.bannerText}</p>
            </div>
          </div>

          {/* Line 3: Pain & Injury Guidance */}
          <div className="py-3.5 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-[#E53935] shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-[#171717]">Injury &amp; Dizziness Guidance</p>
              <p className="text-xs text-[#777777] mt-0.5">
                If you experience pain, dizziness, or injury during exercise, stop immediately and seek help from a trusted adult or qualified healthcare professional.
              </p>
            </div>
          </div>

          {/* Line 4: Terms & Privacy Policy */}
          <button
            type="button"
            onClick={() => setShowInfoSheet('privacy')}
            className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:text-[#E53935] transition-colors"
          >
            <div className="flex items-center gap-3">
              <FileText className="w-4 h-4 text-[#777777] shrink-0" />
              <span className="font-medium">Terms &amp; Privacy Policy</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#777777]" />
          </button>

          {/* Line 5: About FitPro */}
          <button
            type="button"
            onClick={() => setShowInfoSheet('about')}
            className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:text-[#E53935] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Info className="w-4 h-4 text-[#777777] shrink-0" />
              <span className="font-medium">About FitPro</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#777777]" />
          </button>

          {/* Line 6: Clear Personal Data */}
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="w-full py-3.5 flex items-center justify-between gap-3 text-left text-[#E53935] hover:text-[#C62828] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Trash2 className="w-4 h-4 shrink-0" />
              <span className="font-semibold">Clear Personal Data</span>
            </div>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Edit Profile Modal */}
      {editingProfile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit personal profile"
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-5"
        >
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[88vh] flex flex-col shadow-xl"
          >
            <div className="p-5 border-b border-[#EEEEEE] flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#171717]">
                Edit Personal Information
              </h2>
              <button
                type="button"
                aria-label="Close edit profile"
                onClick={() => setEditingProfile(false)}
                className="w-10 h-10 rounded-full bg-[#F7F7F8] flex items-center justify-center text-[#171717]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div>
                <label htmlFor="edit-fullname" className="block text-xs font-semibold text-[#171717] mb-1">
                  Full Name *
                </label>
                <input
                  id="edit-fullname"
                  type="text"
                  value={draftProfile.fullName}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full min-h-[42px] px-3.5 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm"
                />
                {formErrors.fullName && (
                  <p className="text-xs text-[#E53935] mt-1">{formErrors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="edit-username" className="block text-xs font-semibold text-[#171717] mb-1">
                  Username *
                </label>
                <input
                  id="edit-username"
                  type="text"
                  value={draftProfile.username}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, username: e.target.value }))}
                  className="w-full min-h-[42px] px-3.5 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm"
                />
                {formErrors.username && (
                  <p className="text-xs text-[#E53935] mt-1">{formErrors.username}</p>
                )}
              </div>

              <div>
                <label htmlFor="edit-bio" className="block text-xs font-semibold text-[#171717] mb-1">
                  Short Bio
                </label>
                <textarea
                  id="edit-bio"
                  rows={2}
                  value={draftProfile.bio}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, bio: e.target.value }))}
                  className="w-full p-3 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-age" className="block text-xs font-semibold text-[#171717] mb-1">
                    Age Range
                  </label>
                  <select
                    id="edit-age"
                    value={draftProfile.ageRange}
                    onChange={(e) =>
                      setDraftProfile((p) => ({ ...p, ageRange: e.target.value as AgeRange }))
                    }
                    className="w-full min-h-[42px] px-3 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm"
                  >
                    <option value="under_18">Under 18</option>
                    <option value="18_24">18 – 24</option>
                    <option value="25_34">25 – 34</option>
                    <option value="35_44">35 – 44</option>
                    <option value="45_plus">45+</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-gender" className="block text-xs font-semibold text-[#171717] mb-1">
                    Gender (Optional)
                  </label>
                  <select
                    id="edit-gender"
                    value={draftProfile.gender}
                    onChange={(e) =>
                      setDraftProfile((p) => ({
                        ...p,
                        gender: e.target.value as UserProfile['gender'],
                      }))
                    }
                    className="w-full min-h-[42px] px-3 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm"
                  >
                    <option value="Prefer not to say">Prefer not to say</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-goal" className="block text-xs font-semibold text-[#171717] mb-1">
                    Fitness Goal
                  </label>
                  <select
                    id="edit-goal"
                    value={draftProfile.goal}
                    onChange={(e) =>
                      setDraftProfile((p) => ({ ...p, goal: e.target.value as FitnessGoal }))
                    }
                    className="w-full min-h-[42px] px-3 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm"
                  >
                    <option value="lose_weight">Lose Weight</option>
                    <option value="stay_fit">Stay Fit</option>
                    <option value="gain_weight">Gain Weight &amp; Muscle</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-bodytype" className="block text-xs font-semibold text-[#171717] mb-1">
                    Body Type
                  </label>
                  <select
                    id="edit-bodytype"
                    value={draftProfile.bodyType}
                    onChange={(e) =>
                      setDraftProfile((p) => ({ ...p, bodyType: e.target.value as BodyType }))
                    }
                    className="w-full min-h-[42px] px-3 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm"
                  >
                    <option value="weak_slim">Slim / Lean</option>
                    <option value="fit">Fit &amp; Athletic</option>
                    <option value="heavy">Heavy / Broad</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-height" className="block text-xs font-semibold text-[#171717] mb-1">
                    Height cm (Optional)
                  </label>
                  <input
                    id="edit-height"
                    type="number"
                    placeholder="Skip or enter cm"
                    value={draftProfile.heightCm}
                    onChange={(e) => setDraftProfile((p) => ({ ...p, heightCm: e.target.value }))}
                    className="w-full min-h-[42px] px-3 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm tabular-nums"
                  />
                  {formErrors.heightCm && (
                    <p className="text-xs text-[#E53935] mt-1">{formErrors.heightCm}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="edit-weight" className="block text-xs font-semibold text-[#171717] mb-1">
                    Weight kg (Optional)
                  </label>
                  <input
                    id="edit-weight"
                    type="number"
                    placeholder="Skip or enter kg"
                    value={draftProfile.weightKg}
                    onChange={(e) => setDraftProfile((p) => ({ ...p, weightKg: e.target.value }))}
                    className="w-full min-h-[42px] px-3 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm tabular-nums"
                  />
                  {formErrors.weightKg && (
                    <p className="text-xs text-[#E53935] mt-1">{formErrors.weightKg}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-[#EEEEEE] flex gap-3">
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="flex-1 min-h-[46px] rounded-full bg-[#F7F7F8] text-sm font-semibold text-[#171717]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[46px] rounded-full bg-[#E53935] hover:bg-[#C62828] text-white text-sm font-semibold"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Subscription Preview Modal */}
      {showSubscription && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="FitPro subscription plans"
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-5"
        >
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-xl w-full max-h-[88vh] flex flex-col shadow-xl">
            <div className="p-5 border-b border-[#EEEEEE] flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#171717]">FitPro Plans</h2>
                <p className="text-xs text-[#777777]">
                  Core workouts, desi diet planner, and progress tracking are free.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close plans"
                onClick={() => setShowSubscription(false)}
                className="w-10 h-10 rounded-full bg-[#F7F7F8] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-3xl border-2 border-[#E53935] p-5 space-y-3">
                <p className="text-xs font-bold text-[#E53935]">CURRENTLY ACTIVE</p>
                <h3 className="font-athletic text-xl font-bold text-[#171717]">Free Plan</h3>
                <p className="font-athletic text-2xl font-extrabold text-[#171717]">₹0</p>
                <ul className="space-y-2 text-xs text-[#171717]">
                  {[
                    'Home & Gym workout modes',
                    'All 9 categories & player',
                    'Desi household meal planner',
                    'Water glass & progress charts',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#22A06B] shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl border border-[#EEEEEE] bg-[#F7F7F8] p-5 space-y-3">
                <p className="text-xs font-bold text-[#777777] inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#E53935]" /> COMING SOON
                </p>
                <h3 className="font-athletic text-xl font-bold text-[#171717]">FitPro Plus</h3>
                <p className="text-xs text-[#777777]">Future upgrade · No payment required today</p>
                <ul className="space-y-2 text-xs text-[#777777]">
                  {[
                    'Advanced multi-week collections',
                    'Custom split builder',
                    'Extended workout history',
                    'Additional regional meal plans',
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E53935] shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled
                  className="w-full min-h-[40px] rounded-full bg-white border border-[#EEEEEE] text-xs font-semibold text-[#777777] cursor-not-allowed"
                >
                  Coming Soon
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clear Data Confirmation */}
      {confirmClearOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm clear personal data"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5"
        >
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h2 className="font-display text-lg font-bold text-[#171717]">
              Clear all personal data?
            </h2>
            <p className="text-sm text-[#777777]">
              This resets your profile, workout history, meal logs, and water intake stored on this device.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="flex-1 min-h-[44px] rounded-full bg-[#F7F7F8] text-sm font-semibold text-[#171717]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearAllData();
                  setConfirmClearOpen(false);
                }}
                className="flex-1 min-h-[44px] rounded-full bg-[#E53935] text-white text-sm font-semibold"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* About / Privacy Modal */}
      {showInfoSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={showInfoSheet === 'about' ? 'About FitPro' : 'Terms and Privacy Policy'}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#171717]">
                {showInfoSheet === 'about' ? 'About FitPro' : 'Terms & Privacy Policy'}
              </h2>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setShowInfoSheet(null)}
                className="w-9 h-9 rounded-full bg-[#F7F7F8] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#777777] leading-relaxed">
              {showInfoSheet === 'about'
                ? 'FitPro — Train Smart. Live Better. A calm, practical fitness and Indian healthy-habits organizer designed for safe movement, balanced home-cooked meals, hydration, and rest.'
                : 'Your profile, workout history, and meal logs stay stored locally on your device. FitPro is a healthy-habits organizer and not a medical application; stop activity if you feel pain or dizziness and consult a qualified healthcare professional.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

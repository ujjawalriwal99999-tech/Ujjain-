import React from 'react';
import { ArrowRight, Check, Play } from 'lucide-react';
import { EXERCISES, WORKOUT_CATEGORIES } from '../data/exercises';
import { MEAL_DATABASE } from '../data/meals';
import { BRAND_ASSETS, getCategoryPosterUrl } from '../data/mediaAssets';
import { AppState, CategoryId, Exercise, NavTab } from '../types/fitpro';
import {
  buildWeeklyChartData,
  calculateActivityStreak,
  calculateDailyNutritionIntake,
  calculateDailyProgress,
  calculateNutritionTargets,
  filterExercises,
  formatReadableDate,
  getDateKey,
  getRecommendedExercisesForProfile,
} from '../utils/fitproLogic';

interface HomeViewProps {
  state: AppState;
  onNavigateTab: (tab: NavTab) => void;
  onStartQuickWorkout: (exercises: Exercise[], title: string, category: CategoryId) => void;
  onToggleRoutineHabit: () => void;
}

const FEATURED_HOME_CATEGORIES: CategoryId[] = ['chest', 'back', 'legs', 'fullbody'];

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  onNavigateTab,
  onStartQuickWorkout,
  onToggleRoutineHabit,
}) => {
  const todayKey = getDateKey();
  const todayHabit = state.habitLogs[todayKey];
  const daily = calculateDailyProgress({
    workoutLogs: state.workoutLogs,
    mealLogs: state.mealLogs,
    habitLog: todayHabit,
    todayKey,
  });

  const targets = calculateNutritionTargets(state.profile);
  const intake = calculateDailyNutritionIntake({
    selectedMealsBySlot: state.selectedMealsBySlot,
    mealLogs: state.mealLogs,
    customFoods: state.customFoods,
    mealDb: MEAL_DATABASE,
    todayKey,
  });

  const streak = calculateActivityStreak(state.workoutLogs, state.mealLogs, todayKey);
  const weeklyData = buildWeeklyChartData(state.workoutLogs);

  const quickExercises = getRecommendedExercisesForProfile(
    EXERCISES,
    state.profile.fitnessExperience,
    state.profile.preferredLocation,
    6
  );

  const firstName = state.profile.fullName.trim().split(' ')[0] || 'Aarav';
  const initials =
    state.profile.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'FP';

  const ringRadius = 30;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (daily.percent / 100) * ringCircumference;

  return (
    <div className="space-y-6">
      {/* Minimal Top Profile & Image Logo Header */}
      <header className="flex items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={BRAND_ASSETS.logo}
            alt="FitPro logo"
            className="w-10 h-10 rounded-full object-cover shadow-xs shrink-0"
          />
          <div className="min-w-0">
            <span className="font-athletic font-bold text-base tracking-tight text-[#171717] block leading-tight">
              FitPro
            </span>
            <span className="text-xs text-[#777777] block truncate">
              {formatReadableDate()}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('profile')}
          aria-label="Open personal profile"
          className="w-11 h-11 rounded-full border-2 border-[#EEEEEE] bg-white overflow-hidden flex items-center justify-center shadow-xs hover:border-[#E53935] transition-colors shrink-0"
        >
          {state.profile.photoDataUrl ? (
            <img
              src={state.profile.photoDataUrl}
              alt={`${state.profile.fullName} profile`}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-display font-bold text-sm text-[#171717]">{initials}</span>
          )}
        </button>
      </header>

      {/* Good Morning Poster + Daily Progress */}
      <section
        aria-label="Daily activity progress"
        className="bg-white rounded-3xl border border-[#EEEEEE] overflow-hidden shadow-xs"
      >
        <div className="relative h-44 sm:h-52 w-full bg-[#171717]">
          <img
            src={BRAND_ASSETS.goodMorningPoster}
            alt="Morning movement training poster"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-white/85">
                {targets.goalLabel} · {state.profile.fitnessExperience}
              </p>
              <h1 className="font-athletic text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-0.5">
                Good Morning, {firstName}!
              </h1>
            </div>
            <div className="px-3.5 py-1.5 rounded-full bg-[#E53935] text-white text-xs font-bold tabular-nums shrink-0">
              {streak > 0 ? `🔥 ${streak}d streak` : '0d streak'}
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative w-18 h-18 shrink-0 flex items-center justify-center">
                <svg className="w-18 h-18 -rotate-90" viewBox="0 0 76 76">
                  <circle
                    cx="38"
                    cy="38"
                    r={ringRadius}
                    fill="none"
                    stroke="#F7F7F8"
                    strokeWidth="7"
                  />
                  <circle
                    cx="38"
                    cy="38"
                    r={ringRadius}
                    fill="none"
                    stroke={daily.percent === 100 ? '#22A06B' : '#E53935'}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <span className="absolute font-athletic font-extrabold text-sm tabular-nums text-[#171717]">
                  {daily.percent}%
                </span>
              </div>

              <div>
                <h2 className="font-athletic text-lg font-bold text-[#171717]">
                  Daily Progress
                </h2>
                <p className="text-xs text-[#777777] mt-0.5">
                  {daily.workoutsDoneToday > 0
                    ? `${daily.workoutsDoneToday} workout done today`
                    : 'Ready for your first session today'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onStartQuickWorkout(
                  quickExercises,
                  `Quick Workout (${state.profile.preferredLocation === 'home' ? 'Home' : 'Gym'})`,
                  'fullbody'
                )
              }
              className="w-full sm:w-auto min-h-[46px] px-5 bg-[#E53935] hover:bg-[#C62828] active:scale-[0.98] text-white font-semibold text-sm rounded-full inline-flex items-center justify-center gap-2 transition-all shadow-xs shrink-0 whitespace-nowrap"
            >
              <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                <Play className="w-3 h-3 fill-current" />
              </span>
              <span>Quick Start Workout</span>
            </button>
          </div>

          {/* Daily Calorie & Protein Summary Bar */}
          <div className="rounded-2xl bg-[#F7F7F8] p-3.5 grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#777777] font-medium">Calories</span>
                <span className="font-athletic font-bold text-[#171717] tabular-nums">
                  {intake.calories} / {targets.targetCalories} kcal
                </span>
              </div>
              <div className="h-1.5 bg-white rounded-full overflow-hidden mt-1.5">
                <div
                  className="h-full bg-[#E53935] rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((intake.calories / Math.max(1, targets.targetCalories)) * 100))}%`,
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#777777] font-medium">Protein</span>
                <span className="font-athletic font-bold text-[#171717] tabular-nums">
                  {intake.proteinGrams} / {targets.targetProteinGrams}g
                </span>
              </div>
              <div className="h-1.5 bg-white rounded-full overflow-hidden mt-1.5">
                <div
                  className="h-full bg-[#22A06B] rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((intake.proteinGrams / Math.max(1, targets.targetProteinGrams)) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* 3 Clean Daily Progress Rows */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#EEEEEE]">
            <div>
              <span className="text-xs text-[#777777]">Workouts</span>
              <p className="font-semibold text-sm tabular-nums mt-0.5 text-[#171717]">
                {daily.workoutsDoneToday > 0 ? (
                  <span className="inline-flex items-center gap-1 text-[#22A06B]">
                    <Check className="w-3.5 h-3.5" /> Done ({daily.workoutsDoneToday})
                  </span>
                ) : (
                  'Pending'
                )}
              </p>
            </div>

            <div>
              <span className="text-xs text-[#777777]">Meals Logged</span>
              <p className="font-semibold text-sm tabular-nums mt-0.5 text-[#171717]">
                {daily.mealsLoggedToday} / 4
              </p>
            </div>

            <div>
              <span className="text-xs text-[#777777]">Daily Routine</span>
              <div className="mt-0.5">
                <button
                  type="button"
                  onClick={onToggleRoutineHabit}
                  className={`text-sm font-semibold inline-flex items-center gap-1 transition-colors ${
                    daily.routineCompleted
                      ? 'text-[#22A06B]'
                      : 'text-[#E53935] hover:text-[#C62828]'
                  }`}
                >
                  {daily.routineCompleted ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Done
                    </>
                  ) : (
                    'Mark done'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Consistency with Athletic Font & Fire Emoji */}
      <section
        aria-label="Weekly consistency"
        className="bg-white rounded-3xl border border-[#EEEEEE] p-5 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-athletic text-xl font-extrabold tracking-tight text-[#171717]">
              Weekly Consistency
            </h2>
            <p className="text-xs text-[#777777] mt-0.5">
              Every active workout day lights up with a flame
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('progress')}
            className="min-h-[38px] px-3.5 rounded-full bg-[#F7F7F8] hover:bg-[#EEEEEE] text-xs font-semibold text-[#E53935] inline-flex items-center gap-1 transition-colors shrink-0"
          >
            <span>Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2 pt-1">
          {weeklyData.map((day) => {
            const active = day.workouts > 0;
            const isToday = day.dateKey === todayKey;
            return (
              <div key={day.dateKey} className="flex flex-col items-center gap-2">
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center font-athletic text-sm font-bold tabular-nums transition-all ${
                    active
                      ? 'bg-[#E53935] text-white shadow-xs'
                      : isToday
                        ? 'bg-white text-[#171717] border-2 border-[#E53935]'
                        : 'bg-[#F7F7F8] text-[#777777]'
                  }`}
                  aria-label={`${day.label}: ${day.workouts} workouts`}
                >
                  {active ? (
                    <span role="img" aria-label="Workout completed">
                      🔥
                    </span>
                  ) : (
                    0
                  )}
                </div>
                <span
                  className={`font-athletic text-[11px] uppercase tracking-wider ${
                    isToday ? 'font-extrabold text-[#171717]' : 'font-semibold text-[#777777]'
                  }`}
                >
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Exercise Options with Real Images */}
      <section aria-label="Exercise options" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-athletic text-lg font-extrabold text-[#171717]">
            Exercise Options
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('workout')}
            className="min-h-[38px] px-3.5 rounded-full bg-white border border-[#EEEEEE] hover:border-[#E53935] text-xs font-semibold text-[#171717] inline-flex items-center gap-1 transition-colors"
          >
            <span>All Workouts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {FEATURED_HOME_CATEGORIES.map((catId) => {
            const cat = WORKOUT_CATEGORIES.find((c) => c.id === catId)!;
            const catExercises = filterExercises(EXERCISES, {
              mode: state.profile.preferredLocation,
              category: catId,
            });
            return (
              <button
                key={catId}
                type="button"
                aria-label={`Start ${cat.title} workout`}
                onClick={() =>
                  onStartQuickWorkout(
                    catExercises,
                    `${cat.title} (${state.profile.preferredLocation === 'home' ? 'Home' : 'Gym'})`,
                    catId
                  )
                }
                className="group relative rounded-3xl overflow-hidden bg-[#E53935] aspect-[4/3] text-left shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935]"
              >
                <img
                  src={getCategoryPosterUrl(catId)}
                  alt={`${cat.title} workout`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                  <div>
                    <p className="font-athletic font-bold text-sm text-white leading-tight">
                      {cat.title}
                    </p>
                    <p className="text-[11px] text-white/80 tabular-nums">
                      {catExercises.length} exercises
                    </p>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-[#E53935] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

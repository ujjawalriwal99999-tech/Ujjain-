import React, { useState } from 'react';
import { Calendar, Check, Droplets, Minus, Moon, Plus } from 'lucide-react';
import { AppState, NavTab } from '../types/fitpro';
import {
  buildMonthlyChartData,
  buildWeeklyChartData,
  formatDuration,
  getDateKey,
} from '../utils/fitproLogic';

interface ProgressViewProps {
  state: AppState;
  onUpdateHydration: (delta: number) => void;
  onUpdateSleep: (hours: number) => void;
  onToggleRoutineHabit: () => void;
  onNavigateTab: (tab: NavTab) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  state,
  onUpdateHydration,
  onUpdateSleep,
  onToggleRoutineHabit,
  onNavigateTab,
}) => {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const todayKey = getDateKey();
  const todayHabit = state.habitLogs[todayKey] ?? {
    dateKey: todayKey,
    hydrationGlasses: 0,
    sleepHours: 0,
    routineCompleted: false,
  };

  const chartData =
    timeframe === 'weekly'
      ? buildWeeklyChartData(state.workoutLogs)
      : buildMonthlyChartData(state.workoutLogs);

  const maxWorkouts = Math.max(1, ...chartData.map((d) => d.workouts));
  const totalWorkoutsRecorded = state.workoutLogs.length;

  const last7WorkoutDays = new Set(
    buildWeeklyChartData(state.workoutLogs)
      .filter((d) => d.workouts > 0)
      .map((d) => d.dateKey)
  ).size;
  const workoutConsistencyPct = Math.round((last7WorkoutDays / 7) * 100);

  const todayMealsCount = new Set(
    state.mealLogs
      .filter((m) => m.dateKey === todayKey && m.completed)
      .map((m) => m.slot)
  ).size;
  const mealConsistencyPct = Math.round((todayMealsCount / 4) * 100);

  // Water glass fill percentage (target 8 glasses/day)
  const targetGlasses = 8;
  const glassesConsumed = todayHabit.hydrationGlasses;
  const waterFillPct = Math.min(100, Math.round((glassesConsumed / targetGlasses) * 100));
  // Glass SVG interior y ranges from y=144 (empty) up to y=30 (full) -> height 114
  const waterHeight = (waterFillPct / 100) * 114;
  const waterTopY = 144 - waterHeight;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-athletic text-2xl sm:text-3xl font-extrabold tracking-tight text-[#171717]">
            Progress
          </h1>
          <p className="text-sm text-[#777777] mt-0.5">
            Track real workouts, consistency, and daily hydration.
          </p>
        </div>

        <div
          role="group"
          aria-label="Progress timeframe selector"
          className="inline-flex items-center p-1 bg-[#EEEEEE] rounded-full"
        >
          <button
            type="button"
            onClick={() => setTimeframe('weekly')}
            className={`min-h-[38px] px-4 text-xs font-semibold rounded-full transition-colors ${
              timeframe === 'weekly'
                ? 'bg-[#E53935] text-white shadow-xs'
                : 'text-[#777777] hover:text-[#171717]'
            }`}
          >
            Weekly
          </button>
          <button
            type="button"
            onClick={() => setTimeframe('monthly')}
            className={`min-h-[38px] px-4 text-xs font-semibold rounded-full transition-colors ${
              timeframe === 'monthly'
                ? 'bg-[#E53935] text-white shadow-xs'
                : 'text-[#777777] hover:text-[#171717]'
            }`}
          >
            Monthly
          </button>
        </div>
      </header>

      {/* Activity Chart & Separate Interactive Water Glass Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Bar Chart */}
        <section
          aria-label="Activity chart"
          className="lg:col-span-7 bg-white rounded-3xl border border-[#EEEEEE] p-5 sm:p-6 shadow-xs space-y-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-athletic text-lg font-extrabold text-[#171717]">
                {timeframe === 'weekly' ? 'Weekly Activity' : 'Monthly Overview'}
              </h2>
              <p className="text-xs text-[#777777]">
                Completed workouts {timeframe === 'weekly' ? 'per day' : 'per week'}
              </p>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-[#E53935]/10 font-athletic font-bold text-xs text-[#E53935] tabular-nums">
              {totalWorkoutsRecorded} total
            </span>
          </div>

          {totalWorkoutsRecorded === 0 ? (
            <div className="py-10 text-center space-y-2 border border-dashed border-[#EEEEEE] rounded-2xl bg-[#F7F7F8]/60">
              <p className="font-display font-bold text-sm text-[#171717]">
                No workouts recorded yet
              </p>
              <p className="text-xs text-[#777777] max-w-xs mx-auto">
                Complete a workout to see your real weekly and monthly activity chart here.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('workout')}
                className="mt-2 min-h-[40px] px-5 rounded-full bg-[#E53935] text-white text-xs font-semibold"
              >
                Browse Workouts
              </button>
            </div>
          ) : (
            <div className="pt-2">
              <div
                className="grid gap-3 items-end h-44"
                style={{ gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))` }}
              >
                {chartData.map((point) => {
                  const heightPct =
                    point.workouts > 0
                      ? Math.max(24, Math.round((point.workouts / maxWorkouts) * 88))
                      : 6;
                  return (
                    <div
                      key={point.dateKey + point.label}
                      className="flex flex-col items-center justify-end h-full gap-1.5"
                    >
                      <span className="text-xs font-semibold text-[#171717] tabular-nums h-5 flex items-center justify-center">
                        {point.workouts > 0 ? `🔥 ${point.workouts}` : ''}
                      </span>
                      <div className="w-full max-w-[38px] h-28 bg-[#F7F7F8] rounded-full flex items-end overflow-hidden">
                        <div
                          className={`w-full rounded-full transition-all duration-300 ${
                            point.workouts > 0 ? 'bg-[#E53935]' : 'bg-[#EEEEEE]'
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="font-athletic text-xs font-semibold text-[#777777]">
                        {point.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Dedicated Realistic Water Glass Tracker */}
        <section
          aria-label="Hydration water glass tracker"
          className="lg:col-span-5 bg-white rounded-3xl border border-[#EEEEEE] p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#0284C7]/10 text-[#0284C7] flex items-center justify-center">
                <Droplets className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-athletic text-lg font-extrabold text-[#171717]">
                  Water Intake Today
                </h2>
                <p className="text-xs text-[#777777]">Daily goal: 8 glasses</p>
              </div>
            </div>
            <span
              data-testid="water-glass-count"
              className="font-athletic text-lg font-extrabold text-[#0284C7] tabular-nums"
            >
              {glassesConsumed} / {targetGlasses}
            </span>
          </div>

          {/* Realistic SVG Glass with Animated Rising Blue Water */}
          <div className="flex items-center justify-center py-2">
            <div className="relative w-36 h-40 flex items-center justify-center">
              <svg
                viewBox="0 0 140 164"
                className="w-full h-full"
                aria-label={`Water glass filled to ${waterFillPct}% (${glassesConsumed} of ${targetGlasses} glasses)`}
              >
                <defs>
                  <clipPath id="fitpro-glass-clip">
                    <path d="M28 24 L112 24 L100 144 C99.5 148 96 150 92 150 L48 150 C44 150 40.5 148 40 144 Z" />
                  </clipPath>
                  <linearGradient id="fitpro-water-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="55%" stopColor="#0EA5E9" />
                    <stop offset="100%" stopColor="#0284C7" />
                  </linearGradient>
                </defs>

                {/* Glass Inner Background */}
                <path
                  d="M28 24 L112 24 L100 144 C99.5 148 96 150 92 150 L48 150 C44 150 40.5 148 40 144 Z"
                  fill="#F1F5F9"
                />

                {/* Rising Real Water Inside Clipped Glass */}
                <g clipPath="url(#fitpro-glass-clip)">
                  {glassesConsumed > 0 && (
                    <g
                      style={{
                        transform: `translateY(${waterTopY}px)`,
                        transition: 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    >
                      {/* Animated Wave Surface */}
                      <g className="fitpro-water-wave">
                        <path
                          d="M0 4 Q18 -4 35 4 T70 4 T105 4 T140 4 T175 4 T210 4 T245 4 T280 4 L280 140 L0 140 Z"
                          fill="url(#fitpro-water-grad)"
                        />
                      </g>
                      {/* Subtle Water Highlight & Bubbles */}
                      <circle cx="54" cy="24" r="3" fill="rgba(255,255,255,0.45)" />
                      <circle cx="82" cy="40" r="2.2" fill="rgba(255,255,255,0.4)" />
                      <circle cx="66" cy="56" r="2.5" fill="rgba(255,255,255,0.35)" />
                    </g>
                  )}
                </g>

                {/* Glass Reflection & Rim */}
                <path
                  d="M37 36 L46 138"
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M28 24 L112 24 L100 144 C99.5 148 96 150 92 150 L48 150 C44 150 40.5 148 40 144 Z"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
                <ellipse cx="70" cy="24" rx="42" ry="5" fill="none" stroke="#CBD5E1" strokeWidth="3" />
              </svg>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Decrease water glasses"
              onClick={() => onUpdateHydration(-1)}
              disabled={glassesConsumed <= 0}
              className="w-11 h-11 rounded-full bg-[#F7F7F8] hover:bg-[#EEEEEE] disabled:opacity-40 flex items-center justify-center text-[#171717] transition-colors shrink-0"
            >
              <Minus className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onUpdateHydration(1)}
              className="flex-1 min-h-[44px] rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add 1 Glass</span>
            </button>
          </div>
        </section>
      </div>

      {/* Consistency & Sleep Summary */}
      <section
        aria-label="Habit progress"
        className="bg-white rounded-3xl border border-[#EEEEEE] p-5 sm:p-6 shadow-xs space-y-4"
      >
        <h2 className="font-athletic text-lg font-extrabold text-[#171717]">
          Daily Habits &amp; Recovery
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#F7F7F8] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#171717]">Workout Consistency</span>
              <span className="font-bold tabular-nums text-[#E53935]">
                {workoutConsistencyPct}%
              </span>
            </div>
            <div className="h-2 bg-white rounded-full overflow-hidden">
              <div
                className="h-full bg-[#E53935] transition-all duration-300"
                style={{ width: `${workoutConsistencyPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F7F7F8] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#171717]">Meals Today</span>
              <span className="font-bold tabular-nums text-[#171717]">
                {todayMealsCount} / 4
              </span>
            </div>
            <div className="h-2 bg-white rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  mealConsistencyPct === 100 ? 'bg-[#22A06B]' : 'bg-[#E53935]'
                }`}
                style={{ width: `${mealConsistencyPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F7F7F8] p-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Moon className="w-4 h-4 text-[#E53935]" />
              <div>
                <p className="text-xs font-semibold text-[#171717]">Sleep</p>
                <p className="text-[11px] text-[#777777] tabular-nums">
                  {todayHabit.sleepHours > 0 ? `${todayHabit.sleepHours} hrs` : 'Log hours'}
                </p>
              </div>
            </div>
            <select
              aria-label="Sleep hours"
              value={todayHabit.sleepHours}
              onChange={(e) => onUpdateSleep(Number(e.target.value))}
              className="min-h-[36px] px-3 rounded-full bg-white border border-[#EEEEEE] text-xs font-semibold text-[#171717] tabular-nums"
            >
              <option value={0}>Select</option>
              <option value={6}>6 hrs</option>
              <option value={7}>7 hrs</option>
              <option value={7.5}>7.5 hrs</option>
              <option value={8}>8 hrs</option>
              <option value={9}>9 hrs</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleRoutineHabit}
          className={`w-full min-h-[44px] rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
            todayHabit.routineCompleted
              ? 'bg-[#22A06B] text-white'
              : 'bg-[#F7F7F8] text-[#171717] hover:bg-[#EEEEEE]'
          }`}
        >
          <Check className="w-3.5 h-3.5" />
          <span>
            {todayHabit.routineCompleted ? 'Daily Routine Completed' : 'Check Off Daily Routine'}
          </span>
        </button>
      </section>

      {/* Workout History */}
      <section
        aria-label="Workout history"
        className="bg-white rounded-3xl border border-[#EEEEEE] p-5 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-athletic text-lg font-extrabold text-[#171717]">
            Workout History
          </h2>
          <span className="text-xs text-[#777777] tabular-nums">
            {state.workoutLogs.length} session{state.workoutLogs.length === 1 ? '' : 's'}
          </span>
        </div>

        {state.workoutLogs.length === 0 ? (
          <div className="py-8 text-center space-y-1.5 border border-dashed border-[#EEEEEE] rounded-2xl bg-[#F7F7F8]/60">
            <Calendar className="w-6 h-6 text-[#777777] mx-auto" />
            <p className="text-sm font-semibold text-[#171717]">
              No completed workouts yet
            </p>
            <p className="text-xs text-[#777777]">
              Completed sessions are saved here automatically.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EEEEEE]">
            {state.workoutLogs.map((log) => (
              <div
                key={log.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <h3 className="font-display font-bold text-sm text-[#171717]">
                    {log.title}
                  </h3>
                  <p className="text-xs text-[#777777] mt-0.5">
                    {new Date(log.completedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}{' '}
                    · {log.mode === 'home' ? 'Home' : 'Gym'}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-sm font-semibold text-[#171717]">
                    {formatDuration(log.durationSeconds)}
                  </p>
                  <p className="text-xs text-[#777777]">
                    {log.exercisesCompleted} exercise{log.exercisesCompleted === 1 ? '' : 's'} ·{' '}
                    {log.setsCompleted} sets
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

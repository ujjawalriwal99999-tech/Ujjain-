import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit2,
  Flame,
  Trophy,
  X,
} from 'lucide-react';
import { UserSettingsProfile, WeightLogEntry, WorkoutHistoryEntry } from '../types/fitpro';
import {
  calculateBmi,
  getDateKey,
  getMonthlyCalendarGrid,
  getWeeklyGoalProgress,
  getWorkoutTotals,
  kgToLbs,
  lbsToKg,
} from '../utils/fitproLogic';

interface ReportTabProps {
  profile: UserSettingsProfile;
  history: WorkoutHistoryEntry[];
  weightLogs: WeightLogEntry[];
  todayNutrition?: { calories: number; targetCalories: number; proteinG: number };
  onOpenDiet?: () => void;
  onLogWeight: (weightKg: number) => void;
  onUpdateHeight: (heightCm: number) => void;
}

export const ReportTab: React.FC<ReportTabProps> = ({
  profile,
  history,
  weightLogs,
  todayNutrition,
  onOpenDiet,
  onLogWeight,
  onUpdateHeight,
}) => {
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [showHeightModal, setShowHeightModal] = useState(false);

  const [weightInput, setWeightInput] = useState<string>(profile.weightKg.toFixed(1));
  const [heightInput, setHeightInput] = useState<string>(String(Math.round(profile.heightCm)));

  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());

  const totals = useMemo(() => getWorkoutTotals(history), [history]);
  const weekly = useMemo(
    () => getWeeklyGoalProgress(history, profile.weeklyGoalDays, profile.firstDayOfWeek),
    [history, profile.weeklyGoalDays, profile.firstDayOfWeek]
  );

  const bmi = useMemo(
    () => calculateBmi(profile.weightKg, profile.heightCm),
    [profile.weightKg, profile.heightCm]
  );

  const completedDatesSet = useMemo(() => new Set(history.map((h) => h.dateKey)), [history]);
  const calendarCells = useMemo(
    () => getMonthlyCalendarGrid(calYear, calMonth, profile.firstDayOfWeek),
    [calYear, calMonth, profile.firstDayOfWeek]
  );

  const sortedWeights = useMemo(
    () => [...weightLogs].sort((a, b) => a.dateKey.localeCompare(b.dateKey)).slice(-7),
    [weightLogs]
  );

  const weightStats = useMemo(() => {
    const vals = sortedWeights.map((w) => w.weightKg);
    if (vals.length === 0) return { heaviest: profile.weightKg, lightest: profile.weightKg };
    return {
      heaviest: Math.max(...vals),
      lightest: Math.min(...vals),
    };
  }, [sortedWeights, profile.weightKg]);

  const weightChart = useMemo(() => {
    const pts =
      sortedWeights.length > 0
        ? sortedWeights
        : [{ id: 'cur', dateKey: getDateKey(), weightKg: profile.weightKg }];
    const vals = pts.map((p) => p.weightKg);
    const minW = Math.min(...vals) - 1.5;
    const maxW = Math.max(...vals) + 1.5;
    const span = Math.max(2, maxW - minW);

    return pts.map((p, idx) => {
      const x = pts.length === 1 ? 140 : 24 + (idx / (pts.length - 1)) * 232;
      const y = 76 - ((p.weightKg - minW) / span) * 56;
      return { x, y, weightKg: p.weightKg, dateKey: p.dateKey };
    });
  }, [sortedWeights, profile.weightKg]);

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const monthLabel = new Date(calYear, calMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const displayWeight =
    profile.weightUnit === 'kg'
      ? `${profile.weightKg.toFixed(1)} kg`
      : `${kgToLbs(profile.weightKg).toFixed(1)} lbs`;

  return (
    <div className="pb-24 bg-[#F5F6FA] min-h-screen fitpro-tab-enter">
      <header className="sticky top-0 z-20 bg-white px-4 pt-3.5 pb-3 border-b border-[#F1F2F4]">
        <h1 className="text-[19px] font-extrabold tracking-tight text-[#111827] uppercase">
          REPORT
        </h1>
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* Top 3 Totals Card with Icons matching 00:43 */}
        <section className="rounded-2xl bg-white p-5 grid grid-cols-3 text-center">
          <div className="flex flex-col items-center">
            <Award className="w-5 h-5 text-[#E53935] mb-1.5" />
            <p className="text-[22px] font-extrabold text-[#111827] tabular-nums">{totals.workouts}</p>
            <p className="text-[12px] text-[#6B7280]">Workout</p>
          </div>
          <div className="flex flex-col items-center">
            <Flame className="w-5 h-5 text-[#F97316] mb-1.5" />
            <p className="text-[22px] font-extrabold text-[#111827] tabular-nums">{totals.kcal}</p>
            <p className="text-[12px] text-[#6B7280]">Kcal</p>
          </div>
          <div className="flex flex-col items-center">
            <Clock className="w-5 h-5 text-[#E53935] mb-1.5" />
            <p className="text-[22px] font-extrabold text-[#111827] tabular-nums">{totals.minutes}</p>
            <p className="text-[12px] text-[#6B7280]">Minute</p>
          </div>
        </section>

        {todayNutrition && (
          <section className="rounded-2xl bg-white p-4 flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-bold text-[#111827]">Today&apos;s Diet</h2>
              <p className="text-xs text-[#6B7280] mt-0.5 tabular-nums">
                {todayNutrition.calories} / {todayNutrition.targetCalories} kcal ·{' '}
                <span className="font-bold text-[#E53935]">{todayNutrition.proteinG}g protein</span>
              </p>
            </div>
            {onOpenDiet && (
              <button
                type="button"
                onClick={onOpenDiet}
                className="rounded-full bg-[#FEF2F2] text-[#E53935] px-3.5 py-1.5 text-xs font-bold"
              >
                Open Diet
              </button>
            )}
          </section>
        )}

        {/* History Card matching 00:43 */}
        <section className="rounded-2xl bg-white p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#111827]">History</h2>
            <button
              type="button"
              onClick={() => setShowCalendarModal(true)}
              className="text-[13px] font-semibold text-[#E53935]"
            >
              All records
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {weekly.weekDays.map((wd) => (
              <div key={wd.dateKey} className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#9CA3AF]">
                  {wd.shortLabel.slice(0, 1)}
                </span>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-semibold tabular-nums ${
                    wd.completed
                      ? 'bg-[#E53935] text-white'
                      : wd.isToday
                        ? 'text-[#E53935] font-extrabold'
                        : 'text-[#374151]'
                  }`}
                >
                  {wd.completed ? <Check className="w-4 h-4 stroke-[3]" /> : wd.dayNumber}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#F3F4F6]">
            <div>
              <p className="text-[12px] text-[#6B7280]">Day Streak</p>
              <p className="text-[16px] font-bold text-[#111827] mt-0.5 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#E53935] fill-[#E53935]" />
                {Math.max(1, weekly.streakDays)}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[#6B7280]">Personal Best</p>
              <p className="text-[16px] font-bold text-[#111827] mt-0.5 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-[#F59E0B]" />
                {Math.max(1, weekly.streakDays)} day
              </p>
            </div>
          </div>
        </section>

        {/* Weight Card matching 00:43 */}
        <section className="rounded-2xl bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[16px] font-bold text-[#111827]">Weight</h2>
            <button
              type="button"
              onClick={() => {
                setWeightInput(
                  profile.weightUnit === 'kg'
                    ? profile.weightKg.toFixed(1)
                    : kgToLbs(profile.weightKg).toFixed(1)
                );
                setShowWeightModal(true);
              }}
              className="rounded-full bg-[#E53935] text-white px-4 py-1 text-[12px] font-bold"
            >
              Log
            </button>
          </div>

          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-[11px] text-[#9CA3AF]">Current</p>
              <p className="text-[24px] font-extrabold text-[#111827] tabular-nums leading-tight">
                {displayWeight}
              </p>
            </div>
            <div className="text-right text-[12px] space-y-0.5">
              <p className="text-[#6B7280]">
                Heaviest <span className="font-bold text-[#111827] tabular-nums">{weightStats.heaviest.toFixed(1)}</span>
              </p>
              <p className="text-[#6B7280]">
                Lightest <span className="font-bold text-[#111827] tabular-nums">{weightStats.lightest.toFixed(1)}</span>
              </p>
            </div>
          </div>

          <svg viewBox="0 0 280 95" className="w-full h-24 overflow-visible">
            <line x1="16" y1="78" x2="264" y2="78" stroke="#F3F4F6" strokeWidth="1" />
            <line x1="16" y1="45" x2="264" y2="45" stroke="#F3F4F6" strokeDasharray="3 3" strokeWidth="1" />
            {weightChart.length > 1 && (
              <polyline
                fill="none"
                stroke="#E53935"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={weightChart.map((p) => `${p.x},${p.y}`).join(' ')}
              />
            )}
            {weightChart.map((pt) => (
              <g key={pt.dateKey}>
                <circle cx={pt.x} cy={pt.y} r="4.5" fill="#111827" stroke="#FFFFFF" strokeWidth="2" />
                <text
                  x={pt.x}
                  y={pt.y - 10}
                  textAnchor="middle"
                  className="text-[9px] fill-[#6B7280] font-semibold"
                >
                  {pt.weightKg.toFixed(1)}
                </text>
              </g>
            ))}
          </svg>
        </section>

        {/* BMI 6-Segment Color Scale Card */}
        <section className="rounded-2xl bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-[16px] font-bold text-[#111827]">BMI (kg/m²)</h2>
              <p className="text-xs font-semibold mt-0.5" style={{ color: bmi.colorHex }}>
                {bmi.value} · {bmi.category}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setHeightInput(String(Math.round(profile.heightCm)));
                setShowHeightModal(true);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#F3F4F6] px-3 py-1.5 text-xs font-bold text-[#111827]"
            >
              <Edit2 className="w-3 h-3" /> Edit
            </button>
          </div>

          <div className="relative pt-4 pb-1">
            <div
              className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-300"
              style={{ left: `${bmi.markerPercent}%` }}
            >
              <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-[#111827]" />
            </div>

            <div className="grid grid-cols-6 gap-1 h-2.5 rounded-full overflow-hidden">
              <div className="bg-[#3B82F6]" />
              <div className="bg-[#06B6D4]" />
              <div className="bg-[#22A06B]" />
              <div className="bg-[#FACC15]" />
              <div className="bg-[#F97316]" />
              <div className="bg-[#E53935]" />
            </div>

            <div className="flex justify-between text-[10px] font-semibold text-[#9CA3AF] mt-1.5 tabular-nums">
              <span>15</span>
              <span>16</span>
              <span>18.5</span>
              <span>25</span>
              <span>30</span>
              <span>35</span>
              <span>40</span>
            </div>
          </div>
        </section>
      </div>

      {/* ALL RECORDS MONTHLY CALENDAR MODAL */}
      {showCalendarModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-3xl max-h-[88vh] flex flex-col overflow-hidden fitpro-sheet-up">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EAECEF]">
              <h3 className="text-base font-bold text-[#111827]">Workout Calendar</h3>
              <button
                type="button"
                onClick={() => setShowCalendarModal(false)}
                aria-label="Close calendar"
                className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                  className="w-9 h-9 rounded-full bg-[#F3F4F6] flex items-center justify-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm font-bold text-[#111827]">{monthLabel}</span>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                  className="w-9 h-9 rounded-full bg-[#F3F4F6] flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center">
                {calendarCells.map((cell) => {
                  const done = completedDatesSet.has(cell.dateKey);
                  return (
                    <div
                      key={cell.dateKey}
                      className={`h-9 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums ${
                        done
                          ? 'bg-[#E53935] text-white'
                          : cell.isToday
                            ? 'border-2 border-[#E53935] text-[#E53935]'
                            : cell.inCurrentMonth
                              ? 'bg-[#F5F6FA] text-[#111827]'
                              : 'text-[#D1D5DB]'
                      }`}
                    >
                      {cell.dayNumber}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                  Recent Sessions ({history.length})
                </p>
                {history.slice(0, 10).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#111827]">{item.routineTitle}</p>
                      <p className="text-xs text-[#6B7280]">
                        {item.dateKey} · {item.exercisesCompleted} exercises
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#E53935]">
                      {Math.round(item.caloriesBurned)} kcal
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LOG WEIGHT MODAL */}
      {showWeightModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-5 max-w-md mx-auto">
          <div className="w-full bg-white rounded-3xl p-5 space-y-4 fitpro-sheet-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#111827]">
                Log Weight ({profile.weightUnit})
              </h3>
              <button
                type="button"
                onClick={() => setShowWeightModal(false)}
                aria-label="Close weight modal"
                className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="number"
              step="0.1"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="w-full rounded-2xl border border-[#EAECEF] px-4 py-3 text-xl font-extrabold text-center text-[#111827] tabular-nums"
            />
            <button
              type="button"
              onClick={() => {
                const parsed = Number(weightInput);
                if (Number.isFinite(parsed) && parsed > 20) {
                  const kg = profile.weightUnit === 'kg' ? parsed : lbsToKg(parsed);
                  onLogWeight(kg);
                }
                setShowWeightModal(false);
              }}
              className="w-full h-12 rounded-full bg-[#E53935] text-white font-bold text-sm"
            >
              SAVE WEIGHT
            </button>
          </div>
        </div>
      )}

      {/* EDIT HEIGHT MODAL */}
      {showHeightModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-5 max-w-md mx-auto">
          <div className="w-full bg-white rounded-3xl p-5 space-y-4 fitpro-sheet-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#111827]">Edit Height (cm)</h3>
              <button
                type="button"
                onClick={() => setShowHeightModal(false)}
                aria-label="Close height modal"
                className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="number"
              value={heightInput}
              onChange={(e) => setHeightInput(e.target.value)}
              className="w-full rounded-2xl border border-[#EAECEF] px-4 py-3 text-xl font-extrabold text-center text-[#111827] tabular-nums"
            />
            <button
              type="button"
              onClick={() => {
                const parsed = Number(heightInput);
                if (Number.isFinite(parsed) && parsed >= 100 && parsed <= 240) {
                  onUpdateHeight(parsed);
                }
                setShowHeightModal(false);
              }}
              className="w-full h-12 rounded-full bg-[#E53935] text-white font-bold text-sm"
            >
              UPDATE HEIGHT
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import {
  ChallengePlan,
  DifficultyTier,
  UserSettingsProfile,
  WorkoutExerciseItem,
  WorkoutHistoryEntry,
  WorkoutRoutine,
} from '../types/fitpro';

export function getDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatMinutesLabel(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  if (mins < 1 && safe > 0) return '1 min';
  return `${mins} min`;
}

export function kgToLbs(kg: number): number {
  return Math.round(kg * 2.20462 * 10) / 10;
}

export function lbsToKg(lbs: number): number {
  return Math.round((lbs / 2.20462) * 10) / 10;
}

export function cmToFtIn(cm: number): { feet: number; inches: number; label: string } {
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return { feet, inches, label: `${feet}'${inches}"` };
}

export function ftInToCm(feet: number, inches: number): number {
  return Math.round((feet * 12 + inches) * 2.54 * 10) / 10;
}

export interface BmiResult {
  value: number;
  category: string;
  colorHex: string;
  markerPercent: number;
}

export function calculateBmi(weightKg: number, heightCm: number): BmiResult {
  const safeWeight = Math.max(25, Math.min(250, weightKg || 65));
  const safeHeightM = Math.max(1.0, Math.min(2.4, (heightCm || 170) / 100));
  const raw = safeWeight / (safeHeightM * safeHeightM);
  const value = Math.round(raw * 10) / 10;

  let category = 'Healthy Weight';
  let colorHex = '#22A06B';
  if (value < 16.0) {
    category = 'Severely Underweight';
    colorHex = '#3B82F6';
  } else if (value < 18.5) {
    category = 'Underweight';
    colorHex = '#06B6D4';
  } else if (value < 25.0) {
    category = 'Healthy Weight';
    colorHex = '#22A06B';
  } else if (value < 30.0) {
    category = 'Overweight';
    colorHex = '#FACC15';
  } else if (value < 35.0) {
    category = 'Obese Class I';
    colorHex = '#F97316';
  } else {
    category = 'Obese Class II';
    colorHex = '#E53935';
  }

  // Visual bar segments represent [15..16, 16..18.5, 18.5..25, 25..30, 30..35, 35..40]
  const clamped = Math.max(15, Math.min(40, value));
  let markerPercent = 50;
  if (clamped < 16) {
    markerPercent = ((clamped - 15) / 1) * 16.66;
  } else if (clamped < 18.5) {
    markerPercent = 16.66 + ((clamped - 16) / 2.5) * 16.66;
  } else if (clamped < 25) {
    markerPercent = 33.33 + ((clamped - 18.5) / 6.5) * 16.66;
  } else if (clamped < 30) {
    markerPercent = 50 + ((clamped - 25) / 5) * 16.66;
  } else if (clamped < 35) {
    markerPercent = 66.66 + ((clamped - 30) / 5) * 16.66;
  } else {
    markerPercent = 83.33 + ((clamped - 35) / 5) * 16.67;
  }

  return {
    value,
    category,
    colorHex,
    markerPercent: Math.max(2, Math.min(98, Math.round(markerPercent * 10) / 10)),
  };
}

export function recommendPlanFromOnboarding(
  profile: Pick<UserSettingsProfile, 'mainGoal' | 'pushupLevel' | 'focusAreas' | 'weeklyGoalDays'>
): {
  challengeId: string;
  routineId: string;
  level: DifficultyTier;
  planTitle: string;
  durationLabel: string;
  frequencyLabel: string;
} {
  const level: DifficultyTier =
    profile.pushupLevel === 'advanced'
      ? 'Advanced'
      : profile.pushupLevel === 'intermediate'
        ? 'Intermediate'
        : 'Beginner';

  const frequencyLabel = `${Math.max(2, Math.min(7, profile.weeklyGoalDays || 4))} days/week`;

  if (profile.focusAreas.includes('Abs') && profile.mainGoal === 'lose_weight') {
    return {
      challengeId: 'six_pack_30',
      routineId: level === 'Beginner' ? 'abs_beginner' : 'abs_intermediate',
      level,
      planTitle: 'SIX PACK CHALLENGE',
      durationLabel: '30 Days',
      frequencyLabel,
    };
  }

  if (profile.focusAreas.includes('Chest') && profile.mainGoal === 'build_muscle') {
    return {
      challengeId: 'calisthenics_28',
      routineId: level === 'Beginner' ? 'chest_beginner' : 'chest_quick_build',
      level,
      planTitle: 'FULL BODY SHRED',
      durationLabel: '28 Days',
      frequencyLabel,
    };
  }

  return {
    challengeId: 'full_body_shred',
    routineId: 'full_body_shred_day1',
    level,
    planTitle: 'FULL BODY SHRED',
    durationLabel: '28 Days',
    frequencyLabel,
  };
}

export interface WeekDayStatus {
  dateKey: string;
  dayNumber: number;
  shortLabel: string;
  isToday: boolean;
  completed: boolean;
}

export function getWeeklyGoalProgress(
  history: WorkoutHistoryEntry[],
  weeklyGoalDays: number,
  firstDayOfWeek: 'SUNDAY' | 'MONDAY' | 'SATURDAY',
  referenceDate: Date = new Date()
): {
  weekDays: WeekDayStatus[];
  completedThisWeek: number;
  targetDays: number;
  streakDays: number;
} {
  const completedDates = new Set(history.map((h) => h.dateKey));
  const todayKey = getDateKey(referenceDate);

  const startOffsetMap = {
    SUNDAY: 0,
    MONDAY: 1,
    SATURDAY: 6,
  };
  const startDow = startOffsetMap[firstDayOfWeek];
  const currentDow = referenceDate.getDay();
  const diffToStart = (currentDow - startDow + 7) % 7;

  const weekStart = new Date(referenceDate);
  weekStart.setDate(referenceDate.getDate() - diffToStart);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekDays: WeekDayStatus[] = [];

  for (let i = 0; i < 7; i += 1) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const key = getDateKey(d);
    weekDays.push({
      dateKey: key,
      dayNumber: d.getDate(),
      shortLabel: dayNames[d.getDay()],
      isToday: key === todayKey,
      completed: completedDates.has(key),
    });
  }

  const completedThisWeek = weekDays.filter((d) => d.completed).length;

  // Consecutive streak ending today or yesterday
  let streakDays = 0;
  const cursor = new Date(referenceDate);
  if (!completedDates.has(getDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (completedDates.has(getDateKey(cursor))) {
    streakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    weekDays,
    completedThisWeek,
    targetDays: Math.max(1, Math.min(7, weeklyGoalDays)),
    streakDays,
  };
}

export function getWorkoutTotals(history: WorkoutHistoryEntry[]): {
  workouts: number;
  kcal: number;
  minutes: number;
} {
  const workouts = history.length;
  const kcal = Math.round(history.reduce((acc, h) => acc + (h.caloriesBurned || 0), 0));
  const totalSec = history.reduce((acc, h) => acc + (h.durationSeconds || 0), 0);
  const minutes = Math.round(totalSec / 60);
  return { workouts, kcal, minutes };
}

export type DiscoverFilterChip =
  | 'All'
  | 'No Equipment'
  | 'Equipment'
  | '<10 Mins'
  | '10-15 Mins'
  | '>15 Mins'
  | 'Chest'
  | 'Abs'
  | 'Arm'
  | 'Leg'
  | 'Back';

export function filterWorkoutsByQueryAndChip(
  routines: WorkoutRoutine[],
  options: {
    query?: string;
    chip?: DiscoverFilterChip;
  }
): WorkoutRoutine[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const chip = options.chip ?? 'All';

  return routines.filter((r) => {
    if (chip === 'No Equipment' && r.hasEquipment) return false;
    if (chip === 'Equipment' && !r.hasEquipment) return false;
    if (chip === '<10 Mins' && r.durationMins >= 10) return false;
    if (chip === '10-15 Mins' && (r.durationMins < 10 || r.durationMins > 15)) return false;
    if (chip === '>15 Mins' && r.durationMins <= 15) return false;
    if (['Chest', 'Abs', 'Arm', 'Leg', 'Back'].includes(chip)) {
      const matchesFocus =
        r.bodyFocus === chip || (chip === 'Back' && r.bodyFocus === 'Shoulder & Back');
      if (!matchesFocus) return false;
    }
    if (q) {
      const hay = `${r.title} ${r.subtitle ?? ''} ${r.bodyFocus} ${r.level} ${r.exercises
        .map((e) => e.name)
        .join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function calculateSessionCalories(
  exercises: WorkoutExerciseItem[],
  completedCount: number
): number {
  const slice = exercises.slice(0, Math.max(0, completedCount));
  const sum = slice.reduce((acc, ex) => acc + (ex.caloriesEstimate || 5), 0);
  return Math.round(sum * 10) / 10;
}

export function groupExercisesBySection(exercises: WorkoutExerciseItem[]): {
  warmUp: WorkoutExerciseItem[];
  training: WorkoutExerciseItem[];
  coolDown: WorkoutExerciseItem[];
} {
  return {
    warmUp: exercises.filter((e) => e.section === 'Warm Up'),
    training: exercises.filter((e) => e.section === 'Training'),
    coolDown: exercises.filter((e) => e.section === 'Cool Down'),
  };
}

export interface CalendarCell {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
}

export function getMonthlyCalendarGrid(
  year: number,
  monthIndex: number,
  firstDayOfWeek: 'SUNDAY' | 'MONDAY' | 'SATURDAY',
  todayDate: Date = new Date()
): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const startDowMap = { SUNDAY: 0, MONDAY: 1, SATURDAY: 6 };
  const startDow = startDowMap[firstDayOfWeek];
  const leading = (firstOfMonth.getDay() - startDow + 7) % 7;

  const gridStart = new Date(year, monthIndex, 1 - leading);
  const todayKey = getDateKey(todayDate);
  const cells: CalendarCell[] = [];

  for (let i = 0; i < 42; i += 1) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    const key = getDateKey(d);
    cells.push({
      dateKey: key,
      dayNumber: d.getDate(),
      inCurrentMonth: d.getMonth() === monthIndex,
      isToday: key === todayKey,
    });
  }
  return cells;
}

export function getChallengeCompletionPercent(
  challenge: ChallengePlan,
  completedDaysMap: Record<string, number[]>
): { doneDays: number; percent: number } {
  const list = completedDaysMap[challenge.id] ?? [];
  const unique = new Set(list).size;
  const percent = Math.min(100, Math.round((unique / Math.max(1, challenge.totalDays)) * 100));
  return { doneDays: unique, percent };
}

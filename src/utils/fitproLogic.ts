import {
  AgeRange,
  BodyType,
  BudgetTier,
  CategoryId,
  CustomFoodEntry,
  DailyHabitLog,
  DietSettings,
  EquipmentType,
  Exercise,
  FitnessExperience,
  FitnessGoal,
  MealItem,
  MealLogEntry,
  MealSlot,
  UserProfile,
  WorkoutLog,
  WorkoutMode,
} from '../types/fitpro';

export function getDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatReadableDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) {
    return `${secs}s`;
  }
  return secs === 0 ? `${mins}m` : `${mins}m ${secs}s`;
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Interleaves movement poses so the user never performs similar exercises consecutively
 * (e.g., never Push-up -> Incline Push-up -> Decline Push-up -> Knee Push-up in a row).
 */
export function sortExercisesForVariety(exercises: Exercise[]): Exercise[] {
  if (exercises.length <= 2) return exercises;
  const remaining = [...exercises];
  const ordered: Exercise[] = [];

  const getFamily = (ex: Exercise): string => {
    const n = ex.name.toLowerCase();
    if (n.includes('push-up') || n.includes('pushup')) return 'pushup';
    if (n.includes('press')) return 'press';
    if (n.includes('fly') || n.includes('pec deck')) return 'fly';
    if (n.includes('row')) return 'row';
    if (n.includes('pulldown') || n.includes('pull-up')) return 'vertical_pull';
    if (n.includes('curl')) return 'curl';
    if (n.includes('squat')) return 'squat';
    if (n.includes('plank')) return 'plank';
    return ex.pose;
  };

  while (remaining.length > 0) {
    const lastFamily = ordered.length > 0 ? getFamily(ordered[ordered.length - 1]) : null;
    const diffIdx = remaining.findIndex((item) => getFamily(item) !== lastFamily);
    const pickIdx = diffIdx >= 0 ? diffIdx : 0;
    ordered.push(remaining.splice(pickIdx, 1)[0]);
  }

  return ordered;
}

export function filterExercises(
  exercises: Exercise[],
  options: {
    mode: WorkoutMode;
    category?: CategoryId | 'all';
    equipment?: EquipmentType | 'all';
    query?: string;
  }
): Exercise[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const matched = exercises.filter((ex) => {
    if (!ex.modes.includes(options.mode)) return false;
    if (options.category && options.category !== 'all' && ex.category !== options.category) {
      return false;
    }
    if (options.equipment && options.equipment !== 'all' && !ex.equipment.includes(options.equipment)) {
      return false;
    }
    if (q) {
      const hay = `${ex.name} ${ex.targetMuscle} ${ex.equipment.join(' ')} ${ex.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return sortExercisesForVariety(matched);
}

/**
 * Selects recommended preview/starter exercises tailored to fitness experience and goal.
 */
export function getRecommendedExercisesForProfile(
  exercises: Exercise[],
  experience: FitnessExperience,
  mode: WorkoutMode,
  limit: number = 4
): Exercise[] {
  const allowedDifficulties =
    experience === 'Beginner'
      ? ['Beginner']
      : experience === 'Intermediate'
        ? ['Intermediate', 'Beginner']
        : ['Advanced', 'Intermediate', 'Beginner'];

  const pool = exercises.filter((ex) => ex.modes.includes(mode));
  const prioritized = [
    ...pool.filter((ex) => ex.difficulty === allowedDifficulties[0]),
    ...pool.filter((ex) => ex.difficulty !== allowedDifficulties[0] && allowedDifficulties.includes(ex.difficulty)),
  ];

  // Pick across distinct categories so the user sees balanced real exercises (Chest, Back, Legs, Core)
  const seenCategories = new Set<CategoryId>();
  const diverse: Exercise[] = [];
  for (const ex of prioritized) {
    if (!seenCategories.has(ex.category)) {
      seenCategories.add(ex.category);
      diverse.push(ex);
    }
    if (diverse.length >= limit) break;
  }

  if (diverse.length < limit) {
    for (const ex of prioritized) {
      if (!diverse.some((d) => d.id === ex.id)) {
        diverse.push(ex);
      }
      if (diverse.length >= limit) break;
    }
  }

  return diverse;
}

export function filterMealsForPlan(
  meals: MealItem[],
  settings: Pick<DietSettings, 'preference' | 'budget' | 'allergiesAndAvoid'>,
  slot?: MealSlot
): MealItem[] {
  const avoidTokens = settings.allergiesAndAvoid
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  return meals.filter((meal) => {
    if (slot && meal.slot !== slot) return false;
    if (!meal.preference.includes(settings.preference)) return false;
    if (!meal.budget.includes(settings.budget)) return false;
    if (avoidTokens.length > 0) {
      const text = `${meal.name} ${meal.ingredients.join(' ')}`.toLowerCase();
      const hitsAvoid = avoidTokens.some((tok) => text.includes(tok));
      if (hitsAvoid) return false;
    }
    return true;
  });
}

export function pickDefaultMealsForSettings(
  meals: MealItem[],
  settings: Pick<DietSettings, 'preference' | 'budget' | 'allergiesAndAvoid'>,
  goal?: FitnessGoal
): Record<MealSlot, string> {
  const slots: MealSlot[] = ['breakfast', 'lunch', 'snack', 'dinner'];
  const result = {} as Record<MealSlot, string>;
  for (const slot of slots) {
    let matching = filterMealsForPlan(meals, settings, slot);
    if (matching.length === 0) {
      matching = meals.filter(
        (m) => m.slot === slot && m.preference.includes(settings.preference)
      );
    }
    if (matching.length === 0) {
      matching = meals.filter((m) => m.slot === slot);
    }
    if (goal === 'gain_weight') {
      // Prioritize higher protein & calorie meals for clean muscle/weight gain
      matching = [...matching].sort(
        (a, b) =>
          b.estimatedMacros.proteinGrams * 4 + b.calories -
          (a.estimatedMacros.proteinGrams * 4 + a.calories)
      );
    } else if (goal === 'lose_weight') {
      // Prioritize high protein per calorie ratio for fat loss satiety
      matching = [...matching].sort(
        (a, b) =>
          b.estimatedMacros.proteinGrams / Math.max(1, b.calories) -
          a.estimatedMacros.proteinGrams / Math.max(1, a.calories)
      );
    }
    result[slot] = matching[0]?.id ?? '';
  }
  return result;
}

export interface NutritionTargets {
  bmr: number;
  tdee: number;
  targetCalories: number;
  targetProteinGrams: number;
  targetCarbsGrams: number;
  targetFatGrams: number;
  isYouthProtected: boolean;
  goalLabel: string;
}

/**
 * Evidence-based Mifflin-St Jeor BMR & TDEE + protein calculator for Goal (Weight Gain, Weight Loss, Stay Fit).
 */
export function calculateNutritionTargets(
  profile: Pick<UserProfile, 'ageRange' | 'gender' | 'heightCm' | 'weightKg' | 'fitnessExperience' | 'goal' | 'bodyType'>
): NutritionTargets {
  const defaultWeightByBody: Record<BodyType, number> = {
    weak_slim: 56,
    fit: 68,
    heavy: 84,
  };
  const parsedWeight = Number(profile.weightKg);
  const parsedHeight = Number(profile.heightCm);
  const weightKg =
    Number.isFinite(parsedWeight) && parsedWeight >= 30 && parsedWeight <= 220
      ? parsedWeight
      : defaultWeightByBody[profile.bodyType ?? 'fit'];
  const heightCm =
    Number.isFinite(parsedHeight) && parsedHeight >= 110 && parsedHeight <= 230
      ? parsedHeight
      : profile.gender === 'Female'
        ? 161
        : 172;

  const ageMap: Record<AgeRange, number> = {
    under_18: 16,
    '18_24': 21,
    '25_34': 28,
    '35_44': 39,
    '45_plus': 49,
  };
  const age = ageMap[profile.ageRange] ?? 28;

  const genderOffset =
    profile.gender === 'Male' ? 5 : profile.gender === 'Female' ? -161 : -78;
  const bmr = Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + genderOffset);

  const activityMultiplier =
    profile.fitnessExperience === 'Experienced'
      ? 1.55
      : profile.fitnessExperience === 'Intermediate'
        ? 1.45
        : 1.375;

  const tdee = Math.round(bmr * activityMultiplier);
  const isYouthProtected = profile.ageRange === 'under_18';

  let targetCalories = tdee;
  let proteinPerKg = 1.5;
  let goalLabel = 'Stay Fit & Active';

  if (isYouthProtected) {
    // Safety safeguard: avoid aggressive deficits for minors; focus on balanced nourishment
    targetCalories = profile.goal === 'gain_weight' ? tdee + 250 : tdee;
    proteinPerKg = 1.4;
    goalLabel = 'Balanced Growth & Wellness';
  } else if (profile.goal === 'lose_weight') {
    const floorCalories = profile.gender === 'Female' ? 1300 : 1500;
    targetCalories = Math.max(floorCalories, tdee - 450);
    proteinPerKg = 1.75;
    goalLabel = 'Fat Loss & Lean Tone';
  } else if (profile.goal === 'gain_weight') {
    targetCalories = tdee + 400;
    proteinPerKg = 1.85;
    goalLabel = 'Clean Weight & Muscle Gain';
  }

  const targetProteinGrams = Math.round(weightKg * proteinPerKg);
  const targetFatGrams = Math.round((targetCalories * 0.25) / 9);
  const remainingCalsForCarbs = Math.max(
    400,
    targetCalories - targetProteinGrams * 4 - targetFatGrams * 9
  );
  const targetCarbsGrams = Math.round(remainingCalsForCarbs / 4);

  return {
    bmr,
    tdee,
    targetCalories,
    targetProteinGrams,
    targetCarbsGrams,
    targetFatGrams,
    isYouthProtected,
    goalLabel,
  };
}

export function calculateDailyNutritionIntake(params: {
  selectedMealsBySlot: Record<MealSlot, string>;
  mealLogs: MealLogEntry[];
  customFoods: CustomFoodEntry[];
  mealDb: MealItem[];
  todayKey: string;
}): {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  loggedItemsCount: number;
} {
  let calories = 0;
  let proteinGrams = 0;
  let carbsGrams = 0;
  let fatGrams = 0;
  let loggedItemsCount = 0;

  const completedToday = params.mealLogs.filter(
    (m) => m.dateKey === params.todayKey && m.completed
  );
  const seenSlots = new Set<MealSlot>();

  for (const log of completedToday) {
    if (seenSlots.has(log.slot)) continue;
    seenSlots.add(log.slot);
    const meal =
      params.mealDb.find((m) => m.id === log.mealId) ??
      params.mealDb.find((m) => m.id === params.selectedMealsBySlot[log.slot]);
    if (meal) {
      calories += meal.calories;
      proteinGrams += meal.estimatedMacros.proteinGrams;
      carbsGrams += meal.estimatedMacros.carbsGrams;
      fatGrams += meal.estimatedMacros.fatGrams;
      loggedItemsCount += 1;
    }
  }

  const customToday = params.customFoods.filter((cf) => cf.dateKey === params.todayKey);
  for (const cf of customToday) {
    calories += cf.calories ?? 0;
    proteinGrams += cf.proteinGrams ?? 0;
    carbsGrams += cf.carbsGrams ?? 0;
    fatGrams += cf.fatGrams ?? 0;
    loggedItemsCount += 1;
  }

  return {
    calories: Math.round(calories),
    proteinGrams: Math.round(proteinGrams),
    carbsGrams: Math.round(carbsGrams),
    fatGrams: Math.round(fatGrams),
    loggedItemsCount,
  };
}

export function calculateDailyProgress(params: {
  workoutLogs: WorkoutLog[];
  mealLogs: MealLogEntry[];
  habitLog?: DailyHabitLog;
  todayKey: string;
}): {
  workoutsDoneToday: number;
  mealsLoggedToday: number;
  routineCompleted: boolean;
  percent: number;
} {
  const workoutsDoneToday = params.workoutLogs.filter((w) => w.dateKey === params.todayKey).length;
  const completedMealsToday = params.mealLogs.filter(
    (m) => m.dateKey === params.todayKey && m.completed
  );
  const uniqueSlots = new Set(completedMealsToday.map((m) => m.slot));
  const mealsLoggedToday = uniqueSlots.size;
  const routineCompleted = Boolean(params.habitLog?.routineCompleted);

  const workoutScore = workoutsDoneToday > 0 ? 40 : 0;
  const mealScore = Math.min(4, mealsLoggedToday) * 10;
  const routineScore = routineCompleted ? 20 : 0;

  return {
    workoutsDoneToday,
    mealsLoggedToday,
    routineCompleted,
    percent: Math.min(100, workoutScore + mealScore + routineScore),
  };
}

export function calculateActivityStreak(
  workoutLogs: WorkoutLog[],
  mealLogs: MealLogEntry[],
  todayKey: string
): number {
  const activeDates = new Set<string>();
  for (const w of workoutLogs) activeDates.add(w.dateKey);
  for (const m of mealLogs) {
    if (m.completed) activeDates.add(m.dateKey);
  }
  if (activeDates.size === 0) return 0;

  const parseDate = (key: string): Date => {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  };

  const cursor = parseDate(todayKey);
  let streak = 0;

  if (!activeDates.has(getDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDates.has(getDateKey(cursor))) {
      return 0;
    }
  }

  while (activeDates.has(getDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function calculateMealStreak(mealLogs: MealLogEntry[], todayKey: string): number {
  const activeDates = new Set<string>();
  for (const m of mealLogs) {
    if (m.completed) activeDates.add(m.dateKey);
  }
  if (activeDates.size === 0) return 0;

  const [y, m, d] = todayKey.split('-').map(Number);
  const cursor = new Date(y, m - 1, d);
  if (!activeDates.has(getDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDates.has(getDateKey(cursor))) return 0;
  }

  let streak = 0;
  while (activeDates.has(getDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export interface ActivityPoint {
  label: string;
  dateKey: string;
  workouts: number;
  minutes: number;
}

export function buildWeeklyChartData(
  workoutLogs: WorkoutLog[],
  referenceDate: Date = new Date()
): ActivityPoint[] {
  const points: ActivityPoint[] = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(referenceDate);
    d.setDate(referenceDate.getDate() - offset);
    const key = getDateKey(d);
    const dayLogs = workoutLogs.filter((w) => w.dateKey === key);
    const minutes = Math.round(
      dayLogs.reduce((acc, w) => acc + w.durationSeconds, 0) / 60
    );
    points.push({
      label: dayNames[d.getDay()],
      dateKey: key,
      workouts: dayLogs.length,
      minutes,
    });
  }
  return points;
}

export function buildMonthlyChartData(
  workoutLogs: WorkoutLog[],
  referenceDate: Date = new Date()
): ActivityPoint[] {
  const points: ActivityPoint[] = [];
  for (let week = 3; week >= 0; week -= 1) {
    const end = new Date(referenceDate);
    end.setDate(referenceDate.getDate() - week * 7);
    const start = new Date(end);
    start.setDate(end.getDate() - 6);

    const startKey = getDateKey(start);
    const endKey = getDateKey(end);
    const weekLogs = workoutLogs.filter(
      (w) => w.dateKey >= startKey && w.dateKey <= endKey
    );
    const minutes = Math.round(
      weekLogs.reduce((acc, w) => acc + w.durationSeconds, 0) / 60
    );
    points.push({
      label: `Wk ${4 - week}`,
      dateKey: endKey,
      workouts: weekLogs.length,
      minutes,
    });
  }
  return points;
}

export function getSafetyGuidanceForAge(ageRange: AgeRange): {
  isYouth: boolean;
  bannerText: string;
} {
  if (ageRange === 'under_18') {
    return {
      isYouth: true,
      bannerText:
        'Balanced growth mode: FitPro focuses on safe movement, hydration, sleep, and wholesome meals—without weight-loss targets or calorie restrictions.',
    };
  }
  return {
    isYouth: false,
    bannerText:
      'FitPro supports safe movement, balanced home-cooked nutrition, hydration, and rest. Stop exercising if you feel pain or dizziness and consult a healthcare professional.',
  };
}

export function validateProfileForm(
  form: Pick<UserProfile, 'fullName' | 'username' | 'heightCm' | 'weightKg'>
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!form.fullName.trim() || form.fullName.trim().length < 2) {
    errors.fullName = 'Please enter at least 2 characters for your full name.';
  }
  const cleanUser = form.username.trim().replace(/^@/, '');
  if (!cleanUser || !/^[a-zA-Z0-9._]{3,24}$/.test(cleanUser)) {
    errors.username = 'Username must be 3–24 characters using letters, numbers, dots, or underscores.';
  }
  if (form.heightCm.trim()) {
    const h = Number(form.heightCm);
    if (Number.isNaN(h) || h < 80 || h > 250) {
      errors.heightCm = 'Enter height between 80 and 250 cm, or leave blank.';
    }
  }
  if (form.weightKg.trim()) {
    const w = Number(form.weightKg);
    if (Number.isNaN(w) || w < 25 || w > 250) {
      errors.weightKg = 'Enter weight between 25 and 250 kg, or leave blank.';
    }
  }
  return errors;
}

export function getBudgetLabel(budget: BudgetTier): string {
  switch (budget) {
    case 'budget_friendly':
      return 'Budget Friendly';
    case 'moderate_budget':
      return 'Balanced Budget';
    case 'flexible_budget':
      return 'Flexible Budget';
  }
}

export function getGoalLabel(goal: FitnessGoal): string {
  switch (goal) {
    case 'lose_weight':
      return 'Lose Weight';
    case 'gain_weight':
      return 'Gain Weight & Muscle';
    case 'stay_fit':
      return 'Stay Fit';
  }
}

export function getBodyTypeLabel(bodyType: BodyType): string {
  switch (bodyType) {
    case 'weak_slim':
      return 'Slim / Lean';
    case 'fit':
      return 'Fit & Athletic';
    case 'heavy':
      return 'Heavy / Broad';
  }
}

export function getActiveDaysCount(workoutLogs: WorkoutLog[], mealLogs: MealLogEntry[]): number {
  const dates = new Set<string>();
  for (const w of workoutLogs) dates.add(w.dateKey);
  for (const m of mealLogs) {
    if (m.completed) dates.add(m.dateKey);
  }
  return dates.size;
}

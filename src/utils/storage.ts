import {
  AppState,
  UserSettingsProfile,
  WorkoutPlayerSettings,
} from '../types/fitpro';
import { getDateKey } from './fitproLogic';

const STORAGE_KEY = 'fitpro_home_workout_red_v1';

export const DEFAULT_USER_PROFILE: UserSettingsProfile = {
  onboardingCompleted: false,
  gender: 'Male',
  focusAreas: ['Full Body', 'Chest', 'Abs'],
  mainGoal: 'build_muscle',
  motivations: ['feel_confident', 'improve_health'],
  pushupLevel: 'beginner',
  discomforts: ['none'],
  activityLevel: 'lightly_active',
  weeklyGoalDays: 4,
  firstDayOfWeek: 'SUNDAY',
  weightKg: 68.5,
  heightCm: 178,
  weightUnit: 'kg',
  heightUnit: 'cm',
  activeChallengeId: 'full_body_shred',
  syncHealthConnect: false,
  language: 'Default',
  remindersTime: '07:30',
};

export const DEFAULT_PLAYER_SETTINGS: WorkoutPlayerSettings = {
  musicEnabled: true,
  selectedTrackId: 'improve-bintu-pabra',
  musicVolume: 0.72,
  voiceEnabled: true,
  sfxEnabled: true,
  repsOrTimeMode: 'Reps',
  restSeconds: 15,
  prepSeconds: 15,
};

export function createInitialAppState(): AppState {
  const today = new Date();
  const todayKey = getDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const threeDaysAgo = new Date(today);
  threeDaysAgo.setDate(today.getDate() - 3);

  return {
    profile: DEFAULT_USER_PROFILE,
    playerSettings: DEFAULT_PLAYER_SETTINGS,
    history: [
      {
        id: 'seed-1',
        routineId: 'full_body_shred_day1',
        routineTitle: 'Full Body Shred',
        challengeId: 'full_body_shred',
        dayNumber: 1,
        completedAt: yesterday.toISOString(),
        dateKey: getDateKey(yesterday),
        durationSeconds: 480,
        exercisesCompleted: 11,
        caloriesBurned: 67.3,
        feeling: 'just_right',
      },
    ],
    weightLogs: [
      { id: 'wl-1', dateKey: getDateKey(threeDaysAgo), weightKg: 69.2 },
      { id: 'wl-2', dateKey: getDateKey(yesterday), weightKg: 68.8 },
      { id: 'wl-3', dateKey: todayKey, weightKg: 68.5 },
    ],
    completedChallengeDays: {
      full_body_shred: [1],
    },
    customRoutines: [],
    dailyCalorieTarget: 2200,
    favoriteRecipeIds: ['cherry_tomato_pasta', 'avocado_egg_toast', 'paneer_tikka_protein_bowl'],
    loggedMeals: [
      {
        id: 'lm-seed-1',
        recipeId: 'avocado_egg_toast',
        title: 'Avocado Egg Toast',
        mealtime: 'Breakfast',
        dateKey: todayKey,
        calories: 390,
        proteinG: 23,
        carbsG: 31,
        fatG: 19,
        loggedAt: today.toISOString(),
      },
    ],
    mealPlan: [
      { id: 'mp-1', recipeId: 'avocado_egg_toast', mealtime: 'Breakfast' },
      { id: 'mp-2', recipeId: 'spiced_chicken_brown_rice', mealtime: 'Lunch' },
      { id: 'mp-3', recipeId: 'cherry_tomato_pasta', mealtime: 'Dinner' },
      { id: 'mp-4', recipeId: 'banana_peanut_shake', mealtime: 'Snack' },
    ],
    groceries: [
      { id: 'gr-1', name: 'Multigrain sourdough toast', amount: '1 loaf', category: 'Breakfast', checked: false },
      { id: 'gr-2', name: 'Farm eggs', amount: '12 pcs', category: 'Breakfast', checked: true },
      { id: 'gr-3', name: 'Chicken breast / Low-fat paneer', amount: '500 g', category: 'Lunch', checked: false },
      { id: 'gr-4', name: 'Sweet cherry tomatoes', amount: '250 g', category: 'Dinner', checked: false },
      { id: 'gr-5', name: 'Rolled oats & whey protein', amount: '1 pack', category: 'Snack', checked: false },
    ],
  };
}

export function loadAppState(): AppState {
  const fallback = createInitialAppState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      profile: { ...fallback.profile, ...(parsed.profile ?? {}) },
      playerSettings: { ...fallback.playerSettings, ...(parsed.playerSettings ?? {}) },
      history: Array.isArray(parsed.history) ? parsed.history : fallback.history,
      weightLogs: Array.isArray(parsed.weightLogs) ? parsed.weightLogs : fallback.weightLogs,
      completedChallengeDays:
        parsed.completedChallengeDays && typeof parsed.completedChallengeDays === 'object'
          ? parsed.completedChallengeDays
          : fallback.completedChallengeDays,
      customRoutines: Array.isArray(parsed.customRoutines) ? parsed.customRoutines : [],
      dailyCalorieTarget:
        typeof parsed.dailyCalorieTarget === 'number'
          ? parsed.dailyCalorieTarget
          : fallback.dailyCalorieTarget,
      favoriteRecipeIds: Array.isArray(parsed.favoriteRecipeIds)
        ? parsed.favoriteRecipeIds
        : fallback.favoriteRecipeIds,
      loggedMeals: Array.isArray(parsed.loggedMeals)
        ? parsed.loggedMeals
        : fallback.loggedMeals,
      mealPlan: Array.isArray(parsed.mealPlan) ? parsed.mealPlan : fallback.mealPlan,
      groceries: Array.isArray(parsed.groceries) ? parsed.groceries : fallback.groceries,
    };
  } catch {
    return fallback;
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAppState(): AppState {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return createInitialAppState();
}

import { MEAL_DATABASE } from '../data/meals';
import { AppState, DietSettings, UserProfile } from '../types/fitpro';
import { pickDefaultMealsForSettings } from './fitproLogic';

const STORAGE_KEY = 'fitpro_app_state_v2';

export const DEFAULT_PROFILE: UserProfile = {
  onboardingCompleted: false,
  fullName: 'Aarav Mehta',
  username: 'aarav.moves',
  bio: 'Building steady daily habits — strength, mobility, and home-cooked Indian meals.',
  photoDataUrl: null,
  ageRange: '25_34',
  gender: 'Male',
  bodyType: 'fit',
  goal: 'stay_fit',
  heightCm: '172',
  weightKg: '68',
  fitnessExperience: 'Beginner',
  preferredLocation: 'home',
  availableEquipment: ['Bodyweight', 'Dumbbells', 'Mat'],
  preferredWorkoutTime: 'Morning (7:00 AM)',
  foodDislikes: '',
  language: 'English',
  units: 'Metric (kg / cm)',
  remindersEnabled: true,
  workoutReminderTime: '07:00',
  mealRemindersEnabled: true,
  hydrationRemindersEnabled: true,
  profilePrivate: true,
};

export const DEFAULT_DIET_SETTINGS: DietSettings = {
  setupCompleted: true,
  preference: 'vegetarian',
  budget: 'budget_friendly',
  availableAtHome: ['Atta (Wheat)', 'Dal', 'Rice', 'Curd', 'Peanuts', 'Seasonal Veg'],
  allergiesAndAvoid: '',
  mealTiming: {
    breakfast: '08:00',
    lunch: '13:00',
    snack: '17:00',
    dinner: '20:00',
  },
};

export function createInitialAppState(): AppState {
  return {
    profile: DEFAULT_PROFILE,
    dietSettings: DEFAULT_DIET_SETTINGS,
    selectedMealsBySlot: pickDefaultMealsForSettings(
      MEAL_DATABASE,
      DEFAULT_DIET_SETTINGS,
      DEFAULT_PROFILE.goal
    ),
    mealLogs: [],
    customFoods: [],
    groceryList: [
      { id: 'gr-1', name: 'Poha (Flattened Rice)', checked: false },
      { id: 'gr-2', name: 'Yellow Moong & Toor Dal', checked: false },
      { id: 'gr-3', name: 'Roasted Chana & Moong Sprouts', checked: false },
      { id: 'gr-4', name: 'Whole Wheat Atta & Fresh Curd', checked: false },
    ],
    workoutLogs: [],
    habitLogs: {},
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
      dietSettings: {
        ...fallback.dietSettings,
        ...(parsed.dietSettings ?? {}),
        mealTiming: {
          ...fallback.dietSettings.mealTiming,
          ...(parsed.dietSettings?.mealTiming ?? {}),
        },
      },
      selectedMealsBySlot: {
        ...fallback.selectedMealsBySlot,
        ...(parsed.selectedMealsBySlot ?? {}),
      },
      mealLogs: Array.isArray(parsed.mealLogs) ? parsed.mealLogs : [],
      customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
      groceryList: Array.isArray(parsed.groceryList) ? parsed.groceryList : fallback.groceryList,
      workoutLogs: Array.isArray(parsed.workoutLogs) ? parsed.workoutLogs : [],
      habitLogs: parsed.habitLogs && typeof parsed.habitLogs === 'object' ? parsed.habitLogs : {},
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
    // Ignore storage quota issues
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

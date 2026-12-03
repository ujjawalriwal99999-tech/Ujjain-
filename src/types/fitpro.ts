export type NavTab = 'home' | 'workout' | 'diet' | 'progress' | 'profile';

export type WorkoutMode = 'home' | 'gym';

export type CategoryId =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'abs'
  | 'cardio'
  | 'fullbody';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type EquipmentType =
  | 'Bodyweight'
  | 'Dumbbells'
  | 'Resistance Band'
  | 'Barbell'
  | 'Cable Machine'
  | 'Gym Machine'
  | 'Bench'
  | 'Pull-up Bar'
  | 'Mat';

export type PoseKey =
  | 'pushup'
  | 'wide_pushup'
  | 'incline_pushup'
  | 'decline_pushup'
  | 'knee_pushup'
  | 'archer_pushup'
  | 'bench_press'
  | 'barbell_bench_press'
  | 'incline_bench_press'
  | 'chest_fly'
  | 'cable_fly'
  | 'pec_deck'
  | 'chest_dips'
  | 'dumbbell_pullover'
  | 'lat_pulldown'
  | 'seated_row'
  | 'dumbbell_row'
  | 'barbell_row'
  | 't_bar_row'
  | 'face_pull'
  | 'back_extension'
  | 'deadlift'
  | 'superman'
  | 'pullup'
  | 'shoulder_press'
  | 'arnold_press'
  | 'lateral_raise'
  | 'front_raise'
  | 'reverse_fly'
  | 'upright_row'
  | 'bicep_curl'
  | 'hammer_curl'
  | 'concentration_curl'
  | 'preacher_curl'
  | 'ez_bar_curl'
  | 'cable_curl'
  | 'tricep_pushdown'
  | 'overhead_extension'
  | 'skull_crusher'
  | 'tricep_kickback'
  | 'close_grip_pushup'
  | 'bench_dip'
  | 'squat'
  | 'barbell_squat'
  | 'lunge'
  | 'goblet_squat'
  | 'leg_press'
  | 'leg_curl'
  | 'romanian_deadlift'
  | 'calf_raise'
  | 'glute_bridge'
  | 'plank'
  | 'crunch'
  | 'dead_bug'
  | 'bicycle_crunch'
  | 'hanging_leg_raise'
  | 'russian_twist'
  | 'jumping_jack'
  | 'marching'
  | 'high_knees'
  | 'brisk_walk'
  | 'jump_rope'
  | 'burpee'
  | 'mountain_climber';

export interface Exercise {
  id: string;
  name: string;
  category: CategoryId;
  modes: WorkoutMode[];
  targetMuscle: string;
  difficulty: DifficultyLevel;
  equipment: EquipmentType[];
  sets: number;
  repsLabel: string;
  repsCount: number;
  isTimed?: boolean;
  durationSeconds?: number;
  restSeconds: number;
  shortInstruction: string;
  steps: string[];
  safetyGuidance: string;
  easierAlternative: string;
  pose: PoseKey;
}

export interface WorkoutCategory {
  id: CategoryId;
  title: string;
  description: string;
  pose: PoseKey;
}

export interface WorkoutLog {
  id: string;
  title: string;
  category: CategoryId | 'custom';
  mode: WorkoutMode;
  completedAt: string; // ISO timestamp
  dateKey: string; // YYYY-MM-DD
  durationSeconds: number;
  exercisesCompleted: number;
  setsCompleted: number;
}

export type FoodPreference = 'vegetarian' | 'eggetarian' | 'non_vegetarian';
export type BudgetTier = 'budget_friendly' | 'moderate_budget' | 'flexible_budget';
export type MealSlot = 'breakfast' | 'lunch' | 'snack' | 'dinner';
export type MealPhotoCategory =
  | 'dal_chawal'
  | 'roti_sabzi'
  | 'poha_breakfast'
  | 'chana_snack'
  | 'thali';

export interface MealItem {
  id: string;
  name: string;
  slot: MealSlot;
  preference: FoodPreference[];
  budget: BudgetTier[];
  photoCategory: MealPhotoCategory;
  calories: number;
  ingredients: string[];
  prepSteps: string[];
  prepTimeMinutes: number;
  estimatedMacros: {
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    fiberGrams: number;
    note: string;
  };
  summary: string;
}

export interface DietSettings {
  setupCompleted: boolean;
  preference: FoodPreference;
  budget: BudgetTier;
  availableAtHome: string[];
  allergiesAndAvoid: string;
  mealTiming: {
    breakfast: string;
    lunch: string;
    snack: string;
    dinner: string;
  };
}

export interface MealLogEntry {
  dateKey: string;
  slot: MealSlot;
  mealId: string;
  mealName: string;
  completed: boolean;
  completedAt?: string;
}

export interface CustomFoodEntry {
  id: string;
  dateKey: string;
  slot: MealSlot;
  name: string;
  calories?: number;
  proteinGrams?: number;
  carbsGrams?: number;
  fatGrams?: number;
  portionDescription?: string;
  source?: 'manual' | 'photo_scan' | 'text_scan';
  notes?: string;
}

export interface AnalyzedFoodNutrition {
  foodName: string;
  portionDescription: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  itemsBreakdown: string[];
  nutritionNote: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  checked: boolean;
}

export interface DailyHabitLog {
  dateKey: string;
  hydrationGlasses: number; // target 8
  sleepHours: number; // target 7.5-8
  routineCompleted: boolean;
}

export type AgeRange = 'under_18' | '18_24' | '25_34' | '35_44' | '45_plus';
export type FitnessExperience = 'Beginner' | 'Intermediate' | 'Experienced';
export type FitnessGoal = 'lose_weight' | 'gain_weight' | 'stay_fit';
export type BodyType = 'weak_slim' | 'fit' | 'heavy';

export interface UserProfile {
  onboardingCompleted: boolean;
  fullName: string;
  username: string;
  bio: string;
  photoDataUrl: string | null;
  ageRange: AgeRange;
  gender: 'Male' | 'Female' | 'Non-binary' | 'Prefer not to say';
  bodyType: BodyType;
  goal: FitnessGoal;
  heightCm: string;
  weightKg: string;
  fitnessExperience: FitnessExperience;
  preferredLocation: WorkoutMode;
  availableEquipment: EquipmentType[];
  preferredWorkoutTime: string;
  foodDislikes: string;
  language: 'English' | 'Hindi (Roman)';
  units: 'Metric (kg / cm)' | 'Imperial (lb / ft)';
  remindersEnabled: boolean;
  workoutReminderTime: string;
  mealRemindersEnabled: boolean;
  hydrationRemindersEnabled: boolean;
  profilePrivate: boolean;
}

export interface AppState {
  profile: UserProfile;
  dietSettings: DietSettings;
  selectedMealsBySlot: Record<MealSlot, string>;
  mealLogs: MealLogEntry[];
  customFoods: CustomFoodEntry[];
  groceryList: GroceryItem[];
  workoutLogs: WorkoutLog[];
  habitLogs: Record<string, DailyHabitLog>;
}

export interface BoomNotification {
  id: string;
  title: string;
  subtitle: string;
  highlight: string;
}

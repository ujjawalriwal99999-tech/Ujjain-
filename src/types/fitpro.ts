export type NavTab = 'training' | 'discover' | 'diet' | 'report' | 'settings';

export type GenderChoice = 'Male' | 'Female';

export type FocusAreaId = 'Full Body' | 'Arm' | 'Chest' | 'Abs' | 'Leg';

export type MainGoalId = 'lose_weight' | 'build_muscle' | 'keep_fit';

export type MotivationId =
  | 'feel_confident'
  | 'release_stress'
  | 'improve_health'
  | 'boost_energy';

export type PushupLevel = 'beginner' | 'intermediate' | 'advanced';

export type DiscomfortArea = 'none' | 'knee' | 'lower_back' | 'shoulder';

export type ActivityLevelId =
  | 'sedentary'
  | 'lightly_active'
  | 'moderately_active'
  | 'very_active';

export type BodyFocusTab =
  | 'Abs'
  | 'Arm'
  | 'Forearm'
  | 'Chest'
  | 'Leg'
  | 'Butt'
  | 'Shoulder & Back';

export type DifficultyTier = 'Beginner' | 'Intermediate' | 'Advanced';

export type ExerciseFigurePose =
  | 'arm_circles'
  | 'dynamic_chest'
  | 'jumping_jacks'
  | 'punches'
  | 'chest_press_pulse'
  | 'knee_pushups'
  | 'box_pushups'
  | 'pushup_hold'
  | 'side_stretch_left'
  | 'side_stretch_right'
  | 'childs_pose'
  | 'plank'
  | 'crunches'
  | 'bicycle_crunch'
  | 'leg_raises'
  | 'russian_twist'
  | 'squats'
  | 'lunges'
  | 'pushups'
  | 'incline_pushups'
  | 'shoulder_taps'
  | 'tricep_dips'
  | 'bicep_curls'
  | 'cobra_stretch'
  | 'high_knees'
  | 'mountain_climber'
  | 'superman';

export type MuscleGroupKey =
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Chest'
  | 'Abs'
  | 'Back'
  | 'Legs'
  | 'Glutes'
  | 'Forearms'
  | 'Full Body';

export interface WorkoutExerciseItem {
  id: string;
  name: string;
  section: 'Warm Up' | 'Training' | 'Cool Down';
  mode: 'reps' | 'time';
  reps?: number;
  durationSeconds?: number;
  figurePose: ExerciseFigurePose;
  focusAreas: MuscleGroupKey[];
  instructions: string[];
  commonMistakes: { title: string; detail: string }[];
  breathingTips: string[];
  caloriesEstimate: number;
}

export interface WorkoutRoutine {
  id: string;
  title: string;
  subtitle?: string;
  durationMins: number;
  level: DifficultyTier;
  bodyFocus: BodyFocusTab | 'Full Body' | 'Stretch';
  goalTag?: MainGoalId;
  hasEquipment?: boolean;
  isWarmupOrStretch?: boolean;
  coverImage: string;
  exercises: WorkoutExerciseItem[];
}

export interface ChallengePlan {
  id: string;
  badge: string;
  title: string;
  description: string;
  totalDays: number;
  dailyTimeLabel: string;
  level: DifficultyTier;
  targetArea: string;
  equipmentLabel: string;
  gradientClass: string;
  coverImage: string;
  routineId: string;
}

export interface WeightLogEntry {
  id: string;
  dateKey: string;
  weightKg: number;
}

export interface WorkoutHistoryEntry {
  id: string;
  routineId: string;
  routineTitle: string;
  challengeId?: string;
  dayNumber?: number;
  completedAt: string;
  dateKey: string;
  durationSeconds: number;
  exercisesCompleted: number;
  caloriesBurned: number;
  feeling?: 'too_hard' | 'just_right' | 'too_easy';
}

export interface WorkoutPlayerSettings {
  musicEnabled: boolean;
  selectedTrackId: string;
  musicVolume: number;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  repsOrTimeMode: 'Reps' | 'Time';
  restSeconds: number;
  prepSeconds: number;
}

export interface UserSettingsProfile {
  onboardingCompleted: boolean;
  gender: GenderChoice;
  focusAreas: FocusAreaId[];
  mainGoal: MainGoalId;
  motivations: MotivationId[];
  pushupLevel: PushupLevel;
  discomforts: DiscomfortArea[];
  activityLevel: ActivityLevelId;
  weeklyGoalDays: number;
  firstDayOfWeek: 'SUNDAY' | 'MONDAY' | 'SATURDAY';
  weightKg: number;
  heightCm: number;
  weightUnit: 'kg' | 'lbs';
  heightUnit: 'cm' | 'ft';
  activeChallengeId: string;
  syncHealthConnect: boolean;
  language: 'Default' | 'Hinglish';
  remindersTime: string;
}

export type MealtimeType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export type DietGoalTag = 'High Protein' | 'Fat Loss' | 'Muscle Gain' | 'Balanced' | 'Quick';

export interface IngredientSwapOption {
  name: string;
  note: string;
  caloriesDelta: number;
  proteinDelta: number;
}

export interface DietIngredient {
  id: string;
  name: string;
  amount: string;
  calories: number;
  swaps?: IngredientSwapOption[];
}

export interface DietRecipe {
  id: string;
  title: string;
  mealtime: MealtimeType;
  goalTag: DietGoalTag;
  durationMins: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  rating: number;
  ratingCount: string;
  isVegetarian: boolean;
  coverImage?: string;
  dishStyle: 'pasta' | 'toast' | 'fish' | 'bowl' | 'salad' | 'wrap' | 'oats' | 'shake';
  accentGradient: string;
  cookware: string[];
  ingredients: DietIngredient[];
  instructions: string[];
}

export interface LoggedMealEntry {
  id: string;
  recipeId: string;
  title: string;
  mealtime: MealtimeType;
  dateKey: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  loggedAt: string;
}

export interface MealPlanEntry {
  id: string;
  recipeId: string;
  mealtime: MealtimeType;
}

export interface GroceryItem {
  id: string;
  name: string;
  amount: string;
  category: string;
  checked: boolean;
}

export interface AppState {
  profile: UserSettingsProfile;
  playerSettings: WorkoutPlayerSettings;
  history: WorkoutHistoryEntry[];
  weightLogs: WeightLogEntry[];
  completedChallengeDays: Record<string, number[]>;
  customRoutines: WorkoutRoutine[];
  dailyCalorieTarget: number;
  favoriteRecipeIds: string[];
  loggedMeals: LoggedMealEntry[];
  mealPlan: MealPlanEntry[];
  groceries: GroceryItem[];
}


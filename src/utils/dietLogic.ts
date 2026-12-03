import {
  DietGoalTag,
  DietRecipe,
  GroceryItem,
  LoggedMealEntry,
  MainGoalId,
  MealtimeType,
} from '../types/fitpro';

export type DietFilterChip =
  | 'All'
  | MealtimeType
  | 'High Protein'
  | 'Fat Loss'
  | 'Vegetarian';

export function filterDietRecipes(
  recipes: DietRecipe[],
  options: {
    query?: string;
    chip?: DietFilterChip;
    goalFilter?: DietGoalTag | 'All';
    favoritesOnly?: boolean;
    favoriteIds?: string[];
  }
): DietRecipe[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const chip = options.chip ?? 'All';
  const goalFilter = options.goalFilter ?? 'All';
  const favSet = new Set(options.favoriteIds ?? []);

  return recipes.filter((r) => {
    if (options.favoritesOnly && !favSet.has(r.id)) return false;

    if (
      chip === 'Breakfast' ||
      chip === 'Lunch' ||
      chip === 'Dinner' ||
      chip === 'Snack'
    ) {
      if (r.mealtime !== chip) return false;
    } else if (chip === 'High Protein' && r.proteinG < 22 && r.goalTag !== 'High Protein') {
      return false;
    } else if (chip === 'Fat Loss' && r.calories > 460 && r.goalTag !== 'Fat Loss') {
      return false;
    } else if (chip === 'Vegetarian' && !r.isVegetarian) {
      return false;
    }

    if (goalFilter !== 'All' && r.goalTag !== goalFilter) {
      return false;
    }

    if (q) {
      const hay = `${r.title} ${r.mealtime} ${r.goalTag} ${r.ingredients
        .map((i) => i.name)
        .join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

export interface DailyNutritionSummary {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  remainingCalories: number;
  percentOfTarget: number;
  mealsCount: number;
}

export function getDailyNutritionSummary(
  loggedMeals: LoggedMealEntry[],
  targetCalories: number,
  dateKey: string
): DailyNutritionSummary {
  const todayMeals = loggedMeals.filter((m) => m.dateKey === dateKey);
  const calories = Math.round(todayMeals.reduce((acc, m) => acc + (m.calories || 0), 0));
  const proteinG = Math.round(todayMeals.reduce((acc, m) => acc + (m.proteinG || 0), 0));
  const carbsG = Math.round(todayMeals.reduce((acc, m) => acc + (m.carbsG || 0), 0));
  const fatG = Math.round(todayMeals.reduce((acc, m) => acc + (m.fatG || 0), 0));
  const safeTarget = Math.max(1200, Math.round(targetCalories || 2200));
  const remainingCalories = Math.max(0, safeTarget - calories);
  const percentOfTarget = Math.min(100, Math.round((calories / safeTarget) * 100));

  return {
    calories,
    proteinG,
    carbsG,
    fatG,
    remainingCalories,
    percentOfTarget,
    mealsCount: todayMeals.length,
  };
}

export function computeRecommendedCalorieTarget(
  weightKg: number,
  heightCm: number,
  mainGoal: MainGoalId
): number {
  const w = Math.max(40, Math.min(180, weightKg || 68.5));
  const h = Math.max(130, Math.min(220, heightCm || 175));
  // Mifflin-St Jeor base estimate * light-moderate training activity (~1.42)
  const maintenance = Math.round((10 * w + 6.25 * h - 125) * 1.42);
  if (mainGoal === 'lose_weight') {
    return Math.max(1500, Math.round((maintenance - 400) / 50) * 50);
  }
  if (mainGoal === 'build_muscle') {
    return Math.min(3400, Math.round((maintenance + 250) / 50) * 50);
  }
  return Math.round(maintenance / 50) * 50;
}

export function mergeRecipeIngredientsIntoGroceries(
  current: GroceryItem[],
  recipe: DietRecipe
): GroceryItem[] {
  const existingNames = new Set(current.map((item) => item.name.trim().toLowerCase()));
  const additions: GroceryItem[] = [];

  recipe.ingredients.forEach((ing, idx) => {
    const normalized = ing.name.trim().toLowerCase();
    if (!existingNames.has(normalized)) {
      existingNames.add(normalized);
      additions.push({
        id: `gr-${recipe.id}-${idx}-${Date.now()}`,
        name: ing.name,
        amount: ing.amount,
        category: recipe.mealtime,
        checked: false,
      });
    }
  });

  return [...additions, ...current];
}

export function toggleGroceryItem(groceries: GroceryItem[], id: string): GroceryItem[] {
  return groceries.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g));
}

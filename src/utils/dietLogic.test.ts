import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRecommendedCalorieTarget,
  filterDietRecipes,
  getDailyNutritionSummary,
  mergeRecipeIngredientsIntoGroceries,
  toggleGroceryItem,
} from './dietLogic';
import { DietRecipe, GroceryItem, LoggedMealEntry } from '../types/fitpro';

const FIXTURE_RECIPES: DietRecipe[] = [
  {
    id: 'r1',
    title: 'Cherry Tomato Pasta',
    mealtime: 'Dinner',
    goalTag: 'Balanced',
    durationMins: 25,
    calories: 550,
    proteinG: 20,
    carbsG: 68,
    fatG: 18,
    fiberG: 6,
    rating: 4.5,
    ratingCount: '154',
    isVegetarian: true,
    dishStyle: 'pasta',
    accentGradient: 'from-[#E53935] to-[#B91C1C]',
    cookware: ['Skillet', 'Saucepan'],
    ingredients: [
      { id: 'i1', name: 'Whole wheat pasta', amount: '120g', calories: 220 },
      { id: 'i2', name: 'Cherry tomatoes', amount: '180g', calories: 35 },
    ],
    instructions: ['Boil pasta', 'Toss with garlic tomatoes'],
  },
  {
    id: 'r2',
    title: 'Avocado Egg Toast',
    mealtime: 'Breakfast',
    goalTag: 'High Protein',
    durationMins: 10,
    calories: 380,
    proteinG: 24,
    carbsG: 30,
    fatG: 19,
    fiberG: 7,
    rating: 4.8,
    ratingCount: '412',
    isVegetarian: true,
    dishStyle: 'toast',
    accentGradient: 'from-[#10B981] to-[#047857]',
    cookware: ['Toaster', 'Small pot'],
    ingredients: [
      { id: 'i3', name: 'Sourdough slice', amount: '2 slices', calories: 180 },
      { id: 'i4', name: 'Poached eggs', amount: '2 eggs', calories: 140 },
    ],
    instructions: ['Toast bread', 'Top with avocado and egg'],
  },
  {
    id: 'r3',
    title: 'Crispy Lemon Fish',
    mealtime: 'Lunch',
    goalTag: 'Fat Loss',
    durationMins: 25,
    calories: 410,
    proteinG: 42,
    carbsG: 16,
    fatG: 16,
    fiberG: 5,
    rating: 4.7,
    ratingCount: '298',
    isVegetarian: false,
    dishStyle: 'fish',
    accentGradient: 'from-[#F59E0B] to-[#D97706]',
    cookware: ['Non-stick pan'],
    ingredients: [
      { id: 'i5', name: 'White fish fillet', amount: '200g', calories: 230 },
    ],
    instructions: ['Sear fish', 'Serve with lemon green beans'],
  },
];

test('filterDietRecipes filters by query, mealtime, high protein, and favorites', () => {
  assert.equal(filterDietRecipes(FIXTURE_RECIPES, { chip: 'Breakfast' }).length, 1);
  assert.equal(filterDietRecipes(FIXTURE_RECIPES, { chip: 'High Protein' }).length, 2);
  assert.equal(filterDietRecipes(FIXTURE_RECIPES, { chip: 'Vegetarian' }).length, 2);
  assert.equal(filterDietRecipes(FIXTURE_RECIPES, { query: 'fish' })[0].id, 'r3');
  assert.equal(
    filterDietRecipes(FIXTURE_RECIPES, { favoritesOnly: true, favoriteIds: ['r1'] }).length,
    1
  );
});

test('getDailyNutritionSummary sums meals for target date and computes remaining kcal', () => {
  const meals: LoggedMealEntry[] = [
    {
      id: 'm1',
      recipeId: 'r2',
      title: 'Avocado Egg Toast',
      mealtime: 'Breakfast',
      dateKey: '2026-12-03',
      calories: 380,
      proteinG: 24,
      carbsG: 30,
      fatG: 19,
      loggedAt: '2026-12-03T08:00:00Z',
    },
    {
      id: 'm2',
      recipeId: 'r3',
      title: 'Crispy Lemon Fish',
      mealtime: 'Lunch',
      dateKey: '2026-12-03',
      calories: 410,
      proteinG: 42,
      carbsG: 16,
      fatG: 16,
      loggedAt: '2026-12-03T13:00:00Z',
    },
    {
      id: 'm3',
      recipeId: 'r1',
      title: 'Cherry Tomato Pasta',
      mealtime: 'Dinner',
      dateKey: '2026-12-02',
      calories: 550,
      proteinG: 20,
      carbsG: 68,
      fatG: 18,
      loggedAt: '2026-12-02T20:00:00Z',
    },
  ];

  const summary = getDailyNutritionSummary(meals, 2200, '2026-12-03');
  assert.equal(summary.calories, 790);
  assert.equal(summary.proteinG, 66);
  assert.equal(summary.remainingCalories, 1410);
  assert.equal(summary.mealsCount, 2);
});

test('computeRecommendedCalorieTarget responds to fitness goal', () => {
  const cut = computeRecommendedCalorieTarget(75, 178, 'lose_weight');
  const keep = computeRecommendedCalorieTarget(75, 178, 'keep_fit');
  const gain = computeRecommendedCalorieTarget(75, 178, 'build_muscle');
  assert.ok(cut < keep);
  assert.ok(keep < gain);
});

test('grocery list merges without duplicate names and toggles check state', () => {
  const initial: GroceryItem[] = [
    { id: 'g1', name: 'Cherry tomatoes', amount: '180g', category: 'Dinner', checked: false },
  ];
  const merged = mergeRecipeIngredientsIntoGroceries(initial, FIXTURE_RECIPES[0]);
  assert.equal(merged.length, 2);

  const toggled = toggleGroceryItem(merged, 'g1');
  assert.equal(toggled.find((g) => g.id === 'g1')?.checked, true);
});

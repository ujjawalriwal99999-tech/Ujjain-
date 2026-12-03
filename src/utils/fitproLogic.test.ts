import test from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES } from '../data/exercises';
import { MEAL_DATABASE } from '../data/meals';
import {
  buildMonthlyChartData,
  buildWeeklyChartData,
  calculateActivityStreak,
  calculateDailyNutritionIntake,
  calculateDailyProgress,
  calculateNutritionTargets,
  filterExercises,
  filterMealsForPlan,
  getRecommendedExercisesForProfile,
  getSafetyGuidanceForAge,
  validateProfileForm,
} from './fitproLogic';

test('filterExercises separates home and gym and delivers wide Chest & Back variety without pushup stacking', () => {
  const homeChest = filterExercises(EXERCISES, { mode: 'home', category: 'chest' });
  const gymChest = filterExercises(EXERCISES, { mode: 'gym', category: 'chest' });
  const homeBack = filterExercises(EXERCISES, { mode: 'home', category: 'back' });
  const gymBack = filterExercises(EXERCISES, { mode: 'gym', category: 'back' });

  assert.ok(homeChest.length >= 6, 'Home chest should have at least 6 distinct exercises');
  assert.ok(gymChest.length >= 7, 'Gym chest should have at least 7 distinct exercises');
  assert.ok(homeBack.length >= 4, 'Home back should have at least 4 distinct exercises');
  assert.ok(gymBack.length >= 6, 'Gym back should have at least 6 distinct exercises');

  // Verify two consecutive exercises in Home Chest are not identical pushup family
  assert.notEqual(
    homeChest[0].pose.includes('pushup') && homeChest[1].pose.includes('pushup'),
    true,
    'First two Home Chest exercises should vary movement patterns rather than repeating pushups'
  );

  assert.equal(homeChest.some((ex) => ex.id === 'chest-cable-fly'), false);
  assert.equal(gymChest.some((ex) => ex.id === 'chest-barbell-bench-press'), true);
});

test('calculateNutritionTargets computes realistic Mifflin-St Jeor calories & protein for gain vs loss', () => {
  const gain = calculateNutritionTargets({
    ageRange: '25_34',
    gender: 'Male',
    heightCm: '175',
    weightKg: '62',
    fitnessExperience: 'Intermediate',
    goal: 'gain_weight',
    bodyType: 'weak_slim',
  });
  const loss = calculateNutritionTargets({
    ageRange: '25_34',
    gender: 'Male',
    heightCm: '175',
    weightKg: '86',
    fitnessExperience: 'Beginner',
    goal: 'lose_weight',
    bodyType: 'heavy',
  });
  const youth = calculateNutritionTargets({
    ageRange: 'under_18',
    gender: 'Male',
    heightCm: '165',
    weightKg: '60',
    fitnessExperience: 'Beginner',
    goal: 'lose_weight',
    bodyType: 'heavy',
  });

  assert.ok(gain.targetCalories > gain.tdee, 'Gain weight should target surplus above TDEE');
  assert.ok(gain.targetProteinGrams >= 100);
  assert.ok(loss.targetCalories < loss.tdee, 'Lose weight should target deficit below TDEE');
  assert.equal(youth.isYouthProtected, true);
  assert.equal(youth.targetCalories, youth.tdee, 'Under-18 youth safety disables calorie restriction');
});

test('calculateDailyNutritionIntake aggregates logged meals and scanned/custom foods accurately', () => {
  const intake = calculateDailyNutritionIntake({
    selectedMealsBySlot: {
      breakfast: 'bf-poha',
      lunch: 'lu-dal-chawal',
      snack: 'sn-roasted-chana',
      dinner: 'dn-roti-sabzi',
    },
    mealLogs: [
      {
        dateKey: '2026-12-02',
        slot: 'lunch',
        mealId: 'lu-dal-chawal',
        mealName: 'Yellow Dal Tadka, Rice & Salad',
        completed: true,
      },
    ],
    customFoods: [
      {
        id: 'cf-1',
        dateKey: '2026-12-02',
        slot: 'snack',
        name: '250ml Toned Milk',
        calories: 150,
        proteinGrams: 8,
        carbsGrams: 12,
        fatGrams: 7,
        source: 'photo_scan',
      },
    ],
    mealDb: MEAL_DATABASE,
    todayKey: '2026-12-02',
  });

  assert.equal(intake.calories, 470 + 150);
  assert.equal(intake.proteinGrams, 18 + 8);
  assert.equal(intake.loggedItemsCount, 2);
});

test('getRecommendedExercisesForProfile adapts difficulty to Beginner vs Experienced', () => {
  const beginnerRecs = getRecommendedExercisesForProfile(EXERCISES, 'Beginner', 'home', 4);
  const expRecs = getRecommendedExercisesForProfile(EXERCISES, 'Experienced', 'gym', 4);

  assert.equal(beginnerRecs.length, 4);
  assert.ok(beginnerRecs.every((e) => e.difficulty === 'Beginner'));
  assert.equal(expRecs.length, 4);
  assert.ok(expRecs.some((e) => e.difficulty === 'Advanced' || e.difficulty === 'Intermediate'));
});

test('filterMealsForPlan respects food preference, budget tier, and allergies', () => {
  const vegBudget = filterMealsForPlan(MEAL_DATABASE, {
    preference: 'vegetarian',
    budget: 'budget_friendly',
    allergiesAndAvoid: 'peanut',
  });

  assert.ok(vegBudget.length > 0);
  assert.ok(vegBudget.every((m) => m.preference.includes('vegetarian')));
  assert.ok(vegBudget.every((m) => m.budget.includes('budget_friendly')));
  assert.equal(vegBudget.some((m) => m.id === 'bf-poha'), false);
});

test('calculateDailyProgress starts at 0% with no recorded activity and updates accurately', () => {
  const empty = calculateDailyProgress({
    workoutLogs: [],
    mealLogs: [],
    todayKey: '2026-12-02',
  });
  assert.equal(empty.percent, 0);

  const active = calculateDailyProgress({
    workoutLogs: [
      {
        id: 'w1',
        title: 'Chest',
        category: 'chest',
        mode: 'home',
        completedAt: '2026-12-02T08:00:00Z',
        dateKey: '2026-12-02',
        durationSeconds: 420,
        exercisesCompleted: 4,
        setsCompleted: 12,
      },
    ],
    mealLogs: [
      {
        dateKey: '2026-12-02',
        slot: 'breakfast',
        mealId: 'bf-upma',
        mealName: 'Suji Vegetable Upma',
        completed: true,
      },
      {
        dateKey: '2026-12-02',
        slot: 'lunch',
        mealId: 'lu-dal-chawal',
        mealName: 'Yellow Dal Tadka, Rice & Salad',
        completed: true,
      },
    ],
    habitLog: {
      dateKey: '2026-12-02',
      hydrationGlasses: 8,
      sleepHours: 8,
      routineCompleted: true,
    },
    todayKey: '2026-12-02',
  });
  assert.equal(active.percent, 80);
});

test('calculateActivityStreak & chart builders reflect logged workouts', () => {
  assert.equal(calculateActivityStreak([], [], '2026-12-02'), 0);
  const ref = new Date(2026, 11, 2);
  const weeklyWithLog = buildWeeklyChartData(
    [
      {
        id: 'w1',
        title: 'Chest',
        category: 'chest',
        mode: 'home',
        completedAt: '2026-12-02T08:00:00Z',
        dateKey: '2026-12-02',
        durationSeconds: 600,
        exercisesCompleted: 4,
        setsCompleted: 12,
      },
    ],
    ref
  );
  assert.equal(weeklyWithLog[6].workouts, 1);
  const monthly = buildMonthlyChartData([], ref);
  assert.equal(monthly.length, 4);
});

test('under_18 safety guidance and validateProfileForm', () => {
  const youth = getSafetyGuidanceForAge('under_18');
  assert.equal(youth.isYouth, true);
  const invalid = validateProfileForm({
    fullName: 'A',
    username: 'bad name!',
    heightCm: '40',
    weightKg: '400',
  });
  assert.ok(invalid.fullName && invalid.username && invalid.heightCm && invalid.weightKg);
});

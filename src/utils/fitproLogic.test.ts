import assert from 'node:assert/strict';
import test from 'node:test';
import { WorkoutExerciseItem, WorkoutHistoryEntry, WorkoutRoutine } from '../types/fitpro';
import {
  calculateBmi,
  calculateSessionCalories,
  cmToFtIn,
  filterWorkoutsByQueryAndChip,
  formatClock,
  ftInToCm,
  getDateKey,
  getMonthlyCalendarGrid,
  getWeeklyGoalProgress,
  getWorkoutTotals,
  groupExercisesBySection,
  kgToLbs,
  lbsToKg,
  recommendPlanFromOnboarding,
} from './fitproLogic';

const makeEx = (
  id: string,
  name: string,
  section: 'Warm Up' | 'Training' | 'Cool Down',
  caloriesEstimate: number
): WorkoutExerciseItem => ({
  id,
  name,
  section,
  mode: 'reps',
  reps: 12,
  figurePose: 'pushups',
  focusAreas: ['Chest'],
  instructions: ['Perform with control.'],
  commonMistakes: [],
  breathingTips: ['Breathe steadily.'],
  caloriesEstimate,
});

const FIXTURE_ROUTINES: WorkoutRoutine[] = [
  {
    id: 'full_body_shred_day1',
    title: 'DAY 1',
    subtitle: 'Full Body Shred',
    durationMins: 8,
    level: 'Beginner',
    bodyFocus: 'Full Body',
    coverImage: '',
    exercises: [
      makeEx('e1', 'Arm Circles', 'Warm Up', 6),
      makeEx('e2', 'Dynamic Chest', 'Warm Up', 5.5),
      makeEx('e3', 'Jumping Jacks', 'Warm Up', 9),
      makeEx('e4', 'Punches', 'Training', 8.5),
      makeEx('e5', 'Chest Press Pulse', 'Training', 6.2),
      makeEx('e6', 'Knee Push-ups', 'Training', 8),
      makeEx('e7', 'Box Push-ups', 'Training', 7.4),
      makeEx('e8', 'Modified Push-up Hold', 'Training', 7.8),
      makeEx('e9', 'Side Stretch Left', 'Cool Down', 3.2),
      makeEx('e10', 'Side Stretch Right', 'Cool Down', 3.2),
      makeEx('e11', "Child's Pose", 'Cool Down', 2.8),
    ],
  },
  {
    id: 'six_min_tabata',
    title: '6 Min Tabata',
    durationMins: 6,
    level: 'Intermediate',
    bodyFocus: 'Full Body',
    coverImage: '',
    exercises: [makeEx('t1', 'Mountain Climbers', 'Training', 10)],
  },
  {
    id: 'abs_intermediate',
    title: 'Abs Intermediate',
    durationMins: 22,
    level: 'Intermediate',
    bodyFocus: 'Abs',
    coverImage: '',
    exercises: [makeEx('a1', 'Crunches', 'Training', 7.5)],
  },
];

test('unit conversions between kg/lbs and cm/ft-in stay accurate', () => {
  const lbs = kgToLbs(70);
  assert.equal(lbs, 154.3);
  assert.equal(Math.round(lbsToKg(lbs)), 70);

  const ftIn = cmToFtIn(185);
  assert.equal(ftIn.feet, 6);
  assert.equal(ftIn.inches, 1);
  assert.equal(Math.round(ftInToCm(6, 1)), 185);
});

test('BMI calculation produces accurate categories and marker percentages', () => {
  const normal = calculateBmi(68, 175);
  assert.equal(normal.value, 22.2);
  assert.equal(normal.category, 'Healthy Weight');
  assert.ok(normal.markerPercent > 33 && normal.markerPercent < 55);

  const under = calculateBmi(52, 185);
  assert.equal(under.value, 15.2);
  assert.equal(under.category, 'Severely Underweight');
  assert.ok(under.markerPercent < 17);

  const obese = calculateBmi(110, 170);
  assert.equal(obese.category, 'Obese Class II');
});

test('onboarding plan recommendation routes user goal and push-up capacity accurately', () => {
  const sixPack = recommendPlanFromOnboarding({
    mainGoal: 'lose_weight',
    pushupLevel: 'intermediate',
    focusAreas: ['Abs'],
    weeklyGoalDays: 5,
  });
  assert.equal(sixPack.challengeId, 'six_pack_30');
  assert.equal(sixPack.level, 'Intermediate');
  assert.equal(sixPack.frequencyLabel, '5 days/week');

  const shred = recommendPlanFromOnboarding({
    mainGoal: 'keep_fit',
    pushupLevel: 'beginner',
    focusAreas: ['Full Body'],
    weeklyGoalDays: 4,
  });
  assert.equal(shred.challengeId, 'full_body_shred');
  assert.equal(shred.routineId, 'full_body_shred_day1');
});

test('weekly goal progress respects firstDayOfWeek and computes streak accurately', () => {
  const ref = new Date(2026, 2, 18); // Wednesday Mar 18, 2026
  const history: WorkoutHistoryEntry[] = [
    {
      id: 'h1',
      routineId: 'full_body_shred_day1',
      routineTitle: 'DAY 1',
      completedAt: new Date(2026, 2, 17).toISOString(),
      dateKey: getDateKey(new Date(2026, 2, 17)),
      durationSeconds: 480,
      exercisesCompleted: 11,
      caloriesBurned: 72,
    },
    {
      id: 'h2',
      routineId: 'full_body_shred_day1',
      routineTitle: 'DAY 2',
      completedAt: new Date(2026, 2, 18).toISOString(),
      dateKey: getDateKey(new Date(2026, 2, 18)),
      durationSeconds: 420,
      exercisesCompleted: 11,
      caloriesBurned: 65,
    },
  ];

  const progress = getWeeklyGoalProgress(history, 4, 'SUNDAY', ref);
  assert.equal(progress.weekDays.length, 7);
  assert.equal(progress.weekDays[0].shortLabel, 'Sun');
  assert.equal(progress.completedThisWeek, 2);
  assert.equal(progress.streakDays, 2);

  const totals = getWorkoutTotals(history);
  assert.equal(totals.workouts, 2);
  assert.equal(totals.kcal, 137);
  assert.equal(totals.minutes, 15);
});

test('workout filtering and grouping match Day 1 Full Body Shred structure', () => {
  const day1 = FIXTURE_ROUTINES[0];
  assert.equal(day1.exercises.length, 11);

  const grouped = groupExercisesBySection(day1.exercises);
  assert.equal(grouped.warmUp.length, 3);
  assert.equal(grouped.training.length, 5);
  assert.equal(grouped.coolDown.length, 3);

  const cals = calculateSessionCalories(day1.exercises, 11);
  assert.ok(cals > 50);

  const shortRoutines = filterWorkoutsByQueryAndChip(FIXTURE_ROUTINES, {
    chip: '<10 Mins',
  });
  assert.ok(shortRoutines.every((r) => r.durationMins < 10));

  const searchMatches = filterWorkoutsByQueryAndChip(FIXTURE_ROUTINES, {
    query: 'tabata',
  });
  assert.equal(searchMatches.length, 1);
  assert.equal(searchMatches[0].id, 'six_min_tabata');
});

test('clock formatting and monthly calendar grid produce deterministic outputs', () => {
  assert.equal(formatClock(95), '01:35');
  assert.equal(formatClock(0), '00:00');
  const grid = getMonthlyCalendarGrid(2026, 2, 'SUNDAY', new Date(2026, 2, 15));
  assert.equal(grid.length, 42);
  assert.equal(grid.filter((c) => c.isToday).length, 1);
});

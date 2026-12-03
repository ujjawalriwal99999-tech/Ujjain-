import { CategoryId, MealPhotoCategory, PoseKey } from '../types/fitpro';

export const BRAND_ASSETS = {
  logo: '/fitpro-logo.svg',
  goodMorningPoster: '/src/assets/images/good_morning_poster_1796275323838.jpg',
  chestPushupRed: '/src/assets/images/chest_pushup_red_1796275324334.jpg',
  benchPressRed: '/src/assets/images/bench_press_red_1796276780347.jpg',
  backWorkoutRed: '/src/assets/images/back_workout_red_1796275324480.jpg',
  bicepShoulderRed: '/src/assets/images/bicep_shoulder_red_1796276780665.jpg',
  legsSquatRed: '/src/assets/images/legs_squat_red_1796275324561.jpg',
  desiThaliMeal: '/src/assets/images/desi_thali_meal_1796275325120.jpg',
  dalChawalBowl: '/src/assets/images/dal_chawal_bowl_1796276778620.jpg',
  rotiSabziPlate: '/src/assets/images/roti_sabzi_plate_1796276778194.jpg',
  pohaBreakfastBowl: '/src/assets/images/poha_breakfast_bowl_1796276779293.jpg',
  roastedChanaSnack: '/src/assets/images/roasted_chana_snack_1796276778818.jpg',
};

export function getCategoryPosterUrl(category: CategoryId): string {
  switch (category) {
    case 'chest':
      return BRAND_ASSETS.benchPressRed;
    case 'back':
      return BRAND_ASSETS.backWorkoutRed;
    case 'shoulders':
    case 'biceps':
    case 'triceps':
      return BRAND_ASSETS.bicepShoulderRed;
    case 'legs':
    case 'cardio':
      return BRAND_ASSETS.legsSquatRed;
    case 'abs':
      return BRAND_ASSETS.chestPushupRed;
    case 'fullbody':
      return BRAND_ASSETS.goodMorningPoster;
  }
}

export function getExercisePhotoUrl(pose: PoseKey): string {
  switch (pose) {
    case 'bench_press':
    case 'barbell_bench_press':
    case 'incline_bench_press':
    case 'chest_fly':
    case 'cable_fly':
    case 'pec_deck':
    case 'dumbbell_pullover':
    case 'skull_crusher':
      return BRAND_ASSETS.benchPressRed;

    case 'pushup':
    case 'wide_pushup':
    case 'incline_pushup':
    case 'decline_pushup':
    case 'knee_pushup':
    case 'archer_pushup':
    case 'chest_dips':
    case 'close_grip_pushup':
    case 'bench_dip':
    case 'plank':
    case 'crunch':
    case 'dead_bug':
    case 'bicycle_crunch':
    case 'hanging_leg_raise':
    case 'russian_twist':
    case 'burpee':
    case 'mountain_climber':
      return BRAND_ASSETS.chestPushupRed;

    case 'lat_pulldown':
    case 'seated_row':
    case 'dumbbell_row':
    case 'barbell_row':
    case 't_bar_row':
    case 'face_pull':
    case 'back_extension':
    case 'deadlift':
    case 'superman':
    case 'pullup':
      return BRAND_ASSETS.backWorkoutRed;

    case 'shoulder_press':
    case 'arnold_press':
    case 'lateral_raise':
    case 'front_raise':
    case 'reverse_fly':
    case 'upright_row':
    case 'bicep_curl':
    case 'hammer_curl':
    case 'concentration_curl':
    case 'preacher_curl':
    case 'ez_bar_curl':
    case 'cable_curl':
    case 'tricep_pushdown':
    case 'overhead_extension':
    case 'tricep_kickback':
      return BRAND_ASSETS.bicepShoulderRed;

    case 'squat':
    case 'barbell_squat':
    case 'lunge':
    case 'goblet_squat':
    case 'leg_press':
    case 'leg_curl':
    case 'romanian_deadlift':
    case 'calf_raise':
    case 'glute_bridge':
    case 'jumping_jack':
    case 'marching':
    case 'high_knees':
    case 'brisk_walk':
    case 'jump_rope':
      return BRAND_ASSETS.legsSquatRed;
  }
}

export function getMealPhotoUrl(category: MealPhotoCategory): string {
  switch (category) {
    case 'dal_chawal':
      return BRAND_ASSETS.dalChawalBowl;
    case 'roti_sabzi':
      return BRAND_ASSETS.rotiSabziPlate;
    case 'poha_breakfast':
      return BRAND_ASSETS.pohaBreakfastBowl;
    case 'chana_snack':
      return BRAND_ASSETS.roastedChanaSnack;
    case 'thali':
      return BRAND_ASSETS.desiThaliMeal;
  }
}

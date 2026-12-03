import { ExerciseFigurePose } from '../types/fitpro';

import maleAthleteStanding from '../assets/images/male_athlete_standing_white_1796306174526.jpg';
import femaleAthleteStanding from '../assets/images/female_athlete_standing_white_1796306174099.jpg';
import shreddedTrainerBanner from '../assets/images/shredded_trainer_banner_1796306174348.jpg';
import absWorkoutDark from '../assets/images/abs_workout_dark_1796306177513.jpg';
import goalLoseWeightScale from '../assets/images/goal_lose_weight_scale_1796306176150.jpg';
import stretchingMorningFit from '../assets/images/stretching_morning_fit_1796306178835.jpg';

import benchPressRed from '../assets/images/bench_press_red_1796276780347.jpg';
import backWorkoutRed from '../assets/images/back_workout_red_1796275324480.jpg';
import bicepShoulderRed from '../assets/images/bicep_shoulder_red_1796276780665.jpg';
import chestPushupRed from '../assets/images/chest_pushup_red_1796275324334.jpg';
import legsSquatRed from '../assets/images/legs_squat_red_1796275324561.jpg';
import goodMorningPoster from '../assets/images/good_morning_poster_1796275323838.jpg';

import bannerDumbbellAthlete from '../assets/images/banner_dumbbell_athlete_1796307544744.jpg';
import bannerCalisthenicsAthlete from '../assets/images/banner_calisthenics_athlete_1796307544522.jpg';
import bannerCoupleActive from '../assets/images/banner_couple_active_1796307544742.jpg';
import demoPushupStudio from '../assets/images/demo_pushup_studio_1796307544788.jpg';
import demoJumpingJackStudio from '../assets/images/demo_jumping_jack_studio_1796307543906.jpg';
import demoCoreCrunchStudio from '../assets/images/demo_core_crunch_studio_1796307545727.jpg';
import demoSquatStudio from '../assets/images/demo_squat_studio_1796307570037.jpg';
import demoArmPunchesStudio from '../assets/images/demo_arm_punches_studio_1796307570373.jpg';
import demoStretchFloorStudio from '../assets/images/demo_stretch_floor_studio_1796307570304.jpg';
import trainerCoachAvatar from '../assets/images/trainer_coach_avatar_1796307570822.jpg';

import demoArmCirclesStudio from '../assets/images/demo_arm_circles_studio_1796309118911.jpg';
import demoPlankStudio from '../assets/images/demo_plank_studio_1796309119850.jpg';
import dietCherryTomatoPasta from '../assets/images/diet_cherry_tomato_pasta_1796309119671.jpg';
import dietAvocadoEggToast from '../assets/images/diet_avocado_egg_toast_1796309119469.jpg';
import dietCrispyLemonFish from '../assets/images/diet_crispy_lemon_fish_1796309120639.jpg';
import dietProteinRiceBowl from '../assets/images/diet_protein_rice_bowl_1796309121063.jpg';

export const APP_IMAGES = {
  maleAthleteStanding,
  femaleAthleteStanding,
  shreddedTrainerBanner,
  absWorkoutDark,
  goalLoseWeightScale,
  stretchingMorningFit,
  benchPressRed,
  backWorkoutRed,
  bicepShoulderRed,
  chestPushupRed,
  legsSquatRed,
  goodMorningPoster,
  bannerDumbbellAthlete,
  bannerCalisthenicsAthlete,
  bannerCoupleActive,
  demoPushupStudio,
  demoJumpingJackStudio,
  demoCoreCrunchStudio,
  demoSquatStudio,
  demoArmPunchesStudio,
  demoStretchFloorStudio,
  trainerCoachAvatar,
  demoArmCirclesStudio,
  demoPlankStudio,
  dietCherryTomatoPasta,
  dietAvocadoEggToast,
  dietCrispyLemonFish,
  dietProteinRiceBowl,
};

export const POSE_DEMO_IMAGES: Record<ExerciseFigurePose, string> = {
  arm_circles: demoArmCirclesStudio,
  dynamic_chest: demoArmCirclesStudio,
  jumping_jacks: demoJumpingJackStudio,
  punches: demoArmPunchesStudio,
  chest_press_pulse: demoArmCirclesStudio,
  knee_pushups: demoPushupStudio,
  box_pushups: demoPushupStudio,
  pushup_hold: demoPlankStudio,
  side_stretch_left: demoStretchFloorStudio,
  side_stretch_right: demoStretchFloorStudio,
  childs_pose: demoStretchFloorStudio,
  plank: demoPlankStudio,
  crunches: demoCoreCrunchStudio,
  bicycle_crunch: demoCoreCrunchStudio,
  leg_raises: demoCoreCrunchStudio,
  russian_twist: demoCoreCrunchStudio,
  squats: demoSquatStudio,
  lunges: legsSquatRed,
  pushups: demoPushupStudio,
  incline_pushups: chestPushupRed,
  shoulder_taps: demoPushupStudio,
  tricep_dips: demoStretchFloorStudio,
  bicep_curls: bicepShoulderRed,
  cobra_stretch: demoStretchFloorStudio,
  high_knees: demoJumpingJackStudio,
  mountain_climber: demoPlankStudio,
  superman: demoPlankStudio,
};

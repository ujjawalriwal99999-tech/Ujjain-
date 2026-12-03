export interface WorkoutTrack {
  id: string;
  title: string;
  mood: string;
  src: string;
}

export const WORKOUT_TRACKS: WorkoutTrack[] = [
  {
    id: 'ziddi-motivation',
    title: 'Ziddi Dil',
    mood: 'Motivational Gym Phonk',
    src: '/audio/ziddi-motivation.mp3',
  },
  {
    id: 'toote-khwab-lofi',
    title: 'Toote Khwab',
    mood: 'Dil Toota Lo-Fi',
    src: '/audio/toote-khwab-lofi.mp3',
  },
  {
    id: 'night-drive-reel',
    title: 'Night Drive',
    mood: 'Trending Reel Bass',
    src: '/audio/night-drive-reel.mp3',
  },
  {
    id: 'subah-focus',
    title: 'Subah Hustle',
    mood: 'Clean Focus Beat',
    src: '/audio/subah-focus.mp3',
  },
];

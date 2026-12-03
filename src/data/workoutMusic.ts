export interface WorkoutTrack {
  id: string;
  title: string;
  mood: string;
  src: string;
}

export const WORKOUT_TRACKS: WorkoutTrack[] = [
  {
    id: 'improve-bintu-pabra',
    title: 'Improve',
    mood: 'Bintu Pabra',
    src: '/audio/improve-bintu-pabra.mp3',
  },
  {
    id: 'discipline-hellblade',
    title: 'discipline',
    mood: 'HELLBLADE',
    src: '/audio/discipline-hellblade.mp3',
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
];

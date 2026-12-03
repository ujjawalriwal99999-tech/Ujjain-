import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Music,
  Pause,
  Play,
  SkipForward,
  Trophy,
  Upload,
  VolumeX,
  X,
} from 'lucide-react';
import { getExercisePhotoUrl } from '../data/mediaAssets';
import { WORKOUT_TRACKS, WorkoutTrack } from '../data/workoutMusic';
import { CategoryId, Exercise, WorkoutLog, WorkoutMode } from '../types/fitpro';
import { formatDuration, getDateKey } from '../utils/fitproLogic';

interface WorkoutPlayerProps {
  exercises: Exercise[];
  sessionTitle: string;
  category: CategoryId | 'custom';
  mode: WorkoutMode;
  onExit: () => void;
  onCompleteWorkout: (log: WorkoutLog) => void;
  onReturnHome: () => void;
}

type PlayerPhase = 'active' | 'rest' | 'completed';

const DEFAULT_REST_SECONDS = 15;

export const WorkoutPlayer: React.FC<WorkoutPlayerProps> = ({
  exercises,
  sessionTitle,
  category,
  mode,
  onExit,
  onCompleteWorkout,
  onReturnHome,
}) => {
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [phase, setPhase] = useState<PlayerPhase>('active');
  const [isPaused, setIsPaused] = useState(false);

  const currentExercise = exercises[exerciseIndex];

  const [exerciseSecondsLeft, setExerciseSecondsLeft] = useState<number>(
    currentExercise?.isTimed ? currentExercise.durationSeconds ?? 30 : 0
  );
  const [restSecondsLeft, setRestSecondsLeft] = useState(DEFAULT_REST_SECONDS);
  const [totalSetsCompleted, setTotalSetsCompleted] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const [recordedLog, setRecordedLog] = useState<WorkoutLog | null>(null);

  // Clean single-option Workout Music State (Active ONLY inside WorkoutPlayer)
  const [tracks, setTracks] = useState<WorkoutTrack[]>(WORKOUT_TRACKS);
  const [selectedTrackId, setSelectedTrackId] = useState<string>(WORKOUT_TRACKS[0].id);
  const [musicMenuOpen, setMusicMenuOpen] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const recordedOnceRef = useRef(false);

  const activeTrack = tracks.find((t) => t.id === selectedTrackId) ?? null;

  // Manage background workout music lifecycle (plays ONLY during active/rest exercise when not paused or muted)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const shouldPlay =
      selectedTrackId !== 'off' &&
      activeTrack !== null &&
      phase !== 'completed' &&
      !isPaused &&
      !exitConfirmOpen;

    if (!shouldPlay) {
      audio.pause();
      return;
    }

    audio.volume = phase === 'rest' ? 0.35 : 0.65;
    if (audio.src !== new URL(activeTrack.src, window.location.origin).href && !activeTrack.src.startsWith('blob:')) {
      audio.src = activeTrack.src;
    } else if (activeTrack.src.startsWith('blob:') && audio.src !== activeTrack.src) {
      audio.src = activeTrack.src;
    }
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore browser autoplay block prior to first click gesture
      });
    }
  }, [selectedTrackId, activeTrack, phase, isPaused, exitConfirmOpen]);

  // Cleanup audio on unmount
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  const handleUploadCustomSong = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    const customId = `custom-${Date.now()}`;
    const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 24) || 'My Song';
    const customTrack: WorkoutTrack = {
      id: customId,
      title: cleanName,
      mood: 'Your Audio',
      src: blobUrl,
    };
    setTracks((prev) => [customTrack, ...prev]);
    setSelectedTrackId(customId);
    setMusicMenuOpen(false);
  };

  // Sync timed exercise countdown cleanly when exercise changes
  useEffect(() => {
    if (phase === 'active' && currentExercise?.isTimed) {
      setExerciseSecondsLeft(currentExercise.durationSeconds ?? 30);
    }
  }, [exerciseIndex, phase, currentExercise]);

  // Total session timer (strictly decoupled from rest/timed intervals)
  useEffect(() => {
    if (phase === 'completed' || isPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, isPaused]);

  const finalizeWorkout = useCallback(
    (finalSets: number) => {
      if (recordedOnceRef.current) return;
      recordedOnceRef.current = true;
      const now = new Date();
      const log: WorkoutLog = {
        id: `wk-${now.getTime()}`,
        title: sessionTitle,
        category,
        mode,
        completedAt: now.toISOString(),
        dateKey: getDateKey(now),
        durationSeconds: Math.max(10, elapsedSeconds),
        exercisesCompleted: exercises.length,
        setsCompleted: finalSets,
      };
      setRecordedLog(log);
      setPhase('completed');
      onCompleteWorkout(log);
    },
    [sessionTitle, category, mode, elapsedSeconds, exercises.length, onCompleteWorkout]
  );

  // Move to next distinct exercise (no repetitive identical exercise loops)
  const handleContinue = useCallback(() => {
    if (!currentExercise) return;
    const nextSetsTotal = totalSetsCompleted + currentExercise.sets;
    setTotalSetsCompleted(nextSetsTotal);

    if (exerciseIndex >= exercises.length - 1) {
      finalizeWorkout(nextSetsTotal);
      return;
    }

    setRestSecondsLeft(currentExercise.restSeconds || DEFAULT_REST_SECONDS);
    setIsPaused(false);
    setPhase('rest');
  }, [currentExercise, totalSetsCompleted, exerciseIndex, exercises.length, finalizeWorkout]);

  const handleRestFinish = useCallback(() => {
    if (exerciseIndex < exercises.length - 1) {
      setExerciseIndex((idx) => idx + 1);
      setPhase('active');
    } else {
      finalizeWorkout(totalSetsCompleted);
    }
  }, [exerciseIndex, exercises.length, finalizeWorkout, totalSetsCompleted]);

  // Rock-solid 1Hz interval for timed exercises (NOT reset by elapsedSeconds re-renders!)
  useEffect(() => {
    if (phase !== 'active' || isPaused || !currentExercise?.isTimed) return;
    const id = window.setInterval(() => {
      setExerciseSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, isPaused, currentExercise?.id, currentExercise?.isTimed]);

  useEffect(() => {
    if (phase === 'active' && !isPaused && currentExercise?.isTimed && exerciseSecondsLeft === 0) {
      handleContinue();
    }
  }, [phase, isPaused, currentExercise?.isTimed, exerciseSecondsLeft, handleContinue]);

  // Rock-solid 1Hz interval for 15-second rest countdown (counts 15 -> 14 -> 13 -> ... -> 0 smoothly!)
  useEffect(() => {
    if (phase !== 'rest' || isPaused) return;
    const id = window.setInterval(() => {
      setRestSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, isPaused, exerciseIndex]);

  useEffect(() => {
    if (phase === 'rest' && !isPaused && restSecondsLeft === 0) {
      handleRestFinish();
    }
  }, [phase, isPaused, restSecondsLeft, handleRestFinish]);

  // Single clean Music Switcher control shared in Active & Rest headers
  const renderMusicControl = () => (
    <div className="relative">
      <button
        type="button"
        onClick={() => setMusicMenuOpen((open) => !open)}
        aria-label="Change workout music"
        className="min-h-[36px] px-3 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors max-w-[170px]"
      >
        {selectedTrackId === 'off' ? (
          <VolumeX className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Music className="w-3.5 h-3.5 shrink-0" />
        )}
        <span className="truncate">
          {selectedTrackId === 'off' ? 'Music Off' : activeTrack?.title ?? 'Music'}
        </span>
      </button>

      <input
        ref={audioInputRef}
        type="file"
        accept="audio/*"
        onChange={handleUploadCustomSong}
        className="sr-only"
        aria-label="Pick audio file from device"
      />

      {musicMenuOpen && (
        <div
          role="dialog"
          aria-label="Choose workout music"
          className="absolute right-0 top-11 z-50 w-64 rounded-2xl bg-white text-[#171717] shadow-xl border border-[#EEEEEE] p-2 space-y-1 text-left"
        >
          <p className="px-2.5 py-1 text-[11px] font-bold text-[#777777] uppercase tracking-wider">
            Workout Music
          </p>
          {tracks.map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => {
                setSelectedTrackId(track.id);
                setMusicMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between gap-2 ${
                selectedTrackId === track.id
                  ? 'bg-[#E53935] text-white font-bold'
                  : 'hover:bg-[#F7F7F8] text-[#171717]'
              }`}
            >
              <span className="truncate">{track.title}</span>
              <span
                className={`text-[10px] shrink-0 ${
                  selectedTrackId === track.id ? 'text-white/85' : 'text-[#777777]'
                }`}
              >
                {track.mood}
              </span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#E53935] font-semibold hover:bg-[#F7F7F8] inline-flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Pick Song from Phone</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedTrackId('off');
              setMusicMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
              selectedTrackId === 'off'
                ? 'bg-[#171717] text-white'
                : 'text-[#777777] hover:bg-[#F7F7F8]'
            }`}
          >
            <VolumeX className="w-3.5 h-3.5" />
            <span>Mute Music</span>
          </button>
        </div>
      )}
    </div>
  );

  const renderPhaseContent = () => {
    // COMPLETED SCREEN
    if (phase === 'completed' && recordedLog) {
      return (
        <div
          data-testid="workout-completed-screen"
          className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-6 overflow-y-auto"
        >
          <div className="w-full max-w-md text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-[#22A06B]/10 text-[#22A06B] flex items-center justify-center mx-auto">
            <Trophy className="w-10 h-10" />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#22A06B]">Session Recorded</p>
            <h1 className="font-athletic text-3xl font-extrabold text-[#171717]">
              Workout Completed!
            </h1>
            <p className="text-sm text-[#777777]">{recordedLog.title}</p>
          </div>

          <div className="bg-[#F7F7F8] rounded-3xl border border-[#EEEEEE] p-5 grid grid-cols-3 gap-3 text-center">
            <div>
              <span className="text-xs text-[#777777]">Exercises</span>
              <p className="font-athletic text-xl font-extrabold text-[#171717] tabular-nums mt-1">
                {recordedLog.exercisesCompleted}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#777777]">Duration</span>
              <p className="font-athletic text-xl font-extrabold text-[#171717] tabular-nums mt-1">
                {formatDuration(recordedLog.durationSeconds)}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#777777]">Sets</span>
              <p className="font-athletic text-xl font-extrabold text-[#171717] tabular-nums mt-1">
                {recordedLog.setsCompleted}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onExit}
              className="flex-1 min-h-[48px] bg-[#E53935] hover:bg-[#C62828] text-white font-semibold text-sm rounded-full transition-colors"
            >
              Finish
            </button>
            <button
              type="button"
              onClick={onReturnHome}
              className="flex-1 min-h-[48px] bg-[#F7F7F8] hover:bg-[#EEEEEE] text-[#171717] font-semibold text-sm rounded-full transition-colors"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

    // 15-SECOND SOLID RED REST TIMER SCREEN
    if (phase === 'rest') {
      const restTotal = currentExercise?.restSeconds || DEFAULT_REST_SECONDS;
      const progressPercent = restTotal > 0 ? (restSecondsLeft / restTotal) * 100 : 0;

      return (
        <div
          data-testid="rest-timer-screen"
          className="fixed inset-0 z-50 bg-[#E53935] text-white flex flex-col justify-between p-6 select-none"
        >
          <div className="max-w-md w-full mx-auto flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-white/90">Rest · 15s</span>
          <div className="flex items-center gap-2">
            {renderMusicControl()}
            <button
              type="button"
              onClick={handleRestFinish}
              className="min-h-[36px] px-3.5 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Skip Rest</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center text-center space-y-6">
          <div className="relative w-52 h-52 flex items-center justify-center">
            <svg className="w-52 h-52 -rotate-90" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="88"
                fill="none"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="8"
              />
              <circle
                cx="100"
                cy="100"
                r="88"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 88}
                strokeDashoffset={2 * Math.PI * 88 * (1 - progressPercent / 100)}
                className="transition-all duration-1000 ease-linear"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span
                data-testid="rest-countdown-value"
                className="font-athletic text-7xl font-extrabold tabular-nums leading-none"
              >
                {restSecondsLeft}
              </span>
              <span className="text-xs font-medium text-white/85 mt-2">seconds</span>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-white/80">Up Next</p>
            <p className="font-athletic text-xl font-bold">
              {exercises[exerciseIndex + 1]?.name ?? 'Finish'}
            </p>
          </div>
        </div>

        <div className="max-w-md w-full mx-auto flex items-center justify-center pb-4">
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="min-h-[48px] px-7 rounded-full bg-white text-[#E53935] hover:bg-white/95 font-bold text-sm inline-flex items-center gap-2 transition-colors"
          >
            {isPaused ? (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

    if (!currentExercise) return null;

    // ACTIVE WORKOUT PLAYER — Solid Red Background, White Text, Single Music Option, Small 'X' Close, Reps/Timer, Continue
    return (
      <div
        data-testid="workout-player-screen"
        className="fixed inset-0 z-50 bg-[#E53935] text-white flex flex-col justify-between overflow-y-auto"
      >

      {/* Minimal Header with Single Music Selector + Small 'X' Close Button */}
      <header className="max-w-xl w-full mx-auto px-5 pt-5 pb-2 flex items-center justify-between gap-3">
        <div className="text-left min-w-0">
          <p className="text-xs font-bold text-white tabular-nums">
            Exercise {exerciseIndex + 1} of {exercises.length}
          </p>
          <p className="text-xs text-white/80 tabular-nums">
            Target: {currentExercise.sets} Sets · {currentExercise.targetMuscle.split(',')[0]}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {renderMusicControl()}
          <button
            type="button"
            onClick={() => setExitConfirmOpen(true)}
            aria-label="Exit Workout"
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Progress Strip */}
      <div className="max-w-xl w-full mx-auto px-5">
        <div className="h-1.5 bg-white/25 rounded-full overflow-hidden">
          <div
            className="h-full bg-white transition-all duration-300"
            style={{
              width: `${((exerciseIndex + 1) / exercises.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Main Center Stage on Solid Red Background */}
      <main className="max-w-xl w-full mx-auto px-5 py-6 flex-1 flex flex-col items-center justify-center text-center space-y-5">
        <div className="w-full max-w-[340px] aspect-[4/3] rounded-3xl overflow-hidden bg-[#E53935] shadow-sm">
          <img
            src={getExercisePhotoUrl(currentExercise.pose)}
            alt={`${currentExercise.name} demonstration`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-2 max-w-md">
          <h1
            data-testid="player-exercise-name"
            className="font-athletic text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
          >
            {currentExercise.name}
          </h1>

          {currentExercise.isTimed ? (
            <div className="space-y-1">
              <p
                data-testid="timed-exercise-countdown"
                className="font-athletic text-5xl font-extrabold text-white tabular-nums"
              >
                {exerciseSecondsLeft}s
              </p>
              <p className="text-xs text-white/85">
                Auto-advances to 15s rest when timer ends
              </p>
            </div>
          ) : (
            <p className="font-athletic text-3xl font-extrabold text-white tabular-nums">
              {currentExercise.sets} × {currentExercise.repsLabel}
            </p>
          )}
        </div>
      </main>

      {/* Single Clean Continue Button (plus Pause when timed) */}
      <footer className="max-w-xl w-full mx-auto px-5 pb-7 pt-3 flex items-center gap-3">
        {currentExercise.isTimed && (
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="min-h-[50px] px-5 rounded-full bg-white/20 hover:bg-white/30 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4" />}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleContinue}
          className="flex-1 min-h-[50px] rounded-full bg-white hover:bg-white/95 text-[#E53935] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
        >
          <span>
            {exerciseIndex === exercises.length - 1 ? 'Complete Workout' : 'Continue'}
          </span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </footer>

      {/* Exit Confirmation Modal */}
      {exitConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Exit workout confirmation"
          className="fixed inset-0 z-60 bg-black/55 flex items-center justify-center p-5"
        >
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-xl text-[#171717]">
            <h2 className="font-display text-lg font-bold">Exit current workout?</h2>
            <p className="text-sm text-[#777777]">
              Workouts are only saved once completed. Exiting now discards this session.
            </p>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setExitConfirmOpen(false)}
                className="flex-1 min-h-[44px] rounded-full bg-[#F7F7F8] text-[#171717] text-sm font-semibold"
              >
                Keep Going
              </button>
              <button
                type="button"
                onClick={onExit}
                className="flex-1 min-h-[44px] rounded-full bg-[#E53935] text-white text-sm font-semibold"
              >
                Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    );
  };

  return (
    <>
      <audio ref={audioRef} loop preload="auto" />
      {renderPhaseContent()}
    </>
  );
};

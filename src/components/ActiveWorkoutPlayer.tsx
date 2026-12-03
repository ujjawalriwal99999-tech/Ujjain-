import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sliders,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { WORKOUT_TRACKS } from '../data/workoutMusic';
import {
  WorkoutExerciseItem,
  WorkoutHistoryEntry,
  WorkoutPlayerSettings,
  WorkoutRoutine,
} from '../types/fitpro';
import {
  calculateBmi,
  calculateSessionCalories,
  formatClock,
  getDateKey,
} from '../utils/fitproLogic';
import { ExerciseAnimatedFigure } from './ExerciseAnimatedFigure';
import { MuscleAnatomyDiagram } from './MuscleAnatomyDiagram';

interface ActiveWorkoutPlayerProps {
  routine: WorkoutRoutine;
  exercises: WorkoutExerciseItem[];
  challengeId?: string;
  dayNumber?: number;
  playerSettings: WorkoutPlayerSettings;
  weightKg: number;
  heightCm: number;
  onUpdatePlayerSettings: (next: WorkoutPlayerSettings) => void;
  onUpdateWeight: (nextWeightKg: number) => void;
  onExit: () => void;
  onComplete: (entry: WorkoutHistoryEntry) => void;
}

type PlayerPhase = 'prep' | 'countdown' | 'active' | 'rest' | 'complete';

export const ActiveWorkoutPlayer: React.FC<ActiveWorkoutPlayerProps> = ({
  routine,
  exercises,
  challengeId,
  dayNumber,
  playerSettings,
  weightKg,
  heightCm,
  onUpdatePlayerSettings,
  onUpdateWeight,
  onExit,
  onComplete,
}) => {
  const [phase, setPhase] = useState<PlayerPhase>('prep');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(playerSettings.prepSeconds || 15);
  const [countdownNum, setCountdownNum] = useState<number>(3);
  const [paused, setPaused] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const [showMusicSheet, setShowMusicSheet] = useState<boolean>(false);
  const [showSettingsSheet, setShowSettingsSheet] = useState<boolean>(false);
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);
  const [guideTab, setGuideTab] = useState<'Video' | 'Muscle' | 'How to do'>('Video');

  const [feeling, setFeeling] = useState<'too_hard' | 'just_right' | 'too_easy'>('just_right');
  const [editableWeight, setEditableWeight] = useState<number>(weightKg);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentEx = exercises[currentIdx] ?? exercises[0];
  const nextEx = exercises[currentIdx + 1];

  const activeTrack =
    WORKOUT_TRACKS.find((t) => t.id === playerSettings.selectedTrackId) ?? WORKOUT_TRACKS[0];

  // Persistent Audio Sync across Prep, Active, and Rest without restarting mid-workout
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = playerSettings.musicVolume ?? 0.7;

    if (!playerSettings.musicEnabled || phase === 'complete') {
      audio.pause();
      return;
    }

    if (audio.getAttribute('data-track') !== activeTrack.src) {
      audio.src = activeTrack.src;
      audio.setAttribute('data-track', activeTrack.src);
    }

    if (!paused) {
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Safe browser autoplay fallback until user interacts
        });
      }
    } else {
      audio.pause();
    }
  }, [
    playerSettings.musicEnabled,
    playerSettings.musicVolume,
    activeTrack.src,
    paused,
    phase,
  ]);

  const speakPrompt = (text: string) => {
    if (!playerSettings.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.05;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on headless browsers
    }
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
    };
  }, []);

  // Announce transitions via voice coach
  useEffect(() => {
    if (phase === 'prep' && currentEx) {
      const target =
        currentEx.mode === 'reps'
          ? `${currentEx.reps ?? 12} reps`
          : `${currentEx.durationSeconds ?? 30} seconds`;
      speakPrompt(`Ready to go! First exercise: ${currentEx.name}, ${target}.`);
    } else if (phase === 'rest' && nextEx) {
      speakPrompt(`Rest for ${playerSettings.restSeconds} seconds. Next up: ${nextEx.name}.`);
    } else if (phase === 'complete') {
      speakPrompt('Congratulations! Workout complete.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentIdx]);

  // Track total elapsed active workout time
  useEffect(() => {
    if (paused || phase === 'complete') return;
    const t = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [paused, phase]);

  // Main phase timer loop (prep, countdown, timed active, rest)
  useEffect(() => {
    if (paused || showGuideModal || phase === 'complete') return;

    if (phase === 'countdown') {
      const id = window.setTimeout(() => {
        if (countdownNum > 1) {
          setCountdownNum((c) => c - 1);
        } else {
          setPhase('active');
          setSecondsLeft(currentEx.durationSeconds ?? 30);
        }
      }, 900);
      return () => window.clearTimeout(id);
    }

    const isTimedActive =
      phase === 'active' &&
      (currentEx.mode === 'time' || playerSettings.repsOrTimeMode === 'Time');

    if (phase === 'prep' || phase === 'rest' || isTimedActive) {
      const id = window.setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(id);
            if (phase === 'prep') {
              setCountdownNum(3);
              setPhase('countdown');
            } else if (phase === 'rest') {
              const upcoming = currentIdx + 1;
              if (upcoming >= exercises.length) {
                setPhase('complete');
              } else {
                setCurrentIdx(upcoming);
                setPhase('active');
                setSecondsLeft(exercises[upcoming]?.durationSeconds ?? 30);
              }
            } else if (isTimedActive) {
              handleFinishExercise();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => window.clearInterval(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, paused, showGuideModal, countdownNum, currentIdx, playerSettings.repsOrTimeMode]);

  const handleFinishExercise = () => {
    if (currentIdx >= exercises.length - 1) {
      setPhase('complete');
      return;
    }
    setSecondsLeft(playerSettings.restSeconds || 15);
    setPhase('rest');
  };

  const handleSkipPrep = () => {
    setCountdownNum(3);
    setPhase('countdown');
  };

  const handlePreviousExercise = () => {
    if (currentIdx <= 0) return;
    const prevIdx = currentIdx - 1;
    setCurrentIdx(prevIdx);
    setPhase('active');
    setSecondsLeft(exercises[prevIdx]?.durationSeconds ?? 30);
  };

  const handleSaveAndFinish = () => {
    if (editableWeight !== weightKg) {
      onUpdateWeight(editableWeight);
    }
    const caloriesBurned = calculateSessionCalories(exercises, exercises.length);
    onComplete({
      id: `wh-${Date.now()}`,
      routineId: routine.id,
      routineTitle: routine.subtitle || routine.title,
      challengeId,
      dayNumber,
      completedAt: new Date().toISOString(),
      dateKey: getDateKey(),
      durationSeconds: Math.max(60, elapsedSeconds),
      exercisesCompleted: exercises.length,
      caloriesBurned,
      feeling,
    });
  };

  const changeTrack = (dir: -1 | 1) => {
    const idx = WORKOUT_TRACKS.findIndex((t) => t.id === activeTrack.id);
    const nextIdx = (idx + dir + WORKOUT_TRACKS.length) % WORKOUT_TRACKS.length;
    onUpdatePlayerSettings({
      ...playerSettings,
      musicEnabled: true,
      selectedTrackId: WORKOUT_TRACKS[nextIdx].id,
    });
  };

  const totalEstimatedKcal = calculateSessionCalories(exercises, exercises.length);
  const bmi = calculateBmi(editableWeight, heightCm);

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col max-w-md mx-auto shadow-2xl overflow-hidden">
      {/* Persistent Audio Element mounted outside conditional phases */}
      <audio ref={audioRef} loop preload="auto" />

      {/* PREP PHASE (READY TO GO!) */}
      {phase === 'prep' && currentEx && (
        <div className="flex-1 flex flex-col justify-between px-5 pt-4 pb-8 bg-white">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onExit}
              aria-label="Exit workout"
              className="w-10 h-10 rounded-full bg-[#F5F6FA] flex items-center justify-center text-[#111827]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowMusicSheet(true)}
                aria-label="Open music selector"
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  playerSettings.musicEnabled
                    ? 'bg-[#FEF2F2] text-[#E53935]'
                    : 'bg-[#F5F6FA] text-[#6B7280]'
                }`}
              >
                <Music className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowSettingsSheet(true)}
                aria-label="Workout settings"
                className="w-10 h-10 rounded-full bg-[#F5F6FA] text-[#111827] flex items-center justify-center"
              >
                <Sliders className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-[#EAECEF] overflow-hidden h-60 my-3">
            <ExerciseAnimatedFigure pose={currentEx.figurePose} paused={paused} />
          </div>

          <div className="text-center space-y-1.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#E53935] font-athletic uppercase">
              READY TO GO!
            </h1>
            <div className="flex items-center justify-center gap-2">
              <p className="text-lg font-extrabold text-[#111827]">{currentEx.name}</p>
              <button
                type="button"
                onClick={() => {
                  setGuideTab('Video');
                  setShowGuideModal(true);
                }}
                aria-label="Open exercise guide"
                className="text-[#9CA3AF] hover:text-[#E53935]"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs font-semibold text-[#6B7280]">
              {currentEx.mode === 'reps'
                ? `${currentEx.reps ?? 12} Reps`
                : formatClock(currentEx.durationSeconds ?? 30)}
            </p>
          </div>

          {/* Circular 15s Countdown + Skip */}
          <div className="flex items-center justify-center gap-6 pt-3">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112">
                <circle cx="56" cy="56" r="46" fill="none" stroke="#F3F4F6" strokeWidth="8" />
                <circle
                  cx="56"
                  cy="56"
                  r="46"
                  fill="none"
                  stroke="#E53935"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 46}
                  strokeDashoffset={
                    2 *
                    Math.PI *
                    46 *
                    (1 - secondsLeft / Math.max(1, playerSettings.prepSeconds || 15))
                  }
                  className="transition-all duration-300"
                />
              </svg>
              <span className="absolute text-3xl font-extrabold text-[#111827] tabular-nums">
                {secondsLeft}
              </span>
            </div>

            <button
              type="button"
              onClick={handleSkipPrep}
              aria-label="Skip countdown"
              className="inline-flex items-center gap-1 rounded-full bg-[#F5F6FA] hover:bg-[#EAECEF] px-5 py-3 font-extrabold text-sm text-[#111827]"
            >
              Skip <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 3 - 2 - 1 COUNTDOWN PHASE */}
      {phase === 'countdown' && (
        <div className="flex-1 flex flex-col items-center justify-center bg-[#E53935] text-white">
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] opacity-85 mb-3">
            GET SET
          </p>
          <span className="text-8xl font-extrabold tabular-nums font-athletic animate-pulse">
            {countdownNum}
          </span>
        </div>
      )}

      {/* ACTIVE EXERCISE PHASE */}
      {phase === 'active' && currentEx && (
        <div className="flex-1 flex flex-col justify-between px-5 pt-4 pb-6 bg-white">
          {/* Segmented Progress Bar + Controls */}
          <div>
            <div className="flex gap-1 mb-3">
              {exercises.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    i < currentIdx
                      ? 'bg-[#22A06B]'
                      : i === currentIdx
                        ? 'bg-[#E53935]'
                        : 'bg-[#E5E7EB]'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={onExit}
                aria-label="Close workout"
                className="w-10 h-10 rounded-full bg-[#F5F6FA] flex items-center justify-center text-[#111827]"
              >
                <X className="w-5 h-5" />
              </button>

              <span className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280] tabular-nums">
                {currentIdx + 1} / {exercises.length}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowMusicSheet(true)}
                  aria-label="Music controls"
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    playerSettings.musicEnabled
                      ? 'bg-[#FEF2F2] text-[#E53935]'
                      : 'bg-[#F5F6FA] text-[#6B7280]'
                  }`}
                >
                  <Music className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowSettingsSheet(true)}
                  aria-label="Workout settings"
                  className="w-9 h-9 rounded-full bg-[#F5F6FA] text-[#111827] flex items-center justify-center"
                >
                  <Sliders className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Animated Athlete Stage */}
          <div className="relative rounded-3xl border border-[#EAECEF] overflow-hidden h-64 my-2">
            <ExerciseAnimatedFigure pose={currentEx.figurePose} paused={paused} />
            <button
              type="button"
              onClick={() => {
                setGuideTab('Video');
                setShowGuideModal(true);
              }}
              aria-label="Exercise form guide"
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 border border-[#EAECEF] flex items-center justify-center text-[#111827] shadow-sm"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>

          {/* Exercise Title & Reps / Timed Display */}
          <div className="text-center space-y-2">
            <p className="text-base font-extrabold uppercase tracking-wide text-[#111827]">
              {currentEx.name}
            </p>

            {currentEx.mode === 'reps' && playerSettings.repsOrTimeMode === 'Reps' ? (
              <>
                <p className="text-6xl font-extrabold text-[#111827] tabular-nums font-athletic">
                  ×{currentEx.reps ?? 12}
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleFinishExercise}
                    className="w-full h-14 rounded-full bg-[#E53935] hover:bg-[#C62828] text-white font-extrabold text-base tracking-wide shadow-lg shadow-[#E53935]/25 flex items-center justify-center gap-2 active:scale-[0.98] transition"
                  >
                    <Check className="w-5 h-5 stroke-[3]" />
                    DONE
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-6xl font-extrabold text-[#111827] tabular-nums font-athletic">
                  {formatClock(secondsLeft)}
                </p>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    className="flex-1 h-14 rounded-full bg-[#111827] text-white font-extrabold text-sm flex items-center justify-center gap-2"
                  >
                    {paused ? <Play className="w-4 h-4 fill-white" /> : <Pause className="w-4 h-4" />}
                    {paused ? 'RESUME' : 'PAUSE'}
                  </button>
                  <button
                    type="button"
                    onClick={handleFinishExercise}
                    className="w-24 h-14 rounded-full bg-[#E53935] text-white font-extrabold text-sm flex items-center justify-center"
                  >
                    DONE
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Bottom Previous / Skip Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-[#EAECEF]">
            <button
              type="button"
              onClick={handlePreviousExercise}
              disabled={currentIdx === 0}
              className="inline-flex items-center gap-1 text-sm font-bold text-[#6B7280] disabled:opacity-35 px-3 py-2"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>

            <span className="text-[11px] font-semibold text-[#9CA3AF] truncate max-w-[140px]">
              {playerSettings.musicEnabled ? `♪ ${activeTrack.title}` : 'Music Muted'}
            </span>

            <button
              type="button"
              onClick={handleFinishExercise}
              className="inline-flex items-center gap-1 text-sm font-bold text-[#111827] px-3 py-2"
            >
              Skip <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* SOLID RED REST PHASE (Replaces Blue Rest Screen from Video) */}
      {phase === 'rest' && (
        <div className="flex-1 flex flex-col justify-between bg-gradient-to-b from-[#E53935] to-[#C62828] text-white px-5 pt-5 pb-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onExit}
              aria-label="Exit workout"
              className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setShowMusicSheet(true)}
              aria-label="Music drawer"
              className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
            >
              <Music className="w-4 h-4" />
            </button>
          </div>

          <div className="text-center space-y-4 my-auto py-4">
            <p className="text-sm font-extrabold uppercase tracking-[0.25em] text-white/85">
              REST
            </p>
            <p className="text-6xl font-extrabold tabular-nums font-athletic">
              {formatClock(secondsLeft)}
            </p>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSecondsLeft((s) => s + 20)}
                className="rounded-full bg-white/20 hover:bg-white/30 px-5 py-2.5 text-sm font-extrabold transition"
              >
                +20s
              </button>
              <button
                type="button"
                onClick={() => {
                  const upcoming = currentIdx + 1;
                  if (upcoming >= exercises.length) {
                    setPhase('complete');
                  } else {
                    setCurrentIdx(upcoming);
                    setPhase('active');
                    setSecondsLeft(exercises[upcoming]?.durationSeconds ?? 30);
                  }
                }}
                className="rounded-full bg-white text-[#E53935] px-7 py-2.5 text-sm font-extrabold shadow-md active:scale-95 transition"
              >
                Skip
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowSettingsSheet(true)}
              className="text-xs font-bold text-white/80 underline underline-offset-4"
            >
              Edit Rest Time ({playerSettings.restSeconds}s)
            </button>
          </div>

          {/* Next Exercise Card */}
          {nextEx && (
            <div className="rounded-3xl bg-white text-[#111827] p-3.5 shadow-xl flex items-center gap-3.5">
              <ExerciseAnimatedFigure pose={nextEx.figurePose} compact />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#E53935]">
                  NEXT {currentIdx + 2}/{exercises.length}
                </p>
                <p className="font-extrabold text-base truncate">{nextEx.name}</p>
                <p className="text-xs font-semibold text-[#6B7280]">
                  {nextEx.mode === 'reps'
                    ? `×${nextEx.reps ?? 12}`
                    : formatClock(nextEx.durationSeconds ?? 30)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setGuideTab('Video');
                  setShowGuideModal(true);
                }}
                aria-label="Preview next exercise"
                className="w-9 h-9 rounded-full bg-[#F5F6FA] flex items-center justify-center text-[#6B7280]"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* WORKOUT COMPLETE CELEBRATION SCREEN */}
      {phase === 'complete' && (
        <div className="flex-1 overflow-y-auto bg-white px-5 pt-8 pb-8 flex flex-col justify-between fitpro-sheet-up">
          <div>
            <div className="rounded-3xl bg-gradient-to-br from-[#E53935] to-[#B71C1C] text-white p-6 text-center shadow-xl shadow-[#E53935]/20">
              <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
                <Trophy className="w-7 h-7 text-white" />
              </div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-white/80">
                {routine.title} COMPLETED
              </p>
              <h1 className="text-3xl font-extrabold mt-1 font-athletic uppercase">
                WORKOUT COMPLETE!
              </h1>

              <div className="mt-5 grid grid-cols-3 gap-2 pt-4 border-t border-white/20">
                <div>
                  <p className="text-2xl font-extrabold tabular-nums">{exercises.length}</p>
                  <p className="text-[11px] text-white/80 font-semibold">Exercises</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold tabular-nums">{totalEstimatedKcal}</p>
                  <p className="text-[11px] text-white/80 font-semibold">Calorie</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold tabular-nums">{formatClock(elapsedSeconds)}</p>
                  <p className="text-[11px] text-white/80 font-semibold">Time</p>
                </div>
              </div>
            </div>

            {/* How Do You Feel Selector */}
            <div className="mt-5 rounded-3xl bg-[#F5F6FA] p-4 border border-[#EAECEF]">
              <p className="text-sm font-extrabold text-[#111827] mb-3">How do you feel?</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'too_hard' as const, label: 'Too Hard' },
                  { id: 'just_right' as const, label: 'Just Right' },
                  { id: 'too_easy' as const, label: 'Too Easy' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFeeling(opt.id)}
                    className={`py-2.5 rounded-2xl text-xs font-extrabold border transition ${
                      feeling === opt.id
                        ? 'bg-[#E53935] text-white border-[#E53935]'
                        : 'bg-white text-[#111827] border-[#EAECEF]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Weight & BMI Update Card */}
            <div className="mt-4 rounded-3xl bg-white p-4 border border-[#EAECEF]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-extrabold text-[#111827]">Quick Weight & BMI</span>
                <span className="text-xs font-bold" style={{ color: bmi.colorHex }}>
                  BMI {bmi.value} · {bmi.category}
                </span>
              </div>
              <div className="flex items-center justify-between bg-[#F5F6FA] rounded-2xl px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setEditableWeight((w) => Math.max(30, Math.round((w - 0.5) * 10) / 10))}
                  className="w-9 h-9 rounded-full bg-white border border-[#EAECEF] font-extrabold"
                >
                  -
                </button>
                <span className="text-xl font-extrabold text-[#111827] tabular-nums">
                  {editableWeight.toFixed(1)} kg
                </span>
                <button
                  type="button"
                  onClick={() => setEditableWeight((w) => Math.min(200, Math.round((w + 0.5) * 10) / 10))}
                  className="w-9 h-9 rounded-full bg-white border border-[#EAECEF] font-extrabold"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button
              type="button"
              onClick={handleSaveAndFinish}
              className="w-full h-14 rounded-full bg-[#E53935] hover:bg-[#C62828] text-white font-extrabold text-base tracking-wide shadow-lg shadow-[#E53935]/25"
            >
              SAVE & FINISH
            </button>
          </div>
        </div>
      )}

      {/* MUSIC BOTTOM SHEET (Featuring Improve — Bintu Pabra & discipline — HELLBLADE) */}
      {showMusicSheet && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-3xl p-5 space-y-4 fitpro-sheet-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Music className="w-5 h-5 text-[#E53935]" />
                <h3 className="text-base font-extrabold text-[#111827]">Workout Music</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMusicSheet(false)}
                aria-label="Close music modal"
                className="w-8 h-8 rounded-full bg-[#F5F6FA] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] px-4 py-3">
              <span className="text-sm font-bold text-[#111827]">Background Music</span>
              <button
                type="button"
                onClick={() =>
                  onUpdatePlayerSettings({
                    ...playerSettings,
                    musicEnabled: !playerSettings.musicEnabled,
                  })
                }
                className={`w-12 h-7 rounded-full transition p-1 ${
                  playerSettings.musicEnabled ? 'bg-[#E53935]' : 'bg-[#D1D5DB]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    playerSettings.musicEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {WORKOUT_TRACKS.map((track) => {
                const selected = track.id === activeTrack.id && playerSettings.musicEnabled;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() =>
                      onUpdatePlayerSettings({
                        ...playerSettings,
                        musicEnabled: true,
                        selectedTrackId: track.id,
                      })
                    }
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border text-left transition ${
                      selected
                        ? 'border-[#E53935] bg-[#FEF2F2]'
                        : 'border-[#EAECEF] bg-white'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-extrabold text-[#111827]">{track.title}</p>
                      <p className="text-xs text-[#6B7280]">{track.mood}</p>
                    </div>
                    {selected && (
                      <span className="text-[11px] font-extrabold text-[#E53935] uppercase">
                        Playing
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => changeTrack(-1)}
                aria-label="Previous track"
                className="w-10 h-10 rounded-full bg-[#F5F6FA] flex items-center justify-center"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <div className="flex-1 flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#6B7280]" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={playerSettings.musicVolume}
                  onChange={(e) =>
                    onUpdatePlayerSettings({
                      ...playerSettings,
                      musicVolume: Number(e.target.value),
                    })
                  }
                  aria-label="Music volume"
                  className="w-full accent-[#E53935]"
                />
              </div>
              <button
                type="button"
                onClick={() => changeTrack(1)}
                aria-label="Next track"
                className="w-10 h-10 rounded-full bg-[#F5F6FA] flex items-center justify-center"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WORKOUT SETTINGS SHEET */}
      {showSettingsSheet && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-3xl p-5 space-y-4 fitpro-sheet-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#111827]">Workout Settings</h3>
              <button
                type="button"
                onClick={() => setShowSettingsSheet(false)}
                aria-label="Close settings modal"
                className="w-8 h-8 rounded-full bg-[#F5F6FA] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] px-4 py-3">
                <span className="text-sm font-bold text-[#111827]">Coach Voice (TTS)</span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePlayerSettings({
                      ...playerSettings,
                      voiceEnabled: !playerSettings.voiceEnabled,
                    })
                  }
                  className={`w-12 h-7 rounded-full transition p-1 ${
                    playerSettings.voiceEnabled ? 'bg-[#E53935]' : 'bg-[#D1D5DB]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      playerSettings.voiceEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] px-4 py-3">
                <span className="text-sm font-bold text-[#111827]">Reps / Time Mode</span>
                <div className="inline-flex rounded-full bg-white p-0.5 border border-[#EAECEF]">
                  {(['Reps', 'Time'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() =>
                        onUpdatePlayerSettings({ ...playerSettings, repsOrTimeMode: m })
                      }
                      className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                        playerSettings.repsOrTimeMode === m
                          ? 'bg-[#E53935] text-white'
                          : 'text-[#6B7280]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] px-4 py-3">
                <span className="text-sm font-bold text-[#111827]">Rest Timer</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePlayerSettings({
                        ...playerSettings,
                        restSeconds: Math.max(5, playerSettings.restSeconds - 5),
                      })
                    }
                    className="w-8 h-8 rounded-full bg-white border border-[#EAECEF] font-extrabold"
                  >
                    -
                  </button>
                  <span className="text-sm font-extrabold w-10 text-center tabular-nums">
                    {playerSettings.restSeconds}s
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePlayerSettings({
                        ...playerSettings,
                        restSeconds: Math.min(60, playerSettings.restSeconds + 5),
                      })
                    }
                    className="w-8 h-8 rounded-full bg-white border border-[#EAECEF] font-extrabold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSettingsSheet(false)}
              className="w-full h-12 rounded-full bg-[#E53935] text-white font-extrabold text-sm"
            >
              DONE
            </button>
          </div>
        </div>
      )}

      {/* IN-PLAYER EXERCISE GUIDE */}
      {showGuideModal && currentEx && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-3xl max-h-[85vh] flex flex-col overflow-hidden fitpro-sheet-up">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EAECEF]">
              <h3 className="text-base font-extrabold text-[#111827]">{currentEx.name}</h3>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close guide"
                className="w-8 h-8 rounded-full bg-[#F5F6FA] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 pt-3">
              <div className="grid grid-cols-3 rounded-2xl bg-[#F5F6FA] p-1 border border-[#EAECEF]">
                {(['Video', 'Muscle', 'How to do'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setGuideTab(tab)}
                    className={`py-2 rounded-xl text-xs font-extrabold ${
                      guideTab === tab ? 'bg-[#E53935] text-white' : 'text-[#6B7280]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {guideTab === 'Video' && (
                <div className="h-48 rounded-2xl border border-[#EAECEF] overflow-hidden">
                  <ExerciseAnimatedFigure pose={currentEx.figurePose} />
                </div>
              )}
              {guideTab === 'Muscle' && (
                <MuscleAnatomyDiagram focusAreas={currentEx.focusAreas} />
              )}
              <div className="space-y-2">
                {currentEx.instructions.map((stepText, idx) => (
                  <p key={idx} className="text-sm text-[#374151]">
                    {idx + 1}. {stepText}
                  </p>
                ))}
              </div>
            </div>
            <div className="p-4 border-t border-[#EAECEF]">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="w-full h-12 rounded-full bg-[#E53935] text-white font-extrabold text-sm"
              >
                RESUME WORKOUT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

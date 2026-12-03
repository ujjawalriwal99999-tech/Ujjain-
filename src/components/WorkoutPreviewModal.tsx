import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  GripVertical,
  MoreVertical,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { EXERCISE_LIBRARY } from '../data/workoutsCatalog';
import { WorkoutExerciseItem, WorkoutRoutine } from '../types/fitpro';
import { formatClock } from '../utils/fitproLogic';
import { ExerciseAnimatedFigure } from './ExerciseAnimatedFigure';
import { MuscleAnatomyDiagram } from './MuscleAnatomyDiagram';

interface WorkoutPreviewModalProps {
  routine: WorkoutRoutine;
  onClose: () => void;
  onStart: (exercises: WorkoutExerciseItem[]) => void;
  onOpenMusicSettings?: () => void;
}

export const WorkoutPreviewModal: React.FC<WorkoutPreviewModalProps> = ({
  routine,
  onClose,
  onStart,
  onOpenMusicSettings,
}) => {
  const [exercises, setExercises] = useState<WorkoutExerciseItem[]>(routine.exercises);
  const [guideIndex, setGuideIndex] = useState<number | null>(null);
  const [guideTab, setGuideTab] = useState<'Video' | 'Muscle' | 'How to do'>('Video');
  const [showEditDrawer, setShowEditDrawer] = useState(false);

  const moveExercise = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= exercises.length) return;
    const copy = [...exercises];
    const [picked] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, picked);
    setExercises(copy);
  };

  const removeExercise = (idx: number) => {
    if (exercises.length <= 1) return;
    setExercises(exercises.filter((_, i) => i !== idx));
  };

  const addExercise = (item: WorkoutExerciseItem) => {
    setExercises([...exercises, item]);
  };

  const updateExerciseValue = (idx: number, delta: number) => {
    setExercises((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        if (item.mode === 'reps') {
          return { ...item, reps: Math.max(4, (item.reps ?? 12) + delta) };
        }
        return {
          ...item,
          durationSeconds: Math.max(10, (item.durationSeconds ?? 30) + delta),
        };
      })
    );
  };

  const activeGuideEx = guideIndex !== null ? exercises[guideIndex] : null;

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col max-w-md mx-auto shadow-2xl fitpro-sheet-up">
      {/* Top Poster Hero matching 00:16 */}
      <div className="relative h-48 shrink-0 overflow-hidden bg-[#111827]">
        <img
          src={routine.coverImage}
          alt={routine.title}
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/25" />

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="w-9 h-9 rounded-full bg-black/45 backdrop-blur-xs text-white flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => (onOpenMusicSettings ? onOpenMusicSettings() : setShowEditDrawer(true))}
            aria-label="Workout options"
            className="w-9 h-9 rounded-full bg-black/45 backdrop-blur-xs text-white flex items-center justify-center"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* White Main Sheet matching 00:16 */}
      <div className="flex-1 flex flex-col bg-white rounded-t-2xl -mt-3 relative z-10 overflow-hidden">
        <div className="px-4 pt-4 pb-3 space-y-3 border-b border-[#F3F4F6]">
          <div className="flex items-center justify-between">
            <h1 className="text-[22px] font-extrabold text-[#111827] tracking-tight">
              {routine.title}
            </h1>
            <button
              type="button"
              onClick={() => setShowEditDrawer(true)}
              aria-label="Configure routine"
              className="w-9 h-9 rounded-full text-[#374151] hover:bg-[#F3F4F6] flex items-center justify-center"
            >
              <SlidersHorizontal className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-5 text-[13px] font-medium text-[#4B5563]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#9CA3AF]" />
              {routine.durationMins} mins
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#E53935]" />
              {exercises.length} Exercises
            </span>
          </div>

          <button
            type="button"
            onClick={() => onStart(exercises)}
            className="w-full h-12 rounded-full bg-gradient-to-r from-[#E53935] to-[#C62828] hover:from-[#D32F2F] hover:to-[#B71C1C] text-white font-bold text-[15px] shadow-md shadow-[#E53935]/20 active:scale-[0.985] transition"
          >
            Start
          </button>
        </div>

        {/* Exercises List Header */}
        <div className="px-4 pt-3 pb-1 flex items-center justify-between">
          <h2 className="text-[14px] font-bold text-[#111827]">Exercises</h2>
          <button
            type="button"
            onClick={() => setShowEditDrawer(true)}
            className="inline-flex items-center text-[13px] font-semibold text-[#6B7280] hover:text-[#111827]"
          >
            Edit <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Flat Clean Exercise Rows matching 00:16 */}
        <div className="flex-1 overflow-y-auto px-4 pb-6 divide-y divide-[#F3F4F6]">
          {exercises.map((ex, idx) => (
            <button
              key={`${ex.id}-${idx}`}
              type="button"
              onClick={() => {
                setGuideIndex(idx);
                setGuideTab('Video');
              }}
              className="w-full flex items-center gap-3 py-3 text-left hover:bg-[#F9FAFB] transition"
            >
              <GripVertical className="w-4 h-4 text-[#D1D5DB] shrink-0" />
              <ExerciseAnimatedFigure pose={ex.figurePose} compact />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[15px] text-[#111827] truncate">{ex.name}</p>
                <p className="text-[13px] text-[#6B7280] mt-0.5 tabular-nums">
                  {ex.mode === 'reps'
                    ? `x${ex.reps ?? 12}`
                    : formatClock(ex.durationSeconds ?? 30)}
                </p>
              </div>
              <ArrowLeftRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Guide Modal (Video | Muscle | How to do) */}
      {activeGuideEx && guideIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-3xl max-h-[90vh] flex flex-col overflow-hidden fitpro-sheet-up">
            <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[#EAECEF]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#E53935]">
                  Exercise Guide ({guideIndex + 1}/{exercises.length})
                </p>
                <h2 className="text-lg font-extrabold text-[#111827]">{activeGuideEx.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setGuideIndex(null)}
                aria-label="Close guide"
                className="w-9 h-9 rounded-full bg-[#F3F4F6] flex items-center justify-center text-[#111827]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pt-3">
              <div className="grid grid-cols-3 rounded-2xl bg-[#F3F4F6] p-1">
                {(['Video', 'Muscle', 'How to do'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setGuideTab(tab)}
                    className={`py-2 rounded-xl text-xs font-bold transition ${
                      guideTab === tab
                        ? 'bg-[#E53935] text-white shadow-xs'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {guideTab === 'Video' && (
                <>
                  <div className="rounded-3xl overflow-hidden border border-[#EAECEF] h-52 bg-white">
                    <ExerciseAnimatedFigure pose={activeGuideEx.figurePose} />
                  </div>

                  <div className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] px-4 py-3">
                    <span className="text-sm font-bold text-[#111827]">
                      {activeGuideEx.mode === 'reps' ? 'Repetitions' : 'Duration'}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          updateExerciseValue(guideIndex, activeGuideEx.mode === 'reps' ? -2 : -5)
                        }
                        className="w-8 h-8 rounded-full bg-white border border-[#EAECEF] font-bold"
                      >
                        -
                      </button>
                      <span className="text-base font-extrabold text-[#E53935] tabular-nums w-14 text-center">
                        {activeGuideEx.mode === 'reps'
                          ? `x${activeGuideEx.reps ?? 12}`
                          : formatClock(activeGuideEx.durationSeconds ?? 30)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateExerciseValue(guideIndex, activeGuideEx.mode === 'reps' ? 2 : 5)
                        }
                        className="w-8 h-8 rounded-full bg-white border border-[#EAECEF] font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7280] mb-2">
                      Instructions
                    </h4>
                    <ul className="space-y-2 text-sm text-[#374151] leading-relaxed">
                      {activeGuideEx.instructions.map((line, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="w-5 h-5 rounded-full bg-[#FEF2F2] text-[#E53935] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              {guideTab === 'Muscle' && (
                <>
                  <MuscleAnatomyDiagram focusAreas={activeGuideEx.focusAreas} />
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7280] mb-2">
                      Instructions
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#374151]">
                      {activeGuideEx.instructions.map((line, i) => (
                        <li key={i}>• {line}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              {guideTab === 'How to do' && (
                <div className="space-y-4">
                  <ol className="space-y-2 text-sm text-[#374151]">
                    {activeGuideEx.instructions.map((line, i) => (
                      <li key={i} className="rounded-xl bg-[#F5F6FA] p-3">
                        <span className="font-bold text-[#E53935] mr-1.5">Step {i + 1}:</span>
                        {line}
                      </li>
                    ))}
                  </ol>
                  <div className="space-y-2">
                    {activeGuideEx.commonMistakes.map((m, i) => (
                      <div key={i} className="rounded-xl bg-[#FEF2F2] p-3">
                        <p className="text-xs font-bold text-[#C62828]">{m.title}</p>
                        <p className="text-xs text-[#374151] mt-1">{m.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-[#EAECEF] bg-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={guideIndex <= 0}
                  onClick={() => setGuideIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
                  aria-label="Previous exercise"
                  className="w-10 h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center disabled:opacity-40"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-xs font-bold text-[#6B7280] tabular-nums w-10 text-center">
                  {guideIndex + 1}/{exercises.length}
                </span>
                <button
                  type="button"
                  disabled={guideIndex >= exercises.length - 1}
                  onClick={() =>
                    setGuideIndex((i) => (i !== null && i < exercises.length - 1 ? i + 1 : i))
                  }
                  aria-label="Next exercise"
                  className="w-10 h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center disabled:opacity-40"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setGuideIndex(null)}
                className="flex-1 h-11 rounded-full bg-[#E53935] text-white font-bold text-sm"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Exercises Sheet */}
      {showEditDrawer && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-3xl max-h-[85vh] flex flex-col overflow-hidden fitpro-sheet-up">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EAECEF]">
              <div>
                <h2 className="text-base font-bold text-[#111827]">Edit Routine</h2>
                <p className="text-xs text-[#6B7280]">Reorder, remove, or add exercises</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExercises(routine.exercises)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F3F4F6] px-3 py-1.5 text-xs font-bold text-[#111827]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditDrawer(false)}
                  aria-label="Close edit drawer"
                  className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
              {exercises.map((ex, idx) => (
                <div
                  key={`${ex.id}-edit-${idx}`}
                  className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] px-3 py-2.5"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-sm font-bold text-[#111827] truncate">{ex.name}</p>
                    <p className="text-[11px] text-[#6B7280]">
                      {ex.mode === 'reps'
                        ? `x${ex.reps ?? 12}`
                        : formatClock(ex.durationSeconds ?? 30)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveExercise(idx, -1)}
                      aria-label="Move up"
                      className="w-8 h-8 rounded-full bg-white border border-[#EAECEF] flex items-center justify-center"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveExercise(idx, 1)}
                      aria-label="Move down"
                      className="w-8 h-8 rounded-full bg-white border border-[#EAECEF] flex items-center justify-center"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => removeExercise(idx)}
                      aria-label="Remove exercise"
                      className="w-8 h-8 rounded-full bg-[#FEF2F2] text-[#E53935] flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280] pt-3">
                Quick Add Exercise
              </p>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(EXERCISE_LIBRARY)
                  .slice(0, 8)
                  .map((cand) => (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => addExercise(cand)}
                      className="flex items-center justify-between rounded-xl bg-white border border-[#EAECEF] px-3 py-2 text-left"
                    >
                      <span className="text-xs font-bold text-[#111827] truncate pr-1">
                        {cand.name}
                      </span>
                      <Plus className="w-3.5 h-3.5 text-[#E53935] shrink-0" />
                    </button>
                  ))}
              </div>
            </div>

            <div className="p-4 border-t border-[#EAECEF]">
              <button
                type="button"
                onClick={() => setShowEditDrawer(false)}
                className="w-full h-12 rounded-full bg-[#E53935] text-white font-bold text-sm"
              >
                SAVE CHANGES
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

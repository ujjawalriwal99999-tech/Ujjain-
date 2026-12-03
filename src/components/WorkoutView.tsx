import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Play,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { EXERCISES, WORKOUT_CATEGORIES } from '../data/exercises';
import { getCategoryPosterUrl, getExercisePhotoUrl } from '../data/mediaAssets';
import { CategoryId, Exercise, WorkoutMode } from '../types/fitpro';
import { filterExercises } from '../utils/fitproLogic';
import { ExerciseIllustration } from './ExerciseIllustration';

interface WorkoutViewProps {
  initialMode: WorkoutMode;
  onChangeMode: (mode: WorkoutMode) => void;
  onStartWorkout: (exercises: Exercise[], title: string, category: CategoryId | 'custom') => void;
}

export const WorkoutView: React.FC<WorkoutViewProps> = ({
  initialMode,
  onChangeMode,
  onStartWorkout,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredExercises = useMemo(() => {
    return filterExercises(EXERCISES, {
      mode: initialMode,
      category: selectedCategory ?? 'all',
      query: searchQuery,
    });
  }, [initialMode, selectedCategory, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of WORKOUT_CATEGORIES) {
      counts[cat.id] = filterExercises(EXERCISES, {
        mode: initialMode,
        category: cat.id,
      }).length;
    }
    return counts;
  }, [initialMode]);

  // Exercise Detail Screen (Focused on real image, minimal clean details)
  if (selectedExercise) {
    const categoryObj = WORKOUT_CATEGORIES.find((c) => c.id === selectedExercise.category);
    const categoryExercises = filterExercises(EXERCISES, {
      mode: initialMode,
      category: selectedExercise.category,
    });
    const playlist = [
      selectedExercise,
      ...categoryExercises.filter((ex) => ex.id !== selectedExercise.id),
    ];

    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => setSelectedExercise(null)}
          className="min-h-[44px] px-4 rounded-full bg-white border border-[#EEEEEE] inline-flex items-center gap-2 text-xs font-semibold text-[#171717] hover:border-[#E53935] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {categoryObj?.title ?? 'Exercises'}</span>
        </button>

        <div className="rounded-3xl bg-[#E53935] text-white overflow-hidden shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center">
            <div className="md:col-span-6">
              <img
                src={getExercisePhotoUrl(selectedExercise.pose)}
                alt={`${selectedExercise.name} form`}
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>

            <div className="md:col-span-6 p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-white/80">
                  {categoryObj?.title} · {selectedExercise.sets} Sets · {selectedExercise.repsLabel}
                </p>
                <h1 className="font-athletic text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  {selectedExercise.name}
                </h1>
                <p className="text-sm text-white/90 mt-2 leading-relaxed">
                  {selectedExercise.shortInstruction}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onStartWorkout(
                    playlist,
                    `${selectedExercise.name} & ${categoryObj?.title ?? 'Session'}`,
                    selectedExercise.category
                  )
                }
                className="w-full sm:w-auto min-h-[48px] px-7 bg-white hover:bg-white/95 text-[#E53935] font-bold text-sm rounded-full inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Workout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Simple, concise guidance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-5 space-y-2.5">
            <h2 className="font-display text-sm font-bold text-[#171717]">How to Perform</h2>
            <ol className="space-y-2">
              {selectedExercise.steps.slice(0, 3).map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#171717]">
                  <span className="w-6 h-6 rounded-full bg-[#E53935]/10 text-[#E53935] font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-5 space-y-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-[#E53935]">
                <ShieldAlert className="w-4 h-4" />
                <span>Safety Tip</span>
              </div>
              <p className="text-sm text-[#777777]">{selectedExercise.safetyGuidance}</p>
            </div>
            <div className="pt-2 border-t border-[#EEEEEE] space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-[#22A06B]">
                <Sparkles className="w-4 h-4" />
                <span>Easier Option</span>
              </div>
              <p className="text-sm text-[#777777]">{selectedExercise.easierAlternative}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Category Detail Screen — Red Poster Background + Real Images + Start Workout
  if (selectedCategory) {
    const categoryObj = WORKOUT_CATEGORIES.find((c) => c.id === selectedCategory);
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className="min-h-[42px] px-4 rounded-full bg-white border border-[#EEEEEE] inline-flex items-center gap-2 text-xs font-semibold text-[#171717] hover:border-[#E53935] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Categories</span>
          </button>

          <div className="inline-flex items-center p-1 bg-[#EEEEEE] rounded-full">
            <button
              type="button"
              onClick={() => onChangeMode('home')}
              className={`min-h-[36px] px-4 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                initialMode === 'home'
                  ? 'bg-[#E53935] text-white shadow-xs'
                  : 'text-[#777777] hover:text-[#171717]'
              }`}
            >
              Home Workout
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('gym')}
              className={`min-h-[36px] px-4 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                initialMode === 'gym'
                  ? 'bg-[#E53935] text-white shadow-xs'
                  : 'text-[#777777] hover:text-[#171717]'
              }`}
            >
              Gym Workout
            </button>
          </div>
        </div>

        {/* Red Poster Card with Real Image + Start Workout Bubble CTA */}
        <section className="rounded-3xl bg-[#E53935] text-white overflow-hidden shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center">
            <div className="md:col-span-5">
              <img
                src={getCategoryPosterUrl(selectedCategory)}
                alt={`${categoryObj?.title} workout poster`}
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <div className="md:col-span-7 p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-white/80">
                  {initialMode === 'home' ? 'Home Workout' : 'Gym Workout'} ·{' '}
                  {filteredExercises.length} exercises
                </p>
                <h1 className="font-athletic text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  {categoryObj?.title} Workout
                </h1>
                <p className="text-sm text-white/90 mt-1">{categoryObj?.description}</p>
              </div>

              {filteredExercises.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onStartWorkout(
                      filteredExercises,
                      `${categoryObj?.title ?? 'Workout'} (${initialMode === 'home' ? 'Home' : 'Gym'})`,
                      selectedCategory
                    )
                  }
                  className="min-h-[46px] px-6 bg-white hover:bg-white/95 text-[#E53935] text-sm font-bold rounded-full inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Workout</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Exercise List — Red Background with White / Black Text & Real Person Photos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredExercises.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => setSelectedExercise(ex)}
              className="text-left rounded-3xl bg-[#E53935] hover:bg-[#C62828] text-white overflow-hidden shadow-xs transition-colors flex flex-col group"
            >
              <div className="relative w-full aspect-[16/10] bg-[#E53935] overflow-hidden">
                <img
                  src={getExercisePhotoUrl(ex.pose)}
                  alt={`${ex.name} performed by person`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="p-4 flex items-center justify-between gap-3 w-full">
                <div className="min-w-0">
                  <h2 className="font-athletic font-bold text-base text-white truncate">
                    {ex.name}
                  </h2>
                  <p className="text-xs font-semibold text-white/90 tabular-nums mt-0.5">
                    {ex.sets} sets · {ex.repsLabel}
                  </p>
                </div>

                <span className="px-3.5 py-2 rounded-full bg-white text-[#171717] text-xs font-bold inline-flex items-center gap-1 shrink-0">
                  <span>View</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Main Workout Hub ("Choose Your Workout") — No side-swipe equipment strip
  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-athletic text-2xl sm:text-3xl font-extrabold tracking-tight text-[#171717]">
              Choose Your Workout
            </h1>
            <p className="text-sm text-[#777777] mt-0.5">
              Switch between Home &amp; Gym and tap any category poster to train.
            </p>
          </div>

          <div
            role="group"
            aria-label="Workout mode selector"
            className="inline-flex items-center p-1 bg-[#EEEEEE] rounded-full self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => onChangeMode('home')}
              className={`min-h-[40px] px-4 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                initialMode === 'home'
                  ? 'bg-[#E53935] text-white shadow-xs'
                  : 'text-[#777777] hover:text-[#171717]'
              }`}
            >
              Home Workout
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('gym')}
              className={`min-h-[40px] px-4 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                initialMode === 'gym'
                  ? 'bg-[#E53935] text-white shadow-xs'
                  : 'text-[#777777] hover:text-[#171717]'
              }`}
            >
              Gym Workout
            </button>
          </div>
        </div>

        {/* Clean Search Bar Only */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#777777] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="exercise-search" className="sr-only">
            Search exercises
          </label>
          <input
            id="exercise-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search push-ups, squats, lat pulldown..."
            className="w-full min-h-[46px] pl-11 pr-10 bg-white border border-[#EEEEEE] rounded-full text-sm text-[#171717] placeholder:text-[#777777] focus:outline-none focus:border-[#E53935]"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#777777] hover:text-[#171717]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Search Results OR Category Posters */}
      {isSearching ? (
        <section aria-label="Filtered exercises" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#171717]">
              Matching Exercises ({filteredExercises.length})
            </h2>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs font-semibold text-[#E53935]"
            >
              Clear search
            </button>
          </div>
          {filteredExercises.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#EEEEEE] p-8 text-center">
              <p className="font-semibold text-[#171717]">No exercises found</p>
              <p className="text-sm text-[#777777] mt-1">
                Try another keyword or switch between Home and Gym Workout.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredExercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setSelectedExercise(ex)}
                  className="text-left bg-[#E53935] hover:bg-[#C62828] text-white rounded-3xl p-4 shadow-xs flex items-center gap-4 transition-colors"
                >
                  <ExerciseIllustration pose={ex.pose} size="md" alt={ex.name} />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-athletic font-bold text-base text-white truncate">
                      {ex.name}
                    </h3>
                    <p className="text-xs text-white/85 mt-1 tabular-nums">
                      {ex.sets} sets · {ex.repsLabel}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white shrink-0" />
                </button>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section
          aria-label="Workout categories"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {WORKOUT_CATEGORIES.map((category) => {
            const count = categoryCounts[category.id] ?? 0;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.id)}
                className="group relative rounded-3xl overflow-hidden bg-[#E53935] text-left shadow-xs aspect-[16/10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935]"
              >
                <img
                  src={getCategoryPosterUrl(category.id)}
                  alt={`${category.title} workout poster`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-white/80 tabular-nums">
                      {count} exercise{count === 1 ? '' : 's'}
                    </p>
                    <h2 className="font-athletic font-extrabold text-xl text-white leading-tight">
                      {category.title}
                    </h2>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-[#E53935] text-white flex items-center justify-center shrink-0">
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      )}
    </div>
  );
};

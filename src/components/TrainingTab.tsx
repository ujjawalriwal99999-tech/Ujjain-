import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock,
  Crown,
  Dumbbell,
  Edit2,
  Flame,
  PenLine,
  Plus,
  Search,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { APP_IMAGES } from '../data/mediaAssets';
import {
  BODY_FOCUS_TABS,
  CHALLENGES,
  EXERCISE_LIBRARY,
  WORKOUT_ROUTINES,
  getRoutinesByBodyFocus,
} from '../data/workoutsCatalog';
import {
  BodyFocusTab,
  ChallengePlan,
  DifficultyTier,
  MainGoalId,
  UserSettingsProfile,
  WorkoutExerciseItem,
  WorkoutHistoryEntry,
  WorkoutRoutine,
} from '../types/fitpro';
import {
  filterWorkoutsByQueryAndChip,
  getChallengeCompletionPercent,
  getWeeklyGoalProgress,
} from '../utils/fitproLogic';

interface TrainingTabProps {
  profile: UserSettingsProfile;
  history: WorkoutHistoryEntry[];
  completedChallengeDays: Record<string, number[]>;
  customRoutines: WorkoutRoutine[];
  onOpenRoutine: (routine: WorkoutRoutine, challengeId?: string, dayNumber?: number) => void;
  onSaveCustomRoutine: (routine: WorkoutRoutine) => void;
  onUpdateWeeklyGoal: (days: number) => void;
  onOpenDiscoverSearch: () => void;
  onOpenPremium: () => void;
}

const DifficultyBolts: React.FC<{ level: DifficultyTier }> = ({ level }) => {
  const count = level === 'Advanced' ? 3 : level === 'Intermediate' ? 2 : 1;
  return (
    <span className="inline-flex items-center gap-0.5 mt-1" aria-label={level}>
      {[1, 2, 3].map((n) => (
        <Zap
          key={n}
          className={`w-3.5 h-3.5 ${
            n <= count ? 'text-[#E53935] fill-[#E53935]' : 'text-[#D1D5DB] fill-[#D1D5DB]'
          }`}
        />
      ))}
    </span>
  );
};

export const TrainingTab: React.FC<TrainingTabProps> = ({
  profile,
  history,
  completedChallengeDays,
  customRoutines,
  onOpenRoutine,
  onSaveCustomRoutine,
  onUpdateWeeklyGoal,
  onOpenDiscoverSearch,
  onOpenPremium,
}) => {
  const [selectedBodyTab, setSelectedBodyTab] = useState<BodyFocusTab>('Abs');
  const [selectedGoalTab, setSelectedGoalTab] = useState<MainGoalId>(
    profile.mainGoal || 'build_muscle'
  );
  const [quickFilter, setQuickFilter] = useState<
    'All' | '<10 Mins' | 'No Equipment' | 'Equipment' | '>15 Mins'
  >('All');

  const [showWeeklyModal, setShowWeeklyModal] = useState(false);
  const [showCustomBuilder, setShowCustomBuilder] = useState(false);
  const [showTellUsModal, setShowTellUsModal] = useState(false);

  const [customTitle, setCustomTitle] = useState('My Custom Circuit');
  const [customSelectedIds, setCustomSelectedIds] = useState<string[]>([
    'arm_circles',
    'pushups',
    'crunches',
    'squats',
    'plank',
  ]);
  const [tellUsNote, setTellUsNote] = useState('');
  const [tellUsSent, setTellUsSent] = useState(false);

  const weekly = useMemo(
    () => getWeeklyGoalProgress(history, profile.weeklyGoalDays, profile.firstDayOfWeek),
    [history, profile.weeklyGoalDays, profile.firstDayOfWeek]
  );

  const bodyRoutines = useMemo(() => {
    const base = getRoutinesByBodyFocus(selectedBodyTab);
    if (quickFilter === 'All') return base;
    return filterWorkoutsByQueryAndChip(base, { chip: quickFilter });
  }, [selectedBodyTab, quickFilter]);

  const goalRoutines = useMemo(
    () => Object.values(WORKOUT_ROUTINES).filter((r) => r.goalTag === selectedGoalTab).slice(0, 3),
    [selectedGoalTab]
  );

  const stretchRoutines = useMemo(
    () => Object.values(WORKOUT_ROUTINES).filter((r) => r.isWarmupOrStretch),
    []
  );

  const handleOpenChallenge = (ch: ChallengePlan) => {
    const doneList = completedChallengeDays[ch.id] ?? [];
    const nextDay = Math.min(ch.totalDays, doneList.length + 1);
    const routine = WORKOUT_ROUTINES[ch.routineId] ?? WORKOUT_ROUTINES.full_body_shred_day1;
    onOpenRoutine(
      { ...routine, title: `${ch.title} · Day ${nextDay}`, subtitle: ch.description },
      ch.id,
      nextDay
    );
  };

  const handleCreateCustom = () => {
    const pickedExercises: WorkoutExerciseItem[] = customSelectedIds
      .map((id) => EXERCISE_LIBRARY[id])
      .filter(Boolean);
    if (pickedExercises.length === 0) return;

    const custom: WorkoutRoutine = {
      id: `custom-${Date.now()}`,
      title: customTitle.trim() || 'Custom Routine',
      subtitle: 'Custom Created',
      durationMins: Math.max(4, Math.round(pickedExercises.length * 1.4)),
      level: 'Intermediate',
      bodyFocus: 'Full Body',
      coverImage: APP_IMAGES.chestPushupRed,
      exercises: pickedExercises,
    };
    onSaveCustomRoutine(custom);
    setShowCustomBuilder(false);
    onOpenRoutine(custom);
  };

  return (
    <div className="pb-24 bg-white min-h-screen fitpro-tab-enter">
      {/* Top App Bar matching exact video */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-4 pt-3.5 pb-2.5 flex items-center justify-between">
        <h1 className="text-[19px] font-extrabold tracking-tight text-[#111827] uppercase">
          HOME WORKOUT
        </h1>
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] px-2.5 py-1">
            <Flame className="w-3.5 h-3.5 text-[#E53935] fill-[#E53935]" />
            <span className="text-xs font-bold text-[#E53935] tabular-nums">
              {Math.max(1, weekly.streakDays)}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenPremium}
            className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FDE68A] to-[#F59E0B] px-3 py-1 text-[11px] font-extrabold text-[#78350F] shadow-xs"
          >
            <Crown className="w-3 h-3 fill-[#78350F]" /> PRO
          </button>
        </div>
      </header>

      <div className="px-4 pt-1 space-y-5">
        {/* Soft Pill Search Input */}
        <button
          type="button"
          onClick={onOpenDiscoverSearch}
          className="w-full flex items-center gap-2.5 rounded-full bg-[#F3F4F6] px-4 py-2.5 text-left text-[13px] text-[#9CA3AF] hover:bg-[#EBEDF0] transition"
        >
          <Search className="w-4 h-4 text-[#9CA3AF]" />
          <span>Search workouts, plans...</span>
        </button>

        {/* Weekly Goal Clean Card matching 00:03 */}
        <section className="rounded-2xl bg-white border border-[#F1F2F4] shadow-[0_2px_12px_rgba(17,24,39,0.04)] p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15px] font-bold text-[#111827]">Weekly Goal</h2>
            <button
              type="button"
              onClick={() => setShowWeeklyModal(true)}
              className="inline-flex items-center gap-1 text-sm font-bold text-[#E53935] tabular-nums"
            >
              <span>
                {weekly.completedThisWeek}/{weekly.targetDays}
              </span>
              <Edit2 className="w-3.5 h-3.5 text-[#9CA3AF]" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center mb-3.5">
            {weekly.weekDays.map((wd) => (
              <div key={wd.dateKey} className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-semibold tabular-nums transition ${
                    wd.completed
                      ? 'bg-[#E53935] text-white'
                      : wd.isToday
                        ? 'text-[#E53935] font-extrabold'
                        : 'text-[#6B7280]'
                  }`}
                >
                  {wd.completed ? <Check className="w-4 h-4 stroke-[3]" /> : wd.dayNumber}
                </div>
              </div>
            ))}
          </div>

          {/* Trainer Motivational Quote Bar */}
          <div className="rounded-xl bg-[#F8F9FB] px-3 py-2.5 flex items-center gap-3">
            <img
              src={APP_IMAGES.trainerCoachAvatar}
              alt="Coach"
              className="w-9 h-9 rounded-full object-cover shrink-0 border border-white shadow-xs"
            />
            <p className="text-[12px] font-medium text-[#374151] leading-snug">
              Bravo on today&apos;s workout! Rest and keep conquering new heights!
            </p>
          </div>
        </section>

        {/* Challenge Section matching 00:02 - 00:10 */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[17px] font-bold text-[#111827]">Challenge</h2>
            <button
              type="button"
              onClick={onOpenDiscoverSearch}
              className="inline-flex items-center text-xs font-semibold text-[#E53935]"
            >
              More <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
            {CHALLENGES.map((ch) => {
              const { doneDays, percent } = getChallengeCompletionPercent(
                ch,
                completedChallengeDays
              );
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleOpenChallenge(ch)}
                  className={`relative shrink-0 w-[308px] h-[190px] rounded-2xl bg-gradient-to-br ${ch.gradientClass} text-white p-4 text-left overflow-hidden shadow-md active:scale-[0.985] transition flex flex-col justify-between`}
                >
                  {/* Right-anchored athlete photography with soft fade edge */}
                  <img
                    src={ch.coverImage}
                    alt={ch.title}
                    style={{
                      WebkitMaskImage:
                        'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.85) 36%, black 100%)',
                      maskImage:
                        'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.85) 36%, black 100%)',
                    }}
                    className="absolute right-0 bottom-0 h-[185px] w-[148px] object-cover object-top pointer-events-none"
                  />

                  <div className="relative z-10 max-w-[60%]">
                    <span className="inline-block rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                      {ch.badge}
                    </span>
                    <h3 className="mt-1.5 text-[18px] font-extrabold leading-[1.12] uppercase tracking-tight">
                      {ch.title}
                    </h3>
                    <p className="mt-1.5 text-[11px] text-white/85 leading-snug line-clamp-2">
                      {ch.description}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-2 w-full">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white text-[#E53935] pl-4 pr-2 py-1.5 text-[12px] font-extrabold shadow-xs">
                      START DAY {Math.min(ch.totalDays, doneDays + 1)}
                      <span className="w-5 h-5 rounded-full bg-[#E53935] text-white flex items-center justify-center">
                        <ArrowRight className="w-3 h-3 stroke-[3]" />
                      </span>
                    </span>
                    <span className="text-[11px] font-bold text-white/90 tabular-nums">
                      {Math.min(ch.totalDays, doneDays + 1)}/{ch.totalDays} ({percent}%)
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Body Focus Section matching 00:11 - 00:20 */}
        <section>
          <h2 className="text-[17px] font-bold text-[#111827] mb-2.5">Body Focus</h2>

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
            {BODY_FOCUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedBodyTab(tab)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-semibold transition ${
                  selectedBodyTab === tab
                    ? 'bg-[#E53935] text-white'
                    : 'bg-[#F3F4F6] text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="divide-y divide-[#F3F4F6] mt-1">
            {bodyRoutines.map((routine) => (
              <button
                key={routine.id}
                type="button"
                onClick={() => onOpenRoutine(routine)}
                className="w-full flex items-center gap-3.5 py-2.5 text-left active:bg-[#F9FAFB] transition rounded-xl"
              >
                <img
                  src={routine.coverImage}
                  alt={routine.title}
                  className="w-[76px] h-[68px] rounded-xl object-cover shrink-0 bg-[#F3F4F6]"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[15px] text-[#111827] truncate">{routine.title}</p>
                  <p className="text-[12px] text-[#6B7280] mt-0.5 font-medium">
                    {routine.durationMins} mins · {routine.exercises.length} Exercises
                  </p>
                  <DifficultyBolts level={routine.level} />
                </div>
              </button>
            ))}
          </div>

          {/* Quick Filter Chips matching 00:20 */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pt-2 pb-1 -mx-4 px-4">
            {[
              { id: 'All' as const, label: 'All', Icon: Sparkles },
              { id: '<10 Mins' as const, label: 'Warm-Up', Icon: Flame },
              { id: '>15 Mins' as const, label: '>15 mins', Icon: Clock },
              { id: 'Equipment' as const, label: 'With Equipment', Icon: Dumbbell },
              { id: 'No Equipment' as const, label: 'No Equipment', Icon: Zap },
            ].map(({ id, label, Icon }) => {
              const active = quickFilter === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setQuickFilter(id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold transition ${
                    active
                      ? 'bg-[#111827] text-white'
                      : 'bg-[#F3F4F6] text-[#374151]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-[#E53935]" />
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Custom Workout Banner matching 00:21 */}
        <section>
          <p className="text-[14px] font-bold text-[#111827] mb-2">Custom Workout</p>
          <div className="rounded-2xl bg-gradient-to-r from-[#E53935] to-[#C62828] text-white p-5 flex items-center justify-between shadow-md">
            <div>
              <h3 className="text-[20px] font-extrabold leading-tight uppercase tracking-tight">
                CREATE
                <br />
                YOUR OWN
              </h3>
              <button
                type="button"
                onClick={() => setShowCustomBuilder(true)}
                className="mt-3 rounded-full bg-white text-[#E53935] px-6 py-1.5 text-[13px] font-extrabold shadow-xs active:scale-95 transition"
              >
                GO
              </button>
            </div>
            <div className="w-20 h-20 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center rotate-6 border border-white/25">
              <PenLine className="w-9 h-9 text-white" />
            </div>
          </div>
        </section>

        {/* Saved Custom Routines */}
        {customRoutines.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-[15px] font-bold text-[#111827]">Your Custom Routines</h2>
            {customRoutines.map((cr) => (
              <button
                key={cr.id}
                type="button"
                onClick={() => onOpenRoutine(cr)}
                className="w-full flex items-center justify-between rounded-2xl bg-[#F8F9FB] px-4 py-3 text-left"
              >
                <div>
                  <p className="font-bold text-sm text-[#111827]">{cr.title}</p>
                  <p className="text-xs text-[#6B7280]">
                    {cr.exercises.length} exercises · {cr.durationMins} mins
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#E53935]" />
              </button>
            ))}
          </section>
        )}

        {/* Recommended HEIGHT INCREASE Banner matching 00:22 */}
        <section>
          <p className="text-[17px] font-bold text-[#111827] mb-2">Recommended</p>
          <button
            type="button"
            onClick={() => onOpenRoutine(WORKOUT_ROUTINES.morning_warmup)}
            className="w-full relative rounded-2xl bg-gradient-to-r from-[#FFF1F2] to-[#FFE4E6] p-4 flex items-center justify-between overflow-hidden text-left"
          >
            <div className="relative z-10 max-w-[58%]">
              <h3 className="text-[18px] font-extrabold text-[#111827] uppercase leading-tight">
                HEIGHT
                <br />
                INCREASE
              </h3>
              <p className="text-[11px] text-[#4B5563] mt-1 leading-snug">
                Unlock your maximum height potential
              </p>
              <span className="inline-block mt-2.5 rounded-full bg-[#111827] text-white px-3 py-1 text-[11px] font-bold">
                7 Workouts
              </span>
            </div>
            <img
              src={APP_IMAGES.bannerCoupleActive}
              alt="Height Increase"
              style={{
                WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 40%)',
                maskImage: 'linear-gradient(to right, transparent 0%, black 40%)',
              }}
              className="absolute right-0 bottom-0 h-full w-44 object-cover object-top"
            />
          </button>
        </section>

        {/* Just For You matching 00:22 */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[17px] font-bold text-[#111827]">Just For You</h2>
            <button
              type="button"
              onClick={onOpenDiscoverSearch}
              className="inline-flex items-center text-xs font-semibold text-[#E53935]"
            >
              More <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {[WORKOUT_ROUTINES.killer_core_hiit, WORKOUT_ROUTINES.build_wider_shoulders].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onOpenRoutine(r)}
                className="w-full flex items-center gap-3.5 py-2.5 text-left"
              >
                <img
                  src={r.coverImage}
                  alt={r.title}
                  className="w-[74px] h-[64px] rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[15px] text-[#111827] truncate">{r.title}</p>
                  <p className="text-[12px] text-[#6B7280] mt-0.5">
                    {r.durationMins} min · {r.level}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Stretch & Warm Up matching 00:23 */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[17px] font-bold text-[#111827]">Stretch &amp; Warm Up</h2>
            <button
              type="button"
              onClick={onOpenDiscoverSearch}
              className="inline-flex items-center text-xs font-semibold text-[#E53935]"
            >
              More <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
            {stretchRoutines.map((sr) => (
              <button
                key={sr.id}
                type="button"
                onClick={() => onOpenRoutine(sr)}
                className="relative shrink-0 w-44 h-28 rounded-2xl overflow-hidden text-left shadow-xs"
              >
                <img
                  src={sr.coverImage}
                  alt={sr.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <p className="absolute bottom-2.5 left-3 right-3 text-[13px] font-bold text-white leading-tight">
                  {sr.title}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Popular Goals matching 00:24 */}
        <section>
          <h2 className="text-[17px] font-bold text-[#111827] mb-2.5">Popular Goals</h2>
          <div className="flex gap-2 mb-3">
            {[
              { id: 'build_muscle' as MainGoalId, label: 'Build Muscle' },
              { id: 'lose_weight' as MainGoalId, label: 'Burn Fat' },
              { id: 'keep_fit' as MainGoalId, label: 'Keep Fit' },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGoalTab(g.id)}
                className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition ${
                  selectedGoalTab === g.id
                    ? 'bg-[#E53935] text-white'
                    : 'bg-[#F3F4F6] text-[#6B7280]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {goalRoutines.map((routine) => (
              <button
                key={routine.id}
                type="button"
                onClick={() => onOpenRoutine(routine)}
                className="w-full flex items-center gap-3.5 py-2.5 text-left"
              >
                <img
                  src={routine.coverImage}
                  alt={routine.title}
                  className="w-[74px] h-[64px] rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[15px] text-[#111827] leading-snug">
                    {routine.title}
                  </p>
                  <p className="text-[12px] text-[#6B7280] mt-0.5">
                    {routine.durationMins} min · {routine.level}
                  </p>
                </div>
                <span className="w-7 h-7 rounded-full bg-[#111827] text-white flex items-center justify-center shrink-0">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Explore more workouts dark banner matching 00:24 */}
        <section className="relative rounded-2xl bg-[#18191E] text-white p-5 flex items-center justify-between overflow-hidden">
          <img
            src={APP_IMAGES.absWorkoutDark}
            alt="Explore more workouts"
            className="absolute right-0 top-0 h-full w-48 object-cover opacity-55"
          />
          <div className="relative z-10">
            <h3 className="text-[17px] font-bold leading-snug">
              Explore more
              <br />
              workouts
            </h3>
          </div>
          <button
            type="button"
            onClick={onOpenDiscoverSearch}
            className="relative z-10 rounded-full bg-white text-[#111827] px-6 py-2 text-[13px] font-extrabold shadow-sm"
          >
            Go
          </button>
        </section>

        {/* Tell us what you need matching 00:24 */}
        <section className="pt-1 pb-2 text-center">
          <p className="text-[11px] text-[#9CA3AF] mb-2">Can&apos;t find what you want?</p>
          <button
            type="button"
            onClick={() => {
              setTellUsSent(false);
              setShowTellUsModal(true);
            }}
            className="w-full rounded-2xl border border-[#EAECEF] bg-white py-3 px-4 inline-flex items-center justify-center gap-2 text-[13px] font-bold text-[#111827]"
          >
            <PenLine className="w-4 h-4 text-[#E53935]" /> Tell us what you need
          </button>
        </section>
      </div>

      {/* Weekly Goal Days Picker Modal */}
      {showWeeklyModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-3xl p-5 space-y-4 fitpro-sheet-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#111827]">Set Weekly Goal</h3>
              <button
                type="button"
                onClick={() => setShowWeeklyModal(false)}
                aria-label="Close weekly goal"
                className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {[2, 3, 4, 5, 6, 7].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    onUpdateWeeklyGoal(d);
                    setShowWeeklyModal(false);
                  }}
                  className={`h-12 rounded-2xl font-bold text-sm ${
                    profile.weeklyGoalDays === d
                      ? 'bg-[#E53935] text-white'
                      : 'bg-[#F3F4F6] text-[#111827]'
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Custom Workout Builder Modal */}
      {showCustomBuilder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-3xl max-h-[88vh] flex flex-col overflow-hidden fitpro-sheet-up">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EAECEF]">
              <h3 className="text-base font-bold text-[#111827]">Create Your Own Workout</h3>
              <button
                type="button"
                onClick={() => setShowCustomBuilder(false)}
                aria-label="Close builder"
                className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                  Routine Name
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-[#EAECEF] px-4 py-2.5 text-sm font-semibold text-[#111827]"
                />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280] mb-2">
                  Pick Exercises ({customSelectedIds.length} selected)
                </p>
                <div className="space-y-2">
                  {Object.values(EXERCISE_LIBRARY).map((ex) => {
                    const picked = customSelectedIds.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() =>
                          setCustomSelectedIds((prev) =>
                            prev.includes(ex.id)
                              ? prev.filter((x) => x !== ex.id)
                              : [...prev, ex.id]
                          )
                        }
                        className={`w-full flex items-center justify-between rounded-2xl px-4 py-3 border text-left ${
                          picked
                            ? 'border-[#E53935] bg-[#FEF2F2]'
                            : 'border-[#EAECEF] bg-white'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-[#111827]">{ex.name}</p>
                          <p className="text-[11px] text-[#6B7280]">{ex.focusAreas.join(' · ')}</p>
                        </div>
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center ${
                            picked ? 'bg-[#E53935] text-white' : 'bg-[#F3F4F6] text-[#9CA3AF]'
                          }`}
                        >
                          {picked ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#EAECEF]">
              <button
                type="button"
                disabled={customSelectedIds.length === 0}
                onClick={handleCreateCustom}
                className="w-full h-12 rounded-full bg-[#E53935] text-white font-bold text-sm disabled:opacity-40"
              >
                SAVE &amp; PREVIEW ({customSelectedIds.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tell Us What You Need Modal */}
      {showTellUsModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-5 max-w-md mx-auto">
          <div className="w-full bg-white rounded-3xl p-5 space-y-4 fitpro-sheet-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#111827]">Tell us what you need</h3>
              <button
                type="button"
                onClick={() => setShowTellUsModal(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {tellUsSent ? (
              <div className="rounded-2xl bg-[#ECFDF5] p-4 text-sm font-bold text-[#065F46] text-center">
                Thanks! Your training request has been saved.
              </div>
            ) : (
              <>
                <textarea
                  rows={3}
                  value={tellUsNote}
                  onChange={(e) => setTellUsNote(e.target.value)}
                  placeholder="Example: 15-min morning back & shoulder mobility without push-ups..."
                  className="w-full rounded-2xl border border-[#EAECEF] p-3 text-sm text-[#111827]"
                />
                <button
                  type="button"
                  onClick={() => setTellUsSent(true)}
                  className="w-full h-11 rounded-full bg-[#E53935] text-white font-bold text-sm"
                >
                  SUBMIT REQUEST
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

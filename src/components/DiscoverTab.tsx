import React, { useMemo, useState } from 'react';
import { ArrowRight, Clock, Search, X } from 'lucide-react';
import { APP_IMAGES } from '../data/mediaAssets';
import { WORKOUT_ROUTINES } from '../data/workoutsCatalog';
import { WorkoutRoutine } from '../types/fitpro';
import { DiscoverFilterChip, filterWorkoutsByQueryAndChip } from '../utils/fitproLogic';

interface DiscoverTabProps {
  onOpenRoutine: (routine: WorkoutRoutine) => void;
}

const CHIPS: DiscoverFilterChip[] = [
  'All',
  'No Equipment',
  'Equipment',
  '<10 Mins',
  '10-15 Mins',
  '>15 Mins',
  'Chest',
  'Abs',
  'Arm',
  'Leg',
  'Back',
];

export const DiscoverTab: React.FC<DiscoverTabProps> = ({ onOpenRoutine }) => {
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedChip, setSelectedChip] = useState<DiscoverFilterChip>('All');

  const allRoutines = useMemo(() => Object.values(WORKOUT_ROUTINES), []);
  const filtered = useMemo(
    () => filterWorkoutsByQueryAndChip(allRoutines, { query, chip: selectedChip }),
    [allRoutines, query, selectedChip]
  );

  const isFiltering = query.trim().length > 0 || selectedChip !== 'All';

  const picksColumn1 = [WORKOUT_ROUTINES.belly_fat_burner, WORKOUT_ROUTINES.leg_beginner];
  const picksColumn2 = [WORKOUT_ROUTINES.build_wider_shoulders, WORKOUT_ROUTINES.chest_quick_build];
  const fastWorkouts = [
    WORKOUT_ROUTINES.six_min_tabata,
    WORKOUT_ROUTINES.only_4_moves_abs,
    WORKOUT_ROUTINES.morning_warmup,
    WORKOUT_ROUTINES.before_workout_warmup,
  ];
  const stretchItems = allRoutines.filter((r) => r.isWarmupOrStretch);

  return (
    <div className="pb-24 bg-white min-h-screen fitpro-tab-enter">
      {/* Header matching 00:26 */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-4 pt-3.5 pb-2.5 flex items-center justify-between">
        <h1 className="text-[19px] font-extrabold tracking-tight text-[#111827] uppercase">
          DISCOVER
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSearch((s) => !s)}
            aria-label="Toggle search"
            className="w-9 h-9 rounded-full bg-[#F3F4F6] text-[#111827] flex items-center justify-center"
          >
            {showSearch ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setSelectedChip('<10 Mins')}
            aria-label="Quick workouts"
            className="w-9 h-9 rounded-full bg-[#F3F4F6] text-[#111827] flex items-center justify-center"
          >
            <Clock className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="px-4 pt-1 space-y-6">
        {/* Expandable Search & Filter Bar */}
        {(showSearch || isFiltering) && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5 rounded-full bg-[#F3F4F6] px-4 py-2.5">
              <Search className="w-4 h-4 text-[#6B7280] shrink-0" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Tabata, Chest, Abs, Warm-up..."
                className="w-full text-[13px] text-[#111827] placeholder-[#9CA3AF] focus:outline-none bg-transparent"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setSelectedChip(chip)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    selectedChip === chip
                      ? 'bg-[#E53935] text-white'
                      : 'bg-[#F3F4F6] text-[#6B7280]'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {isFiltering ? (
          <div className="divide-y divide-[#F3F4F6]">
            {filtered.map((routine) => (
              <button
                key={routine.id}
                type="button"
                onClick={() => onOpenRoutine(routine)}
                className="w-full flex items-center gap-3.5 py-3 text-left"
              >
                <img
                  src={routine.coverImage}
                  alt={routine.title}
                  className="w-[76px] h-[64px] rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[15px] text-[#111827] truncate">{routine.title}</p>
                  <p className="text-[12px] text-[#6B7280] mt-0.5">
                    {routine.durationMins} mins · {routine.level}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <>
            {/* Top Hero Card matching 00:26 */}
            <button
              type="button"
              onClick={() => onOpenRoutine(WORKOUT_ROUTINES.only_4_moves_abs)}
              className="w-full relative rounded-2xl overflow-hidden h-44 text-left shadow-md"
            >
              <img
                src={APP_IMAGES.demoCoreCrunchStudio}
                alt="Only 4 Moves for Abs"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#111827]/90 via-[#111827]/55 to-transparent" />
              <div className="absolute inset-0 p-5 flex flex-col justify-center max-w-[75%] text-white">
                <h2 className="text-[22px] font-extrabold leading-tight">
                  Only 4 Moves for
                  <br />
                  Abs
                </h2>
                <p className="mt-2 text-[11px] text-white/85 leading-snug">
                  4 simple exercises only! Burn belly fat and firm your abs. Get a flat belly fast!
                </p>
              </div>
            </button>

            {/* Picks for you (2-row horizontal stack matching 00:26) */}
            <section>
              <h2 className="text-[17px] font-bold text-[#111827] mb-2.5">Picks for you</h2>
              <div className="flex gap-4 overflow-x-auto no-scrollbar -mx-4 px-4">
                {[picksColumn1, picksColumn2].map((col, idx) => (
                  <div key={idx} className="shrink-0 w-[290px] divide-y divide-[#F3F4F6]">
                    {col.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => onOpenRoutine(r)}
                        className="w-full flex items-center gap-3 py-2 text-left"
                      >
                        <img
                          src={r.coverImage}
                          alt={r.title}
                          className="w-[72px] h-[60px] rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-[14px] text-[#111827] truncate">
                            {r.title}
                          </p>
                          <p className="text-[12px] text-[#6B7280] mt-0.5">
                            {r.durationMins} min · {r.level}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </section>

            {/* Stay active, stay in shape Banner matching 00:26 */}
            <button
              type="button"
              onClick={() => onOpenRoutine(WORKOUT_ROUTINES.full_body_shred_day1)}
              className="w-full relative rounded-2xl bg-[#EEF2F6] h-28 overflow-hidden p-4 flex items-center justify-between text-left"
            >
              <div className="relative z-10 max-w-[58%]">
                <h3 className="text-[17px] font-extrabold text-[#111827] leading-tight">
                  Stay active,
                  <br />
                  stay in shape
                </h3>
                <p className="text-[11px] text-[#6B7280] mt-1 font-medium">5 workouts</p>
              </div>
              <img
                src={APP_IMAGES.bannerCoupleActive}
                alt="Stay active"
                style={{
                  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 42%)',
                  maskImage: 'linear-gradient(to right, transparent 0%, black 42%)',
                }}
                className="absolute right-0 bottom-0 h-full w-48 object-cover object-top"
              />
            </button>

            {/* For beginners matching 00:32 */}
            <section>
              <h2 className="text-[17px] font-bold text-[#111827] mb-2.5">For beginners</h2>
              <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4">
                {[
                  WORKOUT_ROUTINES.only_4_moves_abs,
                  WORKOUT_ROUTINES.leg_beginner,
                  WORKOUT_ROUTINES.arm_beginner,
                  WORKOUT_ROUTINES.chest_beginner,
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onOpenRoutine(r)}
                    className="relative shrink-0 w-40 h-32 rounded-2xl overflow-hidden text-left shadow-xs"
                  >
                    <img src={r.coverImage} alt={r.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <p className="absolute bottom-2.5 left-3 right-3 text-[13px] font-bold text-white leading-tight">
                      {r.title}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            {/* Fast workout matching 00:35 */}
            <section>
              <h2 className="text-[17px] font-bold text-[#111827] mb-2.5">Fast workout</h2>
              <div className="divide-y divide-[#F3F4F6]">
                {fastWorkouts.slice(0, 3).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onOpenRoutine(r)}
                    className="w-full flex items-center gap-3 py-2 text-left"
                  >
                    <img
                      src={r.coverImage}
                      alt={r.title}
                      className="w-[72px] h-[60px] rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-[14px] text-[#111827] truncate">{r.title}</p>
                      <p className="text-[12px] text-[#6B7280] mt-0.5">
                        {r.durationMins} min · {r.level}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* With Equipment matching 00:38 */}
            <section>
              <h2 className="text-[17px] font-bold text-[#111827] mb-2.5">With Equipment</h2>
              <button
                type="button"
                onClick={() => onOpenRoutine(WORKOUT_ROUTINES.arm_advanced)}
                className="w-full relative rounded-2xl overflow-hidden h-40 text-left shadow-md bg-[#111827]"
              >
                <img
                  src={APP_IMAGES.bannerDumbbellAthlete}
                  alt="With Equipment"
                  className="w-full h-full object-cover object-center opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
                <div className="absolute inset-0 p-4 flex flex-col justify-between max-w-[66%] text-white">
                  <p className="text-[12px] text-white/90 font-medium leading-snug">
                    Boost your results with added resistance for faster, better gains.
                  </p>
                  <span className="inline-flex items-center gap-1.5 w-fit rounded-full bg-white text-[#111827] px-4 py-1.5 text-[12px] font-extrabold">
                    Let&apos;s Go! <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            </section>

            {/* Stretch strip matching 00:39 */}
            <section>
              <h2 className="text-[17px] font-bold text-[#111827] mb-2.5">Stretch</h2>
              <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4">
                {stretchItems.map((sr) => (
                  <button
                    key={sr.id}
                    type="button"
                    onClick={() => onOpenRoutine(sr)}
                    className="shrink-0 w-44 text-left"
                  >
                    <img
                      src={sr.coverImage}
                      alt={sr.title}
                      className="w-44 h-28 rounded-2xl object-cover"
                    />
                    <p className="mt-1.5 text-[13px] font-bold text-[#111827] truncate">
                      {sr.title}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            {/* Body focus 2x2 Dark Grid matching 00:42 */}
            <section>
              <h2 className="text-[17px] font-bold text-[#111827] mb-2.5">Body focus</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Chest', routine: WORKOUT_ROUTINES.chest_beginner },
                  { label: 'Arm & Shoulder', routine: WORKOUT_ROUTINES.arm_beginner },
                  { label: 'Butt & Leg', routine: WORKOUT_ROUTINES.leg_beginner },
                  { label: 'Six pack', routine: WORKOUT_ROUTINES.abs_beginner },
                ].map((box) => (
                  <button
                    key={box.label}
                    type="button"
                    onClick={() => onOpenRoutine(box.routine)}
                    className="relative rounded-2xl bg-[#1E222B] text-white p-4 h-24 flex items-center justify-between overflow-hidden text-left"
                  >
                    <span className="text-[14px] font-bold relative z-10 max-w-[60%]">
                      {box.label}
                    </span>
                    <img
                      src={box.routine.coverImage}
                      alt={box.label}
                      style={{
                        WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 60%)',
                        maskImage: 'linear-gradient(to right, transparent 0%, black 60%)',
                      }}
                      className="absolute right-0 bottom-0 h-full w-24 object-cover opacity-65"
                    />
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};

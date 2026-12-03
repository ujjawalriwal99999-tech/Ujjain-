import { useEffect, useState } from 'react';
import { BoomPopup } from './components/BoomPopup';
import { BottomNav } from './components/BottomNav';
import { DietView } from './components/DietView';
import { HomeView } from './components/HomeView';
import { OnboardingWizard } from './components/OnboardingWizard';
import { ProfileView } from './components/ProfileView';
import { ProgressView } from './components/ProgressView';
import { WorkoutPlayer } from './components/WorkoutPlayer';
import { WorkoutView } from './components/WorkoutView';
import { MEAL_DATABASE } from './data/meals';
import {
  AppState,
  BoomNotification,
  CategoryId,
  CustomFoodEntry,
  DietSettings,
  Exercise,
  FoodPreference,
  MealItem,
  MealSlot,
  NavTab,
  UserProfile,
  WorkoutLog,
  WorkoutMode,
} from './types/fitpro';
import {
  calculateNutritionTargets,
  formatDuration,
  getDateKey,
  pickDefaultMealsForSettings,
} from './utils/fitproLogic';
import { clearAppState, loadAppState, saveAppState } from './utils/storage';

interface ActiveWorkoutSession {
  exercises: Exercise[];
  title: string;
  category: CategoryId | 'custom';
  mode: WorkoutMode;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeSession, setActiveSession] = useState<ActiveWorkoutSession | null>(null);
  const [boomPopup, setBoomPopup] = useState<BoomNotification | null>(null);
  const [reopenOnboarding, setReopenOnboarding] = useState(false);

  const isAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const showBoom = (title: string, subtitle: string, highlight: string) => {
    setBoomPopup({
      id: `boom-${Date.now()}`,
      title,
      subtitle,
      highlight,
    });
  };

  const handleCompleteOnboarding = (profile: UserProfile, dietPreference: FoodPreference) => {
    const updatedDiet: DietSettings = {
      ...state.dietSettings,
      preference: dietPreference,
    };
    const nextDefaults = pickDefaultMealsForSettings(MEAL_DATABASE, updatedDiet, profile.goal);
    const targets = calculateNutritionTargets(profile);

    setState((prev) => ({
      ...prev,
      profile,
      dietSettings: updatedDiet,
      selectedMealsBySlot: nextDefaults,
    }));
    setReopenOnboarding(false);
    setActiveTab('home');
    showBoom(
      'Plan Ready!',
      `Personalized ${profile.fitnessExperience} plan for ${targets.goalLabel} is locked in.`,
      `${targets.targetCalories} kcal · ${targets.targetProteinGrams}g Protein / day`
    );
  };

  const handleSkipOnboarding = () => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        onboardingCompleted: true,
      },
    }));
    setReopenOnboarding(false);
  };

  const handleStartWorkout = (
    exercises: Exercise[],
    title: string,
    category: CategoryId | 'custom'
  ) => {
    if (exercises.length === 0) return;
    setActiveSession({
      exercises,
      title,
      category,
      mode: state.profile.preferredLocation,
    });
  };

  const handleCompleteWorkout = (log: WorkoutLog) => {
    setState((prev) => ({
      ...prev,
      workoutLogs: [log, ...prev.workoutLogs],
    }));
    showBoom(
      'Workout Crushed!',
      `You completed ${log.title} with ${log.exercisesCompleted} exercises.`,
      `+${log.setsCompleted} sets · ${formatDuration(log.durationSeconds)}`
    );
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    setState((prev) => ({
      ...prev,
      profile,
    }));
  };

  const handleChangeWorkoutMode = (mode: WorkoutMode) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        preferredLocation: mode,
      },
    }));
  };

  const handleSaveDietSettings = (dietSettings: DietSettings) => {
    const nextDefaults = pickDefaultMealsForSettings(
      MEAL_DATABASE,
      dietSettings,
      state.profile.goal
    );
    setState((prev) => ({
      ...prev,
      dietSettings,
      selectedMealsBySlot: nextDefaults,
    }));
  };

  const handleToggleMealCompleted = (slot: MealSlot, meal: MealItem) => {
    const todayKey = getDateKey();
    const existingLog = state.mealLogs.find(
      (m) => m.dateKey === todayKey && m.slot === slot
    );
    const willBeCompleted = existingLog ? !existingLog.completed : true;

    setState((prev) => {
      const existingIdx = prev.mealLogs.findIndex(
        (m) => m.dateKey === todayKey && m.slot === slot
      );
      if (existingIdx >= 0) {
        const nextLogs = [...prev.mealLogs];
        const current = nextLogs[existingIdx];
        nextLogs[existingIdx] = {
          ...current,
          completed: !current.completed,
          mealId: meal.id,
          mealName: meal.name,
          completedAt: !current.completed ? new Date().toISOString() : undefined,
        };
        return { ...prev, mealLogs: nextLogs };
      }
      return {
        ...prev,
        mealLogs: [
          ...prev.mealLogs,
          {
            dateKey: todayKey,
            slot,
            mealId: meal.id,
            mealName: meal.name,
            completed: true,
            completedAt: new Date().toISOString(),
          },
        ],
      };
    });

    if (willBeCompleted) {
      showBoom(
        'Meal Logged!',
        `${meal.name} added to your daily nutrition progress.`,
        `+${meal.calories} kcal · +${meal.estimatedMacros.proteinGrams}g Protein`
      );
    }
  };

  const handleReplaceMeal = (slot: MealSlot, mealId: string) => {
    setState((prev) => ({
      ...prev,
      selectedMealsBySlot: {
        ...prev.selectedMealsBySlot,
        [slot]: mealId,
      },
    }));
  };

  const handleAddCustomFood = (entry: CustomFoodEntry) => {
    setState((prev) => ({
      ...prev,
      customFoods: [...prev.customFoods, entry],
    }));
    showBoom(
      'Food Logged!',
      entry.portionDescription
        ? `${entry.name} (${entry.portionDescription}) added to your daily total.`
        : `${entry.name} added to your daily total.`,
      `+${entry.calories ?? 0} kcal · +${entry.proteinGrams ?? 0}g Protein`
    );
  };

  const handleAddGroceryItem = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => {
      if (prev.groceryList.some((g) => g.name.toLowerCase() === trimmed.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        groceryList: [
          { id: `gr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: trimmed, checked: false },
          ...prev.groceryList,
        ],
      };
    });
  };

  const handleToggleGroceryItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      groceryList: prev.groceryList.map((g) =>
        g.id === id ? { ...g, checked: !g.checked } : g
      ),
    }));
  };

  const handleDeleteGroceryItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      groceryList: prev.groceryList.filter((g) => g.id !== id),
    }));
  };

  const handleToggleRoutineHabit = () => {
    const todayKey = getDateKey();
    const currentCompleted = Boolean(state.habitLogs[todayKey]?.routineCompleted);

    setState((prev) => {
      const existing = prev.habitLogs[todayKey] ?? {
        dateKey: todayKey,
        hydrationGlasses: 0,
        sleepHours: 0,
        routineCompleted: false,
      };
      return {
        ...prev,
        habitLogs: {
          ...prev.habitLogs,
          [todayKey]: {
            ...existing,
            routineCompleted: !existing.routineCompleted,
          },
        },
      };
    });

    if (!currentCompleted) {
      showBoom(
        'Daily Routine Done!',
        'You checked off your daily healthy habits.',
        '+20% Daily Progress'
      );
    }
  };

  const handleUpdateHydration = (delta: number) => {
    const todayKey = getDateKey();
    const prevCount = state.habitLogs[todayKey]?.hydrationGlasses ?? 0;
    const nextCount = Math.max(0, Math.min(16, prevCount + delta));

    setState((prev) => {
      const existing = prev.habitLogs[todayKey] ?? {
        dateKey: todayKey,
        hydrationGlasses: 0,
        sleepHours: 0,
        routineCompleted: false,
      };
      return {
        ...prev,
        habitLogs: {
          ...prev.habitLogs,
          [todayKey]: {
            ...existing,
            hydrationGlasses: nextCount,
          },
        },
      };
    });

    if (prevCount < 8 && nextCount >= 8) {
      showBoom(
        '8/8 Hydration Hit!',
        'You reached your full daily water glass goal.',
        '8 / 8 Glasses Complete'
      );
    }
  };

  const handleUpdateSleep = (hours: number) => {
    const todayKey = getDateKey();
    setState((prev) => {
      const existing = prev.habitLogs[todayKey] ?? {
        dateKey: todayKey,
        hydrationGlasses: 0,
        sleepHours: 0,
        routineCompleted: false,
      };
      return {
        ...prev,
        habitLogs: {
          ...prev.habitLogs,
          [todayKey]: {
            ...existing,
            sleepHours: hours,
          },
        },
      };
    });
  };

  const handleClearAllData = () => {
    const fresh = clearAppState();
    setState(fresh);
  };

  const showOnboarding =
    reopenOnboarding || (!state.profile.onboardingCompleted && !isAutostart);

  if (showOnboarding) {
    return (
      <>
        <OnboardingWizard
          initialProfile={state.profile}
          initialDietPreference={state.dietSettings.preference}
          onComplete={handleCompleteOnboarding}
          onSkip={handleSkipOnboarding}
        />
        <BoomPopup notification={boomPopup} onDismiss={() => setBoomPopup(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F8] text-[#171717] pb-24">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        <div key={activeTab} className="fitpro-tab-enter">
          {activeTab === 'home' && (
            <HomeView
              state={state}
              onNavigateTab={setActiveTab}
              onStartQuickWorkout={handleStartWorkout}
              onToggleRoutineHabit={handleToggleRoutineHabit}
            />
          )}

          {activeTab === 'workout' && (
            <WorkoutView
              initialMode={state.profile.preferredLocation}
              onChangeMode={handleChangeWorkoutMode}
              onStartWorkout={handleStartWorkout}
            />
          )}

          {activeTab === 'diet' && (
            <DietView
              profile={state.profile}
              dietSettings={state.dietSettings}
              selectedMealsBySlot={state.selectedMealsBySlot}
              mealLogs={state.mealLogs}
              customFoods={state.customFoods}
              groceryList={state.groceryList}
              onSaveDietSettings={handleSaveDietSettings}
              onToggleMealCompleted={handleToggleMealCompleted}
              onReplaceMeal={handleReplaceMeal}
              onAddCustomFood={handleAddCustomFood}
              onAddGroceryItem={handleAddGroceryItem}
              onToggleGroceryItem={handleToggleGroceryItem}
              onDeleteGroceryItem={handleDeleteGroceryItem}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressView
              state={state}
              onUpdateHydration={handleUpdateHydration}
              onUpdateSleep={handleUpdateSleep}
              onToggleRoutineHabit={handleToggleRoutineHabit}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              state={state}
              onUpdateProfile={handleUpdateProfile}
              onUpdateDietSettings={handleSaveDietSettings}
              onClearAllData={handleClearAllData}
              onOpenOnboarding={() => setReopenOnboarding(true)}
            />
          )}
        </div>
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {activeSession && (
        <WorkoutPlayer
          exercises={activeSession.exercises}
          sessionTitle={activeSession.title}
          category={activeSession.category}
          mode={activeSession.mode}
          onExit={() => setActiveSession(null)}
          onCompleteWorkout={handleCompleteWorkout}
          onReturnHome={() => {
            setActiveSession(null);
            setActiveTab('home');
          }}
        />
      )}

      <BoomPopup notification={boomPopup} onDismiss={() => setBoomPopup(null)} />
    </div>
  );
}

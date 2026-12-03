import React, { useEffect, useState } from 'react';
import { ActiveWorkoutPlayer } from './components/ActiveWorkoutPlayer';
import { BottomNav } from './components/BottomNav';
import { DietTab } from './components/DietTab';
import { DiscoverTab } from './components/DiscoverTab';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ReportTab } from './components/ReportTab';
import { SettingsTab } from './components/SettingsTab';
import { TrainingTab } from './components/TrainingTab';
import { WorkoutPreviewModal } from './components/WorkoutPreviewModal';
import { WORKOUT_ROUTINES } from './data/workoutsCatalog';
import {
  AppState,
  NavTab,
  WorkoutExerciseItem,
  WorkoutHistoryEntry,
  WorkoutRoutine,
} from './types/fitpro';
import { getDailyNutritionSummary } from './utils/dietLogic';
import { getDateKey } from './utils/fitproLogic';
import { clearAppState, loadAppState, saveAppState } from './utils/storage';

interface ActiveSessionContext {
  routine: WorkoutRoutine;
  exercises: WorkoutExerciseItem[];
  challengeId?: string;
  dayNumber?: number;
}

export function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<NavTab>('training');

  const [previewContext, setPreviewContext] = useState<{
    routine: WorkoutRoutine;
    challengeId?: string;
    dayNumber?: number;
  } | null>(null);

  const [activeSession, setActiveSession] = useState<ActiveSessionContext | null>(null);

  // Support ?autostart=1 URL parameter for rapid preview/testing straight to Training dashboard
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !appState.profile.onboardingCompleted) {
      setAppState((prev) => ({
        ...prev,
        profile: { ...prev.profile, onboardingCompleted: true },
      }));
    }
  }, [appState.profile.onboardingCompleted]);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const handleOpenRoutine = (
    routine: WorkoutRoutine,
    challengeId?: string,
    dayNumber?: number
  ) => {
    setPreviewContext({ routine, challengeId, dayNumber });
  };

  const handleStartSession = (exercises: WorkoutExerciseItem[]) => {
    if (!previewContext) return;
    setActiveSession({
      routine: previewContext.routine,
      exercises,
      challengeId: previewContext.challengeId,
      dayNumber: previewContext.dayNumber,
    });
    setPreviewContext(null);
  };

  const handleCompleteSession = (entry: WorkoutHistoryEntry) => {
    setAppState((prev) => {
      const nextDays = { ...prev.completedChallengeDays };
      if (entry.challengeId && entry.dayNumber) {
        const current = nextDays[entry.challengeId] ?? [];
        if (!current.includes(entry.dayNumber)) {
          nextDays[entry.challengeId] = [...current, entry.dayNumber];
        }
      }
      return {
        ...prev,
        history: [entry, ...prev.history],
        completedChallengeDays: nextDays,
      };
    });
    setActiveSession(null);
    setActiveTab('report');
  };

  const handleLogWeight = (weightKg: number) => {
    const todayKey = getDateKey();
    setAppState((prev) => {
      const filtered = prev.weightLogs.filter((w) => w.dateKey !== todayKey);
      return {
        ...prev,
        profile: { ...prev.profile, weightKg },
        weightLogs: [...filtered, { id: `wl-${Date.now()}`, dateKey: todayKey, weightKg }],
      };
    });
  };

  if (!appState.profile.onboardingCompleted) {
    return (
      <div className="min-h-screen bg-[#F5F6FA]">
        <OnboardingFlow
          initialProfile={appState.profile}
          onComplete={(updatedProfile, startImmediately) => {
            setAppState((prev) => ({
              ...prev,
              profile: updatedProfile,
            }));
            if (startImmediately) {
              const starter = WORKOUT_ROUTINES.full_body_shred_day1;
              setPreviewContext({
                routine: starter,
                challengeId: updatedProfile.activeChallengeId,
                dayNumber: 1,
              });
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6FA]">
      <div className="max-w-md mx-auto min-h-screen bg-[#F5F6FA] relative shadow-xl border-x border-[#EAECEF]/70">
        {activeTab === 'training' && (
          <TrainingTab
            profile={appState.profile}
            history={appState.history}
            completedChallengeDays={appState.completedChallengeDays}
            customRoutines={appState.customRoutines}
            onOpenRoutine={handleOpenRoutine}
            onSaveCustomRoutine={(routine) =>
              setAppState((prev) => ({
                ...prev,
                customRoutines: [routine, ...prev.customRoutines],
              }))
            }
            onUpdateWeeklyGoal={(days) =>
              setAppState((prev) => ({
                ...prev,
                profile: { ...prev.profile, weeklyGoalDays: days },
              }))
            }
            onOpenDiscoverSearch={() => setActiveTab('discover')}
            onOpenPremium={() => setActiveTab('settings')}
          />
        )}

        {activeTab === 'discover' && <DiscoverTab onOpenRoutine={handleOpenRoutine} />}

        {activeTab === 'diet' && (
          <DietTab
            dailyCalorieTarget={appState.dailyCalorieTarget}
            favoriteRecipeIds={appState.favoriteRecipeIds}
            loggedMeals={appState.loggedMeals}
            mealPlan={appState.mealPlan}
            groceries={appState.groceries}
            weightKg={appState.profile.weightKg}
            heightCm={appState.profile.heightCm}
            mainGoal={appState.profile.mainGoal}
            todayBurnedKcal={appState.history
              .filter((h) => h.dateKey === getDateKey())
              .reduce((acc, h) => acc + (h.caloriesBurned || 0), 0)}
            onUpdateCalorieTarget={(dailyCalorieTarget) =>
              setAppState((prev) => ({ ...prev, dailyCalorieTarget }))
            }
            onToggleFavorite={(recipeId) =>
              setAppState((prev) => {
                const exists = prev.favoriteRecipeIds.includes(recipeId);
                return {
                  ...prev,
                  favoriteRecipeIds: exists
                    ? prev.favoriteRecipeIds.filter((id) => id !== recipeId)
                    : [recipeId, ...prev.favoriteRecipeIds],
                };
              })
            }
            onLogMeal={(meal) =>
              setAppState((prev) => ({
                ...prev,
                loggedMeals: [
                  {
                    ...meal,
                    id: `lm-${Date.now()}`,
                    dateKey: getDateKey(),
                    loggedAt: new Date().toISOString(),
                  },
                  ...prev.loggedMeals,
                ],
              }))
            }
            onDeleteLoggedMeal={(id) =>
              setAppState((prev) => ({
                ...prev,
                loggedMeals: prev.loggedMeals.filter((m) => m.id !== id),
              }))
            }
            onAddToMealPlan={(recipeId, mealtime) =>
              setAppState((prev) => {
                const exists = prev.mealPlan.some(
                  (m) => m.recipeId === recipeId && m.mealtime === mealtime
                );
                if (exists) return prev;
                return {
                  ...prev,
                  mealPlan: [
                    ...prev.mealPlan,
                    { id: `mp-${Date.now()}`, recipeId, mealtime },
                  ],
                };
              })
            }
            onRemoveFromMealPlan={(id) =>
              setAppState((prev) => ({
                ...prev,
                mealPlan: prev.mealPlan.filter((m) => m.id !== id),
              }))
            }
            onUpdateGroceries={(groceries) =>
              setAppState((prev) => ({ ...prev, groceries }))
            }
          />
        )}

        {activeTab === 'report' && (() => {
          const summary = getDailyNutritionSummary(
            appState.loggedMeals,
            appState.dailyCalorieTarget,
            getDateKey()
          );
          return (
            <ReportTab
              profile={appState.profile}
              history={appState.history}
              weightLogs={appState.weightLogs}
              todayNutrition={{
                calories: summary.calories,
                targetCalories: appState.dailyCalorieTarget,
                proteinG: summary.proteinG,
              }}
              onOpenDiet={() => setActiveTab('diet')}
              onLogWeight={handleLogWeight}
              onUpdateHeight={(heightCm) =>
                setAppState((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, heightCm },
                }))
              }
            />
          );
        })()}

        {activeTab === 'settings' && (
          <SettingsTab
            profile={appState.profile}
            playerSettings={appState.playerSettings}
            onUpdateProfile={(profile) => setAppState((prev) => ({ ...prev, profile }))}
            onUpdatePlayerSettings={(playerSettings) =>
              setAppState((prev) => ({ ...prev, playerSettings }))
            }
            onRetakeOnboarding={() =>
              setAppState((prev) => ({
                ...prev,
                profile: { ...prev.profile, onboardingCompleted: false },
              }))
            }
            onResetAllData={() => setAppState(clearAppState())}
          />
        )}

        <BottomNav activeTab={activeTab} onSelect={setActiveTab} />

        {previewContext && (
          <WorkoutPreviewModal
            routine={previewContext.routine}
            onClose={() => setPreviewContext(null)}
            onStart={handleStartSession}
            onOpenMusicSettings={() => {
              setPreviewContext(null);
              setActiveTab('settings');
            }}
          />
        )}

        {activeSession && (
          <ActiveWorkoutPlayer
            routine={activeSession.routine}
            exercises={activeSession.exercises}
            challengeId={activeSession.challengeId}
            dayNumber={activeSession.dayNumber}
            playerSettings={appState.playerSettings}
            weightKg={appState.profile.weightKg}
            heightCm={appState.profile.heightCm}
            onUpdatePlayerSettings={(playerSettings) =>
              setAppState((prev) => ({ ...prev, playerSettings }))
            }
            onUpdateWeight={handleLogWeight}
            onExit={() => setActiveSession(null)}
            onComplete={handleCompleteSession}
          />
        )}
      </div>
    </div>
  );
}

export default App;

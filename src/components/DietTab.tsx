import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  CalendarPlus,
  Check,
  Clock,
  Flame,
  Heart,
  Plus,
  Search,
  Share2,
  ShoppingCart,
  Star,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { DIET_RECIPES, QUICK_ADD_FOODS, QuickAddFood } from '../data/dietCatalog';
import {
  DietIngredient,
  DietRecipe,
  GroceryItem,
  LoggedMealEntry,
  MainGoalId,
  MealPlanEntry,
  MealtimeType,
} from '../types/fitpro';
import {
  computeRecommendedCalorieTarget,
  DietFilterChip,
  filterDietRecipes,
  getDailyNutritionSummary,
  mergeRecipeIngredientsIntoGroceries,
  toggleGroceryItem,
} from '../utils/dietLogic';
import { getDateKey } from '../utils/fitproLogic';

type DietSubTab = 'recipes' | 'plan' | 'log' | 'groceries';

interface DietTabProps {
  dailyCalorieTarget: number;
  favoriteRecipeIds: string[];
  loggedMeals: LoggedMealEntry[];
  mealPlan: MealPlanEntry[];
  groceries: GroceryItem[];
  weightKg: number;
  heightCm: number;
  mainGoal: MainGoalId;
  todayBurnedKcal: number;
  onUpdateCalorieTarget: (target: number) => void;
  onToggleFavorite: (recipeId: string) => void;
  onLogMeal: (meal: Omit<LoggedMealEntry, 'id' | 'dateKey' | 'loggedAt'>) => void;
  onDeleteLoggedMeal: (id: string) => void;
  onAddToMealPlan: (recipeId: string, mealtime: MealtimeType) => void;
  onRemoveFromMealPlan: (id: string) => void;
  onUpdateGroceries: (items: GroceryItem[]) => void;
}

const FILTER_CHIPS: DietFilterChip[] = [
  'All',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snack',
  'High Protein',
  'Fat Loss',
  'Vegetarian',
];

const MEALTIME_ORDER: MealtimeType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

const RecipeVisual: React.FC<{ recipe: DietRecipe; hero?: boolean }> = ({ recipe, hero = false }) => {
  if (recipe.coverImage) {
    return (
      <img
        src={recipe.coverImage}
        alt={recipe.title}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${recipe.accentGradient} flex flex-col items-center justify-center p-4 text-white relative overflow-hidden`}
    >
      <div className="w-20 h-20 rounded-full bg-white/15 border border-white/25 flex items-center justify-center mb-2">
        <Utensils className={hero ? 'w-9 h-9 text-white' : 'w-7 h-7 text-white'} />
      </div>
      <span className="text-[11px] font-bold uppercase tracking-wider opacity-90">
        {recipe.goalTag}
      </span>
      <span className="text-xs font-extrabold mt-0.5 tabular-nums">
        {recipe.proteinG}g Protein · {recipe.calories} kcal
      </span>
    </div>
  );
};

export const DietTab: React.FC<DietTabProps> = ({
  dailyCalorieTarget,
  favoriteRecipeIds,
  loggedMeals,
  mealPlan,
  groceries,
  weightKg,
  heightCm,
  mainGoal,
  todayBurnedKcal,
  onUpdateCalorieTarget,
  onToggleFavorite,
  onLogMeal,
  onDeleteLoggedMeal,
  onAddToMealPlan,
  onRemoveFromMealPlan,
  onUpdateGroceries,
}) => {
  const [subTab, setSubTab] = useState<DietSubTab>('recipes');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChip, setActiveChip] = useState<DietFilterChip>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [selectedRecipe, setSelectedRecipe] = useState<DietRecipe | null>(null);
  const [detailTab, setDetailTab] = useState<'Ingredients' | 'Instructions' | 'Cookware'>('Ingredients');
  const [swappedMap, setSwappedMap] = useState<Record<string, { name: string; caloriesDelta: number; proteinDelta: number }>>({});
  const [swapPickerIngredient, setSwapPickerIngredient] = useState<DietIngredient | null>(null);

  const [showQuickAddModal, setShowQuickAddModal] = useState(false);
  const [customFoodName, setCustomFoodName] = useState('');
  const [customFoodKcal, setCustomFoodKcal] = useState('250');
  const [customFoodProtein, setCustomFoodProtein] = useState('18');
  const [customFoodMealtime, setCustomFoodMealtime] = useState<MealtimeType>('Lunch');

  const [newGroceryName, setNewGroceryName] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [targetInput, setTargetInput] = useState(String(dailyCalorieTarget));

  const todayKey = getDateKey();
  const nutritionSummary = useMemo(
    () => getDailyNutritionSummary(loggedMeals, dailyCalorieTarget, todayKey),
    [loggedMeals, dailyCalorieTarget, todayKey]
  );

  const todayMealsList = useMemo(
    () => loggedMeals.filter((m) => m.dateKey === todayKey),
    [loggedMeals, todayKey]
  );

  const filteredRecipes = useMemo(
    () =>
      filterDietRecipes(DIET_RECIPES, {
        query: searchQuery,
        chip: activeChip,
        favoritesOnly,
        favoriteIds: favoriteRecipeIds,
      }),
    [searchQuery, activeChip, favoritesOnly, favoriteRecipeIds]
  );

  const notify = (msg: string) => {
    setFeedbackBanner(msg);
    window.setTimeout(() => {
      setFeedbackBanner((cur) => (cur === msg ? null : cur));
    }, 2400);
  };

  const getAdjustedMacros = (recipe: DietRecipe) => {
    let calDelta = 0;
    let proDelta = 0;
    recipe.ingredients.forEach((ing) => {
      const swap = swappedMap[ing.id];
      if (swap) {
        calDelta += swap.caloriesDelta;
        proDelta += swap.proteinDelta;
      }
    });
    return {
      calories: Math.max(80, recipe.calories + calDelta),
      proteinG: Math.max(1, recipe.proteinG + proDelta),
    };
  };

  const handleLogRecipe = (recipe: DietRecipe) => {
    const adjusted = getAdjustedMacros(recipe);
    onLogMeal({
      recipeId: recipe.id,
      title: recipe.title,
      mealtime: recipe.mealtime,
      calories: adjusted.calories,
      proteinG: adjusted.proteinG,
      carbsG: recipe.carbsG,
      fatG: recipe.fatG,
    });
    notify(`Logged ${recipe.title} (${adjusted.calories} kcal)`);
  };

  const handleLogQuickFood = (food: QuickAddFood) => {
    onLogMeal({
      recipeId: food.id,
      title: food.title,
      mealtime: food.mealtime,
      calories: food.calories,
      proteinG: food.proteinG,
      carbsG: food.carbsG,
      fatG: food.fatG,
    });
    notify(`Logged ${food.title} (+${food.calories} kcal)`);
  };

  const handleShareRecipe = async (recipe: DietRecipe) => {
    const summaryText = `${recipe.title} · ${recipe.calories} kcal · ${recipe.proteinG}g protein (${recipe.durationMins} min) — FitPro Diet`;
    try {
      if (document.hasFocus() && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
        notify('Recipe summary copied to clipboard');
        return;
      }
    } catch {
      // Fallback handled cleanly
    }
    notify(`${recipe.title} ready to share`);
  };

  const recommendedTarget = useMemo(
    () => computeRecommendedCalorieTarget(weightKg, heightCm, mainGoal),
    [weightKg, heightCm, mainGoal]
  );

  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (nutritionSummary.percentOfTarget / 100) * ringCircumference;

  return (
    <div className="pb-24 bg-[#F5F6FA] min-h-screen fitpro-tab-enter">
      {/* Top Bar inspired by Eatr header + FitPro Red/White */}
      <header className="sticky top-0 z-20 bg-white px-4 pt-3.5 pb-3 border-b border-[#F1F2F4]">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-[19px] font-extrabold tracking-tight text-[#111827] uppercase">
            DIET
          </h1>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFavoritesOnly((f) => !f);
                setSubTab('recipes');
              }}
              aria-label="Filter favorite recipes"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
                favoritesOnly
                  ? 'bg-[#FEF2F2] text-[#E53935]'
                  : 'bg-[#F5F6FA] text-[#4B5563]'
              }`}
            >
              <Heart className={`w-4 h-4 ${favoritesOnly ? 'fill-[#E53935]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setShowQuickAddModal(true)}
              aria-label="Quick log meal"
              className="w-9 h-9 rounded-full bg-[#F5F6FA] text-[#111827] flex items-center justify-center hover:bg-[#EAECEF]"
            >
              <Plus className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setSubTab('log')}
              className="rounded-full bg-[#FEF2F2] border border-[#FECACA] px-3 py-1.5 text-xs font-extrabold text-[#E53935] tabular-nums"
            >
              {nutritionSummary.calories} kcal
            </button>
          </div>
        </div>

        {/* Sub-navigation bar matching the Diet video tabs: Recipes / Plan / Log / Groceries */}
        <div className="grid grid-cols-4 gap-1.5 mt-3 bg-[#F5F6FA] p-1 rounded-2xl">
          {(
            [
              { id: 'recipes', label: 'Recipes', Icon: Utensils },
              { id: 'plan', label: 'Plan', Icon: CalendarPlus },
              { id: 'log', label: 'Log', Icon: Flame },
              { id: 'groceries', label: 'Groceries', Icon: ShoppingCart },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = subTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-bold transition ${
                  active
                    ? 'bg-white text-[#E53935] shadow-sm'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Non-blocking feedback toast */}
      {feedbackBanner && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 rounded-full bg-[#111827] text-white px-4 py-2 text-xs font-bold shadow-lg whitespace-nowrap">
          {feedbackBanner}
        </div>
      )}

      {/* ==================== 1. RECIPES GRID VIEW (Matching video 00:00 - 00:30) ==================== */}
      {subTab === 'recipes' && (
        <div className="px-4 pt-4 space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recipes, protein, ingredients..."
              className="w-full rounded-full bg-white border border-[#EAECEF] pl-10 pr-9 py-2.5 text-[14px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E53935]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear recipe search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Horizontal Filter Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {FILTER_CHIPS.map((chip) => {
              const active = activeChip === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setActiveChip(chip)}
                  className={`shrink-0 px-4 py-1.5 rounded-full text-[12px] font-bold transition whitespace-nowrap ${
                    active
                      ? 'bg-[#E53935] text-white'
                      : 'bg-white text-[#4B5563] border border-[#EAECEF] hover:border-[#D1D5DB]'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          {/* Compact Daily Intake Progress Strip */}
          <div className="rounded-2xl bg-white p-3.5 flex items-center justify-between border border-[#F1F2F4]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                Today&apos;s Intake
              </p>
              <p className="text-sm font-extrabold text-[#111827] tabular-nums mt-0.5">
                {nutritionSummary.calories} / {dailyCalorieTarget} kcal ·{' '}
                <span className="text-[#E53935]">{nutritionSummary.proteinG}g protein</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubTab('log')}
              className="rounded-full bg-[#FEF2F2] text-[#E53935] px-3 py-1.5 text-xs font-bold shrink-0"
            >
              Daily Log
            </button>
          </div>

          {/* 2-Column Food Cards Grid matching Eatr video */}
          {filteredRecipes.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center">
              <p className="text-sm font-bold text-[#111827]">No matching recipes found</p>
              <p className="text-xs text-[#6B7280] mt-1">
                Try clearing filters or searching another ingredient.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveChip('All');
                  setFavoritesOnly(false);
                }}
                className="mt-3 rounded-full bg-[#E53935] text-white px-4 py-2 text-xs font-bold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filteredRecipes.map((recipe) => {
                const isFav = favoriteRecipeIds.includes(recipe.id);
                return (
                  <div
                    key={recipe.id}
                    className="rounded-2xl bg-white overflow-hidden border border-[#F1F2F4] flex flex-col"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#F3F4F6]">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRecipe(recipe);
                          setDetailTab('Ingredients');
                        }}
                        className="w-full h-full block text-left"
                        aria-label={`Open ${recipe.title}`}
                      >
                        <RecipeVisual recipe={recipe} />
                      </button>

                      {/* Favorite Heart Top Right */}
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(recipe.id)}
                        aria-label={isFav ? `Remove ${recipe.title} from favorites` : `Favorite ${recipe.title}`}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/45 backdrop-blur-sm flex items-center justify-center text-white"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isFav ? 'fill-[#E53935] text-[#E53935]' : 'text-white'
                          }`}
                        />
                      </button>

                      {/* Prep time pill Bottom Left */}
                      <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-black/65 text-white px-2.5 py-0.5 text-[11px] font-bold tabular-nums">
                        {recipe.durationMins} min
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRecipe(recipe);
                        setDetailTab('Ingredients');
                      }}
                      className="p-2.5 text-left flex-1 flex flex-col justify-between"
                    >
                      <h3 className="text-[13px] font-bold text-[#111827] leading-snug line-clamp-2">
                        {recipe.title}
                      </h3>
                      <p className="text-[11px] font-medium text-[#6B7280] mt-1 tabular-nums">
                        {recipe.calories} kcal · {recipe.proteinG}g protein
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== 2. MEAL PLAN SUB-TAB ==================== */}
      {subTab === 'plan' && (
        <div className="px-4 pt-4 space-y-4">
          <div className="rounded-2xl bg-white p-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[#111827]">Daily Meal Plan</h2>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Tap Log to track any planned meal toward today&apos;s goal
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                let updated = [...groceries];
                mealPlan.forEach((mp) => {
                  const r = DIET_RECIPES.find((rec) => rec.id === mp.recipeId);
                  if (r) updated = mergeRecipeIngredientsIntoGroceries(updated, r);
                });
                onUpdateGroceries(updated);
                notify('Plan ingredients added to Groceries');
                setSubTab('groceries');
              }}
              className="rounded-full bg-[#E53935] text-white px-3.5 py-1.5 text-xs font-bold shrink-0"
            >
              Sync Groceries
            </button>
          </div>

          {MEALTIME_ORDER.map((slot) => {
            const slotEntries = mealPlan.filter((m) => m.mealtime === slot);
            return (
              <section key={slot} className="rounded-2xl bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#111827]">{slot}</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChip(slot);
                      setSubTab('recipes');
                    }}
                    className="text-xs font-bold text-[#E53935]"
                  >
                    + Browse {slot}
                  </button>
                </div>

                {slotEntries.length === 0 ? (
                  <p className="text-xs text-[#9CA3AF] py-2">
                    No recipe scheduled for {slot.toLowerCase()} yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {slotEntries.map((entry) => {
                      const recipe = DIET_RECIPES.find((r) => r.id === entry.recipeId);
                      if (!recipe) return null;
                      return (
                        <div
                          key={entry.id}
                          className="flex items-center gap-3 rounded-xl bg-[#F5F6FA] p-2.5"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedRecipe(recipe)}
                            className="w-14 h-12 rounded-xl overflow-hidden shrink-0"
                          >
                            <RecipeVisual recipe={recipe} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedRecipe(recipe)}
                            className="flex-1 min-w-0 text-left"
                          >
                            <p className="text-xs font-bold text-[#111827] truncate">
                              {recipe.title}
                            </p>
                            <p className="text-[11px] text-[#6B7280] tabular-nums">
                              {recipe.calories} kcal · {recipe.proteinG}g protein
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleLogRecipe(recipe)}
                            className="rounded-full bg-[#E53935] text-white px-3 py-1.5 text-[11px] font-bold shrink-0"
                          >
                            Log
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFromMealPlan(entry.id)}
                            aria-label={`Remove ${recipe.title} from plan`}
                            className="w-7 h-7 rounded-full text-[#9CA3AF] hover:text-[#E53935] flex items-center justify-center"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* ==================== 3. DAILY LOG & MACROS SUB-TAB ==================== */}
      {subTab === 'log' && (
        <div className="px-4 pt-4 space-y-4">
          {/* Calorie Ring Summary Card */}
          <section className="rounded-2xl bg-white p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-extrabold text-[#111827]">Daily Nutrition</h2>
              <button
                type="button"
                onClick={() => {
                  setTargetInput(String(dailyCalorieTarget));
                  setShowTargetModal(true);
                }}
                className="text-xs font-bold text-[#E53935]"
              >
                Goal: {dailyCalorieTarget} kcal
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 110 110">
                  <circle
                    cx="55"
                    cy="55"
                    r={ringRadius}
                    fill="none"
                    stroke="#F3F4F6"
                    strokeWidth="9"
                  />
                  <circle
                    cx="55"
                    cy="55"
                    r={ringRadius}
                    fill="none"
                    stroke="#E53935"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-lg font-extrabold text-[#111827] tabular-nums leading-none">
                    {nutritionSummary.remainingCalories}
                  </span>
                  <span className="text-[10px] font-semibold text-[#6B7280] mt-1">kcal left</span>
                </div>
              </div>

              <div className="flex-1 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#F5F6FA] p-2.5">
                  <p className="text-[11px] text-[#6B7280] font-semibold">Eaten</p>
                  <p className="text-base font-extrabold text-[#111827] tabular-nums">
                    {nutritionSummary.calories}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FEF2F2] p-2.5">
                  <p className="text-[11px] text-[#E53935] font-semibold">Burned</p>
                  <p className="text-base font-extrabold text-[#E53935] tabular-nums">
                    {Math.round(todayBurnedKcal)} kcal
                  </p>
                </div>
              </div>
            </div>

            {/* Macros Breakdown */}
            <div className="grid grid-cols-3 gap-2.5 mt-4 pt-3 border-t border-[#F3F4F6]">
              {[
                { label: 'Protein', val: nutritionSummary.proteinG, goal: 140, color: 'bg-[#E53935]' },
                { label: 'Carbs', val: nutritionSummary.carbsG, goal: 240, color: 'bg-[#F59E0B]' },
                { label: 'Fat', val: nutritionSummary.fatG, goal: 70, color: 'bg-[#22A06B]' },
              ].map((m) => {
                const pct = Math.min(100, Math.round((m.val / m.goal) * 100));
                return (
                  <div key={m.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#374151]">{m.label}</span>
                      <span className="font-semibold text-[#6B7280] tabular-nums">{m.val}g</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#F3F4F6] overflow-hidden">
                      <div className={`h-full rounded-full ${m.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Quick-Add Everyday Indian & Gym Staples */}
          <section className="rounded-2xl bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#111827]">Quick Log Foods</h3>
              <button
                type="button"
                onClick={() => setShowQuickAddModal(true)}
                className="text-xs font-bold text-[#E53935]"
              >
                + Custom Entry
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {QUICK_ADD_FOODS.map((food) => (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => handleLogQuickFood(food)}
                  className="rounded-xl border border-[#EAECEF] bg-[#F9FAFB] hover:border-[#E53935] p-2.5 text-left transition"
                >
                  <p className="text-xs font-bold text-[#111827] truncate">{food.title}</p>
                  <p className="text-[11px] text-[#6B7280] tabular-nums mt-0.5">
                    {food.calories} kcal · {food.proteinG}g P
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* Today's Logged Meals List */}
          <section className="rounded-2xl bg-white p-4 space-y-2.5">
            <h3 className="text-sm font-extrabold text-[#111827]">
              Today&apos;s Meals ({todayMealsList.length})
            </h3>
            {todayMealsList.length === 0 ? (
              <p className="text-xs text-[#9CA3AF] py-3 text-center">
                No meals logged today yet. Tap any recipe or quick-log item above!
              </p>
            ) : (
              todayMealsList.map((meal) => (
                <div
                  key={meal.id}
                  className="flex items-center justify-between rounded-xl bg-[#F5F6FA] px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#111827] truncate">{meal.title}</p>
                    <p className="text-[11px] text-[#6B7280] tabular-nums">
                      {meal.mealtime} · {meal.proteinG}g protein · {meal.carbsG}g carbs
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-extrabold text-[#E53935] tabular-nums">
                      {meal.calories} kcal
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteLoggedMeal(meal.id)}
                      aria-label={`Delete ${meal.title}`}
                      className="w-7 h-7 rounded-full text-[#9CA3AF] hover:text-[#E53935] flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      )}

      {/* ==================== 4. GROCERIES CHECKLIST SUB-TAB ==================== */}
      {subTab === 'groceries' && (
        <div className="px-4 pt-4 space-y-4">
          <div className="rounded-2xl bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#111827]">Grocery List</h2>
                <p className="text-xs text-[#6B7280] tabular-nums">
                  {groceries.filter((g) => g.checked).length} of {groceries.length} items packed
                </p>
              </div>
              {groceries.some((g) => g.checked) && (
                <button
                  type="button"
                  onClick={() => onUpdateGroceries(groceries.filter((g) => !g.checked))}
                  className="text-xs font-bold text-[#E53935]"
                >
                  Clear checked
                </button>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = newGroceryName.trim();
                if (!trimmed) return;
                onUpdateGroceries([
                  {
                    id: `gr-custom-${Date.now()}`,
                    name: trimmed,
                    amount: '1 pack',
                    category: 'Custom',
                    checked: false,
                  },
                  ...groceries,
                ]);
                setNewGroceryName('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newGroceryName}
                onChange={(e) => setNewGroceryName(e.target.value)}
                placeholder="Add item (e.g. Paneer 200g)..."
                className="flex-1 rounded-full border border-[#EAECEF] px-4 py-2 text-xs text-[#111827] focus:outline-none focus:border-[#E53935]"
              />
              <button
                type="submit"
                className="rounded-full bg-[#E53935] text-white px-4 py-2 text-xs font-bold shrink-0"
              >
                Add
              </button>
            </form>

            <div className="divide-y divide-[#F3F4F6]">
              {groceries.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateGroceries(toggleGroceryItem(groceries, item.id))}
                  className="w-full py-3 flex items-center gap-3 text-left"
                >
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                      item.checked
                        ? 'bg-[#E53935] border-[#E53935] text-white'
                        : 'border-[#D1D5DB] bg-white'
                    }`}
                  >
                    {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-semibold truncate ${
                        item.checked ? 'line-through text-[#9CA3AF]' : 'text-[#111827]'
                      }`}
                    >
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#6B7280]">
                      {item.amount} · {item.category}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== RECIPE DETAIL MODAL (Matching video 00:06 - 00:11) ==================== */}
      {selectedRecipe && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white h-[94vh] rounded-t-3xl flex flex-col overflow-hidden fitpro-sheet-up">
            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto">
              {/* Top Hero Food Image */}
              <div className="relative h-64 bg-[#111827]">
                <RecipeVisual recipe={selectedRecipe} hero />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRecipe(null);
                    setSwapPickerIngredient(null);
                  }}
                  aria-label="Close recipe"
                  className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white/90 text-[#111827] flex items-center justify-center shadow"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                {selectedRecipe.isVegetarian && (
                  <span className="absolute top-4 right-4 rounded-full bg-[#22A06B] text-white px-3 py-1 text-[11px] font-bold">
                    Veg
                  </span>
                )}
              </div>

              <div className="-mt-4 rounded-t-3xl bg-white relative px-5 pt-5 pb-6 space-y-5">
                {/* Quick Metadata Row (matching 00:06: time, kcal, rating) */}
                <div className="flex items-center gap-4 text-xs font-semibold text-[#4B5563] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#E53935]" />
                    {selectedRecipe.durationMins} min
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-[#E53935]" />
                    {getAdjustedMacros(selectedRecipe).calories} kcal
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                    {selectedRecipe.rating} ({selectedRecipe.ratingCount})
                  </span>
                </div>

                {/* Title */}
                <h2 className="text-xl font-extrabold text-[#111827] leading-tight">
                  {selectedRecipe.title}
                </h2>

                {/* 4 Action Buttons: Log · Add · Share · Favorite (matching 00:06) */}
                <div className="grid grid-cols-4 gap-2 py-2 border-y border-[#F1F2F4]">
                  <button
                    type="button"
                    onClick={() => handleLogRecipe(selectedRecipe)}
                    className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-[#FEF2F2] text-[#111827]"
                  >
                    <Check className="w-5 h-5 text-[#E53935]" />
                    <span className="text-[11px] font-bold">Log</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAddToMealPlan(selectedRecipe.id, selectedRecipe.mealtime);
                      notify(`Added to ${selectedRecipe.mealtime} Plan`);
                    }}
                    className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-[#F5F6FA] text-[#111827]"
                  >
                    <CalendarPlus className="w-5 h-5 text-[#374151]" />
                    <span className="text-[11px] font-bold">Add</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShareRecipe(selectedRecipe)}
                    className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-[#F5F6FA] text-[#111827]"
                  >
                    <Share2 className="w-5 h-5 text-[#374151]" />
                    <span className="text-[11px] font-bold">Share</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(selectedRecipe.id)}
                    className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-[#FEF2F2] text-[#111827]"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        favoriteRecipeIds.includes(selectedRecipe.id)
                          ? 'fill-[#E53935] text-[#E53935]'
                          : 'text-[#374151]'
                      }`}
                    />
                    <span className="text-[11px] font-bold">Save</span>
                  </button>
                </div>

                {/* Unlocked Nutrition Info (zero paywall!) */}
                <div className="rounded-2xl bg-[#F5F6FA] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[#111827]">Nutrition info</h3>
                    <span className="text-[11px] font-bold text-[#E53935] tabular-nums">
                      {Math.round(
                        (getAdjustedMacros(selectedRecipe).calories / dailyCalorieTarget) * 100
                      )}
                      % of daily goal
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="rounded-xl bg-white p-2">
                      <p className="text-sm font-extrabold text-[#E53935] tabular-nums">
                        {getAdjustedMacros(selectedRecipe).proteinG}g
                      </p>
                      <p className="text-[10px] font-semibold text-[#6B7280]">Protein</p>
                    </div>
                    <div className="rounded-xl bg-white p-2">
                      <p className="text-sm font-extrabold text-[#111827] tabular-nums">
                        {selectedRecipe.carbsG}g
                      </p>
                      <p className="text-[10px] font-semibold text-[#6B7280]">Carbs</p>
                    </div>
                    <div className="rounded-xl bg-white p-2">
                      <p className="text-sm font-extrabold text-[#111827] tabular-nums">
                        {selectedRecipe.fatG}g
                      </p>
                      <p className="text-[10px] font-semibold text-[#6B7280]">Fat</p>
                    </div>
                    <div className="rounded-xl bg-white p-2">
                      <p className="text-sm font-extrabold text-[#22A06B] tabular-nums">
                        {selectedRecipe.fiberG}g
                      </p>
                      <p className="text-[10px] font-semibold text-[#6B7280]">Fiber</p>
                    </div>
                  </div>
                </div>

                {/* Segmented Tabs: Ingredients / Instructions / Cookware (matching 00:06) */}
                <div className="grid grid-cols-3 gap-1.5 bg-[#F5F6FA] p-1 rounded-2xl">
                  {(['Ingredients', 'Instructions', 'Cookware'] as const).map((tab) => {
                    const active = detailTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setDetailTab(tab)}
                        className={`py-2 rounded-xl text-xs font-bold transition ${
                          active
                            ? 'bg-[#111827] text-white'
                            : 'text-[#6B7280] hover:text-[#111827]'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                {/* Tab Content */}
                {detailTab === 'Ingredients' && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-[#6B7280]">
                        Tap any ingredient with Swap to customize
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateGroceries(
                            mergeRecipeIngredientsIntoGroceries(groceries, selectedRecipe)
                          );
                          notify('Ingredients added to Groceries');
                        }}
                        className="text-xs font-bold text-[#E53935]"
                      >
                        + Add to Groceries
                      </button>
                    </div>

                    {selectedRecipe.ingredients.map((ing) => {
                      const activeSwap = swappedMap[ing.id];
                      const hasSwaps = Boolean(ing.swaps && ing.swaps.length > 0);
                      return (
                        <div
                          key={ing.id}
                          className="flex items-center justify-between rounded-xl border border-[#EAECEF] px-3.5 py-2.5"
                        >
                          <div>
                            <p className="text-sm font-bold text-[#111827]">
                              {activeSwap ? activeSwap.name : ing.name}
                            </p>
                            <p className="text-xs text-[#6B7280] tabular-nums">
                              {ing.amount} · {Math.max(5, ing.calories + (activeSwap?.caloriesDelta ?? 0))} kcal
                            </p>
                          </div>
                          {hasSwaps && (
                            <button
                              type="button"
                              onClick={() => setSwapPickerIngredient(ing)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] text-[#E53935] px-2.5 py-1 text-[11px] font-bold"
                            >
                              <ArrowLeftRight className="w-3 h-3" /> Swap
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {detailTab === 'Instructions' && (
                  <div className="space-y-3">
                    {selectedRecipe.instructions.map((step, idx) => (
                      <div key={idx} className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#E53935] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <p className="text-sm text-[#374151] leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>
                )}

                {detailTab === 'Cookware' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {selectedRecipe.cookware.map((item) => (
                      <div
                        key={item}
                        className="rounded-xl bg-[#F5F6FA] px-3.5 py-3 text-xs font-bold text-[#111827]"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Log Sticky CTA */}
            <div className="p-4 border-t border-[#EAECEF] bg-white">
              <button
                type="button"
                onClick={() => handleLogRecipe(selectedRecipe)}
                className="w-full h-12 rounded-full bg-gradient-to-r from-[#E53935] to-[#C62828] text-white font-bold text-sm shadow-lg shadow-[#E53935]/20"
              >
                Log Meal ({getAdjustedMacros(selectedRecipe).calories} kcal)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== INGREDIENT SWAP SHEET (Matching video 00:08) ==================== */}
      {swapPickerIngredient && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-end justify-center max-w-md mx-auto">
          <div className="w-full bg-white rounded-t-3xl p-5 space-y-4 fitpro-sheet-up">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#111827]">See possible swaps</h3>
                <p className="text-xs text-[#6B7280]">
                  Replace {swapPickerIngredient.name} with:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSwapPickerIngredient(null)}
                aria-label="Close ingredient swaps"
                className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {swapPickerIngredient.swaps?.map((opt) => (
                <button
                  key={opt.name}
                  type="button"
                  onClick={() => {
                    setSwappedMap((prev) => ({
                      ...prev,
                      [swapPickerIngredient.id]: {
                        name: opt.name,
                        caloriesDelta: opt.caloriesDelta,
                        proteinDelta: opt.proteinDelta,
                      },
                    }));
                    setSwapPickerIngredient(null);
                    notify(`Swapped to ${opt.name}`);
                  }}
                  className="w-full rounded-2xl border border-[#EAECEF] hover:border-[#E53935] p-3.5 text-left transition"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-[#111827]">{opt.name}</p>
                    <span className="text-xs font-bold text-[#E53935] tabular-nums">
                      {opt.caloriesDelta >= 0 ? `+${opt.caloriesDelta}` : opt.caloriesDelta} kcal
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-0.5">{opt.note}</p>
                </button>
              ))}
              {swappedMap[swapPickerIngredient.id] && (
                <button
                  type="button"
                  onClick={() => {
                    setSwappedMap((prev) => {
                      const copy = { ...prev };
                      delete copy[swapPickerIngredient.id];
                      return copy;
                    });
                    setSwapPickerIngredient(null);
                  }}
                  className="w-full py-2.5 text-xs font-bold text-[#6B7280]"
                >
                  Restore original ({swapPickerIngredient.name})
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== CUSTOM QUICK MEAL LOG MODAL ==================== */}
      {showQuickAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-5 max-w-md mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const name = customFoodName.trim();
              const kcal = Number(customFoodKcal);
              const prot = Number(customFoodProtein);
              if (!name || !Number.isFinite(kcal) || kcal <= 0) return;
              onLogMeal({
                recipeId: `custom-${Date.now()}`,
                title: name,
                mealtime: customFoodMealtime,
                calories: Math.round(kcal),
                proteinG: Math.max(0, Math.round(Number.isFinite(prot) ? prot : 0)),
                carbsG: Math.round((kcal * 0.45) / 4),
                fatG: Math.round((kcal * 0.25) / 9),
              });
              setCustomFoodName('');
              setShowQuickAddModal(false);
              notify(`Logged ${name}`);
            }}
            className="w-full bg-white rounded-3xl p-5 space-y-4 fitpro-sheet-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#111827]">Quick Log Meal</h3>
              <button
                type="button"
                onClick={() => setShowQuickAddModal(false)}
                aria-label="Close quick add meal"
                className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-[#6B7280]">Food or Dish Name</label>
                <input
                  type="text"
                  required
                  value={customFoodName}
                  onChange={(e) => setCustomFoodName(e.target.value)}
                  placeholder="e.g. Grilled Chicken + Rice"
                  className="mt-1 w-full rounded-xl border border-[#EAECEF] px-3.5 py-2.5 text-sm text-[#111827]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#6B7280]">Calories (kcal)</label>
                  <input
                    type="number"
                    required
                    min={10}
                    max={3000}
                    value={customFoodKcal}
                    onChange={(e) => setCustomFoodKcal(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#EAECEF] px-3.5 py-2.5 text-sm font-bold text-[#111827] tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#6B7280]">Protein (g)</label>
                  <input
                    type="number"
                    min={0}
                    max={250}
                    value={customFoodProtein}
                    onChange={(e) => setCustomFoodProtein(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#EAECEF] px-3.5 py-2.5 text-sm font-bold text-[#111827] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {MEALTIME_ORDER.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCustomFoodMealtime(m)}
                    className={`py-2 rounded-xl text-[11px] font-bold ${
                      customFoodMealtime === m
                        ? 'bg-[#E53935] text-white'
                        : 'bg-[#F5F6FA] text-[#4B5563]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#E53935] text-white font-bold text-sm"
            >
              Add to Daily Log
            </button>
          </form>
        </div>
      )}

      {/* ==================== DAILY CALORIE TARGET MODAL ==================== */}
      {showTargetModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-5 max-w-md mx-auto">
          <div className="w-full bg-white rounded-3xl p-5 space-y-4 fitpro-sheet-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#111827]">Daily Calorie Goal</h3>
              <button
                type="button"
                onClick={() => setShowTargetModal(false)}
                aria-label="Close calorie goal"
                className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#6B7280]">
              Recommended for your stats: <span className="font-bold text-[#111827]">{recommendedTarget} kcal</span>
            </p>
            <input
              type="number"
              min={1200}
              max={4500}
              step={50}
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="w-full rounded-2xl border border-[#EAECEF] px-4 py-3 text-xl font-extrabold text-center text-[#111827] tabular-nums"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTargetInput(String(recommendedTarget))}
                className="flex-1 h-11 rounded-full border border-[#EAECEF] text-xs font-bold text-[#374151]"
              >
                Use Recommended
              </button>
              <button
                type="button"
                onClick={() => {
                  const val = Number(targetInput);
                  if (Number.isFinite(val) && val >= 1200) {
                    onUpdateCalorieTarget(Math.round(val));
                  }
                  setShowTargetModal(false);
                }}
                className="flex-1 h-11 rounded-full bg-[#E53935] text-white text-xs font-bold"
              >
                Save Goal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

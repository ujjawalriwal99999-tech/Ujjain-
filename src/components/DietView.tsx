import React, { useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Clock,
  Flame,
  Loader2,
  Plus,
  RefreshCw,
  Settings2,
  ShoppingBasket,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { MEAL_DATABASE } from '../data/meals';
import { BRAND_ASSETS, getMealPhotoUrl } from '../data/mediaAssets';
import {
  AnalyzedFoodNutrition,
  BudgetTier,
  CustomFoodEntry,
  DietSettings,
  FoodPreference,
  GroceryItem,
  MealItem,
  MealLogEntry,
  MealSlot,
  UserProfile,
} from '../types/fitpro';
import {
  calculateDailyNutritionIntake,
  calculateMealStreak,
  calculateNutritionTargets,
  filterMealsForPlan,
  getBudgetLabel,
  getDateKey,
  getSafetyGuidanceForAge,
} from '../utils/fitproLogic';

interface DietViewProps {
  profile: UserProfile;
  dietSettings: DietSettings;
  selectedMealsBySlot: Record<MealSlot, string>;
  mealLogs: MealLogEntry[];
  customFoods: CustomFoodEntry[];
  groceryList: GroceryItem[];
  onSaveDietSettings: (settings: DietSettings) => void;
  onToggleMealCompleted: (slot: MealSlot, meal: MealItem) => void;
  onReplaceMeal: (slot: MealSlot, mealId: string) => void;
  onAddCustomFood: (entry: CustomFoodEntry) => void;
  onAddGroceryItem: (name: string) => void;
  onToggleGroceryItem: (id: string) => void;
  onDeleteGroceryItem: (id: string) => void;
}

const SLOT_META: { slot: MealSlot; title: string }[] = [
  { slot: 'breakfast', title: 'Breakfast' },
  { slot: 'lunch', title: 'Lunch' },
  { slot: 'snack', title: 'Evening Snack' },
  { slot: 'dinner', title: 'Dinner' },
];

export const DietView: React.FC<DietViewProps> = ({
  profile,
  dietSettings,
  selectedMealsBySlot,
  mealLogs,
  customFoods,
  groceryList,
  onSaveDietSettings,
  onToggleMealCompleted,
  onReplaceMeal,
  onAddCustomFood,
  onAddGroceryItem,
  onToggleGroceryItem,
  onDeleteGroceryItem,
}) => {
  const [showPrefsModal, setShowPrefsModal] = useState(false);
  const [draftSettings, setDraftSettings] = useState<DietSettings>(dietSettings);

  const [replacingSlot, setReplacingSlot] = useState<MealSlot | null>(null);
  const [inspectingMeal, setInspectingMeal] = useState<MealItem | null>(null);
  const [showGroceryDrawer, setShowGroceryDrawer] = useState(false);
  const [newGroceryText, setNewGroceryText] = useState('');

  // Food Photo & Text Calorie Scanner State
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerSlot, setScannerSlot] = useState<MealSlot>('lunch');
  const [scanPhotoPreview, setScanPhotoPreview] = useState<string | null>(null);
  const [scanPhotoMime, setScanPhotoMime] = useState<string>('image/jpeg');
  const [portionHint, setPortionHint] = useState('');
  const [quickFoodText, setQuickFoodText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<AnalyzedFoodNutrition | null>(null);

  // Manual food entry fallback modal
  const [customFoodSlot, setCustomFoodSlot] = useState<MealSlot | null>(null);
  const [customFoodName, setCustomFoodName] = useState('');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');

  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const todayKey = getDateKey();
  const safety = getSafetyGuidanceForAge(profile.ageRange);
  const mealStreak = calculateMealStreak(mealLogs, todayKey);
  const targets = useMemo(() => calculateNutritionTargets(profile), [profile]);
  const intake = useMemo(
    () =>
      calculateDailyNutritionIntake({
        selectedMealsBySlot,
        mealLogs,
        customFoods,
        mealDb: MEAL_DATABASE,
        todayKey,
      }),
    [selectedMealsBySlot, mealLogs, customFoods, todayKey]
  );

  const caloriePct = Math.min(100, Math.round((intake.calories / Math.max(1, targets.targetCalories)) * 100));
  const proteinPct = Math.min(
    100,
    Math.round((intake.proteinGrams / Math.max(1, targets.targetProteinGrams)) * 100)
  );

  const completedTodayBySlot = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const entry of mealLogs) {
      if (entry.dateKey === todayKey && entry.completed) {
        map[entry.slot] = true;
      }
    }
    return map;
  }, [mealLogs, todayKey]);

  const completedCountToday = SLOT_META.filter((s) => completedTodayBySlot[s.slot]).length;

  const handleQuickPreferenceChange = (preference: FoodPreference) => {
    onSaveDietSettings({ ...dietSettings, setupCompleted: true, preference });
  };

  const handleQuickBudgetChange = (budget: BudgetTier) => {
    onSaveDietSettings({ ...dietSettings, setupCompleted: true, budget });
  };

  const handleSavePrefsModal = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveDietSettings({ ...draftSettings, setupCompleted: true });
    setShowPrefsModal(false);
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setScanError(null);
    setScanResult(null);
    setScanPhotoMime(file.type || 'image/jpeg');

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setScanPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzePhoto = async () => {
    if (!scanPhotoPreview) {
      setScanError('Please capture or choose a food photo first.');
      return;
    }
    setAnalyzing(true);
    setScanError(null);
    setScanResult(null);
    try {
      const res = await fetch('/api/analyze-food-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: scanPhotoPreview,
          mimeType: scanPhotoMime,
          portionHint,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not analyze food photo.');
      }
      setScanResult(data as AnalyzedFoodNutrition);
    } catch (err: unknown) {
      setScanError(err instanceof Error ? err.message : 'Unable to analyze food photo.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAnalyzeText = async () => {
    if (!quickFoodText.trim()) {
      setScanError('Enter food name and quantity (e.g., 2 rotis with 1 bowl dal).');
      return;
    }
    setAnalyzing(true);
    setScanError(null);
    setScanResult(null);
    try {
      const res = await fetch('/api/analyze-food-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: quickFoodText.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not analyze food nutrition.');
      }
      setScanResult(data as AnalyzedFoodNutrition);
    } catch (err: unknown) {
      setScanError(err instanceof Error ? err.message : 'Unable to estimate nutrition.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleLogScannedResult = () => {
    if (!scanResult) return;
    onAddCustomFood({
      id: `scan-${Date.now()}`,
      dateKey: todayKey,
      slot: scannerSlot,
      name: scanResult.foodName,
      calories: Math.round(scanResult.calories),
      proteinGrams: Math.round(scanResult.proteinGrams),
      carbsGrams: Math.round(scanResult.carbsGrams),
      fatGrams: Math.round(scanResult.fatGrams),
      portionDescription: scanResult.portionDescription,
      source: scanPhotoPreview ? 'photo_scan' : 'text_scan',
    });
    setScannerOpen(false);
    setScanPhotoPreview(null);
    setQuickFoodText('');
    setPortionHint('');
    setScanResult(null);
  };

  return (
    <div className="space-y-6">
      {/* Modern Desi Diet Banner */}
      <section
        aria-label="Desi diet planner banner"
        className="rounded-3xl bg-white border border-[#EEEEEE] overflow-hidden shadow-xs"
      >
        <div className="relative h-44 sm:h-52 w-full bg-[#171717]">
          <img
            src={BRAND_ASSETS.dalChawalBowl}
            alt="Wholesome homestyle Indian desi meal"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />

          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGroceryDrawer(true)}
              className="min-h-[38px] px-3.5 rounded-full bg-white/95 hover:bg-white text-[#171717] text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <ShoppingBasket className="w-3.5 h-3.5 text-[#E53935]" />
              <span>Grocery ({groceryList.filter((g) => !g.checked).length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDraftSettings(dietSettings);
                setShowPrefsModal(true);
              }}
              aria-label="Diet preferences"
              className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#171717] flex items-center justify-center shadow-xs transition-colors"
            >
              <Settings2 className="w-4 h-4" />
            </button>
          </div>

          <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-white/85">
                {targets.goalLabel} · {getBudgetLabel(dietSettings.budget)}
              </p>
              <h1 className="font-athletic text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                Desi Diet &amp; Calorie Tracker
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-[#E53935] text-white text-xs font-bold tabular-nums">
                {completedCountToday}/4 meals
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-white/95 text-[#171717] text-xs font-bold tabular-nums">
                {mealStreak > 0 ? `🔥 ${mealStreak}d` : '0d streak'}
              </span>
            </div>
          </div>
        </div>

        {/* Daily Calorie & Protein Tracker + Snap Food Photo CTA */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="rounded-2xl bg-[#F7F7F8] p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#E53935] inline-flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Daily Nutrition Target</span>
                </p>
                <p className="text-xs text-[#777777] mt-0.5 tabular-nums">
                  Goal: {targets.targetCalories} kcal · {targets.targetProteinGrams}g Protein
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setScanError(null);
                  setScanResult(null);
                  setScannerOpen(true);
                }}
                className="min-h-[42px] px-4 rounded-full bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors shrink-0"
              >
                <Camera className="w-4 h-4" />
                <span>Scan Food Photo (Calories &amp; Protein)</span>
              </button>
            </div>

            {/* Calorie & Protein Progress Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-3.5 border border-[#EEEEEE] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#171717]">Calories Today</span>
                  <span
                    data-testid="calories-consumed-value"
                    className="font-athletic font-extrabold text-[#E53935] tabular-nums"
                  >
                    {intake.calories} / {targets.targetCalories} kcal
                  </span>
                </div>
                <div className="h-2.5 bg-[#F7F7F8] rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      caloriePct >= 95 ? 'bg-[#22A06B]' : 'bg-[#E53935]'
                    }`}
                    style={{ width: `${caloriePct}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#777777] tabular-nums">
                  {Math.max(0, targets.targetCalories - intake.calories)} kcal left today
                </p>
              </div>

              <div className="bg-white rounded-2xl p-3.5 border border-[#EEEEEE] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#171717]">Protein Today</span>
                  <span
                    data-testid="protein-consumed-value"
                    className="font-athletic font-extrabold text-[#171717] tabular-nums"
                  >
                    {intake.proteinGrams} / {targets.targetProteinGrams} g
                  </span>
                </div>
                <div className="h-2.5 bg-[#F7F7F8] rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      proteinPct >= 95 ? 'bg-[#22A06B]' : 'bg-[#171717]'
                    }`}
                    style={{ width: `${proteinPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#777777] tabular-nums">
                  Carbs {intake.carbsGrams}g · Fat {intake.fatGrams}g logged
                </p>
              </div>
            </div>
          </div>

          {/* Diet Type & Budget Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Food preference"
              className="inline-flex items-center p-1 bg-[#F7F7F8] rounded-full"
            >
              {(
                [
                  { id: 'vegetarian', label: 'Veg' },
                  { id: 'eggetarian', label: 'Eggetarian' },
                  { id: 'non_vegetarian', label: 'Non-Veg' },
                ] as { id: FoodPreference; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleQuickPreferenceChange(opt.id)}
                  className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold transition-colors ${
                    dietSettings.preference === opt.id
                      ? 'bg-[#E53935] text-white'
                      : 'text-[#777777] hover:text-[#171717]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Food budget level"
              className="inline-flex items-center p-1 bg-[#F7F7F8] rounded-full"
            >
              {(
                [
                  { id: 'budget_friendly', label: 'Simple Budget' },
                  { id: 'moderate_budget', label: 'Balanced' },
                  { id: 'flexible_budget', label: 'Flexible' },
                ] as { id: BudgetTier; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleQuickBudgetChange(opt.id)}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-semibold transition-colors ${
                    dietSettings.budget === opt.id
                      ? 'bg-[#171717] text-white'
                      : 'text-[#777777] hover:text-[#171717]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {safety.isYouth && (
            <p className="text-xs text-[#777777]">{safety.bannerText}</p>
          )}
        </div>
      </section>

      {/* 4 Clean Image-Focused Desi Meal Cards (Each dish displays matching real Indian meal photo) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SLOT_META.map(({ slot, title }) => {
          const mealId = selectedMealsBySlot[slot];
          const meal =
            MEAL_DATABASE.find((m) => m.id === mealId) ??
            filterMealsForPlan(MEAL_DATABASE, dietSettings, slot)[0] ??
            MEAL_DATABASE.find((m) => m.slot === slot)!;
          const isDone = Boolean(completedTodayBySlot[slot]);
          const slotCustomFoods = customFoods.filter(
            (cf) => cf.dateKey === todayKey && cf.slot === slot
          );

          return (
            <section
              key={slot}
              aria-label={title}
              className="bg-white rounded-3xl border border-[#EEEEEE] overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div className="relative h-40 bg-[#F7F7F8]">
                <img
                  src={getMealPhotoUrl(meal.photoCategory)}
                  alt={meal.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-white/95 text-[#E53935] text-xs font-bold">
                    {title}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-black/60 text-white text-[11px] font-medium inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3" />
                    {dietSettings.mealTiming[slot]}
                  </span>
                </div>
                <div className="absolute bottom-3 left-4 right-4">
                  <h2 className="font-athletic text-lg font-bold text-white leading-snug">
                    {meal.name}
                  </h2>
                  <p className="text-[11px] font-semibold text-white/90 tabular-nums mt-0.5">
                    {meal.calories} kcal · {meal.estimatedMacros.proteinGrams}g protein · {meal.estimatedMacros.carbsGrams}g carbs
                  </p>
                </div>
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <p className="text-xs text-[#777777] line-clamp-2">{meal.summary}</p>
                  {slotCustomFoods.length > 0 && (
                    <div className="pt-1 space-y-1">
                      {slotCustomFoods.map((cf) => (
                        <p key={cf.id} className="text-xs font-semibold text-[#171717] tabular-nums">
                          + {cf.name}
                          {cf.calories ? ` (${cf.calories} kcal · ${cf.proteinGrams ?? 0}g P)` : ''}
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-[#EEEEEE]">
                  <button
                    type="button"
                    onClick={() => onToggleMealCompleted(slot, meal)}
                    className={`w-full min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      isDone
                        ? 'bg-[#22A06B] text-white'
                        : 'bg-[#E53935] hover:bg-[#C62828] text-white'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isDone ? 'Logged Today' : 'Log Meal (+Calories & Protein)'}</span>
                  </button>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setReplacingSlot(slot)}
                      className="min-h-[38px] px-2 rounded-full bg-[#F7F7F8] hover:bg-[#EEEEEE] text-[#171717] text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Replace</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setInspectingMeal(meal)}
                      className="min-h-[38px] px-2 rounded-full bg-[#F7F7F8] hover:bg-[#EEEEEE] text-[#171717] text-xs font-semibold inline-flex items-center justify-center transition-colors"
                    >
                      Recipe
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCustomFoodSlot(slot);
                        setCustomFoodName('');
                        setCustomCalories('');
                        setCustomProtein('');
                      }}
                      aria-label={`Log extra food for ${title}`}
                      className="min-h-[38px] px-2 rounded-full bg-[#F7F7F8] hover:bg-[#EEEEEE] text-[#171717] text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Real AI Food Photo & Nutrition Scanner Modal */}
      {scannerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Scan food photo for real calories and protein"
          className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-5"
        >
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-xl">
            <div className="p-5 border-b border-[#EEEEEE] flex items-center justify-between">
              <div>
                <h2 className="font-athletic text-lg font-extrabold text-[#171717]">
                  Food Photo Calorie Scanner
                </h2>
                <p className="text-xs text-[#777777]">
                  Snap or upload any meal photo to inspect real calories &amp; protein.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close food scanner"
                onClick={() => setScannerOpen(false)}
                className="w-10 h-10 rounded-full bg-[#F7F7F8] flex items-center justify-center text-[#171717]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {/* Meal Slot Choice */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {SLOT_META.map((s) => (
                  <button
                    key={s.slot}
                    type="button"
                    onClick={() => setScannerSlot(s.slot)}
                    className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold transition-colors ${
                      scannerSlot === s.slot
                        ? 'bg-[#E53935] text-white'
                        : 'bg-[#F7F7F8] text-[#777777] hover:text-[#171717]'
                    }`}
                  >
                    {s.title}
                  </button>
                ))}
              </div>

              {/* Camera / Gallery Upload Zone */}
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoFileChange}
                className="sr-only"
                aria-label="Upload or capture food photo"
              />

              <div className="rounded-2xl border-2 border-dashed border-[#EEEEEE] bg-[#F7F7F8] p-4 text-center space-y-3">
                {scanPhotoPreview ? (
                  <div className="space-y-3">
                    <img
                      src={scanPhotoPreview}
                      alt="Uploaded food preview"
                      className="w-full h-44 object-cover rounded-2xl"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="flex-1 min-h-[40px] rounded-full bg-white border border-[#EEEEEE] text-xs font-semibold text-[#171717]"
                      >
                        Change Photo
                      </button>
                      <button
                        type="button"
                        disabled={analyzing}
                        onClick={handleAnalyzePhoto}
                        className="flex-1 min-h-[40px] rounded-full bg-[#E53935] hover:bg-[#C62828] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                      >
                        {analyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        <span>{analyzing ? 'Analyzing...' : 'Calculate Calories'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="py-3 space-y-2.5">
                    <div className="w-12 h-12 rounded-full bg-[#E53935]/10 text-[#E53935] flex items-center justify-center mx-auto">
                      <Camera className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-semibold text-[#171717]">
                      Take a photo of your plate, dal-chawal, roti, paneer, or snack
                    </p>
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="min-h-[42px] px-5 rounded-full bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Take / Upload Food Photo</span>
                    </button>
                  </div>
                )}

                <input
                  type="text"
                  value={portionHint}
                  onChange={(e) => setPortionHint(e.target.value)}
                  placeholder="Optional portion note (e.g., 2 rotis, 1 big bowl dal)"
                  className="w-full min-h-[38px] px-3.5 bg-white border border-[#EEEEEE] rounded-full text-xs text-[#171717]"
                />
              </div>

              {/* OR Calculate by Typing Dish */}
              <div className="space-y-2 pt-1">
                <label htmlFor="quick-food-text" className="block text-xs font-semibold text-[#777777]">
                  Or calculate by typing any food &amp; quantity:
                </label>
                <div className="flex gap-2">
                  <input
                    id="quick-food-text"
                    type="text"
                    value={quickFoodText}
                    onChange={(e) => setQuickFoodText(e.target.value)}
                    placeholder="e.g., 100g paneer + 2 rotis"
                    className="flex-1 min-h-[40px] px-3.5 bg-[#F7F7F8] border border-[#EEEEEE] rounded-full text-xs text-[#171717]"
                  />
                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={handleAnalyzeText}
                    className="min-h-[40px] px-4 rounded-full bg-[#171717] text-white text-xs font-semibold disabled:opacity-60"
                  >
                    Estimate
                  </button>
                </div>
              </div>

              {scanError && (
                <div className="rounded-2xl bg-[#E53935]/10 border border-[#E53935]/25 p-3 text-xs font-medium text-[#C62828]">
                  {scanError}
                </div>
              )}

              {scanResult && (
                <div
                  data-testid="scanned-nutrition-result"
                  className="rounded-3xl bg-[#E53935] text-white p-4 space-y-3 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-white/80">
                        {scanResult.portionDescription}
                      </p>
                      <h3 className="font-athletic text-lg font-extrabold text-white">
                        {scanResult.foodName}
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white text-[#E53935] font-athletic text-sm font-extrabold tabular-nums">
                      {scanResult.calories} kcal
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center bg-white/15 rounded-2xl p-2.5 tabular-nums">
                    <div>
                      <p className="text-[10px] text-white/80">Protein</p>
                      <p className="font-athletic text-sm font-extrabold">{scanResult.proteinGrams}g</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/80">Carbs</p>
                      <p className="font-athletic text-sm font-extrabold">{scanResult.carbsGrams}g</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/80">Fat</p>
                      <p className="font-athletic text-sm font-extrabold">{scanResult.fatGrams}g</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/80">Fiber</p>
                      <p className="font-athletic text-sm font-extrabold">{scanResult.fiberGrams}g</p>
                    </div>
                  </div>

                  <p className="text-xs text-white/90">{scanResult.nutritionNote}</p>

                  <button
                    type="button"
                    onClick={handleLogScannedResult}
                    className="w-full min-h-[44px] rounded-full bg-white text-[#E53935] font-bold text-xs shadow-xs"
                  >
                    Log to Today&apos;s Diet ({SLOT_META.find((s) => s.slot === scannerSlot)?.title})
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Diet Preferences Modal */}
      {showPrefsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit diet preferences"
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-5"
        >
          <form
            onSubmit={handleSavePrefsModal}
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-xl"
          >
            <div className="p-5 border-b border-[#EEEEEE] flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#171717]">
                Diet Timing &amp; Allergies
              </h2>
              <button
                type="button"
                aria-label="Close diet preferences"
                onClick={() => setShowPrefsModal(false)}
                className="w-10 h-10 rounded-full bg-[#F7F7F8] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div>
                <label htmlFor="allergies-input" className="block text-xs font-semibold text-[#171717] mb-1">
                  Allergies &amp; Foods to Avoid
                </label>
                <input
                  id="allergies-input"
                  type="text"
                  value={draftSettings.allergiesAndAvoid}
                  onChange={(e) =>
                    setDraftSettings((s) => ({ ...s, allergiesAndAvoid: e.target.value }))
                  }
                  placeholder="e.g., peanuts, dairy (comma separated)"
                  className="w-full min-h-[42px] px-3.5 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm text-[#171717]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {SLOT_META.map(({ slot, title }) => (
                  <div key={slot}>
                    <label htmlFor={`time-${slot}`} className="block text-xs text-[#777777] mb-1">
                      {title} Time
                    </label>
                    <input
                      id={`time-${slot}`}
                      type="time"
                      value={draftSettings.mealTiming[slot]}
                      onChange={(e) =>
                        setDraftSettings((s) => ({
                          ...s,
                          mealTiming: { ...s.mealTiming, [slot]: e.target.value },
                        }))
                      }
                      className="w-full min-h-[42px] px-3 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 border-t border-[#EEEEEE] flex gap-3">
              <button
                type="button"
                onClick={() => setShowPrefsModal(false)}
                className="flex-1 min-h-[44px] rounded-full bg-[#F7F7F8] text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-full bg-[#E53935] text-white text-sm font-semibold"
              >
                Save Preferences
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Replace Meal Modal */}
      {replacingSlot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Replace meal"
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-5"
        >
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-xl">
            <div className="p-5 border-b border-[#EEEEEE] flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  Replace {SLOT_META.find((s) => s.slot === replacingSlot)?.title}
                </h2>
                <p className="text-xs text-[#777777]">
                  Everyday home options with exact calories &amp; protein
                </p>
              </div>
              <button
                type="button"
                aria-label="Close replace meal modal"
                onClick={() => setReplacingSlot(null)}
                className="w-10 h-10 rounded-full bg-[#F7F7F8] flex items-center justify-center text-[#171717]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3">
              {filterMealsForPlan(MEAL_DATABASE, dietSettings, replacingSlot).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    onReplaceMeal(replacingSlot, option.id);
                    setReplacingSlot(null);
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border flex items-center gap-3.5 transition-colors ${
                    selectedMealsBySlot[replacingSlot] === option.id
                      ? 'border-[#E53935] bg-[#E53935]/5'
                      : 'border-[#EEEEEE] hover:border-[#171717]'
                  }`}
                >
                  <img
                    src={getMealPhotoUrl(option.photoCategory)}
                    alt={option.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm text-[#171717]">
                      {option.name}
                    </p>
                    <p className="text-xs font-semibold text-[#E53935] tabular-nums mt-0.5">
                      {option.calories} kcal · {option.estimatedMacros.proteinGrams}g protein
                    </p>
                    <p className="text-xs text-[#777777] mt-0.5 line-clamp-1">{option.summary}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recipe & Ingredients Modal */}
      {inspectingMeal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${inspectingMeal.name} recipe`}
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-5"
        >
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-xl">
            <div className="p-5 border-b border-[#EEEEEE] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#E53935] tabular-nums">
                  {inspectingMeal.calories} kcal · {inspectingMeal.estimatedMacros.proteinGrams}g Protein · {inspectingMeal.prepTimeMinutes} min
                </p>
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  {inspectingMeal.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close recipe"
                onClick={() => setInspectingMeal(null)}
                className="w-10 h-10 rounded-full bg-[#F7F7F8] flex items-center justify-center text-[#171717]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display text-sm font-bold text-[#171717]">
                    Ingredients
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      inspectingMeal.ingredients.forEach((ing) => onAddGroceryItem(ing));
                      setInspectingMeal(null);
                      setShowGroceryDrawer(true);
                    }}
                    className="text-xs font-semibold text-[#E53935] hover:text-[#C62828]"
                  >
                    + Add to Grocery List
                  </button>
                </div>
                <ul className="space-y-1.5 text-sm text-[#171717]">
                  {inspectingMeal.ingredients.map((ing, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#E53935]">•</span>
                      <span>{ing}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-display text-sm font-bold text-[#171717] mb-2">
                  Preparation
                </h3>
                <ol className="space-y-2 text-sm text-[#171717]">
                  {inspectingMeal.prepSteps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#F7F7F8] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Food Log Modal (with optional calories & protein) */}
      {customFoodSlot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add food to meal log"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!customFoodName.trim()) return;
              onAddCustomFood({
                id: `cf-${Date.now()}`,
                dateKey: todayKey,
                slot: customFoodSlot,
                name: customFoodName.trim(),
                calories: customCalories ? Number(customCalories) : 150,
                proteinGrams: customProtein ? Number(customProtein) : 5,
                source: 'manual',
              });
              setCustomFoodSlot(null);
              setCustomFoodName('');
              setCustomCalories('');
              setCustomProtein('');
            }}
            className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-xl"
          >
            <h2 className="font-display text-lg font-bold text-[#171717]">
              Add Extra Food ({SLOT_META.find((s) => s.slot === customFoodSlot)?.title})
            </h2>
            <div className="space-y-3">
              <div>
                <label htmlFor="custom-food-input" className="block text-xs font-semibold text-[#171717] mb-1">
                  Food Name *
                </label>
                <input
                  id="custom-food-input"
                  type="text"
                  required
                  value={customFoodName}
                  onChange={(e) => setCustomFoodName(e.target.value)}
                  placeholder="e.g., 1 bowl curd or 2 boiled eggs"
                  className="w-full min-h-[42px] px-3.5 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm text-[#171717]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="custom-food-kcal" className="block text-xs font-semibold text-[#171717] mb-1">
                    Calories (kcal)
                  </label>
                  <input
                    id="custom-food-kcal"
                    type="number"
                    min={0}
                    value={customCalories}
                    onChange={(e) => setCustomCalories(e.target.value)}
                    placeholder="e.g., 150"
                    className="w-full min-h-[42px] px-3 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="custom-food-protein" className="block text-xs font-semibold text-[#171717] mb-1">
                    Protein (g)
                  </label>
                  <input
                    id="custom-food-protein"
                    type="number"
                    min={0}
                    value={customProtein}
                    onChange={(e) => setCustomProtein(e.target.value)}
                    placeholder="e.g., 12"
                    className="w-full min-h-[42px] px-3 bg-[#F7F7F8] border border-[#EEEEEE] rounded-xl text-sm tabular-nums"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setCustomFoodSlot(null)}
                className="flex-1 min-h-[44px] rounded-full bg-[#F7F7F8] text-sm font-semibold text-[#171717]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-full bg-[#E53935] text-white text-sm font-semibold"
              >
                Add Food
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grocery List Modal */}
      {showGroceryDrawer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Grocery list"
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-5"
        >
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[85vh] flex flex-col shadow-xl">
            <div className="p-5 border-b border-[#EEEEEE] flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  Grocery List
                </h2>
                <p className="text-xs text-[#777777]">Everyday home staples</p>
              </div>
              <button
                type="button"
                aria-label="Close grocery list"
                onClick={() => setShowGroceryDrawer(false)}
                className="w-10 h-10 rounded-full bg-[#F7F7F8] flex items-center justify-center text-[#171717]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newGroceryText.trim()) return;
                onAddGroceryItem(newGroceryText.trim());
                setNewGroceryText('');
              }}
              className="p-4 border-b border-[#EEEEEE] flex gap-2"
            >
              <label htmlFor="new-grocery-item" className="sr-only">
                Add grocery item
              </label>
              <input
                id="new-grocery-item"
                type="text"
                value={newGroceryText}
                onChange={(e) => setNewGroceryText(e.target.value)}
                placeholder="Add item (e.g., Moong dal, Curd)"
                className="flex-1 min-h-[42px] px-3.5 bg-[#F7F7F8] border border-[#EEEEEE] rounded-full text-sm text-[#171717]"
              />
              <button
                type="submit"
                className="min-h-[42px] px-4 rounded-full bg-[#E53935] text-white text-xs font-semibold"
              >
                Add
              </button>
            </form>

            <div className="p-4 overflow-y-auto space-y-2 flex-1">
              {groceryList.length === 0 ? (
                <p className="text-sm text-[#777777] text-center py-6">
                  Your grocery list is empty.
                </p>
              ) : (
                groceryList.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#F7F7F8]"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleGroceryItem(item.id)}
                      className="flex-1 flex items-center gap-3 text-left min-h-[36px]"
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                          item.checked
                            ? 'bg-[#22A06B] border-[#22A06B] text-white'
                            : 'bg-white border-[#CCCCCC]'
                        }`}
                      >
                        {item.checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span
                        className={`text-sm ${
                          item.checked ? 'line-through text-[#777777]' : 'text-[#171717]'
                        }`}
                      >
                        {item.name}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => onDeleteGroceryItem(item.id)}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#777777] hover:text-[#E53935]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

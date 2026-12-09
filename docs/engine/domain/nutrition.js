/**
 * Pure domain calculations for BMR, TDEE, macronutrient targets,
 * meal-slot distribution, water intake, and Epley 1RM estimation.
 */

export const ACTIVITY_LEVELS = {
  sedentary: { factor: 1.2, label: 'Ít vận động (ngồi văn phòng, đi lại ít)' },
  light: { factor: 1.375, label: 'Nhẹ (tập 1-2 buổi/tuần)' },
  moderate: { factor: 1.55, label: 'Trung bình (tập 3-5 buổi/tuần)' },
  active: { factor: 1.725, label: 'Năng động (tập 6-7 buổi/tuần)' },
  athlete: { factor: 1.9, label: 'Cường độ cao (tập nặng + vận động cả ngày)' },
};

export const GOALS = {
  cut: { label: 'Giảm mỡ giữ cơ (Cut)', deltaPct: -0.18, proteinPerKg: 2.2, fatPerKg: 0.8 },
  recomp: { label: 'Giảm mỡ nhẹ & tăng cơ (Recomp)', deltaPct: -0.05, proteinPerKg: 2.1, fatPerKg: 0.85 },
  maintain: { label: 'Duy trì cân nặng & sức mạnh', deltaPct: 0, proteinPerKg: 1.8, fatPerKg: 0.9 },
  bulk: { label: 'Tăng cơ sạch (Lean Bulk)', deltaPct: 0.12, proteinPerKg: 1.9, fatPerKg: 0.9 },
};

function clamp(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

/**
 * Computes BMR, TDEE, daily kcal/macro targets, water, fiber, and per-meal split.
 */
export function calculateNutritionTargets(profile = {}) {
  const sex = profile.sex === 'female' ? 'female' : 'male';
  const age = Math.round(clamp(profile.age, 14, 85, 25));
  const heightCm = clamp(profile.height_cm ?? profile.heightCm, 120, 230, 172);
  const weightKg = clamp(profile.weight_kg ?? profile.weightKg, 35, 250, 70);
  const rawBf = profile.body_fat_pct ?? profile.bodyFatPct;
  const hasBodyFat = rawBf !== null && rawBf !== undefined && rawBf !== '' && Number.isFinite(Number(rawBf));
  const bodyFatPct = hasBodyFat ? clamp(rawBf, 5, 60, null) : null;

  const activityKey = ACTIVITY_LEVELS[profile.activity_level ?? profile.activityLevel]
    ? (profile.activity_level ?? profile.activityLevel)
    : 'moderate';
  const goalKey = GOALS[profile.goal] ? profile.goal : 'recomp';
  const daysPerWeek = Math.round(clamp(profile.days_per_week ?? profile.daysPerWeek, 2, 7, 4));
  const mealsPerDay = Math.round(clamp(profile.meals_per_day ?? profile.mealsPerDay, 3, 6, 4));

  const mifflinBmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
  let leanMassKg = null;
  let bmr = mifflinBmr;
  let formulaUsed = 'Mifflin-St Jeor';

  if (bodyFatPct !== null) {
    leanMassKg = round1(weightKg * (1 - bodyFatPct / 100));
    bmr = 370 + 21.6 * leanMassKg;
    formulaUsed = 'Katch-McArdle (theo LBM)';
  }

  const bmrRounded = Math.round(bmr);
  const factor = ACTIVITY_LEVELS[activityKey].factor;
  const tdee = Math.round(bmr * factor);

  const goalCfg = GOALS[goalKey];
  const minSafeKcal = sex === 'female' ? 1200 : 1400;
  const rawTarget = Math.round(tdee * (1 + goalCfg.deltaPct));
  const targetCalories = Math.max(minSafeKcal, rawTarget);
  const calorieDelta = targetCalories - tdee;

  const referenceMass = leanMassKg !== null && goalKey === 'cut'
    ? Math.max(weightKg * 0.78, leanMassKg * 1.15)
    : weightKg;

  let proteinG = Math.round(referenceMass * goalCfg.proteinPerKg);
  proteinG = Math.min(proteinG, Math.round((targetCalories * 0.42) / 4));

  let fatG = Math.max(
    Math.round(weightKg * goalCfg.fatPerKg),
    Math.round((targetCalories * 0.23) / 9)
  );
  const maxFatAllowed = Math.max(30, Math.floor((targetCalories - proteinG * 4 - 200) / 9));
  fatG = Math.min(fatG, maxFatAllowed);

  const remainingForCarbs = Math.max(0, targetCalories - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingForCarbs / 4);

  const waterMl = Math.round((weightKg * 35 + (daysPerWeek >= 4 ? 500 : 350)) / 50) * 50;
  const fiberG = Math.round((targetCalories / 1000) * 14);
  const expectedWeeklyChangeKg = round1((calorieDelta * 7) / 7700);

  const mealSlots = buildMealSlots(mealsPerDay, {
    kcal: targetCalories,
    proteinG,
    carbsG,
    fatG,
  });

  return {
    formulaUsed,
    leanMassKg,
    bmr: bmrRounded,
    tdee,
    targetCalories,
    calorieDelta,
    expectedWeeklyChangeKg,
    proteinG,
    carbsG,
    fatG,
    fiberG,
    waterMl,
    goalLabel: goalCfg.label,
    activityLabel: ACTIVITY_LEVELS[activityKey].label,
    mealSlots,
  };
}

function buildMealSlots(mealsPerDay, totals) {
  const slotPresets = {
    3: [
      { name: 'Bữa sáng', pctKcal: 0.3, pctCarbs: 0.3 },
      { name: 'Bữa trưa', pctKcal: 0.4, pctCarbs: 0.45 },
      { name: 'Bữa tối', pctKcal: 0.3, pctCarbs: 0.25 },
    ],
    4: [
      { name: 'Bữa sáng', pctKcal: 0.25, pctCarbs: 0.25 },
      { name: 'Bữa trưa', pctKcal: 0.3, pctCarbs: 0.35 },
      { name: 'Trước / Sau tập', pctKcal: 0.2, pctCarbs: 0.25 },
      { name: 'Bữa tối', pctKcal: 0.25, pctCarbs: 0.15 },
    ],
    5: [
      { name: 'Bữa sáng', pctKcal: 0.22, pctCarbs: 0.22 },
      { name: 'Bữa trưa', pctKcal: 0.25, pctCarbs: 0.28 },
      { name: 'Trước tập (Pre)', pctKcal: 0.16, pctCarbs: 0.24 },
      { name: 'Sau tập (Post)', pctKcal: 0.19, pctCarbs: 0.18 },
      { name: 'Bữa tối', pctKcal: 0.18, pctCarbs: 0.08 },
    ],
    6: [
      { name: 'Bữa sáng', pctKcal: 0.2, pctCarbs: 0.2 },
      { name: 'Phụ sáng', pctKcal: 0.12, pctCarbs: 0.12 },
      { name: 'Bữa trưa', pctKcal: 0.22, pctCarbs: 0.25 },
      { name: 'Trước tập (Pre)', pctKcal: 0.15, pctCarbs: 0.22 },
      { name: 'Sau tập (Post)', pctKcal: 0.17, pctCarbs: 0.15 },
      { name: 'Trước ngủ', pctKcal: 0.14, pctCarbs: 0.06 },
    ],
  };

  const preset = slotPresets[mealsPerDay] || slotPresets[4];
  return preset.map((slot) => ({
    name: slot.name,
    kcal: Math.round(totals.kcal * slot.pctKcal),
    proteinG: Math.round(totals.proteinG * slot.pctKcal),
    carbsG: Math.round(totals.carbsG * slot.pctCarbs),
    fatG: Math.round(totals.fatG * slot.pctKcal),
  }));
}

/**
 * Scales per-100g nutritional data to the requested gram weight.
 */
export function calculateMacrosForGrams(food, grams) {
  const safeGrams = Math.max(1, Number(grams) || 0);
  const ratio = safeGrams / 100;
  return {
    grams: round1(safeGrams),
    kcal: Math.round(food.kcal * ratio),
    protein: round1(food.protein * ratio),
    carbs: round1(food.carbs * ratio),
    fat: round1(food.fat * ratio),
  };
}

/**
 * Estimates 1-Rep Max using the Epley formula.
 */
export function calculateEpley1RM(weightKg, reps) {
  const w = Number(weightKg) || 0;
  const r = Number(reps) || 0;
  if (w <= 0 || r <= 0) return 0;
  if (r === 1) return round1(w);
  return round1(w * (1 + r / 30));
}

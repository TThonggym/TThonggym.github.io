import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateNutritionTargets,
  calculateMacrosForGrams,
  calculateEpley1RM,
} from '../src/domain/nutrition.js';
import { buildSplitTemplate, analyzeWeeklyVolume } from '../src/domain/splits.js';
import { EXERCISES } from '../src/data/exercises.js';

describe('Nutrition Domain Calculations', () => {
  it('computes Mifflin-St Jeor BMR, TDEE, and cut vs bulk targets accurately', () => {
    const cut = calculateNutritionTargets({
      sex: 'male',
      age: 25,
      heightCm: 175,
      weightKg: 75,
      activityLevel: 'moderate',
      goal: 'cut',
      mealsPerDay: 4,
    });

    // BMR = 10*75 + 6.25*175 - 5*25 + 5 = 750 + 1093.75 - 125 + 5 = 1723.75 -> 1724
    assert.equal(cut.formulaUsed, 'Mifflin-St Jeor');
    assert.equal(cut.bmr, 1724);
    assert.equal(cut.tdee, Math.round(1723.75 * 1.55));
    assert.ok(cut.targetCalories < cut.tdee);
    assert.equal(cut.mealSlots.length, 4);

    const bulk = calculateNutritionTargets({
      sex: 'male',
      age: 25,
      heightCm: 175,
      weightKg: 75,
      activityLevel: 'moderate',
      goal: 'bulk',
      mealsPerDay: 5,
    });
    assert.ok(bulk.targetCalories > bulk.tdee);
    assert.equal(bulk.mealSlots.length, 5);
    assert.ok(cut.proteinG >= 150);
  });

  it('switches to Katch-McArdle formula when bodyFatPct is provided', () => {
    const res = calculateNutritionTargets({
      sex: 'male',
      age: 28,
      heightCm: 174,
      weightKg: 80,
      bodyFatPct: 20,
      activityLevel: 'moderate',
      goal: 'recomp',
    });
    assert.equal(res.leanMassKg, 64);
    assert.equal(res.bmr, Math.round(370 + 21.6 * 64));
    assert.match(res.formulaUsed, /Katch-McArdle/);
  });

  it('enforces safe calorie floor for aggressive female cut', () => {
    const res = calculateNutritionTargets({
      sex: 'female',
      age: 35,
      heightCm: 152,
      weightKg: 45,
      activityLevel: 'sedentary',
      goal: 'cut',
    });
    assert.ok(res.targetCalories >= 1200);
    assert.ok(res.waterMl >= 1800);
  });

  it('scales food macros by gram weight and calculates Epley 1RM', () => {
    const scaled = calculateMacrosForGrams(
      { kcal: 165, protein: 31, carbs: 0, fat: 3.6 },
      150
    );
    assert.equal(scaled.kcal, 248);
    assert.equal(scaled.protein, 46.5);
    assert.equal(scaled.fat, 5.4);

    assert.equal(calculateEpley1RM(100, 1), 100);
    assert.equal(calculateEpley1RM(100, 10), 133.3);
  });
});

describe('Workout Split Engine', () => {
  it('auto-selects appropriate split structure by daysPerWeek', () => {
    assert.equal(buildSplitTemplate({ daysPerWeek: 3 }).splitType, 'full_body');
    assert.equal(buildSplitTemplate({ daysPerWeek: 4 }).splitType, 'upper_lower');
    assert.equal(buildSplitTemplate({ daysPerWeek: 5 }).splitType, 'ppl_ul');
    assert.equal(buildSplitTemplate({ daysPerWeek: 6 }).splitType, 'ppl');
  });

  it('adapts exercises for bodyweight-only equipment with no barbell or machine dependency', () => {
    const bw = buildSplitTemplate({
      daysPerWeek: 4,
      equipment: 'bodyweight',
      experience: 'beginner',
    });
    const exById = new Map(EXERCISES.map((e) => [e.id, e]));
    for (const day of bw.days) {
      assert.ok(day.exercises.length >= 3);
      for (const item of day.exercises) {
        const meta = exById.get(item.exerciseId);
        assert.ok(meta);
        assert.notEqual(meta.equipment, 'barbell');
        assert.notEqual(meta.equipment, 'cable');
        assert.notEqual(meta.equipment, 'machine');
      }
    }
  });

  it('calculates fractional weekly volume accurately', () => {
    const vol = analyzeWeeklyVolume([
      {
        exercises: [
          { exerciseId: 'barbell-bench-press', sets: 4 }, // chest +4, shoulders +2, triceps +2
          { exerciseId: 'cable-tricep-pushdown', sets: 3 }, // triceps +3
        ],
      },
    ]);
    const chest = vol.find((v) => v.muscle === 'chest');
    const triceps = vol.find((v) => v.muscle === 'triceps');
    assert.equal(chest.weeklySets, 4);
    assert.equal(chest.zone, 'low');
    assert.equal(triceps.weeklySets, 5);
  });
});

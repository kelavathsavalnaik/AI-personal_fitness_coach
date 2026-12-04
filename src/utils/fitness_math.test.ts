import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBMI,
  getBMICategory,
  calculateBMR,
  calculateTDEE,
  calculateTargetCalories,
  calculateMacroSplit,
  calculateIdealHydration,
  encodeUserFeatures,
} from './fitness_math';

test('calculateBMI correctly computes BMI for standard weight and height', () => {
  // 70kg, 175cm -> 70 / (1.75^2) = 22.857 -> 22.9
  const bmi = calculateBMI(70, 175);
  assert.equal(bmi, 22.9);
});

test('calculateBMI handles edge cases safely', () => {
  assert.equal(calculateBMI(0, 170), 0);
  assert.equal(calculateBMI(70, 0), 0);
});

test('getBMICategory maps categories accurately', () => {
  assert.equal(getBMICategory(17.5), 'Underweight');
  assert.equal(getBMICategory(22.0), 'Normal weight');
  assert.equal(getBMICategory(27.4), 'Overweight');
  assert.equal(getBMICategory(32.1), 'Obese');
});

test('calculateBMR applies Mifflin-St Jeor equation by gender', () => {
  // Male: 10*70 + 6.25*175 - 5*25 + 5 = 700 + 1093.75 - 125 + 5 = 1673.75 -> 1674
  const bmrMale = calculateBMR(70, 175, 25, 'Male');
  assert.equal(bmrMale, 1674);

  // Female: 10*60 + 6.25*165 - 5*28 - 161 = 600 + 1031.25 - 140 - 161 = 1330.25 -> 1330
  const bmrFemale = calculateBMR(60, 165, 28, 'Female');
  assert.equal(bmrFemale, 1330);
});

test('calculateTDEE scales with frequency', () => {
  const bmr = 1500;
  assert.equal(calculateTDEE(bmr, 2), Math.round(1500 * 1.375));
  assert.equal(calculateTDEE(bmr, 4), Math.round(1500 * 1.55));
  assert.equal(calculateTDEE(bmr, 5), Math.round(1500 * 1.725));
});

test('calculateTargetCalories adjusts according to goals', () => {
  const tdee = 2200;
  assert.equal(calculateTargetCalories(tdee, 'Weight Loss'), 1700);
  assert.equal(calculateTargetCalories(tdee, 'Muscle Gain'), 2550);
  assert.equal(calculateTargetCalories(tdee, 'General Fitness'), 2200);
});

test('calculateMacroSplit generates valid grams and ratios', () => {
  const target = 2000;
  const macros = calculateMacroSplit(target, 'Muscle Gain');
  // 35% protein = 700 / 4 = 175g
  assert.equal(macros.protein_g, 175);
  assert.ok(macros.carbs_g > 0);
  assert.ok(macros.fat_g > 0);
});

test('calculateIdealHydration computes accurate liters', () => {
  // 70kg * 35 / 1000 = 2.45 -> 2.5 L
  assert.equal(calculateIdealHydration(70), 2.5);
  // 80kg * 35 / 1000 = 2.8 L
  assert.equal(calculateIdealHydration(80), 2.8);
});

test('encodeUserFeatures maps profile categorical values to numeric feature vector', () => {
  const profile = {
    age: 26,
    weight: 72,
    height: 178,
    fitness_level: 'Intermediate',
    fitness_goal: 'Muscle Gain',
    equipment: 'Dumbbells',
    workout_duration: '45 minutes',
  };
  const features = encodeUserFeatures(profile);
  assert.equal(features.level, 1);
  assert.equal(features.goal, 4);
  assert.equal(features.equipment, 2);
  assert.equal(features.duration, 45);
  assert.ok(features.bmi_norm > 0);
});

const EXERCISE_TYPES = {
  running: { name: '跑步', met: 9.8 },
  walking: { name: '快走', met: 4.3 },
  swimming: { name: '游泳', met: 8.0 },
  cycling: { name: '骑行', met: 7.5 },
  rope_skipping: { name: '跳绳', met: 12.3 },
  yoga: { name: '瑜伽', met: 2.5 },
  badminton: { name: '羽毛球', met: 7.0 },
  basketball: { name: '篮球', met: 8.0 },
  push_up: { name: '俯卧撑', met: 8.0 },
  plank: { name: '平板支撑', met: 4.0 }
};

const calculateExerciseCalories = (exerciseType, durationMinutes, weight = 60) => {
  const typeInfo = EXERCISE_TYPES[exerciseType];
  if (!typeInfo) return 0;
  const calories = typeInfo.met * weight * (durationMinutes / 60);
  return Math.round(calories * 10) / 10;
};

const calculateFoodCalories = (caloriesPer100g, amountGrams) => {
  return Math.round((caloriesPer100g / 100) * amountGrams);
};

module.exports = {
  EXERCISE_TYPES,
  calculateExerciseCalories,
  calculateFoodCalories
};

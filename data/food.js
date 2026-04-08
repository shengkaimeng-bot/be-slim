const FOOD_DATABASE = [
  { id: 1, name: '米饭', category: '主食', caloriesPer100g: 116, unit: '碗', defaultAmount: 200 },
  { id: 2, name: '面条', category: '主食', caloriesPer100g: 280, unit: '碗', defaultAmount: 200 },
  { id: 3, name: '馒头', category: '主食', caloriesPer100g: 221, unit: '个', defaultAmount: 100 },
  { id: 4, name: '面包', category: '主食', caloriesPer100g: 248, unit: '片', defaultAmount: 50 },
  { id: 5, name: '苹果', category: '水果', caloriesPer100g: 52, unit: '个', defaultAmount: 200 },
  { id: 6, name: '香蕉', category: '水果', caloriesPer100g: 93, unit: '根', defaultAmount: 120 },
  { id: 7, name: '橙子', category: '水果', caloriesPer100g: 48, unit: '个', defaultAmount: 200 },
  { id: 8, name: '西瓜', category: '水果', caloriesPer100g: 31, unit: '块', defaultAmount: 300 },
  { id: 9, name: '鸡胸肉', category: '肉类', caloriesPer100g: 133, unit: '份', defaultAmount: 150 },
  { id: 10, name: '猪肉', category: '肉类', caloriesPer100g: 395, unit: '份', defaultAmount: 100 },
  { id: 11, name: '牛肉', category: '肉类', caloriesPer100g: 125, unit: '份', defaultAmount: 150 },
  { id: 12, name: '鸡蛋', category: '蛋类', caloriesPer100g: 144, unit: '个', defaultAmount: 50 },
  { id: 13, name: '牛奶', category: '饮品', caloriesPer100g: 54, unit: '杯', defaultAmount: 250 },
  { id: 14, name: '豆浆', category: '饮品', caloriesPer100g: 31, unit: '杯', defaultAmount: 250 },
  { id: 15, name: '可乐', category: '饮品', caloriesPer100g: 43, unit: '罐', defaultAmount: 330 },
  { id: 16, name: '酸奶', category: '饮品', caloriesPer100g: 72, unit: '杯', defaultAmount: 200 },
  { id: 17, name: '西兰花', category: '蔬菜', caloriesPer100g: 36, unit: '份', defaultAmount: 150 },
  { id: 18, name: '番茄', category: '蔬菜', caloriesPer100g: 19, unit: '个', defaultAmount: 150 },
  { id: 19, name: '土豆', category: '蔬菜', caloriesPer100g: 76, unit: '个', defaultAmount: 200 },
  { id: 20, name: '豆腐', category: '豆制品', caloriesPer100g: 82, unit: '块', defaultAmount: 150 },
  { id: 21, name: '薯片', category: '零食', caloriesPer100g: 547, unit: '包', defaultAmount: 75 },
  { id: 22, name: '巧克力', category: '零食', caloriesPer100g: 589, unit: '块', defaultAmount: 30 },
  { id: 23, name: '饼干', category: '零食', caloriesPer100g: 433, unit: '包', defaultAmount: 50 },
  { id: 24, name: '坚果', category: '零食', caloriesPer100g: 600, unit: '把', defaultAmount: 30 },
  { id: 25, name: '冰淇淋', category: '零食', caloriesPer100g: 127, unit: '个', defaultAmount: 80 },
  { id: 26, name: '汉堡', category: '快餐', caloriesPer100g: 298, unit: '个', defaultAmount: 200 },
  { id: 27, name: '披萨', category: '快餐', caloriesPer100g: 266, unit: '块', defaultAmount: 150 },
  { id: 28, name: '炸鸡', category: '快餐', caloriesPer100g: 259, unit: '块', defaultAmount: 120 },
  { id: 29, name: '火锅', category: '快餐', caloriesPer100g: 180, unit: '份', defaultAmount: 500 },
  { id: 30, name: '粥', category: '主食', caloriesPer100g: 46, unit: '碗', defaultAmount: 250 }
];

const MEAL_TYPES = {
  breakfast: { name: '早餐' },
  lunch: { name: '午餐' },
  dinner: { name: '晚餐' },
  snack: { name: '加餐' }
};

const searchFood = (keyword) => {
  if (!keyword) return FOOD_DATABASE;
  return FOOD_DATABASE.filter(food =>
    food.name.includes(keyword) || food.category.includes(keyword)
  );
};

module.exports = {
  FOOD_DATABASE,
  MEAL_TYPES,
  searchFood
};

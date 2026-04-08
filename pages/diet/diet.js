const util = require('../../utils/util');
const storage = require('../../utils/storage');
const calc = require('../../utils/calc');
const foodData = require('../../data/food');

Page({
  data: {
    searchKeyword: '',
    filteredFoods: foodData.FOOD_DATABASE,
    selectedFood: null,
    mealTypes: foodData.MEAL_TYPES,
    mealTypeNames: Object.values(foodData.MEAL_TYPES).map(m => m.name),
    mealTypeIndex: 0,
    amount: '',
    totalCalories: 0,
    currentAmount: 0,
    todayRecords: [],
    canSubmit: false
  },

  onLoad() {
    this.loadTodayRecords();
  },

  onShow() {
    this.loadTodayRecords();
  },

  loadTodayRecords() {
    const today = util.formatDate(new Date());
    const records = storage.getDietRecords(today);
    this.setData({ todayRecords: records });
  },

  onSearchInput(e) {
    const keyword = e.detail.value;
    const filtered = foodData.searchFood(keyword);
    this.setData({
      searchKeyword: keyword,
      filteredFoods: filtered
    });
  },

  selectFood(e) {
    const food = e.currentTarget.dataset.food;
    this.setData({
      selectedFood: food,
      amount: food.defaultAmount.toString(),
      currentAmount: food.defaultAmount
    }, () => this.updateTotalCalories());
  },

  changeFood() {
    this.setData({
      selectedFood: null,
      amount: '',
      totalCalories: 0,
      currentAmount: 0,
      canSubmit: false
    });
  },

  onMealTypeChange(e) {
    this.setData({ mealTypeIndex: parseInt(e.detail.value) });
  },

  onAmountInput(e) {
    const amount = e.detail.value;
    this.setData({ amount, currentAmount: parseFloat(amount) || 0 }, () => this.updateTotalCalories());
  },

  setQuickAmount(e) {
    const amount = e.currentTarget.dataset.amount;
    this.setData({
      amount: amount.toString(),
      currentAmount: amount
    }, () => this.updateTotalCalories());
  },

  updateTotalCalories() {
    const { selectedFood, amount } = this.data;

    if (!selectedFood || !amount || parseFloat(amount) <= 0) {
      this.setData({
        totalCalories: 0,
        canSubmit: false
      });
      return;
    }

    const calories = calc.calculateFoodCalories(
      selectedFood.caloriesPer100g,
      parseFloat(amount)
    );

    this.setData({
      totalCalories: calories,
      canSubmit: true
    });
  },

  submitRecord() {
    if (!this.data.canSubmit) return;

    const { selectedFood, mealTypeIndex, amount, totalCalories } = this.data;
    const mealTypeKeys = Object.keys(foodData.MEAL_TYPES);

    const record = {
      id: util.generateId(),
      name: selectedFood.name,
      category: selectedFood.category,
      amount: parseFloat(amount),
      calories: totalCalories,
      mealType: mealTypeKeys[mealTypeIndex],
      mealTypeName: foodData.MEAL_TYPES[mealTypeKeys[mealTypeIndex]].name,
      date: util.formatDate(new Date()),
      createTime: Date.now()
    };

    storage.saveDietRecord(record);
    util.showToast('记录成功！');

    this.setData({
      selectedFood: null,
      amount: '',
      totalCalories: 0,
      currentAmount: 0,
      canSubmit: false
    });

    this.loadTodayRecords();
  },

  deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    const today = util.formatDate(new Date());

    wx.showModal({
      title: '提示',
      content: '确定要删除这条记录吗？',
      success: (res) => {
        if (res.confirm) {
          storage.deleteDietRecord(today, id);
          util.showToast('已删除');
          this.loadTodayRecords();
        }
      }
    });
  }
});

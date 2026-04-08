const util = require('../../utils/util');
const storage = require('../../utils/storage');

Page({
  data: {
    searchKeyword: '',
    filteredFoods: [],
    selectedFood: null,
    mealTypeNames: ['早餐', '午餐', '晚餐', '加餐'],
    mealTypeIndex: 0,
    amount: '',
    totalCalories: 0,
    currentAmount: 0,
    todayRecords: [],
    canSubmit: false,
    loading: true
  },

  mealTypeKeys: ['breakfast', 'lunch', 'dinner', 'snack'],

  onLoad() {
    this.loadFoodTypes();
    this.loadTodayRecords();
  },

  onShow() {
    this.loadTodayRecords();
  },

  async loadFoodTypes() {
    try {
      const foods = await storage.getFoodTypes();
      this.setData({
        filteredFoods: foods,
        loading: false
      });
    } catch (err) {
      console.error('加载食物类型失败:', err);
      this.setData({ loading: false });
    }
  },

  async loadTodayRecords() {
    try {
      const today = util.formatDate(new Date());
      const records = await storage.getDietRecords(today);
      this.setData({ todayRecords: records || [] });
    } catch (err) {
      console.error('加载今日记录失败:', err);
    }
  },

  async onSearchInput(e) {
    const keyword = e.detail.value;
    
    try {
      const foods = await storage.getFoodTypes(keyword);
      this.setData({
        searchKeyword: keyword,
        filteredFoods: foods
      });
    } catch (err) {
      console.error('搜索失败:', err);
    }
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

    const calories = Math.round(
      (selectedFood.caloriesPer100g / 100) * parseFloat(amount)
    );

    this.setData({
      totalCalories: calories,
      canSubmit: true
    });
  },

  async submitRecord() {
    if (!this.data.canSubmit) return;

    const { selectedFood, mealTypeIndex, amount, totalCalories } = this.data;

    wx.showLoading({ title: '保存中...' });

    try {
      const record = {
        name: selectedFood.name,
        category: selectedFood.category,
        amount: parseFloat(amount),
        calories: totalCalories,
        mealType: this.mealTypeKeys[mealTypeIndex],
        mealTypeName: this.mealTypeNames[mealTypeIndex],
        date: util.formatDate(new Date())
      };

      await storage.saveDietRecord(record);

      util.showToast('记录成功！');

      this.setData({
        selectedFood: null,
        amount: '',
        totalCalories: 0,
        currentAmount: 0,
        canSubmit: false
      });

      this.loadTodayRecords();
    } catch (err) {
      console.error('保存失败:', err);
      util.showToast('保存失败，请重试');
    } finally {
      wx.hideLoading();
    }
  },

  deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    const today = util.formatDate(new Date());

    wx.showModal({
      title: '提示',
      content: '确定要删除这条记录吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await storage.deleteDietRecord(today, id);
            util.showToast('已删除');
            this.loadTodayRecords();
          } catch (err) {
            console.error('删除失败:', err);
            util.showToast('删除失败');
          }
        }
      }
    });
  }
});

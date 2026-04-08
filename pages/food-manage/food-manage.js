const storage = require('../../utils/storage');
const util = require('../../utils/util');

Page({
  data: {
    loading: true,
    searchKeyword: '',
    currentCategory: '全部',
    categories: ['全部'],
    categoryOptions: [
      '主食', '水果', '肉类', '蛋类', '饮品',
      '蔬菜', '豆制品', '零食', '快餐'
    ],
    categoryIndex: 0,
    defaultFoods: [],
    customFoods: [],
    filteredFoods: [],
    showModal: false,
    editingId: null,
    formData: {
      name: '',
      category: '主食',
      caloriesPer100g: '',
      unit: '',
      defaultAmount: ''
    },
    canSubmit: false
  },

  onLoad() {
    this.loadFoodTypes();
  },

  onShow() {
    this.loadFoodTypes();
  },

  async loadFoodTypes(keyword = '') {
    try {
      const foods = await storage.getFoodTypes(keyword);
      
      const categories = new Set(['全部']);
      foods.forEach(food => categories.add(food.category));

      let filtered = foods;

      if (this.data.currentCategory !== '全部') {
        filtered = filtered.filter(f => f.category === this.data.currentCategory);
      }

      const defaultFoods = filtered.filter(f => f.isDefault);
      const customFoods = filtered.filter(f => !f.isDefault);

      this.setData({
        defaultFoods,
        customFoods,
        filteredFoods: filtered,
        categories: Array.from(categories),
        loading: false
      });
    } catch (err) {
      console.error('加载食物类型失败:', err);
      util.showToast('加载失败，请重试');
      this.setData({ loading: false });
    }
  },

  onSearch(e) {
    const keyword = e.detail.value;
    this.setData({ searchKeyword: keyword });
    this.loadFoodTypes(keyword);
  },

  filterCategory(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({ currentCategory: category });
    
    if (category === '全部') {
      this.loadFoodTypes(this.data.searchKeyword);
    } else {
      this.loadFoodTypes(this.data.searchKeyword).then(() => {
        const { defaultFoods, customFoods } = this.data;
        
        this.setData({
          defaultFoods: defaultFoods.filter(f => f.category === category),
          customFoods: customFoods.filter(f => f.category === category)
        });
      });
    }
  },

  showAddModal() {
    this.setData({
      showModal: true,
      editingId: null,
      formData: {
        name: '',
        category: '主食',
        caloriesPer100g: '',
        unit: '',
        defaultAmount: ''
      },
      categoryIndex: 0,
      canSubmit: false
    });
  },

  hideModal() {
    this.setData({ showModal: false });
  },

  editFood(e) {
    const item = e.currentTarget.dataset.item;
    const categoryIndex = this.data.categoryOptions.indexOf(item.category);

    this.setData({
      showModal: true,
      editingId: item._id,
      formData: {
        name: item.name,
        category: item.category,
        caloriesPer100g: item.caloriesPer100g.toString(),
        unit: item.unit,
        defaultAmount: item.defaultAmount.toString()
      },
      categoryIndex: categoryIndex >= 0 ? categoryIndex : 0,
      canSubmit: true
    });
  },

  onNameInput(e) {
    this.setData({ 'formData.name': e.detail.value }, () => this.validateForm());
  },

  onCategoryChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      categoryIndex: index,
      'formData.category': this.data.categoryOptions[index]
    }, () => this.validateForm());
  },

  onCaloriesInput(e) {
    let val = e.detail.value;
    if (val !== '') {
      val = Math.min(900, Math.max(1, parseFloat(val) || 1));
    }
    this.setData({ 'formData.caloriesPer100g': val.toString() }, () => this.validateForm());
  },

  onUnitInput(e) {
    this.setData({ 'formData.unit': e.detail.value });
  },

  onAmountInput(e) {
    let val = e.detail.value;
    if (val !== '') {
      val = Math.min(2000, Math.max(1, parseFloat(val) || 1));
    }
    this.setData({ 'formData.defaultAmount': val.toString() }, () => this.validateForm());
  },

  validateForm() {
    const { name, caloriesPer100g, defaultAmount } = this.data.formData;
    const canSubmit = name.trim() !== '' &&
                     caloriesPer100g !== '' &&
                     parseFloat(caloriesPer100g) >= 1 &&
                     defaultAmount !== '' &&
                     parseFloat(defaultAmount) >= 1;
    this.setData({ canSubmit });
  },

  async submitForm() {
    if (!this.data.canSubmit) return;

    const { formData, editingId } = this.data;

    try {
      const foodData = {
        name: formData.name.trim(),
        category: formData.category,
        caloriesPer100g: parseFloat(formData.caloriesPer100g),
        unit: formData.unit || '份',
        defaultAmount: parseFloat(formData.defaultAmount) || 100
      };

      if (editingId) {
        await storage.updateFoodType(editingId, foodData);
        util.showToast('更新成功！');
      } else {
        await storage.addFoodType(foodData);
        util.showToast('添加成功！');
      }

      this.hideModal();
      this.loadFoodTypes(this.data.searchKeyword);
    } catch (err) {
      console.error('保存失败:', err);
      util.showToast('保存失败，请重试');
    }
  },

  async deleteFood(e) {
    const id = e.currentTarget.dataset.id;

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个食物吗？删除后不可恢复。',
      confirmColor: '#FF6B6B',
      success: async (res) => {
        if (res.confirm) {
          try {
            await storage.deleteFoodType(id);
            util.showToast('已删除');
            this.loadFoodTypes(this.data.searchKeyword);
          } catch (err) {
            console.error('删除失败:', err);
            util.showToast('删除失败');
          }
        }
      }
    });
  }
});

App({
  globalData: {
    userInfo: null,
    version: '2.0.0',
    envId: 'cloud1-7g0q4pfu31584d19'
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
      return;
    }

    wx.cloud.init({
      env: this.globalData.envId,
      traceUser: true
    });

    this.db = wx.cloud.database();
    this.globalData.db = this.db;

    const settings = wx.getStorageSync('settings');
    if (!settings) {
      wx.setStorageSync('settings', {
        weight: 60,
        dailyCalorieGoal: 2000
      });
    }

    this.initDefaultData();
  },

  async initDefaultData() {
    const db = this.db;
    
    try {
      const exerciseCount = (await db.collection('exercise_types').count()).total;
      if (exerciseCount === 0) {
        await this.initExerciseTypes();
      }

      const foodCount = (await db.collection('food_types').count()).total;
      if (foodCount === 0) {
        await this.initFoodTypes();
      }
    } catch (err) {
      console.log('初始化默认数据失败:', err);
    }
  },

  async initExerciseTypes() {
    const defaultTypes = [
      { key: 'running', name: '跑步', met: 9.8, icon: '🏃', isDefault: true, createTime: Date.now() },
      { key: 'walking', name: '快走', met: 4.3, icon: '🚶', isDefault: true, createTime: Date.now() },
      { key: 'swimming', name: '游泳', met: 8.0, icon: '🏊', isDefault: true, createTime: Date.now() },
      { key: 'cycling', name: '骑行', met: 7.5, icon: '🚴', isDefault: true, createTime: Date.now() },
      { key: 'rope_skipping', name: '跳绳', met: 12.3, icon: '⚡', isDefault: true, createTime: Date.now() },
      { key: 'yoga', name: '瑜伽', met: 2.5, icon: '🧘', isDefault: true, createTime: Date.now() },
      { key: 'badminton', name: '羽毛球', met: 7.0, icon: '🏸', isDefault: true, createTime: Date.now() },
      { key: 'basketball', name: '篮球', met: 8.0, icon: '🏀', isDefault: true, createTime: Date.now() },
      { key: 'push_up', name: '俯卧撑', met: 8.0, icon: '💪', isDefault: true, createTime: Date.now() },
      { key: 'plank', name: '平板支撑', met: 4.0, icon: '📋', isDefault: true, createTime: Date.now() }
    ];

    for (const type of defaultTypes) {
      await this.db.collection('exercise_types').add({ data: type });
    }
  },

  async initFoodTypes() {
    const defaultFoods = [
      { name: '米饭', category: '主食', caloriesPer100g: 116, unit: '碗', defaultAmount: 200, isDefault: true, createTime: Date.now() },
      { name: '面条', category: '主食', caloriesPer100g: 280, unit: '碗', defaultAmount: 200, isDefault: true, createTime: Date.now() },
      { name: '馒头', category: '主食', caloriesPer100g: 221, unit: '个', defaultAmount: 100, isDefault: true, createTime: Date.now() },
      { name: '面包', category: '主食', caloriesPer100g: 248, unit: '片', defaultAmount: 50, isDefault: true, createTime: Date.now() },
      { name: '苹果', category: '水果', caloriesPer100g: 52, unit: '个', defaultAmount: 200, isDefault: true, createTime: Date.now() },
      { name: '香蕉', category: '水果', caloriesPer100g: 93, unit: '根', defaultAmount: 120, isDefault: true, createTime: Date.now() },
      { name: '橙子', category: '水果', caloriesPer100g: 48, unit: '个', defaultAmount: 200, isDefault: true, createTime: Date.now() },
      { name: '西瓜', category: '水果', caloriesPer100g: 31, unit: '块', defaultAmount: 300, isDefault: true, createTime: Date.now() },
      { name: '鸡胸肉', category: '肉类', caloriesPer100g: 133, unit: '份', defaultAmount: 150, isDefault: true, createTime: Date.now() },
      { name: '猪肉', category: '肉类', caloriesPer100g: 395, unit: '份', defaultAmount: 100, isDefault: true, createTime: Date.now() },
      { name: '牛肉', category: '肉类', caloriesPer100g: 125, unit: '份', defaultAmount: 150, isDefault: true, createTime: Date.now() },
      { name: '鸡蛋', category: '蛋类', caloriesPer100g: 144, unit: '个', defaultAmount: 50, isDefault: true, createTime: Date.now() },
      { name: '牛奶', category: '饮品', caloriesPer100g: 54, unit: '杯', defaultAmount: 250, isDefault: true, createTime: Date.now() },
      { name: '豆浆', category: '饮品', caloriesPer100g: 31, unit: '杯', defaultAmount: 250, isDefault: true, createTime: Date.now() },
      { name: '可乐', category: '饮品', caloriesPer100g: 43, unit: '罐', defaultAmount: 330, isDefault: true, createTime: Date.now() },
      { name: '酸奶', category: '饮品', caloriesPer100g: 72, unit: '杯', defaultAmount: 200, isDefault: true, createTime: Date.now() },
      { name: '西兰花', category: '蔬菜', caloriesPer100g: 36, unit: '份', defaultAmount: 150, isDefault: true, createTime: Date.now() },
      { name: '番茄', category: '蔬菜', caloriesPer100g: 19, unit: '个', defaultAmount: 150, isDefault: true, createTime: Date.now() },
      { name: '土豆', category: '蔬菜', caloriesPer100g: 76, unit: '个', defaultAmount: 200, isDefault: true, createTime: Date.now() },
      { name: '豆腐', category: '豆制品', caloriesPer100g: 82, unit: '块', defaultAmount: 150, isDefault: true, createTime: Date.now() },
      { name: '薯片', category: '零食', caloriesPer100g: 547, unit: '包', defaultAmount: 75, isDefault: true, createTime: Date.now() },
      { name: '巧克力', category: '零食', caloriesPer100g: 589, unit: '块', defaultAmount: 30, isDefault: true, createTime: Date.now() },
      { name: '饼干', category: '零食', caloriesPer100g: 433, unit: '包', defaultAmount: 50, isDefault: true, createTime: Date.now() },
      { name: '坚果', category: '零食', caloriesPer100g: 600, unit: '把', defaultAmount: 30, isDefault: true, createTime: Date.now() },
      { name: '冰淇淋', category: '零食', caloriesPer100g: 127, unit: '个', defaultAmount: 80, isDefault: true, createTime: Date.now() },
      { name: '汉堡', category: '快餐', caloriesPer100g: 298, unit: '个', defaultAmount: 200, isDefault: true, createTime: Date.now() },
      { name: '披萨', category: '快餐', caloriesPer100g: 266, unit: '块', defaultAmount: 150, isDefault: true, createTime: Date.now() },
      { name: '炸鸡', category: '快餐', caloriesPer100g: 259, unit: '块', defaultAmount: 120, isDefault: true, createTime: Date.now() },
      { name: '火锅', category: '快餐', caloriesPer100g: 180, unit: '份', defaultAmount: 500, isDefault: true, createTime: Date.now() },
      { name: '粥', category: '主食', caloriesPer100g: 46, unit: '碗', defaultAmount: 250, isDefault: true, createTime: Date.now() }
    ];

    for (const food of defaultFoods) {
      await this.db.collection('food_types').add({ data: food });
    }
  }
});

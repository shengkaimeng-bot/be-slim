const app = getApp();
const storage = require('../../utils/storage');
const util = require('../../utils/util');

Page({
  data: {
    settings: {
      weight: 60,
      dailyCalorieGoal: 2000
    },
    dataStats: '',
    version: '2.0.0',
    exerciseTypeCount: 0,
    foodTypeCount: 0
  },

  onLoad() {
    this.loadSettings();
    this.updateDataStats();
    this.loadTypeCounts();
  },

  onShow() {
    this.loadSettings();
    this.updateDataStats();
    this.loadTypeCounts();
  },

  loadSettings() {
    const settings = storage.getSettings();
    this.setData({ settings });
  },

  onWeightChange(e) {
    const weight = parseFloat(e.detail.value) || 60;
    this.setData({
      'settings.weight': weight
    });
  },

  onGoalChange(e) {
    const goal = parseInt(e.detail.value) || 2000;
    this.setData({
      'settings.dailyCalorieGoal': goal
    });
  },

  saveSettings() {
    const { settings } = this.data;

    if (settings.weight <= 0 || settings.weight > 300) {
      util.showToast('请输入有效体重（1-300kg）');
      return;
    }

    if (settings.dailyCalorieGoal < 500 || settings.dailyCalorieGoal > 10000) {
      util.showToast('请输入有效目标值（500-10000）');
      return;
    }

    storage.saveSettings(settings);
    util.showToast('保存成功！');
  },

  async loadTypeCounts() {
    try {
      const exerciseTypes = await storage.getExerciseTypes();
      const foodTypes = await storage.getFoodTypes();

      this.setData({
        exerciseTypeCount: exerciseTypes.length,
        foodTypeCount: foodTypes.length
      });
    } catch (err) {
      console.error('获取类型数量失败:', err);
    }
  },

  async updateDataStats() {
    try {
      const allExerciseRecords = await storage.getExerciseRecords();
      const allDietRecords = await storage.getDietRecords();

      let exerciseCount = 0;
      let dietCount = 0;

      Object.values(allExerciseRecords).forEach(records => {
        exerciseCount += records.length;
      });

      Object.values(allDietRecords).forEach(records => {
        dietCount += records.length;
      });

      const totalDays = new Set([
        ...Object.keys(allExerciseRecords),
        ...Object.keys(allDietRecords)
      ]).size;

      this.setData({
        dataStats: `${totalDays}天 · 运动${exerciseCount}次 · 饮食${dietCount}条`
      });
    } catch (err) {
      console.error('更新统计失败:', err);
    }
  },

  async showDataInfo() {
    try {
      const allExerciseRecords = await storage.getExerciseRecords();
      const allDietRecords = await storage.getDietRecords();

      let exerciseCount = 0;
      let dietCount = 0;

      Object.values(allExerciseRecords).forEach(records => {
        exerciseCount += records.length;
      });

      Object.values(allDietRecords).forEach(records => {
        dietCount += records.length;
      });

      wx.showModal({
        title: '数据统计详情',
        content: `记录天数：${this.data.dataStats.split(' ')[0]}天\n运动记录总数：${exerciseCount}条\n饮食记录总数：${dietCount}条\n\n所有数据均存储于云数据库，支持多设备同步`,
        showCancel: false,
        confirmText: '我知道了'
      });
    } catch (err) {
      console.error('显示统计失败:', err);
    }
  },

  clearData() {
    wx.showModal({
      title: '⚠️ 警告',
      content: '确定要清除所有数据吗？此操作不可恢复！\n将删除云数据库中您的所有运动和饮食记录。',
      confirmText: '确定清除',
      confirmColor: '#FF6B6B',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '清除中...' });
          try {
            await storage.clearAllData();
            util.showToast('已清除所有数据');
            this.loadSettings();
            this.updateDataStats();
          } catch (err) {
            console.error('清除数据失败:', err);
            util.showToast('清除失败，请重试');
          } finally {
            wx.hideLoading();
          }
        }
      }
    });
  },

  goToExerciseTypes() {
    wx.navigateTo({
      url: '/pages/exercise-types/exercise-types'
    });
  },

  goToFoodManage() {
    wx.navigateTo({
      url: '/pages/food-manage/food-manage'
    });
  }
});

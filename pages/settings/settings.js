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
    version: '1.0.0'
  },

  onLoad() {
    this.loadSettings();
    this.updateDataStats();
  },

  onShow() {
    this.loadSettings();
    this.updateDataStats();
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

  updateDataStats() {
    const allExerciseRecords = storage.getExerciseRecords();
    const allDietRecords = storage.getDietRecords();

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
  },

  showDataInfo() {
    const allExerciseRecords = storage.getExerciseRecords();
    const allDietRecords = storage.getDietRecords();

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
      content: `记录天数：${this.data.dataStats.split(' ')[0]}天\n运动记录总数：${exerciseCount}条\n饮食记录总数：${dietCount}条\n\n所有数据均存储在本地设备中`,
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  clearData() {
    wx.showModal({
      title: '⚠️ 警告',
      content: '确定要清除所有数据吗？此操作不可恢复！',
      confirmText: '确定清除',
      confirmColor: '#FF6B6B',
      success: (res) => {
        if (res.confirm) {
          storage.clearAllData();
          util.showToast('已清除所有数据');
          this.loadSettings();
          this.updateDataStats();
        }
      }
    });
  }
});

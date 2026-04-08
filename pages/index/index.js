const util = require('../../utils/util');
const storage = require('../../utils/storage');

Page({
  data: {
    currentDate: '',
    greetingText: '',
    totalIntake: 0,
    totalBurn: 0,
    netCalories: 0,
    dailyGoal: 2000,
    recentRecords: [],
    loading: true
  },

  onLoad() {
    this.initPage();
  },

  onShow() {
    this.loadTodayData();
  },

  initPage() {
    const now = new Date();
    this.setData({
      currentDate: util.formatDate(now),
      greetingText: this.getGreeting()
    });
  },

  getGreeting() {
    const hour = new Date().getHours();
    if (hour < 6) return '夜深了，注意休息 🌙';
    if (hour < 9) return '早上好 ☀️';
    if (hour < 12) return '上午好 👋';
    if (hour < 14) return '中午好 🌤️';
    if (hour < 18) return '下午好 🎯';
    if (hour < 22) return '晚上好 🌆';
    return '夜深了，注意休息 🌙';
  },

  async loadTodayData() {
    try {
      const today = util.formatDate(new Date());
      const settings = storage.getSettings();
      
      const [dietRecords, exerciseRecords] = await Promise.all([
        storage.getDietRecords(today),
        storage.getExerciseRecords(today)
      ]);

      let totalIntake = 0;
      let totalBurn = 0;

      dietRecords.forEach(record => {
        totalIntake += record.calories || 0;
      });

      exerciseRecords.forEach(record => {
        totalBurn += record.calories || 0;
      });

      const recentRecords = this.mergeRecentRecords(dietRecords, exerciseRecords);

      this.setData({
        totalIntake,
        totalBurn,
        netCalories: totalIntake - totalBurn,
        dailyGoal: settings.dailyCalorieGoal,
        recentRecords,
        loading: false
      });
    } catch (err) {
      console.error('加载今日数据失败:', err);
      this.setData({ loading: false });
    }
  },

  mergeRecentRecords(dietRecords, exerciseRecords) {
    const merged = [];

    dietRecords.slice(0, 3).forEach(record => {
      merged.push({
        id: record._id || record.id,
        type: 'diet',
        name: record.name,
        calories: record.calories,
        time: record.createTime ? new Date(record.createTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : ''
      });
    });

    exerciseRecords.slice(0, 3).forEach(record => {
      merged.push({
        id: record._id || record.id,
        type: 'exercise',
        name: record.typeName,
        calories: record.calories,
        time: record.createTime ? new Date(record.createTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : ''
      });
    });

    return merged.sort((a, b) => b.id.localeCompare(a.id)).slice(0, 5);
  },

  goToExercise() {
    wx.navigateTo({
      url: '/pages/exercise/exercise'
    });
  },

  goToDiet() {
    wx.navigateTo({
      url: '/pages/diet/diet'
    });
  },

  goToHistory() {
    wx.navigateTo({
      url: '/pages/history/history'
    });
  }
});

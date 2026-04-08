App({
  globalData: {
    userInfo: null,
    version: '1.0.0'
  },

  onLaunch() {
    const settings = wx.getStorageSync('settings');
    if (!settings) {
      wx.setStorageSync('settings', {
        weight: 60,
        dailyCalorieGoal: 2000
      });
    }
  }
});

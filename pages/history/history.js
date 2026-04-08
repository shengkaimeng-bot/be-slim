const util = require('../../utils/util');
const storage = require('../../utils/storage');

Page({
  data: {
    selectedDate: '',
    hasRecords: false,
    exerciseRecords: [],
    dietRecords: [],
    daySummary: { intake: 0, burn: 0, net: 0 },
    loading: true
  },

  onLoad() {
    const today = util.formatDate(new Date());
    this.setData({ selectedDate: today });
    this.loadDayData(today);
  },

  onDateChange(e) {
    const date = e.detail.value;
    this.setData({ selectedDate: date });
    this.loadDayData(date);
  },

  async loadDayData(date) {
    try {
      const [exerciseRecords, dietRecords] = await Promise.all([
        storage.getExerciseRecords(date),
        storage.getDietRecords(date)
      ]);

      let totalIntake = 0;
      let totalBurn = 0;

      (dietRecords || []).forEach(record => {
        record.createTimeStr = new Date(record.createTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
        totalIntake += record.calories || 0;
      });

      (exerciseRecords || []).forEach(record => {
        record.createTimeStr = new Date(record.createTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
        totalBurn += record.calories || 0;
      });

      this.setData({
        hasRecords: ((exerciseRecords && exerciseRecords.length > 0) || (dietRecords && dietRecords.length > 0)),
        exerciseRecords: exerciseRecords || [],
        dietRecords: dietRecords || [],
        daySummary: {
          intake: totalIntake,
          burn: totalBurn,
          net: totalIntake - totalBurn
        },
        loading: false
      });
    } catch (err) {
      console.error('加载数据失败:', err);
      this.setData({ loading: false });
    }
  }
});

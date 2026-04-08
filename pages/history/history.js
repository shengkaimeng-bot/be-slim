const util = require('../../utils/util');
const storage = require('../../utils/storage');

Page({
  data: {
    selectedDate: '',
    hasRecords: false,
    exerciseRecords: [],
    dietRecords: [],
    daySummary: { intake: 0, burn: 0, net: 0 }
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

  loadDayData(date) {
    const exerciseRecords = storage.getExerciseRecords(date);
    const dietRecords = storage.getDietRecords(date);

    let totalIntake = 0;
    let totalBurn = 0;

    dietRecords.forEach(record => {
      record.createTimeStr = new Date(record.createTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      totalIntake += record.calories || 0;
    });

    exerciseRecords.forEach(record => {
      record.createTimeStr = new Date(record.createTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      totalBurn += record.calories || 0;
    });

    this.setData({
      hasRecords: (exerciseRecords.length > 0 || dietRecords.length > 0),
      exerciseRecords,
      dietRecords,
      daySummary: {
        intake: totalIntake,
        burn: totalBurn,
        net: totalIntake - totalBurn
      }
    });
  }
});

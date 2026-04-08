const STORAGE_KEYS = {
  SETTINGS: 'settings',
  EXERCISE_RECORDS: 'exercise_records',
  DIET_RECORDS: 'diet_records'
};

const getSettings = () => {
  return wx.getStorageSync(STORAGE_KEYS.SETTINGS) || { weight: 60, dailyCalorieGoal: 2000 };
};

const saveSettings = (settings) => {
  wx.setStorageSync(STORAGE_KEYS.SETTINGS, settings);
};

const getExerciseRecords = (date) => {
  const records = wx.getStorageSync(STORAGE_KEYS.EXERCISE_RECORDS) || {};
  if (date) {
    return records[date] || [];
  }
  return records;
};

const saveExerciseRecord = (record) => {
  const records = getExerciseRecords();
  const date = record.date;
  if (!records[date]) {
    records[date] = [];
  }
  records[date].unshift(record);
  wx.setStorageSync(STORAGE_KEYS.EXERCISE_RECORDS, records);
  return record;
};

const deleteExerciseRecord = (date, recordId) => {
  const records = getExerciseRecords();
  if (records[date]) {
    records[date] = records[date].filter(item => item.id !== recordId);
    if (records[date].length === 0) {
      delete records[date];
    }
    wx.setStorageSync(STORAGE_KEYS.EXERCISE_RECORDS, records);
  }
};

const getDietRecords = (date) => {
  const records = wx.getStorageSync(STORAGE_KEYS.DIET_RECORDS) || {};
  if (date) {
    return records[date] || [];
  }
  return records;
};

const saveDietRecord = (record) => {
  const records = getDietRecords();
  const date = record.date;
  if (!records[date]) {
    records[date] = [];
  }
  records[date].unshift(record);
  wx.setStorageSync(STORAGE_KEYS.DIET_RECORDS, records);
  return record;
};

const deleteDietRecord = (date, recordId) => {
  const records = getDietRecords();
  if (records[date]) {
    records[date] = records[date].filter(item => item.id !== recordId);
    if (records[date].length === 0) {
      delete records[date];
    }
    wx.setStorageSync(STORAGE_KEYS.DIET_RECORDS, records);
  }
};

const clearAllData = () => {
  wx.removeStorageSync(STORAGE_KEYS.SETTINGS);
  wx.removeStorageSync(STORAGE_KEYS.EXERCISE_RECORDS);
  wx.removeStorageSync(STORAGE_KEYS.DIET_RECORDS);
};

module.exports = {
  STORAGE_KEYS,
  getSettings,
  saveSettings,
  getExerciseRecords,
  saveExerciseRecord,
  deleteExerciseRecord,
  getDietRecords,
  saveDietRecord,
  deleteDietRecord,
  clearAllData
};

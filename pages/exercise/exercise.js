const util = require('../../utils/util');
const storage = require('../../utils/storage');
const calc = require('../../utils/calc');

Page({
  data: {
    exerciseTypes: [
      { key: 'running', name: '跑步', icon: '🏃' },
      { key: 'walking', name: '快走', icon: '🚶' },
      { key: 'swimming', name: '游泳', icon: '🏊' },
      { key: 'cycling', name: '骑行', icon: '🚴' },
      { key: 'rope_skipping', name: '跳绳', icon: '⚡' },
      { key: 'yoga', name: '瑜伽', icon: '🧘' },
      { key: 'badminton', name: '羽毛球', icon: '🏸' },
      { key: 'basketball', name: '篮球', icon: '🏀' },
      { key: 'push_up', name: '俯卧撑', icon: '💪' },
      { key: 'plank', name: '平板支撑', icon: '📋' }
    ],
    selectedType: '',
    duration: '',
    distance: '',
    previewCalories: 0,
    showDistance: false,
    todayRecords: [],
    canSubmit: false
  },

  onLoad() {
    this.loadTodayRecords();
  },

  onShow() {
    this.loadTodayRecords();
  },

  loadTodayRecords() {
    const today = util.formatDate(new Date());
    const records = storage.getExerciseRecords(today);
    this.setData({ todayRecords: records });
  },

  selectType(e) {
    const key = e.currentTarget.dataset.key;
    const showDistance = ['running', 'walking', 'cycling'].includes(key);
    this.setData({
      selectedType: key,
      showDistance
    }, () => this.updatePreview());
  },

  onDurationInput(e) {
    this.setData({ duration: e.detail.value }, () => this.updatePreview());
  },

  onDistanceInput(e) {
    this.setData({ distance: e.detail.value });
  },

  updatePreview() {
    const { selectedType, duration } = this.data;
    if (!selectedType || !duration || parseFloat(duration) <= 0) {
      this.setData({ previewCalories: 0, canSubmit: false });
      return;
    }

    const settings = storage.getSettings();
    const calories = calc.calculateExerciseCalories(
      selectedType,
      parseFloat(duration),
      settings.weight
    );

    this.setData({
      previewCalories: calories,
      canSubmit: true
    });
  },

  submitRecord() {
    if (!this.data.canSubmit) return;

    const { selectedType, duration, distance, previewCalories } = this.data;
    const settings = storage.getSettings();

    const record = {
      id: util.generateId(),
      type: selectedType,
      typeName: calc.EXERCISE_TYPES[selectedType].name,
      duration: parseFloat(duration),
      distance: distance ? parseFloat(distance) : null,
      calories: previewCalories,
      date: util.formatDate(new Date()),
      createTime: Date.now()
    };

    storage.saveExerciseRecord(record);

    util.showToast('记录成功！');

    this.setData({
      selectedType: '',
      duration: '',
      distance: '',
      previewCalories: 0,
      canSubmit: false,
      showDistance: false
    });

    this.loadTodayRecords();
  },

  deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    const today = util.formatDate(new Date());

    wx.showModal({
      title: '提示',
      content: '确定要删除这条记录吗？',
      success: (res) => {
        if (res.confirm) {
          storage.deleteExerciseRecord(today, id);
          util.showToast('已删除');
          this.loadTodayRecords();
        }
      }
    });
  }
});

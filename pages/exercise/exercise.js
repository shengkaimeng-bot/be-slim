const util = require('../../utils/util');
const storage = require('../../utils/storage');

Page({
  data: {
    exerciseTypes: [],
    selectedType: '',
    selectedTypeData: null,
    duration: '',
    distance: '',
    previewCalories: 0,
    showDistance: false,
    todayRecords: [],
    canSubmit: false,
    loading: true
  },

  onLoad() {
    this.loadExerciseTypes();
    this.loadTodayRecords();
  },

  onShow() {
    this.loadTodayRecords();
  },

  async loadExerciseTypes() {
    try {
      const types = await storage.getExerciseTypes();
      const formattedTypes = types.map(t => ({
        key: t.key,
        name: t.name,
        icon: t.icon || '🏃',
        met: t.met,
        _id: t._id
      }));

      this.setData({
        exerciseTypes: formattedTypes,
        loading: false
      });
    } catch (err) {
      console.error('加载运动类型失败:', err);
      this.setData({ loading: false });
    }
  },

  async loadTodayRecords() {
    try {
      const today = util.formatDate(new Date());
      const records = await storage.getExerciseRecords(today);
      this.setData({ todayRecords: records || [] });
    } catch (err) {
      console.error('加载今日记录失败:', err);
    }
  },

  selectType(e) {
    const key = e.currentTarget.dataset.key;
    const typeData = this.data.exerciseTypes.find(t => t.key === key);
    const showDistance = ['running', 'walking', 'cycling'].includes(key);

    this.setData({
      selectedType: key,
      selectedTypeData: typeData,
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
    const { selectedType, selectedTypeData, duration } = this.data;
    
    if (!selectedType || !duration || parseFloat(duration) <= 0) {
      this.setData({ previewCalories: 0, canSubmit: false });
      return;
    }

    if (!selectedTypeData) {
      this.setData({ previewCalories: 0, canSubmit: false });
      return;
    }

    const settings = storage.getSettings();
    const calories = Math.round(
      selectedTypeData.met * settings.weight * (parseFloat(duration) / 60) * 10
    ) / 10;

    this.setData({
      previewCalories: calories,
      canSubmit: true
    });
  },

  async submitRecord() {
    if (!this.data.canSubmit) return;

    const { selectedType, selectedTypeData, duration, distance, previewCalories } = this.data;

    wx.showLoading({ title: '保存中...' });

    try {
      const record = {
        type: selectedType,
        typeName: selectedTypeData.name,
        duration: parseFloat(duration),
        distance: distance ? parseFloat(distance) : null,
        calories: previewCalories,
        date: util.formatDate(new Date())
      };

      await storage.saveExerciseRecord(record);

      util.showToast('记录成功！');

      this.setData({
        selectedType: '',
        selectedTypeData: null,
        duration: '',
        distance: '',
        previewCalories: 0,
        canSubmit: false,
        showDistance: false
      });

      this.loadTodayRecords();
    } catch (err) {
      console.error('保存失败:', err);
      util.showToast('保存失败，请重试');
    } finally {
      wx.hideLoading();
    }
  },

  deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    const today = util.formatDate(new Date());

    wx.showModal({
      title: '提示',
      content: '确定要删除这条记录吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await storage.deleteExerciseRecord(today, id);
            util.showToast('已删除');
            this.loadTodayRecords();
          } catch (err) {
            console.error('删除失败:', err);
            util.showToast('删除失败');
          }
        }
      }
    });
  }
});

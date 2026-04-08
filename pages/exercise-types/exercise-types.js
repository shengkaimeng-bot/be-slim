const storage = require('../../utils/storage');
const util = require('../../utils/util');

Page({
  data: {
    loading: true,
    defaultTypes: [],
    customTypes: [],
    showModal: false,
    editingId: null,
    formData: {
      name: '',
      icon: '',
      key: '',
      met: ''
    },
    canSubmit: false
  },

  onLoad() {
    this.loadExerciseTypes();
  },

  onShow() {
    this.loadExerciseTypes();
  },

  async loadExerciseTypes() {
    try {
      const types = await storage.getExerciseTypes();
      const defaultTypes = types.filter(t => t.isDefault);
      const customTypes = types.filter(t => !t.isDefault);

      this.setData({
        defaultTypes,
        customTypes,
        loading: false
      });
    } catch (err) {
      console.error('加载运动类型失败:', err);
      util.showToast('加载失败，请重试');
      this.setData({ loading: false });
    }
  },

  showAddModal() {
    this.setData({
      showModal: true,
      editingId: null,
      formData: { name: '', icon: '', key: '', met: '' },
      canSubmit: false
    });
  },

  hideModal() {
    this.setData({ showModal: false });
  },

  editType(e) {
    const item = e.currentTarget.dataset.item;
    this.setData({
      showModal: true,
      editingId: item._id,
      formData: {
        name: item.name,
        icon: item.icon,
        key: item.key,
        met: item.met.toString()
      },
      canSubmit: true
    });
  },

  onNameInput(e) {
    this.setData({ 'formData.name': e.detail.value }, () => this.validateForm());
  },

  onIconInput(e) {
    this.setData({ 'formData.icon': e.detail.value });
  },

  onKeyInput(e) {
    let key = e.detail.value.toLowerCase().replace(/[^a-z0-9_]/g, '_');
    this.setData({ 'formData.key': key }, () => this.validateForm());
  },

  onMetInput(e) {
    let met = e.detail.value;
    if (met !== '') {
      met = Math.min(15, Math.max(1, parseFloat(met) || 1));
    }
    this.setData({ 'formData.met': met.toString() }, () => this.validateForm());
  },

  validateForm() {
    const { name, key, met } = this.data.formData;
    const canSubmit = name.trim() !== '' && 
                       key.trim() !== '' && 
                       met !== '' && 
                       parseFloat(met) >= 1 &&
                       parseFloat(met) <= 15;
    this.setData({ canSubmit });
  },

  async submitForm() {
    if (!this.data.canSubmit) return;

    const { formData, editingId } = this.data;

    try {
      if (editingId) {
        await storage.updateExerciseType(editingId, {
          name: formData.name.trim(),
          icon: formData.icon || '🏃',
          met: parseFloat(formData.met)
        });
        util.showToast('更新成功！');
      } else {
        await storage.addExerciseType({
          name: formData.name.trim(),
          icon: formData.icon || '🏃',
          key: formData.key.trim().toLowerCase(),
          met: parseFloat(formData.met)
        });
        util.showToast('添加成功！');
      }

      this.hideModal();
      this.loadExerciseTypes();
    } catch (err) {
      console.error('保存失败:', err);
      util.showToast('保存失败，请重试');
    }
  },

  async deleteType(e) {
    const id = e.currentTarget.dataset.id;

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个运动类型吗？删除后不可恢复。',
      confirmColor: '#FF6B6B',
      success: async (res) => {
        if (res.confirm) {
          try {
            await storage.deleteExerciseType(id);
            util.showToast('已删除');
            this.loadExerciseTypes();
          } catch (err) {
            console.error('删除失败:', err);
            util.showToast('删除失败');
          }
        }
      }
    });
  }
});

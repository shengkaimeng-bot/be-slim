const app = getApp();

const getDB = () => {
  return app.db || wx.cloud.database();
};

const getUserId = async () => {
  try {
    const res = await wx.cloud.callFunction({
      name: 'getOpenId'
    });
    return res.result.openid;
  } catch (err) {
    console.error('获取用户ID失败:', err);
    return 'anonymous';
  }
};

let cachedUserId = null;

const initUserId = async () => {
  if (!cachedUserId) {
    cachedUserId = await getUserId();
  }
  return cachedUserId;
};

const getSettings = () => {
  return wx.getStorageSync('settings') || { weight: 60, dailyCalorieGoal: 2000 };
};

const saveSettings = (settings) => {
  wx.setStorageSync('settings', settings);
};

const getExerciseRecords = async (date) => {
  const db = getDB();
  const userId = await initUserId();
  
  let query = db.collection('exercise_records').where({ userId });
  
  if (date) {
    query = query.where({ userId, date });
    const res = await query.orderBy('createTime', 'desc').get();
    return res.data;
  }
  
  const res = await query.orderBy('createTime', 'desc').limit(100).get();
  
  const recordsByDate = {};
  res.data.forEach(record => {
    if (!recordsByDate[record.date]) {
      recordsByDate[record.date] = [];
    }
    recordsByDate[record.date].push(record);
  });
  
  return recordsByDate;
};

const saveExerciseRecord = async (record) => {
  const db = getDB();
  const userId = await initUserId();
  
  const recordWithUser = {
    ...record,
    userId,
    createTime: Date.now(),
    updateTime: Date.now()
  };
  
  const res = await db.collection('exercise_records').add({
    data: recordWithUser
  });
  
  return { ...recordWithUser, _id: res._id };
};

const deleteExerciseRecord = async (date, recordId) => {
  const db = getDB();
  const userId = await initUserId();
  
  await db.collection('exercise_records').doc(recordId).remove();
};

const getDietRecords = async (date) => {
  const db = getDB();
  const userId = await initUserId();
  
  if (date) {
    const res = await db.collection('diet_records')
      .where({ userId, date })
      .orderBy('createTime', 'desc')
      .get();
    return res.data;
  }
  
  const res = await db.collection('diet_records')
    .where({ userId })
    .orderBy('createTime', 'desc')
    .limit(100)
    .get();
  
  const recordsByDate = {};
  res.data.forEach(record => {
    if (!recordsByDate[record.date]) {
      recordsByDate[record.date] = [];
    }
    recordsByDate[record.date].push(record);
  });
  
  return recordsByDate;
};

const saveDietRecord = async (record) => {
  const db = getDB();
  const userId = await initUserId();
  
  const recordWithUser = {
    ...record,
    userId,
    createTime: Date.now(),
    updateTime: Date.now()
  };
  
  const res = await db.collection('diet_records').add({
    data: recordWithUser
  });
  
  return { ...recordWithUser, _id: res._id };
};

const deleteDietRecord = async (date, recordId) => {
  const db = getDB();
  const userId = await initUserId();
  
  await db.collection('diet_records').doc(recordId).remove();
};

const clearAllData = async () => {
  const db = getDB();
  const userId = await initUserId();
  
  const exerciseRes = await db.collection('exercise_records')
    .where({ userId })
    .field({ _id: true })
    .get();
    
  for (const doc of exerciseRes.data) {
    await db.collection('exercise_records').doc(doc._id).remove();
  }
  
  const dietRes = await db.collection('diet_records')
    .where({ userId })
    .field({ _id: true })
    .get();
    
  for (const doc of dietRes.data) {
    await db.collection('diet_records').doc(doc._id).remove();
  }
  
  wx.removeStorageSync('settings');
};

const getExerciseTypes = async () => {
  const db = getDB();
  const res = await db.collection('exercise_types')
    .orderBy('isDefault', 'desc')
    .orderBy('createTime', 'asc')
    .get();
  return res.data;
};

const addExerciseType = async (typeData) => {
  const db = getDB();
  const userId = await initUserId();
  
  const res = await db.collection('exercise_types').add({
    data: {
      ...typeData,
      isDefault: false,
      userId,
      createTime: Date.now(),
      updateTime: Date.now()
    }
  });
  
  return { ...typeData, _id: res._id };
};

const updateExerciseType = async (id, typeData) => {
  const db = getDB();
  
  await db.collection('exercise_types').doc(id).update({
    data: {
      ...typeData,
      updateTime: Date.now()
    }
  });
  
  return typeData;
};

const deleteExerciseType = async (id) => {
  const db = getDB();
  await db.collection('exercise_types').doc(id).remove();
};

const getFoodTypes = async (keyword = '') => {
  const db = getDB();
  
  let query = db.collection('food_types');
  
  if (keyword) {
    const dbCmd = db.command;
    query = query.where(
      dbCmd.or([
        { name: dbCmd.RegExp({ regexp: keyword, options: 'i' }) },
        { category: dbCmd.RegExp({ regexp: keyword, options: 'i' }) }
      ])
    );
  }
  
  const res = await query
    .orderBy('isDefault', 'desc')
    .orderBy('createTime', 'asc')
    .get();
    
  return res.data;
};

const addFoodType = async (foodData) => {
  const db = getDB();
  const userId = await initUserId();
  
  const res = await db.collection('food_types').add({
    data: {
      ...foodData,
      isDefault: false,
      userId,
      createTime: Date.now(),
      updateTime: Date.now()
    }
  });
  
  return { ...foodData, _id: res._id };
};

const updateFoodType = async (id, foodData) => {
  const db = getDB();
  
  await db.collection('food_types').doc(id).update({
    data: {
      ...foodData,
      updateTime: Date.now()
    }
  });
  
  return foodData;
};

const deleteFoodType = async (id) => {
  const db = getDB();
  await db.collection('food_types').doc(id).remove();
};

module.exports = {
  getSettings,
  saveSettings,
  getExerciseRecords,
  saveExerciseRecord,
  deleteExerciseRecord,
  getDietRecords,
  saveDietRecord,
  deleteDietRecord,
  clearAllData,
  getExerciseTypes,
  addExerciseType,
  updateExerciseType,
  deleteExerciseType,
  getFoodTypes,
  addFoodType,
  updateFoodType,
  deleteFoodType
};

const util = require('../../utils/util');
const storage = require('../../utils/storage');

Page({
  data: {
    periods: [
      { label: '近7天', value: 7 },
      { label: '近30天', value: 30 },
      { label: '全部', value: -1 }
    ],
    currentPeriod: 7,
    overview: {
      totalIntake: 0,
      totalBurn: 0,
      avgIntake: 0,
      avgBurn: 0,
      exerciseCount: 0,
      dietCount: 0
    },
    chartData: [],
    topExercises: [],
    topFoods: []
  },

  onLoad() {
    this.loadStats();
  },

  onShow() {
    this.loadStats();
  },

  switchPeriod(e) {
    const period = parseInt(e.currentTarget.dataset.period);
    this.setData({ currentPeriod: period }, () => this.loadStats());
  },

  loadStats() {
    const { currentPeriod } = this.data;
    const dates = this.getDateRange(currentPeriod);

    let totalIntake = 0;
    let totalBurn = 0;
    let exerciseCount = 0;
    let dietCount = 0;
    const chartData = [];
    const exerciseMap = {};
    const foodMap = {};

    dates.forEach(date => {
      const dietRecords = storage.getDietRecords(date);
      const exerciseRecords = storage.getExerciseRecords(date);

      let dayIntake = 0;
      let dayBurn = 0;

      dietRecords.forEach(record => {
        dayIntake += record.calories || 0;
        dietCount++;
        foodMap[record.name] = (foodMap[record.name] || 0) + 1;
      });

      exerciseRecords.forEach(record => {
        dayBurn += record.calories || 0;
        exerciseCount++;
        exerciseMap[record.typeName] = (exerciseMap[record.typeName] || 0) + 1;
      });

      totalIntake += dayIntake;
      totalBurn += dayBurn;

      if (dayIntake > 0 || dayBurn > 0) {
        chartData.push({
          date: date.slice(5),
          intake: dayIntake,
          burn: dayBurn
        });
      }
    });

    const daysWithRecord = dates.filter(d => {
      return (storage.getDietRecords(d).length > 0 || storage.getExerciseRecords(d).length > 0);
    }).length || 1;

    const topExercises = Object.entries(exerciseMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const topFoods = Object.entries(foodMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    this.setData({
      overview: {
        totalIntake,
        totalBurn,
        avgIntake: Math.round(totalIntake / daysWithRecord),
        avgBurn: Math.round(totalBurn / daysWithRecord),
        exerciseCount,
        dietCount
      },
      chartData,
      topExercises,
      topFoods
    });

    if (chartData.length > 0) {
      setTimeout(() => this.drawChart(), 300);
    }
  },

  getDateRange(days) {
    const dates = [];
    const today = new Date();

    if (days === -1) {
      const allExerciseRecords = storage.getExerciseRecords();
      const allDietRecords = storage.getDietRecords();
      const allDates = new Set([
        ...Object.keys(allExerciseRecords),
        ...Object.keys(allDietRecords)
      ]);
      return Array.from(allDates).sort().reverse();
    }

    for (let i = 0; i < days; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(util.formatDate(d));
    }
    return dates.reverse();
  },

  drawChart() {
    const ctx = wx.createCanvasContext('trendChart', this);
    const { chartData } = this.data;

    const padding = { top: 40, right: 30, bottom: 50, left: 50 };
    const canvasWidth = 690;
    const canvasHeight = 380;
    const chartWidth = canvasWidth - padding.left - padding.right;
    const chartHeight = canvasHeight - padding.top - padding.bottom;

    ctx.setStrokeStyle('#e0e0e0');
    ctx.setLineWidth(1);

    const maxVal = Math.max(
      ...chartData.map(d => Math.max(d.intake, d.burn)),
      500
    );
    const yMax = Math.ceil(maxVal / 200) * 200;

    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartHeight / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(canvasWidth - padding.right, y);
      ctx.stroke();

      ctx.setFillStyle('#999999');
      ctx.setFontSize(20);
      ctx.fillText(Math.round(yMax - (yMax / 4) * i), 10, y + 6);
    }

    const stepX = chartWidth / (chartData.length - 1 || 1);

    ctx.beginPath();
    ctx.setStrokeStyle('#FF6B6B');
    ctx.setLineWidth(2);
    chartData.forEach((d, i) => {
      const x = padding.left + stepX * i;
      const y = padding.top + chartHeight * (1 - d.intake / yMax);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.beginPath();
    ctx.setStrokeStyle('#4ECDC4');
    ctx.setLineWidth(2);
    chartData.forEach((d, i) => {
      const x = padding.left + stepX * i;
      const y = padding.top + chartHeight * (1 - d.burn / yMax);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.setFillStyle('#666666');
    ctx.setFontSize(20);
    chartData.forEach((d, i) => {
      const x = padding.left + stepX * i;
      ctx.fillText(d.date, x - 25, canvasHeight - 15);
    });

    ctx.draw();
  }
});

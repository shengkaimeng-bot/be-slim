# be-slim 微信小程序开发计划

## 项目概述
**项目名称**: be-slim  
**项目目标**: 开发一款简易的微信小程序，帮助用户记录每日运动量及消耗的热量、记录摄入的食物及热量，实现健康管理的数字化。  
**技术栈**: 微信小程序原生框架 (WXML + WXSS + JavaScript)

---

## 核心功能模块

### 1. 首页仪表盘 (Dashboard)
- **功能描述**: 展示今日数据概览
- **具体内容**:
  - 今日摄入总热量
  - 今日运动消耗总热量
  - 净热量（摄入 - 消耗）
  - 快捷入口：添加运动记录 / 添加饮食记录
- **UI设计**: 卡片式布局，清晰的数据可视化

### 2. 运动记录模块
- **功能描述**: 记录用户的日常运动情况
- **具体内容**:
  - 运动类型选择（跑步、快走、游泳、骑行、跳绳、瑜伽等）
  - 运动时长输入（分钟）
  - 运动距离输入（可选）
  - 自动计算消耗热量（基于MET值算法）
  - 运动历史记录列表
  - 支持删除和编辑历史记录
- **热量计算公式**:
  ```
  消耗热量(kcal) = MET值 × 体重(kg) × 运动时间(小时)
  ```
  - 默认体重60kg，支持用户自定义设置

### 3. 饮食记录模块
- **功能描述**: 记录用户的日常饮食摄入
- **具体内容**:
  - 食物名称输入
  - 食物热量输入（kcal）
  - 常见食物快捷选择（内置食物数据库）
  - 用餐时段标记（早餐/午餐/晚餐/加餐）
  - 摄入份量设置
  - 饮食历史记录列表
  - 支持删除和编辑历史记录
- **内置食物库示例**:
  | 食物 | 热量(每100g) |
  |------|-------------|
  | 米饭 | 116 kcal |
  | 面条 | 280 kcal |
  | 苹果 | 52 kcal |
  | 鸡胸肉 | 133 kcal |
  | 牛奶 | 54 kcal |
  | ... | ... |

### 4. 统计分析模块
- **功能描述**: 展示用户的健康数据统计
- **具体内容**:
  - 日/周/月热量趋势图表
  - 运动频率统计
  - 热量收支对比图
  - 目标达成情况（如需设定每日目标）

### 5. 个人设置模块
- **功能描述**: 用户个性化配置
- **具体内容**:
  - 体重设置（影响运动热量计算）
  - 每日热量目标设定
  - 数据导出/清除功能
  - 关于页面

---

## 技术架构设计

### 目录结构
```
be-slim/
├── app.js                 # 小程序入口文件
├── app.json               # 全局配置
├── app.wxss               # 全局样式
├── sitemap.json           # 站点地图配置
├── pages/
│   ├── index/             # 首页仪表盘
│   │   ├── index.wxml
│   │   ├── index.wxss
│   │   ├── index.js
│   │   └── index.json
│   ├── exercise/          # 运动记录页
│   │   ├── exercise.wxml
│   │   ├── exercise.wxss
│   │   ├── exercise.js
│   │   └── exercise.json
│   ├── diet/              # 饮食记录页
│   │   ├── diet.wxml
│   │   ├── diet.wxss
│   │   ├── diet.js
│   │   └── diet.json
│   ├── history/           # 历史记录页
│   │   ├── history.wxml
│   │   ├── history.wxss
│   │   ├── history.js
│   │   └── history.json
│   ├── stats/             # 统计分析页
│   │   ├── stats.wxml
│   │   ├── stats.wxss
│   │   ├── stats.js
│   │   └── stats.json
│   └── settings/          # 设置页
│       ├── settings.wxml
│       ├── settings.wxss
│       ├── settings.js
│       └── settings.json
├── utils/
│   ├── util.js            # 通用工具函数
│   ├── calc.js            # 热量计算模块
│   └── storage.js         # 数据存储管理
├── data/
│   └── food.js            # 食物数据库
├── components/            # 自定义组件
│   ├── record-card/       # 记录卡片组件
│   └── chart-simple/      # 简易图表组件
└── images/                # 图片资源
```

### 数据存储方案
- 使用 `wx.setStorageSync` / `wx.getStorageSync` 进行本地存储
- 数据结构设计:

```javascript
// 用户设置
{
  weight: 60,                    // 体重(kg)
  dailyCalorieGoal: 2000         // 每日热量目标(kcal)
}

// 运动记录
{
  id: "timestamp_random",
  type: "running",               // 运动类型
  typeName: "跑步",              // 运动类型名称
  duration: 30,                  // 时长(分钟)
  distance: 5,                   // 距离(km)，可选
  calories: 250,                 // 消耗热量(kcal)
  date: "2026-04-08",            // 日期
  createTime: 1744118400000      // 创建时间戳
}

// 饮食记录
{
  id: "timestamp_random",
  name: "米饭",                  // 食物名称
  amount: 200,                   // 份量(g)
  calories: 232,                 // 摄入热量(kcal)
  mealType: "lunch",             // 用餐时段
  mealTypeName: "午餐",           // 用餐时段名称
  date: "2026-04-08",            // 日期
  createTime: 1744118400000      // 创建时间戳
}
```

### 页面导航流程
```
首页(仪表盘)
    ├── [+ 添加运动] → 运动记录页
    ├── [+ 添加饮食] → 饮食记录页
    ├── [查看历史] → 历史记录页
    ├── [统计分析] → 统计分析页
    └── [设置] → 设置页
```

---

## UI/UX 设计规范

### 配色方案
- **主色调**: #07C160 (微信绿色) - 代表健康活力
- **辅助色**: #FF6B6B (摄入/警示色)、#4ECDC4 (消耗/正向色)
- **背景色**: #F5F5F5 (浅灰)
- **文字色**: #333333 (主文字)、#999999 (次要文字)

### 设计原则
- 简洁直观，减少操作步骤
- 大按钮设计，便于手指点击
- 清晰的数据展示，一目了然
- 符合微信小程序设计规范

---

## 实施步骤

### 第一阶段：基础框架搭建
1. 初始化微信小程序项目结构
2. 配置 app.json（页面路由、 tabBar 配置）
3. 创建全局样式文件 app.wxss
4. 实现工具函数模块（util.js、storage.js、calc.js）

### 第二阶段：核心功能开发
5. 实现首页仪表盘（index）
6. 实现运动记录模块（exercise）+ 热量计算逻辑
7. 实现饮食记录模块（diet）+ 内置食物库
8. 实现历史记录列表（history）

### 第三阶段：增强功能
9. 实现统计分析页面（stats）
10. 实现个人设置页面（settings）
11. 创建可复用组件（record-card、chart-simple）

### 第四阶段：优化完善
12. UI细节优化和交互体验提升
13. 边界情况处理和错误处理
14. 测试与调试

---

## 关键技术点说明

### 1. 热量计算算法
使用 MET (Metabolic Equivalent of Task) 值进行估算：
```javascript
const EXERCISE_TYPES = {
  running: { name: '跑步', met: 9.8 },
  walking: { name: '快走', met: 4.3 },
  swimming: { name: '游泳', met: 8.0 },
  cycling: { name: '骑行', met: 7.5 },
  rope_skipping: { name: '跳绳', met: 12.3 },
  yoga: { name: '瑜伽', met: 2.5 }
};

function calculateCalories(exerciseType, durationMinutes, weight) {
  const met = EXERCISE_TYPES[exerciseType].met;
  return Math.round(met * weight * (durationMinutes / 60));
}
```

### 2. 数据持久化策略
- 所有数据通过 wx.storage 同步存储到本地
- 采用日期作为索引，便于按天查询统计
- 定期清理过期数据（可选）

### 3. 日期处理
- 使用 YYYY-MM-DD 格式作为日期键
- 自动获取当前日期，支持手动切换日期查看历史

---

## 预期成果
完成后的小程序将具备：
✅ 完整的运动记录与热量计算功能  
✅ 完整的饮食记录与热量追踪功能  
✅ 直观的数据展示与统计分析  
✅ 简洁美观的用户界面  
✅ 可靠的数据本地存储  

---

## 备注
- 当前版本为 V1.0，聚焦核心功能
- 后续可扩展功能：云端同步、社交分享、AI建议等
- 代码遵循微信小程序官方开发规范

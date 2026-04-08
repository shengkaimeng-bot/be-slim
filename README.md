# be-slim

辅助管理饮食摄入热量，记录运动情况的微信小程序

## 项目结构

```
be-slim/
├── app.js                 # 小程序入口
├── app.json               # 全局配置（页面路由、tabBar）
├── app.wxss               # 全局样式
├── sitemap.json           # 站点地图
├── pages/
│   ├── index/             # 首页仪表盘
│   ├── exercise/          # 运动记录页
│   ├── diet/              # 饮食记录页
│   ├── history/           # 历史记录页
│   ├── stats/             # 统计分析页
│   └── settings/          # 个人设置页
├── utils/
│   ├── util.js            # 通用工具函数
│   ├── storage.js         # 数据存储管理
│   └── calc.js            # 热量计算模块
├── data/
│   └── food.js            # 食物数据库（30种常见食物）
└── images/                # 图片资源目录
```

## 功能特性

### 核心功能
- **首页仪表盘**: 今日热量概览、净热量计算、快捷操作入口
- **运动记录**: 支持10种运动类型，基于MET值自动计算消耗热量
- **饮食记录**: 内置30种常见食物库，支持搜索和快速选择
- **历史记录**: 按日期查看详细记录，支持日期切换
- **统计分析**: 日/周/月热量趋势图表，热门排行统计
- **个人设置**: 体重设置、每日目标设定、数据管理

### 技术亮点
- 本地数据持久化存储 (wx.storage)
- MET值算法精确计算运动消耗
- Canvas原生绘制趋势图表
- 响应式UI设计，适配不同屏幕

## 使用说明

### 环境要求
- 微信开发者工具 v1.06+
- 微信小程序基础库 2.0+

### 运行步骤
1. 使用微信开发者工具导入本项目
2. 在 `images/` 目录添加以下图标文件：
   - `home.png` / `home-active.png` - 首页图标
   - `chart.png` / `chart-active.png` - 统计图标
   - `user.png` / `user-active.png` - 我的图标
   - `exercise-icon.png` - 运动图标
   - `diet-icon.png` - 饮食图标
   - `avatar-default.png` - 默认头像
   - `empty.png` - 空状态图片
3. 点击编译运行即可

### 图标规格建议
- tabBar图标: 81x81px, PNG格式
- 功能图标: 建议尺寸64x64px或128x128px
- 格式: PNG (支持透明通道)

## 数据结构

### 用户设置
```javascript
{
  weight: 60,                    // 体重(kg)
  dailyCalorieGoal: 2000         // 每日热量目标(kcal)
}
```

### 运动记录
```javascript
{
  id: "唯一标识",
  type: "running",              // 运动类型键
  typeName: "跑步",             // 运动类型名称
  duration: 30,                  // 时长(分钟)
  distance: 5,                   // 距离(km)，可选
  calories: 250,                // 消耗热量(kcal)
  date: "2026-04-08",            // 日期
  createTime: 时间戳
}
```

### 饮食记录
```javascript
{
  id: "唯一标识",
  name: "米饭",                 // 食物名称
  category: "主食",             // 分类
  amount: 200,                   // 份量(g)
  calories: 232,                // 摄入热量(kcal)
  mealType: "lunch",             // 用餐时段
  mealTypeName: "午餐",
  date: "2026-04-08",
  createTime: 时间戳
}
```

## 开发说明

### 热量计算算法
使用 MET (Metabolic Equivalent of Task) 值进行估算：
```
消耗热量 = MET值 × 体重(kg) × 运动时间(小时)
```

支持的运动类型及MET值：
| 类型 | 名称 | MET值 |
|------|------|-------|
| running | 跑步 | 9.8 |
| walking | 快走 | 4.3 |
| swimming | 游泳 | 8.0 |
| cycling | 骑行 | 7.5 |
| rope_skipping | 跳绳 | 12.3 |
| yoga | 瑜伽 | 2.5 |
| badminton | 羽毛球 | 7.0 |
| basketball | 篮球 | 8.0 |
| push_up | 俯卧撑 | 8.0 |
| plank | 平板支撑 | 4.0 |

## 版本信息
- 版本号: 1.0.0
- 更新日期: 2026-04-08

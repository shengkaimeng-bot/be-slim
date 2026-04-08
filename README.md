# be-slim 云开发版

辅助管理饮食摄入热量，记录运动情况的微信小程序（云开发版）

## 🆕 V2.0 更新亮点

### 核心升级
- **☁️ 云数据库存储** - 数据安全存储于云端，支持多设备同步
- **🏃 运动类型自定义** - 可添加、编辑、删除自定义运动类型及MET值
- **🍽️ 食物种类管理** - 支持自定义食物库，灵活管理热量数据
- **🔒 用户数据隔离** - 每个用户独立存储，保护隐私安全

---

## 项目结构

```
be-slim/
├── app.js                      # 小程序入口（含云开发初始化）
├── app.json                    # 全局配置（8个页面路由）
├── app.wxss                    # 全局样式
├── project.config.json         # 项目配置（云开发支持）
├── cloudbaserc.json            # 云开发环境配置
├── DATABASE_DESIGN.md          # 数据库设计文档
│
├── cloudfunctions/             # 云函数目录（可扩展）
│   └── README.txt
│
├── pages/
│   ├── index/                  # 首页仪表盘
│   ├── exercise/               # 运动记录页
│   ├── diet/                   # 饮食记录页
│   ├── history/                # 历史记录页
│   ├── stats/                  # 统计分析页
│   ├── settings/               # 个人设置页
│   ├── exercise-types/         # 运动类型管理 ⭐新增
│   └── food-manage/            # 食物类型管理 ⭐新增
│
├── utils/
│   ├── util.js                 # 通用工具函数
│   ├── storage.js              # 云数据库操作层 ⭐重构
│   └── calc.js                 # 热量计算模块
│
├── data/
│   └── food.js                 # 本地默认数据（初始化用）
│
└── images/                     # 图片资源
```

---

## 云数据库设计

### 5个核心集合

| 集合名称 | 用途 | 权限 |
|---------|------|------|
| `exercise_types` | 运动类型定义（系统+自定义） | 全局可读 |
| `food_types` | 食物定义（系统+自定义） | 全局可读 |
| `exercise_records` | 用户运动记录 | 仅本人读写 |
| `diet_records` | 用户饮食记录 | 仅本人读写 |
| `users` | 用户设置信息 | 仅本人读写 |

详细设计请查看 [DATABASE_DESIGN.md](file:///e:/code/be-slim/DATABASE_DESIGN.md)

---

## 功能特性

### 原有功能（已适配云开发）
- ✅ 首页仪表盘 - 今日热量概览、净热量计算
- ✅ 运动记录 - 从云端加载运动类型，自动计算消耗
- ✅ 饮食记录 - 从云端加载食物库，快速选择
- ✅ 历史记录 - 按日期查询云端数据
- ✅ 统计分析 - Canvas绘制趋势图表
- ✅ 个人设置 - 体重、目标设定

### 新增功能 ⭐
- ✅ **运动类型管理**
  - 查看10种默认运动类型
  - 自定义添加新运动类型
  - 设置 MET值（影响热量计算）
  - 编辑和删除自定义类型
  
- ✅ **食物类型管理**
  - 查看30种默认食物
  - 搜索和分类筛选
  - 自定义添加食物
  - 设置热量值、单位、份量
  - 编辑和删除自定义食物

---

## 使用指南

### 环境要求
- 微信开发者工具 v2.0+
- 微信小程序基础库 ≥ 2.2.3
- 已开通**云开发**服务

### 初始化步骤

#### 1. 开通云开发
1. 打开微信开发者工具
2. 点击顶部菜单「云开发」→「开通」
3. 选择或创建云开发环境
4. 记录下**环境ID**

#### 2. 配置项目
```javascript
// app.js 第6行
envId: 'your-env-id'  // 替换为你的环境ID

// project.config.json 第11行
"appid": "your-appid" // 替换为你的AppID
```

#### 3. 创建数据库集合
在云开发控制台 → 数据库中创建以下集合：
- `exercise_types` （运动类型）
- `food_types` （食物类型）
- `exercise_records` （运动记录）
- `diet_records` （饮食记录）

#### 4. 设置权限规则
在数据库权限设置中选择**自定义安全规则**：

```json
// exercise_types / food_types
{
  "read": true,
  "write": "doc.userId == auth.openid || doc.isDefault == false"
}

// exercise_records / diet_records
{
  "read": "doc.userId == auth.openid",
  "write": "doc.userId == auth.openid"
}
```

#### 5. 添加图标资源
在 `images/` 目录放置所需图标（详见 [images/README.txt](file:///e:/code/be-slim/images/README.txt)）

#### 6. 编译运行
点击编译按钮，首次启动会自动初始化默认的10种运动类型和30种食物！

---

## 技术架构说明

### 数据流向
```
用户操作 → 页面组件 → storage.js (异步) → wx.cloud.database() → 云数据库
                                    ↓
                            自动附加 userId + 时间戳
```

### 异步调用模式
```javascript
// V1.0 同步模式（本地存储）
const records = storage.getExerciseRecords(date);

// V2.0 异步模式（云数据库）
const records = await storage.getExerciseRecords(date);
```

### 自动初始化机制
应用首次启动时，`app.js` 会检测并自动填充：
- 10种默认运动类型（跑步、游泳等）
- 30种默认食物（米饭、苹果等）

后续启动不会重复插入。

---

## API 接口说明

### storage.js 导出方法

#### 记录相关（异步）
- `getExerciseRecords(date)` - 获取运动记录
- `saveExerciseRecord(record)` - 保存运动记录
- `deleteExerciseRecord(date, id)` - 删除运动记录
- `getDietRecords(date)` - 获取饮食记录
- `saveDietRecord(record)` - 保存饮食记录
- `deleteDietRecord(date, id)` - 删除饮食记录

#### 类型管理（异步）
- `getExerciseTypes()` - 获取所有运动类型
- `addExerciseType(data)` - 添加运动类型
- `updateExerciseType(id, data)` - 更新运动类型
- `deleteExerciseType(id)` - 删除运动类型
- `getFoodTypes(keyword?)` - 获取食物列表（支持搜索）
- `addFoodType(data)` - 添加食物
- `updateFoodType(id, data)` - 更新食物
- `deleteFoodType(id)` - 删除食物

#### 其他
- `getSettings()` / `saveSettings()` - 用户设置（本地存储）
- `clearAllData()` - 清除所有数据

---

## 与V1.0版本对比

| 特性 | V1.0 本地版 | V2.0 云开发版 |
|------|-------------|---------------|
| 数据存储 | wx.storage 本地 | 云数据库 |
| 多设备同步 | ❌ 不支持 | ✅ 支持 |
| 数据持久性 | 卸载即丢失 | 永久保存 |
| 运动类型 | 固定10种 | 可自定义扩展 |
| 食物库 | 固定30种 | 可自定义扩展 |
| 数据安全性 | 一般 | 高（用户隔离） |
| 离线使用 | ✅ 完全支持 | ⚠️ 需网络 |

---

## 扩展建议

### 可选功能增强
1. **云函数优化** - 将复杂查询移至服务端
2. **数据导出** - 导出为Excel/PDF报告
3. **社交分享** - 分享每日成就到朋友圈
4. **AI健康建议** - 基于数据分析给出建议
5. **数据备份** - 定期导出本地备份

### 性能优化方向
- 添加数据缓存减少请求
- 实现分页加载历史记录
- 使用云函数批量统计计算

---

## 版本信息
- **当前版本**: v2.0.0 (云开发版)
- **更新日期**: 2026-04-08
- **兼容性**: 微信基础库 ≥ 2.2.3
- **依赖**: 云开发服务（免费额度足够个人使用）

---

## 常见问题

**Q: 首次运行提示错误？**  
A: 请确认已开通云开发并正确配置 envId 和 appid

**Q: 数据没有显示？**  
A: 检查数据库集合是否创建，权限规则是否正确

**Q: 如何重置默认数据？**  
A: 在云开发控制台手动清空 exercise_types 和 food_types 集合，重新运行即可

**Q: 免费额度够用？**  
A: 个人使用完全够：读 5万次/日，写 3万次/日，存储 2GB

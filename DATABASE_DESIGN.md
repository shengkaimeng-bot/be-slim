# 云数据库集合设计文档

## 数据库集合概览

be-slim 云开发版使用以下5个集合（Collection）：

| 集合名称 | 用途 | 说明 |
|---------|------|------|
| `exercise_types` | 运动类型管理 | 存储所有运动类型定义（含自定义） |
| `food_types` | 食物类型管理 | 存储所有食物定义（含自定义） |
| `exercise_records` | 运动记录 | 存储用户的每日运动记录 |
| `diet_records` | 饮食记录 | 存用户的每日饮食记录 |
| `users` | 用户信息 | 存储用户设置和偏好 |

---

## 集合详细设计

### 1. exercise_types（运动类型集合）

```javascript
{
  _id: "自动生成",              // 文档ID
  key: "running",               // 唯一标识键
  name: "跑步",                 // 显示名称
  met: 9.8,                     // MET值（代谢当量）
  icon: "🏃",                   // 图标emoji
  isDefault: true,              // 是否为系统默认
  userId: null,                 // 创建者ID（null表示全局）
  createTime: 1744118400000,    // 创建时间戳
  updateTime: 1744118400000     // 更新时间戳
}
```

**权限规则**：
- 所有用户可读取
- 仅管理员可创建/修改默认类型
- 用户可创建自定义类型

**索引**：
- `key`: 唯一索引
- `isDefault`: 普通索引

### 2. food_types（食物类型集合）

```javascript
{
  _id: "自动生成",
  name: "米饭",                 // 食物名称
  category: "主食",             // 分类（主食/水果/肉类等）
  caloriesPer100g: 116,         // 每100g热量(kcal)
  unit: "碗",                   // 默认单位
  defaultAmount: 200,           // 默认份量(克)
  isDefault: true,              // 是否为系统默认
  userId: null,                 // 创建者ID
  createTime: 1744118400000,
  updateTime: 1744118400000
}
```

**分类枚举值**：
- 主食、水果、肉类、蛋类、饮品、蔬菜、豆制品、零食、快餐

**索引**：
- `name`: 普通索引（支持搜索）
- `category`: 普通索引

### 3. exercise_records（运动记录集合）

```javascript
{
  _id: "自动生成",
  type: "running",             // 运动类型键
  typeName: "跑步",            // 运动类型名称
  duration: 30,                 // 时长(分钟)
  distance: 5.2,                // 距离(km)，可选
  calories: 250,                // 消耗热量(kcal)
  date: "2026-04-08",           // 记录日期
  userId: "用户openid",         // 用户标识
  createTime: 1744118400000,
  updateTime: 1744118400000
}
```

**安全规则**：
- 用户只能读写自己的数据
- 使用 `userId` 字段进行数据隔离

**索引**：
- `userId + date`: 复合索引（优化按日期查询）
- `date`: 普通索引
- `createTime`: 普通索引（排序用）

### 4. diet_records（饮食记录集合）

```javascript
{
  _id: "自动生成",
  name: "米饭",                // 食物名称
  category: "主食",            // 食物分类
  amount: 200,                  // 摄入份量(g)
  calories: 232,               // 摄入热量(kcal)
  mealType: "lunch",            // 用餐时段键
  mealTypeName: "午餐",         // 用餐时段名称
  date: "2026-04-08",
  userId: "用户openid",
  createTime: 1744118400000,
  updateTime: 1744118400000
}
```

**用餐时段枚举**：
- breakfast (早餐)、lunch (午餐)、dinner (晚餐)、snack (加餐)

**索引**：
- `userId + date`: 复合索引
- `date`: 普通索引

### 5. users（用户信息集合）

```javascript
{
  _id: "自动生成",
  openid: "用户openid",        // 微信openid（唯一）
  weight: 60,                  // 体重(kg)
  dailyCalorieGoal: 2000,       // 每日热量目标(kcal)
  nickname: "健康达人",        // 昵称
  avatarUrl: "",               // 头像URL
  lastLoginTime: 1744118400000,
  createTime: 1744118400000,
  updateTime: 1744118400000
}
```

**索引**：
- `openid`: 唯一索引

---

## 数据关系图

```
users (1) ─────< (N) exercise_records
   │
   └───────────< (N) diet_records

exercise_types (全局共享) ──> exercise_records.type
food_types (全局共享) ─────> diet_records.name
```

---

## 数据库安全规则配置

在微信开发者工具 → 云开发控制台 → 数据库 → 权限设置中配置：

### exercise_types / food_types
```json
{
  "read": true,
  "write": "doc.userId == auth.openid || doc.isDefault == false"
}
```

### exercise_records / diet_records
```json
{
  "read": "doc.userId == auth.openid",
  "write": "doc.userId == auth.openid"
}
```

### users
```json
{
  "read": "doc.openid == auth.openid",
  "write": "doc.openid == auth.openid"
}
```

---

## 初始化流程

应用首次启动时，app.js 会自动检测并初始化默认数据：

1. 检查 `exercise_types` 集合是否为空
   - 为空则插入10种默认运动类型
2. 检查 `food_types` 集合是否为空
   - 为空则插入30种默认食物类型

---

## 版本信息
- 设计版本: v2.0
- 更新日期: 2026-04-08
- 兼容性: 微信基础库 ≥ 2.2.3

# 📚 To Study — 考研学习待办

一款专为考研党打造的学习任务管理工具，帮助你高效规划每日学习计划、追踪学习进度、定时提醒不落下。

## ✨ 功能特性

### 📋 任务管理
- 创建、编辑、删除学习任务
- 支持 **优先级** 标记（高 / 中 / 低）
- 支持 **循环任务**：每天 / 工作日 / 每周，自动生成未来 30 天实例
- 任务备注，记录学习要点

### 📐 四大考研科目
预置考研核心科目，开箱即用：

| 科目 | 颜色 |
|------|------|
| 政治 | 🔴 红色 |
| 英语 | 🔵 蓝色 |
| 数学 | 🟢 绿色 |
| 专业课 | 🟠 橙色 |

支持自定义添加科目，选择 12 种颜色之一。

### ⏰ 提醒系统
- 为每个任务添加多个提醒时间
- 快速选择预设时间（07:00 / 08:00 / 12:00 / 14:00 / 18:00 / 21:00）
- 提醒弹窗支持：**完成** / **10 分钟后提醒** / **关闭**
- 可配置提醒检测频率（15s / 30s / 60s / 2min）

### 📊 进度统计
- **完成率环形图**：动画 SVG 展示当日完成百分比
- **连续打卡天数**：🔥 保持学习惯性
- **每周柱状图**：一周七天完成任务数对比
- **分科目进度**：各科目学习完成情况一目了然

### 🏠 今日视图
- 日期导航，左右切换查看
- 今日任务进度概览
- **逾期任务检测**：自动发现未完成的历史任务，一键移至今天

### 🔍 任务筛选
- 按状态筛选：全部 / 待完成 / 已完成
- 按科目筛选：点击科目标签快速过滤
- 按日期分组展示

## 🛠 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Expo SDK 56 + React Native 0.85 |
| 导航 | React Navigation 7（底部标签 + 堆栈） |
| 状态管理 | Zustand 5 |
| 数据库 | expo-sqlite（本地 SQLite） |
| UI 组件 | React Native Paper 5（Material Design） |
| 图表 | react-native-chart-kit + react-native-svg |
| 动画 | react-native-reanimated 4 |
| 触觉反馈 | expo-haptics |

## 📦 项目结构

```
mobile/
├── App.js                    # 根组件：数据库初始化、导航、全局提醒弹窗
├── src/
│   ├── components/           # 可复用 UI 组件
│   │   ├── ProgressRing.js   # 动画环形进度图
│   │   ├── ReminderPopup.js  # 全局提醒弹窗
│   │   ├── TaskCard.js       # 任务卡片
│   │   ├── TaskFilterBar.js  # 筛选栏
│   │   └── WeeklyChart.js    # 每周柱状图
│   ├── screens/              # 页面
│   │   ├── HomeScreen.js     # 今日视图
│   │   ├── TaskListScreen.js # 全部任务
│   │   ├── TaskFormScreen.js # 创建/编辑任务
│   │   ├── ProgressScreen.js # 进度统计
│   │   ├── SettingsScreen.js # 设置
│   │   └── SubjectScreen.js  # 科目管理
│   ├── store/                # Zustand 状态管理
│   ├── database/             # SQLite 初始化 & 种子数据
│   ├── hooks/                # 自定义 Hooks
│   ├── constants/            # 颜色 & 配置常量
│   └── utils/                # 日期格式化 & 工具函数
└── assets/                   # 图标、启动屏
```

## 🚀 快速开始

### 环境要求
- Node.js >= 18
- npm 或 yarn
- Expo Go App（真机调试）或 Android/iOS 模拟器

### 安装与运行

```bash
# 克隆仓库
git clone https://github.com/Permanent-sun/To_Study.git
cd To_Study/mobile

# 安装依赖
npm install

# 启动开发服务器
npm start

# 或直接指定平台
npm run android
npm run ios
npm run web
```

### 构建安装包

项目已配置 EAS Build，支持三种构建模式：

```bash
# 开发版
eas build --profile development

# 预览版
eas build --profile preview

# 生产版
eas build --profile production
```

## 📱 截图

> 欢迎补充 App 截图

## 📄 License

MIT

---

> 💡 一款专注学习的任务管理工具，帮助你高效规划每日学习计划，追踪学习进度。

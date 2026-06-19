# K12智学系统 视觉与页面风格指南 (System Style Guide)

本系统的界面设计以**用户角色与场景**为核心，划分为三大独立视觉体系：**学生端（极致护眼与心流保护）**、**登录注册（品牌专属风格）**、**家长/管理端（专业权威蓝色调）**。所有页面的代码开发与迭代必须严格遵守本指南。

---

## 一、 色彩系统 (Color System)

系统统一使用 Tailwind CSS 进行样式修饰。以下为配置在 `@theme` 或 `src/index.css` 中的核心颜色变量：

### 1. 学生端：极致护眼体系 (Eye-Care Theme)
专为常时间屏幕学习设计的低饱和度、柔和温润色调，具有极低的视疲劳度。

| 变量名 | 色值(Hex) | 建议应用场景 |
| :--- | :--- | :--- |
| `bg-eye-bg-primary` | `#F5F0E8` | 页面主背景（温馨护眼米黄色） |
| `bg-eye-bg-secondary` | `#E8EDE4` | 辅背景、边框、淡绿调分割线、次级按钮背景 |
| `bg-eye-bg-tertiary` | `#E4EBF0` | 弱浅蓝色调辅助背景（冷暖平衡） |
| `bg-eye-bg-night` | `#F0E6D3` | 暗夜/黄昏护眼温和背景变体 |
| `text-eye-text-primary` | `#333333` | 配合米黄背景的高对比度深灰主文字与 LaTeX 公式 |
| `text-eye-text-secondary`| `#666666` | 次要描述、元数据、折叠文字 |
| `text-eye-text-muted` | `#999999` | 禁用状态、小标签、占位文本 |
| `eye-accent-primary` | `#B0C4DE` | 关键激活态、主行动按钮（低饱和度静谧蓝灰色） |
| `eye-accent-hover` | `#9BB5D4` | 主行动按钮悬停或点击激活状态 |

#### 学生端状态背景色
*   **成功 (Success)：** `bg-eye-state-success` (`#E8F5E9`) - 作业正确、通关奖励、金牌勋章背景
*   **警告 (Warning)：** `bg-eye-state-warning` (`#FFF8E1`) - 答题提示、倒计时、考试提醒背景
*   **错误 (Error)：** `bg-eye-state-error` (`#FFEBEE`) - 错题记录、答案判错、异常通知背景
*   **信息 (Info)：** `bg-eye-state-info` (`#E3F2FD`) - 知识卡讨论引导、小Tips背景

### 2. 登录与注册：品牌专属体系 (Brand Theme)
凸显产品的教育活力与暖意，不限用护眼色。

| 变量名 | 色值(Hex) | 应用场景 |
| :--- | :--- | :--- |
| `brand-primary` | `#FF6B35` | 登录、注册、品牌Logo、核心召唤按钮（活力暖橙色） |
| `brand-hover` | `#E85B28` | 暖橙色按钮的 Hover 状态 |

### 3. 家长与管理端：专业管理体系 (Professional Parent Theme)
彰显系统的权威性、数据透明性与高效决策感知。

| 变量名 | 色值(Hex) | 应用场景 |
| :--- | :--- | :--- |
| `parent-primary` | `#2563EB` | 家长看板主打色、数据图表点缀色（专业深蓝色） |
| `parent-hover` | `#1D4ED8` | 按钮 Hover 态、焦点态 |
| `parent-bg` | `#F8FAFC` | 指标卡主背景、报表辅色 |

---

## 二、 页面布局与视觉规范 (Layout & Visual Standards)

### 1. 学生端：极简护眼与静谧心流 (Protect Learning Flow)
*   **页面背景：** 必须使用 `bg-eye-bg-primary` 铺满屏幕，绝不接受纯白（`#FFFFFF`）或刺眼的亮灰色。
*   **微排版 (Micro-Typography)：**
    *   正文必须设置高行距 `line-height: 1.8`，字间距略宽 `letter-spacing: 0.05em`。
    *   文字大小要比常规大一号，优先使用 `text-base` 替代小字，长段文字禁止使用高对比度的红蓝刺眼标识。
*   **护眼卡片 (`EyeCard`) 的规范使用：**
    *   所有的教材卡片和习题展示必须使用专门的卡片容器 `EyeCard`（卡片背景色应为柔和淡米白 `#FDFCF8`，边框色为微淡绿 `#E8EDE4`，以柔化色彩边缘过渡）。
    *   卡片圆角统一使用 `rounded-eye` (12px)。
*   **无打扰动效 (No-Distraction Animation)：**
    *   **严格禁令：** 绝对禁止使用呼吸灯、闪烁红点、强烈的屏幕晃动、震动或者是无必要的飞入过渡。
    *   仅允许使用时长为 `300ms` / 采用 `ease-out` 的平滑颜色浅入浅出渐变 (`transition-colors duration-300 ease-out`)。
*   **公式与 LaTeX 渲染：**
    *   数学公式及 LaTeX 渲染结果的文本颜色必须绑定为 `--color-eye-text-primary` (`#333333`，即 `.katex` 类绑定的样式)，禁止出现刺眼的黑色或彩色。

### 2. 登录注册页面：活力暖橙 (Energetic Brand Page)
*   **视觉情绪：** 温暖、向上、专业、简洁。
*   **背景色选择：** 可以采用柔和的橘红淡底色或白色。
*   **界面组件：** 圆角与学生端对齐，但视觉对比度可以适当提高，突出开始学习时的兴奋感。

### 3. 家长端页面：数据可视化看板 (Professional Blue Dashboard)
*   **视觉情绪：** 高效、严谨、放心、全面。
*   **布局架构：** 推荐经典的顶部导航和卡片化网格（Grid）布局，信息密度高，但不显凌乱。
*   **图表设计：**
    *   涉及错题走势、薄弱学情图、做题正确率等曲线时，使用 professional blue 搭配柔和蓝灰作为配色。
    *   图表工具库统一使用 `recharts` 或是 `d3`。

---

## 三、 组件化原子类目 (Atomic Component Standards)

### 1. 按钮 (`EyeButton`)
提供三种样式层级：
*   **Primary 按钮：** 低饱和度蓝灰色背景 (`bg-eye-accent-primary`)，白字。用于“下一页”、“开始练习”、“完成”、“提交”。
*   **Secondary 按钮：** 极淡绿背景 (`bg-eye-bg-secondary`)，主文本字。用于“不理解/讨论”、“上一步”、“重做”。
*   **Ghost 按钮：** 无背景。用于“查看提示”、“历史记录”。

### 2. 卡片 (`EyeCard`)
提供三种阴影层级：
*   **None：** 适合排版密集、多卡片并排场景，仅使用微淡绿边框 (`border-eye-bg-secondary`)。
*   **Low (默认值)：** 单个知识卡片或讨论消息气泡。
*   **Medium：** 弹窗或核心教材卡片聚焦状态。

---

## 四、 开发红线 (Developer Redlines)

1.  **禁止无约束自定义颜色：** 所有 UI 开发中禁止直接拼写 `bg-blue-600`、`bg-red-500` 等明亮刺激的预置色给学生端页面，必须转化为对应的护眼变量。
2.  **单页面限制：** 遵守 `1500行` 单文件大小上限，多用组件拆分以降低代码复杂度。
3.  **禁止在学生端使用繁杂的交互动画：** “让学生在无声、干净的米色墨水平板上学习”是最高产品美学。

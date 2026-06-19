# 自定义组件库 (Custom Components List)

本系统使用自定义构建的基础组件库。为了保证全系统视觉与交互的一致性以及减少代码冗余，所有的页面开发与功能迭代必须优先复用本列表中的组件。

如果现有的组件无法满足需求，允许新增组件。新增组件后，**必须**在此文件中补充组件描述、参数以及使用方法。

---

## 原子组件 (Atoms)

### 1. `EyeButton` (护眼系统按钮)
**路径:** `src/components/atoms/EyeButton.tsx`

系统核心的交互按钮，严格遵循极致护眼（Eye-Care）色彩规范设计。

**参数 (Props):**
继承所有原生 `<button>` 的 HTML 属性（`React.ButtonHTMLAttributes<HTMLButtonElement>`），并添加以下自定义属性：
- `variant` (可选): ` 'primary' | 'secondary' | 'ghost' `，默认为 `'primary'`。
  - `primary`: 低饱和度蓝灰色主按钮，用于核心转化或提交（如下一步、提交、完成）。
  - `secondary`: 基地背景微淡色辅助按钮，用于次要交互（如上一步、讨论、重做）。
  - `ghost`: 透明底色按钮，用于无需强聚焦的操作（如历史记录、查看提示）。
- `className` (可选): `string`，支持自定义 Tailwind 类来覆盖或增强默认样式。

**使用示例:**
```tsx
import EyeButton from '@/components/atoms/EyeButton';

<EyeButton variant="primary" onClick={handleSubmit}>
  下一步
</EyeButton>

<EyeButton variant="secondary" className="mr-2">
  重新练习
</EyeButton>
```

### 2. `EyeCard` (护眼卡片容器)
**路径:** `src/components/atoms/EyeCard.tsx`

基于护眼规范调谐的通用容器组件，包裹所有的知识点、题目或练习报告。内置护眼米色背景以及平滑淡绿边框与阴影组合。

**参数 (Props):**
继承所有原生 `<div>` 的 HTML 属性（`React.HTMLAttributes<HTMLDivElement>`），并添加以下自定义属性：
- `elevation` (可选): ` 'none' | 'low' | 'medium' `，默认为 `'low'`。
  - `none`: 无阴影，一般只保留纯护眼微边框（适合列表态、紧密或多卡片并排排版场景）。
  - `low`: 核心的浅灰/淡绿护眼投射阴影（建议用于普通题目展示、核心知识模块）。
  - `medium`: 有更明显漂浮感的主题阴影（适合用于弹层容器卡片、核心聚焦状态卡片）。
- `className` (可选): `string`。

**使用示例:**
```tsx
import EyeCard from '@/components/atoms/EyeCard';

<EyeCard elevation="low" className="p-6 h-full flex flex-col">
  <h2 className="text-xl font-bold mb-4">第一章 基础概念</h2>
  <div className="text-eye-text-secondary">内容区块...</div>
</EyeCard>
```

---

## 鉴权与路由组件 (Auth & Routing)

### 3. `ProtectedRoute` (权限路由封装)
**路径:** `src/components/auth/ProtectedRoute.tsx`

保护私有页面的路由系统组件库。依据用户的登录状态以及角色 `Role` 进行拦截并重定向到安全的位置。

**参数 (Props):**
- `allowedRoles`: `Role[]`，允许访问该路由的角色数组，例如 `['student']` 或 `['parent', 'admin']`。

**使用示例:**
```tsx
import ProtectedRoute from '@/components/auth/ProtectedRoute';

<Route element={<ProtectedRoute allowedRoles={['student']} />}>
  <Route path="learn" element={<KnowledgeViewer />} />
</Route>
```

---

## 布局组件 (Layouts)

系统主要包含三个顶层路由布局容器 (`<Outlet />`)。不同角色拥有相互隔离的工作流和视觉。

### 4. `StudentLayout` (学生端基础布局)
**路径:** `src/components/layouts/StudentLayout.tsx`
具有极简化且无干扰的学习心流布局导航。它包含了左侧固定当天的学习任务流以及右侧的纯净居中主面板区。无任何能分散注意力的选项卡入口。

### 5. `ParentLayout` (家长端基础布局)
**路径:** `src/components/layouts/ParentLayout.tsx`
具有专业感与威严感的蓝调后台布局。它顶部侧边提供家长查看学情数据的核心导航，风格严肃、透明、高效。

### 6. `AdminLayout` (管理端基础布局)
**路径:** `src/components/layouts/AdminLayout.tsx`
多级专业管理后台布局。提供了如学校数据统计、注册管理等行政视角的标准边栏。

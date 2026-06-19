# K12智学系统 · 生产环境与容器化部署手册

本手册专门为 **K12智学系统** Web 应用提供生产环境的构建、容器化打包和服务器部署指导。整个系统采用以用户心流、极简护眼为核心的现代 Web 开发范式，是一个基于 **React 19 + Vite 6 + Tailwind CSS 4** 构建的高性能单页面应用（SPA）。

---

## 目录
1. [系统概述与技术架构](#1-系统概述与技术架构)
2. [本地编译与构建流程](#2-本地编译与构建流程)
3. [Nginx 静态服务器部署（生产环境推荐）](#3-nginx-静态服务器部署生产环境推荐)
4. [Node.js 轻量级服务托管（本地测试与敏捷部署）](#4-nodejs-轻量级服务托管本地测试与敏捷部署)
5. [一键多环境智能部署控制脚本（终端首选）](#5-一键多环境智能部署控制脚本终端首选)
6. [Docker 容器化多阶段部署](#6-docker-容器化多阶段部署)
7. [云端免运维部署（Cloud Run）](#7-云端免运维部署cloud-run)
8. [环境变量与秘钥安全规范](#8-环境变量与秘钥安全规范)
9. [生产运维与故障排查（FAQ）](#9-生产运维与故障排查faq)

---

## 1. 系统概述与技术架构

K12智学系统采用双轨制学习架构（主线关卡+辅线AI求助），前端以单页面应用（SPA）形式存在，编译出的所有文件均为静态网页文件（HTML、JS、CSS、图片等），可以托管于任何标准静态文件服务器或 CDN 上。

### 核心技术栈
*   **前端框架**：React 19 (Functional Components & Hooks)
*   **构建工具**：Vite 6 + `@tailwindcss/vite` (高效、零 HMR 冗余)
*   **样式方案**：Tailwind CSS v4 (基于 `@import "tailwindcss";` 原生主题机制)
*   **状态管理**：Zustand v5 (支持高度定制的离线断点续学与错题暂存引擎)
*   **数学渲染**：KaTeX + React Markdown (用于极速且清晰展现公式)
*   **图表工具**：Recharts / D3 (用于家长监控端专业权威灰色调数据大屏)
*   **路由控制**：React Router DOM v7 (包含权限守卫拦截机制)

---

## 2. 本地编译与构建流程

在代码准备进入正式生产环境部署前，必须在本地或 CI/CD 流水中执行完整的打包编译。

### 2.1 安装前置依赖环境
*   **Node.js**：推荐使用 **Node.js LTS**（如 **v18.x** 或 **v20.x**）。
*   **包管理工具**：推荐使用随 Node 安装的 **npm v9.x+** 或 **pnpm**。

### 2.2 构建步骤
在项目根目录依次执行以下命令：

```bash
# 1. 安装项目依赖
npm install

# 2. 执行静态类型检查与语法检查
npm run lint

# 3. 清理历史遗留构建缓存（可选）
npm run clean

# 4. 编译生产静态制品
npm run build
```

### 2.3 构建输出分析
编译完成后，项目根目录会生成一个 `/dist` 目录。该目录是唯一的部署介质：
*   所有 JS/CSS 文件都会被压缩、混淆，并带有独特的散列 Hash 标记（用于生产防浏览器强缓存）。
*   `index.html` 位于根部，作为唯一的网关入口页面。

---

## 3. Nginx 静态服务器部署（生产环境推荐）

将打包生成的 `/dist` 目录通过 Nginx 进行托管，是最高效、最节省资源的生产部署方式。

### 3.1 为什么 SPA 部署需要特殊微调？
在单页面应用（SPA）中，所有的页面切换（如 `/student/learn`、`/parent/dashboard`）都是由前端 React Router 模拟控制的。如果用户在浏览器中**直接刷新**子路由，静态服务器（如默认的 Nginx）会因为找不到对应的物理目录而报 **404 错误**。
因此，必须在 Nginx 配置文件中加上对所有未命中静态资源请求的 **重写/回退规则**，强制返回 `index.html`。

### 3.2 标准生产环境 nginx.conf 推荐配置
请创建一个名为 `nginx.conf` 的白盒配置文件，或者将以下内容合并进你的 Nginx 虚拟主机配置中：

```nginx
server {
    listen       80;
    server_name  localhost;

    # 1. 静态构建制品存放目录
    root   /usr/share/nginx/html;
    index  index.html index.htm;

    # 2. 开启高性能 Gzip 压缩，减少网络开销
    gzip on;
    gzip_min_length 1k;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript application/x-javascript text/xml application/xml application/xml+rss text/javascript;
    gzip_vary on;

    # 3. 拦截处理客户端 SPA 内部跳转刷新
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 4. 对带有 md5/hash 后缀的静态资源进行强缓存（一年）
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|otf)$ {
        expires 1y;
        add_header Cache-Control "public, no-transform";
    }

    # 5. 错误页面跳转配置
    error_page   500 502 503 504  /50x.html;
    location = /50x.html {
        root   /usr/share/nginx/html;
    }
}
```

---

## 4. Node.js 轻量级服务托管（本地测试与敏捷部署）

对于本地联调测试，或在没有 Nginx 的纯 Node.js 服务环境中，可以使用 Node.js 快速拉起静态文件服务。

由于本系统是单页面应用（SPA），前端路由（React Router）刷新时需要支持 **Fallback/重写机制** 回退到 `index.html`。以下是两种在 Node.js 中非常极简且好用的运行方案：

### 4.1 方案 A：使用行业级的 `serve` 命令行工具（最快，适合本地测试）

Node.js 官方推荐使用的 `serve` 可以自动处理静态文件和 SPA 的路由 fallback 机制：

```bash
# 1. 本地全局或免安装运行静态托管
# -s 参数代表 "Single Page Application"，它会自动重写 404 URL 到 index.html
# -p 参数指定运行端口（例如 3000 端口）
npx serve -s dist -p 3000
```

*如果你运行在受限环境，推荐将该命令写进 `package.json` 便于一键拉起：*
```json
"scripts": {
  "serve": "serve -s dist -p 3000"
}
```
*然后直接执行 `npm run serve`。*

### 4.2 方案 B：使用轻量级 `express` 脚本常驻运行（高定制型，支持后续对接真实接口）

如果你打算定制本地静态服务，并在相同的 Node.js 进程中直接代理、扩充或开发 API 接口，推荐直接使用极简的 **Express** 代码：

1. 安装 Express（若尚未安装）：
   ```bash
   npm install express
   ```

2. 在项目根目录下，创建一个服务启动脚本 `server-prod.js`：
   ```javascript
   // server-prod.js
   const express = require('express');
   const path = require('path');
   const app = express();
   const PORT = process.env.PORT || 3000;

   // 1. 静态分发打包后的制品文件夹
   const distPath = path.join(__dirname, 'dist');
   app.use(express.static(distPath));

   // 备注：如果后续有 Node.js API 接口，可以放在静态路由之上：
   // app.get('/api/v1/some-endpoint', (req, res) => res.json({ ok: true }));

   // 2. SPA 回退逻辑：全通配转发至 index.html
   app.get('*', (req, res) => {
       res.sendFile(path.join(distPath, 'index.html'));
   });

   app.listen(PORT, '0.0.0.0', () => {
       console.log(`K12智学系统 · 本地 Node.js 生产环境服务已拉起:`);
       console.log(`- 访问地址: http://localhost:${PORT}`);
       console.log(`- SPA 路由 Fallback 已激活，双击刷新不会 404`);
   });
   ```

3. 本地测试或直接部署：
   ```bash
   # 首先编译打包
   npm run build

   # 运行 Node.js 静态托管服务
   node server-prod.js
   ```

---

## 5. 一键多环境智能部署控制脚本（终端首选）

项目提供了一个名为 `deploy.sh` 的全量程 Shell 脚本。它是一套一站式本地化开发、部署、检查、排障的瑞士军刀命令集，支持在 Node.js、Nginx 以及 Docker 部署轨道的无缝平滑切换。

### 5.1 获取并授权运行目录
在根目录下为该脚本当即取得执行权限：
```bash
chmod +x deploy.sh
```

### 5.2 核心指令集描述
在终端里运行 `./deploy.sh [命令]`，支持以下功能块：

1. **`./deploy.sh check` （基础检查）**
   * 用于预检环境。能敏捷扫描当前操作系统中是否配好 node / docker / nginx 指令，并且会探测本地 3000 端口占用，规避后续因端口冲突引发部署僵死。
2. **`./deploy.sh node` （Node.js 一键拉起）**
   * 自动安装本地完整 npm 依赖包并构建生产。之后提供交互选择，帮助用户自动用极简 Express 代码包或行业级 `serve` 网关开启 4000/3000 转发。
3. **`./deploy.sh docker` （Docker 自动常驻容器部署）**
   * 如果当前环境没有 `Dockerfile` 或宿主 `nginx.conf` 临时模板，脚本会自动补偿修复它们，自动进行 Docker 编译并在本地将应用包装至容器，向外部派发 3000 端口。
4. **`./deploy.sh nginx` （原生 Nginx 物理复制发布）**
   * 引导输入 Nginx 的物理静态托管根目录（如 `/var/www/html`），自动构筑生产制品并无损覆盖分发。
5. **`./deploy.sh debug` （生产线上与离线系统综合诊断）**
   * 安全与合规性的审计员。支持审查是否存在将关键 AI 密钥泄露给客户端的前端语法风险（拦截含有 `VITE_GEMINI` 取值），同时审查核心文件的存在状况，和当前 Docker 常驻状态。

---

## 6. Docker 容器化多阶段部署

采用 Docker 进行容器化能最大程度保障多环境部署时的平台一致性。为了兼顾**编译期依赖充沛**与**生产期极致轻盈**的要求，我们使用**双阶段编译构建（Multi-Stage Build）**。

### 6.1 在根目录下创建 `Dockerfile`

```dockerfile
# ==========================================
# 阶段一：构建编译阶段 (Builder Stage)
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

# 复制依赖声明，优先安装以利用 Docker 缓存层
COPY package*.json ./
RUN npm ci

# 复制完整源码并执行编译
COPY . .
RUN npm run build

# ==========================================
# 阶段二：生产运行阶段 (Runner Stage)
# ==========================================
FROM nginx:1.25-alpine

# 将第一阶段生产的最终制品 dist 复制至 nginx 物理展示区
COPY --from=builder /app/dist /usr/share/nginx/html

# 覆盖 Nginx 官方配置文件，支持客户端 SPA 路由重写
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露 80 端口（系统反向代理可接入此端口）
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### 6.2 编写容器过滤文件 `.dockerignore`
为避免在构建时将庞大的本地 `node_modules` 文件夹、配置文件或打包产物发送给 Docker 守护引擎，导致传输文件过大，请确认根目录下存在 `.dockerignore`，内容如下：

```text
node_modules
dist
.git
.env
.env.local
DEPLOYMENT.md
README.md
```

### 6.3 编译与运行 Docker 容器命令

```bash
# 1. 编译 Docker 镜像（指定一个专业优雅的 Tag）
docker build -t k12-zhixue-system:latest .

# 2. 运行容器（将容器的 80 端口投射到本地服务器的 3000 端口）
docker run -d --name k12-app -p 3000:80 k12-zhixue-system:latest
```

### 6.4 Docker Compose 快速编排服务配置
如果在服务器上运行，可以配合以下 `docker-compose.yml` 文件配合自动拉起：

```yaml
version: '3.8'

services:
  k12-system:
    image: k12-zhixue-system:latest
    build:
      context: .
      dockerfile: Dockerfile
    container_name: k12-zhixue-app
    ports:
      - "3000:80"
    restart: always
```

在同级目录下执行命令，即可开启高内聚、易伸缩的常驻服务：
```bash
docker-compose up -d
```

---

## 7. 云端免运维部署（Cloud Run）

K12智学系统已原生适配基于 Docker 容器的 Google Cloud Run Serverless 免运维架构。如果要把更新发布到本平台（如 `https://ais-dev-...`），其构建管道会执行类似如下命令：

```bash
# 1. 使用 Google Cloud Build 构建打包镜像
gcloud builds submit --tag gcr.io/[PROJECT_ID]/k12-zhixue-system:latest

# 2. 将镜像部署至 Cloud Run
gcloud run deploy k12-zhixue-system \
  --image gcr.io/[PROJECT_ID]/k12-zhixue-system:latest \
  --platform managed \
  --region asia-east1 \
  --allow-unauthenticated
```
通过本条方案，系统会自动分发服务至由 Google 管理的超高速节点，并利用 nginx 代理层将流量路由至相应的 3000 或 80 端口。

---

## 8. 环境变量与秘钥安全规范

因智学系统内集成了高启发性的苏格拉底式 AI 会话引擎（后续可在 `server.ts` 中接入真实的大模型服务），在部署时需要特别注意**秘钥数据的保密性**。

### 8.1 前端环境配置说明
Vite 内置的变量机制区分了 **客户端环境变量** 与 **运行期私密变量**：
1.  **客户端可见变量（前缀 `VITE_`）**：在业务逻辑中，所有带 `VITE_` 前缀的变量（如 `VITE_API_BASE_URL`）在打包时会被硬编码注入到 JS 包中。**不要将任何真实的私有秘钥（如 Gemini API 密钥、数据库账密）定义于带有 `VITE_` 前缀的变量中**。
2.  **配置方式**：在生产部署时，可在系统部署环境根目录放置 `.env.production`，用来设置服务请求基准地址：
    ```env
    VITE_API_BASE_URL=https://api.yourdomain.com/v1
    ```

### 8.2 大模型/第三方 API 秘钥（如 `GEMINI_API_KEY`）高保密建议
*   **绝对红线**：严禁在前端静态工程里硬编码及直接请求大模型 SDK。
*   **企业级规范**：应当建立专有的中转 API 服务（Gateway Router），在服务器端（如本项目的 Full-stack Node 或 Express 中）使用本地静态注入 `process.env.GEMINI_API_KEY`，前端仅请求由服务器暴露出来的 `/api/socratic/chat` 代理接口。以此彻底隐藏 API 秘钥，保障企业配额不被恶意盗刷。

---

## 9. 生产运维与故障排查（FAQ）

在实际服务器或云端部署后，可能会遇到以下特异性现象，均可通过本部分的诊断修复：

### Q1：点击或刷新 `/student/learn`、`/parent/dashboard` 出现 Nginx 404
*   **原因**：Nginx 在相应物理路径下没找到任何匹配的文件夹，并且缺失 SPA 重定向规则。
*   **解决**：检查 `nginx.conf`，确保在 `location /` 配置块中包含 `try_files $uri $uri/ /index.html;` 条目。修改完别忘了运行 `nginx -s reload`。

### Q2：为什么用手机浏览器访问页面，会出现一个白屏遮罩和文字拦截？
*   **原因**：这并非部署故障。根据系统的最高设计宪法 `/UX_UI_DESIGN_DOC.md` 第二条，**为硬性保护学生眼睛、保障最佳的心流学习体验**，系统故意编写了硬性设备阈值拦截器。
*   **解决**：本系统不支持手机设备访问。如果测试或运维人员需要进行部署验证，请开启浏览器 DevTools 控制台，模拟成 **PC 浏览器** 或 **大尺寸平板（如 iPad Pro / Width >= 1024px）** 进行使用。

### Q3：为什么无法将配置和用户的学习关卡进度保存，一关闭浏览器或清除缓存后通关状态就重置了？
*   **原因**：当前的快速体验版本为了维持高性能和无阻碍测试，采用了离线高内聚的数据处理引擎（基于 Zustand 内存状态和 localStorage 轻型序列化）。
*   **生产演进建议**：若项目进入常态生产环境，建议：
    1.  部署一个轻量级数据库（如 Firebase Firestore 或是 PostgreSQL 云数据库）。
    2.  设计用户登录验证体系，在 Zustand Store 中的 Action 中集成后端持久化 API（如 `saveUserProgress(state)`）。
    3.  通过 JWT Token 把学习中断的“断点坐标”实时存入数据库中，完美支持多设备跨屏幕的断点续学。

### Q4：LaTeX 数学公式中的 KaTeX 字体和符号显示混乱或缺失样式？
*   **原因**：KaTeX 渲染需要配套对应的 CSS 样式表加载（包括一些 WebFonts）。如果服务器拦截了外部资源，或者生产环境打包排除了特定静态文件夹，会导致公式由于无样式显示为一长串无义乱码。
*   **解决**：确保客户端能够正常请求网络，或者在编译流中检查 `index.css` (引用了 KaTeX 原生 CSS 加载) 是否打包正确。如果离线环境部署，需确保在 static folders 下放全了对应的 `.woff2` 等字体资源文件。

---

本手册由智学系统核心设计架构师及运维工程团队倾心整理。遵循极简、极致护眼和心流守护设计。本手册已作为核心介质写入本应用生产目录。如有功能拓展或数据库层并入，请相应修改此手册的第三和第五章。

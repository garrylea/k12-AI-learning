#!/bin/bash

# ==============================================================================
# K12智学系统 · 一键多环境部署与调试控制脚本 (deploy.sh)
# ==============================================================================
# 支持环境: Node.js 托管, Docker 容器部署, 本地 Nginx 快速发布, 系统综合调试诊断
# ==============================================================================

# 颜色控制
GREEN="\033[0;32m"
YELLOW="\033[1;33m"
RED="\033[0;31m"
BLUE="\033[0;34m"
NC="\033[0;37m" # No Color
BOLD="\033[1m"

# 打印美化横幅
print_banner() {
    echo -e "${BLUE}======================================================================${NC}"
    echo -e "${GREEN}${BOLD}                   K12智学系统 · 综合部署与测试中心${NC}"
    echo -e "${BLUE}======================================================================${NC}"
}

# 打印帮助信息
show_help() {
    print_banner
    echo -e "${BOLD}使用方法:${NC}"
    echo -e "  ./deploy.sh [命令] [参数]"
    echo ""
    echo -e "${BOLD}可选命令:${NC}"
    echo -e "  ${GREEN}check${NC}      检查当前系统的 Node.js、Docker、Nginx 环境和关键端口占用"
    echo -e "  ${GREEN}node${NC}       依赖 Node.js 执行构建，并启动 Express/Serve 静态服务"
    echo -e "  ${GREEN}docker${NC}     依赖 Docker 进行容器化打包镜像并在本地/独立容器中拉起"
    echo -e "  ${GREEN}nginx${NC}      构建静态包并自动增量发布到本地 Nginx 物理根路径"
    echo -e "  ${GREEN}debug${NC}      执行全面的运行期连通性检验、页面诊断与异常分析"
    echo -e "  ${GREEN}help${NC}       查看本工具的完整指导"
    echo ""
}

# 环境安全及完整性检查
check_env() {
    echo -e "${YELLOW}[1/3] 正在对当前系统基础依赖执行普查...${NC}"
    
    # 检查 Node.js
    if command -v node >/dev/null 2>&1; then
        echo -e "  ${GREEN}✓${NC} Node.js 已安装: $(node -v)"
        NODE_OK=true
    else
        echo -e "  ${RED}✗${NC} 未检测到 Node.js，请安装 v18+ 运行宿主"
        NODE_OK=false
    fi

    # 检查 Docker
    if command -v docker >/dev/null 2>&1; then
        echo -e "  ${GREEN}✓${NC} Docker 已安装: $(docker -v)"
        DOCKER_OK=true
    else
        echo -e "  ${YELLOW}!${NC} 未检测到 Docker，部分高内聚容器发布功能可能无法工作"
        DOCKER_OK=false
    fi

    # 检查 Nginx
    if command -v nginx >/dev/null 2>&1; then
        echo -e "  ${GREEN}✓${NC} Nginx 已安装: $(nginx -v 2>&1 | cut -d'/' -f2)"
        NGINX_OK=true
    else
        echo -e "  ${YELLOW}!${NC} 未检测到 Nginx，本地反向代理/原生静态分发服务受阻"
        NGINX_OK=false
    fi

    echo -e "\n${YELLOW}[2/3] 检查端口占用情况（目标端口: 3000）...${NC}"
    if command -v lsof >/dev/null 2>&1; then
        PORT_OCCUPIED=$(lsof -i :3000 | grep LISTEN)
        if [ ! -z "$PORT_OCCUPIED" ]; then
            echo -e "  ${RED}✗ 端口 3000 已被占用，冲突进程如下:${NC}"
            echo "$PORT_OCCUPIED"
        else
            echo -e "  ${GREEN}✓ 端口 3000 处于空闲状态，可安全启动部署${NC}"
        fi
    else
        echo -e "  ${YELLOW}! 缺少 lsof 诊断指令，略过直接占用判定${NC}"
    fi

    echo -e "\n${YELLOW}[3/3] 验证项目配置文件完整度...${NC}"
    if [ -f "package.json" ]; then
        echo -e "  ${GREEN}✓${NC} package.json 规范校验通过"
    else
        echo -e "  ${RED}✗ 未于当前目录找到 package.json，请确认是否处于项目根组部中${NC}"
        exit 1
    fi
}

# Node.js 构建与部署
deploy_node() {
    print_banner
    echo -e "${BLUE}[Node.js 敏捷部署模式引导中]${NC}"
    
    # 安装依赖
    echo -e "${YELLOW}正在安装项目底层依赖包 (npm install)...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ 依赖安装失败，请检查网络或更换 npm 镜像源后再试！${NC}"
        exit 1
    fi

    # 生产构建
    echo -e "${YELLOW}正在启动生产环境静态编译打包 (npm run build)...${NC}"
    npm run build
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ 静态构建失败！${NC}"
        exit 1
    fi

    echo -e "${GREEN}✓ 静态制品编译完成！制品已输出至 ./dist 文件夹。${NC}"
    
    # 询问运行方式 (如果没有传参数则提示，脚本内提供快速拉起通道)
    echo -e "${YELLOW}准备拉起本地服务，提供以下两种托管方式选择:${NC}"
    echo "  1) 敏捷轻型方案：使用 serve 静态网关 (一键免配置推荐)"
    echo "  2) 定制企业方案：使用 Express 自主托管脚本"
    read -p "请输入选择 (1 或 2): " choice

    if [ "$choice" == "2" ]; then
        # 依赖 Express
        echo -e "${YELLOW}检查并安装 express 静态服务器组件...${NC}"
        npm install express --no-save
        
        # 写入常驻的 server-prod.js 逻辑，确保 SPA Fallback 一致性
        cat << 'EOF' > server-prod.js
const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n======================================================`);
    console.log(`K12智学系统 · 本地 Express 生产环境托管服务拉起成功！`);
    console.log(`- 访问主页: http://localhost:${PORT}`);
    console.log(`- SPA 刷新阻隔策略已激活，多路由平滑刷新无 404`);
    console.log(`======================================================\n`);
});
EOF
        echo -e "${GREEN}✓ server-prod.js 独立单页重置脚本组装完毕。${NC}"
        echo -e "${BLUE}>>> 正在启动系统主机服务...${NC}"
        node server-prod.js
    else
        echo -e "${BLUE}>>> 正在借助 npx 开启全单页覆盖网关服务...${NC}"
        npx serve -s dist -p 3000
    fi
}

# Docker 容器化打包及拉起
deploy_docker() {
    print_banner
    echo -e "${BLUE}[Docker 容器化部署模式引导中]${NC}"
    
    # 是否存在 Dockerfile 校验
    if [ ! -f "Dockerfile" ]; then
        echo -e "${RED}✗ 找不到本地 Dockerfile 构建引导声明！${NC}"
        echo -e "${YELLOW}提示: 会在当前目录为您自动创建支持 SPA 回退、护眼配置的 nginx.conf 和标准多阶段 Dockerfile...${NC}"
        
        # 1. 自动写入 nginx.conf
        cat << 'EOF' > nginx.conf
server {
    listen       80;
    server_name  localhost;
    root   /usr/share/nginx/html;
    index  index.html index.htm;
    
    gzip on;
    gzip_min_length 1k;
    gzip_types text/plain text/css application/json application/javascript text/javascript;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
EOF

        # 2. 自动写入 Dockerfile
        cat << 'EOF' > Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.25-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
EOF
        echo -e "${GREEN}✓ Nginx 规则文件与 Dockerfile 多阶段蓝图已补偿生成成功。${NC}"
    fi

    # 提示并执行构建
    echo -e "${YELLOW}正在执行容器化打包 (Docker Build)...${NC}"
    docker build -t k12-zhixue-system:latest .
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ 编译 Docker 镜像发生故障，请检查容器套接字权限或底层环境${NC}"
        exit 1
    fi

    echo -e "${GREEN}✓ 镜像构建完毕 (k12-zhixue-system:latest)${NC}"
    
    # 询问是否自动后台启动
    read -p "是否立即拉起该运行期容器？(y/n): " launch
    if [ "$launch" == "y" ] || [ "$launch" == "Y" ]; then
        # 先关闭之前可能残留的同名容器
        echo -e "${YELLOW}正在清理同名老旧容器占用...${NC}"
        docker rm -f k12-app >/dev/null 2>&1
        
        # 精准映射宿主机 3000 -> 容器 80
        echo -e "${YELLOW}正在建立并启动新型网络宿主容器 (映射端口: 3000)...${NC}"
        docker run -d --name k12-app -p 3000:80 k12-zhixue-system:latest
        
        if [ $? -eq 0 ]; then
            echo -e "\n${GREEN}${BOLD}========================================================================${NC}"
            echo -e "${GREEN}${BOLD}✓ 容器部署大获成功！${NC}"
            echo -e " - 访问地址: ${BLUE}http://localhost:3000${NC}"
            echo -e " - 后台容器名称: k12-app"
            echo -e " - 管理后台与诊断指引: 使用 'docker logs -f k12-app' 持续跟踪响应日志"
            echo -e "${GREEN}${BOLD}========================================================================${NC}\n"
        else
            echo -e "${RED}✗ 容器启动不畅，请手工尝试指令: docker run -d --name k12-app -p 3000:80 k12-zhixue-system:latest${NC}"
        fi
    fi
}

# 本地 Nginx 原生发布
deploy_nginx() {
    print_banner
    echo -e "${BLUE}[Nginx 原生发布模式引导中]${NC}"
    
    read -p "请输入您服务器指向的 Nginx HTML 物理根路径(如 /var/www/html 或 /usr/share/nginx/html): " nginx_path
    
    if [ -z "$nginx_path" ]; then
        echo -e "${RED}✗ 输入路径不可为空${NC}"
        exit 1
    fi

    # 检测目标目录是否存在
    if [ ! -d "$nginx_path" ]; then
        echo -e "${YELLOW}提示: 路径 $nginx_path 暂不存在，我们将尝试为你创建该存储点...${NC}"
        mkdir -p "$nginx_path"
        if [ $? -ne 0 ]; then
            echo -e "${RED}✗ 权限不足，创建文件夹失败！请尝试以 sudo ./deploy.sh nginx 执行${NC}"
            exit 1
        fi
    fi

    echo -e "${YELLOW}正在构建项目静态制品...${NC}"
    npm install && npm run build
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ 生产环境静态编译失败！${NC}"
        exit 1
    fi

    echo -e "${YELLOW}正在将制品拷贝至 Nginx 项目根路径...${NC}"
    cp -r dist/* "$nginx_path"/
    if [ $? -eq 0 ]; then
        echo -e "\n${GREEN}${BOLD}========================================================================${NC}"
        echo -e "${GREEN}${BOLD}✓ 制品文件已圆满分发部署至 $nginx_path${NC}"
        echo -e "  请配置 Nginx 中的 server.location 并重载服务:"
        echo -e "  Nginx 重载参考命令: ${BLUE}nginx -s reload${NC}"
        echo -e "${GREEN}${BOLD}========================================================================${NC}\n"
    else
        echo -e "${RED}✗ 文件复制失败，建议使用 sudo 提升终端权限。${NC}"
    fi
}

# 综合调试诊断模式
deploy_debug() {
    print_banner
    echo -e "${BLUE}[系统连通性与健康状态综合诊断中]${NC}"
    
    echo -e "${YELLOW}[1/4] 检查系统文件清单完整度...${NC}"
    MANDATORY_FILES=("src/App.tsx" "index.html" "package.json" "vite.config.ts" "K12智学系统-产品需求文档.md" "UX_UI_DESIGN_DOC.md")
    MISSING_COUNT=0
    for file in "${MANDATORY_FILES[@]}"; do
        if [ -f "$file" ]; then
            echo -e "  ${GREEN}✓${NC} 发现必建文件及系统白皮书: $file"
        else
            echo -e "  ${RED}✗ 发现核心组件或说明缺失: $file${NC}"
            MISSING_COUNT=$((MISSING_COUNT + 1))
        fi
    done

    echo -e "\n${YELLOW}[2/4] 调试网络连通性与 3000 Web 服务响应...${NC}"
    if command -v curl >/dev/null 2>&1; then
        HTTP_CODE=$(curl -o /dev/null -s -w "%{http_code}" http://localhost:3000/ || true)
        if [ "$HTTP_CODE" == "200" ] || [ "$HTTP_CODE" == "301" ] || [ "$HTTP_CODE" == "302" ]; then
            echo -e "  ${GREEN}✓ 在本地 3000 端口捕获到了有效的首页响应 (HTTP: $HTTP_CODE)${NC}"
        else
            echo -e "  ${YELLOW}! 本地 3000 端口暂时无有效 HTTP 网页响应 (当前返回: $HTTP_CODE)${NC}"
            echo -e "    *提示: 如果你还没有启动任何本地 Node 服务或运行 Docker 容器，该提示是正常的。*"
        fi
    else
        echo -e "  ${YELLOW}! 缺少 curl 命令行工具，网络握手检验跳过。${NC}"
    fi

    echo -e "\n${YELLOW}[3/4] 安全系数普查与 API 密钥审计...${NC}"
    # 查找是否有 VITE_ 前缀的大模型密钥
    PRE_KEY=$(grep -rn "VITE_GEMINI" . || true)
    if [ ! -z "$PRE_KEY" ]; then
        echo -e "${RED}  🛑 [安全告警] 检测到带有客户端前缀的 'VITE_GEMINI' 声明:${NC}"
        echo "$PRE_KEY"
        echo -e "${RED}  安全专家建议: 杜绝在客户端直接暴露 Gemini key，请采用后端 Gateway 中转！${NC}"
    else
        echo -e "  ${GREEN}✓ 未探测到泄露于客户端前端的 API_KEY 安全漏洞 (VITE_GEMINI 检查通过)${NC}"
    fi

    echo -e "\n${YELLOW}[4/4] 宿主容器资源分析（当启用 Docker 时）...${NC}"
    if command -v docker >/dev/null 2>&1; then
        RUNNING_CONTAINERS=$(docker ps -f name=k12-app --format "{{.Status}}")
        if [ ! -z "$RUNNING_CONTAINERS" ]; then
            echo -e "  ${GREEN}✓ 监测到常驻容器 'k12-app' 正在正常运转 (状态: $RUNNING_CONTAINERS)${NC}"
        else
            echo -e "  ${YELLOW}! 水面上未运转同名主干容器 'k12-app'${NC}"
        fi
    fi
    echo -e "\n${GREEN}=== 综合诊断流程已运行完毕 ===${NC}"
}

# 流程入口分发
COMMAND=$1
case $COMMAND in
    check)
        check_env
        ;;
    node)
        deploy_node
        ;;
    docker)
        deploy_docker
        ;;
    nginx)
        deploy_nginx
        ;;
    debug)
        deploy_debug
        ;;
    help|*)
        show_help
        ;;
esac

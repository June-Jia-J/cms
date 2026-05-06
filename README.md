# CMS 管理系统

## 🛠️ 技术栈

- **Frontend**: Vue 3 + TypeScript + Element Plus + Vite + Pinia
- **Backend**: Python FastAPI + SQLAlchemy (Async) + MySQL 8.0
- **部署**: Docker + Docker Compose

## 🚀 快速启动 (Docker)

1. 确保 Docker Desktop 已运行
2. 在根目录执行: `docker compose up --build`
3. 访问前端: http://localhost:3000
4. 访问后端文档: http://localhost:8000/docs

## 🧪 测试账号

- 用户名: `admin`
- 密码: `123456`

## 🗃️ 功能介绍

### 核心功能

1. **用户登录认证**
   - JWT Token 认证
   - 登录状态持久化
   - 路由守卫保护

2. **用户管理**
   - 用户列表（表格展示）
   - 创建用户
   - 编辑用户信息
   - 删除用户
   - 启用/禁用用户状态
   - 密码加密存储

3. **角色管理**
   - 角色列表
   - 创建/编辑/删除角色
   - 为角色分配菜单权限
   - 基于角色的访问控制（RBAC）

4. **菜单管理**
   - 菜单列表（树形结构）
   - 创建/编辑/删除菜单
   - 父子关系配置
   - 菜单图标和排序

5. **动态路由加载**
   - 登录成功后从后端获取用户权限菜单
   - 自动转换为 Vue Router 路由配置
   - 支持嵌套路由
   - 不同角色看到不同菜单

6. **仪表盘数据展示**
   - 数据统计卡片
   - ECharts 图表可视化
   - 响应式布局

### 技术特点

- **零依赖部署**: 只需 Docker 即可运行，无需安装 Node、Python 等环境
- **数据持久化**: MySQL Volume 挂载，重启容器数据不丢失
- **现代化 UI**: Element Plus + 自定义设计系统，界面美观、交互流畅
- **响应式设计**: 支持 PC 和移动端访问
- **代码规范**: TypeScript 类型安全，组件化设计，代码结构清晰
- **工程化完善**: Vue API 自动导入、多环境配置(dev/test/prod)、静态资源封装

## 📁 项目结构

```
cms/
├── README.md                    # 项目说明文档
├── docker-compose.yml          # Docker 编排文件
├── frontend/                   # 前端代码
│   ├── Dockerfile
│   ├── src/
│   │   ├── api/               # API 接口层
│   │   ├── components/        # 公共组件
│   │   ├── layout/            # 布局组件
│   │   ├── views/             # 页面视图
│   │   ├── stores/            # Pinia 状态管理
│   │   ├── router/            # 路由配置
│   │   ├── styles/            # 全局样式
│   │   └── permission.ts      # 权限控制
│   └── package.json
└── backend/                    # 后端代码
    ├── Dockerfile
    ├── app/
    │   ├── models/            # 数据库模型
    │   ├── schemas/           # Pydantic 数据模式
    │   ├── api/v1/            # API 路由（版本化）
    │   ├── core/              # 核心配置（数据库、安全）
    │   └── main.py            # 应用入口
    ├── requirements.txt
    └── init.sql               # 数据库初始化脚本
```

## 🔧 开发环境

### 前端开发

```bash
cd frontend
npm install
npm run dev
```

### 后端开发

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## 📝 API 文档

启动后端服务后，访问 http://localhost:8000/docs 查看 Swagger API 文档。

## 🐳 Docker 配置

- **前端端口**: 3000
- **后端端口**: 8000
- **数据库端口**: 3306
- **数据库**: MySQL 8.0 (数据挂载到 Docker Volume `db_data`)

### 重置数据库

如果需要重置数据库到初始状态：

```bash
# 停止并删除容器和数据卷
docker compose down -v

# 重新构建并启动
docker compose up --build
```

### 清理 Docker 缓存并重新构建

```bash
# 停止并删除容器
docker compose down

# 清理构建缓存并重新构建
docker compose build --no-cache

# 启动服务
docker compose up -d
```

## 📄 许可证

MIT

---

**项目作者**: AI Assistant  
**最后更新**: 2026-01-24

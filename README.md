# AI 故事冒险生成器

一个基于大型语言模型的互动式文本冒险游戏生成器，类似 AI Dungeon。

## 功能特性

- 🎮 互动式故事生成
- 👤 用户系统与故事存档
- 🌟 多种故事背景和角色
- 💾 自动保存与分支功能
- 🔗 故事分享与协作
- 🎨 现代化用户界面

## 技术栈

### 前端
- React 18
- TypeScript
- Tailwind CSS
- Zustand (状态管理)
- React Router

### 后端
- Node.js + Express
- TypeScript
- Prisma (数据库 ORM)
- JWT (身份认证)
- OpenAI API

### 数据库
- PostgreSQL (生产环境)
- SQLite (开发环境)

## 快速开始

1. 安装依赖
```bash
npm install
```

2. 设置环境变量
```bash
cp .env.example .env
# 编辑 .env 文件，添加必要的 API 密钥
```

3. 启动开发服务器
```bash
npm run dev
```

## 项目结构

```
├── client/          # React 前端
├── server/          # Node.js 后端
├── shared/          # 共享类型定义
└── docs/           # 文档
```

## 环境变量

```env
# 数据库
DATABASE_URL="postgresql://username:password@localhost:5432/ai_story"

# JWT 密钥
JWT_SECRET="your-jwt-secret"

# OpenAI API
OPENAI_API_KEY="your-openai-api-key"

# 服务器配置
PORT=3001
NODE_ENV=development
```

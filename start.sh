#!/bin/bash

# AI 故事冒险生成器启动脚本

echo "🚀 启动 AI 故事冒险生成器..."

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未找到 Node.js，请先安装 Node.js"
    exit 1
fi

# 检查 npm 是否安装
if ! command -v npm &> /dev/null; then
    echo "❌ 错误: 未找到 npm，请先安装 npm"
    exit 1
fi

# 安装根目录依赖
echo "📦 安装根目录依赖..."
npm install

# 安装后端依赖
echo "📦 安装后端依赖..."
cd server
npm install
cd ..

# 安装前端依赖
echo "📦 安装前端依赖..."
cd client
npm install
cd ..

# 设置环境变量
echo "⚙️  设置环境变量..."
if [ ! -f .env ]; then
    echo "📝 创建环境变量文件..."
    cp env.example .env
    echo "⚠️  请编辑 .env 文件，添加必要的 API 密钥和配置"
fi

# 生成 Prisma 客户端
echo "🔧 生成 Prisma 客户端..."
cd server
npx prisma generate
cd ..

echo "✅ 安装完成！"
echo ""
echo "📋 接下来的步骤："
echo "1. 编辑 .env 文件，添加 OpenAI API 密钥"
echo "2. 运行 'npm run dev' 启动开发服务器"
echo "3. 访问 http://localhost:3000 查看应用"
echo ""
echo "🎉 开始你的故事创作之旅吧！"

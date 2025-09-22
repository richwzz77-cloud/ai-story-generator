#!/bin/bash

# Netlify 部署脚本

echo "🚀 开始部署到 Netlify..."

# 检查是否在正确的目录
if [ ! -f "client/package.json" ]; then
    echo "❌ 错误：请在项目根目录运行此脚本"
    exit 1
fi

# 构建前端
echo "📦 构建前端应用..."
cd client
npm install
npm run build

if [ $? -ne 0 ]; then
    echo "❌ 构建失败"
    exit 1
fi

echo "✅ 前端构建完成"

# 返回根目录
cd ..

# 检查构建文件
if [ ! -d "client/build" ]; then
    echo "❌ 构建目录不存在"
    exit 1
fi

echo "✅ 准备部署到 Netlify"
echo ""
echo "📋 部署步骤："
echo "1. 将代码推送到 GitHub"
echo "2. 在 Netlify 中连接 GitHub 仓库"
echo "3. 配置构建设置："
echo "   - Build command: cd client && npm run build"
echo "   - Publish directory: client/build"
echo "4. 添加环境变量："
echo "   - REACT_APP_API_URL=https://your-backend-url.herokuapp.com/api"
echo "   - REACT_APP_ENV=production"
echo ""
echo "🔗 Netlify 部署地址：https://app.netlify.com"
echo "📖 详细说明请查看 DEPLOYMENT.md"

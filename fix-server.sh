#!/bin/bash

echo "🔧 修复AI故事服务器..."

# 进入服务器目录
cd server

# 设置环境变量
export DATABASE_URL="file:./dev.db"
export JWT_SECRET="ai-story-app-super-secret-jwt-key-2024"
export JWT_EXPIRES_IN="7d"
export PORT=3001
export NODE_ENV=development
export CORS_ORIGIN="http://localhost:3000"

echo "✅ 环境变量已设置"

# 确保数据库连接正常
echo "🔍 检查数据库连接..."
npx prisma db push

# 启动服务器
echo "🚀 启动服务器..."
npx tsx --transpile-only src/index.ts

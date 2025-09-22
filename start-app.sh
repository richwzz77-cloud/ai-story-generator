#!/bin/bash

echo "🚀 启动 AI 故事冒险应用..."

# 启动后端服务器
echo "📡 启动后端服务器..."
cd server
npx tsx src/index.ts &
SERVER_PID=$!

# 等待服务器启动
sleep 3

# 检查服务器是否启动成功
if curl -s http://localhost:3001/health > /dev/null; then
    echo "✅ 后端服务器启动成功"
else
    echo "❌ 后端服务器启动失败"
    exit 1
fi

# 启动前端应用
echo "🎨 启动前端应用..."
cd ../client
npm start &
CLIENT_PID=$!

echo "🎉 应用启动完成！"
echo "📱 前端地址: http://localhost:3000"
echo "🔧 后端地址: http://localhost:3001"
echo ""
echo "按 Ctrl+C 停止应用"

# 等待用户中断
wait

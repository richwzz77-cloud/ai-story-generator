# 部署指南

## 本地开发

### 环境要求
- Node.js 18+ 
- npm 或 yarn
- PostgreSQL (生产环境) 或 SQLite (开发环境)

### 快速开始

1. **克隆项目**
```bash
git clone <repository-url>
cd ai-story-adventure
```

2. **运行安装脚本**
```bash
chmod +x start.sh
./start.sh
```

3. **配置环境变量**
编辑 `.env` 文件，添加必要的配置：
```env
# 数据库
DATABASE_URL="postgresql://username:password@localhost:5432/ai_story"

# JWT 密钥
JWT_SECRET="your-super-secret-jwt-key-here"

# OpenAI API
OPENAI_API_KEY="sk-your-openai-api-key-here"

# 服务器配置
PORT=3001
NODE_ENV=development
```

4. **启动开发服务器**
```bash
npm run dev
```

5. **访问应用**
- 前端: http://localhost:3000
- 后端: http://localhost:3001

## 生产环境部署

### 使用 Docker

1. **创建 Dockerfile**
```dockerfile
# 后端 Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --only=production
COPY server/ .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

2. **创建 docker-compose.yml**
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3001:3001"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/ai_story
      - JWT_SECRET=your-jwt-secret
      - OPENAI_API_KEY=your-openai-key
    depends_on:
      - db
      - redis

  frontend:
    build:
      context: ./client
      dockerfile: Dockerfile
    ports:
      - "3000:80"
    depends_on:
      - app

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=ai_story
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

3. **启动服务**
```bash
docker-compose up -d
```

### 使用 Vercel (前端) + Railway (后端)

1. **部署后端到 Railway**
```bash
# 安装 Railway CLI
npm install -g @railway/cli

# 登录并部署
railway login
railway init
railway up
```

2. **部署前端到 Vercel**
```bash
# 安装 Vercel CLI
npm install -g vercel

# 部署
cd client
vercel --prod
```

### 使用 Heroku

1. **创建 Procfile**
```
web: cd server && npm start
```

2. **部署到 Heroku**
```bash
# 安装 Heroku CLI
# 登录并创建应用
heroku login
heroku create your-app-name

# 设置环境变量
heroku config:set DATABASE_URL=your-database-url
heroku config:set JWT_SECRET=your-jwt-secret
heroku config:set OPENAI_API_KEY=your-openai-key

# 部署
git push heroku main
```

## 环境变量配置

### 必需变量
```env
# 数据库连接
DATABASE_URL="postgresql://username:password@host:port/database"

# JWT 认证
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"

# OpenAI API
OPENAI_API_KEY="sk-your-openai-api-key"
OPENAI_MODEL="gpt-4"
OPENAI_MAX_TOKENS=1000
OPENAI_TEMPERATURE=0.8

# 服务器配置
PORT=3001
NODE_ENV=production
CORS_ORIGIN="https://your-frontend-domain.com"
```

### 可选变量
```env
# 文件上传
MAX_FILE_SIZE=5242880
UPLOAD_PATH="./uploads"

# 内容审核
ENABLE_CONTENT_FILTER=true

# Redis (用于缓存)
REDIS_URL="redis://localhost:6379"

# 邮件服务
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

## 数据库迁移

1. **生成迁移文件**
```bash
cd server
npx prisma migrate dev --name init
```

2. **应用迁移**
```bash
npx prisma migrate deploy
```

3. **生成 Prisma 客户端**
```bash
npx prisma generate
```

## 监控和日志

### 使用 PM2
```bash
# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start server/dist/index.js --name "ai-story-api"

# 查看日志
pm2 logs ai-story-api

# 监控
pm2 monit
```

### 使用 Nginx 反向代理
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        root /path/to/client/build;
        try_files $uri $uri/ /index.html;
    }
}
```

## 安全配置

1. **HTTPS 配置**
```bash
# 使用 Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

2. **防火墙配置**
```bash
# 只允许必要端口
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

3. **数据库安全**
- 使用强密码
- 限制数据库访问 IP
- 定期备份数据
- 启用 SSL 连接

## 性能优化

1. **启用 Gzip 压缩**
2. **使用 CDN 加速静态资源**
3. **配置 Redis 缓存**
4. **数据库索引优化**
5. **API 响应缓存**

## 故障排除

### 常见问题

1. **数据库连接失败**
   - 检查 DATABASE_URL 配置
   - 确认数据库服务运行正常
   - 检查网络连接

2. **OpenAI API 调用失败**
   - 验证 API 密钥是否正确
   - 检查 API 配额和限制
   - 确认网络连接

3. **前端构建失败**
   - 检查 Node.js 版本
   - 清除 node_modules 重新安装
   - 检查环境变量配置

### 日志查看
```bash
# 查看应用日志
pm2 logs ai-story-api

# 查看系统日志
sudo journalctl -u your-service-name

# 查看 Nginx 日志
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

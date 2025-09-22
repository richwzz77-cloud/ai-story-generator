# Netlify 部署指南

## 前端部署到 Netlify

### 1. 准备工作

1. 确保项目已经构建完成：
   ```bash
   cd client
   npm run build
   ```

2. 将代码推送到 GitHub 仓库

### 2. Netlify 部署步骤

1. 访问 [Netlify](https://netlify.com) 并登录
2. 点击 "New site from Git"
3. 选择 GitHub 并授权
4. 选择你的仓库
5. 配置构建设置：
   - **Build command**: `cd client && npm run build`
   - **Publish directory**: `client/build`
   - **Node version**: `18`

### 3. 环境变量配置

在 Netlify 的 Site settings > Environment variables 中添加：

```
REACT_APP_API_URL=https://your-backend-url.herokuapp.com/api
REACT_APP_ENV=production
```

### 4. 后端部署

后端需要单独部署到 Heroku 或其他云服务：

1. 创建 Heroku 应用
2. 配置环境变量：
   ```
   OPENAI_API_KEY=your-openai-key
   OPENAI_BASE_URL=https://api.gptsapi.net/v1
   OPENAI_MODEL=gpt-3.5-turbo
   JWT_SECRET=your-jwt-secret
   DATABASE_URL=your-database-url
   ```
3. 部署后端代码

### 5. 更新 API URL

部署完成后，更新前端代码中的 API URL：

1. 在 `client/src/services/api.ts` 中更新生产环境 URL
2. 在 `client/src/pages/HomePage.tsx` 中更新 API URL
3. 重新构建和部署

### 6. 域名配置

- Netlify 会自动提供一个域名
- 可以配置自定义域名
- 配置 HTTPS 证书

## 注意事项

1. 确保后端 API 支持 CORS
2. 配置正确的环境变量
3. 测试所有功能是否正常工作
4. 监控部署状态和错误日志

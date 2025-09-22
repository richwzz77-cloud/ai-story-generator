# GitHub 推送设置指南

## 步骤1：创建GitHub仓库

1. 访问 https://github.com 并登录
2. 点击右上角的 "+" → "New repository"
3. 填写仓库信息：
   - Repository name: `ai-story-generator`
   - Description: `AI故事生成器 - 基于React和Node.js的智能故事创作平台`
   - 选择 Public 或 Private
   - 不要勾选任何初始化选项
4. 点击 "Create repository"

## 步骤2：推送代码到GitHub

创建完仓库后，GitHub会显示推送指令。请将 `YOUR_USERNAME` 和 `YOUR_REPO_NAME` 替换为您的实际信息：

```bash
# 添加远程仓库（替换为您的仓库URL）
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# 设置主分支名称
git branch -M main

# 推送代码到GitHub
git push -u origin main
```

## 步骤3：验证推送成功

推送完成后，访问您的GitHub仓库页面，应该能看到所有文件都已上传。

## 步骤4：配置Netlify部署

1. 访问 https://app.netlify.com
2. 点击 "New site from Git"
3. 选择 GitHub 并授权
4. 选择您刚创建的仓库
5. 配置构建设置：
   - Build command: `cd client && npm run build`
   - Publish directory: `client/build`
6. 添加环境变量：
   - REACT_APP_API_URL=https://your-backend-url.herokuapp.com/api
   - REACT_APP_ENV=production
7. 点击 "Deploy site"

## 注意事项

- 确保您有GitHub账户
- 确保您有Netlify账户
- 后端需要单独部署到Heroku或其他云服务
- 部署后端后，需要更新前端代码中的API URL

# API 文档

## 认证接口

### POST /api/auth/register
用户注册

**请求体:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password"
}
```

**响应:**
```json
{
  "message": "注册成功",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "username": "username",
    "avatar": null,
    "bio": null,
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt_token"
}
```

### POST /api/auth/login
用户登录

**请求体:**
```json
{
  "email": "user@example.com",
  "password": "password"
}
```

**响应:**
```json
{
  "message": "登录成功",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "username": "username",
    "avatar": null,
    "bio": null,
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt_token"
}
```

### GET /api/auth/verify
验证令牌

**请求头:**
```
Authorization: Bearer jwt_token
```

**响应:**
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "username": "username",
    "avatar": null,
    "bio": null,
    "settings": {},
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

## 故事接口

### GET /api/stories
获取用户的故事列表

**查询参数:**
- `page`: 页码 (默认: 1)
- `limit`: 每页数量 (默认: 10)
- `status`: 故事状态
- `genre`: 故事类型

**响应:**
```json
{
  "stories": [
    {
      "id": "story_id",
      "title": "故事标题",
      "description": "故事描述",
      "genre": "fantasy",
      "status": "active",
      "isPublic": false,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "_count": {
        "likes": 0,
        "comments": 0
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}
```

### GET /api/stories/:id
获取单个故事

**响应:**
```json
{
  "id": "story_id",
  "title": "故事标题",
  "description": "故事描述",
  "genre": "fantasy",
  "status": "active",
  "isPublic": false,
  "content": {
    "history": [
      {
        "type": "system",
        "content": "故事内容",
        "timestamp": "2024-01-01T00:00:00.000Z"
      }
    ],
    "character": "角色设定",
    "background": "故事背景"
  },
  "settings": {
    "temperature": 0.8,
    "maxTokens": 1000,
    "model": "gpt-4"
  },
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "author": {
    "id": "user_id",
    "username": "username",
    "avatar": null
  },
  "_count": {
    "likes": 0,
    "comments": 0
  }
}
```

### POST /api/stories
创建新故事

**请求体:**
```json
{
  "title": "故事标题",
  "genre": "fantasy",
  "description": "故事描述",
  "character": "角色设定",
  "background": "故事背景"
}
```

### POST /api/stories/:id/continue
继续故事

**请求体:**
```json
{
  "action": "用户动作"
}
```

### PUT /api/stories/:id/settings
更新故事设置

**请求体:**
```json
{
  "settings": {
    "temperature": 0.8,
    "maxTokens": 1000,
    "model": "gpt-4"
  }
}
```

### DELETE /api/stories/:id
删除故事

## 用户接口

### GET /api/users/profile
获取用户资料

**响应:**
```json
{
  "id": "user_id",
  "email": "user@example.com",
  "username": "username",
  "avatar": null,
  "bio": null,
  "settings": {},
  "createdAt": "2024-01-01T00:00:00.000Z",
  "_count": {
    "stories": 0,
    "likes": 0
  }
}
```

### PUT /api/users/profile
更新用户资料

**请求体:**
```json
{
  "username": "new_username",
  "bio": "个人简介",
  "avatar": "头像URL"
}
```

### PUT /api/users/settings
更新用户设置

**请求体:**
```json
{
  "settings": {
    "theme": "light",
    "autoSave": true,
    "aiTemperature": 0.8,
    "typingSpeed": 50
  }
}
```

### GET /api/users/stats
获取用户统计信息

**响应:**
```json
{
  "totalStories": 0,
  "totalLikes": 0,
  "totalComments": 0,
  "storiesByGenre": [
    {
      "genre": "fantasy",
      "_count": {
        "genre": 1
      }
    }
  ]
}
```

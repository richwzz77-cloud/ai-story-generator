import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import authRoutes from './routes/auth';
import storyRoutes from './routes/stories';
import userRoutes from './routes/users';
import { errorHandler } from './middleware/errorHandler';
import { authenticateToken } from './middleware/auth';
import { testAPIConnection, generateStoryResponse, generateOpening, getPromptBuildInfo } from './services/aiService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// 安全中间件
app.use(helmet());
app.use(compression());

// CORS 配置
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// 请求日志
app.use(morgan('combined'));

// 速率限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 分钟
  max: 100, // 限制每个 IP 每 15 分钟最多 100 个请求
  message: '请求过于频繁，请稍后再试'
});
app.use('/api/', limiter);

// 解析中间件
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 根路径处理
app.get('/', (req, res) => {
  res.json({ 
    message: 'Dialogica AI 故事服务器',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      ai: {
        test: '/api/test-ai',
        opening: '/api/ai/opening',
        chat: '/api/ai/chat',
        promptInfo: '/api/ai/prompt-info'
      },
      auth: '/api/auth',
      stories: '/api/stories',
      users: '/api/users'
    }
  });
});

// AI API测试
app.get('/api/test-ai', async (req, res) => {
  try {
    const result = await testAPIConnection();
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ 
      success: false, 
      message: `测试失败: ${error.message}` 
    });
  }
});

// 生成开场白接口
app.post('/api/ai/opening', async (req, res) => {
  try {
    const { mode, character, setting } = req.body;
    
    if (!mode || !character || !setting) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    // 生成开场白
    const opening = await generateOpening(mode, character, setting);
    
    res.json({ 
      success: true, 
      opening: opening 
    });
  } catch (error: any) {
    console.error('生成开场白错误:', error);
    res.status(500).json({ 
      success: false, 
      error: `生成开场白失败: ${error.message}` 
    });
  }
});

// AI聊天接口
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, mode, character, setting, history } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: '消息内容不能为空' });
    }

    // 构建故事上下文
    const context = {
      genre: mode || 'adventure',
      character: character || '勇敢的冒险者',
      background: setting || '神秘的世界',
      userAction: message,
      storyHistory: history || []
    };

    // 生成AI响应
    const aiResponse = await generateStoryResponse(context);
    
    res.json({ 
      success: true, 
      response: aiResponse 
    });
  } catch (error: any) {
    console.error('AI聊天错误:', error);
    res.status(500).json({ 
      success: false, 
      error: `AI服务错误: ${error.message}` 
    });
  }
});

// 获取提示词构建信息接口
app.post('/api/ai/prompt-info', async (req, res) => {
  try {
    const { mode, character, setting } = req.body;
    
    if (!mode || !character || !setting) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    // 获取提示词构建信息
    const promptInfo = getPromptBuildInfo(mode, character, setting);
    
    res.json({ 
      success: true, 
      promptInfo: promptInfo 
    });
  } catch (error: any) {
    console.error('获取提示词信息错误:', error);
    res.status(500).json({ 
      success: false, 
      error: `获取提示词信息失败: ${error.message}` 
    });
  }
});

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/stories', authenticateToken, storyRoutes);
app.use('/api/users', authenticateToken, userRoutes);

// 404 处理
app.use('*', (req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

// 错误处理中间件
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 服务器运行在端口 ${PORT}`);
  console.log(`📊 健康检查: http://localhost:${PORT}/health`);
});

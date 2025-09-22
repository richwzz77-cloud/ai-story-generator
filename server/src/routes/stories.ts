import express, { Response } from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { generateStoryResponse } from '../services/aiService';

const router = express.Router();
const prisma = new PrismaClient();

// 获取用户的故事列表
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, status, genre } = req.query;
    const userId = req.user!.id;

    const where: any = { authorId: userId };
    if (status) where.status = status;
    if (genre) where.genre = genre;

    const stories = await prisma.story.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      select: {
        id: true,
        title: true,
        description: true,
        genre: true,
        status: true,
        isPublic: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { likes: true, comments: true }
        }
      }
    });

    const total = await prisma.story.count({ where });

    res.json({
      stories,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('获取故事列表错误:', error);
    res.status(500).json({ error: '获取故事列表失败' });
  }
});

// 获取单个故事
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const story = await prisma.story.findFirst({
      where: {
        id,
        OR: [
          { authorId: userId },
          { isPublic: true }
        ]
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        },
        _count: {
          select: { likes: true, comments: true }
        }
      }
    });

    if (!story) {
      return res.status(404).json({ error: '故事不存在' });
    }

    // 解析 content 字段
    if (story.content && typeof story.content === 'string') {
      try {
        story.content = JSON.parse(story.content);
      } catch (e) {
        console.error('解析故事内容失败:', e);
        story.content = { history: [], character: '', background: '' };
      }
    }

    res.json(story);
  } catch (error) {
    console.error('获取故事错误:', error);
    res.status(500).json({ error: '获取故事失败' });
  }
});

// 创建新故事
router.post('/', [
  body('title').isLength({ min: 1, max: 100 }),
  body('genre').isIn(['fantasy', 'scifi', 'mystery', 'horror', 'romance', 'adventure', 'custom']),
  body('description').optional().isLength({ max: 500 })
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: '数据验证失败', 
        details: errors.array() 
      });
    }

    const { title, genre, description, character, background } = req.body;
    const userId = req.user!.id;

    // 生成初始故事内容
    const initialContent = await generateStoryResponse({
      genre,
      character: character || '一个勇敢的冒险者',
      background: background || '一个充满神秘的世界',
      userAction: '开始冒险',
      storyHistory: []
    });

    const story = await prisma.story.create({
      data: {
        title,
        description,
        genre,
        authorId: userId,
        content: JSON.stringify({
          history: [
            {
              type: 'system',
              content: initialContent,
              timestamp: new Date().toISOString()
            }
          ],
          character: character || '一个勇敢的冒险者',
          background: background || '一个充满神秘的世界'
        }),
        settings: JSON.stringify({
          temperature: 0.8,
          maxTokens: 1000,
          model: 'gpt-4'
        })
      }
    });

    res.status(201).json(story);
  } catch (error) {
    console.error('创建故事错误:', error);
    res.status(500).json({ error: '创建故事失败' });
  }
});

// 继续故事（添加用户动作）
router.post('/:id/continue', [
  body('action').isLength({ min: 1, max: 500 })
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: '数据验证失败', 
        details: errors.array() 
      });
    }

    const { id } = req.params;
    const { action } = req.body;
    const userId = req.user!.id;

    const story = await prisma.story.findFirst({
      where: {
        id,
        authorId: userId
      }
    });

    if (!story) {
      return res.status(404).json({ error: '故事不存在' });
    }

    const content = story.content as any;
    const history = content.history || [];

    // 添加用户动作
    history.push({
      type: 'user',
      content: action,
      timestamp: new Date().toISOString()
    });

    // 生成 AI 响应
    const aiResponse = await generateStoryResponse({
      genre: story.genre,
      character: content.character,
      background: content.background,
      userAction: action,
      storyHistory: history.slice(-10) // 只保留最近 10 条记录
    });

    // 添加 AI 响应
    history.push({
      type: 'ai',
      content: aiResponse,
      timestamp: new Date().toISOString()
    });

    // 更新故事
    const updatedStory = await prisma.story.update({
      where: { id },
      data: {
        content: JSON.stringify({
          history,
          character: content.character,
          background: content.background
        }),
        updatedAt: new Date()
      }
    });

    // 解析 content 字段
    if (updatedStory.content && typeof updatedStory.content === 'string') {
      try {
        updatedStory.content = JSON.parse(updatedStory.content);
      } catch (e) {
        console.error('解析故事内容失败:', e);
        updatedStory.content = { history: [], character: '', background: '' };
      }
    }

    res.json(updatedStory);
  } catch (error) {
    console.error('继续故事错误:', error);
    res.status(500).json({ error: '继续故事失败' });
  }
});

// 更新故事设置
router.put('/:id/settings', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { settings } = req.body;
    const userId = req.user!.id;

    const story = await prisma.story.findFirst({
      where: {
        id,
        authorId: userId
      }
    });

    if (!story) {
      return res.status(404).json({ error: '故事不存在' });
    }

    const updatedStory = await prisma.story.update({
      where: { id },
      data: { settings }
    });

    res.json(updatedStory);
  } catch (error) {
    console.error('更新故事设置错误:', error);
    res.status(500).json({ error: '更新故事设置失败' });
  }
});

// 删除故事
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const story = await prisma.story.findFirst({
      where: {
        id,
        authorId: userId
      }
    });

    if (!story) {
      return res.status(404).json({ error: '故事不存在' });
    }

    await prisma.story.delete({
      where: { id }
    });

    res.json({ message: '故事已删除' });
  } catch (error) {
    console.error('删除故事错误:', error);
    res.status(500).json({ error: '删除故事失败' });
  }
});

// 创建故事分支
router.post('/:id/branches', [
  body('name').isLength({ min: 1, max: 50 }),
  body('content').isObject()
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: '数据验证失败', 
        details: errors.array() 
      });
    }

    const { id } = req.params;
    const { name, content } = req.body;
    const userId = req.user!.id;

    const story = await prisma.story.findFirst({
      where: {
        id,
        authorId: userId
      }
    });

    if (!story) {
      return res.status(404).json({ error: '故事不存在' });
    }

    const branch = await prisma.storyBranch.create({
      data: {
        name,
        content,
        parentStoryId: id
      }
    });

    res.status(201).json(branch);
  } catch (error) {
    console.error('创建故事分支错误:', error);
    res.status(500).json({ error: '创建故事分支失败' });
  }
});

export default router;

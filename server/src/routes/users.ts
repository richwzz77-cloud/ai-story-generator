import express, { Response } from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// 获取用户资料
router.get('/profile', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        avatar: true,
        bio: true,
        settings: true,
        createdAt: true,
        _count: {
          select: {
            stories: true,
            likes: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json(user);
  } catch (error) {
    console.error('获取用户资料错误:', error);
    res.status(500).json({ error: '获取用户资料失败' });
  }
});

// 更新用户资料
router.put('/profile', [
  body('username').optional().isLength({ min: 3, max: 20 }).trim(),
  body('bio').optional().isLength({ max: 500 })
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: '数据验证失败', 
        details: errors.array() 
      });
    }

    const userId = req.user!.id;
    const { username, bio, avatar } = req.body;

    // 检查用户名是否已被使用
    if (username) {
      const existingUser = await prisma.user.findFirst({
        where: {
          username,
          NOT: { id: userId }
        }
      });

      if (existingUser) {
        return res.status(400).json({ error: '用户名已被使用' });
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(username && { username }),
        ...(bio !== undefined && { bio }),
        ...(avatar !== undefined && { avatar })
      },
      select: {
        id: true,
        email: true,
        username: true,
        avatar: true,
        bio: true,
        settings: true,
        createdAt: true
      }
    });

    res.json(updatedUser);
  } catch (error) {
    console.error('更新用户资料错误:', error);
    res.status(500).json({ error: '更新用户资料失败' });
  }
});

// 更新用户设置
router.put('/settings', [
  body('settings').isObject()
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: '数据验证失败', 
        details: errors.array() 
      });
    }

    const userId = req.user!.id;
    const { settings } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { settings },
      select: {
        id: true,
        settings: true
      }
    });

    res.json(updatedUser);
  } catch (error) {
    console.error('更新用户设置错误:', error);
    res.status(500).json({ error: '更新用户设置失败' });
  }
});

// 获取用户统计信息
router.get('/stats', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const stats = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        _count: {
          select: {
            stories: true,
            likes: true,
            comments: true
          }
        }
      }
    });

    const storyStats = await prisma.story.groupBy({
      by: ['genre'],
      where: { authorId: userId },
      _count: { genre: true }
    });

    res.json({
      totalStories: stats?._count.stories || 0,
      totalLikes: stats?._count.likes || 0,
      totalComments: stats?._count.comments || 0,
      storiesByGenre: storyStats
    });
  } catch (error) {
    console.error('获取用户统计错误:', error);
    res.status(500).json({ error: '获取用户统计失败' });
  }
});

export default router;

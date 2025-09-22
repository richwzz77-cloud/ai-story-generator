import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('错误详情:', error);

  // Prisma 错误处理
  if (error.code === 'P2002') {
    return res.status(400).json({
      error: '数据冲突',
      message: '该数据已存在'
    });
  }

  if (error.code === 'P2025') {
    return res.status(404).json({
      error: '未找到',
      message: '请求的资源不存在'
    });
  }

  // JWT 错误
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: '认证失败',
      message: '无效的访问令牌'
    });
  }

  if (error.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: '认证过期',
      message: '访问令牌已过期，请重新登录'
    });
  }

  // 验证错误
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      error: '数据验证失败',
      message: error.message
    });
  }

  // 默认错误处理
  const status = error.status || error.statusCode || 500;
  const message = error.message || '服务器内部错误';

  res.status(status).json({
    error: '服务器错误',
    message: process.env.NODE_ENV === 'production' 
      ? '服务器内部错误' 
      : message,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
};

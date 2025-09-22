console.log('测试服务器启动...');
console.log('环境变量:');
console.log('PORT:', process.env.PORT);
console.log('DATABASE_URL:', process.env.DATABASE_URL);
console.log('JWT_SECRET:', process.env.JWT_SECRET);

const express = require('express');
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

app.post('/api/auth/register', (req, res) => {
  console.log('收到注册请求:', req.body);
  res.json({
    message: '注册成功',
    user: {
      id: 'test-id',
      email: req.body.email,
      username: req.body.username
    },
    token: 'test-token'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 服务器运行在端口 ${PORT}`);
});

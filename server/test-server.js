const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.post('/api/auth/register', (req, res) => {
  console.log('注册请求:', req.body);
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
  console.log(`🚀 测试服务器运行在端口 ${PORT}`);
});


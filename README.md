# 用户认证系统 - 忘记密码功能

这是一个完整的用户认证系统，包含用户注册、登录和忘记密码功能。

## 功能特性

### 已实现功能
- ✅ 用户注册
- ✅ 用户登录
- ✅ Session管理（JWT）
- ✅ 忘记密码功能
- ✅ 密码重置功能
- ✅ 安全的Token生成
- ✅ 速率限制防护
- ✅ 单元测试

### 安全特性
- 密码使用bcrypt加密
- 重置Token使用crypto随机生成
- Token有效期1小时
- Token使用后自动失效
- 防止暴力破解攻击（速率限制）
- 防止用户枚举攻击

## 项目结构

```
.
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   └── User.js           # 用户模型（含密码重置字段）
│   │   ├── routes/
│   │   │   └── auth.js           # 认证路由（含密码重置API）
│   │   ├── middleware/
│   │   │   └── auth.js           # JWT认证中间件
│   │   ├── database.js           # MongoDB连接
│   │   └── server.js             # Express服务器
│   ├── __tests__/
│   │   ├── user.model.test.js    # 用户模型测试
│   │   └── auth.test.js          # 认证API测试
│   ├── .env                      # 环境变量
│   ├── package.json
│   └── jest.config.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── LoginForm.js      # 登录表单组件
    │   │   └── RegisterForm.js   # 注册表单组件
    │   ├── pages/
    │   │   ├── Login.js          # 登录页面
    │   │   ├── Register.js       # 注册页面
    │   │   ├── ForgotPassword.js # 忘记密码页面
    │   │   └── ResetPassword.js  # 重置密码页面
    │   ├── services/
    │   │   └── api.js            # API服务
    │   ├── App.js                # 主应用组件
    │   ├── App.css               # 样式文件
    │   └── index.js              # 入口文件
    ├── public/
    │   └── index.html
    ├── .env
    └── package.json
```

## API端点

### 认证相关
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 密码重置
- `POST /api/auth/forgot-password` - 请求密码重置
- `POST /api/auth/reset-password/:token` - 重置密码
- `POST /api/auth/validate-reset-token/:token` - 验证重置Token

## 安装和运行

### 前置要求
- Node.js >= 14
- MongoDB

### 后端设置

```bash
cd backend
npm install
npm run dev
```

### 前端设置

```bash
cd frontend
npm install
npm start
```

### 运行测试

```bash
cd backend
npm test
```

## 使用流程

### 忘记密码流程

1. 用户在登录页面点击"忘记密码"链接
2. 输入注册邮箱
3. 系统生成重置Token并"发送"邮件（开发环境打印到控制台）
4. 用户点击邮件中的重置链接
5. 输入新密码
6. 密码重置成功，自动登录

### 测试忘记密码功能

1. 注册一个新账户
2. 访问 `http://localhost:3000/forgot-password`
3. 输入注册时的邮箱
4. 查看后端控制台输出的重置链接
5. 点击链接重置密码

## 环境变量

### 后端 (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/auth-system
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
RESET_TOKEN_EXPIRE=3600000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 前端 (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## 安全考虑

1. **密码加密**: 使用bcrypt进行密码哈希
2. **Token安全**: 使用crypto生成随机Token
3. **Token过期**: 重置Token 1小时后过期
4. **一次性Token**: Token使用后立即失效
5. **速率限制**: 防止暴力破解攻击
6. **用户隐私**: 不暴露用户是否存在的信息

## 测试覆盖

测试包括：
- 用户模型测试
- 密码哈希测试
- Token生成和验证测试
- API端点测试
- 正常流程和异常情况测试
- Token过期场景测试

## 技术栈

### 后端
- Node.js
- Express
- MongoDB + Mongoose
- bcrypt
- jsonwebtoken
- crypto

### 前端
- React
- React Router
- Axios

## 开发说明

在开发环境中，密码重置邮件会打印到控制台而不是实际发送。在生产环境中，需要集成真实的邮件发送服务（如SendGrid、AWS SES等）。

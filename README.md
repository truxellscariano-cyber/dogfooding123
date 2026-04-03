# 用户认证系统

一个完整的用户认证系统，包含用户注册、登录、Session 管理和忘记密码功能。

## 技术栈

### 后端
- Node.js
- Express.js
- MongoDB
- bcrypt（密码加密）
- jsonwebtoken（Session 管理）
- express-rate-limit（请求限流）

### 前端
- React 18
- React Router
- Axios

## 功能特性

1. **用户注册** - 创建新用户账户
2. **用户登录** - 登录已注册账户
3. **Session 管理** - 使用 JWT 进行身份验证
4. **忘记密码** - 完整的密码重置流程
5. **安全措施** - 密码加密、Token 过期、请求限流等

## 项目结构

```
Seed/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   └── User.js          # 用户数据模型
│   │   ├── routes/
│   │   │   └── auth.js          # 认证路由
│   │   ├── middleware/
│   │   │   └── auth.js          # 认证中间件
│   │   ├── database.js          # 数据库连接
│   │   └── server.js            # 服务器入口
│   ├── __tests__/
│   │   ├── auth.test.js         # 单元测试
│   │   └── setup.js             # 测试配置
│   ├── .env                      # 环境变量
│   ├── jest.config.js           # Jest 配置
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── LoginForm.js     # 登录表单组件
    │   │   └── RegisterForm.js  # 注册表单组件
    │   ├── pages/
    │   │   ├── Login.js         # 登录页面
    │   │   ├── Register.js      # 注册页面
    │   │   ├── Dashboard.js     # 主页
    │   │   ├── ForgotPassword.js # 忘记密码页面
    │   │   └── ResetPassword.js # 重置密码页面
    │   ├── services/
    │   │   └── api.js           # API 服务
    │   ├── App.js               # 主应用组件
    │   └── index.js             # 入口文件
    └── package.json
```

## 快速开始

### 前置要求

- Node.js (v16 或更高)
- MongoDB (本地运行或 MongoDB Atlas)

### 安装和运行

#### 1. 启动 MongoDB

确保 MongoDB 正在本地运行，默认端口 27017。

#### 2. 后端设置

```bash
cd backend
npm install
npm start
```

后端将运行在 http://localhost:5000

#### 3. 前端设置

在新终端中：

```bash
cd frontend
npm install
npm start
```

前端将运行在 http://localhost:3000

### 环境变量

后端 `.env` 文件：

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/auth_system
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

## API 端点

### 认证 API

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/me` | 获取当前用户信息 |
| POST | `/api/auth/forgot-password` | 请求密码重置 |
| GET | `/api/auth/reset-password/:token` | 验证重置令牌 |
| POST | `/api/auth/reset-password/:token` | 重置密码 |

## 忘记密码功能流程

1. 用户在登录页面点击"忘记密码"
2. 输入注册邮箱，提交重置请求
3. 后端生成安全的重置令牌（有效期 1 小时）
4. 模拟发送邮件（实际打印到控制台）
5. 用户点击邮件中的链接
6. 验证令牌有效性
7. 用户设置新密码
8. 密码更新成功，可使用新密码登录

## 安全特性

- **密码加密**：使用 bcrypt 进行密码哈希
- **安全令牌**：使用 crypto 模块生成随机令牌
- **令牌过期**：重置令牌 1 小时后过期
- **令牌使用**：令牌使用一次后失效
- **请求限流**：防止暴力破解攻击
- **JWT 认证**：使用 JWT 进行 Session 管理

## 测试

### 运行后端测试

```bash
cd backend
npm test
```

## 开发说明

- 后端使用 Nodemon 进行热重载（`npm run dev`）
- 前端使用 Create React App 的热重载功能
- 重置邮件会打印到后端控制台，包含重置链接

## License

MIT

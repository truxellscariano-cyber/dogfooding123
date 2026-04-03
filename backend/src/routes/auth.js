const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const PasswordResetToken = require('../models/PasswordResetToken');
const { sendPasswordResetEmail } = require('../utils/emailService');
const { forgotPasswordLimiter, resetPasswordLimiter, loginLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

const generateJWT = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: '请提供所有必需字段：用户名、邮箱和密码'
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: existingUser.email === email ? '该邮箱已被注册' : '该用户名已被使用'
      });
    }

    const user = await User.create({
      username,
      email,
      password
    });

    const token = generateJWT(user._id);

    res.status(201).json({
      success: true,
      message: '用户注册成功',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email
        },
        token
      }
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({
      success: false,
      message: '注册过程中发生错误',
      error: error.message
    });
  }
});

router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: '请提供邮箱和密码'
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: '邮箱或密码错误'
      });
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: '邮箱或密码错误'
      });
    }

    const token = generateJWT(user._id);

    res.json({
      success: true,
      message: '登录成功',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email
        },
        token
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({
      success: false,
      message: '登录过程中发生错误',
      error: error.message
    });
  }
});

router.post('/forgot-password', forgotPasswordLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: '请提供邮箱地址'
      });
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: '请输入有效的邮箱地址'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: '如果该邮箱已注册，我们将发送密码重置链接'
      });
    }

    await PasswordResetToken.deleteMany({ userId: user._id });

    const rawToken = PasswordResetToken.generateToken();
    const hashedToken = PasswordResetToken.hashToken(rawToken);

    const resetToken = await PasswordResetToken.create({
      userId: user._id,
      token: hashedToken,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000)
    });

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password`;
    
    await sendPasswordResetEmail(user.email, rawToken, resetUrl);

    res.json({
      success: true,
      message: '密码重置链接已发送到您的邮箱',
      data: {
        email: user.email
      }
    });
  } catch (error) {
    console.error('忘记密码错误:', error);
    res.status(500).json({
      success: false,
      message: '处理请求时发生错误',
      error: error.message
    });
  }
});

router.get('/verify-reset-token', async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: '请提供重置令牌'
      });
    }

    const hashedToken = PasswordResetToken.hashToken(token);
    const resetToken = await PasswordResetToken.findOne({ token: hashedToken });

    if (!resetToken) {
      return res.status(400).json({
        success: false,
        message: '无效的重置令牌'
      });
    }

    if (resetToken.used) {
      return res.status(400).json({
        success: false,
        message: '该重置链接已使用'
      });
    }

    if (resetToken.isExpired()) {
      return res.status(400).json({
        success: false,
        message: '重置链接已过期'
      });
    }

    const user = await User.findById(resetToken.userId);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: '用户不存在'
      });
    }

    res.json({
      success: true,
      message: '令牌有效',
      data: {
        email: user.email
      }
    });
  } catch (error) {
    console.error('验证令牌错误:', error);
    res.status(500).json({
      success: false,
      message: '验证令牌时发生错误',
      error: error.message
    });
  }
});

router.post('/reset-password', resetPasswordLimiter, async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: '请提供重置令牌和新密码'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: '密码至少需要6个字符'
      });
    }

    const hashedToken = PasswordResetToken.hashToken(token);
    const resetToken = await PasswordResetToken.findOne({ token: hashedToken });

    if (!resetToken) {
      return res.status(400).json({
        success: false,
        message: '无效的重置令牌'
      });
    }

    if (resetToken.used) {
      return res.status(400).json({
        success: false,
        message: '该重置链接已使用'
      });
    }

    if (resetToken.isExpired()) {
      return res.status(400).json({
        success: false,
        message: '重置链接已过期'
      });
    }

    const user = await User.findById(resetToken.userId).select('+password');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: '用户不存在'
      });
    }

    const isSamePassword = await user.comparePassword(newPassword);
    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: '新密码不能与旧密码相同'
      });
    }

    user.password = newPassword;
    await user.save();

    await resetToken.markAsUsed();

    res.json({
      success: true,
      message: '密码重置成功，请使用新密码登录'
    });
  } catch (error) {
    console.error('重置密码错误:', error);
    res.status(500).json({
      success: false,
      message: '重置密码时发生错误',
      error: error.message
    });
  }
});

module.exports = router;

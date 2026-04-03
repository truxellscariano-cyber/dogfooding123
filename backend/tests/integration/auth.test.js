const request = require('supertest');
const app = require('../../src/server');
const User = require('../../src/models/User');
const PasswordResetToken = require('../../src/models/PasswordResetToken');

describe('Auth API Integration Tests', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.token).toBeDefined();
    });

    it('should not register user with duplicate email', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      await User.create(userData);

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(409);

      expect(response.body.success).toBe(false);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ username: 'testuser' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await User.create({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
    });

    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeDefined();
    });

    it('should not login with invalid password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should not login with non-existent email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/forgot-password', () => {
    beforeEach(async () => {
      await User.create({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
    });

    it('should send reset link for existing user', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'test@example.com' })
        .expect(200);

      expect(response.body.success).toBe(true);

      const token = await PasswordResetToken.findOne({ userId: { $exists: true } });
      expect(token).toBeDefined();
    });

    it('should return success for non-existent user (security)', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'nonexistent@example.com' })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should validate email format', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'invalid-email' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should require email', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/verify-reset-token', () => {
    let user;
    let resetToken;

    beforeEach(async () => {
      user = await User.create({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });

      const rawToken = PasswordResetToken.generateToken();
      const hashedToken = PasswordResetToken.hashToken(rawToken);

      resetToken = await PasswordResetToken.create({
        userId: user._id,
        token: hashedToken,
        expiresAt: new Date(Date.now() + 3600000)
      });

      resetToken.rawToken = rawToken;
    });

    it('should verify valid token', async () => {
      const response = await request(app)
        .get('/api/auth/verify-reset-token')
        .query({ token: resetToken.rawToken })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should reject invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/verify-reset-token')
        .query({ token: 'invalid-token' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject missing token', async () => {
      const response = await request(app)
        .get('/api/auth/verify-reset-token')
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject used token', async () => {
      await resetToken.markAsUsed();

      const response = await request(app)
        .get('/api/auth/verify-reset-token')
        .query({ token: resetToken.rawToken })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject expired token', async () => {
      await PasswordResetToken.findByIdAndUpdate(resetToken._id, {
        expiresAt: new Date(Date.now() - 1000)
      });

      const response = await request(app)
        .get('/api/auth/verify-reset-token')
        .query({ token: resetToken.rawToken })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/reset-password', () => {
    let user;
    let resetToken;

    beforeEach(async () => {
      user = await User.create({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });

      const rawToken = PasswordResetToken.generateToken();
      const hashedToken = PasswordResetToken.hashToken(rawToken);

      resetToken = await PasswordResetToken.create({
        userId: user._id,
        token: hashedToken,
        expiresAt: new Date(Date.now() + 3600000)
      });

      resetToken.rawToken = rawToken;
    });

    it('should reset password with valid token', async () => {
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: resetToken.rawToken,
          newPassword: 'newpassword456'
        })
        .expect(200);

      expect(response.body.success).toBe(true);

      const updatedUser = await User.findById(user._id).select('+password');
      const isMatch = await updatedUser.comparePassword('newpassword456');
      expect(isMatch).toBe(true);
    });

    it('should mark token as used after reset', async () => {
      await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: resetToken.rawToken,
          newPassword: 'newpassword456'
        })
        .expect(200);

      const usedToken = await PasswordResetToken.findById(resetToken._id);
      expect(usedToken.used).toBe(true);
      expect(usedToken.usedAt).toBeDefined();
    });

    it('should not reset with invalid token', async () => {
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: 'invalid-token',
          newPassword: 'newpassword456'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should not reset with short password', async () => {
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: resetToken.rawToken,
          newPassword: '123'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should not reset with same password', async () => {
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: resetToken.rawToken,
          newPassword: 'password123'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should require token and newPassword', async () => {
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send({ newPassword: 'newpassword456' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should not reset with used token', async () => {
      await resetToken.markAsUsed();

      const response = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: resetToken.rawToken,
          newPassword: 'newpassword456'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});

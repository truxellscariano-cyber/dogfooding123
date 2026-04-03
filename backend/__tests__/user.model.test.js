const mongoose = require('mongoose');
const User = require('../models/User');
const bcrypt = require('bcrypt');

describe('User Model', () => {
  beforeAll(async () => {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/auth-system-test';
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  describe('User Creation', () => {
    it('should create a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      };

      const user = await User.create(userData);

      expect(user.email).toBe(userData.email);
      expect(user.name).toBe(userData.name);
      expect(user.password).not.toBe(userData.password);
    });

    it('should fail to create user without required fields', async () => {
      const userData = {
        email: 'test@example.com'
      };

      let error;
      try {
        await User.create(userData);
      } catch (e) {
        error = e;
      }

      expect(error).toBeDefined();
      expect(error.name).toBe('ValidationError');
    });

    it('should fail to create user with duplicate email', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      };

      await User.create(userData);

      let error;
      try {
        await User.create(userData);
      } catch (e) {
        error = e;
      }

      expect(error).toBeDefined();
      expect(error.code).toBe(11000);
    });
  });

  describe('Password Hashing', () => {
    it('should hash password before saving', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      };

      const user = await User.create(userData);
      const isHashed = await bcrypt.compare('password123', user.password);

      expect(isHashed).toBe(true);
    });

    it('should compare password correctly', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      };

      const user = await User.create(userData);
      const userWithPassword = await User.findById(user._id).select('+password');

      const isMatch = await userWithPassword.comparePassword('password123');
      const isWrongMatch = await userWithPassword.comparePassword('wrongpassword');

      expect(isMatch).toBe(true);
      expect(isWrongMatch).toBe(false);
    });
  });

  describe('Password Reset Token', () => {
    it('should generate a reset token', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      };

      const user = await User.create(userData);
      const resetToken = user.getResetPasswordToken();

      expect(resetToken).toBeDefined();
      expect(typeof resetToken).toBe('string');
      expect(resetToken.length).toBe(64);
    });

    it('should set reset token expiry to 1 hour', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      };

      const user = await User.create(userData);
      user.getResetPasswordToken();
      await user.save({ validateBeforeSave: false });

      const userWithToken = await User.findById(user._id)
        .select('+resetPasswordToken +resetPasswordExpire');

      const expiryTime = userWithToken.resetPasswordExpire.getTime();
      const now = Date.now();
      const oneHour = 60 * 60 * 1000;

      expect(expiryTime).toBeGreaterThan(now);
      expect(expiryTime).toBeLessThanOrEqual(now + oneHour + 1000);
    });

    it('should validate reset token correctly', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      };

      const user = await User.create(userData);
      user.getResetPasswordToken();
      await user.save({ validateBeforeSave: false });

      const userWithToken = await User.findById(user._id)
        .select('+resetPasswordToken +resetPasswordExpire +resetPasswordUsed');

      expect(userWithToken.isResetTokenValid()).toBe(true);

      userWithToken.resetPasswordUsed = true;
      expect(userWithToken.isResetTokenValid()).toBe(false);
    });
  });
});

const PasswordResetToken = require('../../../src/models/PasswordResetToken');
const mongoose = require('mongoose');

describe('PasswordResetToken Model', () => {
  const userId = new mongoose.Types.ObjectId();

  describe('Token Generation', () => {
    it('should generate a random token', () => {
      const token1 = PasswordResetToken.generateToken();
      const token2 = PasswordResetToken.generateToken();

      expect(token1).toBeDefined();
      expect(token2).toBeDefined();
      expect(token1).not.toBe(token2);
      expect(token1.length).toBe(64);
    });

    it('should hash token consistently', () => {
      const rawToken = 'test-token-123';
      const hash1 = PasswordResetToken.hashToken(rawToken);
      const hash2 = PasswordResetToken.hashToken(rawToken);

      expect(hash1).toBe(hash2);
      expect(hash1).not.toBe(rawToken);
      expect(hash1.length).toBe(64);
    });

    it('should produce different hashes for different tokens', () => {
      const hash1 = PasswordResetToken.hashToken('token1');
      const hash2 = PasswordResetToken.hashToken('token2');

      expect(hash1).not.toBe(hash2);
    });
  });

  describe('Token Creation', () => {
    it('should create a password reset token', async () => {
      const rawToken = PasswordResetToken.generateToken();
      const hashedToken = PasswordResetToken.hashToken(rawToken);

      const token = await PasswordResetToken.create({
        userId,
        token: hashedToken,
        expiresAt: new Date(Date.now() + 3600000)
      });

      expect(token.userId.toString()).toBe(userId.toString());
      expect(token.token).toBe(hashedToken);
      expect(token.used).toBe(false);
      expect(token.expiresAt).toBeDefined();
    });

    it('should require userId', async () => {
      const tokenData = {
        token: 'some-token',
        expiresAt: new Date(Date.now() + 3600000)
      };

      await expect(PasswordResetToken.create(tokenData)).rejects.toThrow();
    });

    it('should require token', async () => {
      const tokenData = {
        userId,
        expiresAt: new Date(Date.now() + 3600000)
      };

      await expect(PasswordResetToken.create(tokenData)).rejects.toThrow();
    });
  });

  describe('Token Expiration', () => {
    it('should return true for expired token', async () => {
      const rawToken = PasswordResetToken.generateToken();
      const hashedToken = PasswordResetToken.hashToken(rawToken);

      const token = await PasswordResetToken.create({
        userId,
        token: hashedToken,
        expiresAt: new Date(Date.now() - 1000)
      });

      expect(token.isExpired()).toBe(true);
    });

    it('should return false for valid token', async () => {
      const rawToken = PasswordResetToken.generateToken();
      const hashedToken = PasswordResetToken.hashToken(rawToken);

      const token = await PasswordResetToken.create({
        userId,
        token: hashedToken,
        expiresAt: new Date(Date.now() + 3600000)
      });

      expect(token.isExpired()).toBe(false);
    });
  });

  describe('Mark as Used', () => {
    it('should mark token as used', async () => {
      const rawToken = PasswordResetToken.generateToken();
      const hashedToken = PasswordResetToken.hashToken(rawToken);

      const token = await PasswordResetToken.create({
        userId,
        token: hashedToken,
        expiresAt: new Date(Date.now() + 3600000)
      });

      await token.markAsUsed();

      expect(token.used).toBe(true);
      expect(token.usedAt).toBeDefined();
    });
  });
});

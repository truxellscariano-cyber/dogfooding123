import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import './AuthPages.css';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [isValidToken, setIsValidToken] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setError('无效的重置链接，请重新请求密码重置');
        setVerifying(false);
        return;
      }

      try {
        const response = await authAPI.verifyResetToken(token);
        setIsValidToken(true);
        setUserEmail(response.data.data?.email || '');
      } catch (err) {
        const errorMessage = err.response?.data?.message || '验证链接时发生错误';
        setError(errorMessage);
        setIsValidToken(false);
      } finally {
        setVerifying(false);
      }
    };

    verifyToken();
  }, [token]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.newPassword) {
      newErrors.newPassword = '请输入新密码';
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = '密码至少需要6个字符';
    }

    if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = '两次输入的密码不一致';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await authAPI.resetPassword({
        token,
        newPassword: formData.newPassword
      });
      setMessage(response.data.message);
      setResetSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || '重置密码时发生错误，请稍后重试';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <div className="auth-page">
        <div className="auth-form-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>正在验证重置链接...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isValidToken) {
    return (
      <div className="auth-page">
        <div className="auth-form-container">
          <div className="invalid-token-state">
            <div className="error-icon">❌</div>
            <h2>链接无效或已过期</h2>
            <p>{error || '此密码重置链接已失效'}</p>
            <Link to="/forgot-password" className="submit-btn">
              重新请求重置链接
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (resetSuccess) {
    return (
      <div className="auth-page">
        <div className="auth-form-container">
          <div className="success-state">
            <div className="success-icon">✅</div>
            <h2>密码重置成功</h2>
            <p>{message}</p>
            <p className="redirect-message">3秒后自动跳转到登录页面...</p>
            <Link to="/login" className="submit-btn">
              立即登录
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-form-container">
        <h2>设置新密码</h2>
        {userEmail && (
          <p className="user-email">正在为 <strong>{userEmail}</strong> 重置密码</p>
        )}

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="newPassword">新密码</label>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              placeholder="请输入新密码（至少6个字符）"
              disabled={loading}
              className={errors.newPassword ? 'error' : ''}
            />
            {errors.newPassword && <span className="error-message">{errors.newPassword}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">确认新密码</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="请再次输入新密码"
              disabled={loading}
              className={errors.confirmPassword ? 'error' : ''}
            />
            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? '重置中...' : '重置密码'}
          </button>

          <div className="form-footer">
            <Link to="/login">返回登录</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;

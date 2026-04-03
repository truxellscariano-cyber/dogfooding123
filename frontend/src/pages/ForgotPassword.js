import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import './AuthPages.css';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [emailError, setEmailError] = useState('');

  const validateEmail = () => {
    if (!email) {
      setEmailError('请输入邮箱地址');
      return false;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setEmailError('请输入有效的邮箱地址');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateEmail()) return;

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const response = await authAPI.forgotPassword(email);
      setMessage(response.data.message);
      setEmail('');
    } catch (err) {
      const errorMessage = err.response?.data?.message || '发送请求时发生错误，请稍后重试';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-form-container">
        <h2>忘记密码</h2>
        <p className="auth-description">
          请输入您的注册邮箱，我们将向您发送密码重置链接。
        </p>

        {message && (
          <div className="alert alert-success">
            {message}
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">邮箱地址</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError('');
              }}
              placeholder="请输入注册邮箱"
              disabled={loading}
              className={emailError ? 'error' : ''}
            />
            {emailError && <span className="error-message">{emailError}</span>}
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? '发送中...' : '发送重置链接'}
          </button>

          <div className="form-footer">
            <Link to="/login">返回登录</Link>
          </div>
        </form>

        <div className="security-notice">
          <p>🔒 安全提示：</p>
          <ul>
            <li>重置链接将在1小时后过期</li>
            <li>每个邮箱每15分钟最多发送3次</li>
            <li>如果未收到邮件，请检查垃圾邮件文件夹</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

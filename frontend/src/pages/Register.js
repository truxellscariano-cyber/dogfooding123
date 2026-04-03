import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RegisterForm from '../components/RegisterForm';
import { authAPI } from '../services/api';
import './AuthPages.css';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleRegister = async (formData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await authAPI.register(formData);
      const { user, token } = response.data.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      navigate('/dashboard');
    } catch (err) {
      const errorMessage = err.response?.data?.message || '注册失败，请稍后重试';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-content">
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}
        <RegisterForm onSubmit={handleRegister} loading={loading} />
      </div>
    </div>
  );
};

export default Register;

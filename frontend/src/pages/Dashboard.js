import React from 'react';
import { useNavigate } from 'react-router-dom';
import './AuthPages.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <h1>欢迎回来，{user.username || '用户'}！</h1>
        <div className="user-info">
          <p><strong>用户名：</strong>{user.username}</p>
          <p><strong>邮箱：</strong>{user.email}</p>
        </div>
        <button onClick={handleLogout} className="submit-btn logout-btn">
          退出登录
        </button>
      </div>
    </div>
  );
};

export default Dashboard;

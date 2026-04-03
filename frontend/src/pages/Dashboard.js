import React, { useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await authAPI.getCurrentUser();
      setUser(response.data.user);
    } catch (err) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  const containerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    padding: '1rem',
  };

  const cardStyle = {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '16px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
    width: '100%',
    maxWidth: '500px',
    textAlign: 'center',
  };

  const titleStyle = {
    fontSize: '1.875rem',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '1rem',
  };

  const infoStyle = {
    backgroundColor: '#f3f4f6',
    padding: '1rem',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    textAlign: 'left',
  };

  const labelStyle = {
    fontWeight: '600',
    color: '#4b5563',
    fontSize: '0.875rem',
    marginBottom: '0.25rem',
  };

  const valueStyle = {
    color: '#1f2937',
    fontSize: '1rem',
  };

  const buttonStyle = {
    padding: '0.75rem 2rem',
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
  };

  const loadingStyle = {
    textAlign: 'center',
    color: 'white',
    fontSize: '1.25rem',
  };

  if (loading) {
    return (
      <div style={containerStyle}>
        <p style={loadingStyle}>Loading...</p>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h1 style={titleStyle}>Welcome, {user?.username}!</h1>
        <div style={infoStyle}>
          <div style={{ marginBottom: '0.75rem' }}>
            <p style={labelStyle}>Username</p>
            <p style={valueStyle}>{user?.username}</p>
          </div>
          <div>
            <p style={labelStyle}>Email</p>
            <p style={valueStyle}>{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} style={buttonStyle}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Dashboard;

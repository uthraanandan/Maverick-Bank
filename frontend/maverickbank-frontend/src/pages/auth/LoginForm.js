import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from "../../services/authService";

import { AuthContext } from '../../contexts/AuthContext';

import './LoginForm.css'; 

const LoginForm = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const { setAuthData } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    

    try {
      const data = await authService.login({ username, password });
      setAuthData({
        token: data.token,
        role: data.role,
        username,
        customerId: data.customerId, 
      });
        
      if (data.role === 'ROLE_CUSTOMER') {
        navigate('/customer');
      } else if (data.role === 'ROLE_EMPLOYEE') {
        navigate('/employee');
      } else if (data.role === 'ROLE_ADMIN') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }  catch (err) {
  setError('Invalid username or password');
}

  };
  const containerStyle = {
    position: 'relative',
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px',
    boxSizing: 'border-box',
    backgroundImage: `url('/images/bank-bg.jpg')`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  };

  const overlayStyle = {
    content: '""',
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    zIndex: 0,
  };

  return (
    <div className="login-container" style={containerStyle}>
      <div style={overlayStyle} />

      <form
        className="auth-form login-form"
        style={{ position: 'relative', zIndex: 1 }}
        onSubmit={handleSubmit}
        noValidate
      >
        <img
          src="/images/maverickbank-logo.png"
          alt="Maverick Bank Logo"
          className="auth-logo"
        />
        
        <h2>LOGIN</h2>

        {error && <p className="error-message">{error}</p>}

        <label htmlFor="username">Username:</label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoFocus
          placeholder="Enter your username"
          autoComplete="off" 
        />

        <label htmlFor="password">Password:</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          placeholder="Enter your password"
          autoComplete="new-password"
        />

        <button type="submit">Login</button>

        <p>
          Don&apos;t have an account? <Link to="/register">Register here</Link>
        </p>
      </form>
    </div>
  );
};

export default LoginForm;

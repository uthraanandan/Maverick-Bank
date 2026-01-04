import React, { useState } from "react";
import { useNavigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../api/api";
import "./CustomerDashboard.css";

const CustomerDashboard = () => {
  const { authData, logout } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  const handleViewProfile = async (e) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password");
      return;
    }

    try {
      setLoading(true);

      const loginResponse = await api.post("/auth/login", {
        username,
        password,
      });
      const token = loginResponse.data.token;

      const profileResponse = await api.get(
        `/customers/username/${username}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      navigate("/customer/profile", {
        state: { profile: profileResponse.data },
      });
    } catch {
      setError("Invalid username or password, or profile not found.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <img
          src="/images/maverickbank-logo.png"
          alt="Maverick Bank Logo"
          className="dashboard-logo"
          onClick={() => navigate("/customer")}
        />

        <div className="dashboard-nav">
          <button className="home-btn" onClick={() => navigate("/home")}>
            Home
          </button>
          <button className="highlight-btn" onClick={() => navigate("/customer/manage-accounts")}>
            Manage Accounts
          </button>
          <button className="highlight-btn" onClick={() => navigate("/customer/beneficiaries")}>
            Beneficiaries
          </button>
          <button className="highlight-btn" onClick={() => navigate("/customer/create-loan-applications")}>
            Loan Applications
          </button>
          <button className="highlight-btn" onClick={() => navigate("/customer/manage-transactions")}>
            Transactions
          </button>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

     
      <div className="welcome-section">
        <h1>Welcome, {authData?.username}</h1>
        <div className="welcome-symbol">👤</div>
      </div>

     
      <form onSubmit={handleViewProfile} className="profile-form">
        <label htmlFor="usernameInput">
          Enter Username and Password to View Profile
        </label>

        <input
          id="usernameInput"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          required
        />

        <input
          id="passwordInput"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
        />

        <button type="submit">View Profile</button>

        {error && <p className="error-message">{error}</p>}
        {loading && <p className="loading">Loading...</p>}
      </form>

      <Outlet />
    </div>
  );
};

export default CustomerDashboard;

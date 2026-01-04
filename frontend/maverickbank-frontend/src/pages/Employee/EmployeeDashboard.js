import React, { useState } from "react";
import { useNavigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../api/api";
import "./EmployeeDashboard.css";

const EmployeeDashboard = () => {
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
        `/employees/username/${username}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      navigate("/employee/profile", {
        state: { profile: profileResponse.data },
      });
    } catch {
      setError("Invalid username or password, or profile not found.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="employee-dashboard-container">
      <header className="employee-dashboard-header">
        <img
          src="/images/maverickbank-logo.png"
          alt="Maverick Bank Logo"
          className="employee-dashboard-logo"
          onClick={() => navigate("/employee")}
        />

        <div className="employee-dashboard-nav">
          <button className="home-btn" onClick={() => navigate("/home")}>
            Home
          </button>
          <button onClick={() => navigate("/employee/manage-customers")}>
            Manage Customers
          </button>
          <button onClick={() => navigate("/employee/manage-loans")}>
            Manage Loans
          </button>
          <button onClick={() => navigate("/employee/manage-accounts")}>
            Manage Accounts
          </button>
          <button onClick={() => navigate("/employee/manage-transactions")}>
            Manage Transactions
          </button>
          <button onClick={() => navigate("/employee/manage-branches")}>
            Manage Branches
          </button>
          <button className="employee-logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      
      <div className="employee-welcome-section">
        <h1>Welcome, {authData?.username}</h1>
        <div className="employee-welcome-symbol">👔</div>
      </div>

      
      <form onSubmit={handleViewProfile} className="profile-form" noValidate>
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

export default EmployeeDashboard;

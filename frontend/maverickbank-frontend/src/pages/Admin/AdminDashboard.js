import React from "react";
import { useNavigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const { authData, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  return (
    <div className="dashboard-container">
      
      <header className="dashboard-header">
        <img
          src="/images/maverickbank-logo.png"
          alt="Maverick Bank Logo"
          className="dashboard-logo"
          onClick={() => navigate("/admin")}
        />
        <div className="dashboard-nav">
          <button className="home-btn" onClick={() => navigate("/home")}>Home</button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

  
      <div className="welcome-section">
        <h1>Welcome, {authData?.username}</h1>
        <div className="welcome-symbol">🛡️</div>
      </div>

     
      <div className="feature-cards-container">
        <div className="feature-card">
          <h2>Loans</h2>
          <p>View the loan details here</p>
          <button onClick={() => navigate("/admin/loans")}>Go to Loans</button>
        </div>
        <div className="feature-card">
          <h2>Transactions</h2>
          <p>View all transactions here</p>
          <button onClick={() => navigate("/admin/transactions")}>Go to Transactions</button>
        </div>
        <div className="feature-card">
          <h2>Beneficiaries</h2>
          <p>Manage all beneficiaries here</p>
          <button onClick={() => navigate("/admin/beneficiaries")}>Go to Beneficiaries</button>
        </div>
        <div className="feature-card">
          <h2>Branches</h2>
          <p>View branch locations and info</p>
          <button onClick={() => navigate("/admin/branches")}>Go to Branches</button>
        </div>
        <div className="feature-card">
          <h2>Employees</h2>
          <p>Manage employee details</p>
          <button onClick={() => navigate("/admin/employees")}>Go to Employees</button>
        </div>
        <div className="feature-card">
          <h2>Customers</h2>
          <p>View and manage customers</p>
          <button onClick={() => navigate("/admin/customers")}>Go to Customers</button>
        </div>
        <div className="feature-card">
        <h2>Accounts</h2>
        <p>View and manage all accounts</p>
        <button onClick={() => navigate("/admin/accounts")}>Go to Accounts</button>
      </div>
      <div className="feature-card">
      <h2>Loan Applications</h2>
      <p>Manage loan applications</p>
      <button onClick={() => navigate("/admin/loan-applications")}>
        Go to Loan Applications
      </button>
      
    </div>
    <div className="feature-card">
    <h2>User Accounts</h2>
    <p>Manage user accounts and roles</p>
    <button onClick={() => navigate("/admin/user-accounts")}>Go to User Accounts</button>
  </div>
    


      </div>

      <Outlet />
    </div>
  );
};

export default AdminDashboard;

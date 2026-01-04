import React, { useEffect, useState, useCallback, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import accountService from '../../../services/accountService';
import { AuthContext } from "../../../contexts/AuthContext";

const Accounts = () => {
  const location = useLocation();
  const profile = location.state?.profile;
  const { authData } = useContext(AuthContext);
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [accountsError, setAccountsError] = useState("");
  const [hoveredRow, setHoveredRow] = useState(null);

  const fetchAccounts = useCallback(async () => {
    if (!authData?.customerId) return;
    try {
      setLoadingAccounts(true);
      setAccountsError("");
      const res = await accountService.getCustomerAccounts(authData.customerId);
     setAccounts(res || []);
    } catch {
      setAccountsError("Failed to fetch accounts.");
    } finally {
      setLoadingAccounts(false);
    }
  }, [authData?.customerId]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  if (!authData?.customerId) {
    return (
      <p style={{ color: "#fff", textAlign: "center", padding: 20 }}>
        Please log in to view accounts.
      </p>
    );
  }

  return (
    <div style={containerStyle}>
      <h2 style={headerStyle}>Your Accounts</h2>

      {loadingAccounts ? (
        <p>Loading accounts...</p>
      ) : accountsError ? (
        <p style={{ color: "#ff595e" }}>{accountsError}</p>
      ) : accounts.length === 0 ? (
        <p>No accounts found.</p>
      ) : (
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={rightThStyle}>Account ID</th>
              <th style={leftThStyle}>Account Type</th>
              <th style={centerThStyle}>Balance</th>
              <th style={leftThStyle}>Status</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((acc, idx) => (
              <tr
                key={acc.id}
                style={hoveredRow === idx ? { ...tableRowStyle, ...trHoverStyle } : tableRowStyle}
                onMouseEnter={() => setHoveredRow(idx)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                <td style={rightTdStyle}>{acc.id}</td>
                <td style={leftTdStyle}>{acc.accountType}</td>
                <td style={centerTdStyle}>{acc.balance}</td>
                <td style={leftTdStyle}>{acc.status || "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div style={buttonContainerStyle}>
        <button
          onClick={() => navigate("/customer/profile", { state: { profile } })}
          style={backButtonStyle}
        >
          Go Back to Profile
        </button>
      </div>
    </div>
  );
};
const containerStyle = {
  maxWidth: 800,
  margin: "40px auto",
  padding: 30,
  borderRadius: 12,
  backgroundColor: "#14213d",
  color: "#fff",
  textAlign: "center",
  fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
  boxShadow: "0 8px 25px rgba(20, 33, 61, 0.75)",
};

const headerStyle = {
  fontSize: "2rem",
  fontWeight: "700",
  marginBottom: 30,
  letterSpacing: 1.3,
};

const tableStyle = {
  width: "100%",
  borderCollapse: "separate",
  borderSpacing: 0,
  background: "#1a2235",
  borderRadius: "10px",
  boxShadow: "0 2px 10px rgba(20,33,61,0.12)",
  overflow: "hidden",
  marginBottom: 20,
};

const thStyle = {
  backgroundColor: "#22304a",
  color: "#aabbff",
  padding: "12px 20px",
  fontWeight: "700",
  fontSize: "1rem",
  borderBottom: "2px solid #2c3856",
};

const rightThStyle = {
  ...thStyle,
  textAlign: "center",
};

const leftThStyle = {
  ...thStyle,
  textAlign: "left",
};

const centerThStyle = {
  ...thStyle,
  textAlign: "center",
};

const tableRowStyle = {
  backgroundColor: "#1f2a52",
  transition: "box-shadow 0.18s, background-color 0.18s",
};

const trHoverStyle = {
  backgroundColor: "#27355b",
  boxShadow: "0 0 20px 3px #4681f4b3",
  zIndex: 2,
  position: "relative",
};

const tdStyle = {
  padding: "12px 20px",
  color: "#d1d9ff",
  fontSize: "1rem",
  borderBottom: "1px solid #2c3856",
};

const rightTdStyle = {
  ...tdStyle,
  textAlign: "center",
};

const leftTdStyle = {
  ...tdStyle,
  textAlign: "left",
};

const centerTdStyle = {
  ...tdStyle,
  textAlign: "center",
};

const buttonContainerStyle = {
  display: "flex",
  justifyContent: "center",
  marginTop: 30,
};

const backButtonStyle = {
  padding: "11px 28px",
  borderRadius: 8,
  backgroundColor: "#397ab3",
  border: "none",
  fontWeight: "700",
  color: "#e6f0ff",
  cursor: "pointer",
  fontSize: "1rem",
  transition: "background-color 0.3s ease",
};

export default Accounts;

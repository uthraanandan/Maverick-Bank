import React, { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../../api/api";

const Transactions = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const storedProfile = JSON.parse(localStorage.getItem("profile")); 
  const profile = location.state?.profile || storedProfile;

  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [miniStatement, setMiniStatement] = useState([]);
  const [showMiniStatementSection, setShowMiniStatementSection] = useState(false);
  const [error, setError] = useState("");
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [loadingMini, setLoadingMini] = useState(false);
  const [hoveredRow, setHoveredRow] = useState(null); 

  const fetchTransactions = useCallback(async () => {
    try {
      setLoadingTransactions(true);
      const token = localStorage.getItem("token");
      const res = await api.get(`/transactions/customer/${profile.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTransactions(res.data || []);
    } catch {
      setError("Failed to fetch transactions.");
    } finally {
      setLoadingTransactions(false);
    }
  }, [profile?.id]);

  const fetchAccounts = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.get(`/accounts/customer/${profile.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAccounts(res.data || []);
    } catch {
      setError("Failed to fetch accounts.");
    }
  }, [profile?.id]);

  useEffect(() => {
    if (profile) {
      localStorage.setItem("profile", JSON.stringify(profile)); 
      fetchTransactions();
      fetchAccounts();
    }
  }, [profile, fetchTransactions, fetchAccounts]);

  const fetchMiniStatement = async () => {
    if (!selectedAccountId) {
      setError("Please select an account.");
      return;
    }
    try {
      setError("");
      setLoadingMini(true);
      const token = localStorage.getItem("token");
      const res = await api.get(
        `/transactions/account/${selectedAccountId}/mini-statement`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMiniStatement(res.data || []);
    } catch {
      setError("Failed to fetch mini statement.");
    } finally {
      setLoadingMini(false);
    }
  };

  if (!profile) {
    return <p style={{ textAlign: "center", color: "#fff" }}>No profile found. Please log in again.</p>;
  }

  return (
    <div style={containerStyle}>
      <h2 style={headerStyle}>Transactions for {profile.name}</h2>
      {error && <p style={{ color: "#ff4c4c", fontWeight: "600" }}>{error}</p>}
      <h3 style={sectionHeaderStyle}>All Transactions</h3>
      {loadingTransactions ? (
        <p>Loading transactions...</p>
      ) : transactions.length === 0 ? (
        <p>No transactions found.</p>
      ) : (
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={rightThStyle}>ID</th>
              <th style={leftThStyle}>Type</th>
              <th style={rightThStyle}>Amount</th>
              <th style={dateThStyle}>Date</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t, idx) => (
              <tr
                key={t.id}
                style={hoveredRow === idx ? { ...trStyle, ...trHoverStyle } : trStyle}
                onMouseEnter={() => setHoveredRow(idx)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                <td style={rightTdStyle}>{t.id}</td>
                <td style={leftTdStyle}>{t.type}</td>
                <td style={rightTdStyle}>{t.amount}</td>
                <td style={dateTdStyle}>{t.transactionDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!showMiniStatementSection ? (
        <div style={buttonGroupStyle}>
          <button onClick={() => setShowMiniStatementSection(true)} style={sectionButtonStyle}>
            Show Mini Statement
          </button>
          <button
            onClick={() => navigate("/customer/profile", { state: { profile } })}
            style={buttonStyle}
          >
            Go Back to Profile
          </button>
        </div>
      ) : (
        <div style={{ marginTop: 30, width: "100%" }}>
          <h3 style={sectionHeaderStyle}>Mini Statement</h3>
          <div style={miniStatementControlGroupStyle}>
            <select
              value={selectedAccountId}
              onChange={(e) => {
                setSelectedAccountId(e.target.value);
                setMiniStatement([]); 
              }}
              style={miniSelectStyle}
            >
              <option value="">-- Select Account --</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.accountType} - {acc.id} (Balance: {acc.balance})
                </option>
              ))}
            </select>
            <button onClick={fetchMiniStatement} style={miniViewButtonStyle}>
              View Mini Statement
            </button>
          </div>

          {loadingMini ? (
            <p>Loading mini statement...</p>
          ) : miniStatement.length > 0 ? (
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={rightThStyle}>ID</th>
                  <th style={leftThStyle}>Type</th>
                  <th style={rightThStyle}>Amount</th>
                  <th style={dateThStyle}>Date</th>
                </tr>
              </thead>
              <tbody>
                {miniStatement.map((t) => (
                  <tr
                    key={t.id}
                    style={trStyle}
                  >
                    <td style={rightTdStyle}>{t.id}</td>
                    <td style={leftTdStyle}>{t.type}</td>
                    <td style={rightTdStyle}>{t.amount}</td>
                    <td style={dateTdStyle}>{t.transactionDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No mini statement found.</p>
          )}
        
          <div style={buttonMiniGroupStyle}>
            <button
              onClick={() => setShowMiniStatementSection(false)}
              style={sectionButtonStyle}
            >
              Back to Transactions
            </button>
            <button
              onClick={() => navigate("/customer/profile", { state: { profile } })}
              style={buttonStyle}
            >
              Go Back to Profile
            </button>
          </div>
        </div>
      )}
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
  marginBottom: 24,
  letterSpacing: 1.3,
};

const sectionHeaderStyle = {
  fontSize: "1.4rem",
  fontWeight: "600",
  marginBottom: 16,
  marginTop: 30,
  borderBottom: "2px solid #397ab3", 
  paddingBottom: 6,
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
  textAlign: "center",
};

const dateThStyle = {
  ...leftThStyle,
  textAlign: "center",
  minWidth: "200px",
};

const trStyle = {
  backgroundColor: "#22304a",
  transition: "box-shadow 0.18s, background-color 0.18s",
};

const trHoverStyle = {
  backgroundColor: "#27355b",
  boxShadow: "0 0 20px 2px #4681f4bb", 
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
  minWidth: "90px",
};

const leftTdStyle = {
  ...tdStyle,
  textAlign: "center",
};

const dateTdStyle = {
  ...leftTdStyle,
  textAlign: "center",
  minWidth: "200px",
};


const buttonGroupStyle = {
  display: "flex",
  justifyContent: "center",
  gap: "20px",
  margin: "28px 0",
};

const buttonMiniGroupStyle = {
  display: "flex",
  justifyContent: "center",
  gap: "20px",
  margin: "28px 0 0 0",
  flexWrap: "wrap"
};

const miniStatementControlGroupStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "10px",
  margin: "20px 0",
};

const miniSelectStyle = {
  padding: "8px 10px",
  borderRadius: 6,
  border: "1px solid #397ab3",
  backgroundColor: "#14213d",
  color: "#7faaff",
  fontWeight: "600",
  fontSize: "1rem",
  minWidth: 200,
  maxWidth: 220,
};

const miniViewButtonStyle = {
  padding: "8px 16px",
  borderRadius: 8,
  backgroundColor: "#4681f4",
  border: "none",
  fontWeight: "700",
  color: "#e6f0ff",
  cursor: "pointer",
  fontSize: "1rem",
  transition: "background-color 0.3s",
};

const sectionButtonStyle = {
  padding: "10px 22px",
  borderRadius: 8,
  backgroundColor: "#397ab3",
  border: "none",
  fontWeight: "700",
  color: "#e6f0ff",
  cursor: "pointer",
  fontSize: "1rem",
  transition: "background-color 0.3s",
};

const buttonStyle = {
  padding: "10px 22px",
  borderRadius: 8,
  backgroundColor: "#397ab3",
  border: "none",
  fontWeight: "700",
  color: "#e6f0ff",
  cursor: "pointer",
  fontSize: "1rem",
  transition: "background-color 0.3s",
};

export default Transactions;

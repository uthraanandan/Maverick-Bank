import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import transactionService from "../../services/transactionService";

const EmployeeManageTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(null);

  const navigate = useNavigate();

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const getAllTransactions = async () => {
    resetMessages();
    setLoading(true);
    setMode("getAll");
    try {
      const data = await transactionService.getAll();
      setTransactions(data);
      setSuccess("Fetched all transactions successfully ✅");
    } catch {
      setError("Failed to fetch transactions ❌");
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const getTransactionById = async () => {
    if (!selectedId || Number(selectedId) < 1) {
      setError("Please enter a valid transaction ID");
      return;
    }
    resetMessages();
    setLoading(true);
    try {
      const data = await transactionService.getById(selectedId);
      if (data) {
        setTransactions([data]);
        setSuccess(`Transaction with ID ${selectedId} fetched successfully ✅`);
      } else {
        setError("Transaction not found ❌");
        setTransactions([]);
      }
    } catch {
      setError("Transaction not found ❌");
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Manage Transactions</h2>
      <div style={styles.controls}>
        <button onClick={getAllTransactions} style={styles.button}>
          Get All Transactions
        </button>
        <button onClick={() => setMode("getById")} style={styles.button}>
          Get Transaction By ID
        </button>
      </div>
      {mode === "getById" && (
        <div style={styles.form}>
          <h3 style={styles.formHeading}>Get Transaction By ID</h3>
          <input
            type="number"
            placeholder="Enter Transaction ID"
            value={selectedId}
            min="1"
            onChange={(e) => setSelectedId(e.target.value)}
            style={styles.input}
          />
          <button onClick={getTransactionById} style={styles.buttonForm}>
            Fetch
          </button>
        </div>
      )}
      {error && <p style={styles.error}>{error}</p>}
      {success && <p style={styles.success}>{success}</p>}
      {loading && <p style={styles.loading}>Loading...</p>}
      {(mode === "getAll" || mode === "getById") && (
        <div>
          <h3 style={styles.listHeading}>Transactions</h3>
          {transactions.length === 0 ? (
            <p style={styles.infoText}>No transactions available</p>
          ) : (
            transactions.map((t) => (
              <div key={t.id} style={styles.transactionCard}>
                <p>
                  <strong>ID:</strong> {t.id}
                </p>
                <p>
                  <strong>Type:</strong> {t.type}
                </p>
                <p>
                  <strong>Amount:</strong> {t.amount}
                </p>
                <p>
                  <strong>Transaction Date:</strong>{" "}
                  {t.transactionDate || "N/A"}
                </p>
                <p>
                  <strong>Account ID:</strong> {t.accountId || "N/A"}
                </p>
                {t.destinationAccountNumber && (
                  <p>
                    <strong>Destination Account:</strong>{" "}
                    {t.destinationAccountNumber}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}
      <div style={{ marginTop: 30, textAlign: "center" }}>
        <button
          onClick={() => navigate("/employee")}
          style={styles.goBackButton}
        >
          ⬅ Go Back to Dashboard
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: 900,
    margin: "30px auto",
    padding: 20,
    fontFamily: "Arial, sans-serif",
    color: "#fff",
    backgroundColor: "#14213d",
    borderRadius: 8,
    boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
  },
  heading: { color: "#fca311", marginBottom: 20, textAlign: "center" },
  controls: {
    display: "flex",
    justifyContent: "center",
    marginBottom: 20,
    gap: 12,
  },
  button: {
    flex: 1,
    minWidth: 180,
    backgroundColor: "#fca311",
    border: "none",
    borderRadius: 5,
    color: "#0a0f2a",
    padding: "10px 16px",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(252,163,17,0.5)",
    transition: "background-color 0.25s ease",
    textAlign: "center",
  },
  form: {
    backgroundColor: "#1b2a4a",
    padding: 20,
    borderRadius: 7,
    border: "1px solid #256eff",
    marginBottom: 25,
    maxWidth: 680,
    margin: "0 auto",
  },
  formHeading: {
    marginTop: 0,
    marginBottom: 16,
    fontWeight: 700,
    color: "#fca311",
  },
  input: {
    display: "block",
    width: "100%",
    maxWidth: 320,
    marginBottom: 14,
    padding: 8,
    fontSize: 16,
    borderRadius: 5,
    border: "1px solid #256eff",
    backgroundColor: "#0a0f2a",
    color: "#fff",
  },
  buttonForm: {
    backgroundColor: "#fca311",
    border: "none",
    padding: "10px 18px",
    fontWeight: 700,
    color: "#0a0f2a",
    cursor: "pointer",
    borderRadius: 5,
    boxShadow: "0 4px 12px rgba(252,163,17,0.5)",
  },
  infoText: { color: "#fff", fontWeight: "bold" },
  error: { color: "#ff595e", fontWeight: "700", marginTop: 10 },
  success: { color: "#8ac926", fontWeight: "700", marginTop: 10 },
  loading: { color: "#fca311", fontWeight: "600", marginTop: 10 },
  listHeading: { fontWeight: 700, color: "#fca311", marginBottom: 10 },
  transactionCard: {
    backgroundColor: "#0a0f2a",
    border: "1px solid #256eff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 14,
    boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
    color: "#fff",
  },
  goBackButton: {
    backgroundColor: "#256eff",
    color: "#fff",
    padding: "10px 18px",
    borderRadius: 5,
    fontWeight: 600,
    border: "none",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(37,110,255,0.5)",
  },
};

export default EmployeeManageTransactions;

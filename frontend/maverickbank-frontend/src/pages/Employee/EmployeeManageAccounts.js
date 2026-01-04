import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import accountService from "../../services/accountService"; 

const EmployeeManageAccounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [editingAccount, setEditingAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(null);

  const navigate = useNavigate();

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const getAllAccounts = async () => {
    resetMessages();
    setLoading(true);
    setMode("getAll");
    try {
      const res = await accountService.getAllAccounts(); 
      setAccounts(res);
      setSuccess("Fetched all accounts successfully ✅");
    } catch {
      setError("Failed to fetch accounts");
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  };

  const getAccountById = async () => {
    if (!selectedId || Number(selectedId) < 1) {
      setError("Please enter a valid Account ID");
      return;
    }
    resetMessages();
    setLoading(true);
    try {
      const res = await accountService.getAccountById(selectedId); 
      setAccounts([res]);
      setSuccess(`Account with ID ${selectedId} fetched successfully ✅`);
    } catch {
      setError("Account not found");
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    resetMessages();
    try {
      const res = await accountService.approveAccount(id); 
      setSuccess(res.message || "Account approved successfully ✅");
      getAllAccounts();
    } catch {
      setError("Failed to approve account ❌");
    }
  };

  const handleBalance = async (id) => {
    resetMessages();
    try {
      const res = await accountService.getBalance(id); 
      setBalance(res);
    } catch {
      setError("Failed to fetch balance ❌");
    }
  };

  const handleEdit = (account) => {
    setEditingAccount({ ...account }); 
  };

  const handleUpdate = async () => {
    resetMessages();
    try {
      await accountService.updateAccount(editingAccount.id, editingAccount); 
      setSuccess("Account updated successfully ✅");
      getAllAccounts();
      setEditingAccount(null);
    } catch {
      setError("Failed to update account ❌");
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Manage Accounts (Employee)</h2>
      <div style={styles.controls}>
        <button onClick={getAllAccounts} style={styles.button}>
          Get All Accounts
        </button>
        <button onClick={() => setMode("getById")} style={styles.button}>
          Get Account By ID
        </button>
      </div>
      {mode === "getById" && (
        <div style={styles.form}>
          <h3 style={styles.formHeading}>Get Account By ID</h3>
          <input
            type="number"
            placeholder="Enter Account ID"
            value={selectedId}
            min="1"
            onChange={(e) => setSelectedId(e.target.value)}
            style={styles.input}
          />
          <button onClick={getAccountById} style={styles.buttonForm}>
            Fetch
          </button>
        </div>
      )}
      {error && <p style={styles.error}>{error}</p>}
      {success && <p style={styles.success}>{success}</p>}
      {loading && <p style={styles.loading}>Loading...</p>}
      {balance && (
        <div style={styles.balanceBox}>
          <p>
            <strong>Account ID:</strong> {balance.accountId}
          </p>
          <p>
            <strong>Balance:</strong> ₹{balance.balance}
          </p>
          <button style={styles.buttonForm} onClick={() => setBalance(null)}>
            Back
          </button>
        </div>
      )}
      {(mode === "getAll" || mode === "getById") && (
        <div>
          <h3 style={styles.listHeading}>Accounts</h3>
          {accounts.length === 0 ? (
            <p style={styles.infoText}>No accounts available</p>
          ) : (
            accounts.map((a) => (
              <div key={a.id} style={styles.card}>
                {editingAccount?.id === a.id ? (
                  <>
                    <p>
                      <strong>Type:</strong>{" "}
                      <input
                        type="text"
                        value={editingAccount.accountType}
                        onChange={(e) =>
                          setEditingAccount({
                            ...editingAccount,
                            accountType: e.target.value,
                          })
                        }
                        style={styles.input}
                      />
                    </p>
                    <p>
                      <strong>Number:</strong> {editingAccount.accountNumber}
                    </p>

                    <p>
                      <strong>Balance:</strong>{" "}
                      <input
                        type="number"
                        value={editingAccount.balance}
                        onChange={(e) =>
                          setEditingAccount({
                            ...editingAccount,
                            balance: e.target.value,
                          })
                        }
                        style={styles.input}
                      />
                    </p>
                    <p>
                      <strong>IFSC:</strong> {editingAccount.ifscCode}
                    </p>

                    <p>
                      <strong>Branch:</strong>{" "}
                      <input
                        type="text"
                        value={editingAccount.branchName}
                        onChange={(e) =>
                          setEditingAccount({
                            ...editingAccount,
                            branchName: e.target.value,
                          })
                        }
                        style={styles.input}
                      />
                    </p>

                    <p>
                      <strong>Status:</strong>{editingAccount.status}
                      </p>

                    <div style={{ marginTop: 10 }}>
                      <button style={styles.updateBtn} onClick={handleUpdate}>
                        Save
                      </button>
                      <button
                        style={styles.balanceBtn}
                        onClick={() => setEditingAccount(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p><strong>ID:</strong> {a.id}</p>
                    <p><strong>Type:</strong> {a.accountType}</p>
                    <p><strong>Number:</strong> {a.accountNumber}</p>
                    <p><strong>Balance:</strong> {a.balance}</p>
                    <p><strong>IFSC:</strong> {a.ifscCode}</p>
                    <p><strong>Branch:</strong> {a.branchName}</p>
                    <p><strong>Status:</strong> {a.status}</p>
                    <div style={{ marginTop: 10 }}>
                      {a.status === "PENDING" && (
                        <button
                          onClick={() => handleApprove(a.id)}
                          style={styles.approveBtn}
                        >
                          Approve
                        </button>
                      )}
                      <button
                        style={styles.editBtn}
                        onClick={() => handleEdit(a)}
                      >
                        Update
                      </button>
                      <button
                        style={styles.balanceBtn}
                        onClick={() => handleBalance(a.id)}
                      >
                        Balance
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      )}
      <div style={{ marginTop: 30, textAlign: "center" }}>
        <button onClick={() => navigate("/employee")} style={styles.goBackBtn}>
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
  },
  form: {
    backgroundColor: "#1b2a4a",
    padding: 20,
    borderRadius: 7,
    marginBottom: 25,
    maxWidth: 680,
    margin: "0 auto",
  },
  formHeading: { color: "#fca311", marginBottom: 16, fontWeight: 700 },
  input: {
    width: "100%",
    maxWidth: 320,
    marginBottom: 14,
    padding: 8,
    borderRadius: 5,
    border: "1px solid #256eff",
    backgroundColor: "#0a0f2a",
    color: "#fff",
  },
  buttonForm: {
    backgroundColor: "#256eff",
    border: "none",
    padding: "8px 16px",
    borderRadius: 5,
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
  },
  error: { color: "#ff595e", fontWeight: 700 },
  success: { color: "#8ac926", fontWeight: 700 },
  loading: { color: "#fca311" },
  listHeading: { color: "#fca311", marginBottom: 10 },
  card: {
    backgroundColor: "#0a0f2a",
    border: "1px solid #256eff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 14,
  },
  approveBtn: {
    background: "#4caf50",
    border: "none",
    padding: "6px 12px",
    borderRadius: 5,
    color: "#fff",
    marginRight: 8,
    cursor: "pointer",
  },
  editBtn: {
    background: "#fca311",
    border: "none",
    padding: "6px 12px",
    borderRadius: 5,
    marginRight: 8,
    cursor: "pointer",
  },
  updateBtn: {
    background: "#90be6d",
    border: "none",
    padding: "6px 12px",
    borderRadius: 5,
    marginRight: 8,
    color: "#fff",
    cursor: "pointer",
  },
  balanceBtn: {
    background: "#00b4d8",
    border: "none",
    padding: "6px 12px",
    borderRadius: 5,
    color: "#fff",
    cursor: "pointer",
  },
  balanceBox: {
    backgroundColor: "#1b2a4a",
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  goBackBtn: {
    backgroundColor: "#256eff",
    border: "none",
    padding: "10px 18px",
    borderRadius: 5,
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
  },
};

export default EmployeeManageAccounts;

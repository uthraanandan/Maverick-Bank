import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import accountService from "../../../services/accountService"; 

const AdminAccounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");
  const [editingAccount, setEditingAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [filterType, setFilterType] = useState("ALL");
  const navigate = useNavigate();

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const data = await accountService.getAllAccounts();
      setAccounts(data);
    } catch (error) {
      console.error("Error fetching accounts:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this account?")) return;
    try {
      await accountService.deleteAccount(id);
      alert("Account deleted!");
      setAccounts((prev) => prev.filter((acc) => acc.id !== id));
    } catch (error) {
      console.error("Error deleting account:", error);
    }
  };

  const handleSearch = async () => {
    if (!searchId || Number(searchId) < 1) return alert("Enter an account ID");
    try {
      const data = await accountService.getAccountById(searchId);
      setAccounts([data]);
      setSearchId(""); 
    } catch (error) {
      alert("Account not found!");
      console.error("Error fetching account by ID:", error);
      setSearchId("");
    }
  };

  const handleBalance = async (id) => {
    try {
      const data = await accountService.getBalance(id);
      setBalance(data);
    } catch (error) {
      console.error("Error fetching balance:", error);
    }
  };

  const handleEdit = (account) => {
    setEditingAccount(account);
  };

  const handleUpdate = async () => {
    try {
      await accountService.updateAccount(editingAccount.id, editingAccount);
      alert("Account updated!");
      fetchAccounts();
      setEditingAccount(null);
    } catch (error) {
      console.error("Error updating account:", error);
    }
  };

  const handleApprove = async (id) => {
    try {
      const data = await accountService.approveAccount(id);
      alert(data.message || "Account approved successfully!");
      fetchAccounts();
    } catch (error) {
      console.error("Error approving account:", error);
      alert("Failed to approve account.");
    }
  };
  const filteredAccounts =
    filterType === "ALL"
      ? accounts
      : accounts.filter((acc) => acc.accountType === filterType);

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Accounts Management</h1>
      {balance && (
        <div style={styles.balanceBox}>
          <p>
            <strong>Account ID:</strong> {balance.accountId}
          </p>
          <p>
            <strong>Balance:</strong> ₹{balance.balance}
          </p>
          <button style={styles.backBtn} onClick={() => setBalance(null)}>
            Back
          </button>
        </div>
      )}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="number"
          placeholder="Enter Account ID"
          value={searchId}
          min="1"
          onChange={(e) => setSearchId(e.target.value)}
          style={styles.input}
        />
        <button style={styles.searchBtn} onClick={handleSearch}>
          Search
        </button>
        <button style={styles.refreshBtn} onClick={fetchAccounts}>
          Show All
        </button>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          style={styles.dropdown}
        >
          <option value="ALL">All</option>
          <option value="SAVINGS">Savings</option>
          <option value="CHECKING">Checking</option>
          <option value="FIXED">Fixed</option>
          <option value="RECURRING">Recurring</option>
        </select>
      </div>

      {loading ? (
        <p>Loading accounts...</p>
      ) : filteredAccounts.length === 0 ? (
        <p>No accounts found.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Account Number</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Balance</th>
              <th style={styles.th}>IFSC</th>
              <th style={styles.th}>Branch</th>
              <th style={styles.th}>Customer</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAccounts.map((acc) => (
              <tr key={acc.id} style={styles.tr}>
                <td style={styles.td}>{acc.id}</td>
                <td style={styles.td}>
                  {editingAccount?.id === acc.id ? (
                    <input
                      value={editingAccount.accountNumber}
                      onChange={(e) =>
                        setEditingAccount({
                          ...editingAccount,
                          accountNumber: e.target.value,
                        })
                      }
                    />
                  ) : (
                    acc.accountNumber
                  )}
                </td>
                <td style={styles.td}>
                  {editingAccount?.id === acc.id ? (
                    <select
                      value={editingAccount.accountType}
                      onChange={(e) =>
                        setEditingAccount({
                          ...editingAccount,
                          accountType: e.target.value,
                        })
                      }
                    >
                      <option value="SAVINGS">Savings</option>
                      <option value="CHECKING">Checking</option>
                      <option value="FIXED">Fixed</option>
                      <option value="RECURRING">Recurring</option> 
                    </select>
                  ) : (
                    acc.accountType
                  )}
                </td>
                <td style={styles.td}>
                  {editingAccount?.id === acc.id ? (
                    <input
                      type="number"
                      value={editingAccount.balance}
                      onChange={(e) =>
                        setEditingAccount({
                          ...editingAccount,
                          balance: e.target.value,
                        })
                      }
                    />
                  ) : (
                    acc.balance
                  )}
                </td>
                <td style={styles.td}>
                  {editingAccount?.id === acc.id ? (
                    <input
                      value={editingAccount.ifscCode}
                      onChange={(e) =>
                        setEditingAccount({
                          ...editingAccount,
                          ifscCode: e.target.value,
                        })
                      }
                    />
                  ) : (
                    acc.ifscCode
                  )}
                </td>
                <td style={styles.td}>
                  {editingAccount?.id === acc.id ? (
                    <input
                      value={editingAccount.branchName}
                      onChange={(e) =>
                        setEditingAccount({
                          ...editingAccount,
                          branchName: e.target.value,
                        })
                      }
                    />
                  ) : (
                    acc.branchName
                  )}
                </td>
                <td style={styles.td}>{acc.customerId}</td>
                <td style={styles.td}>{acc.status}</td>
                <td style={styles.td}>
                  {acc.status === "PENDING" && (
                    <button
                      style={styles.approveBtn}
                      onClick={() => handleApprove(acc.id)}
                    >
                      Approve
                    </button>
                  )}
                  {editingAccount?.id === acc.id ? (
                    <button style={styles.updateBtn} onClick={handleUpdate}>
                      Save
                    </button>
                  ) : (
                    <button
                      style={styles.editBtn}
                      onClick={() => handleEdit(acc)}
                    >
                      Update
                    </button>
                  )}
                  <button
                    style={styles.balanceBtn}
                    onClick={() => handleBalance(acc.id)}
                  >
                    Balance
                  </button>
                  <button
                    style={styles.deleteBtn}
                    onClick={() => handleDelete(acc.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <button style={styles.backBtn} onClick={() => navigate("/admin")}>
        Back to Dashboard
      </button>
    </div>
  );
};

const styles = {
  container: {
    padding: "20px",
    color: "#fff",
    background: "#0a0f2a",
    minHeight: "100vh",
    textAlign: "center",
  },
  title: {
    marginBottom: "20px",
    color: "#fca311",
    textShadow: "0px 0px 8px rgba(252, 163, 17, 0.5)",
  },
  balanceBox: {
    marginBottom: "20px",
    padding: "12px",
    background: "#161d38",
    borderRadius: "8px",
    display: "inline-block",
  },
  input: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid #333",
    marginRight: "6px",
  },
  dropdown: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid #333",
    marginLeft: "10px",
    background: "#161d38",
    color: "#fff",
  },
  searchBtn: {
    background: "#4caf50",
    color: "white",
    border: "none",
    padding: "6px 12px",
    marginRight: "6px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  refreshBtn: {
    background: "#2196f3",
    color: "white",
    border: "none",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    background: "#10182f",
    borderRadius: "12px",
    overflow: "hidden",
  },
  th: {
    padding: "12px",
    background: "#161d38",
    color: "#fca311",
    borderBottom: "1px solid #333",
  },
  td: {
    padding: "12px",
    borderBottom: "1px solid #333",
  },
  tr: {
    transition: "background 0.2s ease",
    cursor: "pointer",
  },
  editBtn: {
    background: "#fca311",
    color: "#0a0f2a",
    border: "none",
    padding: "6px 12px",
    marginRight: "6px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  updateBtn: {
    background: "#90be6d",
    color: "white",
    border: "none",
    padding: "6px 12px",
    marginRight: "6px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  balanceBtn: {
    background: "#00b4d8",
    color: "white",
    border: "none",
    padding: "6px 12px",
    marginRight: "6px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  deleteBtn: {
    background: "#d62828",
    color: "white",
    border: "none",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  approveBtn: {
    background: "#4caf50",
    color: "white",
    border: "none",
    padding: "6px 12px",
    marginRight: "6px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  backBtn: {
    marginTop: "20px",
    padding: "10px 18px",
    border: "none",
    borderRadius: "8px",
    background: "#fca311",
    color: "#0a0f2a",
    fontWeight: "bold",
    cursor: "pointer",
  },
};

export default AdminAccounts;

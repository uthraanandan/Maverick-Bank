import React, { useEffect, useState } from "react";
import api from "../../../api/api"; 
import { useNavigate } from "react-router-dom";

const AdminTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  const [editingTx, setEditingTx] = useState(null);
  const [hoveredRow, setHoveredRow] = useState(null);
  const navigate = useNavigate();


  const fetchTransactions = async () => {
    try {
      const response = await api.get("/transactions");
      setTransactions(response.data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);
  const handleSearchById = async () => {
    if (!searchId) return;
    try {
      const response = await api.get(`/transactions/${searchId}`);
      setTransactions([response.data]);
      setSearchId(""); 
    } catch {
      alert("Transaction not found");
      setSearchId(""); 
    }
  };
  const handleFilterType = (type) => {
    setFilterType(type);
  };

  const handleUpdate = async () => {
    try {
      await api.put(`/transactions/${editingTx.id}`, editingTx);
      setTransactions((prev) =>
        prev.map((tx) => (tx.id === editingTx.id ? editingTx : tx))
      );
      alert("Transaction updated!");
      setEditingTx(null);
    } catch (error) {
      console.error("Error updating transaction:", error);
    }
  };
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      await api.delete(`/transactions/${id}`);
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      alert("Transaction deleted!");
    } catch (error) {
      console.error("Error deleting transaction:", error);
    }
  };
  const filteredTransactions =
    filterType === "ALL"
      ? transactions
      : transactions.filter((tx) => tx.type.toUpperCase() === filterType);

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Transactions Management</h1>
      <div style={styles.searchContainer}>
        <input
          type="text"
          placeholder="Search by Transaction ID"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          style={styles.input}
        />
        <button style={styles.searchBtn} onClick={handleSearchById}>
          Search
        </button>

        <button style={styles.searchBtn} onClick={fetchTransactions}>
          Show All
        </button>
        <select
          style={styles.input}
          value={filterType}
          onChange={(e) => handleFilterType(e.target.value)}
        >
          <option value="ALL">All Types</option>
          <option value="DEPOSIT">Deposit</option>
          <option value="WITHDRAWAL">Withdraw</option>
          <option value="TRANSFER">Transfer</option>
        </select>
      </div>
      {loading ? (
        <p>Loading transactions...</p>
      ) : filteredTransactions.length === 0 ? (
        <p>No transactions found.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Amount</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Account ID</th>
              <th style={styles.th}>Destination Acc #</th>
              <th style={styles.th}>Date</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map((tx) => (
              <tr
                key={tx.id}
                style={{
                  ...styles.tr,
                  background: hoveredRow === tx.id ? "#1e2a4a" : "transparent",
                }}
                onMouseEnter={() => setHoveredRow(tx.id)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                {editingTx?.id === tx.id ? (
                  <>
                    <td style={styles.td}>{tx.id}</td>
                    <td style={styles.td}>
                      <input
                        type="number"
                        value={editingTx.amount}
                        onChange={(e) =>
                          setEditingTx({ ...editingTx, amount: e.target.value })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingTx.type}
                        onChange={(e) =>
                          setEditingTx({ ...editingTx, type: e.target.value })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        type="number"
                        value={editingTx.accountId}
                        onChange={(e) =>
                          setEditingTx({ ...editingTx, accountId: e.target.value })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingTx.destinationAccountNumber || ""}
                        onChange={(e) =>
                          setEditingTx({
                            ...editingTx,
                            destinationAccountNumber: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>{tx.transactionDate}</td>
                    <td style={styles.td}>
                      <button style={styles.approveBtn} onClick={handleUpdate}>
                        Save
                      </button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => setEditingTx(null)}
                      >
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={styles.td}>{tx.id}</td>
                    <td style={styles.td}>{tx.amount}</td>
                    <td style={styles.td}>{tx.type}</td>
                    <td style={styles.td}>{tx.accountId}</td>
                    <td style={styles.td}>{tx.destinationAccountNumber}</td>
                    <td style={styles.td}>
                      {new Date(tx.transactionDate).toLocaleString()}
                    </td>
                    <td style={styles.td}>
                      <button
                        style={styles.approveBtn}
                        onClick={() => setEditingTx(tx)}
                      >
                        Update
                      </button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => handleDelete(tx.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </>
                )}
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
  searchContainer: {
    marginBottom: "20px",
  },
  input: {
    padding: "6px 10px",
    marginRight: "8px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  },
  searchBtn: {
    padding: "6px 12px",
    marginRight: "12px",
    border: "none",
    borderRadius: "6px",
    background: "#fca311",
    color: "#0a0f2a",
    fontWeight: "bold",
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
  approveBtn: {
    background: "#4caf50",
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

export default AdminTransactions;

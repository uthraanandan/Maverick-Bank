import React, { useEffect, useState } from "react";
import api from "../../../api/api"; 
import { useNavigate } from "react-router-dom";

const AdminLoans = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");
  const [searchCustomerId, setSearchCustomerId] = useState("");
  const [editingLoan, setEditingLoan] = useState(null);
  const [newLoan, setNewLoan] = useState({
    type: "",
    amount: "",
    interestRate: "",
    tenureMonths: "",
    customerId: "",
  });
  const [hoveredRow, setHoveredRow] = useState(null);
  const navigate = useNavigate();

 
  const fetchLoans = async () => {
    setLoading(true);
    try {
      const response = await api.get("/loans");
      setLoans(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching loans:", error);
      setLoans([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);


  const handleSearchById = async () => {
    if (!searchId) return fetchLoans();
    setLoading(true);
    try {
      const response = await api.get(`/loans/${searchId}`);
      setLoans(response.data ? [response.data] : []);
       setSearchId("");
    } catch (error) {
      alert("Loan not found");
      setLoans([]);
       setSearchId("");
    } finally {
      setLoading(false);
    }
  };


  const handleSearchByCustomerId = async () => {
    if (!searchCustomerId) return fetchLoans();
    setLoading(true);
    try {
      const response = await api.get(`/loans/customer/${searchCustomerId}`);
      setLoans(Array.isArray(response.data) ? response.data : []);
      setSearchCustomerId(""); 
    } catch (error) {
      alert("Loans for this customer not found");
      setLoans([]);
      setSearchCustomerId("");
    } finally {
      setLoading(false);
    }
  };

 
  const handleCreate = async () => {
    if (!newLoan.type || !newLoan.amount || !newLoan.customerId) {
      alert("Please fill all required fields");
      return;
    }
    try {
      const response = await api.post("/loans", newLoan);
      setLoans((prev) => [...prev, response.data]);
      alert("Loan created!");
      setNewLoan({
        type: "",
        amount: "",
        interestRate: "",
        tenureMonths: "",
        customerId: "",
      });
    } catch (error) {
      console.error("Error creating loan:", error);
      alert("Failed to create loan");
    }
  };


  const handleUpdate = async () => {
    if (!editingLoan) return;
    try {
      const response = await api.put(`/loans/${editingLoan.id}`, editingLoan);
      setLoans((prev) =>
        prev.map((l) => (l.id === editingLoan.id ? response.data : l))
      );
      alert("Loan updated!");
      setEditingLoan(null);
    } catch (error) {
      console.error("Error updating loan:", error);
      alert("Failed to update loan");
    }
  };


  const handleDelete = async (id) => {
    if (!window.confirm("Delete this loan?")) return;
    try {
      await api.delete(`/loans/${id}`);
      setLoans((prev) => prev.filter((l) => l.id !== id));
      alert("Loan deleted!");
    } catch (error) {
      console.error("Error deleting loan:", error);
      alert("Failed to delete loan");
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Loans Management</h1>


      <div style={styles.searchContainer}>
        <input
          type="text"
          placeholder="Search by Loan ID"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          style={styles.input}
        />
        <button style={styles.searchBtn} onClick={handleSearchById}>
          Search
        </button>

        <input
          type="text"
          placeholder="Search by Customer ID"
          value={searchCustomerId}
          onChange={(e) => setSearchCustomerId(e.target.value)}
          style={styles.input}
        />
        <button style={styles.searchBtn} onClick={handleSearchByCustomerId}>
          Search
        </button>

        <button style={styles.searchBtn} onClick={fetchLoans}>
          Show All
        </button>
      </div>


      <div style={styles.createBox}>
        <h3>Create New Loan</h3>
        <input
          type="text"
          placeholder="Type"
          value={newLoan.type}
          onChange={(e) => setNewLoan({ ...newLoan, type: e.target.value })}
          style={styles.input}
        />
        <input
          type="number"
          placeholder="Amount"
          value={newLoan.amount}
          onChange={(e) => setNewLoan({ ...newLoan, amount: e.target.value })}
          style={styles.input}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Interest Rate"
          value={newLoan.interestRate}
          onChange={(e) =>
            setNewLoan({ ...newLoan, interestRate: e.target.value })
          }
          style={styles.input}
        />
        <input
          type="number"
          placeholder="Tenure Months"
          value={newLoan.tenureMonths}
          onChange={(e) =>
            setNewLoan({ ...newLoan, tenureMonths: e.target.value })
          }
          style={styles.input}
        />
        <input
          type="number"
          placeholder="Customer ID"
          value={newLoan.customerId}
          onChange={(e) =>
            setNewLoan({ ...newLoan, customerId: e.target.value })
          }
          style={styles.input}
        />
        <button style={styles.approveBtn} onClick={handleCreate}>
          Create
        </button>
      </div>


      {loading ? (
        <p>Loading loans...</p>
      ) : loans.length === 0 ? (
        <p>No loans found.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Amount</th>
              <th style={styles.th}>Interest Rate</th>
              <th style={styles.th}>Tenure</th>
              <th style={styles.th}>Customer ID</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((l) => (
              <tr
                key={l?.id || Math.random()}
                style={{
                  ...styles.tr,
                  background: hoveredRow === l?.id ? "#1e2a4a" : "transparent",
                }}
                onMouseEnter={() => setHoveredRow(l?.id)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                {editingLoan?.id === l?.id ? (
                  <>
                    <td style={styles.td}>{l?.id}</td>
                    <td style={styles.td}>
                      <input
                        value={editingLoan.type}
                        onChange={(ev) =>
                          setEditingLoan({ ...editingLoan, type: ev.target.value })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        type="number"
                        value={editingLoan.amount}
                        onChange={(ev) =>
                          setEditingLoan({ ...editingLoan, amount: ev.target.value })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        type="number"
                        value={editingLoan.interestRate}
                        onChange={(ev) =>
                          setEditingLoan({
                            ...editingLoan,
                            interestRate: ev.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        type="number"
                        value={editingLoan.tenureMonths}
                        onChange={(ev) =>
                          setEditingLoan({
                            ...editingLoan,
                            tenureMonths: ev.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        type="number"
                        value={editingLoan.customerId}
                        onChange={(ev) =>
                          setEditingLoan({
                            ...editingLoan,
                            customerId: ev.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <button style={styles.approveBtn} onClick={handleUpdate}>
                        Save
                      </button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => setEditingLoan(null)}
                      >
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={styles.td}>{l?.id}</td>
                    <td style={styles.td}>{l?.type}</td>
                    <td style={styles.td}>{l?.amount}</td>
                    <td style={styles.td}>{l?.interestRate}%</td>
                    <td style={styles.td}>{l?.tenureMonths}</td>
                    <td style={styles.td}>{l?.customerId}</td>
                    <td style={styles.td}>
                      <button
                        style={styles.approveBtn}
                        onClick={() => setEditingLoan(l)}
                      >
                        Update
                      </button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => handleDelete(l?.id)}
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
  container: { padding: "20px", color: "#fff", background: "#0a0f2a", minHeight: "100vh", textAlign: "center" },
  title: { marginBottom: "20px", color: "#fca311", textShadow: "0px 0px 8px rgba(252, 163, 17, 0.5)" },
  searchContainer: { marginBottom: "20px" },
  input: { padding: "6px 10px", marginRight: "8px", borderRadius: "6px", border: "1px solid #ccc" },
  searchBtn: { padding: "6px 12px", marginRight: "12px", border: "none", borderRadius: "6px", background: "#fca311", color: "#0a0f2a", fontWeight: "bold", cursor: "pointer" },
  createBox: { background: "#10182f", padding: "20px", borderRadius: "10px", marginBottom: "20px" },
  table: { width: "100%", borderCollapse: "collapse", background: "#10182f", borderRadius: "12px", overflow: "hidden" },
  th: { padding: "12px", background: "#161d38", color: "#fca311", borderBottom: "1px solid #333" },
  td: { padding: "12px", borderBottom: "1px solid #333" },
  tr: { transition: "background 0.2s ease", cursor: "pointer" },
  approveBtn: { background: "#4caf50", color: "white", border: "none", padding: "6px 12px", marginRight: "6px", borderRadius: "6px", cursor: "pointer" },
  deleteBtn: { background: "#d62828", color: "white", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer" },
  backBtn: { marginTop: "20px", padding: "10px 18px", border: "none", borderRadius: "8px", background: "#fca311", color: "#0a0f2a", fontWeight: "bold", cursor: "pointer" },
};

export default AdminLoans;

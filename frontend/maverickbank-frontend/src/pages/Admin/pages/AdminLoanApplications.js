import React, { useEffect, useState } from "react";
import api from "../../../api/api"; 
import { useNavigate } from "react-router-dom";

const AdminLoanApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");
  const [hoveredRow, setHoveredRow] = useState(null);
  const [editingApp, setEditingApp] = useState(null);
  const navigate = useNavigate();


  const fetchApplications = async () => {
    try {
      const response = await api.get("/loan-applications");
      setApplications(response.data);
    } catch (error) {
      console.error("Error fetching loan applications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);


  const handleSearchById = async () => {
    if (!searchId) return;
    try {
      const response = await api.get(`/loan-applications/${searchId}`);
      setApplications([response.data]);
    } catch {
      alert("Loan application not found");
    }
  };


  const handleApprove = async (id) => {
    try {
      const response = await api.put(`/loan-applications/${id}/approve`);
      setApplications((prev) =>
        prev.map((a) => (a.id === id ? response.data : a))
      );
      alert("Application approved!");
    } catch (error) {
      console.error("Error approving application:", error);
    }
  };

 
  const handleReject = async (id) => {
    try {
      const response = await api.put(`/loan-applications/${id}/reject`);
      setApplications((prev) =>
        prev.map((a) => (a.id === id ? response.data : a))
      );
      alert("Application rejected!");
    } catch (error) {
      console.error("Error rejecting application:", error);
    }
  };

 
  const handleUpdate = async () => {
    try {
      const response = await api.put(
        `/loan-applications/${editingApp.id}`,
        editingApp
      );
      setApplications((prev) =>
        prev.map((a) => (a.id === editingApp.id ? response.data : a))
      );
      alert("Application updated!");
      setEditingApp(null);
    } catch (error) {
      console.error("Error updating application:", error);
    }
  };


  const handleDelete = async (id) => {
    if (!window.confirm("Delete this application?")) return;
    try {
      await api.delete(`/loan-applications/${id}`);
      setApplications((prev) => prev.filter((a) => a.id !== id));
      alert("Application deleted!");
    } catch (error) {
      console.error("Error deleting application:", error);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Loan Applications Management</h1>

     
      <div style={styles.searchContainer}>
        <input
          type="text"
          placeholder="Search by Application ID"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          style={styles.input}
        />
        <button style={styles.searchBtn} onClick={handleSearchById}>
          Search
        </button>
        <button style={styles.searchBtn} onClick={fetchApplications}>
          Show All
        </button>
      </div>
      {loading ? (
        <p>Loading applications...</p>
      ) : applications.length === 0 ? (
        <p>No loan applications found.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Customer ID</th>
              <th style={styles.th}>Loan ID</th>
              <th style={styles.th}>Requested Amount</th>
              <th style={styles.th}>Purpose</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Application Date</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((a) => (
              <tr
                key={a.id}
                style={{
                  ...styles.tr,
                  background: hoveredRow === a.id ? "#1e2a4a" : "transparent",
                }}
                onMouseEnter={() => setHoveredRow(a.id)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                {editingApp?.id === a.id ? (
                  <>
                    <td style={styles.td}>{a.id}</td>
                    <td style={styles.td}>{a.customerId}</td>
                    <td style={styles.td}>{a.loanId}</td>
                    <td style={styles.td}>
                      <input
                        value={editingApp.requestedAmount}
                        onChange={(ev) =>
                          setEditingApp({
                            ...editingApp,
                            requestedAmount: ev.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingApp.purpose}
                        onChange={(ev) =>
                          setEditingApp({
                            ...editingApp,
                            purpose: ev.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingApp.status}
                        onChange={(ev) =>
                          setEditingApp({
                            ...editingApp,
                            status: ev.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>{a.applicationDate}</td>
                    <td style={styles.td}>
                      <button style={styles.approveBtn} onClick={handleUpdate}>
                        Save
                      </button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => setEditingApp(null)}
                      >
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={styles.td}>{a.id}</td>
                    <td style={styles.td}>{a.customerId}</td>
                    <td style={styles.td}>{a.loanId}</td>
                    <td style={styles.td}>{a.requestedAmount}</td>
                    <td style={styles.td}>{a.purpose}</td>
                    <td style={styles.td}>{a.status}</td>
                    <td style={styles.td}>
                      {new Date(a.applicationDate).toLocaleDateString()}
                    </td>
                                      <td style={styles.td}>
                    {a.status === "PENDING" && (
                      <>
                        <button
                          style={styles.approveBtn}
                          onClick={() => handleApprove(a.id)}
                        >
                          Approve
                        </button>
                        <button
                          style={styles.rejectBtn}
                          onClick={() => handleReject(a.id)}
                        >
                          Reject
                        </button>
                      </>
                    )}
                    <button
                      style={styles.updateBtn}
                      onClick={() => setEditingApp(a)}
                    >
                      Update
                    </button>
                    <button
                      style={styles.deleteBtn}
                      onClick={() => handleDelete(a.id)}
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
  rejectBtn: {
    background: "#ff9800",
    color: "white",
    border: "none",
    padding: "6px 12px",
    marginRight: "6px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  updateBtn: {
    background: "#2196f3",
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

export default AdminLoanApplications;

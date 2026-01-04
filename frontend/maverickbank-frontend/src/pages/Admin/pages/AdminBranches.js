import React, { useEffect, useState } from "react";
import api from "../../../api/api"; 
import { useNavigate } from "react-router-dom";

const AdminBranches = () => {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchId, setSearchId] = useState("");
  const [editingBranch, setEditingBranch] = useState(null);
  const [newBranch, setNewBranch] = useState({
    branchName: "",
    branchCode: "",
    address: "",
    bankName: "",
  });

  const [hoveredRow, setHoveredRow] = useState(null);

  const navigate = useNavigate();

  
  const fetchBranches = async () => {
    try {
      const response = await api.get("/branches");
      setBranches(response.data);
    } catch (error) {
      console.error("Error fetching branches:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);



const handleSearchById = async () => {
  if (!searchId  || Number(searchId) < 1) return;
  try {
    const response = await api.get(`/branches/${searchId}`);
    setBranches([response.data]);
    setSearchId("");  
  } catch {
    alert("Branch not found");
    setSearchId(""); 
  }
};
  const handleCreate = async () => {
    try {
      const response = await api.post("/branches", newBranch);
      setBranches((prev) => [...prev, response.data]);
      alert("Branch created!");
      setNewBranch({
        branchName: "",
        branchCode: "",
        address: "",
        bankName: "",
      });
    } catch (error) {
      console.error("Error creating branch:", error);
    }
  };
  const handleUpdate = async () => {
    if (!editingBranch?.id) return;
    try {
      await api.put(`/branches/${editingBranch.id}`, editingBranch);
      setBranches((prev) =>
        prev.map((b) => (b.id === editingBranch.id ? editingBranch : b))
      );
      alert("Branch updated!");
      setEditingBranch(null);
    } catch (error) {
      console.error("Error updating branch:", error);
    }
  };
  const handleDelete = async (id) => {
  if (!window.confirm("Delete this branch?")) return;
  try {
    await api.delete(`/branches/${id}`);
    setBranches((prev) => prev.filter((b) => b.id !== id));
    alert("Branch deleted!");
  } catch (error) {
    console.error("Error deleting branch:", error);

    if (error.response && error.response.data) {
      let message = "";
      if (typeof error.response.data === "string") {
    
        message = error.response.data;
      } else if (error.response.data.message) {

        message = error.response.data.message;
      } else {
        message = JSON.stringify(error.response.data);
      }

      alert(`Cannot delete branch: ${message}`);
    } else {
      alert("Cannot delete branch: Unknown error.");
    }
  }
};


  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Branches Management</h1>
      <div style={styles.searchContainer}>
        <input
          type="text"
          placeholder="Search by Branch ID"
          value={searchId}
          min="1" 
          onChange={(e) => setSearchId(e.target.value)}
          style={styles.input}
        />
        <button style={styles.searchBtn} onClick={handleSearchById}>
          Search
        </button>
        <button style={styles.searchBtn} onClick={fetchBranches}>
          Show All
        </button>
      </div>
      <div style={styles.createBox}>
        <h3>Create New Branch</h3>
        <input
          type="text"
          placeholder="Branch Name"
          value={newBranch.branchName}
          onChange={(e) => setNewBranch({ ...newBranch, branchName: e.target.value })}
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Branch Code"
          value={newBranch.branchCode}
          onChange={(e) => setNewBranch({ ...newBranch, branchCode: e.target.value })}
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Address"
          value={newBranch.address}
          onChange={(e) => setNewBranch({ ...newBranch, address: e.target.value })}
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Bank Name"
          value={newBranch.bankName}
          onChange={(e) => setNewBranch({ ...newBranch, bankName: e.target.value })}
          style={styles.input}
        />
        <button style={styles.approveBtn} onClick={handleCreate}>
          Create
        </button>
      </div>
      {loading ? (
        <p>Loading branches...</p>
      ) : branches.length === 0 ? (
        <p>No branches found.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Code</th>
              <th style={styles.th}>Address</th>
              <th style={styles.th}>Bank</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {branches.map((b) => (
              <tr
                key={b.id}
                style={{
                  ...styles.tr,
                  background: hoveredRow === b.id ? "#1e2a4a" : "transparent",
                }}
                onMouseEnter={() => setHoveredRow(b.id)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                {editingBranch?.id === b.id ? (
                  <>
                    <td style={styles.td}>{b.id}</td>
                    <td style={styles.td}>
                      <input
                        value={editingBranch.branchName}
                        onChange={(e) =>
                          setEditingBranch({ ...editingBranch, branchName: e.target.value })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingBranch.branchCode}
                        onChange={(e) =>
                          setEditingBranch({ ...editingBranch, branchCode: e.target.value })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingBranch.address}
                        onChange={(e) =>
                          setEditingBranch({ ...editingBranch, address: e.target.value })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingBranch.bankName}
                        onChange={(e) =>
                          setEditingBranch({ ...editingBranch, bankName: e.target.value })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <button style={styles.approveBtn} onClick={handleUpdate}>
                        Save
                      </button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => setEditingBranch(null)}
                      >
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={styles.td}>{b.id}</td>
                    <td style={styles.td}>{b.branchName}</td>
                    <td style={styles.td}>{b.branchCode}</td>
                    <td style={styles.td}>{b.address}</td>
                    <td style={styles.td}>{b.bankName}</td>
                    <td style={styles.td}>
                      <button
                        style={styles.approveBtn}
                        onClick={() => setEditingBranch(b)}
                      >
                        Update
                      </button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => handleDelete(b.id)}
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
  createBox: {
    background: "#10182f",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "20px",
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

export default AdminBranches;

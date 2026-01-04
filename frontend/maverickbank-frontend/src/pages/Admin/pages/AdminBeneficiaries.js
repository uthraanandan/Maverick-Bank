import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import beneficiaryService from "../../../services/beneficiaryService"; 

const AdminBeneficiaries = () => {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");
  const [hoveredRow, setHoveredRow] = useState(null);
  const navigate = useNavigate();

  
  const fetchBeneficiaries = async () => {
    try {
      const data = await beneficiaryService.getAllBeneficiaries();
      setBeneficiaries(data);
    } catch (error) {
      console.error("Error fetching beneficiaries:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBeneficiaries();
  }, []);

  
  const handleSearchById = async () => {
    if (!searchId || Number(searchId) < 1) return;
    try {
      const data = await beneficiaryService.getBeneficiaryById(searchId);
      setBeneficiaries([data]);
      setSearchId(""); 
    } catch {
      alert("Beneficiary not found");
      setSearchId("");
    }
  };

  
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this beneficiary?")) return;
    try {
      await beneficiaryService.deleteBeneficiary(id);
      setBeneficiaries((prev) => prev.filter((b) => b.id !== id));
      alert("Beneficiary deleted!");
    } catch (error) {
      console.error("Error deleting beneficiary:", error);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Beneficiaries Management</h1>

  
      <div style={styles.searchContainer}>
        <input
          type="text"
          placeholder="Search by Beneficiary ID"
          value={searchId}
          min="1"
          onChange={(e) => setSearchId(e.target.value)}
          style={styles.input}
        />
        <button style={styles.searchBtn} onClick={handleSearchById}>
          Search
        </button>
        <button style={styles.searchBtn} onClick={fetchBeneficiaries}>
          Show All
        </button>
      </div>
      {loading ? (
        <p>Loading beneficiaries...</p>
      ) : beneficiaries.length === 0 ? (
        <p>No beneficiaries found.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Customer ID</th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Account Number</th>
              <th style={styles.th}>Bank</th>
              <th style={styles.th}>Branch</th>
              <th style={styles.th}>IFSC</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {beneficiaries.map((b) => (
              <tr
                key={b.id}
                style={{
                  ...styles.tr,
                  background: hoveredRow === b.id ? "#1e2a4a" : "transparent",
                }}
                onMouseEnter={() => setHoveredRow(b.id)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                <td style={styles.td}>{b.id}</td>
                <td style={styles.td}>{b.customerId}</td>
                <td style={styles.td}>{b.beneficiaryName}</td>
                <td style={styles.td}>{b.beneficiaryAccountNumber}</td>
                <td style={styles.td}>{b.bankName}</td>
                <td style={styles.td}>{b.branchName}</td>
                <td style={styles.td}>{b.ifscCode}</td>
                <td style={styles.td}>
                  <button
                    style={styles.deleteBtn}
                    onClick={() => handleDelete(b.id)}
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

export default AdminBeneficiaries;

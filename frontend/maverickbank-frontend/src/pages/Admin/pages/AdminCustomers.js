import React, { useEffect, useState } from "react";
import api from "../../../api/api"; 
import { useNavigate } from "react-router-dom";

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");
  const [searchUsername, setSearchUsername] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [viewingData, setViewingData] = useState(null);
  const [hoveredRow, setHoveredRow] = useState(null); 
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    gender: "",
    contactNumber: "",
    address: "",
    dateOfBirth: "",
    aadharNumber: "",
    panNumber: "",
    username: "",
  });

  const navigate = useNavigate();
  const fetchCustomers = async () => {
    try {
      const response = await api.get("/customers");
      setCustomers(response.data);
    } catch (error) {
      console.error("Error fetching customers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);
  const handleSearchById = async () => {
    if (!searchId || Number(searchId) < 1) return;
    try {
      const response = await api.get(`/customers/${searchId}`);
      setCustomers([response.data]);
    } catch (error) {
      console.error("Error searching by ID:", error);
      alert("Customer not found");
    }finally {
    setSearchId("");  
  }
  };

  const handleSearchByUsername = async () => {
    if (!searchUsername) return;
    try {
      const response = await api.get(`/customers/username/${searchUsername}`);
      setCustomers([response.data]);
    } catch (error) {
      console.error("Error searching by username:", error);
      alert("Customer not found");
    }finally {
    setSearchUsername("");  
  }
  };
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) return;
    try {
      await api.delete(`/customers/${id}`);
      alert("Customer deleted!");
      setCustomers((prev) => prev.filter((c) => c.id !== id));
    } catch (error) {
      console.error("Error deleting customer:", error);
    }
  };
  const handleUpdate = async () => {
    try {
      await api.put(`/customers/${editingCustomer.id}`, editingCustomer);
      alert("Customer updated!");
      setCustomers((prev) =>
        prev.map((c) => (c.id === editingCustomer.id ? editingCustomer : c))
      );
      setEditingCustomer(null);
    } catch (error) {
      console.error("Error updating customer:", error);
    }
  };
  const handleCreate = async () => {
    try {
      const response = await api.post("/customers", newCustomer);
      alert("Customer created!");
      setCustomers((prev) => [...prev, response.data]);
      setNewCustomer({
        name: "",
        gender: "",
        contactNumber: "",
        address: "",
        dateOfBirth: "",
        aadharNumber: "",
        panNumber: "",
        username: "",
      });
    } catch (error) {
  console.error("Create customer API error:", error.response?.data || error);
  alert(
    (error.response?.data?.message || JSON.stringify(error.response?.data)) ||
    "Failed to create customer"
  );
}

  };
  const handleView = (type, data) => {
    setViewingData({ type, data });
  };

  const filteredCustomers = genderFilter
    ? customers.filter((c) => c.gender === genderFilter)
    : customers;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Customers Management</h1>
      <div style={styles.createBox}>
        <h3 style={{ color: "#fca311" }}>Create New Customer</h3>
        <div style={styles.formRow}>
          <input
            type="text"
            placeholder="Name"
            value={newCustomer.name}
            onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
            style={styles.input}
          />
          <select
            value={newCustomer.gender}
            onChange={(e) => setNewCustomer({ ...newCustomer, gender: e.target.value })}
            style={styles.input}
          >
            <option value="">Gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
          <input
            type="text"
            placeholder="Contact Number"
            value={newCustomer.contactNumber}
            onChange={(e) =>
              setNewCustomer({ ...newCustomer, contactNumber: e.target.value })
            }
            style={styles.input}
          />
          <input
            type="text"
            placeholder="Address"
            value={newCustomer.address}
            onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
            style={styles.input}
          />
        </div>
        <div style={styles.formRow}>
          <input
            type="date"
            value={newCustomer.dateOfBirth}
            onChange={(e) =>
              setNewCustomer({ ...newCustomer, dateOfBirth: e.target.value })
            }
            style={styles.input}
          />
          <input
            type="text"
            placeholder="Aadhar Number"
            value={newCustomer.aadharNumber}
            onChange={(e) =>
              setNewCustomer({ ...newCustomer, aadharNumber: e.target.value })
            }
            style={styles.input}
          />
          <input
            type="text"
            placeholder="PAN Number"
            value={newCustomer.panNumber}
            onChange={(e) =>
              setNewCustomer({ ...newCustomer, panNumber: e.target.value })
            }
            style={styles.input}
          />
          <input
            type="text"
            placeholder="Username"
            value={newCustomer.username}
            onChange={(e) => setNewCustomer({ ...newCustomer, username: e.target.value })}
            style={styles.input}
          />
        </div>
        <button style={styles.approveBtn} onClick={handleCreate}>
          Create Customer
        </button>
      </div>
      <div style={styles.searchContainer}>
        <input
          type="text"
          placeholder="Search by ID"
          value={searchId}
          min="1" 
          onChange={(e) => setSearchId(e.target.value)}
          style={styles.input}
        />
        <button style={styles.searchBtn} onClick={handleSearchById}>
          Search
        </button>

        <input
          type="text"
          placeholder="Search by Username"
          value={searchUsername}
          onChange={(e) => setSearchUsername(e.target.value)}
          style={styles.input}
        />
        <button style={styles.searchBtn} onClick={handleSearchByUsername}>
          Search
        </button>

        <button style={styles.searchBtn} onClick={fetchCustomers}>
          Show All
        </button>

        <select
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value)}
          style={styles.select}
        >
          <option value="">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
      </div>
      {viewingData && (
        <div style={styles.viewBox}>
          <h3>
            {viewingData.type === "accounts"
              ? "Linked Accounts"
              : "Linked Beneficiaries"}
          </h3>
          {viewingData.data.length === 0 ? (
            <p>None found</p>
          ) : (
            <ul>
              {viewingData.data.map((id) => (
                <li key={id}>{id}</li>
              ))}
            </ul>
          )}
          <button style={styles.backBtn} onClick={() => setViewingData(null)}>
            Back
          </button>
        </div>
      )}
      {loading ? (
        <p>Loading customers...</p>
      ) : filteredCustomers.length === 0 ? (
        <p>No customers found.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Gender</th>
              <th style={styles.th}>Contact</th>
              <th style={styles.th}>Address</th>
              <th style={styles.th}>DOB</th>
              <th style={styles.th}>Aadhar</th>
              <th style={styles.th}>PAN</th>
              <th style={styles.th}>Username</th>
              <th style={styles.th}>Accounts</th>
              <th style={styles.th}>Beneficiaries</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((c) => (
              <tr
                key={c.id}
                style={{
                  ...styles.tr,
                  background: hoveredRow === c.id ? "#1e2a4a" : "transparent",
                }}
                onMouseEnter={() => setHoveredRow(c.id)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                {editingCustomer?.id === c.id ? (
                  <>
                    <td style={styles.td}>{c.id}</td>
                    <td style={styles.td}>
                      <input
                        value={editingCustomer.name}
                        onChange={(e) =>
                          setEditingCustomer({
                            ...editingCustomer,
                            name: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <select
                        value={editingCustomer.gender}
                        onChange={(e) =>
                          setEditingCustomer({
                            ...editingCustomer,
                            gender: e.target.value,
                          })
                        }
                      >
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                      </select>
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingCustomer.contactNumber}
                        onChange={(e) =>
                          setEditingCustomer({
                            ...editingCustomer,
                            contactNumber: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingCustomer.address}
                        onChange={(e) =>
                          setEditingCustomer({
                            ...editingCustomer,
                            address: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        type="date"
                        value={editingCustomer.dateOfBirth}
                        onChange={(e) =>
                          setEditingCustomer({
                            ...editingCustomer,
                            dateOfBirth: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingCustomer.aadharNumber}
                        onChange={(e) =>
                          setEditingCustomer({
                            ...editingCustomer,
                            aadharNumber: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingCustomer.panNumber}
                        onChange={(e) =>
                          setEditingCustomer({
                            ...editingCustomer,
                            panNumber: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingCustomer.username}
                        onChange={(e) =>
                          setEditingCustomer({
                            ...editingCustomer,
                            username: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>{c.accountIds.length}</td>
                    <td style={styles.td}>{c.beneficiaryIds.length}</td>
                    <td style={styles.td}>
                      <button style={styles.approveBtn} onClick={handleUpdate}>
                        Save
                      </button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => setEditingCustomer(null)}
                      >
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={styles.td}>{c.id}</td>
                    <td style={styles.td}>{c.name}</td>
                    <td style={styles.td}>{c.gender}</td>
                    <td style={styles.td}>{c.contactNumber}</td>
                    <td style={styles.td}>{c.address}</td>
                    <td style={styles.td}>{c.dateOfBirth}</td>
                    <td style={styles.td}>{c.aadharNumber}</td>
                    <td style={styles.td}>{c.panNumber}</td>
                    <td style={styles.td}>{c.username}</td>
                    <td
                      style={styles.link}
                      onClick={() => handleView("accounts", c.accountIds)}
                    >
                      {c.accountIds.length} →
                    </td>
                    <td
                      style={styles.link}
                      onClick={() =>
                        handleView("beneficiaries", c.beneficiaryIds)
                      }
                    >
                      {c.beneficiaryIds.length} →
                    </td>
                    <td style={styles.td}>
                      <button
                        style={styles.approveBtn}
                        onClick={() => setEditingCustomer(c)}
                      >
                        Update
                      </button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => handleDelete(c.id)}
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
  select: {
    padding: "6px 10px",
    borderRadius: "6px",
  },
  createBox: {
    background: "#10182f",
    padding: "15px",
    borderRadius: "10px",
    marginBottom: "20px",
  },
  formRow: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: "10px",
    marginBottom: "10px",
  },
  viewBox: {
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
  link: {
    color: "#fca311",
    cursor: "pointer",
    textDecoration: "underline",
  },
};

export default AdminCustomers;

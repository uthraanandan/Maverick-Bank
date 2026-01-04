import React, { useEffect, useState } from "react";
import api from "../../../api/api"; // axios instance with token
import { useNavigate } from "react-router-dom";

const AdminUserAccounts = () => {
  const [userAccounts, setUserAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchUsername, setSearchUsername] = useState("");
  const [filterRole, setFilterRole] = useState("ALL");
  const [editingUser, setEditingUser] = useState(null);

  const [newUser, setNewUser] = useState({
    username: "",
    password: "",
    role: "ROLE_EMPLOYEE",
    name: "",
    position: "",
    gender: "Male",
    contactNumber: "",
    address: "",
    dateOfBirth: "",
    aadharNumber: "",
    panNumber: "",
    branchId: "",
  });

  const navigate = useNavigate();

  const fetchUserAccounts = async () => {
    try {
      const response = await api.get("/user-accounts");
      setUserAccounts(response.data);
    } catch (error) {
      console.error("Error fetching user accounts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserAccounts();
  }, []);

  const handleSearchByUsername = async () => {
    if (!searchUsername.trim()) return;
    try {
      const response = await api.get(`/user-accounts/${searchUsername}`);
      setUserAccounts([response.data]);
    } catch {
      alert("User account not found");
    } finally {
      setSearchUsername("");
    }
  };

  const handleCreate = async () => {
    try {
      const payload = {
        ...newUser,
        branchId: parseInt(newUser.branchId, 10),
        position: newUser.role === "ROLE_EMPLOYEE" ? newUser.position : "",
      };

      const response = await api.post("/user-accounts", payload);
      setUserAccounts((prev) => [...prev, response.data]);
      alert("User account created!");
      setNewUser({
        username: "",
        password: "",
        role: "ROLE_EMPLOYEE",
        name: "",
        position: "",
        gender: "Male",
        contactNumber: "",
        address: "",
        dateOfBirth: "",
        aadharNumber: "",
        panNumber: "",
        branchId: "",
      });
    } catch (error) {
      console.error("Error creating user account:", error);
    }
  };

  const handleUpdate = async () => {
    try {
      await api.put(`/user-accounts/${editingUser.id}`, editingUser);
      setUserAccounts((prev) =>
        prev.map((u) => (u.id === editingUser.id ? editingUser : u))
      );
      alert("User account updated!");
      setEditingUser(null);
    } catch (error) {
      console.error("Error updating user account:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user account?")) return;
    try {
      await api.delete(`/user-accounts/${id}`);
      setUserAccounts((prev) => prev.filter((u) => u.id !== id));
      alert("User account deleted!");
    } catch (error) {
      console.error("Error deleting user account:", error);
    }
  };

  const filteredUserAccounts = userAccounts.filter((user) => {
    if (filterRole === "ALL") return true;
    return user.role === filterRole;
  });

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>User Accounts Management</h1>

      <div style={styles.searchContainer}>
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
        <button style={styles.showAllBtn} onClick={fetchUserAccounts}>
          Show All
        </button>

        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          style={styles.select}
        >
          <option value="ALL">All Roles</option>
          <option value="ROLE_EMPLOYEE">Employee</option>
          <option value="ROLE_CUSTOMER">Customer</option>
        </select>
      </div>

      <div style={styles.createBox}>
        <h3>Create New User Account</h3>
        <input
          type="text"
          placeholder="Username"
          value={newUser.username}
          onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
          style={styles.input}
        />
        <input
          type="password"
          placeholder="Password"
          value={newUser.password}
          onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Full Name"
          value={newUser.name}
          onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
          style={styles.input}
        />

        {newUser.role === "ROLE_EMPLOYEE" && (
          <input
            type="text"
            placeholder="Position"
            value={newUser.position}
            onChange={(e) =>
              setNewUser({ ...newUser, position: e.target.value })
            }
            style={styles.input}
          />
        )}

        <select
          value={newUser.gender}
          onChange={(e) => setNewUser({ ...newUser, gender: e.target.value })}
          style={styles.select}
        >
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
        <input
          type="text"
          placeholder="Contact Number"
          value={newUser.contactNumber}
          onChange={(e) =>
            setNewUser({ ...newUser, contactNumber: e.target.value })
          }
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Address"
          value={newUser.address}
          onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
          style={styles.input}
        />
        <input
          type="date"
          value={newUser.dateOfBirth}
          onChange={(e) =>
            setNewUser({ ...newUser, dateOfBirth: e.target.value })
          }
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Aadhar Number"
          value={newUser.aadharNumber}
          onChange={(e) =>
            setNewUser({ ...newUser, aadharNumber: e.target.value })
          }
          style={styles.input}
        />
        <input
          type="text"
          placeholder="PAN Number"
          value={newUser.panNumber}
          onChange={(e) =>
            setNewUser({ ...newUser, panNumber: e.target.value })
          }
          style={styles.input}
        />
        <input
          type="number"
          placeholder="Branch ID"
          value={newUser.branchId}
          onChange={(e) => setNewUser({ ...newUser, branchId: e.target.value })}
          style={styles.input}
        />
        <select
          value={newUser.role}
          onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
          style={styles.select}
        >
          <option value="ROLE_EMPLOYEE">EMPLOYEE</option>
          <option value="ROLE_CUSTOMER">CUSTOMER</option>
        </select>
        <button style={styles.createBtn} onClick={handleCreate}>
          Create
        </button>
      </div>

      {loading ? (
        <p>Loading user accounts...</p>
      ) : filteredUserAccounts.length === 0 ? (
        <p>No user accounts found.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Username</th>
              <th style={styles.th}>Role</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUserAccounts.map((user) => (
              <tr key={user.id} style={styles.tr}>
                <td style={styles.td}>{user.id}</td>
                <td style={styles.td}>
                  {editingUser?.id === user.id ? (
                    <input
                      value={editingUser.username}
                      onChange={(e) =>
                        setEditingUser({
                          ...editingUser,
                          username: e.target.value,
                        })
                      }
                      style={styles.editInput}
                    />
                  ) : (
                    user.username
                  )}
                </td>
                <td style={styles.td}>
                  {editingUser?.id === user.id ? (
                    <select
                      value={editingUser.role}
                      onChange={(e) =>
                        setEditingUser({
                          ...editingUser,
                          role: e.target.value,
                        })
                      }
                      style={styles.editSelect}
                    >
                      <option value="ROLE_EMPLOYEE">EMPLOYEE</option>
                      <option value="ROLE_CUSTOMER">CUSTOMER</option>
                    </select>
                  ) : (
                    user.role
                  )}
                </td>
                <td style={styles.td}>
                  {editingUser?.id === user.id ? (
                    <>
                      <button style={styles.saveBtn} onClick={handleUpdate}>
                        Save
                      </button>
                      <button
                        style={styles.cancelBtn}
                        onClick={() => setEditingUser(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        style={styles.editBtn}
                        onClick={() => setEditingUser(user)}
                      >
                        Edit
                      </button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => handleDelete(user.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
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
    textShadow: "0 0 8px rgba(252, 163, 17, 0.5)",
  },
  searchContainer: {
    marginBottom: "20px",
  },
  input: {
    padding: "6px 10px",
    margin: "4px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  },
  select: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    margin: "4px",
  },
  searchBtn: {
    padding: "6px 12px",
    marginRight: "8px",
    background: "#4caf50",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  showAllBtn: {
    padding: "6px 12px",
    background: "#2196f3",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  createBox: {
    background: "#10182f",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "20px",
    display: "inline-block",
  },
  createBtn: {
    background: "#fca311",
    color: "#0a0f2a",
    border: "none",
    padding: "8px 16px",
    marginLeft: "10px",
    borderRadius: "6px",
    fontWeight: "700",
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
  saveBtn: {
    background: "#90be6d",
    color: "white",
    border: "none",
    padding: "6px 12px",
    marginRight: "6px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  cancelBtn: {
    background: "#d62828",
    color: "white",
    border: "none",
    padding: "6px 12px",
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
  editInput: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid #333",
  },
  editSelect: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid #333",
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

export default AdminUserAccounts;

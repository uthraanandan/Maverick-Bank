import React, { useEffect, useState } from "react";
import api from "../../../api/api"; 
import { useNavigate } from "react-router-dom";

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");
  const [searchUsername, setSearchUsername] = useState("");
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [newEmployee, setNewEmployee] = useState({
    name: "",
    position: "",
    branchId: "",
    userAccountId: "",
  });
  const [hoveredRow, setHoveredRow] = useState(null);
  const navigate = useNavigate();
  const fetchEmployees = async () => {
    try {
      const response = await api.get("/employees");
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleSearchById = async () => {
    if (!searchId) return;
    try {
      const response = await api.get(`/employees/${searchId}`);
      setEmployees([response.data]);
    } catch {
      alert("Employee not found");
    }finally {
    setSearchId(""); 
  }
  };

  const handleSearchByUsername = async () => {
    if (!searchUsername) return;
    try {
      const response = await api.get(`/employees/username/${searchUsername}`);
      setEmployees([response.data]);
    } catch {
      alert("Employee not found");
    }finally {
    setSearchUsername("");  
  }
  };

  const handleCreate = async () => {
    try {
      const response = await api.post("/employees", newEmployee);
      setEmployees((prev) => [...prev, response.data]);
      alert("Employee created!");
      setNewEmployee({ name: "", position: "", branchId: "", userAccountId: "" });
    } catch (error) {
      console.error("Error creating employee:", error);
    }
  };

  const handleUpdate = async () => {
    try {
      await api.put(`/employees/${editingEmployee.id}`, editingEmployee);
      setEmployees((prev) =>
        prev.map((e) => (e.id === editingEmployee.id ? editingEmployee : e))
      );
      alert("Employee updated!");
      setEditingEmployee(null);
    } catch (error) {
      console.error("Error updating employee:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this employee?")) return;
    try {
      await api.delete(`/employees/${id}`);
      setEmployees((prev) => prev.filter((e) => e.id !== id));
      alert("Employee deleted!");
    } catch (error) {
      console.error("Error deleting employee:", error);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Employees Management</h1>
      <div style={styles.searchContainer}>
        <input
          type="text"
          placeholder="Search by ID"
          value={searchId}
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

        <button style={styles.searchBtn} onClick={fetchEmployees}>
          Show All
        </button>
      </div>
      <div style={styles.createBox}>
        <h3>Create New Employee</h3>
        <input
          type="text"
          placeholder="Name"
          value={newEmployee.name}
          onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Position"
          value={newEmployee.position}
          onChange={(e) => setNewEmployee({ ...newEmployee, position: e.target.value })}
          style={styles.input}
        />
        <input
          type="number"
          placeholder="Branch ID"
          value={newEmployee.branchId}
          onChange={(e) => setNewEmployee({ ...newEmployee, branchId: e.target.value })}
          style={styles.input}
        />
        <input
          type="number"
          placeholder="User Account ID"
          value={newEmployee.userAccountId}
          onChange={(e) =>
            setNewEmployee({ ...newEmployee, userAccountId: e.target.value })
          }
          style={styles.input}
        />
        <button style={styles.approveBtn} onClick={handleCreate}>
          Create
        </button>
      </div>

     
      {loading ? (
        <p>Loading employees...</p>
      ) : employees.length === 0 ? (
        <p>No employees found.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Position</th>
              <th style={styles.th}>Branch ID</th>
              <th style={styles.th}>User Account ID</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr
                key={e.id}
                style={{
                  ...styles.tr,
                  background: hoveredRow === e.id ? "#1e2a4a" : "transparent",
                }}
                onMouseEnter={() => setHoveredRow(e.id)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                {editingEmployee?.id === e.id ? (
                  <>
                    <td style={styles.td}>{e.id}</td>
                    <td style={styles.td}>
                      <input
                        value={editingEmployee.name}
                        onChange={(ev) =>
                          setEditingEmployee({ ...editingEmployee, name: ev.target.value })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingEmployee.position}
                        onChange={(ev) =>
                          setEditingEmployee({
                            ...editingEmployee,
                            position: ev.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingEmployee.branchId}
                        onChange={(ev) =>
                          setEditingEmployee({
                            ...editingEmployee,
                            branchId: ev.target.value,
                          })
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        value={editingEmployee.userAccountId}
                        onChange={(ev) =>
                          setEditingEmployee({
                            ...editingEmployee,
                            userAccountId: ev.target.value,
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
                        onClick={() => setEditingEmployee(null)}
                      >
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={styles.td}>{e.id}</td>
                    <td style={styles.td}>{e.name}</td>
                    <td style={styles.td}>{e.position}</td>
                    <td style={styles.td}>{e.branchId}</td>
                    <td style={styles.td}>{e.userAccountId}</td>
                    <td style={styles.td}>
                      <button
                        style={styles.approveBtn}
                        onClick={() => setEditingEmployee(e)}
                      >
                        Update
                      </button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => handleDelete(e.id)}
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

export default Employees;

import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";
import beneficiaryService from "../../services/beneficiaryService"; 

const Beneficiaries = () => {
  const { authData } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    beneficiaryName: "",
    beneficiaryAccountNumber: "",
    bankName: "",
    branchName: "",
    ifscCode: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
       await beneficiaryService.createBeneficiary(authData.customerId, form);
      

      setSuccessMsg("Beneficiary added successfully!");
      setForm({
        beneficiaryName: "",
        beneficiaryAccountNumber: "",
        bankName: "",
        branchName: "",
        ifscCode: "",
      });
    } catch (err) {
      console.error("Add beneficiary error:", err);
      setError(
        err.message ||
          err.response?.data?.message ||
          "Failed to add beneficiary."
      );
    }

    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Add New Beneficiary</h2>

      {error && <p style={styles.error}>{error}</p>}
      {successMsg && <p style={styles.success}>{successMsg}</p>}

      <form onSubmit={handleSubmit} style={styles.form}>
        {[
          { label: "Beneficiary Name", name: "beneficiaryName" },
          { label: "Account Number", name: "beneficiaryAccountNumber" },
          { label: "Bank Name", name: "bankName" },
          { label: "Branch Name", name: "branchName" },
          { label: "IFSC Code", name: "ifscCode" },
        ].map((field) => (
          <div key={field.name} style={styles.formGroup}>
            <label style={styles.label}>{field.label}</label>
            <input
              type="text"
              name={field.name}
              value={form[field.name]}
              onChange={handleChange}
              required
              style={styles.input}
              placeholder={`Enter ${field.label.toLowerCase()}`}
            />
          </div>
        ))}

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? "Adding..." : "Add Beneficiary"}
        </button>
      </form>

      <button
        onClick={() => navigate("/customer")}
        style={{ ...styles.button, marginTop: 20 }}
      >
        Go Back to Dashboard
      </button>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: 500,
    margin: "40px auto",
    padding: 30,
    borderRadius: 8,
    backgroundColor: "#14213d",
    color: "#fff",
    boxShadow: "0 0 12px rgba(255,255,255,0.2)",
  },
  heading: {
    textAlign: "center",
    marginBottom: 30,
    fontSize: 24,
    fontWeight: "bold",
    color: "#fca311",
  },
  form: {
    display: "flex",
    flexDirection: "column",
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 8,
    fontWeight: "bold",
    fontSize: 14,
    color: "#fff",
    display: "block",
  },
  input: {
    padding: 12,
    fontSize: 16,
    borderRadius: 6,
    border: "1px solid #256eff",
    backgroundColor: "#0a0f2a",
    color: "#fff",
    width: "100%",
    boxSizing: "border-box",
  },
  button: {
    padding: 14,
    fontSize: 18,
    fontWeight: "bold",
    color: "#0a0f2a",
    backgroundColor: "#fca311",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(252,163,17,0.5)",
    marginTop: 10,
  },
  error: {
    color: "#ff595e",
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  success: {
    color: "#5cb85c",
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
};

export default Beneficiaries;
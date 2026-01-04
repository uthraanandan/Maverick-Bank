import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import loanService from "../../services/loanService"; 

const EmployeeManageLoans = () => {
  const [loans, setLoans] = useState([]); 
  const [selectedId, setSelectedId] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [type, setType] = useState("");
  const [amount, setAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [tenureMonths, setTenureMonths] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(null);

  const navigate = useNavigate();

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const switchMode = (newMode) => {
    resetMessages();
    setMode(newMode);
  };

  const getAllLoans = async () => {
    resetMessages();
    setLoading(true);
    setMode("getAll");
    try {
      const data = await loanService.getAllLoans();
      setLoans(Array.isArray(data) ? data : []);
      setSuccess("Fetched all loans successfully ✅");
    } catch {
      setError("Failed to fetch loans ❌");
      setLoans([]);
    } finally {
      setLoading(false);
    }
  };
  const getLoanById = async () => {
    if (!selectedId || Number(selectedId) < 1) {
      setError("Please enter a valid Loan ID (must be >= 1)");
      return;
    }
    resetMessages();
    setLoading(true);
    setMode("getById");
    try {
      const data = await loanService.getLoanById(selectedId);
      setLoans(data ? [data] : []);
      setSuccess(`Loan with ID ${selectedId} fetched successfully ✅`);
    } catch {
      setError("Loan not found ❌");
      setLoans([]);
    } finally {
      setLoading(false);
    }
  };
  const createLoan = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!customerId || Number(customerId) < 1 || !type || !amount || !interestRate || !tenureMonths) {
      setError("Customer ID must be >= 1 and all fields are required.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        customerId: parseInt(customerId, 10),
        type,
        amount: parseFloat(amount),
        interestRate: parseFloat(interestRate),
        tenureMonths: parseInt(tenureMonths, 10),
      };
      const res = await loanService.createLoan(payload);
      resetForm();
      setSuccess(`Loan created successfully ✅ (Loan ID: ${res.id})`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create loan ❌");
    } finally {
      setLoading(false);
    }
  };
  const updateLoan = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!selectedId || Number(selectedId) < 1 || !customerId || Number(customerId) < 1 || !type || !amount || !interestRate || !tenureMonths) {
      setError("Loan ID and Customer ID must be >= 1. All fields required.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        customerId: parseInt(customerId, 10),
        type,
        amount: parseFloat(amount),
        interestRate: parseFloat(interestRate),
        tenureMonths: parseInt(tenureMonths, 10),
      };
      await loanService.updateLoan(selectedId, payload);
      resetForm();
      setSuccess(`Loan with ID ${selectedId} updated successfully ✅`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update loan ❌");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedId("");
    setCustomerId("");
    setType("");
    setAmount("");
    setInterestRate("");
    setTenureMonths("");
    setMode(null);
  };

  const handleEditLoan = (loan) => {
    switchMode("update");
    setSelectedId(loan.id);
    setCustomerId(loan.customerId);
    setType(loan.type);
    setAmount(loan.amount);
    setInterestRate(loan.interestRate);
    setTenureMonths(loan.tenureMonths);
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Manage Loans</h2>

      <div style={styles.controls}>
        <button onClick={getAllLoans} style={styles.button} disabled={loading}>
          {loading && mode === "getAll" ? "Loading..." : "Get All Loans"}
        </button>
        <button onClick={() => switchMode("getById")} style={styles.button} disabled={loading}>
          Get Loan By ID
        </button>
        <button onClick={() => switchMode("create")} style={styles.button} disabled={loading}>
          Create Loan
        </button>
      </div>

      {mode === "getById" && (
        <div style={styles.form}>
          <h3 style={styles.formHeading}>Get Loan By ID</h3>
          <input
            type="number"
            placeholder="Enter Loan ID"
            value={selectedId}
            min="1"
            onChange={(e) => setSelectedId(e.target.value)}
            style={styles.input}
          />
          <button onClick={getLoanById} style={styles.buttonForm} disabled={loading}>
            {loading && mode === "getById" ? "Fetching..." : "Fetch"}
          </button>
        </div>
      )}

      {mode === "create" && (
        <form onSubmit={createLoan} style={styles.form}>
          <h3 style={styles.formHeading}>Create Loan</h3>
          <LoanFormFields
            customerId={customerId}
            setCustomerId={setCustomerId}
            type={type}
            setType={setType}
            amount={amount}
            setAmount={setAmount}
            interestRate={interestRate}
            setInterestRate={setInterestRate}
            tenureMonths={tenureMonths}
            setTenureMonths={setTenureMonths}
          />
          <div style={{ display: "flex", gap: "10px" }}>
            <button type="submit" style={styles.buttonForm} disabled={loading}>
              {loading ? "Submitting..." : "Create Loan"}
            </button>
            <button type="button" onClick={resetForm} style={styles.cancelButton}>
              Clear
            </button>
          </div>
        </form>
      )}

      {mode === "update" && (
        <form onSubmit={updateLoan} style={styles.form}>
          <h3 style={styles.formHeading}>Update Loan</h3>
          <input type="number" placeholder="Loan ID" value={selectedId} disabled style={styles.input} />
          <LoanFormFields
            customerId={customerId}
            setCustomerId={setCustomerId}
            type={type}
            setType={setType}
            amount={amount}
            setAmount={setAmount}
            interestRate={interestRate}
            setInterestRate={setInterestRate}
            tenureMonths={tenureMonths}
            setTenureMonths={setTenureMonths}
          />
          <div style={{ display: "flex", gap: "10px" }}>
            <button type="submit" style={styles.buttonForm} disabled={loading}>
              {loading ? "Updating..." : "Update Loan"}
            </button>
            <button type="button" onClick={resetForm} style={styles.cancelButton}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {(error || success) && (
        <div style={styles.messageBox}>
          {error && <p style={styles.error}>{error}</p>}
          {success && <p style={styles.success}>{success}</p>}
        </div>
      )}

      {(mode === "getAll" || mode === "getById") && (
        <div>
          <h3 style={styles.listHeading}>Loans</h3>
          {loans.length === 0 ? (
            <p style={styles.infoText}>No loans available</p>
          ) : (
            loans.map((loan) => (
              <div key={loan.id} style={styles.card}>
                <p><strong>ID:</strong> {loan.id}</p>
                <p><strong>Type:</strong> {loan.type}</p>
                <p><strong>Amount:</strong> {loan.amount}</p>
                <p><strong>Interest:</strong> {loan.interestRate}%</p>
                <p><strong>Tenure:</strong> {loan.tenureMonths} months</p>
                <p><strong>Customer ID:</strong> {loan.customerId}</p>
                <button onClick={() => handleEditLoan(loan)} style={{ ...styles.buttonForm, marginTop: 10 }} disabled={loading}>
                  Edit / Update
                </button>
              </div>
            ))
          )}
        </div>
      )}

      <div style={{ marginTop: 30, textAlign: "center" }}>
        <button onClick={() => navigate("/employee")} style={styles.goBackButton}>
          ⬅ Go Back to Dashboard
        </button>
      </div>
    </div>
  );
};

const LoanFormFields = ({ customerId, setCustomerId, type, setType, amount, setAmount, interestRate, setInterestRate, tenureMonths, setTenureMonths }) => (
  <>
    <input type="number" placeholder="Customer ID" value={customerId} min="1" onChange={(e) => setCustomerId(e.target.value)} style={styles.input} />
    <input type="text" placeholder="Loan Type" value={type} onChange={(e) => setType(e.target.value)} style={styles.input} />
    <input type="number" placeholder="Loan Amount" value={amount} onChange={(e) => setAmount(e.target.value)} style={styles.input} />
    <input type="number" step="0.01" placeholder="Interest Rate (%)" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} style={styles.input} />
    <input type="number" placeholder="Tenure (months)" value={tenureMonths} onChange={(e) => setTenureMonths(e.target.value)} style={styles.input} />
  </>
);

const styles = {
  container: { maxWidth: 900, margin: "30px auto", padding: 20, fontFamily: "Arial, sans-serif", color: "#fff", backgroundColor: "#14213d", borderRadius: 8, boxShadow: "0 2px 8px rgba(0,0,0,0.4)" },
  heading: { color: "#fca311", marginBottom: 20, textAlign: "center" },
  controls: { display: "flex", justifyContent: "center", marginBottom: 20, gap: 12, flexWrap: "wrap" },
  button: { flex: 1, minWidth: 180, backgroundColor: "#fca311", border: "none", borderRadius: 5, color: "#0a0f2a", padding: "10px 16px", fontWeight: 600, cursor: "pointer", boxShadow: "0 4px 12px rgba(252,163,17,0.5)", textAlign: "center" },
  form: { backgroundColor: "#1b2a4a", padding: 20, borderRadius: 7, border: "1px solid #256eff", marginBottom: 25, maxWidth: 680, margin: "0 auto" },
  formHeading: { marginTop: 0, marginBottom: 16, fontWeight: 700, color: "#fca311" },
  input: { display: "block", width: "100%", maxWidth: 320, marginBottom: 14, padding: 8, fontSize: 16, borderRadius: 5, border: "1px solid #256eff", backgroundColor: "#0a0f2a", color: "#fff" },
  buttonForm: { backgroundColor: "#fca311", border: "none", padding: "10px 18px", fontWeight: 700, color: "#0a0f2a", cursor: "pointer", borderRadius: 5, boxShadow: "0 4px 12px rgba(252,163,17,0.5)" },
  cancelButton: { backgroundColor: "#6c757d", border: "none", padding: "10px 18px", fontWeight: 700, color: "#fff", cursor: "pointer", borderRadius: 5, boxShadow: "0 4px 12px rgba(108,117,125,0.5)" },
  infoText: { color: "#fff", fontWeight: "bold" },
  error: { color: "#ff595e", fontWeight: "700", marginTop: 10 },
  success: { color: "#8ac926", fontWeight: "700", marginTop: 10 },
  messageBox: { marginTop: 15, textAlign: "center" },
  listHeading: { fontWeight: 700, color: "#fca311", marginBottom: 10 },
  card: { backgroundColor: "#0a0f2a", border: "1px solid #256eff", padding: 15, borderRadius: 8, marginBottom: 14, boxShadow: "0 1px 4px rgba(0,0,0,0.3)", color: "#fff" },
  goBackButton: { backgroundColor: "#256eff", color: "#fff", padding: "10px 18px", borderRadius: 5, fontWeight: 600, border: "none", cursor: "pointer", boxShadow: "0 4px 12px rgba(37,110,255,0.5)" },
};

export default EmployeeManageLoans;

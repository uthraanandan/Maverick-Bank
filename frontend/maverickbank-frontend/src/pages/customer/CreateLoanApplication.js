import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';  
import api from '../../api/api';
import { AuthContext } from '../../contexts/AuthContext';

const CreateLoanApplication = () => {
  const { authData } = useContext(AuthContext);
  const navigate = useNavigate();

  const [requestedAmount, setRequestedAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [loanId, setLoanId] = useState('');
  const [loanTypes, setLoanTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    api.get('/loans')
      .then(response => setLoanTypes(response.data))
      .catch(() => setError('Failed to load loan types.'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!requestedAmount || !purpose || !loanId) {
      setError('Please fill all fields.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        customerId: authData.customerId,
        requestedAmount: parseFloat(requestedAmount),
        purpose,
        loanId: parseInt(loanId, 10),
      };

      const response = await api.post('/loan-applications', payload);
      setSuccessMsg(`Loan application submitted successfully. ID: ${response.data.id}`);
      setRequestedAmount('');
      setPurpose('');
      setLoanId('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit loan application.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h2>Apply for a Loan</h2>

      {error && <p style={styles.error}>{error}</p>}
      {successMsg && <p style={styles.success}>{successMsg}</p>}

      <label>Loan Type</label>
      <select
        value={loanId}
        onChange={(e) => setLoanId(e.target.value)}
        required
        style={styles.input}
      >
        <option value="">Select a loan type</option>
        {loanTypes.map((loan) => (
          <option key={loan.id} value={loan.id}>
            {loan.type || `Loan ${loan.id}`}
          </option>
        ))}
      </select>

      <label>Amount</label>
      <input
        type="number"
        value={requestedAmount}
        onChange={e => setRequestedAmount(e.target.value)}
        placeholder="Requested loan amount"
        required
        style={styles.input}
      />

      <label>Purpose</label>
      <textarea
        value={purpose}
        onChange={e => setPurpose(e.target.value)}
        placeholder="Loan purpose"
        required
        style={styles.textarea}
      />

      <button type="submit" disabled={loading} style={styles.button}>
        {loading ? 'Submitting...' : 'Apply'}
      </button>
      <button
        type="button"
        onClick={() => navigate('/customer')}
        style={{ ...styles.button, marginTop: 20 }}
      >
        Go Back to Dashboard
      </button>
    </form>
  );
};

const styles = {
  form: {
    maxWidth: 400,
    margin: '40px auto',
    padding: 30,
    borderRadius: 8,
    backgroundColor: '#14213d',
    color: '#fff',
    boxShadow: '0 0 12px rgba(255,255,255,0.2)',
    display: 'flex',
    flexDirection: 'column',
  },
  input: {
    marginBottom: 20,
    padding: 12,
    borderRadius: 6,
    border: '1px solid #256eff',
    backgroundColor: '#0a0f2a',
    color: '#fff',
    fontSize: 16,
  },
  textarea: {
    marginBottom: 20,
    padding: 12,
    borderRadius: 6,
    border: '1px solid #256eff',
    backgroundColor: '#0a0f2a',
    color: '#fff',
    fontSize: 16,
    minHeight: 80,
  },
  button: {
    padding: 14,
    fontWeight: 'bold',
    fontSize: 18,
    borderRadius: 6,
    border: 'none',
    backgroundColor: '#fca311',
    color: '#0a0f2a',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(252,163,17,0.5)',
  },
  error: { color: '#ff595e', marginBottom: 15 },
  success: { color: '#5cb85c', marginBottom: 15 },
};

export default CreateLoanApplication;

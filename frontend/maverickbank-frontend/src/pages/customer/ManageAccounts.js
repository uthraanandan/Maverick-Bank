import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom'; 
import accountService from '../../services/accountService';
import { AuthContext } from '../../contexts/AuthContext';

const ManageAccounts = () => {
  const { authData } = useContext(AuthContext);
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState(''); 
  const [branchId, setBranchId] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!branchId.trim()) {
      setError('Please enter branch ID');
      return;
    }

    setLoading(true);

    try {
      const payload = {
      customerId: authData.customerId,
      accountType: accountType.toUpperCase(),
      branchId: Number(branchId.trim()),
    };


      await accountService.openAccount(payload);

      setSuccessMsg(`Account of type ${accountType} successfully requested.`);
      setBranchId('');
      setAccountType('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to open account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h2>Open New Account</h2>

      {error && <p style={styles.error}>{error}</p>}
      {successMsg && <p style={styles.success}>{successMsg}</p>}

      <label style={styles.label} htmlFor="accountType">Account Type</label>
      <select
        id="accountType"
        value={accountType}
        onChange={e => setAccountType(e.target.value)}
        style={styles.select}
        autoComplete="off"
        disabled={loading}
      >
        <option value="" disabled>Select account type</option>
        <option value="SAVINGS">Savings</option>
        <option value="CHECKING">Checking</option>
        <option value="FIXED">Fixed</option>
        <option value="RECURRING">Recurring</option>
      </select>
      <label style={styles.label} htmlFor="branchId">Branch ID</label>
      <input
        id="branchId"
        type="number"
        value={branchId}
        onChange={e => setBranchId(e.target.value)}
        placeholder="Branch ID"
        style={styles.input}
        required
        autoComplete="off"
        disabled={loading}
      />

      <button type="submit" disabled={loading} style={styles.button}>
        {loading ? 'Opening...' : 'Open Account'}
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
  label: { marginBottom: 6, fontWeight: '600' },
  input: {
    marginBottom: 20,
    padding: 12,
    borderRadius: 6,
    border: '1px solid #256eff',
    backgroundColor: '#0a0f2a',
    color: '#fff',
    fontSize: 16,
  },
  select: {
    marginBottom: 20,
    padding: 12,
    borderRadius: 6,
    border: '1px solid #256eff',
    backgroundColor: '#0a0f2a',
    color: '#fff',
    fontSize: 16,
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

export default ManageAccounts;

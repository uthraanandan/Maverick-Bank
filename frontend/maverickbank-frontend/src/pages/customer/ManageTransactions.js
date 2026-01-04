import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import transactionService from '../../services/transactionService';

const ManageTransactions = () => {
  const navigate = useNavigate();

  const [accountId, setAccountId] = useState('');
  const [type, setType] = useState('DEPOSIT');
  const [amount, setAmount] = useState('');
  const [destinationAccountNumber, setDestinationAccountNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!accountId || !type || !amount || (type === 'TRANSFER' && !destinationAccountNumber)) {
      setError('Please fill all required fields.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        accountId: parseInt(accountId),
        amount: parseFloat(amount),
        type: type.toUpperCase(),
        ...(type === 'TRANSFER' ? { destinationAccountNumber } : {})
      };

      const response = await transactionService.create(payload);
      setSuccessMsg(`Transaction successful! Transaction ID: ${response.id}`);
      setAccountId('');
      setAmount('');
      setDestinationAccountNumber('');
    } catch (err) {
      console.error('Transaction error:', err.response?.data || err);
      setError(
        err.response?.data?.message ||
        err.response?.data?.details ||
        JSON.stringify(err.response?.data) ||
        'Transaction failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h2>Make a Transaction</h2>
      {error && <p style={styles.error}>{error}</p>}
      {successMsg && <p style={styles.success}>{successMsg}</p>}

      <label>Account ID</label>
      <input
        type="number"
        value={accountId}
        onChange={e => setAccountId(e.target.value)}
        placeholder="Account ID"
        required
        style={styles.input}
      />

      <label>Transaction Type</label>
      <select value={type} onChange={e => setType(e.target.value)} style={styles.input}>
        <option value="DEPOSIT">Deposit</option>
        <option value="WITHDRAWAL">Withdraw</option>
        <option value="TRANSFER">Transfer</option>
      </select>

      <label>Amount</label>
      <input
        type="number"
        min="1"
        step="any"
        value={amount}
        onChange={e => setAmount(e.target.value)}
        placeholder="Amount"
        required
        style={styles.input}
      />

      {type === 'TRANSFER' && (
        <>
          <label>Destination Account Number</label>
          <input
            type="text"
            value={destinationAccountNumber}
            onChange={e => setDestinationAccountNumber(e.target.value)}
            placeholder="Destination Account Number"
            required
            style={styles.input}
          />
        </>
      )}

      <button type="submit" disabled={loading} style={styles.button}>
        {loading ? 'Processing...' : 'Submit'}
      </button>

      <button
        type="button"
        onClick={() => navigate('/customer')}
        style={{ ...styles.button, marginTop: 20, backgroundColor: '#fca311', color: '#0a0f2a' }}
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
  button: {
    padding: 14,
    fontWeight: 'bold',
    fontSize: 18,
    borderRadius: 6,
    border: 'none',
    backgroundColor: '#2196f3',
    color: '#fff',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(33,150,243,0.5)',
  },
  error: { color: '#ff595e', marginBottom: 15 },
  success: { color: '#5cb85c', marginBottom: 15 },
};

export default ManageTransactions;

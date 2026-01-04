import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import customerService from '../../services/customerService';

const ManageCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    gender: '',
    contactNumber: '',
    address: '',
    dateOfBirth: '',
    aadharNumber: '',
    panNumber: '',
    username: ''
  });

  const navigate = useNavigate();

  const resetMessages = () => {
    setError('');
    setSuccess('');
  };

  const switchMode = (newMode, preserveMessages = false) => {
    setMode(newMode);
    setError('');
    if (!preserveMessages) {
      setSuccess('');
    }
    setSelectedId('');
    if (newMode !== 'getAll' && newMode !== 'getById') {
      setCustomers([]);
    }
    setFormData({
      name: '',
      gender: '',
      contactNumber: '',
      address: '',
      dateOfBirth: '',
      aadharNumber: '',
      panNumber: '',
      username: ''
    });
  };

  const getAllCustomers = async (showMessage = true) => {
    if (showMessage) resetMessages();
    setLoading(true);
    setMode('getAll');
    try {
      const result = await customerService.getAll();
      setCustomers(result);
      if (showMessage) setSuccess('Fetched all customers successfully ✅');
    } catch {
      if (showMessage) setError('Failed to fetch customers ❌');
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const getCustomerById = async () => {
    if (!selectedId || Number(selectedId) < 1) {
      setError('Please enter a valid customer ID (must be >= 1)');
      return;
    }
    resetMessages();
    setLoading(true);
    try {
      const customer = await customerService.getById(selectedId);
      if (customer) {
        setCustomers([customer]);
        setSuccess(`Customer with ID ${selectedId} fetched successfully ✅`);
      } else {
        setError('Customer not found ❌');
        setCustomers([]);
      }
    } catch {
      setError('Customer not found ❌');
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const createCustomer = async () => {
    resetMessages();
    setLoading(true);

    if (!formData.dateOfBirth) {
      setError('Date of Birth is required');
      setLoading(false);
      return;
    }

    try {
      await customerService.create(formData);
      setSuccess('Customer created successfully ✅');
      switchMode(null, true);
      setCustomers([]);
    }  catch (err) {
  console.error("Create customer error response:", err.response);
  setError(
    err.response?.data?.message ||
    err.response?.data || 
    err.message || 
    'Failed to create customer ❌'
  );
}
finally {
      setLoading(false);
    }
  };

  const updateCustomer = async () => {
    if (!selectedId) {
      setError('Please enter a customer ID to update');
      return;
    }
    resetMessages();
    setLoading(true);

    if (!formData.dateOfBirth) {
      setError('Date of Birth is required');
      setLoading(false);
      return;
    }

    try {
      await customerService.update(selectedId, formData);
      setSuccess(`Customer with ID ${selectedId} updated successfully ✅`);
      switchMode(null, true);
      setCustomers([]);
      setSelectedId('');
    } catch (error) {
      console.error("Update failed response:", error.response);
      const message = error.response?.data?.message || error.response?.data || 'Failed to update customer ❌';
      setError(message);
    }

 finally {
      setLoading(false);
    }
  };

  const deleteCustomer = async () => {
    if (!selectedId || Number(selectedId) < 1) {
      setError('Please enter a valid customer ID (must be >= 1)');
      return;
    }
    resetMessages();
    setLoading(true);
    try {
      await customerService.delete(selectedId);
      setSuccess(`Customer with ID ${selectedId} deleted successfully ✅`);
      switchMode(null, true);
      setSelectedId('');
      getAllCustomers(false);
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        'Failed to delete customer ❌';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleEditCustomer = (customer) => {
    setMode('update');
    setSelectedId(customer.id);
    setFormData({
      name: customer.name,
      gender: customer.gender,
      contactNumber: customer.contactNumber,
      address: customer.address,
      dateOfBirth: customer.dateOfBirth,
      aadharNumber: customer.aadharNumber,
      panNumber: customer.panNumber,
      username: customer.username || ''
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
    setSuccess('');
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Manage Customers</h2>

      <div style={styles.controls}>
        <button onClick={() => getAllCustomers()} style={styles.button}>
          Get All Customers
        </button>
        <button onClick={() => switchMode('getById')} style={styles.button}>
          Get Customer By ID
        </button>
        <button onClick={() => switchMode('create')} style={styles.button}>
          Create Customer
        </button>
        <button onClick={() => switchMode('delete')} style={styles.button}>
          Delete Customer
        </button>
      </div>
      {mode === 'create' && (
        <div style={styles.form}>
          <h3 style={styles.formHeading}>Create Customer</h3>
          <CustomerFormFields formData={formData} handleChange={handleChange} />
          <button onClick={createCustomer} style={styles.buttonForm}>
            Create
          </button>
        </div>
      )}
      {mode === 'update' && (
        <div style={styles.form}>
          <h3 style={styles.formHeading}>Update Customer</h3>
          <input
            type="number"
            placeholder="Customer ID"
            value={selectedId}
            disabled
            style={styles.input}
          />
          <CustomerFormFields formData={formData} handleChange={handleChange} />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={updateCustomer} style={styles.buttonForm}>
              Update
            </button>
            <button onClick={() => switchMode(null)} style={styles.cancelButton}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {mode === 'delete' && (
        <div style={styles.form}>
          <h3 style={styles.formHeading}>Delete Customer</h3>
          <input
            type="number"
            placeholder="Enter Customer ID"
            value={selectedId}
            min="1" 
            onChange={(e) => setSelectedId(e.target.value)}
            style={styles.input}
          />
          <button onClick={deleteCustomer} style={styles.buttonForm}>
            Confirm Delete
          </button>
        </div>
      )}
      {mode === 'getById' && (
        <div style={styles.form}>
          <h3 style={styles.formHeading}>Get Customer By ID</h3>
          <input
            type="number"
            placeholder="Enter Customer ID"
            value={selectedId}
            min="1"  
            onChange={(e) => setSelectedId(e.target.value)}
            style={styles.input}
          />
          <button onClick={getCustomerById} style={styles.buttonForm}>
            Fetch
          </button>
        </div>
      )}
      {error && <p style={styles.error}>{error}</p>}
      {success && <p style={styles.success}>{success}</p>}
      {loading && <p style={styles.loading}>Loading...</p>}
      {(mode === 'getAll' || mode === 'getById') && (
        <div>
          <h3 style={styles.listHeading}>Customers</h3>
          {customers.length === 0 ? (
            <p style={styles.infoText}>No customers available</p>
          ) : (
            customers.map((c) => (
              <div key={c.id} style={styles.customerCard}>
                <p><strong>ID:</strong> {c.id}</p>
                <p><strong>Name:</strong> {c.name}</p>
                <p><strong>Gender:</strong> {c.gender}</p>
                <p><strong>Contact:</strong> {typeof c.contactNumber === 'object' ? JSON.stringify(c.contactNumber) : c.contactNumber}</p>
                <p><strong>Aadhar Number:</strong> {typeof c.aadharNumber === 'object' ? JSON.stringify(c.aadharNumber) : c.aadharNumber}</p>
                <button
                  onClick={() => handleEditCustomer(c)}
                  style={{ ...styles.buttonForm, marginTop: 10 }}
                >
                  Update
                </button>
              </div>
            ))
          )}
        </div>
      )}
      <div style={{ marginTop: 30, textAlign: 'center' }}>
        <button onClick={() => navigate('/employee')} style={styles.goBackButton}>
          ⬅ Go Back to Dashboard
        </button>
      </div>
    </div>
  );
};
const CustomerFormFields = ({ formData, handleChange }) => (
  <>
    <input name="username" placeholder="Username" value={formData.username} onChange={handleChange} style={styles.input} />
    <input name="name" placeholder="Name" value={formData.name} onChange={handleChange} style={styles.input} />
    <input name="gender" placeholder="Gender" value={formData.gender} onChange={handleChange} style={styles.input} />
    <input name="contactNumber" placeholder="Contact Number" value={formData.contactNumber} onChange={handleChange} style={styles.input} />
    <input name="address" placeholder="Address" value={formData.address} onChange={handleChange} style={styles.input} />
    <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} style={styles.input} />
    <input name="aadharNumber" placeholder="Aadhar Number" value={formData.aadharNumber} onChange={handleChange} style={styles.input} />
    <input name="panNumber" placeholder="PAN Number" value={formData.panNumber} onChange={handleChange} style={styles.input} />
  </>
);

const styles = {
  container: {
    maxWidth: 900,
    margin: '30px auto',
    padding: 20,
    fontFamily: 'Arial, sans-serif',
    color: '#fff',
    backgroundColor: '#14213d',
    borderRadius: 8,
    boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
  },
  heading: { color: '#fca311', marginBottom: 20, textAlign: 'center' },
  controls: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
    flexWrap: 'wrap',
  },
  button: {
    flex: 1,
    minWidth: 150,
    backgroundColor: '#fca311',
    border: 'none',
    borderRadius: 5,
    color: '#0a0f2a',
    padding: '10px 16px',
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(252,163,17,0.5)',
    transition: 'background-color 0.25s ease',
    textAlign: 'center',
  },
  form: {
    backgroundColor: '#1b2a4a',
    padding: 20,
    borderRadius: 7,
    border: '1px solid #256eff',
    marginBottom: 25,
    maxWidth: 680,
    margin: '0 auto',
  },
  formHeading: {
    marginTop: 0,
    marginBottom: 16,
    fontWeight: 700,
    color: '#fca311',
  },
  input: {
    display: 'block',
    width: '100%',
    maxWidth: 320,
    marginBottom: 14,
    padding: 8,
    fontSize: 16,
    borderRadius: 5,
    border: '1px solid #256eff',
    backgroundColor: '#0a0f2a',
    color: '#fff',
  },
  buttonForm: {
    backgroundColor: '#fca311',
    border: 'none',
    padding: '10px 18px',
    fontWeight: 700,
    color: '#0a0f2a',
    cursor: 'pointer',
    borderRadius: 5,
    boxShadow: '0 4px 12px rgba(252,163,17,0.5)',
  },
  cancelButton: {
    backgroundColor: '#6c757d',
    border: 'none',
    padding: '10px 18px',
    fontWeight: 700,
    color: '#fff',
    cursor: 'pointer',
    borderRadius: 5,
    boxShadow: '0 4px 12px rgba(108,117,125,0.5)',
  },
  infoText: { color: '#fff', fontWeight: 'bold' },
  error: { color: '#ff595e', fontWeight: '700', marginTop: 10 },
  success: { color: '#8ac926', fontWeight: '700', marginTop: 10 },
  loading: { color: '#fca311', fontWeight: '600', marginTop: 10 },
  listHeading: { fontWeight: 700, color: '#fca311', marginBottom: 10 },
  customerCard: {
    backgroundColor: '#0a0f2a',
    border: '1px solid #256eff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 14,
    boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
    color: '#fff',
  },
  goBackButton: {
    backgroundColor: '#256eff',
    color: '#fff',
    padding: '10px 18px',
    borderRadius: 5,
    fontWeight: 600,
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(37,110,255,0.5)',
  },
};

export default ManageCustomers;

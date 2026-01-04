import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import authService from "../../services/authService";

import './RegisterForm.css';

const RegisterForm = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    role: 'ROLE_CUSTOMER',
    name: '',
    position: '',
    branchId: '',
    gender: '',
    contactNumber: '',
    address: '',
    dateOfBirth: '',
    aadharNumber: '',
    panNumber: '',
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState(null);

  const validate = () => {
    const newErrors = {};
    if (!formData.username) newErrors.username = 'Username is required';
    if (!formData.password) newErrors.password = 'Password is required';
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';

    if (formData.role === 'ROLE_EMPLOYEE') {
      if (!formData.name) newErrors.name = 'Name is required';
      if (!formData.position) newErrors.position = 'Position is required';
      if (!formData.branchId) newErrors.branchId = 'Branch is required';
    }

    if (formData.role === 'ROLE_CUSTOMER') {
      if (!formData.name) newErrors.name = 'Name is required';
      if (!formData.gender) newErrors.gender = 'Gender is required';
      if (!formData.contactNumber) newErrors.contactNumber = 'Contact number is required';
      if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
      if (!formData.aadharNumber) newErrors.aadharNumber = 'Aadhar number is required';
      if (!formData.panNumber) newErrors.panNumber = 'PAN number is required';
    }
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const calculateAge = (dob) => {
    const birthDate = new Date(dob);
    const diff = Date.now() - birthDate.getTime();
    const ageDate = new Date(diff);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setErrors({});
  setSuccessMessage(null);

  const validationErrors = validate();
  if (Object.keys(validationErrors).length > 0) {
    setErrors(validationErrors);
    return;
  }

  try {
    const payload = {
      username: formData.username,
      password: formData.password,
      role: formData.role,
      name: formData.name,
      ...(formData.role === 'ROLE_EMPLOYEE' && {
        position: formData.position,
        branchId: Number(formData.branchId),
      }),
      ...(formData.role === 'ROLE_CUSTOMER' && {
        gender: formData.gender,
        contactNumber: formData.contactNumber,
        address: formData.address || undefined,
        dateOfBirth: formData.dateOfBirth,
        age: calculateAge(formData.dateOfBirth),
        aadharNumber: formData.aadharNumber,
        panNumber: formData.panNumber,
      }),
    };

    await authService.register(payload);

    setSuccessMessage('Registration successful! Please login.');
    setFormData({
      username: '',
      password: '',
      confirmPassword: '',
      role: 'ROLE_CUSTOMER',
      name: '',
      position: '',
      branchId: '',
      gender: '',
      contactNumber: '',
      address: '',
      dateOfBirth: '',
      aadharNumber: '',
      panNumber: '',
    });
  } catch (err) {
    const data = err.response?.data;
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      setErrors(data);
    } else if (data?.details && typeof data.details === 'object') {
      setErrors(data.details);
    } else if (data?.message) {
      setErrors({ submit: data.message });
    } else {
      setErrors({ submit: 'Registration failed' });
    }
  }
};

  return (
    <div
      className="register-container"
      style={{ backgroundImage: "url(/images/bank-regbg.png)" }}
    >
      <form className="register-form" onSubmit={handleSubmit} noValidate>
        {/* Logo Top-Left */}
        <div className="register-form-logo">
          <img
            src="/images/maverickbank-logo.png"
            alt="Maverick Bank Logo"
            className="register-logo"
          />
        </div>
        {/* Centered Heading */}
        <div className="register-form-header">
          <span>REGISTER</span>
        </div>
        <div className="register-form-content">
          {errors.submit && <p className="error-message">{errors.submit}</p>}
          {successMessage && <p className="success-message">{successMessage}</p>}

          <label>
            Username:
            <input
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="Enter your username"
              autoComplete="username"
            />
            {errors.username && <small className="error-message">{errors.username}</small>}
          </label>

          <label>
            Password:
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
              autoComplete="new-password"
            />
            {errors.password && <small className="error-message">{errors.password}</small>}
          </label>

          <label>
            Confirm Password:
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              placeholder="Confirm your password"
              autoComplete="new-password"
            />
            {errors.confirmPassword && <small className="error-message">{errors.confirmPassword}</small>}
          </label>

          <label>
            Role:
            <select name="role" value={formData.role} onChange={handleChange}>
              <option value="ROLE_CUSTOMER">Customer</option>
              <option value="ROLE_EMPLOYEE">Employee</option>
            </select>
          </label>

          {formData.role === 'ROLE_EMPLOYEE' && (
            <>
              <label>
                Name:
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Full Name"
                />
                {errors.name && <small className="error-message">{errors.name}</small>}
              </label>

              <label>
                Position:
                <input
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                  required
                  placeholder="Position"
                />
                {errors.position && <small className="error-message">{errors.position}</small>}
              </label>

              <label>
                Branch:
                <input
                  name="branchId"
                  type="number"
                  value={formData.branchId}
                  onChange={handleChange}
                  required
                  placeholder="Branch ID"
                />
                {errors.branchId && <small className="error-message">{errors.branchId}</small>}
              </label>
            </>
          )}

          {(formData.role === 'ROLE_CUSTOMER') && (
            <>
              <label>
                Name:
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Full Name"
                />
                {errors.name && <small className="error-message">{errors.name}</small>}
              </label>

              <label>
                Gender:
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">--Select--</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {errors.gender && <small className="error-message">{errors.gender}</small>}
              </label>

              <label>
                Contact Number:
                <input
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  required
                  placeholder="Phone Number"
                />
                {errors.contactNumber && (
                  <small className="error-message">{errors.contactNumber}</small>
                )}
              </label>

              <label>
                Address:
                <input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Optional"
                />
              </label>

              <label>
                Date of Birth:
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  required
                />
                {errors.dateOfBirth && (
                  <small className="error-message">{errors.dateOfBirth}</small>
                )}
              </label>

              <label>
                Aadhar Number:
                <input
                  name="aadharNumber"
                  value={formData.aadharNumber}
                  onChange={handleChange}
                  required
                  placeholder="Aadhar Number"
                />
                {errors.aadharNumber && (
                  <small className="error-message">{errors.aadharNumber}</small>
                )}
              </label>

              <label>
                PAN Number:
                <input
                  name="panNumber"
                  value={formData.panNumber}
                  onChange={handleChange}
                  required
                  placeholder="PAN Number"
                />
                {errors.panNumber && (
                  <small className="error-message">{errors.panNumber}</small>
                )}
              </label>
            </>
          )}

          <button type="submit">Register</button>

          <p style={{ marginTop: '10px', textAlign: 'center' }}>
            Already have an account? <Link to="/login">Login here</Link>
          </p>
        </div>
      </form>
    </div>
  );
};

export default RegisterForm;

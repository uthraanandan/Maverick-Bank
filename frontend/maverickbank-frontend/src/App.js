import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import PrivateRoute from './routes/PrivateRoute';

import LoginForm from './pages/auth/LoginForm';
import RegisterForm from './pages/auth/RegisterForm';
import HomePage from './pages/HomePage';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import Profile from './pages/customer/pages/Profile';
import Transactions from './pages/customer/pages/Transactions';
import Loans from './pages/customer/pages/Loans';
import Accounts from './pages/customer/pages/Accounts';
import Beneficiaries from './pages/customer/Beneficiaries';
import ManageTransactions from './pages/customer/ManageTransactions';
import ManageAccounts from './pages/customer/ManageAccounts';
import CreateLoanApplication from './pages/customer/CreateLoanApplication';
import LoanApplications from './pages/customer/pages/LoanApplication';
import Beneficiary from './pages/customer/pages/Beneficiary';
import EmployeeDashboard from './pages/Employee/EmployeeDashboard';
import EmployeeProfile from './pages/Employee/pages/EmployeeProfile';
import ManageCustomers from './pages/Employee/ManageCustomers';
import EmployeeManageTransactions from './pages/Employee/EmployeeManageTransactions';
import EmployeeManageLoans from './pages/Employee/EmployeeManageLoans';
import EmployeeManageBranches from './pages/Employee/EmployeeManageBranches';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminAccounts from './pages/Admin/pages/AdminAccounts';
import AdminCustomers from './pages/Admin/pages/AdminCustomers';
import Employees from './pages/Admin/pages/Employees';
import AdminLoans from './pages/Admin/pages/AdminLoans';
import AdminLoanApplications from './pages/Admin/pages/AdminLoanApplications';
import AdminTransactions from './pages/Admin/pages/AdminTransactions';
import AdminBeneficiaries from './pages/Admin/pages/AdminBeneficiaries';
import AdminBranches from './pages/Admin/pages/AdminBranches';
import AdminUserAccounts from './pages/Admin/pages/AdminUserAccounts';
import EmployeeManageAccounts from './pages/Employee/EmployeeManageAccounts';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<HomePage />} /> 
          <Route
            path="/customer/profile"
            element={
              <PrivateRoute allowedRoles={['ROLE_CUSTOMER']}>
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/customer/*"
            element={
              <PrivateRoute allowedRoles={['ROLE_CUSTOMER']}>
                <CustomerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/customer/transactions"
            element={
              <PrivateRoute allowedRoles={['ROLE_CUSTOMER']}>
                <Transactions />
              </PrivateRoute>
            }
          />
          <Route
            path="/customer/loans"
            element={
              <PrivateRoute allowedRoles={['ROLE_CUSTOMER']}>
                <Loans />
              </PrivateRoute>
            }
          />
          <Route
            path="/customer/accounts"
            element={
              <PrivateRoute allowedRoles={['ROLE_CUSTOMER']}>
                <Accounts />
              </PrivateRoute>
            }
          />
          <Route
            path="/customer/loan-applications"
            element={
              <PrivateRoute allowedRoles={['ROLE_CUSTOMER']}>
                <LoanApplications />
              </PrivateRoute>
            }
          />
          <Route
            path="/customer/beneficiary"
            element={
              <PrivateRoute allowedRoles={['ROLE_CUSTOMER']}>
                <Beneficiary />
              </PrivateRoute>
            }
          />
          <Route
            path="/customer/manage-accounts"
            element={
              <PrivateRoute allowedRoles={['ROLE_CUSTOMER']}>
                <ManageAccounts />
              </PrivateRoute>
            }
          />
          <Route
            path="/customer/beneficiaries"
            element={
              <PrivateRoute allowedRoles={['ROLE_CUSTOMER']}>
                <Beneficiaries />
              </PrivateRoute>
            }
          />
          <Route
            path="/customer/create-loan-applications"
            element={
              <PrivateRoute allowedRoles={['ROLE_CUSTOMER']}>
                <CreateLoanApplication />
              </PrivateRoute>
            }
          />
          <Route
            path="/customer/manage-transactions"
            element={
              <PrivateRoute allowedRoles={['ROLE_CUSTOMER']}>
                <ManageTransactions />
              </PrivateRoute>
            }
          />
          <Route
            path="/employee"
            element={
              <PrivateRoute allowedRoles={['ROLE_EMPLOYEE']}>
                <EmployeeDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/employee/profile"
            element={
              <PrivateRoute allowedRoles={['ROLE_EMPLOYEE']}>
                <EmployeeProfile />
              </PrivateRoute>
            }
          />
          <Route
            path="/employee/manage-customers"
            element={
              <PrivateRoute allowedRoles={['ROLE_EMPLOYEE']}>
                <ManageCustomers />
              </PrivateRoute>
            }
          />
          <Route
            path="/employee/manage-accounts"
            element={
              <PrivateRoute allowedRoles={['ROLE_EMPLOYEE']}>
                <EmployeeManageAccounts />
              </PrivateRoute>
            }
          />
          <Route
            path="/employee/manage-transactions"
            element={
              <PrivateRoute allowedRoles={['ROLE_EMPLOYEE']}>
                <EmployeeManageTransactions />
              </PrivateRoute>
            }
          />
          <Route
            path="/employee/manage-loans"
            element={
              <PrivateRoute allowedRoles={['ROLE_EMPLOYEE']}>
                <EmployeeManageLoans />
              </PrivateRoute>
            }
          />
          <Route
            path="/employee/manage-branches"
            element={
              <PrivateRoute allowedRoles={['ROLE_EMPLOYEE']}>
                <EmployeeManageBranches />
              </PrivateRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <PrivateRoute allowedRoles={['ROLE_ADMIN']}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/accounts"
            element={
              <PrivateRoute allowedRoles={['ROLE_ADMIN']}>
                <AdminAccounts />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/customers"
            element={
              <PrivateRoute allowedRoles={['ROLE_ADMIN']}>
                <AdminCustomers />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/employees"
            element={
              <PrivateRoute allowedRoles={['ROLE_ADMIN']}>
                <Employees />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/loans"
            element={
              <PrivateRoute allowedRoles={['ROLE_ADMIN']}>
                <AdminLoans />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/loan-applications"
            element={
              <PrivateRoute allowedRoles={['ROLE_ADMIN']}>
                <AdminLoanApplications />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/transactions"
            element={
              <PrivateRoute allowedRoles={['ROLE_ADMIN']}>
                <AdminTransactions />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/beneficiaries"
            element={
              <PrivateRoute allowedRoles={['ROLE_ADMIN']}>
                <AdminBeneficiaries />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/branches"
            element={
              <PrivateRoute allowedRoles={['ROLE_ADMIN']}>
                <AdminBranches />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/user-accounts"
            element={
              <PrivateRoute allowedRoles={['ROLE_ADMIN']}>
                <AdminUserAccounts />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

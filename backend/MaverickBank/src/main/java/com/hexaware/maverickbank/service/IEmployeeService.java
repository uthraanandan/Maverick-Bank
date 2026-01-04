package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.Account;
import com.hexaware.maverickbank.model.Employee;
import com.hexaware.maverickbank.model.LoanApplication;

import java.util.List;

public interface IEmployeeService {
    List<Employee> getAllEmployees();
    Employee getEmployeeById(Long id);
    Employee saveEmployee(Employee employee);
    void deleteEmployee(Long id);


    Employee assignToBranch(Long employeeId, Long branchId);
    List<Account> getAccountsToApprove();
    void approveAccount(Long accountId);
    void closeAccount(Long accountId);

    List<LoanApplication> getPendingApplications();
    void reviewApplication(Long loanApplicationId, boolean approve);
    Employee getEmployeeByUsername(String username);

}

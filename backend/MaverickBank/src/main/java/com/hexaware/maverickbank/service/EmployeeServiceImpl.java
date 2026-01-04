package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.Account;
import com.hexaware.maverickbank.model.Branch;
import com.hexaware.maverickbank.model.Employee;
import com.hexaware.maverickbank.model.LoanApplication;
import com.hexaware.maverickbank.repository.AccountRepository;
import com.hexaware.maverickbank.repository.BranchRepository;
import com.hexaware.maverickbank.repository.EmployeeRepository;
import com.hexaware.maverickbank.repository.LoanApplicationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmployeeServiceImpl implements IEmployeeService {

    private final EmployeeRepository employeeRepo;
    private final BranchRepository branchRepo;
    private final AccountRepository accountRepo;
    private final LoanApplicationRepository loanAppRepo;

    public EmployeeServiceImpl(EmployeeRepository employeeRepo,
                               BranchRepository branchRepo,
                               AccountRepository accountRepo,
                               LoanApplicationRepository loanAppRepo) {
        this.employeeRepo = employeeRepo;
        this.branchRepo = branchRepo;
        this.accountRepo = accountRepo;
        this.loanAppRepo = loanAppRepo;
    }

    @Override
    public List<Employee> getAllEmployees() {
        return employeeRepo.findAll();
    }

    @Override
    public Employee getEmployeeById(Long id) {
        return employeeRepo.findById(id).orElse(null);
    }

    @Override
    public Employee saveEmployee(Employee employee) {
        return employeeRepo.save(employee);
    }

    @Override
    public void deleteEmployee(Long id) {
        employeeRepo.deleteById(id);
    }

    @Override
    public Employee assignToBranch(Long employeeId, Long branchId) {
        Employee employee = employeeRepo.findById(employeeId)
                .orElseThrow(() -> new IllegalArgumentException("Employee not found"));
        Branch branch = branchRepo.findById(branchId)
                .orElseThrow(() -> new IllegalArgumentException("Branch not found"));
        employee.setBranch(branch);
        return employeeRepo.save(employee);
    }

    @Override
    public List<Account> getAccountsToApprove() {
        return accountRepo.findByStatus("PENDING");
    }

    @Override
    public void approveAccount(Long accountId) {
        Account account = accountRepo.findById(accountId)
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));
        account.setStatus("ACTIVE");
        accountRepo.save(account);
    }

    @Override
    public void closeAccount(Long accountId) {
        Account account = accountRepo.findById(accountId)
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));
        account.setStatus("CLOSED");
        accountRepo.save(account);
    }

    @Override
    public List<LoanApplication> getPendingApplications() {
        return loanAppRepo.findByStatus("PENDING");
    }

    @Override
    public void reviewApplication(Long loanApplicationId, boolean approve) {
        LoanApplication application = loanAppRepo.findById(loanApplicationId)
                .orElseThrow(() -> new IllegalArgumentException("Loan application not found"));
        application.setStatus(approve ? "APPROVED" : "REJECTED");
        loanAppRepo.save(application);

    }
    @Override
    public Employee getEmployeeByUsername(String username) {
        return employeeRepo.findByUserAccount_Username(username);
    }
}

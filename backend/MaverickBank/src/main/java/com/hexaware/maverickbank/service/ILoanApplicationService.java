package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.LoanApplication;

import java.util.List;

public interface ILoanApplicationService {
    List<LoanApplication> getAll();
    LoanApplication getById(Long id);
    LoanApplication save(LoanApplication loanApplication);
    void delete(Long id);


    List<LoanApplication> getPendingApplications();
    void approveApplication(Long id);
    void rejectApplication(Long id);
    List<LoanApplication> getByCustomerId(Long customerId);

}

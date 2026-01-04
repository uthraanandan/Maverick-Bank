package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.LoanApplication;
import com.hexaware.maverickbank.repository.LoanApplicationRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class LoanApplicationServiceImpl implements ILoanApplicationService {
    private final LoanApplicationRepository repo;

    public LoanApplicationServiceImpl(LoanApplicationRepository repo) {
        this.repo = repo;
    }

    @Override
    public List<LoanApplication> getAll() {
        return repo.findAll();
    }

    @Override
    public LoanApplication getById(Long id) {
        return repo.findById(id).orElse(null);
    }

    @Override
    public LoanApplication save(LoanApplication loanApplication) {
        return repo.save(loanApplication);
    }

    @Override
    public void delete(Long id) {
        repo.deleteById(id);
    }



    @Override
    public List<LoanApplication> getPendingApplications() {
        return repo.findByStatus("PENDING");
    }

    @Override
    public void approveApplication(Long id) {
        LoanApplication app = repo.findById(id)
                .orElseThrow(() -> new IllegalStateException("Loan Application not found"));
        app.setStatus("APPROVED");
        repo.save(app);

    }

    @Override
    public void rejectApplication(Long id) {
        LoanApplication app = repo.findById(id)
                .orElseThrow(() -> new IllegalStateException("Loan Application not found"));
        app.setStatus("REJECTED");
        repo.save(app);
    }
    @Override
    public List<LoanApplication> getByCustomerId(Long customerId) {
        return repo.findByCustomerId(customerId);
    }

}


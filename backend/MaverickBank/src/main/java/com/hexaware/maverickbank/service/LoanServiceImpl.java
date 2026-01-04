package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.Loan;
import com.hexaware.maverickbank.repository.LoanRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class LoanServiceImpl implements ILoanService {
    private final LoanRepository repo;

    public LoanServiceImpl(LoanRepository repo) {
        this.repo = repo;
    }

    @Override
    public List<Loan> getAll() {
        return repo.findAll();
    }

    @Override
    public Loan getById(Long id) {
        return repo.findById(id).orElse(null);
    }

    @Override
    public Loan save(Loan loan) {
        return repo.save(loan);
    }

    @Override
    public void delete(Long id) {
        repo.deleteById(id);
    }

    @Override
    public List<Loan> getLoansByCustomer(Long customerId) {
        return repo.findByCustomerId(customerId);
    }
    @Override
    public List<Loan> getByCustomerId(Long customerId) {
        return repo.findByCustomerId(customerId);
    }

}
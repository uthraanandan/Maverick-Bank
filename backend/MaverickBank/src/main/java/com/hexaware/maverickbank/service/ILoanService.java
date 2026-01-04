package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.Loan;

import java.util.List;

public interface ILoanService {
    List<Loan> getAll();
    Loan getById(Long id);
    Loan save(Loan loan);
    void delete(Long id);
    List<Loan> getLoansByCustomer(Long customerId);
    List<Loan> getByCustomerId(Long customerId);

}


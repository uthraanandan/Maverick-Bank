package com.hexaware.maverickbank.repository;

import com.hexaware.maverickbank.model.LoanApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LoanApplicationRepository extends JpaRepository<LoanApplication, Long> {
    List<LoanApplication> findByCustomerId(Long customerId);

    List<LoanApplication> findByStatus(String status);
}


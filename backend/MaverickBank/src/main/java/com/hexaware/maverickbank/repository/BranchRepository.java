package com.hexaware.maverickbank.repository;

import com.hexaware.maverickbank.model.Branch;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BranchRepository extends JpaRepository<Branch, Long> {
    List<Branch> findByBankName(String bankName);

    Optional<Branch> findByBranchCode(String branchCode);
}

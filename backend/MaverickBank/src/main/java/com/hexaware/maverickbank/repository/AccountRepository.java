package com.hexaware.maverickbank.repository;

import com.hexaware.maverickbank.model.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface AccountRepository extends JpaRepository<Account, Long> {
    Optional<Account> findByAccountNumber(String accountNumber);
    List<Account> findByStatus(String status);
    List<Account> findByCustomerId(Long customerId);
    boolean existsByAccountNumber(String accountNumber);


}



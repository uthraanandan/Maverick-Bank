package com.hexaware.maverickbank.repository;

import com.hexaware.maverickbank.model.Account;
import com.hexaware.maverickbank.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findTop10ByAccountIdOrderByTransactionDateDesc(Long accountId);

    Page<Transaction> findByAccountIdOrderByTransactionDateDesc(Long accountId, Pageable pageable);
    List<Transaction> findByAccountIdIn(List<Long> accountIds);

}

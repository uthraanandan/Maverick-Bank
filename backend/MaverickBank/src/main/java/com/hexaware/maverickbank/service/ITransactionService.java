package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.Account;
import com.hexaware.maverickbank.model.Transaction;

import java.util.List;

public interface ITransactionService {
    List<Transaction> getAll();
    Transaction getById(Long id);
    Transaction save(Transaction transaction);
    void delete(Long id);


    Transaction performTransaction(Long accountId, Double amount, String type, String destAccountNumber) throws IllegalArgumentException;
    List<Transaction> getTransactionsForAccount(Long accountId, int limit);
    List<Transaction> getMiniStatement(Long accountId);
    List<Transaction> getByCustomerId(Long customerId) ;

}

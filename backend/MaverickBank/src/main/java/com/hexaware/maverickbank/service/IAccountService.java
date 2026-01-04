package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.Account;

import java.util.List;

public interface IAccountService {
    List<Account> getAll();
    Account getById(Long id);
    Account save(Account account);
    void delete(Long id);


    Account openAccount(Account account, Long customerId) throws IllegalArgumentException;
    void approveAccount(Long accountId) throws IllegalStateException;
    List<Account> getByCustomerId(Long customerId) ;
    }



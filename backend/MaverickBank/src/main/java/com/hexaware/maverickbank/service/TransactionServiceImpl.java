package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.Account;
import com.hexaware.maverickbank.model.Transaction;
import com.hexaware.maverickbank.repository.AccountRepository;
import com.hexaware.maverickbank.repository.TransactionRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TransactionServiceImpl implements ITransactionService {
    private final TransactionRepository repo;
    private final AccountRepository accountRepo;

    public TransactionServiceImpl(TransactionRepository repo, AccountRepository accountRepo) {
        this.repo = repo;
        this.accountRepo = accountRepo;
    }

    @Override
    public List<Transaction> getAll() {
        return repo.findAll();
    }

    @Override
    public Transaction getById(Long id) {
        return repo.findById(id).orElse(null);
    }

    @Override
    public Transaction save(Transaction transaction) {
        return repo.save(transaction);
    }

    @Override
    public void delete(Long id) {
        repo.deleteById(id);
    }

    @Override
    public List<Transaction> getByCustomerId(Long customerId) {
        List<Account> customerAccounts = accountRepo.findByCustomerId(customerId);
        List<Long> accountIds = customerAccounts.stream()
                .map(Account::getId)
                .collect(Collectors.toList());


        return repo.findByAccountIdIn(accountIds);
    }

    @Override
    public Transaction performTransaction(Long accountId, Double amount, String type, String destAccountNumber) throws IllegalArgumentException {
        Account account = accountRepo.findById(accountId)
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));
        if (amount <= 0) throw new IllegalArgumentException("Amount must be positive");

        String transactionType = type.toUpperCase();
        switch (transactionType) {
            case "DEPOSIT":
                account.setBalance(account.getBalance() + amount);
                destAccountNumber = "";
                break;
            case "WITHDRAWAL":
                if (account.getBalance() < amount) throw new IllegalArgumentException("Insufficient balance");
                account.setBalance(account.getBalance() - amount);
                destAccountNumber = "";
                break;
            case "TRANSFER":
                if (destAccountNumber == null || destAccountNumber.isEmpty()) {
                    throw new IllegalArgumentException("Destination account number must be provided for transfer");
                }
                if (account.getBalance() < amount) throw new IllegalArgumentException("Insufficient balance");
                Account destAccount = accountRepo.findByAccountNumber(destAccountNumber)
                        .orElseThrow(() -> new IllegalArgumentException("Destination account not found"));
                account.setBalance(account.getBalance() - amount);
                destAccount.setBalance(destAccount.getBalance() + amount);
                accountRepo.save(destAccount);
                break;
            default:
                throw new IllegalArgumentException("Invalid transaction type");
        }

        accountRepo.save(account);

        Transaction transaction = new Transaction();
        transaction.setAccount(account);
        transaction.setAmount(amount);
        transaction.setType(transactionType);
        transaction.setDestinationAccountNumber(destAccountNumber);
        transaction.setTransactionDate(new Date());

        return repo.save(transaction);
    }

    @Override
    public List<Transaction> getTransactionsForAccount(Long accountId, int limit) {
        if (limit == 10) {
            return repo.findTop10ByAccountIdOrderByTransactionDateDesc(accountId);
        } else {
            Pageable pageable = PageRequest.of(0, limit);
            return repo.findByAccountIdOrderByTransactionDateDesc(accountId, pageable).getContent();
        }
    }

    @Override
    public List<Transaction> getMiniStatement(Long accountId) {
        return repo.findTop10ByAccountIdOrderByTransactionDateDesc(accountId);
    }
}

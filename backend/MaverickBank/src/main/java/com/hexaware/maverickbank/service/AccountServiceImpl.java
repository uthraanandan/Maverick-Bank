package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.Account;
import com.hexaware.maverickbank.model.Branch;
import com.hexaware.maverickbank.model.Customer;
import com.hexaware.maverickbank.repository.AccountRepository;
import com.hexaware.maverickbank.repository.BranchRepository;
import com.hexaware.maverickbank.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AccountServiceImpl implements IAccountService {
    private final AccountRepository repo;
    private final CustomerRepository customerRepo;
    private final BranchRepository branchRepo;

    public AccountServiceImpl(AccountRepository repo, CustomerRepository customerRepo, BranchRepository branchRepo) {
        this.repo = repo;
        this.customerRepo = customerRepo;
        this.branchRepo = branchRepo;
    }

    @Override
    public List<Account> getAll() {
        return repo.findAll();
    }

    @Override
    public Account getById(Long id) {
        return repo.findById(id).orElse(null);
    }

    @Override
    public Account save(Account account) {
        if (account.getBranch() != null && account.getBranch().getId() != null) {
            Branch managedBranch = branchRepo.findById(account.getBranch().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Branch not found with id: " + account.getBranch().getId()));
            account.setBranch(managedBranch);
        } else {
            throw new IllegalArgumentException("Branch id must be provided");
        }

        if (account.getId() != null) {
            Account existing = repo.findById(account.getId()).orElse(null);
            if (existing != null && account.getStatus() == null) {
                account.setStatus(existing.getStatus());
            }
        }

        return repo.save(account);
    }

    @Override
    public void delete(Long id) {
        repo.deleteById(id);
    }

    @Override
    public Account openAccount(Account account, Long customerId) throws IllegalArgumentException {

        Customer customer = customerRepo.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"));
        account.setCustomer(customer);


        if (account.getBranch() != null && account.getBranch().getId() != null) {
            Branch managedBranch = branchRepo.findById(account.getBranch().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Branch not found with id: " + account.getBranch().getId()));
            account.setBranch(managedBranch);


            int randomNum = (int)(Math.random() * 90000) + 10000;
            account.setIfscCode("IFSC" + randomNum);


            account.setBranchName(managedBranch.getBranchName());
        } else {
            throw new IllegalArgumentException("Branch id must be provided");
        }

        List<String> allowedTypes = List.of("SAVINGS", "CHECKING", "FIXED", "RECURRING");


        if (account.getAccountType() == null || account.getAccountType().isBlank()) {
            account.setAccountType("CHECKING");
        } else {
            String typeUpper = account.getAccountType().toUpperCase();
            if (!allowedTypes.contains(typeUpper)) {
                throw new IllegalArgumentException(
                        "Invalid account type. Allowed types are: " + allowedTypes
                );
            }
            account.setAccountType(typeUpper);
        }

        String generatedAccountNumber = generateUniqueAccountNumber();
        account.setAccountNumber(generatedAccountNumber);


        if (account.getBalance() == null) {
            account.setBalance(500.0);
        }

        account.setStatus("PENDING");

        return repo.save(account);
    }

    private String generateUniqueAccountNumber() {
        int randomNum = (int)(Math.random() * 90000) + 10000;
        String accountNumber = "ACC" + randomNum;
        if (repo.existsByAccountNumber(accountNumber)) {
            return generateUniqueAccountNumber();
        }
        return accountNumber;
    }



    @Override
    public void approveAccount(Long accountId) throws IllegalStateException {
        Account account = repo.findById(accountId)
                .orElseThrow(() -> new IllegalStateException("Account not found"));

        if (!"PENDING".equalsIgnoreCase(account.getStatus())) {
            throw new IllegalStateException("Only pending accounts can be approved.");
        }

        account.setStatus("ACTIVE");
        repo.save(account);
    }
    @Override
    public List<Account> getByCustomerId(Long customerId) {
        return repo.findByCustomerId(customerId);
    }
}

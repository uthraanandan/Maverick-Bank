package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.*;
import com.hexaware.maverickbank.repository.CustomerRepository;
import com.hexaware.maverickbank.repository.LoanRepository;
import com.hexaware.maverickbank.repository.UserAccountRepository;
import com.hexaware.maverickbank.exception.InvalidDataException;
import com.hexaware.maverickbank.exception.ResourceNotFoundException;


import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Period;

import java.util.Collections;

import java.util.List;

@Service
public class CustomerServiceImpl implements ICustomerService {
    private final CustomerRepository repo;
    private final UserAccountRepository userAccountRepo;
    private final LoanRepository loanRepo;

    public CustomerServiceImpl(CustomerRepository repo, UserAccountRepository userAccountRepo,LoanRepository loanRepo) {
        this.repo = repo;
        this.userAccountRepo = userAccountRepo;
        this.loanRepo = loanRepo;
    }

    @Override
    public List<Customer> getAll() {
        return repo.findAll();
    }

    @Override
    public Customer getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
    }

    @Override
    public Customer save(Customer customer) {
        if (customer.getUserAccount() != null && customer.getUserAccount().getUsername() != null) {
            String username = customer.getUserAccount().getUsername();

            UserAccount ua = userAccountRepo.findByUsername(username)
                    .orElseThrow(() -> new InvalidDataException("Invalid username: " + username));

            if (repo.findByUserAccountId(ua.getId()).isPresent() && (customer.getId() == null)) {
                throw new InvalidDataException("Customer already exists for this username: " + username);
            }

            customer.setUserAccount(ua);
        } else {
            throw new InvalidDataException("Username is required for linking UserAccount");
        }

        if (customer.getDateOfBirth() != null) {
            customer.setAge(calculateAge(customer.getDateOfBirth()));
            if (customer.getAge() < 18) {
                throw new InvalidDataException("Customer must be at least 18 years old");
            }
        } else {
            customer.setAge(null);
        }

        return repo.save(customer);
    }




    @Override
    public void delete(Long id) {
        Customer customer = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
        List<Loan> loans = loanRepo.findByCustomerId(id);
        if (!loans.isEmpty()) {
            loanRepo.deleteAll(loans);
        }
        if (customer.getAccounts() != null) {
            customer.getAccounts().forEach(acc -> acc.setCustomer(null));
        }
        if (customer.getBeneficiaries() != null) {
            customer.getBeneficiaries().forEach(b -> b.setCustomer(null));
        }
        if (customer.getUserAccount() != null) {
            customer.setUserAccount(null);
        }
        repo.save(customer);

        repo.delete(customer);
    }


    @Override
    public Customer registerCustomer(Customer customer) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String loggedInUsername = auth.getName();

        UserAccount savedUserAccount = userAccountRepo.findByUsername(loggedInUsername)
                .orElseThrow(() -> new InvalidDataException("UserAccount not found for logged-in user"));

        Long userAccountId = savedUserAccount.getId();
        if (repo.findByUserAccountId(userAccountId).isPresent()) {
            throw new InvalidDataException("Customer already exists for this user account");
        }
        customer.setUserAccount(savedUserAccount);

        if (customer.getDateOfBirth() != null) {
            customer.setAge(calculateAge(customer.getDateOfBirth()));
            if (customer.getAge() < 18) {
                throw new InvalidDataException("Customer must be at least 18 years old");
            }
        } else {
            customer.setAge(null);
        }

        return repo.save(customer);
    }


    @Override
    public List<Account> getAccountsForCustomer(Long customerId) {
        return repo.findById(customerId)
                .map(Customer::getAccounts)
                .orElse(Collections.emptyList());
    }

    @Override
    public List<Beneficiary> getBeneficiariesForCustomer(Long customerId) {
        return repo.findById(customerId)
                .map(Customer::getBeneficiaries)
                .orElse(Collections.emptyList());
    }

    private Integer calculateAge(LocalDate dob) {

        return Period.between(dob, LocalDate.now()).getYears();
    }
    @Override
    public Customer getByUsername(String username) {
        System.out.println("Searching for username: " + username);
        return repo.findByUserAccountUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with username: " + username));
    }


}

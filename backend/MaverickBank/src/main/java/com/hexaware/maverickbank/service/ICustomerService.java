package com.hexaware.maverickbank.service;
import com.hexaware.maverickbank.model.Account;
import com.hexaware.maverickbank.model.Beneficiary;
import com.hexaware.maverickbank.model.Customer;

import java.util.List;


public interface ICustomerService {
    List<Customer> getAll();
    Customer getById(Long id);
    Customer save(Customer customer);
    void delete(Long id);

    Customer registerCustomer(Customer customer) throws IllegalArgumentException;
    List<Account> getAccountsForCustomer(Long customerId);
    List<Beneficiary> getBeneficiariesForCustomer(Long customerId);
    Customer getByUsername(String username);
}

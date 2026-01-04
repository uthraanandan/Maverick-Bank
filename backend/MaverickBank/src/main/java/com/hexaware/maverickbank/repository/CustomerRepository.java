package com.hexaware.maverickbank.repository;

import com.hexaware.maverickbank.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Optional<Customer> findByUserAccountUsername(String username);
    Optional<Customer> findByUserAccountId(Long userAccountId);



}

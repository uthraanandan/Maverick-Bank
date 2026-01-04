package com.hexaware.maverickbank.repository;

import com.hexaware.maverickbank.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    Employee findByUserAccount_Username(String username);

}


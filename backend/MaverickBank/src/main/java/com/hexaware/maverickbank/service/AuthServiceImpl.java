package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.dto.LoginRequestDTO;
import com.hexaware.maverickbank.dto.UserRegistrationDTO;
import com.hexaware.maverickbank.model.*;
import com.hexaware.maverickbank.repository.BranchRepository;
import com.hexaware.maverickbank.repository.CustomerRepository;
import com.hexaware.maverickbank.repository.EmployeeRepository;
import com.hexaware.maverickbank.repository.UserAccountRepository;
import com.hexaware.maverickbank.security.JwtUtil;
import jakarta.transaction.Transactional;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthServiceImpl implements IAuthService {
    private final UserAccountRepository userAccountRepo;
    private final CustomerRepository customerRepo;
    private final EmployeeRepository employeeRepo;
    private final BranchRepository branchRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthServiceImpl(UserAccountRepository userAccountRepo, CustomerRepository customerRepo,
                           EmployeeRepository employeeRepo, BranchRepository branchRepo, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userAccountRepo = userAccountRepo;
        this.customerRepo = customerRepo;
        this.employeeRepo = employeeRepo;
        this.branchRepo = branchRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Override
    @Transactional
    public UserAccount register(UserRegistrationDTO dto) throws IllegalArgumentException {
        if (dto.getRole() == Role.ROLE_ADMIN) {
            throw new IllegalArgumentException("Admin users cannot be registered.");
        }

        if (userAccountRepo.findByUsername(dto.getUsername()).isPresent()) {
            throw new IllegalArgumentException("Username already exists");
        }

        UserAccount user = new UserAccount();
        user.setUsername(dto.getUsername());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setRole(dto.getRole());

        UserAccount savedUser = userAccountRepo.save(user);

        if (dto.getRole() != null) {
            if (dto.getRole() == Role.ROLE_CUSTOMER) {
                try {
                    createAndSaveCustomer(dto, savedUser);
                } catch (Exception e) {
                    e.printStackTrace();
                    throw new RuntimeException("Failed to create customer profile");
                }
            } else if (dto.getRole() == Role.ROLE_EMPLOYEE) {
                try {
                    createAndSaveEmployee(dto, savedUser);
                } catch (Exception e) {
                    e.printStackTrace();
                    throw new RuntimeException("Failed to create employee profile");
                }
            }
        }

        return savedUser;
    }

    private void createAndSaveCustomer(UserRegistrationDTO dto, UserAccount savedUser) {
        Customer customer = new Customer();
        customer.setName(dto.getName());
        customer.setGender(dto.getGender());
        customer.setContactNumber(dto.getContactNumber());
        customer.setAddress(dto.getAddress());
        customer.setDateOfBirth(dto.getDateOfBirth());
        customer.setAadharNumber(dto.getAadharNumber());
        customer.setPanNumber(dto.getPanNumber());
        customer.setAge(dto.getAge());
        customer.setUserAccount(savedUser);
        customerRepo.save(customer);
    }

    private void createAndSaveEmployee(UserRegistrationDTO dto, UserAccount savedUser) {
        Employee employee = new Employee();
        employee.setName(dto.getName());
        employee.setPosition(dto.getPosition());
        employee.setUserAccount(savedUser);
        if (dto.getBranchId() != null) {
            Branch branch = branchRepo.findById(dto.getBranchId())
                    .orElseThrow(() -> new IllegalArgumentException("Branch not found"));
            employee.setBranch(branch);
        }

        employeeRepo.save(employee);
    }

    @Override
    public String login(LoginRequestDTO dto) throws AuthenticationException {
        UserAccount user = userAccountRepo.findByUsername(dto.getUsername())
                .orElseThrow(() -> new BadCredentialsException("Invalid username or password"));

        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Invalid username or password");
        }

        return jwtUtil.generateToken(user);
    }

    @Override
    public Optional<UserAccount> getByUsername(String username) {
        return userAccountRepo.findByUsername(username);
    }
}

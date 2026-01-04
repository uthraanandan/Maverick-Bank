package com.hexaware.maverickbank.controller;

import com.hexaware.maverickbank.dto.CustomerDTO;
import com.hexaware.maverickbank.exception.InvalidDataException;
import com.hexaware.maverickbank.exception.ResourceNotFoundException;
import com.hexaware.maverickbank.model.Account;
import com.hexaware.maverickbank.model.Beneficiary;
import com.hexaware.maverickbank.model.Customer;
import com.hexaware.maverickbank.model.UserAccount;
import com.hexaware.maverickbank.repository.UserAccountRepository;
import com.hexaware.maverickbank.service.ICustomerService;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/customers")
public class CustomerController {
    private static final Logger logger = LoggerFactory.getLogger(CustomerController.class);

    private final ICustomerService service;
    private final ModelMapper mapper;
    private final UserAccountRepository userAccountRepo;

    public CustomerController(ICustomerService service, UserAccountRepository userAccountRepo, ModelMapper mapper) {
        this.service = service;
        this.mapper = mapper;
        this.userAccountRepo = userAccountRepo;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public List<CustomerDTO> getAll() {
        logger.info("Fetching all customers");
        List<CustomerDTO> customers = service.getAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
        logger.info("Fetched {} customers", customers.size());
        return customers;
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE') or hasRole('CUSTOMER')")
    public ResponseEntity<CustomerDTO> getById(@PathVariable Long id) {
        logger.info("Fetching customer by id: {}", id);
        Customer customer = service.getById(id);
        if (customer == null) {
            logger.warn("Customer with id {} not found", id);
            return ResponseEntity.notFound().build();
        }
        logger.info("Customer found: {}", id);
        return ResponseEntity.ok(convertToDto(customer));
    }

    @GetMapping("/username/{username}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE') or hasRole('CUSTOMER')")
    public ResponseEntity<CustomerDTO> getByUsername(@PathVariable String username) {
        logger.info("Fetching customer by username: {}", username);
        Customer customer = service.getByUsername(username);
        if (customer == null) {
            logger.warn("Customer with username '{}' not found", username);
            return ResponseEntity.notFound().build();
        }
        logger.info("Customer found with username: {}", username);
        return ResponseEntity.ok(convertToDto(customer));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public ResponseEntity<?> create(@Valid @RequestBody CustomerDTO dto) {
        logger.info("Creating customer for username: {}", dto.getUsername());
        try {
            Customer customer = mapper.map(dto, Customer.class);

            UserAccount userAccount = userAccountRepo.findByUsername(dto.getUsername())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "UserAccount not found for username: " + dto.getUsername()));

            customer.setUserAccount(userAccount);

            Customer saved = service.save(customer);
            logger.info("Customer created successfully for username: {}", dto.getUsername());
            return new ResponseEntity<>(convertToDto(saved), HttpStatus.CREATED);
        } catch (InvalidDataException e) {
            logger.warn("Invalid data for customer creation: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            logger.error("Failed to create customer for username {}: {}", dto.getUsername(), e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to create customer");
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public ResponseEntity<CustomerDTO> update(@PathVariable Long id, @Valid @RequestBody CustomerDTO dto) {
        logger.info("Updating customer with id: {}", id);
        Customer existing = service.getById(id);
        if (existing == null) {
            logger.warn("Customer with id {} not found for update", id);
            return ResponseEntity.notFound().build();
        }
        Customer customer = mapper.map(dto, Customer.class);
        customer.setId(id);
        customer.setUserAccount(existing.getUserAccount());
        Customer updated = service.save(customer);
        logger.info("Customer with id {} updated successfully", id);
        return ResponseEntity.ok(convertToDto(updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER') or hasRole('EMPLOYEE')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        logger.info("Deleting customer with id: {}", id);
        Customer existing = service.getById(id);
        if (existing == null) {
            logger.warn("Customer with id {} not found for delete", id);
            return ResponseEntity.notFound().build();
        }
        try {
            service.delete(id);
            logger.info("Customer with id {} deleted successfully", id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            logger.error("Failed to delete customer with id {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    private CustomerDTO convertToDto(Customer customer) {
        CustomerDTO dto = mapper.map(customer, CustomerDTO.class);

        List<Long> accountIds = (customer.getAccounts() != null)
                ? customer.getAccounts().stream().map(Account::getId).collect(Collectors.toList())
                : List.of();

        List<Long> beneficiaryIds = (customer.getBeneficiaries() != null)
                ? customer.getBeneficiaries().stream().map(Beneficiary::getId).collect(Collectors.toList())
                : List.of();

        dto.setAccountIds(accountIds);
        dto.setBeneficiaryIds(beneficiaryIds);

        if (customer.getUserAccount() != null) {
            dto.setUsername(customer.getUserAccount().getUsername());
        }

        return dto;
    }
}
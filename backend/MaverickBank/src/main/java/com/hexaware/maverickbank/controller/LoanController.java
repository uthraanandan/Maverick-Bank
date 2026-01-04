package com.hexaware.maverickbank.controller;

import com.hexaware.maverickbank.dto.LoanDTO;
import com.hexaware.maverickbank.exception.ResourceNotFoundException;
import com.hexaware.maverickbank.model.Customer;
import com.hexaware.maverickbank.model.Loan;
import com.hexaware.maverickbank.repository.CustomerRepository;
import com.hexaware.maverickbank.service.ILoanService;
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
@RequestMapping("/loans")
public class LoanController {
    private static final Logger logger = LoggerFactory.getLogger(LoanController.class);

    private final ILoanService service;
    private final ModelMapper mapper;
    private final CustomerRepository customerRepository;

    public LoanController(ILoanService service, ModelMapper mapper, CustomerRepository customerRepository) {
        this.service = service;
        this.mapper = mapper;
        this.customerRepository = customerRepository;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE') or hasRole('CUSTOMER')")
    public List<LoanDTO> getAll() {
        logger.info("Fetching all loans");
        List<LoanDTO> loans = service.getAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
        logger.info("Fetched {} loans", loans.size());
        return loans;
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE') or hasRole('CUSTOMER')")
    public ResponseEntity<LoanDTO> getById(@PathVariable Long id) {
        logger.info("Fetching loan by id: {}", id);
        Loan loan = service.getById(id);
        if (loan == null) {
            logger.warn("Loan with id {} not found", id);
            return ResponseEntity.notFound().build();
        }
        logger.info("Loan found with id: {}", id);
        return ResponseEntity.ok(convertToDto(loan));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE') or hasRole('CUSTOMER')")
    public ResponseEntity<LoanDTO> create(@Valid @RequestBody LoanDTO dto) {
        logger.info("Creating loan for customer id: {}", dto.getCustomerId());
        if (dto.getCustomerId() == null) {
            logger.warn("Loan creation failed: missing customerId");
            return ResponseEntity.badRequest().build();
        }

        Customer customer = customerRepository.findById(dto.getCustomerId())
                .orElseThrow(() -> {
                    logger.warn("Customer not found with id: {}", dto.getCustomerId());
                    return new ResourceNotFoundException("Customer not found with ID: " + dto.getCustomerId());
                });

        Loan loan = mapper.map(dto, Loan.class);
        loan.setCustomer(customer);

        Loan saved = service.save(loan);
        logger.info("Loan created with id: {}", saved.getId());
        return new ResponseEntity<>(convertToDto(saved), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public ResponseEntity<LoanDTO> update(@PathVariable Long id, @Valid @RequestBody LoanDTO dto) {
        logger.info("Updating loan with id: {}", id);
        Loan existing = service.getById(id);
        if (existing == null) {
            logger.warn("Loan with id {} not found for update", id);
            return ResponseEntity.notFound().build();
        }
        Loan loan = convertToEntity(dto);
        loan.setId(id);
        Loan updated = service.save(loan);
        logger.info("Loan updated with id: {}", id);
        return ResponseEntity.ok(convertToDto(updated));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public List<LoanDTO> getByCustomerId(@PathVariable Long customerId) {
        logger.info("Fetching loans for customer id: {}", customerId);
        List<LoanDTO> loans = service.getByCustomerId(customerId).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
        logger.info("Fetched {} loans for customer id: {}", loans.size(), customerId);
        return loans;
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        logger.info("Deleting loan with id: {}", id);
        service.delete(id);
        logger.info("Loan with id {} deleted", id);
        return ResponseEntity.noContent().build();
    }

    private LoanDTO convertToDto(Loan loan) {
        LoanDTO dto = mapper.map(loan, LoanDTO.class);
        if (loan.getCustomer() != null) {
            dto.setCustomerId(loan.getCustomer().getId());
        }
        return dto;
    }

    private Loan convertToEntity(LoanDTO dto) {
        Loan loan = mapper.map(dto, Loan.class);
        if (dto.getCustomerId() != null) {
            Customer customer = new Customer();
            customer.setId(dto.getCustomerId());
            loan.setCustomer(customer);
        }
        return loan;
    }
}


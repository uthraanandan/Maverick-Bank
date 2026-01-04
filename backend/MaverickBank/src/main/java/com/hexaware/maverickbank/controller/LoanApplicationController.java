package com.hexaware.maverickbank.controller;

import com.hexaware.maverickbank.dto.LoanApplicationDTO;
import com.hexaware.maverickbank.model.Customer;
import com.hexaware.maverickbank.model.Loan;
import com.hexaware.maverickbank.model.LoanApplication;
import com.hexaware.maverickbank.service.ILoanApplicationService;
import jakarta.validation.Valid;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/loan-applications")
public class LoanApplicationController {
    private static final Logger logger = LoggerFactory.getLogger(LoanApplicationController.class);

    private final ILoanApplicationService service;
    private final ModelMapper mapper;

    public LoanApplicationController(ILoanApplicationService service, ModelMapper mapper) {
        this.service = service;
        this.mapper = mapper;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public List<LoanApplicationDTO> getAll() {
        logger.info("Fetching all loan applications");
        List<LoanApplicationDTO> applications = service.getAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
        logger.info("Fetched {} loan applications", applications.size());
        return applications;
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE') or hasRole('CUSTOMER')")
    public ResponseEntity<LoanApplicationDTO> getById(@PathVariable Long id) {
        logger.info("Fetching loan application by id: {}", id);
        LoanApplication application = service.getById(id);
        if (application == null) {
            logger.warn("Loan application with id {} not found", id);
            return ResponseEntity.notFound().build();
        }
        logger.info("Loan application found with id: {}", id);
        return ResponseEntity.ok(convertToDto(application));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public List<LoanApplicationDTO> getByCustomerId(@PathVariable Long customerId) {
        logger.info("Fetching loan applications for customer id: {}", customerId);
        List<LoanApplicationDTO> applications = service.getByCustomerId(customerId).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
        logger.info("Fetched {} loan applications for customer id: {}", applications.size(), customerId);
        return applications;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<LoanApplicationDTO> create(@Valid @RequestBody LoanApplicationDTO dto) {
        logger.info("Creating loan application for customer id: {}, loan id: {}", dto.getCustomerId(), dto.getLoanId());
        dto.setStatus("PENDING");
        dto.setApplicationDate(new Date());
        LoanApplication application = convertToEntity(dto);
        LoanApplication saved = service.save(application);
        logger.info("Loan application created with id: {}", saved.getId());
        return new ResponseEntity<>(convertToDto(saved), HttpStatus.CREATED);
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public ResponseEntity<LoanApplicationDTO> approve(@PathVariable Long id) {
        logger.info("Approving loan application with id: {}", id);
        LoanApplication application = service.getById(id);
        if (application == null) {
            logger.warn("Loan application with id {} not found for approval", id);
            return ResponseEntity.notFound().build();
        }
        application.setStatus("APPROVED");
        LoanApplication saved = service.save(application);
        logger.info("Loan application with id {} approved", id);
        return ResponseEntity.ok(convertToDto(saved));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public ResponseEntity<LoanApplicationDTO> reject(@PathVariable Long id) {
        logger.info("Rejecting loan application with id: {}", id);
        LoanApplication application = service.getById(id);
        if (application == null) {
            logger.warn("Loan application with id {} not found for rejection", id);
            return ResponseEntity.notFound().build();
        }
        application.setStatus("REJECTED");
        LoanApplication saved = service.save(application);
        logger.info("Loan application with id {} rejected", id);
        return ResponseEntity.ok(convertToDto(saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public ResponseEntity<LoanApplicationDTO> update(@PathVariable Long id, @Valid @RequestBody LoanApplicationDTO dto) {
        logger.info("Updating loan application with id: {}", id);
        LoanApplication existing = service.getById(id);
        if (existing == null) {
            logger.warn("Loan application with id {} not found for update", id);
            return ResponseEntity.notFound().build();
        }

        if (dto.getRequestedAmount() != null) {
            existing.setRequestedAmount(dto.getRequestedAmount());
            logger.debug("Updated requested amount to {}", dto.getRequestedAmount());
        }
        if (dto.getPurpose() != null) {
            existing.setPurpose(dto.getPurpose());
            logger.debug("Updated purpose");
        }
        if (dto.getStatus() != null) {
            existing.setStatus(dto.getStatus());
            logger.debug("Updated status to {}", dto.getStatus());
        }
        if (dto.getApplicationDate() != null) {
            existing.setApplicationDate(dto.getApplicationDate());
            logger.debug("Updated application date");
        }
        if (dto.getLoanId() != null) {
            existing.setLoan(new Loan());
            existing.getLoan().setId(dto.getLoanId());
            logger.debug("Updated loan id to {}", dto.getLoanId());
        }
        if (dto.getCustomerId() != null) {
            existing.setCustomer(new Customer());
            existing.getCustomer().setId(dto.getCustomerId());
            logger.debug("Updated customer id to {}", dto.getCustomerId());
        }

        LoanApplication updated = service.save(existing);
        logger.info("Loan application with id {} updated", id);
        LoanApplicationDTO result = convertToDto(updated);
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        logger.info("Deleting loan application with id: {}", id);
        service.delete(id);
        logger.info("Loan application with id {} deleted", id);
        return ResponseEntity.noContent().build();
    }

    private LoanApplicationDTO convertToDto(LoanApplication application) {
        LoanApplicationDTO dto = mapper.map(application, LoanApplicationDTO.class);
        if (application.getCustomer() != null)
            dto.setCustomerId(application.getCustomer().getId());
        if (application.getLoan() != null)
            dto.setLoanId(application.getLoan().getId());
        return dto;
    }

    private LoanApplication convertToEntity(LoanApplicationDTO dto) {
        LoanApplication application = mapper.map(dto, LoanApplication.class);
        if (dto.getCustomerId() != null) {
            application.setCustomer(new Customer());
            application.getCustomer().setId(dto.getCustomerId());
        }
        if (dto.getLoanId() != null) {
            application.setLoan(new Loan());
            application.getLoan().setId(dto.getLoanId());
        }
        return application;
    }
}


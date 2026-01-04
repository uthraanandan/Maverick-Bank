package com.hexaware.maverickbank.controller;

import com.hexaware.maverickbank.dto.ErrorResponseDTO;
import com.hexaware.maverickbank.dto.TransactionDTO;
import com.hexaware.maverickbank.model.Account;
import com.hexaware.maverickbank.model.Transaction;
import com.hexaware.maverickbank.service.ITransactionService;
import jakarta.validation.Valid;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/transactions")
public class TransactionController {
    private static final Logger logger = LoggerFactory.getLogger(TransactionController.class);

    private final ITransactionService service;
    private final ModelMapper mapper;

    public TransactionController(ITransactionService service, ModelMapper mapper) {
        this.service = service;
        this.mapper = mapper;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public List<TransactionDTO> getAll() {
        logger.info("Fetching all transactions");
        List<TransactionDTO> transactions = service.getAll().stream()
                .map(transaction -> mapper.map(transaction, TransactionDTO.class))
                .collect(Collectors.toList());
        logger.info("Fetched {} transactions", transactions.size());
        return transactions;
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE') or hasRole('CUSTOMER')")
    public ResponseEntity<TransactionDTO> getById(@PathVariable Long id) {
        logger.info("Fetching transaction by id: {}", id);
        Transaction transaction = service.getById(id);
        if (transaction == null) {
            logger.warn("Transaction with id {} not found", id);
            return ResponseEntity.notFound().build();
        }
        logger.info("Transaction found with id: {}", id);
        return ResponseEntity.ok(mapper.map(transaction, TransactionDTO.class));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public ResponseEntity<TransactionDTO> update(@PathVariable Long id, @Valid @RequestBody TransactionDTO dto) {
        logger.info("Updating transaction with id: {}", id);
        Transaction existing = service.getById(id);
        if (existing == null) {
            logger.warn("Transaction with id {} not found for update", id);
            return ResponseEntity.notFound().build();
        }

        if (dto.getAmount() != null) {
            existing.setAmount(dto.getAmount());
            logger.debug("Updated amount to {}", dto.getAmount());
        }
        if (dto.getType() != null) {
            existing.setType(dto.getType());
            logger.debug("Updated type to {}", dto.getType());
        }
        if (dto.getAccountId() != null) {
            Account account = new Account();
            account.setId(dto.getAccountId());
            existing.setAccount(account);
            logger.debug("Updated account id to {}", dto.getAccountId());
        }
        if (dto.getDestinationAccountNumber() != null) {
            existing.setDestinationAccountNumber(dto.getDestinationAccountNumber());
            logger.debug("Updated destination account number to {}", dto.getDestinationAccountNumber());
        }
        if (dto.getTransactionDate() != null) {
            existing.setTransactionDate(dto.getTransactionDate());
            logger.debug("Updated transaction date to {}", dto.getTransactionDate());
        }

        Transaction updated = service.save(existing);
        logger.info("Transaction with id {} updated successfully", id);
        TransactionDTO result = mapper.map(updated, TransactionDTO.class);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public List<TransactionDTO> getByCustomerId(@PathVariable Long customerId) {
        logger.info("Fetching transactions for customer id: {}", customerId);
        List<TransactionDTO> transactions = service.getByCustomerId(customerId).stream()
                .map(tx -> mapper.map(tx, TransactionDTO.class))
                .collect(Collectors.toList());
        logger.info("Fetched {} transactions for customer id: {}", transactions.size(), customerId);
        return transactions;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> create(@Valid @RequestBody TransactionDTO dto) {
        logger.info("Creating transaction for account id: {}, type: {}, amount: {}",
                dto.getAccountId(), dto.getType(), dto.getAmount());
        try {
            Transaction transaction = service.performTransaction(
                    dto.getAccountId(),
                    dto.getAmount(),
                    dto.getType(),
                    dto.getDestinationAccountNumber()
            );
            logger.info("Transaction created successfully with id: {}", transaction.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(mapper.map(transaction, TransactionDTO.class));
        } catch (IllegalArgumentException e) {
            logger.warn("Failed to create transaction: {}", e.getMessage());
            ErrorResponseDTO error = new ErrorResponseDTO("Bad Request", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        } catch (Exception e) {
            logger.error("Unexpected error while creating transaction: {}", e.getMessage(), e);
            ErrorResponseDTO error = new ErrorResponseDTO("Internal Server Error", "Transaction creation failed");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @GetMapping("/account/{accountId}/mini-statement")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public List<TransactionDTO> getMiniStatement(@PathVariable Long accountId) {
        logger.info("Fetching mini statement for account id: {}", accountId);
        List<TransactionDTO> miniStatement = service.getMiniStatement(accountId)
                .stream()
                .map(tx -> mapper.map(tx, TransactionDTO.class))
                .collect(Collectors.toList());
        logger.info("Fetched {} transactions for mini statement of account id: {}", miniStatement.size(), accountId);
        return miniStatement;
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        logger.info("Deleting transaction with id: {}", id);
        service.delete(id);
        logger.info("Transaction with id {} deleted", id);
    }
}

package com.hexaware.maverickbank.controller;

import com.hexaware.maverickbank.dto.AccountDTO;
import com.hexaware.maverickbank.dto.ApproveResponseDTO;
import com.hexaware.maverickbank.model.Account;
import com.hexaware.maverickbank.repository.AccountRepository;
import com.hexaware.maverickbank.service.IAccountService;
import jakarta.validation.Valid;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/accounts")
public class AccountController {
    private static final Logger logger = LoggerFactory.getLogger(AccountController.class);

    private final IAccountService service;
    private final ModelMapper mapper;
    private final AccountRepository accountRepo;

    public AccountController(IAccountService service, ModelMapper mapper, AccountRepository accountRepo) {
        this.service = service;
        this.mapper = mapper;
        this.accountRepo = accountRepo;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','EMPLOYEE')")
    public List<AccountDTO> getAll() {
        logger.info("Fetching all accounts");
        List<AccountDTO> accounts = service.getAll().stream()
                .map(acc -> mapper.map(acc, AccountDTO.class))
                .collect(Collectors.toList());
        logger.info("Fetched {} accounts", accounts.size());
        return accounts;
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','EMPLOYEE')")
    public ResponseEntity<AccountDTO> getById(@PathVariable Long id) {
        logger.info("Fetching account by id: {}", id);
        Account account = service.getById(id);
        if (account == null) {
            logger.warn("Account with id {} not found", id);
            return ResponseEntity.notFound().build();
        }
        AccountDTO dto = mapper.map(account, AccountDTO.class);
        logger.info("Account found with id: {}", id);
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public List<AccountDTO> getByCustomerId(@PathVariable Long customerId) {
        logger.info("Fetching accounts for customer id: {}", customerId);
        List<AccountDTO> accounts = service.getByCustomerId(customerId).stream()
                .map(acc -> mapper.map(acc, AccountDTO.class))
                .collect(Collectors.toList());
        logger.info("Fetched {} accounts for customer id: {}", accounts.size(), customerId);
        return accounts;
    }

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public AccountDTO openAccount(@Valid @RequestBody AccountDTO dto) {
        logger.info("Opening account for customer id: {}", dto.getCustomerId());
        Account account = mapper.map(dto, Account.class);
        Account saved = service.openAccount(account, dto.getCustomerId());
        logger.info("Account opened with id: {} for customer id: {}", saved.getId(), dto.getCustomerId());
        return mapper.map(saved, AccountDTO.class);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public AccountDTO update(@PathVariable Long id, @Valid @RequestBody AccountDTO dto) {
        logger.info("Updating account with id: {}", id);
        Account account = mapper.map(dto, Account.class);
        account.setId(id);
        Account updated = service.save(account);
        logger.info("Account updated with id: {}", id);
        return mapper.map(updated, AccountDTO.class);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        logger.info("Deleting account with id: {}", id);
        service.delete(id);
        logger.info("Account deleted with id: {}", id);
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('EMPLOYEE') or hasRole('ADMIN')")
    public ResponseEntity<ApproveResponseDTO> approveAccount(@PathVariable Long id) {
        logger.info("Approving account with id: {}", id);
        service.approveAccount(id);
        Account updated = service.getById(id);
        AccountDTO dto = mapper.map(updated, AccountDTO.class);
        logger.info("Account approved with id: {}", id);
        ApproveResponseDTO response = new ApproveResponseDTO(dto, "Account approved successfully!");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/balance")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public ResponseEntity<?> getBalance(@PathVariable Long id) {
        logger.info("Fetching balance for account id: {}", id);
        Account account = accountRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));
        logger.info("Balance fetched for account id: {} - Balance: {}", id, account.getBalance());
        return ResponseEntity.ok(Map.of(
                "accountId", account.getId(),
                "balance", account.getBalance()
        ));
    }
}


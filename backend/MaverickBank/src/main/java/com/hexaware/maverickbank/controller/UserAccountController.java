package com.hexaware.maverickbank.controller;

import com.hexaware.maverickbank.dto.UserAccountDTO;
import com.hexaware.maverickbank.dto.UserRegistrationDTO;
import com.hexaware.maverickbank.model.UserAccount;
import com.hexaware.maverickbank.service.IUserAccountService;
import jakarta.validation.Valid;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/user-accounts")
public class UserAccountController {
    private static final Logger logger = LoggerFactory.getLogger(UserAccountController.class);

    private final IUserAccountService service;
    private final ModelMapper mapper;

    public UserAccountController(IUserAccountService service, ModelMapper mapper) {
        this.service = service;
        this.mapper = mapper;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserAccountDTO> getAll() {
        logger.info("Fetching all user accounts");
        List<UserAccountDTO> users = service.getAll().stream()
                .map(userAccount -> mapper.map(userAccount, UserAccountDTO.class))
                .collect(Collectors.toList());
        logger.info("Fetched {} user accounts", users.size());
        return users;
    }

    @GetMapping("/{username}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserAccountDTO getByUsername(@PathVariable String username) {
        logger.info("Fetching user account by username: {}", username);
        UserAccount userAccount = service.getByUsername(username)
                .orElseThrow(() -> {
                    logger.warn("User account not found for username: {}", username);
                    return new RuntimeException("User not found");
                });
        logger.info("User account found for username: {}", username);
        return mapper.map(userAccount, UserAccountDTO.class);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserAccountDTO> create(@Valid @RequestBody UserRegistrationDTO dto) {
        logger.info("Registering new user with username: {}", dto.getUsername());
        try {
            UserAccount saved = service.registerUser(dto);
            logger.info("User registered successfully with id: {}", saved.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(mapper.map(saved, UserAccountDTO.class));
        } catch (Exception exception) {
            logger.error("Error registering user with username: {}: {}", dto.getUsername(), exception.getMessage(), exception);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        logger.info("Deleting user account with id: {}", id);
        service.delete(id);
        logger.info("User account deleted with id: {}", id);
    }
}

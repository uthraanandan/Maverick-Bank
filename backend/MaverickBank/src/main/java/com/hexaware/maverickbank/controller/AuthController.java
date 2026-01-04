package com.hexaware.maverickbank.controller;

import com.hexaware.maverickbank.dto.LoginRequestDTO;
import com.hexaware.maverickbank.dto.UserRegistrationDTO;
import com.hexaware.maverickbank.model.UserAccount;
import com.hexaware.maverickbank.security.JwtUtil;
import com.hexaware.maverickbank.service.IAuthService;
import jakarta.validation.Valid;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/auth")
public class AuthController {
    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    private final IAuthService authService;
    private final JwtUtil jwtUtil;
    private final BCryptPasswordEncoder encoder;
    private final ModelMapper mapper;

    public AuthController(IAuthService authService, JwtUtil jwtUtil, BCryptPasswordEncoder encoder, ModelMapper mapper) {
        this.authService = authService;
        this.jwtUtil = jwtUtil;
        this.encoder = encoder;
        this.mapper = mapper;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody UserRegistrationDTO dto) {
        try {
            authService.register(dto);
            logger.info("User registered successfully: {}", dto.getUsername());
            return ResponseEntity.ok("User registered successfully!");
        } catch (IllegalArgumentException exception) {
            logger.warn("Registration failed for user {}: {}", dto.getUsername(), exception.getMessage());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(exception.getMessage());
        } catch (Exception exception) {
            logger.error("Unexpected error during registration for user {}: {}", dto.getUsername(), exception.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Registration failed due to server error.");
        }
    }



    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequestDTO dto) {
        logger.info("Login attempt for user: {}", dto.getUsername());
        try {
            UserAccount ua = authService.getByUsername(dto.getUsername())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            if (encoder.matches(dto.getPassword(), ua.getPassword())) {
                List<String> roles = List.of(ua.getRole().name());

                String token = jwtUtil.generateToken(ua.getUsername(), roles);
                logger.info("token: \"{}\"", token);
                logger.info("roles: {}", roles);

                Map<String, Object> response = new HashMap<>();
                response.put("token", token);
                response.put("role", ua.getRole().name());

                if (ua.getCustomer() != null) {
                    response.put("customerId", ua.getCustomer().getId());
                    logger.info("Customer ID for user {}: {}", dto.getUsername(), ua.getCustomer().getId());
                } else {
                    response.put("customerId", null);
                    logger.info("No customer ID associated with user {}", dto.getUsername());
                }
                logger.info("User {} logged in successfully", dto.getUsername());
                return response;
            } else {
                logger.warn("Invalid password for user: {}", dto.getUsername());
                throw new RuntimeException("Invalid credentials");
            }
        } catch (RuntimeException exception) {
            logger.warn("Login failed for user {}: {}", dto.getUsername(), exception.getMessage());
            throw exception;
        } catch (Exception exception) {
            logger.error("Unexpected error during login for user {}: {}", dto.getUsername(), exception.getMessage());
            throw new RuntimeException("Login failed due to server error");
        }
    }
}
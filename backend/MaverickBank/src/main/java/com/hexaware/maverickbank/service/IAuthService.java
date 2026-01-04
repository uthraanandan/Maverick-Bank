package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.dto.LoginRequestDTO;
import com.hexaware.maverickbank.dto.UserRegistrationDTO;
import com.hexaware.maverickbank.model.UserAccount;
import org.springframework.security.core.AuthenticationException;

import java.util.Optional;

public interface IAuthService {
    UserAccount register(UserRegistrationDTO userRegistrationDTO) throws IllegalArgumentException;
    String login(LoginRequestDTO loginRequestDTO) throws AuthenticationException;
    Optional<UserAccount> getByUsername(String username);
}


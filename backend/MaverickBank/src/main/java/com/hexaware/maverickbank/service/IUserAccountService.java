package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.dto.LoginRequestDTO;
import com.hexaware.maverickbank.dto.UserRegistrationDTO;
import com.hexaware.maverickbank.model.UserAccount;

import java.util.List;
import java.util.Optional;

public interface IUserAccountService {
    List<UserAccount> getAll();
    Optional<UserAccount> getByUsername(String username);
    UserAccount save(UserAccount userAccount);
    void delete(Long id);

    UserAccount registerUser(UserRegistrationDTO dto);
    String loginUser(LoginRequestDTO dto);
}

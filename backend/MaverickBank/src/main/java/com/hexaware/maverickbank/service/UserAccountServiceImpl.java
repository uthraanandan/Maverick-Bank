package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.dto.LoginRequestDTO;
import com.hexaware.maverickbank.dto.UserRegistrationDTO;
import com.hexaware.maverickbank.model.Role;
import com.hexaware.maverickbank.model.UserAccount;
import com.hexaware.maverickbank.repository.UserAccountRepository;
import com.hexaware.maverickbank.security.JwtUtil;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserAccountServiceImpl implements IUserAccountService {
    private final UserAccountRepository repo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public UserAccountServiceImpl(UserAccountRepository repo, PasswordEncoder encoder, JwtUtil jwtUtil) {
        this.repo = repo;
        this.passwordEncoder = encoder;
        this.jwtUtil = jwtUtil;
    }

    @Override
    public List<UserAccount> getAll() {
        return repo.findAll();
    }

    @Override
    public Optional<UserAccount> getByUsername(String username) {
        return repo.findByUsername(username);
    }

    @Override
    public UserAccount save(UserAccount userAccount) {
        return repo.save(userAccount);
    }

    @Override
    public void delete(Long id) {
        repo.deleteById(id);
    }

    @Override
    public UserAccount registerUser(UserRegistrationDTO dto) {
        if (repo.findByUsername(dto.getUsername()).isPresent()) {
            throw new IllegalArgumentException("Username already exists");
        }

        if (dto.getRole() == Role.ROLE_ADMIN) {
            throw new IllegalArgumentException("Admin registration is not allowed!");
        }

        if (dto.getRole() != Role.ROLE_CUSTOMER && dto.getRole() != Role.ROLE_EMPLOYEE) {
            throw new IllegalArgumentException("Invalid role!");
        }

        UserAccount user = new UserAccount();
        user.setUsername(dto.getUsername());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setRole(dto.getRole());

        return repo.save(user);
    }
    @Override
    public String loginUser(LoginRequestDTO dto) {
        UserAccount user = repo.findByUsername(dto.getUsername())
                .orElseThrow(() -> new BadCredentialsException("Invalid username or password"));

        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Invalid username or password");
        }
        return jwtUtil.generateToken(user);
    }
}

package com.hexaware.maverickbank.config;

import com.hexaware.maverickbank.model.Role;
import com.hexaware.maverickbank.model.UserAccount;
import com.hexaware.maverickbank.repository.UserAccountRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initAdmin(UserAccountRepository repo, PasswordEncoder encoder) {
        return args -> {
            if (repo.findByUsername("admin").isEmpty()) {
                UserAccount admin = new UserAccount();
                admin.setUsername("admin");
                admin.setPassword(encoder.encode("admin123"));
                admin.setRole(Role.ROLE_ADMIN);
                repo.save(admin);
                System.out.println("ADMIN user created: username=admin, password=admin123");
            }
        };
    }
}


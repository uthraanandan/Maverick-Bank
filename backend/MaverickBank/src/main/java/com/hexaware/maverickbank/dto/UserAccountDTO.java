package com.hexaware.maverickbank.dto;

import com.hexaware.maverickbank.model.Role;
import lombok.Data;

@Data
public class UserAccountDTO {
    private Long id;
    private String username;
    private Role role;
}

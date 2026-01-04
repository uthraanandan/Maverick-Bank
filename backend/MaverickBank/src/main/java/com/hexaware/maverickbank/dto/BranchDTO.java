package com.hexaware.maverickbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class BranchDTO {
    private Long id;

    @NotBlank(message = "Branch name is required")
    @Size(min = 3, max = 50, message = "Branch name must be between 3 and 50 characters")
    private String branchName;

    @NotBlank(message = "Branch code is required")
    @Pattern(regexp = "^[A-Z0-9]{4,12}$", message = "Branch code must be 4–10 alphanumeric characters")
    private String branchCode;

    @NotBlank(message = "Address is required")
    @Size(min = 5, max = 200, message = "Address must be between 5 and 200 characters")
    private String address;

    @NotBlank(message = "Bank name is required")
    @Size(min = 2, max = 100, message = "Bank name must be between 2 and 100 characters")
    private String bankName;
}

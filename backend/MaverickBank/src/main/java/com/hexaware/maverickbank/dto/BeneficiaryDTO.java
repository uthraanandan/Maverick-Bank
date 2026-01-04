package com.hexaware.maverickbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class BeneficiaryDTO {
    private Long id;

    private Long customerId;

    @NotBlank(message = "Beneficiary name is required")
    @Size(min = 3, max = 50, message = "Beneficiary name must be between 3 and 50 characters")
    private String beneficiaryName;

    @NotBlank(message = "Account number is required")
    @Pattern(regexp = "^[A-Za-z0-9]{5,20}$", message = "Account number must be 5–20 alphanumeric characters")
    private String beneficiaryAccountNumber;

    @NotBlank(message = "Bank name is required")
    @Size(min = 2, max = 100, message = "Bank name must be between 2 and 100 characters")
    private String bankName;

    @NotBlank(message = "Branch name is required")
    private String branchName;

    @NotBlank(message = "IFSC code is required")
    @Pattern(regexp = "^IFSC\\d{5,10}$", message = "Invalid IFSC format (e.g., IFSC237893)")
    private String ifscCode;
}

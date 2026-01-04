package com.hexaware.maverickbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class LoanDTO {
    private Long id;

    @NotBlank(message = "Loan type is required")
    @Size(min = 3, max = 50, message = "Loan type must be between 3 and 50 characters")
    private String type;

    @NotNull(message = "Loan amount is required")
    @Positive(message = "Loan amount must be greater than 0")
    private Double amount;

    @NotNull(message = "Interest rate is required")
    @DecimalMin(value = "0.1", message = "Interest rate must be greater than 0")
    @DecimalMax(value = "100.0", message = "Interest rate cannot exceed 100%")
    private Double interestRate;

    @NotNull(message = "Tenure is required")
    @Min(value = 1, message = "Tenure must be at least 1 month")
    @Max(value = 600, message = "Tenure cannot exceed 600 months (50 years)")
    private Integer tenureMonths;

    @NotNull(message = "Customer ID is required")
    private Long customerId;
}

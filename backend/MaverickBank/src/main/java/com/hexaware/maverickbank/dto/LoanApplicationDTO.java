package com.hexaware.maverickbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.util.Date;

@Data
public class LoanApplicationDTO {
    private Long id;

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    @NotNull(message = "Requested amount is required")
    @Positive(message = "Requested amount must be greater than 0")
    private Double requestedAmount;

    private String status;

    @NotBlank(message = "Purpose is required")
    @Size(min = 5, max = 200, message = "Purpose must be between 5 and 200 characters")
    private String purpose;

    @NotNull(message = "Loan ID is required")
    private Long loanId;

    private Date applicationDate;
}

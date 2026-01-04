package com.hexaware.maverickbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.Date;

@Data
public class TransactionDTO {
    private Long id;

    @NotNull(message = "Transaction amount is required")
    @Positive(message = "Transaction amount must be greater than 0")
    private Double amount;

    @NotBlank(message = "Transaction type is required")
    @Pattern(regexp = "^(DEPOSIT|WITHDRAWAL|TRANSFER)$",
            message = "Transaction type must be DEPOSIT, WITHDRAWAL, or TRANSFER")
    private String type;

    @NotNull(message = "Account ID is required")
    private Long accountId;

    @Pattern(regexp = "^[A-Za-z0-9]{5,20}$", message = "Destination account number must be valid")
    private String destinationAccountNumber;

    private Date transactionDate;
}

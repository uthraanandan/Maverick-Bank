package com.hexaware.maverickbank.dto;

import lombok.Data;

@Data
public class AccountDTO {
    private Long id;
    private String accountType;
    private String accountNumber;
    private Double balance;
    private String ifscCode;
    private String branchName;

    private Long customerId;
    private Long branchId;
    private String status;
}

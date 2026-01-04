package com.hexaware.maverickbank.dto;

public class ApproveResponseDTO {
    private AccountDTO account;
    private String message;

    public ApproveResponseDTO(AccountDTO account, String message) {
        this.account = account;
        this.message = message;
    }

    public AccountDTO getAccount() {
        return account;
    }

    public void setAccount(AccountDTO account) {
        this.account = account;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}


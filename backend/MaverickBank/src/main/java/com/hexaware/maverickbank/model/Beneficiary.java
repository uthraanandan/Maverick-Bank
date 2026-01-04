package com.hexaware.maverickbank.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Beneficiary {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String beneficiaryName;
    private String beneficiaryAccountNumber;
    private String bankName;
    private String branchName;
    private String ifscCode;

    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = true)
    private Customer customer;
}


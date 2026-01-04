package com.hexaware.maverickbank.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Account {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String accountType;

    private String accountNumber;
    private Double balance;
    private String ifscCode;
    private String branchName;


    private String status;

    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = true)
    private Customer customer;


    @ManyToOne
    private Branch branch;

    @OneToMany(mappedBy = "account")
    private List<Transaction> transactions;
}

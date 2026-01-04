package com.hexaware.maverickbank.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.Date;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Transaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double amount;
    private String type;

    @ManyToOne
    private Account account;

    private String destinationAccountNumber;

    @Temporal(TemporalType.TIMESTAMP)
    private Date transactionDate;
}

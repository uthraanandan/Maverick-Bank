package com.hexaware.maverickbank.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.Date;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoanApplication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double requestedAmount;
    private String status;
    private String purpose;

    @ManyToOne
    private Customer customer;

    @ManyToOne
    private Loan loan;

    @Temporal(TemporalType.TIMESTAMP)
    private Date applicationDate;
}

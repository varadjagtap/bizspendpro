package com.bizspend.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

@Entity
@Table(name = "expenses")
@Data
public class Expense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // NEW: Linked Vendor instead of free text category
    private Long vendorId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private Double amount;

    @JsonFormat(pattern = "yyyy-MM-dd")
    @Column(nullable = false)
    private LocalDate date;

    private String notes;

    private String receiptUrl;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;
}

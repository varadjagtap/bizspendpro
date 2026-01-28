package com.bizspend.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "companies")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String businessName;

    @Column
    private String gstNumber;   // GST / Tax ID

    @Column
    private String address;

    @Column
    private String phone;

    @Column
    private String logoUrl;     // /uploads/xyz.png

    // Owner of this company (main account)
    @OneToOne
    @JoinColumn(name = "owner_id")
    private User owner;
}

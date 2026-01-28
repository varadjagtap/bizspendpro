package com.bizspend.backend.repository;

import com.bizspend.backend.model.Company;
import com.bizspend.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CompanyRepository extends JpaRepository<Company, Long> {
    Optional<Company> findByOwner(User owner);
}

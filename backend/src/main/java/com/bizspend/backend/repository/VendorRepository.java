package com.bizspend.backend.repository;

import com.bizspend.backend.model.User;
import com.bizspend.backend.model.Vendor;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VendorRepository extends JpaRepository<Vendor, Long> {
    List<Vendor> findByUser(User user);
}

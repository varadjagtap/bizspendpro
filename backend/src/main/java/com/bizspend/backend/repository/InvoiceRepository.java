package com.bizspend.backend.repository;

import com.bizspend.backend.model.Invoice;
import com.bizspend.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findByUser(User user);
}

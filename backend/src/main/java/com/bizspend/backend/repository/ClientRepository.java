package com.bizspend.backend.repository;

import com.bizspend.backend.model.Client;
import com.bizspend.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ClientRepository extends JpaRepository<Client, Long> {
    List<Client> findByUser(User user);
}

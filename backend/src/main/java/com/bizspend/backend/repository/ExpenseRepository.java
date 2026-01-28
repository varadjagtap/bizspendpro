package com.bizspend.backend.repository;

import com.bizspend.backend.model.Expense;
import com.bizspend.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByUser(User user);
}

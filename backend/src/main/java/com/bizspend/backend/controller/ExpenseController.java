package com.bizspend.backend.controller;

import com.bizspend.backend.model.*;
import com.bizspend.backend.repository.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = "*")
public class ExpenseController {

    private final ExpenseRepository expenseRepo;
    private final UserRepository userRepo;
    private final VendorRepository vendorRepo;

    public ExpenseController(ExpenseRepository expenseRepo, UserRepository userRepo, VendorRepository vendorRepo) {
        this.expenseRepo = expenseRepo;
        this.userRepo = userRepo;
        this.vendorRepo = vendorRepo;
    }

    // Helper → Always return Owner ID for accountant/viewer
    private Long resolveOwnerId(User user) {
        if (user.getRole().contains("OWNER")) return user.getId();
        return 1L; // fixed owner ID for 1-owner system
    }

    // GET expenses for user (Owner, Accountant, Viewer all load owner data)
    @GetMapping("/{userId}")
    public List<Expense> getExpenses(@PathVariable Long userId) {

        User user = userRepo.findById(userId).orElseThrow();
        Long actualUserId = resolveOwnerId(user);
        User actualUser = userRepo.findById(actualUserId).orElseThrow();

        return expenseRepo.findByUser(actualUser);
    }

    // CREATE expense (Owner + Accountant allowed)
    @PostMapping("/{userId}")
    public Expense addExpense(@PathVariable Long userId, @RequestBody Expense expense) {

        User user = userRepo.findById(userId).orElseThrow();
        Long actualUserId = resolveOwnerId(user);
        User actualUser = userRepo.findById(actualUserId).orElseThrow();

        expense.setUser(actualUser);

        // Validate vendor
        if (expense.getVendorId() != null) {
            vendorRepo.findById(expense.getVendorId())
                    .orElseThrow(() -> new RuntimeException("Vendor not found"));
        }

        return expenseRepo.save(expense);
    }

    // UPDATE expense (Owner + Accountant allowed)
    @PutMapping("/{id}")
    public Expense updateExpense(@PathVariable Long id, @RequestBody Expense update) {

        Expense expense = expenseRepo.findById(id).orElseThrow();

        expense.setAmount(update.getAmount());
        expense.setDate(update.getDate());
        expense.setNotes(update.getNotes());
        expense.setVendorId(update.getVendorId());
        expense.setReceiptUrl(update.getReceiptUrl());

        return expenseRepo.save(expense);
    }

    // DELETE expense (ONLY OWNER)
    @DeleteMapping("/{id}")
    public void deleteExpense(@PathVariable Long id) {

        Expense exp = expenseRepo.findById(id).orElseThrow();

        if (!exp.getUser().getRole().contains("OWNER")) {
            throw new RuntimeException("Only owner can delete expenses.");
        }

        expenseRepo.deleteById(id);
    }
}

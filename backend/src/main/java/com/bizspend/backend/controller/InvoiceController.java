package com.bizspend.backend.controller;

import com.bizspend.backend.model.Invoice;
import com.bizspend.backend.model.User;
import com.bizspend.backend.repository.InvoiceRepository;
import com.bizspend.backend.repository.UserRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/invoices")
@CrossOrigin(origins = "*")
public class InvoiceController {

    private final InvoiceRepository repo;
    private final UserRepository userRepository;

    public InvoiceController(InvoiceRepository repo, UserRepository userRepository) {
        this.repo = repo;
        this.userRepository = userRepository;
    }

    // Helper: Always return OWNER's userId for accountant/viewer
    private Long resolveOwnerId(User user) {
        if (user.getRole().contains("OWNER")) return user.getId();
        return 1L; // OWNER fixed ID (since single-owner system)
    }

    // GET invoices (Owner, Accountant, Viewer all load OWNER data)
    @GetMapping("/{userId}")
    public List<Invoice> getInvoices(@PathVariable Long userId) {

        User user = userRepository.findById(userId).orElseThrow();
        Long actualUserId = resolveOwnerId(user);
        User actualUser = userRepository.findById(actualUserId).orElseThrow();

        return repo.findByUser(actualUser);
    }

    // CREATE invoice (Accountant and Owner can create for OWNER)
    @PostMapping("/{userId}")
    public Invoice createInvoice(@PathVariable Long userId, @RequestBody Invoice invoice) {

        User user = userRepository.findById(userId).orElseThrow();
        Long actualUserId = resolveOwnerId(user);
        User actualUser = userRepository.findById(actualUserId).orElseThrow();

        Invoice newInvoice = new Invoice();
        newInvoice.setUser(actualUser);

        newInvoice.setClientId(invoice.getClientId());
        newInvoice.setAmount(invoice.getAmount());
        newInvoice.setDueDate(invoice.getDueDate());
        newInvoice.setStatus(invoice.getStatus());

        return repo.save(newInvoice);
    }

    // UPDATE invoice (Owner + Accountant allowed)
    @PutMapping("/{id}")
    public Invoice updateInvoice(@PathVariable Long id, @RequestBody Invoice invoice) {
        Invoice existing = repo.findById(id).orElseThrow();

        existing.setClientId(invoice.getClientId());
        existing.setAmount(invoice.getAmount());
        existing.setDueDate(invoice.getDueDate());
        existing.setStatus(invoice.getStatus());

        return repo.save(existing);
    }

    // DELETE invoice (ONLY OWNER)
    @DeleteMapping("/{id}")
    public void deleteInvoice(@PathVariable Long id) {
        Invoice inv = repo.findById(id).orElseThrow();

        if (!inv.getUser().getRole().contains("OWNER")) {
            throw new RuntimeException("Only owner can delete invoices.");
        }

        repo.deleteById(id);
    }
}

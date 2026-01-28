package com.bizspend.backend.controller;

import com.bizspend.backend.dto.DashboardResponse;
import com.bizspend.backend.model.User;
import com.bizspend.backend.repository.ExpenseRepository;
import com.bizspend.backend.repository.InvoiceRepository;
import com.bizspend.backend.repository.UserRepository;
import com.bizspend.backend.model.Invoice;
import com.bizspend.backend.model.Expense;
import com.bizspend.backend.repository.VendorRepository;

import org.springframework.web.bind.annotation.*;

import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
public class DashboardController {

    private final InvoiceRepository invoiceRepository;
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final VendorRepository vendorRepository;

    public DashboardController(InvoiceRepository invoiceRepository,
                               ExpenseRepository expenseRepository,
                               UserRepository userRepository,
                               VendorRepository vendorRepository) {
        this.invoiceRepository = invoiceRepository;
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
        this.vendorRepository = vendorRepository;
    }

    // Helper → For ACCOUNTANT & VIEWER, return OWNER ID
    private Long resolveOwnerId(User user) {
        if (user.getRole().contains("OWNER")) return user.getId();
        return 1L; // static Owner ID
    }

    @GetMapping("/{userId}")
    public DashboardResponse getDashboard(@PathVariable Long userId) {

        // Logged-in user
        User user = userRepository.findById(userId).orElseThrow();

        // Determine real owner data to use
        Long ownerId = resolveOwnerId(user);
        User owner = userRepository.findById(ownerId).orElseThrow();

        // Load owner's data
        var invoices = invoiceRepository.findByUser(owner);
        var expenses = expenseRepository.findByUser(owner);

        DashboardResponse response = new DashboardResponse();

        double totalRevenue = invoices.stream()
                .filter(i -> i.getStatus().equals("PAID"))
                .mapToDouble(Invoice::getAmount)
                .sum();

        double totalExpenses = expenses.stream()
                .mapToDouble(Expense::getAmount)
                .sum();

        response.setTotalRevenue(totalRevenue);
        response.setTotalExpenses(totalExpenses);
        response.setNetBalance(totalRevenue - totalExpenses);
        response.setInvoiceCount(invoices.size());
        response.setExpenseCount(expenses.size());

        // -------- Monthly Chart Data --------
        Map<String, Double> revenueByMonth = invoices.stream()
                .filter(i -> i.getStatus().equals("PAID"))
                .collect(Collectors.groupingBy(
                        i -> i.getDueDate().getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        Collectors.summingDouble(Invoice::getAmount)
                ));

        Map<String, Double> expenseByMonth = expenses.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getDate().getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        Collectors.summingDouble(Expense::getAmount)
                ));

        Set<String> allMonths = new HashSet<>();
        allMonths.addAll(revenueByMonth.keySet());
        allMonths.addAll(expenseByMonth.keySet());

        List<Map<String, Object>> monthlyChart = new ArrayList<>();
        for (String month : allMonths) {
            double revenue = revenueByMonth.getOrDefault(month, 0.0);
            double expense = expenseByMonth.getOrDefault(month, 0.0);
            double net = revenue - expense;

            Map<String, Object> map = new HashMap<>();
            map.put("month", month);
            map.put("revenue", revenue);
            map.put("expense", expense);
            map.put("net", net);
            monthlyChart.add(map);
        }
        response.setMonthlyData(monthlyChart);

        // -------- Category Breakdown --------
        Map<String, Double> categoryData = new HashMap<>();
        expenses.forEach(e -> {
            String vendorName = "Misc Expense";
            if (e.getVendorId() != null) {
                vendorName = vendorRepository.findById(e.getVendorId())
                        .map(v -> v.getName())
                        .orElse("Misc Expense");
            }
            categoryData.put(vendorName,
                    categoryData.getOrDefault(vendorName, 0.0) + e.getAmount());
        });

        List<Map<String, Object>> categoryList = categoryData.entrySet()
                .stream()
                .map(e -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("category", e.getKey());
                    map.put("amount", e.getValue());
                    return map;
                })
                .collect(Collectors.toList());

        response.setCategoryBreakdown(categoryList);

        return response;
    }
}

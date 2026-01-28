package com.bizspend.backend.controller;

import com.bizspend.backend.model.Invoice;
import com.bizspend.backend.model.Expense;
import com.bizspend.backend.model.User;
import com.bizspend.backend.repository.InvoiceRepository;
import com.bizspend.backend.repository.ExpenseRepository;
import com.bizspend.backend.repository.UserRepository;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportController {

    private final InvoiceRepository invoiceRepo;
    private final ExpenseRepository expenseRepo;
    private final UserRepository userRepo;

    public ReportController(InvoiceRepository invoiceRepo, ExpenseRepository expenseRepo, UserRepository userRepo) {
        this.invoiceRepo = invoiceRepo;
        this.expenseRepo = expenseRepo;
        this.userRepo = userRepo;
    }

    /** Helper: resolve actual OWNER */
    private User resolveOwner(Long userId) {
        User u = userRepo.findById(userId).orElseThrow();

        if (u.getRole().contains("OWNER")) return u;

        return userRepo.findAll().stream()
                .filter(x -> x.getRole().contains("OWNER"))
                .findFirst()
                .orElse(u);
    }

    /* ----------------------------------------
       1️⃣  PROFIT & LOSS REPORT  (CSV)
       ---------------------------------------- */
    @GetMapping("/pnl/{userId}")
    public ResponseEntity<byte[]> getPnlReport(@PathVariable Long userId) {

        User owner = resolveOwner(userId);
        var invoices = invoiceRepo.findByUser(owner);
        var expenses = expenseRepo.findByUser(owner);

        // Monthly revenue
        Map<String, Double> revenueByMonth = invoices.stream()
                .filter(i -> i.getStatus().equals("PAID"))
                .collect(Collectors.groupingBy(
                        i -> i.getDueDate().getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        Collectors.summingDouble(Invoice::getAmount)
                ));

        // Monthly expenses
        Map<String, Double> expenseByMonth = expenses.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getDate().getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        Collectors.summingDouble(Expense::getAmount)
                ));

        // Merge months
        Set<String> months = new TreeSet<>(revenueByMonth.keySet());
        months.addAll(expenseByMonth.keySet());

        // Build CSV
        StringBuilder csv = new StringBuilder("Month,Revenue,Expenses,Profit\n");

        for (String month : months) {
            double rev = revenueByMonth.getOrDefault(month, 0.0);
            double exp = expenseByMonth.getOrDefault(month, 0.0);
            double profit = rev - exp;

            csv.append(String.format("%s,%.2f,%.2f,%.2f\n", month, rev, exp, profit));
        }

        byte[] csvBytes = csv.toString().getBytes();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=pnl_report.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csvBytes);
    }

    /* ----------------------------------------
       2️⃣  CASHFLOW REPORT  (CSV)
       ---------------------------------------- */
    @GetMapping("/cashflow/{userId}")
    public ResponseEntity<byte[]> getCashflowReport(@PathVariable Long userId) {

        User owner = resolveOwner(userId);
        var invoices = invoiceRepo.findByUser(owner);
        var expenses = expenseRepo.findByUser(owner);

        // Monthly inflow
        Map<String, Double> inflow = invoices.stream()
                .filter(i -> i.getStatus().equals("PAID"))
                .collect(Collectors.groupingBy(
                        i -> i.getDueDate().getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        Collectors.summingDouble(Invoice::getAmount)
                ));

        // Monthly outflow
        Map<String, Double> outflow = expenses.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getDate().getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        Collectors.summingDouble(Expense::getAmount)
                ));

        Set<String> months = new TreeSet<>(inflow.keySet());
        months.addAll(outflow.keySet());

        double runningBalance = 0;

        StringBuilder csv = new StringBuilder("Month,Inflow,Outflow,Net Flow,Running Balance\n");

        for (String month : months) {
            double in = inflow.getOrDefault(month, 0.0);
            double out = outflow.getOrDefault(month, 0.0);
            double net = in - out;

            runningBalance += net;

            csv.append(String.format("%s,%.2f,%.2f,%.2f,%.2f\n", month, in, out, net, runningBalance));
        }

        byte[] csvBytes = csv.toString().getBytes();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=cashflow_report.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csvBytes);
    }

    /* ----------------------------------------
   1️⃣  P&L PREVIEW (JSON)
   ---------------------------------------- */
    @GetMapping("/pnl-preview/{userId}")
    public List<Map<String, Object>> getPnlPreview(@PathVariable Long userId) {

        User owner = resolveOwner(userId);
        var invoices = invoiceRepo.findByUser(owner);
        var expenses = expenseRepo.findByUser(owner);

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

        Set<String> months = new TreeSet<>(revenueByMonth.keySet());
        months.addAll(expenseByMonth.keySet());

        List<Map<String, Object>> result = new ArrayList<>();

        for (String month : months) {
            Map<String, Object> row = new HashMap<>();
            double rev = revenueByMonth.getOrDefault(month, 0.0);
            double exp = expenseByMonth.getOrDefault(month, 0.0);
            double profit = rev - exp;

            row.put("month", month);
            row.put("revenue", rev);
            row.put("expenses", exp);
            row.put("profit", profit);

            result.add(row);
        }

        return result;
    }


    /* ----------------------------------------
    2️⃣  CASHFLOW PREVIEW (JSON)
    ---------------------------------------- */
    @GetMapping("/cashflow-preview/{userId}")
    public List<Map<String, Object>> getCashflowPreview(@PathVariable Long userId) {

        User owner = resolveOwner(userId);
        var invoices = invoiceRepo.findByUser(owner);
        var expenses = expenseRepo.findByUser(owner);

        Map<String, Double> inflow = invoices.stream()
                .filter(i -> i.getStatus().equals("PAID"))
                .collect(Collectors.groupingBy(
                        i -> i.getDueDate().getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        Collectors.summingDouble(Invoice::getAmount)
                ));

        Map<String, Double> outflow = expenses.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getDate().getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        Collectors.summingDouble(Expense::getAmount)
                ));

        Set<String> months = new TreeSet<>(inflow.keySet());
        months.addAll(outflow.keySet());

        List<Map<String, Object>> result = new ArrayList<>();
        double runningBalance = 0;

        for (String month : months) {
            Map<String, Object> row = new HashMap<>();

            double in = inflow.getOrDefault(month, 0.0);
            double out = outflow.getOrDefault(month, 0.0);
            double net = in - out;

            runningBalance += net;

            row.put("month", month);
            row.put("inflow", in);
            row.put("outflow", out);
            row.put("netflow", net);
            row.put("runningBalance", runningBalance);

            result.add(row);
        }

        return result;
    }

}

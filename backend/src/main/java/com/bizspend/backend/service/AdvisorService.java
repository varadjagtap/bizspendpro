package com.bizspend.backend.service;

import com.bizspend.backend.model.Expense;
import com.bizspend.backend.model.Invoice;
import com.bizspend.backend.model.User;
import com.bizspend.backend.model.Vendor;
import com.bizspend.backend.repository.ExpenseRepository;
import com.bizspend.backend.repository.InvoiceRepository;
import com.bizspend.backend.repository.UserRepository;
import com.bizspend.backend.repository.VendorRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdvisorService {

    private final InvoiceRepository invoiceRepo;
    private final ExpenseRepository expenseRepo;
    private final VendorRepository vendorRepo;
    private final UserRepository userRepo;

    public AdvisorService(
            InvoiceRepository invoiceRepo,
            ExpenseRepository expenseRepo,
            VendorRepository vendorRepo,
            UserRepository userRepo
    ) {
        this.invoiceRepo = invoiceRepo;
        this.expenseRepo = expenseRepo;
        this.vendorRepo = vendorRepo;
        this.userRepo = userRepo;
    }

    // ---------------------------------------------------
    // ENTRY POINT
    // ---------------------------------------------------
    public String answerQuestion(Long userId, String question) {

        if (question == null || question.trim().isEmpty()) {
            return "Please ask something like:\n• How much did I spend last month?\n• Predict next month revenue.";
        }

        String q = question.toLowerCase();

        User owner = resolveBooksOwner(userId);

        // LOAD ALL DATA ONCE
        List<Invoice> invoices = invoiceRepo.findByUser(owner);
        List<Expense> expenses = expenseRepo.findByUser(owner);

        // -----------------------
        // EXPENSE QUESTIONS
        // -----------------------
        if (q.contains("spend") || q.contains("expense")) {
            if (q.contains("last month")) return lastMonthExpenseInsight(owner);
            if (q.contains("this month") || q.contains("current month")) return thisMonthExpenseInsight(owner);
            if (q.contains("vendor") || q.contains("supplier")) return vendorInsight(owner);
            return totalExpenseInsight(owner);
        }

        // -----------------------
        // REVENUE QUESTIONS
        // -----------------------
        if (q.contains("revenue") || q.contains("earned") || q.contains("income")) {
            if (q.contains("last month")) return lastMonthRevenueInsight(owner);
            if (q.contains("this month")) return thisMonthRevenueInsight(owner);
            return totalRevenueInsight(owner);
        }

        // -----------------------
        // PROFIT
        // -----------------------
        if (q.contains("profit") || q.contains("net profit") || q.contains("net")) {
            return profitInsight(owner);
        }

        // -----------------------
        // FORECAST
        // -----------------------
        if ((q.contains("predict") || q.contains("forecast")) && q.contains("revenue")) {
            return forecastRevenue(owner);
        }

        // -----------------------
        // UNPAID INVOICES
        // -----------------------
        if (q.contains("unpaid") || q.contains("outstanding")) {
            return unpaidInvoiceInsight(owner);
        }

        return defaultHelpMessage();
    }


    // ---------------------------------------------------
    // OWNER RESOLUTION: OWNER DATA ALWAYS USED
    // ---------------------------------------------------
    private User resolveBooksOwner(Long userId) {
        User logged = userRepo.findById(userId).orElseThrow();

        if (logged.getRole().toUpperCase().contains("OWNER")) {
            return logged;
        }
        return userRepo.findById(1L).orElse(logged);
    }

    // ---------------------------------------------------
    // EXPENSE INSIGHTS
    // ---------------------------------------------------
    private String lastMonthExpenseInsight(User owner) {
        YearMonth lastMonth = YearMonth.now().minusMonths(1);
        LocalDate s = lastMonth.atDay(1);
        LocalDate e = lastMonth.atEndOfMonth();

        List<Expense> ex = expenseRepo.findByUser(owner);
        double total = ex.stream()
                .filter(x -> !x.getDate().isBefore(s) && !x.getDate().isAfter(e))
                .mapToDouble(Expense::getAmount)
                .sum();

        // COMPARISON
        YearMonth prevMonth = lastMonth.minusMonths(1);
        LocalDate ps = prevMonth.atDay(1);
        LocalDate pe = prevMonth.atEndOfMonth();

        double prev = ex.stream()
                .filter(x -> !x.getDate().isBefore(ps) && !x.getDate().isAfter(pe))
                .mapToDouble(Expense::getAmount).sum();

        String trend = compareTrend(total, prev, "expenses");

        return String.format("Last month (%s %d) you spent ₹%.2f.\n%s",
                capitalize(lastMonth.getMonth().name()), lastMonth.getYear(), total, trend);
    }

    private String thisMonthExpenseInsight(User owner) {
        YearMonth now = YearMonth.now();
        LocalDate s = now.atDay(1);
        LocalDate e = now.atEndOfMonth();

        List<Expense> ex = expenseRepo.findByUser(owner);

        double total = ex.stream()
                .filter(x -> !x.getDate().isBefore(s) && !x.getDate().isAfter(e))
                .mapToDouble(Expense::getAmount)
                .sum();

        return String.format("So far this month (%s %d), you spent ₹%.2f.",
                capitalize(now.getMonth().name()), now.getYear(), total);
    }

    private String totalExpenseInsight(User owner) {
        double total = expenseRepo.findByUser(owner)
                .stream().mapToDouble(Expense::getAmount).sum();

        return "Your total recorded expenses are ₹" + total + ".";
    }

    // ---------------------------------------------------
    // TOP VENDOR + ANOMALY DETECTION
    // ---------------------------------------------------
    private String vendorInsight(User owner) {
        List<Expense> ex = expenseRepo.findByUser(owner);

        Map<Long, Double> vendorTotals = ex.stream()
                .filter(e -> e.getVendorId() != null)
                .collect(Collectors.groupingBy(
                        Expense::getVendorId,
                        Collectors.summingDouble(Expense::getAmount)
                ));

        if (vendorTotals.isEmpty()) return "You don't have expenses assigned to vendors yet.";

        Map.Entry<Long, Double> top = vendorTotals.entrySet().stream()
                .max(Map.Entry.comparingByValue()).get();

        Vendor vendor = vendorRepo.findById(top.getKey()).orElse(null);
        String name = vendor != null ? vendor.getName() : "Unknown Vendor";

        double vendorTotal = top.getValue();
        double totalExpenses = ex.stream().mapToDouble(Expense::getAmount).sum();
        double percent = (vendorTotal / totalExpenses) * 100;

        // --- ANOMALY DETECTION ---
        String anomalyMsg = detectVendorSpike(owner, top.getKey());

        return String.format(
                "Your highest costing vendor is %s with total spend ₹%.2f (%.1f%% of all expenses).\n%s",
                name, vendorTotal, percent, anomalyMsg
        );
    }

    // Vendor anomaly detector: unusual spike
    private String detectVendorSpike(User owner, Long vendorId) {
        List<Expense> ex = expenseRepo.findByUser(owner).stream()
                .filter(e -> vendorId.equals(e.getVendorId()))
                .collect(Collectors.toList());

        Map<YearMonth, Double> monthly = ex.stream().collect(Collectors.groupingBy(
                e -> YearMonth.from(e.getDate()),
                Collectors.summingDouble(Expense::getAmount)
        ));

        if (monthly.size() < 2) return ""; // Not enough data

        List<YearMonth> months = new ArrayList<>(monthly.keySet());
        Collections.sort(months);

        YearMonth last = months.get(months.size() - 1);
        YearMonth prev = months.get(months.size() - 2);

        double lastAmt = monthly.get(last);
        double prevAmt = monthly.get(prev);

        if (prevAmt == 0) return "";

        double spike = ((lastAmt - prevAmt) / prevAmt) * 100;

        if (spike > 50) {
            return String.format("⚠️ Notice: Spending with this vendor increased by %.1f%% compared to last month.\n", spike);
        }

        return "";
    }

    // ---------------------------------------------------
    // REVENUE INSIGHTS
    // ---------------------------------------------------
    private String lastMonthRevenueInsight(User owner) {
        YearMonth last = YearMonth.now().minusMonths(1);
        LocalDate s = last.atDay(1), e = last.atEndOfMonth();

        double total = invoiceRepo.findByUser(owner).stream()
                .filter(i -> i.getStatus().equalsIgnoreCase("PAID"))
                .filter(i -> !i.getDueDate().isBefore(s) && !i.getDueDate().isAfter(e))
                .mapToDouble(Invoice::getAmount).sum();

        // Compare with previous month
        YearMonth prev = last.minusMonths(1);
        LocalDate ps = prev.atDay(1), pe = prev.atEndOfMonth();

        double prevTotal = invoiceRepo.findByUser(owner).stream()
                .filter(i -> i.getStatus().equalsIgnoreCase("PAID"))
                .filter(i -> !i.getDueDate().isBefore(ps) && !i.getDueDate().isAfter(pe))
                .mapToDouble(Invoice::getAmount).sum();

        String trend = compareTrend(total, prevTotal, "revenue");

        return String.format("Revenue for %s %d: ₹%.2f.\n%s",
                capitalize(last.getMonth().name()), last.getYear(), total, trend);
    }

    private String thisMonthRevenueInsight(User owner) {
        YearMonth now = YearMonth.now();
        LocalDate s = now.atDay(1), e = now.atEndOfMonth();

        double total = invoiceRepo.findByUser(owner).stream()
                .filter(i -> i.getStatus().equalsIgnoreCase("PAID"))
                .filter(i -> !i.getDueDate().isBefore(s) && !i.getDueDate().isAfter(e))
                .mapToDouble(Invoice::getAmount).sum();

        return String.format("Revenue this month (%s %d) is ₹%.2f.",
                capitalize(now.getMonth().name()), now.getYear(), total);
    }

    private String totalRevenueInsight(User owner) {
        double total = invoiceRepo.findByUser(owner).stream()
                .filter(i -> i.getStatus().equalsIgnoreCase("PAID"))
                .mapToDouble(Invoice::getAmount).sum();

        return "Your total paid invoice revenue is ₹" + total + ".";
    }

    // ---------------------------------------------------
    // PROFIT
    // ---------------------------------------------------
    private String profitInsight(User owner) {
        double revenue = invoiceRepo.findByUser(owner).stream()
                .filter(i -> i.getStatus().equalsIgnoreCase("PAID"))
                .mapToDouble(Invoice::getAmount).sum();

        double expenses = expenseRepo.findByUser(owner).stream()
                .mapToDouble(Expense::getAmount).sum();

        double profit = revenue - expenses;
        double margin = revenue == 0 ? 0 : (profit / revenue) * 100;

        return String.format("📊 Profit Summary:\n" +
                "• Revenue: ₹%.2f\n" +
                "• Expenses: ₹%.2f\n" +
                "• Net Profit: ₹%.2f\n" +
                "• Profit Margin: %.1f%%",
                revenue, expenses, profit, margin);
    }

    // ---------------------------------------------------
    // FORECAST (Simple Trend)
    // ---------------------------------------------------
    private String forecastRevenue(User owner) {
        List<Invoice> paid = invoiceRepo.findByUser(owner).stream()
                .filter(i -> i.getStatus().equalsIgnoreCase("PAID"))
                .collect(Collectors.toList());

        if (paid.isEmpty()) return "Not enough paid invoice data to forecast revenue.";

        Map<YearMonth, Double> byMonth = paid.stream().collect(Collectors.groupingBy(
                i -> YearMonth.from(i.getDueDate()),
                Collectors.summingDouble(Invoice::getAmount)
        ));

        List<YearMonth> months = new ArrayList<>(byMonth.keySet());
        Collections.sort(months);

        double avg = byMonth.values().stream().mapToDouble(d -> d).average().orElse(0);

        YearMonth next = YearMonth.now().plusMonths(1);

        return String.format(
                "📈 Revenue Forecast:\nBased on your past months, expected revenue for %s %d is around ₹%.2f.",
                capitalize(next.getMonth().name()), next.getYear(), avg
        );
    }

    // ---------------------------------------------------
    // UNPAID INVOICES
    // ---------------------------------------------------
    private String unpaidInvoiceInsight(User owner) {
        List<Invoice> unpaid = invoiceRepo.findByUser(owner).stream()
                .filter(i -> !"PAID".equalsIgnoreCase(i.getStatus()))
                .collect(Collectors.toList());

        if (unpaid.isEmpty()) return "🎉 All invoices are paid.";

        double total = unpaid.stream().mapToDouble(Invoice::getAmount).sum();

        return String.format(
                "You have %d unpaid invoices totaling ₹%.2f.",
                unpaid.size(), total
        );
    }

    // ---------------------------------------------------
    // TREND HELPER
    // ---------------------------------------------------
    private String compareTrend(double current, double previous, String type) {
        if (previous == 0) return "";

        double diff = current - previous;
        double percent = (diff / previous) * 100;

        if (percent > 0) {
            return String.format("▲ Your %s increased by %.1f%% compared to the previous month.", type, percent);
        } else if (percent < 0) {
            return String.format("▼ Your %s decreased by %.1f%% compared to the previous month.", type, Math.abs(percent));
        } else {
            return String.format("Your %s remained the same as last month.", type);
        }
    }

    // ---------------------------------------------------
    // DEFAULT HELP
    // ---------------------------------------------------
    private String defaultHelpMessage() {
        return "I can help with:\n" +
                "• How much did I spend last month?\n" +
                "• Which vendor is costing me the most?\n" +
                "• What is my total revenue?\n" +
                "• Predict next month revenue\n" +
                "• Show my net profit\n";
    }

    private String capitalize(String s) {
        s = s.toLowerCase();
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }
}

package com.bizspend.backend.dto;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class DashboardResponse {
    private double totalRevenue;
    private double totalExpenses;
    private double netBalance;
    private long invoiceCount;
    private long expenseCount;
    private List<Map<String, Object>> monthlyData;
    private List<Map<String, Object>> categoryBreakdown;
    private Double profitMoM; // Month-over-month %
    private Double profitYoY; // Year-over-year %
    private Double expenseRevenueRatio; // Percentage
}

class DashboardSummary {
  final double totalRevenue;
  final double totalExpenses;
  final double netBalance;
  final int invoiceCount;
  final int expenseCount;

  final List<MonthlyPoint> monthlyData;
  final List<CategorySlice> categoryBreakdown;

  DashboardSummary({
    required this.totalRevenue,
    required this.totalExpenses,
    required this.netBalance,
    required this.invoiceCount,
    required this.expenseCount,
    required this.monthlyData,
    required this.categoryBreakdown,
  });

  factory DashboardSummary.fromJson(Map<String, dynamic> json) {
    final monthlyList = (json['monthlyData'] as List? ?? [])
        .map((e) => MonthlyPoint.fromJson(e as Map<String, dynamic>))
        .toList();

    final categoryList = (json['categoryBreakdown'] as List? ?? [])
        .map((e) => CategorySlice.fromJson(e as Map<String, dynamic>))
        .toList();

    double _toDouble(dynamic v) {
      if (v == null) return 0.0;
      if (v is num) return v.toDouble();
      return double.tryParse(v.toString()) ?? 0.0;
    }

    int _toInt(dynamic v) {
      if (v == null) return 0;
      if (v is num) return v.toInt();
      return int.tryParse(v.toString()) ?? 0;
    }

    return DashboardSummary(
      totalRevenue: _toDouble(json['totalRevenue']),
      totalExpenses: _toDouble(json['totalExpenses']),
      netBalance: _toDouble(json['netBalance']),
      invoiceCount: _toInt(json['invoiceCount']),
      expenseCount: _toInt(json['expenseCount']),
      monthlyData: monthlyList,
      categoryBreakdown: categoryList,
    );
  }
}

class MonthlyPoint {
  final String month;
  final double revenue;
  final double expense;
  final double net;

  MonthlyPoint({
    required this.month,
    required this.revenue,
    required this.expense,
    required this.net,
  });

  factory MonthlyPoint.fromJson(Map<String, dynamic> json) {
    double _toDouble(dynamic v) {
      if (v == null) return 0.0;
      if (v is num) return v.toDouble();
      return double.tryParse(v.toString()) ?? 0.0;
    }

    return MonthlyPoint(
      month: (json['month'] ?? '').toString(),
      revenue: _toDouble(json['revenue']),
      expense: _toDouble(json['expense']),
      net: _toDouble(json['net']),
    );
  }
}

class CategorySlice {
  final String category;
  final double amount;

  CategorySlice({
    required this.category,
    required this.amount,
  });

  factory CategorySlice.fromJson(Map<String, dynamic> json) {
    double _toDouble(dynamic v) {
      if (v == null) return 0.0;
      if (v is num) return v.toDouble();
      return double.tryParse(v.toString()) ?? 0.0;
    }

    return CategorySlice(
      category: (json['category'] ?? 'Other').toString(),
      amount: _toDouble(json['amount']),
    );
  }
}

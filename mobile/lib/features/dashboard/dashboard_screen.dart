import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:animations/animations.dart';

import '../../core/api_client.dart';
import '../../core/storage.dart';
import '../../models/dashboard_summary.dart';
import '../../widgets/app_card.dart';
import '../../widgets/base_layout.dart'; // ✅ use shared layout

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  DashboardSummary? summary;
  bool loading = true;

  @override
  void initState() {
    super.initState();
    loadDashboard();
  }

  Future<void> loadDashboard() async {
    final userId = await Storage.getUserId();
    if (userId == null) {
      // no session → go to login
      if (mounted) {
        Navigator.pushNamedAndRemoveUntil(context, '/login', (_) => false);
      }
      return;
    }

    try {
      final response = await ApiClient.get("dashboard/$userId");
      setState(() {
        summary = DashboardSummary.fromJson(response);
        loading = false;
      });
    } catch (e) {
      setState(() {
        loading = false;
      });
      // You might want to show a snackbar here
    }
  }

  @override
  Widget build(BuildContext context) {
    return BaseLayout(
      title: "Dashboard",
      child: loading
          ? const Center(child: CircularProgressIndicator())
          : _buildAnimatedDashboard(context),
    );
  }

  // ------------------------------------------------------
  // MAIN DASHBOARD CONTENT WITH ANIMATIONS
  // ------------------------------------------------------
  Widget _buildAnimatedDashboard(BuildContext context) {
    return PageTransitionSwitcher(
      duration: const Duration(milliseconds: 300),
      transitionBuilder: (child, animation, secondaryAnimation) =>
          FadeThroughTransition(
            animation: animation,
            secondaryAnimation: secondaryAnimation,
            child: child,
          ),
      child: _buildDashboardUI(context),
    );
  }

  // ------------------------------------------------------
  // DASHBOARD BODY
  // ------------------------------------------------------
  Widget _buildDashboardUI(BuildContext context) {
    final data = summary!;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // -------- KPI CARDS --------
          Row(
            children: [
              Expanded(
                child: AnimatedScale(
                  duration: const Duration(milliseconds: 300),
                  scale: 1.0,
                  child: AppCard(
                    title: "Revenue",
                    value: "₹${data.totalRevenue.toStringAsFixed(2)}",
                    color: Colors.greenAccent,
                    icon: Icons.trending_up,
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: AppCard(
                  title: "Expenses",
                  value: "₹${data.totalExpenses.toStringAsFixed(2)}",
                  color: Colors.redAccent,
                  icon: Icons.money_off,
                ),
              ),
            ],
          ),

          const SizedBox(height: 12),

          AppCard(
            title: "Net Balance",
            value: "₹${data.netBalance.toStringAsFixed(2)}",
            color: data.netBalance >= 0 ? Colors.green : Colors.red,
            icon: data.netBalance >= 0
                ? Icons.savings
                : Icons.warning_amber_outlined,
          ),

          const SizedBox(height: 30),

          // -------- LINE CHART --------
          _buildRevenueChart(data),

          const SizedBox(height: 30),

          // -------- PIE CHART --------
          _buildExpensePieChart(data),
        ],
      ),
    );
  }

  // ------------------------------------------------------
  // REVENUE LINE CHART
  // ------------------------------------------------------
  Widget _buildRevenueChart(DashboardSummary data) {
    return Container(
      height: 240,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        color: Colors.blueGrey.withOpacity(0.1),
      ),
      child: LineChart(
        LineChartData(
          titlesData: FlTitlesData(
            show: true,

            // ⭐ BOTTOM (MONTH) TITLES
            bottomTitles: AxisTitles(
              sideTitles: SideTitles(
                showTitles: true,
                interval: 1,
                getTitlesWidget: (value, meta) {
                  final index = value.toInt();
                  if (index < 0 || index >= data.monthlyData.length) {
                    return const SizedBox.shrink();
                  }

                  final month = data.monthlyData[index].month; // "Jan"
                  return Padding(
                    padding: const EdgeInsets.only(top: 8.0),
                    child: Text(
                      month,
                      style: const TextStyle(
                        fontSize: 12,
                        color: Colors.white70,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  );
                },
              ),
            ),

            leftTitles: AxisTitles(
              sideTitles: SideTitles(showTitles: true),
            ),
          ),

          borderData: FlBorderData(show: false),
          gridData: FlGridData(show: true),

          lineBarsData: [
            LineChartBarData(
              isCurved: true,
              color: Colors.greenAccent,
              spots: List.generate(
                data.monthlyData.length,
                    (i) => FlSpot(
                  i.toDouble(),
                  data.monthlyData[i].revenue.toDouble(),
                ),
              ),
              barWidth: 3,
            ),
            LineChartBarData(
              isCurved: true,
              color: Colors.redAccent,
              spots: List.generate(
                data.monthlyData.length,
                    (i) => FlSpot(
                  i.toDouble(),
                  data.monthlyData[i].expense.toDouble(),
                ),
              ),
              barWidth: 3,
            ),
          ],
        ),
      ),
    );
  }

  // ------------------------------------------------------
  // PIE CHART (CATEGORY BREAKDOWN)
  // ------------------------------------------------------
  Widget _buildExpensePieChart(DashboardSummary data) {
    return Container(
      height: 250,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        color: Colors.purple.withOpacity(0.08),
      ),
      child: PieChart(
        PieChartData(
          sectionsSpace: 3,
          centerSpaceRadius: 40,
          sections: data.categoryBreakdown.map((e) {
            final index = data.categoryBreakdown.indexOf(e);

            return PieChartSectionData(
              value: e.amount.toDouble(),
              color: Colors.primaries[index % Colors.primaries.length],
              radius: 60,

              // ⭐ Display category + price (like React)
              title: "${e.category} ₹${e.amount.toStringAsFixed(2)}",

              titleStyle: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: Colors.white,
                shadows: [
                  Shadow(
                    color: Colors.black,
                    blurRadius: 4,
                  )
                ],
              ),

              titlePositionPercentageOffset: 1.4,
              // ↑ pushes label outside donut — similar to React chart
            );
          }).toList(),

        ),
      ),
    );
  }
}

import 'dart:io';
import 'package:path_provider/path_provider.dart';
import 'package:permission_handler/permission_handler.dart';

import 'package:flutter/material.dart';
import 'package:animations/animations.dart';

import '../../core/api_client.dart';
import '../../core/storage.dart';
import '../../widgets/base_layout.dart';

class ReportsScreen extends StatefulWidget {
  const ReportsScreen({super.key});

  @override
  State<ReportsScreen> createState() => _ReportsScreenState();
}

class _ReportsScreenState extends State<ReportsScreen>
    with SingleTickerProviderStateMixin {
  bool _loading = true;
  String? _error;

  int? _userId;

  List<dynamic> _pl = [];
  List<dynamic> _cashflow = [];

  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _init();
  }

  Future<void> _init() async {
    final uid = await Storage.getUserId();
    if (uid == null) return;

    _userId = uid;

    await Future.wait([
      _loadPL(),
      _loadCashflow(),
    ]);

    if (mounted) setState(() => _loading = false);
  }

  // ------------------ Load P&L (JSON preview) ------------------

  Future<void> _loadPL() async {
    final res = await ApiClient.get("reports/pnl-preview/$_userId");
    setState(() => _pl = List<dynamic>.from(res as List));
  }

  // ------------------ Load Cashflow (JSON preview) ------------------

  Future<void> _loadCashflow() async {
    final res = await ApiClient.get("reports/cashflow-preview/$_userId");
    setState(() => _cashflow = List<dynamic>.from(res as List));
  }

  Future<void> _refresh() async {
    await _loadPL();
    await _loadCashflow();
  }

  // ------------------ CSV Download ------------------

  Future<void> _downloadCsv(String type) async {
    try {
      await Permission.storage.request();

      // Correct CSV endpoints
      // pnl → uses CSV version at /pnl/{userId}
      // cashflow → uses CSV version at /cashflow/{userId}

      final bytes = await ApiClient.download("reports/$type/$_userId");

      final dir = await getDownloadsDirectory();
      final file = File("${dir!.path}/$type-report.csv");

      await file.writeAsBytes(bytes);

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Saved → ${file.path}")),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Failed to download CSV")),
      );
    }
  }

  // ------------------ UI ------------------

  @override
  Widget build(BuildContext context) {
    return BaseLayout(
      title: "Reports",
      child: _loading
          ? const Center(child: CircularProgressIndicator())
          : Column(
        children: [
          TabBar(
            controller: _tabController,
            labelColor: Theme.of(context).primaryColor,
            unselectedLabelColor:
            Theme.of(context).brightness == Brightness.dark
                ? Colors.grey[400]
                : Colors.grey[400],
            tabs: const [
              Tab(text: "Profit & Loss"),
              Tab(text: "Cashflow"),
            ],
          ),
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                _buildPLTab(),
                _buildCashflowTab(),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // -------------------- P&L --------------------

  Widget _buildPLTab() {
    return RefreshIndicator(
      onRefresh: _refresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          _downloadButton("pnl"),
          const SizedBox(height: 16),
          _pl.isEmpty
              ? const Center(child: Text("No P&L data available."))
              : OpenContainer(
            closedElevation: 0,
            closedShape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
            ),
            closedBuilder: (context, open) =>
                _buildTableCard("Profit & Loss", _pl),
            openBuilder: (context, _) => Scaffold(
              appBar: AppBar(title: const Text("P&L Full View")),
              body: _buildTableCard("Profit & Loss", _pl),
            ),
          ),
        ],
      ),
    );
  }

  // -------------------- CASHFLOW --------------------

  Widget _buildCashflowTab() {
    return RefreshIndicator(
      onRefresh: _refresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          _downloadButton("cashflow"),
          const SizedBox(height: 16),
          _cashflow.isEmpty
              ? const Center(child: Text("No cashflow data available."))
              : OpenContainer(
            closedElevation: 0,
            closedShape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
            ),
            closedBuilder: (context, open) =>
                _buildTableCard("Cashflow", _cashflow),
            openBuilder: (context, _) => Scaffold(
              appBar: AppBar(title: const Text("Cashflow Full View")),
              body: _buildTableCard("Cashflow", _cashflow),
            ),
          ),
        ],
      ),
    );
  }

  // -------------------- Download Button --------------------

  Widget _downloadButton(String type) {
    return ElevatedButton.icon(
      onPressed: () => _downloadCsv(type),
      icon: const Icon(Icons.download),
      label: Text("Download $type.csv"),
      style: ElevatedButton.styleFrom(
        padding: const EdgeInsets.symmetric(vertical: 12),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
  }

  // -------------------- Table Card --------------------

  Widget _buildTableCard(String title, List<dynamic> rows) {
    if (rows.isEmpty) {
      return const Center(child: Text("No data."));
    }

    // Explicitly cast each row to Map<String, dynamic>
    final List<Map<String, dynamic>> tableRows =
    rows.map<Map<String, dynamic>>((e) => Map<String, dynamic>.from(e)).toList();

    // Extract column names safely
    final List<String> columns = tableRows.first.keys.toList();

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        color: Theme.of(context).cardColor,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.12),
            blurRadius: 8,
            offset: const Offset(0, 4),
          )
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title,
              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 12),

          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: DataTable(
              headingRowColor: WidgetStateProperty.all(
                Theme.of(context).primaryColor.withOpacity(0.1),
              ),
              border: TableBorder.all(
                color: Colors.grey.withOpacity(
                  Theme.of(context).brightness == Brightness.dark ? 0.25 : 0.5,
                ),
              ),

              // ---------- COLUMNS ----------
              columns: columns
                  .map((col) => DataColumn(label: Text(col.toUpperCase())))
                  .toList(),

              // ---------- ROWS ----------
              rows: tableRows.map((row) {
                return DataRow(
                  cells: columns
                      .map((col) => DataCell(Text(row[col].toString())))
                      .toList(),
                );
              }).toList(),
            ),
          ),
        ],
      ),
    );
  }



}

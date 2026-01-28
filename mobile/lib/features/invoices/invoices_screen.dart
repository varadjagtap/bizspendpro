import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../../core/api_client.dart';
import '../../core/storage.dart';
import '../../widgets/base_layout.dart';

class InvoicesScreen extends StatefulWidget {
  const InvoicesScreen({super.key});

  @override
  State<InvoicesScreen> createState() => _InvoicesScreenState();
}

class _InvoicesScreenState extends State<InvoicesScreen> {
  bool _loading = true;
  bool _creating = false;
  String? _error;

  int? _userId;
  String? _role;

  List<dynamic> _invoices = [];
  List<dynamic> _clients = [];

  // Filters
  String _statusFilter = "ALL";

  // Add invoice form
  int? _selectedClientId;
  final TextEditingController _amountController = TextEditingController();
  DateTime? _selectedDueDate;

  bool get isOwner => _role == "OWNER";
  bool get isAccountant => _role == "ACCOUNTANT";
  bool get isViewer => _role == "VIEWER";

  @override
  void initState() {
    super.initState();
    _init();
  }

  Future<void> _init() async {
    try {
      final userId = await Storage.getUserId();
      final role = await Storage.getRole();

      if (userId == null) {
        Navigator.pushNamedAndRemoveUntil(context, "/login", (_) => false);
        return;
      }

      setState(() {
        _userId = userId;
        _role = role;
      });

      await Future.wait([_loadClients(), _loadInvoices()]);
    } catch (_) {
      setState(() => _error = "Failed to load invoices.");
    } finally {
      setState(() => _loading = false);
    }
  }

  Future<void> _loadInvoices() async {
    final res = await ApiClient.get("invoices/$_userId");
    setState(() => _invoices = List<dynamic>.from(res as List));
  }

  Future<void> _loadClients() async {
    final res = await ApiClient.get("clients/$_userId");
    setState(() => _clients = List<dynamic>.from(res as List));
  }

  Future<void> _refresh() async {
    await _loadInvoices();
    await _loadClients();
  }

  String _formatDate(String? iso) {
    if (iso == null || iso.isEmpty) return "-";
    try {
      final d = DateTime.parse(iso);
      return DateFormat('dd MMM yyyy').format(d);
    } catch (_) {
      return iso;
    }
  }

  Color _statusColor(String status) {
    switch (status.toUpperCase()) {
      case "PAID":
        return Colors.greenAccent;
      default:
        return Colors.amberAccent;
    }
  }

  // Add Invoice Bottom Sheet
  void _openAddInvoiceSheet() {
    _selectedClientId = null;
    _amountController.clear();
    _selectedDueDate = null;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Theme.of(context).cardColor,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) {
        final viewInsets = MediaQuery.of(ctx).viewInsets.bottom;
        final isDark = Theme.of(ctx).brightness == Brightness.dark;

        return Padding(
          padding: EdgeInsets.only(
            left: 16,
            right: 16,
            top: 16,
            bottom: viewInsets + 16,
          ),
          child: StatefulBuilder(
            builder: (context, setModalState) {
              Future<void> pickDate() async {
                final now = DateTime.now();
                final picked = await showDatePicker(
                  context: context,
                  initialDate: now,
                  firstDate: DateTime(now.year - 3),
                  lastDate: DateTime(now.year + 3),
                );
                if (picked != null) {
                  setModalState(() => _selectedDueDate = picked);
                }
              }

              final bool canSubmit =
                  _selectedClientId != null &&
                      _amountController.text.trim().isNotEmpty &&
                      _selectedDueDate != null &&
                      !_creating;

              return Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Center(
                    child: Container(
                      width: 40,
                      height: 4,
                      margin: const EdgeInsets.only(bottom: 12),
                      decoration: BoxDecoration(
                        color: Colors.grey[600],
                        borderRadius: BorderRadius.circular(20),
                      ),
                    ),
                  ),
                  Text(
                    "New Invoice",
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: isDark ? Colors.white : Colors.black87,
                    ),
                  ),
                  const SizedBox(height: 12),

                  // Client
                  DropdownButtonFormField<int>(
                    decoration: const InputDecoration(
                      labelText: "Client",
                      border: OutlineInputBorder(),
                    ),
                    value: _selectedClientId,
                    items: _clients
                        .map<DropdownMenuItem<int>>(
                          (c) => DropdownMenuItem(
                        value: c["id"] as int,
                        child: Text(c["name"] ?? "Client"),
                      ),
                    )
                        .toList(),
                    onChanged: (val) {
                      setModalState(() => _selectedClientId = val);
                    },
                  ),
                  const SizedBox(height: 12),

                  // Amount
                  TextField(
                    controller: _amountController,
                    keyboardType:
                    const TextInputType.numberWithOptions(decimal: true),
                    decoration: const InputDecoration(
                      labelText: "Amount (₹)",
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 12),

                  // Due date
                  InkWell(
                    onTap: pickDate,
                    child: InputDecorator(
                      decoration: const InputDecoration(
                        labelText: "Due Date",
                        border: OutlineInputBorder(),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            _selectedDueDate == null
                                ? "Select date"
                                : DateFormat('dd MMM yyyy')
                                .format(_selectedDueDate!),
                          ),
                          const Icon(Icons.calendar_today, size: 18),
                        ],
                      ),
                    ),
                  ),

                  const SizedBox(height: 18),

                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: canSubmit ? _createInvoice : null,
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12)),
                      ),
                      child: _creating
                          ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: Colors.white,
                          ))
                          : const Text("Create Invoice"),
                    ),
                  ),
                ],
              );
            },
          ),
        );
      },
    );
  }

  Future<void> _createInvoice() async {
    if (_userId == null ||
        _selectedClientId == null ||
        _selectedDueDate == null ||
        _amountController.text.trim().isEmpty) return;

    setState(() => _creating = true);

    try {
      final amount = double.tryParse(_amountController.text.trim()) ?? 0.0;

      final body = {
        "clientId": _selectedClientId,
        "amount": amount,
        "dueDate": DateFormat('yyyy-MM-dd').format(_selectedDueDate!),
        "status": "UNPAID",
      };

      await ApiClient.post("invoices/$_userId", body);

      Navigator.of(context).pop(); // close sheet
      await _loadInvoices();
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Failed to create invoice.")),
      );
    } finally {
      setState(() => _creating = false);
    }
  }

  // ---------- UI ----------

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return BaseLayout(
      title: "Invoices",
      floatingActionButton: isViewer
          ? null
          : FloatingActionButton.extended(
        onPressed: _openAddInvoiceSheet,
        icon: const Icon(Icons.add),
        label: const Text("New Invoice"),
      ),
      child: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
        onRefresh: _refresh,
        child: _invoices.isEmpty
            ? _buildEmptyState(isDark)
            : Column(
          children: [
            _buildFilterChips(),
            Expanded(
              child: ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: _filteredInvoices.length,
                itemBuilder: (context, index) {
                  return _buildInvoiceCard(
                      context, _filteredInvoices[index]);
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEmptyState(bool isDark) {
    return ListView(
      children: [
        const SizedBox(height: 80),
        Icon(
          Icons.receipt_long_outlined,
          size: 64,
          color: isDark ? Colors.grey[600] : Colors.grey[400],
        ),
        const SizedBox(height: 16),
        Center(
          child: Text(
            "No invoices yet",
            style: TextStyle(
              fontSize: 16,
              color: isDark ? Colors.grey[300] : Colors.grey[700],
            ),
          ),
        ),
        Center(
          child: Text(
            isViewer
                ? "View-only mode"
                : "Tap the + button to create your first invoice",
            style: TextStyle(
              fontSize: 13,
              color: isDark ? Colors.grey[500] : Colors.grey[600],
            ),
          ),
        ),
      ],
    );
  }

  // Filters
  Widget _buildFilterChips() {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Row(
        children: [
          _buildFilterChip("ALL"),
          const SizedBox(width: 8),
          _buildFilterChip("PAID"),
          const SizedBox(width: 8),
          _buildFilterChip("UNPAID"),
        ],
      ),
    );
  }

  List<dynamic> get _filteredInvoices {
    if (_statusFilter == "ALL") return _invoices;
    return _invoices
        .where((inv) =>
    (inv["status"] ?? "").toString().toUpperCase() == _statusFilter)
        .toList();
  }

  Widget _buildFilterChip(String status) {
    final selected = _statusFilter == status;

    return ChoiceChip(
      label: Text(status),
      selected: selected,
      onSelected: (_) => setState(() => _statusFilter = status),
    );
  }

  Widget _buildInvoiceCard(BuildContext context, Map<String, dynamic> inv) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final client = _clients.firstWhere(
          (c) => c["id"] == inv["clientId"],
      orElse: () => null,
    );

    final status = (inv["status"] ?? "UNPAID").toString().toUpperCase();
    final amount = (inv["amount"] ?? 0).toString();
    final dueDate = _formatDate(inv["dueDate"]?.toString());

    final clientName = client != null ? (client["name"] ?? "Client") : "Client";
    final clientEmail = client != null ? (client["email"] ?? "") : "";

    return AnimatedContainer(
      duration: const Duration(milliseconds: 200),
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        color: isDark ? const Color(0xFF111827) : Colors.white,
        boxShadow: [
          BoxShadow(
            blurRadius: 12,
            spreadRadius: -4,
            offset: const Offset(0, 8),
            color: Colors.black.withOpacity(0.2),
          ),
        ],
        border: Border.all(
          color: isDark ? Colors.white10 : Colors.black12,
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Leading Icon
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: _statusColor(status).withOpacity(0.15),
              shape: BoxShape.circle,
            ),
            child: Icon(
              Icons.receipt_long,
              size: 22,
              color: _statusColor(status),
            ),
          ),
          const SizedBox(width: 12),

          // Main Content
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Top Row
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Flexible(
                      child: Text(
                        clientName,
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w600,
                        ),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    Text(
                      "₹$amount",
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                      ),
                    )
                  ],
                ),

                if (clientEmail.isNotEmpty) ...[
                  const SizedBox(height: 2),
                  Text(
                    clientEmail,
                    style: TextStyle(
                      fontSize: 12,
                      color: isDark ? Colors.grey[400] : Colors.grey[600],
                    ),
                  ),
                ],

                const SizedBox(height: 6),

                // Due date + status
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.calendar_today, size: 14, color: Colors.grey),
                        const SizedBox(width: 4),
                        Text(
                          "Due $dueDate",
                          style: TextStyle(
                            fontSize: 12,
                            color: isDark ? Colors.grey[400] : Colors.grey[700],
                          ),
                        ),
                      ],
                    ),

                    // Status pill
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: _statusColor(status).withOpacity(0.18),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(
                        status,
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          letterSpacing: 0.4,
                          color: _statusColor(status),
                        ),
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 10),

                // ------ Toggle Paid/Unpaid ------
                if (!isViewer)
                  Align(
                    alignment: Alignment.centerRight,
                    child: TextButton.icon(
                      onPressed: () async {
                        final newStatus = status == "PAID" ? "UNPAID" : "PAID";
                        try {
                          await ApiClient.put(
                            "invoices/${inv["id"]}",
                            {
                              "clientId": inv["clientId"],
                              "amount": inv["amount"],
                              "dueDate": inv["dueDate"],
                              "status": newStatus,
                            },
                          );
                          await _loadInvoices();
                        } catch (_) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(content: Text("Failed to update status")),
                          );
                        }
                      },
                      icon: Icon(
                        status == "PAID" ? Icons.refresh : Icons.check_circle_outline,
                        color: status == "PAID" ? Colors.amber : Colors.green,
                      ),
                      label: Text(
                        status == "PAID" ? "Mark Unpaid" : "Mark as Paid",
                        style: TextStyle(
                          color: status == "PAID" ? Colors.amber : Colors.green,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }



  @override
  void dispose() {
    _amountController.dispose();
    super.dispose();
  }
}

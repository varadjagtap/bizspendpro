import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:file_selector/file_selector.dart';
import 'package:image_picker/image_picker.dart';
import 'package:http/http.dart' as http;
import 'package:url_launcher/url_launcher.dart';

import '../../core/api_client.dart';
import '../../core/storage.dart';
import '../../widgets/base_layout.dart';

class ExpensesScreen extends StatefulWidget {
  const ExpensesScreen({super.key});

  @override
  State<ExpensesScreen> createState() => _ExpensesScreenState();
}

class _ExpensesScreenState extends State<ExpensesScreen> {
  bool _loading = true;
  bool _creating = false;
  bool _uploading = false;
  int? _uploadingExpenseId;
  String? _error;

  int? _userId;
  String? _role;

  List<dynamic> _expenses = [];
  List<dynamic> _vendors = [];

  // Add expense form state
  int? _selectedVendorId;
  final TextEditingController _titleController = TextEditingController();
  final TextEditingController _amountController = TextEditingController();
  final TextEditingController _notesController = TextEditingController();
  DateTime? _selectedDate;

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
        if (mounted) {
          Navigator.pushNamedAndRemoveUntil(context, "/login", (_) => false);
        }
        return;
      }

      setState(() {
        _userId = userId;
        _role = role;
      });

      await Future.wait([
        _loadVendors(),
        _loadExpenses(),
      ]);
    } catch (e) {
      setState(() => _error = "Failed to load expenses.");
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _loadExpenses() async {
    if (_userId == null) return;
    final res = await ApiClient.get("expenses/$_userId");
    setState(() {
      _expenses = List<dynamic>.from(res as List);
    });
  }

  Future<void> _loadVendors() async {
    if (_userId == null) return;
    final res = await ApiClient.get("vendors/$_userId");
    setState(() {
      _vendors = List<dynamic>.from(res as List);
    });
  }

  Future<void> _refresh() async {
    await _loadExpenses();
    await _loadVendors();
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

  // ---------- Add Expense Bottom Sheet ----------

  void _openAddExpenseSheet() {
    _selectedVendorId = null;
    _titleController.clear();
    _amountController.clear();
    _notesController.clear();
    _selectedDate = DateTime.now();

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
                  initialDate: _selectedDate ?? now,
                  firstDate: DateTime(now.year - 3),
                  lastDate: DateTime(now.year + 3),
                );
                if (picked != null) {
                  setModalState(() => _selectedDate = picked);
                }
              }

              final canSubmit =
                  _titleController.text.trim().isNotEmpty &&
                      _amountController.text.trim().isNotEmpty &&
                      _selectedDate != null &&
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
                    "New Expense",
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: isDark ? Colors.white : Colors.black87,
                    ),
                  ),
                  const SizedBox(height: 12),

                  // Title
                  TextField(
                    controller: _titleController,
                    decoration: const InputDecoration(
                      labelText: "Title",
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 12),

                  // Vendor (optional)
                  DropdownButtonFormField<int>(
                    decoration: const InputDecoration(
                      labelText: "Vendor (optional)",
                      border: OutlineInputBorder(),
                    ),
                    value: _selectedVendorId,
                    items: _vendors
                        .map<DropdownMenuItem<int>>(
                          (v) => DropdownMenuItem(
                        value: v["id"] as int,
                        child: Text(v["name"] ?? "Vendor"),
                      ),
                    )
                        .toList(),
                    onChanged: (val) {
                      setModalState(() => _selectedVendorId = val);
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

                  // Date
                  InkWell(
                    onTap: pickDate,
                    child: InputDecorator(
                      decoration: const InputDecoration(
                        labelText: "Date",
                        border: OutlineInputBorder(),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            _selectedDate == null
                                ? "Select date"
                                : DateFormat('dd MMM yyyy')
                                .format(_selectedDate!),
                          ),
                          const Icon(Icons.calendar_today, size: 18),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),

                  // Notes
                  TextField(
                    controller: _notesController,
                    maxLines: 2,
                    decoration: const InputDecoration(
                      labelText: "Notes (optional)",
                      border: OutlineInputBorder(),
                    ),
                  ),

                  const SizedBox(height: 18),

                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: canSubmit ? _createExpense : null,
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: _creating
                          ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white,
                        ),
                      )
                          : const Text("Create Expense"),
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

  Future<void> _createExpense() async {
    if (_userId == null ||
        _titleController.text.trim().isEmpty ||
        _amountController.text.trim().isEmpty ||
        _selectedDate == null) return;

    setState(() => _creating = true);

    try {
      final amount = double.tryParse(_amountController.text.trim()) ?? 0.0;

      final body = {
        "vendorId": _selectedVendorId,
        "title": _titleController.text.trim(),
        "amount": amount,
        "date": DateFormat('yyyy-MM-dd').format(_selectedDate!),
        "notes": _notesController.text.trim().isEmpty
            ? null
            : _notesController.text.trim(),
      };

      await ApiClient.post("expenses/$_userId", body);

      if (mounted) Navigator.of(context).pop(); // close sheet
      await _loadExpenses();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Failed to create expense.")),
        );
      }
    } finally {
      if (mounted) setState(() => _creating = false);
    }
  }

  // ---------- Upload Receipt (image or PDF) ----------

  Future<void> _pickAndUploadReceipt(Map<String, dynamic> expense) async {
    if (isViewer) return;

    final expenseId = expense["id"] as int?;
    if (expenseId == null) return;

    // Show bottom sheet with options: Image / PDF
    showModalBottomSheet(
      context: context,
      backgroundColor: Theme.of(context).cardColor,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (ctx) {
        final isDark = Theme.of(ctx).brightness == Brightness.dark;
        return SafeArea(
          child: Padding(
            padding:
            const EdgeInsets.symmetric(horizontal: 16.0, vertical: 12.0),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: 40,
                  height: 4,
                  margin: const EdgeInsets.only(bottom: 14),
                  decoration: BoxDecoration(
                    color: Colors.grey[600],
                    borderRadius: BorderRadius.circular(20),
                  ),
                ),
                Text(
                  "Attach Receipt",
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: isDark ? Colors.white : Colors.black87,
                  ),
                ),
                const SizedBox(height: 12),
                ListTile(
                  leading: const Icon(Icons.image),
                  title: const Text("Pick Image (JPG/PNG)"),
                  onTap: () async {
                    Navigator.pop(ctx);
                    await _pickImageAndUpload(expense);
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.picture_as_pdf),
                  title: const Text("Pick PDF"),
                  onTap: () async {
                    Navigator.pop(ctx);
                    await _pickPdfAndUpload(expense);
                  },
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Future<void> _pickImageAndUpload(Map<String, dynamic> expense) async {
    final picker = ImagePicker();
    final picked = await picker.pickImage(source: ImageSource.gallery);

    if (picked == null) return;

    await _uploadReceiptFile(expense, picked.path);
  }

  Future<void> _pickPdfAndUpload(Map<String, dynamic> expense) async {
    const pdfType = XTypeGroup(
      label: 'PDF',
      extensions: ['pdf'],
    );

    final XFile? file =
    await openFile(acceptedTypeGroups: const [pdfType]);

    if (file == null) return;

    await _uploadReceiptFile(expense, file.path);
  }

  Future<void> _uploadReceiptFile(
      Map<String, dynamic> expense, String filePath) async {
    final expenseId = expense["id"] as int?;
    if (expenseId == null) return;

    try {
      setState(() {
        _uploading = true;
        _uploadingExpenseId = expenseId;
      });

      // NOTE: For physical device, backendBase should be your PC's LAN IP
      // e.g. "http://192.168.1.5:8081"
      const backendBase = "http://10.0.2.2:8081";
      final uri = Uri.parse("$backendBase/api/files/upload");

      final request = http.MultipartRequest("POST", uri);
      request.files.add(await http.MultipartFile.fromPath("file", filePath));

      final streamedResponse = await request.send();
      final response = await http.Response.fromStream(streamedResponse);

      if (response.statusCode < 200 || response.statusCode >= 300) {
        throw Exception("Upload failed");
      }

      // Backend returns plain string path, sometimes quoted
      final receiptPath = response.body.replaceAll('"', '');

      await ApiClient.put("expenses/$expenseId", {
        "id": expenseId,
        "vendorId": expense["vendorId"],
        "title": expense["title"],
        "amount": expense["amount"],
        "date": expense["date"],
        "notes": expense["notes"],
        "receiptUrl": receiptPath,
      });

      await _loadExpenses();

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Receipt uploaded.")),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Failed to upload receipt.")),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _uploading = false;
          _uploadingExpenseId = null;
        });
      }
    }
  }

  // ---------- View Receipt (opens browser / viewer) ----------

  Future<void> _viewReceipt(String receiptUrl) async {
    // same host as backend
    const backendBase = "http://10.0.2.2:8081"; // change to LAN IP for phone
    final fullUrl = receiptUrl.startsWith("http")
        ? receiptUrl
        : "$backendBase$receiptUrl";

    final uri = Uri.parse(fullUrl);

    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    } else {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Cannot open receipt.")),
        );
      }
    }
  }

  // ---------- Delete Expense (Owner only) ----------

  Future<void> _deleteExpense(int id) async {
    if (!isOwner) return;

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text("Delete Expense"),
        content: const Text(
            "Are you sure you want to permanently delete this expense?"),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text("Cancel"),
          ),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text(
              "Delete",
              style: TextStyle(color: Colors.red),
            ),
          ),
        ],
      ),
    );

    if (confirmed != true) return;

    try {
      await ApiClient.delete("expenses/$id");
      await _loadExpenses();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Failed to delete expense.")),
        );
      }
    }
  }

  // ---------- UI ----------

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return BaseLayout(
      title: "Expenses",
      floatingActionButton: isViewer
          ? null
          : FloatingActionButton.extended(
        onPressed: _openAddExpenseSheet,
        icon: const Icon(Icons.add),
        label: const Text("New Expense"),
      ),
      child: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
        onRefresh: _refresh,
        child: _expenses.isEmpty
            ? _buildEmptyState(isDark)
            : ListView.builder(
          padding: const EdgeInsets.all(16),
          itemCount: _expenses.length,
          itemBuilder: (context, index) {
            final exp = _expenses[index] as Map<String, dynamic>;
            return _buildExpenseCard(context, exp);
          },
        ),
      ),
    );
  }

  Widget _buildEmptyState(bool isDark) {
    return ListView(
      children: [
        const SizedBox(height: 80),
        Icon(
          Icons.money_off,
          size: 64,
          color: isDark ? Colors.grey[600] : Colors.grey[400],
        ),
        const SizedBox(height: 16),
        Center(
          child: Text(
            "No expenses yet",
            style: TextStyle(
              fontSize: 16,
              color: isDark ? Colors.grey[300] : Colors.grey[700],
            ),
          ),
        ),
        const SizedBox(height: 8),
        Center(
          child: Text(
            isViewer
                ? "View-only mode. Ask your owner/accountant to record expenses."
                : "Tap the + button to record your first expense.",
            style: TextStyle(
              fontSize: 13,
              color: isDark ? Colors.grey[500] : Colors.grey[600],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildExpenseCard(BuildContext context, Map<String, dynamic> exp) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final vendor = _vendors.firstWhere(
          (v) => v["id"] == exp["vendorId"],
      orElse: () => null,
    );

    final vendorName =
    vendor != null ? (vendor["name"] ?? "Vendor") : "Misc Expense";
    final title = (exp["title"] ?? "Expense").toString();
    final amount = (exp["amount"] ?? 0).toString();
    final date = _formatDate(exp["date"]?.toString());
    final notes = (exp["notes"] ?? "").toString();
    final receiptUrl = exp["receiptUrl"]?.toString();

    final hasReceipt = receiptUrl != null && receiptUrl.isNotEmpty;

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
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Top row: title + amount
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Flexible(
                child: Text(
                  title,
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

          const SizedBox(height: 4),

          // Vendor & date
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  const Icon(Icons.storefront, size: 14, color: Colors.grey),
                  const SizedBox(width: 4),
                  Text(
                    vendorName,
                    style: TextStyle(
                      fontSize: 12,
                      color: isDark ? Colors.grey[300] : Colors.grey[700],
                    ),
                  ),
                ],
              ),
              Row(
                children: [
                  const Icon(Icons.calendar_today,
                      size: 14, color: Colors.grey),
                  const SizedBox(width: 4),
                  Text(
                    date,
                    style: TextStyle(
                      fontSize: 12,
                      color: isDark ? Colors.grey[400] : Colors.grey[700],
                    ),
                  ),
                ],
              ),
            ],
          ),

          if (notes.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              notes,
              style: TextStyle(
                fontSize: 12,
                color: isDark ? Colors.grey[400] : Colors.grey[700],
              ),
            ),
          ],

          const SizedBox(height: 10),

          // Bottom row: Receipt + actions
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              // Receipt status / button
              Row(
                children: [
                  Icon(
                    hasReceipt ? Icons.attach_file : Icons.warning_amber,
                    size: 16,
                    color: hasReceipt ? Colors.greenAccent : Colors.amber,
                  ),
                  const SizedBox(width: 4),
                  if (hasReceipt)
                    TextButton(
                      onPressed: () => _viewReceipt(receiptUrl!),
                      child: const Text(
                        "View receipt",
                        style: TextStyle(fontSize: 12),
                      ),
                    )
                  else
                    Text(
                      "No receipt",
                      style: TextStyle(
                        fontSize: 12,
                        color: isDark ? Colors.grey[400] : Colors.grey[600],
                      ),
                    ),
                ],
              ),

              // Actions (upload + delete)
              Row(
                children: [
                  if (!isViewer)
                    TextButton.icon(
                      onPressed: _uploading &&
                          _uploadingExpenseId == exp["id"]
                          ? null
                          : () => _pickAndUploadReceipt(exp),
                      icon: _uploading && _uploadingExpenseId == exp["id"]
                          ? const SizedBox(
                        height: 16,
                        width: 16,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                        ),
                      )
                          : const Icon(Icons.upload_file, size: 16),
                      label: Text(
                        hasReceipt ? "Replace" : "Attach",
                        style: const TextStyle(fontSize: 12),
                      ),
                    ),
                  if (isOwner)
                    IconButton(
                      onPressed: () => _deleteExpense(exp["id"] as int),
                      icon: const Icon(
                        Icons.delete_outline,
                        size: 18,
                        color: Colors.redAccent,
                      ),
                    ),
                ],
              )
            ],
          ),
        ],
      ),
    );
  }

  @override
  void dispose() {
    _titleController.dispose();
    _amountController.dispose();
    _notesController.dispose();
    super.dispose();
  }
}

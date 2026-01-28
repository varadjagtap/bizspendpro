import 'package:flutter/material.dart';

import '../../core/api_client.dart';
import '../../core/storage.dart';
import '../../widgets/base_layout.dart';

class BusinessContactsScreen extends StatefulWidget {
  const BusinessContactsScreen({super.key});

  @override
  State<BusinessContactsScreen> createState() => _BusinessContactsScreenState();
}

class _BusinessContactsScreenState extends State<BusinessContactsScreen>
    with SingleTickerProviderStateMixin {
  bool _loading = true;
  String? _error;

  int? _userId;
  String? _role;

  List<dynamic> _clients = [];
  List<dynamic> _vendors = [];

  late TabController _tabController;

  // Role helpers
  bool get isOwner => _role == "OWNER";
  bool get isAccountant => _role == "ACCOUNTANT";
  bool get isViewer => _role == "VIEWER";

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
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
        _loadClients(),
        _loadVendors(),
      ]);
    } catch (e) {
      setState(() => _error = "Failed to load contacts.");
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _loadClients() async {
    if (_userId == null) return;
    final res = await ApiClient.get("clients/$_userId");
    setState(() {
      _clients = List<dynamic>.from(res as List);
    });
  }

  Future<void> _loadVendors() async {
    if (_userId == null) return;
    final res = await ApiClient.get("vendors/$_userId");
    setState(() {
      _vendors = List<dynamic>.from(res as List);
    });
  }

  Future<void> _refreshClients() async => _loadClients();
  Future<void> _refreshVendors() async => _loadVendors();

  // ---------------------- ADD CLIENT ----------------------

  void _openAddClientSheet() {
    final nameController = TextEditingController();
    final emailController = TextEditingController();
    final phoneController = TextEditingController();
    final companyController = TextEditingController();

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

        bool creating = false;

        return Padding(
          padding: EdgeInsets.only(
            left: 16,
            right: 16,
            top: 16,
            bottom: viewInsets + 16,
          ),
          child: StatefulBuilder(
            builder: (context, setModalState) {
              Future<void> submit() async {
                if (creating) return;
                final name = nameController.text.trim();
                final email = emailController.text.trim();
                final phone = phoneController.text.trim();
                final company = companyController.text.trim();

                if (name.isEmpty || email.isEmpty || phone.isEmpty) return;

                setModalState(() => creating = true);
                try {
                  await ApiClient.post("clients/$_userId", {
                    "name": name,
                    "email": email,
                    "phone": phone,
                    "company": company.isEmpty ? null : company,
                  });
                  if (mounted) Navigator.of(context).pop();
                  await _loadClients();
                } catch (e) {
                  if (mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text("Failed to add client.")),
                    );
                  }
                } finally {
                  setModalState(() => creating = false);
                }
              }

              final canSubmit =
                  nameController.text.trim().isNotEmpty &&
                      emailController.text.trim().isNotEmpty &&
                      phoneController.text.trim().isNotEmpty &&
                      !creating;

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
                    "New Client",
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: isDark ? Colors.white : Colors.black87,
                    ),
                  ),
                  const SizedBox(height: 12),

                  // Name
                  TextField(
                    controller: nameController,
                    decoration: const InputDecoration(
                      labelText: "Client Name",
                      border: OutlineInputBorder(),
                    ),
                    onChanged: (_) => setModalState(() {}),
                  ),
                  const SizedBox(height: 12),

                  // Email
                  TextField(
                    controller: emailController,
                    keyboardType: TextInputType.emailAddress,
                    decoration: const InputDecoration(
                      labelText: "Email",
                      border: OutlineInputBorder(),
                    ),
                    onChanged: (_) => setModalState(() {}),
                  ),
                  const SizedBox(height: 12),

                  // Phone
                  TextField(
                    controller: phoneController,
                    keyboardType: TextInputType.phone,
                    decoration: const InputDecoration(
                      labelText: "Phone",
                      border: OutlineInputBorder(),
                    ),
                    onChanged: (_) => setModalState(() {}),
                  ),
                  const SizedBox(height: 12),

                  // Company (optional)
                  TextField(
                    controller: companyController,
                    decoration: const InputDecoration(
                      labelText: "Company (optional)",
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 18),

                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: canSubmit ? submit : null,
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: creating
                          ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white,
                        ),
                      )
                          : const Text("Create Client"),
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

  // ---------------------- ADD VENDOR ----------------------

  void _openAddVendorSheet() {
    final nameController = TextEditingController();
    final categoryController = TextEditingController();
    final contactController = TextEditingController();
    final taxIdController = TextEditingController();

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

        bool creating = false;

        return Padding(
          padding: EdgeInsets.only(
            left: 16,
            right: 16,
            top: 16,
            bottom: viewInsets + 16,
          ),
          child: StatefulBuilder(
            builder: (context, setModalState) {
              Future<void> submit() async {
                if (creating) return;
                final name = nameController.text.trim();
                final category = categoryController.text.trim();
                final contact = contactController.text.trim();
                final taxId = taxIdController.text.trim();

                if (name.isEmpty || category.isEmpty || contact.isEmpty) {
                  return;
                }

                setModalState(() => creating = true);
                try {
                  await ApiClient.post("vendors/$_userId", {
                    "name": name,
                    "category": category,
                    "contact": contact,
                    "taxId": taxId.isEmpty ? null : taxId,
                  });
                  if (mounted) Navigator.of(context).pop();
                  await _loadVendors();
                } catch (e) {
                  if (mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text("Failed to add vendor.")),
                    );
                  }
                } finally {
                  setModalState(() => creating = false);
                }
              }

              final canSubmit =
                  nameController.text.trim().isNotEmpty &&
                      categoryController.text.trim().isNotEmpty &&
                      contactController.text.trim().isNotEmpty &&
                      !creating;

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
                    "New Vendor",
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: isDark ? Colors.white : Colors.black87,
                    ),
                  ),
                  const SizedBox(height: 12),

                  TextField(
                    controller: nameController,
                    decoration: const InputDecoration(
                      labelText: "Vendor Name",
                      border: OutlineInputBorder(),
                    ),
                    onChanged: (_) => setModalState(() {}),
                  ),
                  const SizedBox(height: 12),

                  TextField(
                    controller: categoryController,
                    decoration: const InputDecoration(
                      labelText: "Category",
                      border: OutlineInputBorder(),
                    ),
                    onChanged: (_) => setModalState(() {}),
                  ),
                  const SizedBox(height: 12),

                  TextField(
                    controller: contactController,
                    decoration: const InputDecoration(
                      labelText: "Contact",
                      border: OutlineInputBorder(),
                    ),
                    onChanged: (_) => setModalState(() {}),
                  ),
                  const SizedBox(height: 12),

                  TextField(
                    controller: taxIdController,
                    decoration: const InputDecoration(
                      labelText: "Tax ID (optional)",
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 18),

                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: canSubmit ? submit : null,
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: creating
                          ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white,
                        ),
                      )
                          : const Text("Create Vendor"),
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

  // ---------------------- DELETE ----------------------

  Future<void> _deleteClient(int id) async {
    if (!isOwner) return;

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text("Delete Client"),
        content: const Text(
          "Are you sure you want to permanently delete this client?",
        ),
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
      await ApiClient.delete("clients/$id");
      await _loadClients();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Failed to delete client.")),
        );
      }
    }
  }

  Future<void> _deleteVendor(int id) async {
    if (!isOwner) return;

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text("Delete Vendor"),
        content: const Text(
          "Are you sure you want to permanently delete this vendor?",
        ),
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
      await ApiClient.delete("vendors/$id");
      await _loadVendors();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Failed to delete vendor.")),
        );
      }
    }
  }

  // ---------------------- UI ----------------------

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return BaseLayout(
      title: "Business Contacts",
      floatingActionButton: isViewer
          ? null
          : FloatingActionButton.extended(
        onPressed: () {
          if (_tabController.index == 0) {
            _openAddClientSheet();
          } else {
            _openAddVendorSheet();
          }
        },
        icon: const Icon(Icons.add),
        label: Text(
          _tabController.index == 0 ? "New Client" : "New Vendor",
        ),
      ),
      child: _loading
          ? const Center(child: CircularProgressIndicator())
          : Column(
        children: [
          // Tabs
          TabBar(
            controller: _tabController,
            labelColor:
            isDark ? Colors.white : Theme.of(context).primaryColor,
            unselectedLabelColor:
            isDark ? Colors.grey[500] : Colors.grey[600],
            indicatorColor: Theme.of(context).primaryColor,
            tabs: const [
              Tab(text: "Clients"),
              Tab(text: "Vendors"),
            ],
            onTap: (_) {
              setState(() {}); // refresh FAB label
            },
          ),

          // Tab content
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                // Clients tab
                RefreshIndicator(
                  onRefresh: _refreshClients,
                  child: _clients.isEmpty
                      ? _buildEmptyState(
                    isDark,
                    icon: Icons.person_outline,
                    title: "No clients yet",
                    subtitle: isViewer
                        ? "View-only mode. Ask your owner/accountant to add clients."
                        : "Tap the + button to add your first client.",
                  )
                      : ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _clients.length,
                    itemBuilder: (context, index) {
                      final c =
                      _clients[index] as Map<String, dynamic>;
                      return _buildClientCard(context, c);
                    },
                  ),
                ),

                // Vendors tab
                RefreshIndicator(
                  onRefresh: _refreshVendors,
                  child: _vendors.isEmpty
                      ? _buildEmptyState(
                    isDark,
                    icon: Icons.store_mall_directory_outlined,
                    title: "No vendors yet",
                    subtitle: isViewer
                        ? "View-only mode. Ask your owner/accountant to add vendors."
                        : "Tap the + button to add your first vendor.",
                  )
                      : ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _vendors.length,
                    itemBuilder: (context, index) {
                      final v =
                      _vendors[index] as Map<String, dynamic>;
                      return _buildVendorCard(context, v);
                    },
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState(
      bool isDark, {
        required IconData icon,
        required String title,
        required String subtitle,
      }) {
    return ListView(
      children: [
        const SizedBox(height: 80),
        Icon(
          icon,
          size: 64,
          color: isDark ? Colors.grey[600] : Colors.grey[400],
        ),
        const SizedBox(height: 16),
        Center(
          child: Text(
            title,
            style: TextStyle(
              fontSize: 16,
              color: isDark ? Colors.grey[300] : Colors.grey[700],
            ),
          ),
        ),
        const SizedBox(height: 8),
        Center(
          child: Text(
            subtitle,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 13,
              color: isDark ? Colors.grey[500] : Colors.grey[600],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildClientCard(BuildContext context, Map<String, dynamic> c) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final name = (c["name"] ?? "Client").toString();
    final email = (c["email"] ?? "").toString();
    final phone = (c["phone"] ?? "").toString();
    final company = (c["company"] ?? "").toString();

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
            color: Colors.black.withOpacity(0.18),
          ),
        ],
        border: Border.all(
          color: isDark ? Colors.white10 : Colors.black12,
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CircleAvatar(
            radius: 22,
            backgroundColor: Colors.blueAccent.withOpacity(0.1),
            child: Text(
              name.isNotEmpty ? name[0].toUpperCase() : "?",
              style: const TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 18,
                color: Colors.blueAccent,
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Top row: name + delete
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Flexible(
                      child: Text(
                        name,
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w600,
                        ),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    if (isOwner)
                      IconButton(
                        onPressed: () => _deleteClient(c["id"] as int),
                        icon: const Icon(Icons.delete_outline,
                            size: 18, color: Colors.redAccent),
                      ),
                  ],
                ),
                if (company.isNotEmpty) ...[
                  const SizedBox(height: 2),
                  Text(
                    company,
                    style: TextStyle(
                      fontSize: 12,
                      color: isDark ? Colors.grey[400] : Colors.grey[700],
                    ),
                  ),
                ],
                const SizedBox(height: 4),
                if (email.isNotEmpty)
                  Row(
                    children: [
                      const Icon(Icons.email_outlined,
                          size: 14, color: Colors.grey),
                      const SizedBox(width: 4),
                      Expanded(
                        child: Text(
                          email,
                          style: TextStyle(
                            fontSize: 12,
                            color:
                            isDark ? Colors.grey[400] : Colors.grey[700],
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                if (phone.isNotEmpty) ...[
                  const SizedBox(height: 2),
                  Row(
                    children: [
                      const Icon(Icons.phone,
                          size: 14, color: Colors.grey),
                      const SizedBox(width: 4),
                      Text(
                        phone,
                        style: TextStyle(
                          fontSize: 12,
                          color:
                          isDark ? Colors.grey[400] : Colors.grey[700],
                        ),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildVendorCard(BuildContext context, Map<String, dynamic> v) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final name = (v["name"] ?? "Vendor").toString();
    final category = (v["category"] ?? "").toString();
    final contact = (v["contact"] ?? "").toString();
    final taxId = (v["taxId"] ?? "").toString();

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
            color: Colors.black.withOpacity(0.18),
          ),
        ],
        border: Border.all(
          color: isDark ? Colors.white10 : Colors.black12,
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CircleAvatar(
            radius: 22,
            backgroundColor: Colors.purpleAccent.withOpacity(0.1),
            child: Icon(
              Icons.store_mall_directory,
              color: Colors.purpleAccent,
              size: 20,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Top row: name + delete
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Flexible(
                      child: Text(
                        name,
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w600,
                        ),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    if (isOwner)
                      IconButton(
                        onPressed: () => _deleteVendor(v["id"] as int),
                        icon: const Icon(Icons.delete_outline,
                            size: 18, color: Colors.redAccent),
                      ),
                  ],
                ),
                if (category.isNotEmpty) ...[
                  const SizedBox(height: 2),
                  Text(
                    category,
                    style: TextStyle(
                      fontSize: 12,
                      color: isDark ? Colors.grey[400] : Colors.grey[700],
                    ),
                  ),
                ],
                const SizedBox(height: 4),
                if (contact.isNotEmpty)
                  Row(
                    children: [
                      const Icon(Icons.phone_in_talk,
                          size: 14, color: Colors.grey),
                      const SizedBox(width: 4),
                      Text(
                        contact,
                        style: TextStyle(
                          fontSize: 12,
                          color:
                          isDark ? Colors.grey[400] : Colors.grey[700],
                        ),
                      ),
                    ],
                  ),
                if (taxId.isNotEmpty) ...[
                  const SizedBox(height: 2),
                  Row(
                    children: [
                      const Icon(Icons.badge, size: 14, color: Colors.grey),
                      const SizedBox(width: 4),
                      Text(
                        taxId,
                        style: TextStyle(
                          fontSize: 12,
                          color:
                          isDark ? Colors.grey[400] : Colors.grey[700],
                        ),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }
}

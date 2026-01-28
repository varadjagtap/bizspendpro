import 'package:flutter/material.dart';
import 'package:animations/animations.dart';

import '../../core/api_client.dart';
import '../../core/storage.dart';
import '../../widgets/base_layout.dart';

class CompanySettingsScreen extends StatefulWidget {
  const CompanySettingsScreen({super.key});

  @override
  State<CompanySettingsScreen> createState() => _CompanySettingsScreenState();
}

class _CompanySettingsScreenState extends State<CompanySettingsScreen> {
  bool _loading = true;
  bool _saving = false;
  String? _error;

  int? _userId;
  String? _role;

  // Fields
  final TextEditingController _businessName = TextEditingController();
  final TextEditingController _gst = TextEditingController();
  final TextEditingController _address = TextEditingController();
  final TextEditingController _phone = TextEditingController();

  String? _logoUrl; // (optional)

  bool get isOwner => _role == "OWNER";

  @override
  void initState() {
    super.initState();
    _init();
  }

  Future<void> _init() async {
    final id = await Storage.getUserId();
    final role = await Storage.getRole();

    if (id == null) return;

    setState(() {
      _userId = id;
      _role = role;
    });

    try {
      final res = await ApiClient.get("company/$id");

      _businessName.text = res["businessName"] ?? "";
      _gst.text = res["gstNumber"] ?? "";
      _address.text = res["address"] ?? "";
      _phone.text = res["phone"] ?? "";
      _logoUrl = res["logoUrl"];
    } catch (e) {
      _error = "Failed to load company profile";
    }

    if (mounted) setState(() => _loading = false);
  }

  Future<void> _save() async {
    if (!isOwner) return;

    setState(() => _saving = true);

    try {
      final body = {
        "businessName": _businessName.text.trim(),
        "gstNumber": _gst.text.trim().isEmpty ? null : _gst.text.trim(),
        "address": _address.text.trim().isEmpty ? null : _address.text.trim(),
        "phone": _phone.text.trim().isEmpty ? null : _phone.text.trim(),
        "logoUrl": _logoUrl,
      };

      await ApiClient.put("company/$_userId", body);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Company profile updated successfully")),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Failed to update company profile")),
        );
      }
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return BaseLayout(
      title: "Company Settings",
      child: _loading
          ? const Center(child: CircularProgressIndicator())
          : _buildForm(),
    );
  }

  Widget _buildForm() {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        if (_logoUrl != null && _logoUrl!.isNotEmpty) ...[
          Center(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: Image.network(
                "http://10.0.2.2:8081$_logoUrl",
                height: 80,
                width: 80,
                fit: BoxFit.cover,
                errorBuilder: (_, __, ___) => const Icon(Icons.image_not_supported, size: 50),
              ),
            ),
          ),
          const SizedBox(height: 20),
        ],

        _buildTextField("Business Name", _businessName, enabled: isOwner),
        const SizedBox(height: 16),

        _buildTextField("GST / Tax ID", _gst, enabled: isOwner),
        const SizedBox(height: 16),

        _buildTextField("Address", _address, maxLines: 2, enabled: isOwner),
        const SizedBox(height: 16),

        _buildTextField("Phone", _phone, enabled: isOwner),
        const SizedBox(height: 24),

        if (isOwner)
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: _saving ? null : _save,
              icon: _saving
                  ? const SizedBox(
                height: 18,
                width: 18,
                child: CircularProgressIndicator(strokeWidth: 2),
              )
                  : const Icon(Icons.save),
              label: const Text("Save Changes"),
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
          ),

        if (!isOwner)
          Center(
            child: Text(
              "View-only mode (Only Owner can update)",
              style: TextStyle(color: isDark ? Colors.grey[400] : Colors.grey[600]),
            ),
          ),
      ],
    );
  }

  Widget _buildTextField(String label, TextEditingController c,
      {bool enabled = true, int maxLines = 1}) {
    return TextField(
      controller: c,
      enabled: enabled,
      maxLines: maxLines,
      decoration: InputDecoration(
        labelText: label,
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
  }
}

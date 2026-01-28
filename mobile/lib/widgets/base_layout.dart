import 'package:flutter/material.dart';
import '../core/storage.dart';

class BaseLayout extends StatelessWidget {
  final String title;
  final Widget child;
  final Widget? floatingActionButton;

  const BaseLayout({
    super.key,
    required this.title,
    required this.child,
    this.floatingActionButton,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(title),
        elevation: 0,
        leading: Builder(
          builder: (context) => IconButton(
            icon: const Icon(Icons.menu),
            onPressed: () => Scaffold.of(context).openDrawer(),
          ),
        ),
      ),

      drawer: _buildSideMenu(context),

      floatingActionButton: floatingActionButton,

      body: SafeArea(
        child: child,
      ),
    );
  }

  Drawer _buildSideMenu(BuildContext context) {
    return Drawer(
      child: ListView(
        padding: EdgeInsets.zero,
        children: [
          const DrawerHeader(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [Colors.blueAccent, Colors.indigo],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
            ),
            child: Text(
              "BizSpend Pro",
              style: TextStyle(color: Colors.white, fontSize: 22),
            ),
          ),

          _drawerItem(Icons.dashboard, "Dashboard", "/dashboard", context),
          _drawerItem(Icons.receipt, "Invoices", "/invoices", context),
          _drawerItem(Icons.money, "Expenses", "/expenses", context),
          _drawerItem(Icons.group, "Business Contacts", "/business", context),
          _drawerItem(Icons.bar_chart, "Reports", "/reports", context),
          _drawerItem(Icons.apartment, "Company Profile", "/company", context),
          _drawerItem(Icons.smart_toy, "BizAdvisor AI", "/advisor", context),
          _drawerItem(Icons.settings, "Settings", "/settings", context),

          ListTile(
            leading: const Icon(Icons.logout, color: Colors.red),
            title: const Text("Logout"),
            onTap: () async {
              await Storage.clear();
              Navigator.pushNamedAndRemoveUntil(
                context,
                "/login",
                    (route) => false,
              );
            },
          ),
        ],
      ),
    );
  }

  ListTile _drawerItem(
      IconData icon, String title, String route, BuildContext context) {
    return ListTile(
      leading: Icon(icon),
      title: Text(title),
      onTap: () => Navigator.pushReplacementNamed(context, route),
    );
  }
}

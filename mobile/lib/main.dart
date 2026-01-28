import 'package:flutter/material.dart';
import 'core/app_theme.dart';
import 'features/auth/login_screen.dart';
import 'features/dashboard/dashboard_screen.dart';
import 'features/invoices/invoices_screen.dart';
import 'features/expenses/expenses_screen.dart';
import 'features/contacts/business_contacts_screen.dart';
import 'features/reports/reports_screen.dart';
import 'features/settings/company_settings.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: "BizSpend Pro",
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.system,

      initialRoute: "/login",

      routes: {
        "/login": (_) => const LoginScreen(),
        "/dashboard": (_) => const DashboardScreen(),
        "/invoices": (_) => const InvoicesScreen(),
        "/expenses": (_) => const ExpensesScreen(),
        "/business": (_) => const BusinessContactsScreen(),
        "/reports": (_) => const ReportsScreen(),
        "/company": (_) => const CompanySettingsScreen(),
          // '/advisor': (_) => const AdvisorScreen(),
          // '/settings': (_) => const SettingsScreen(),


      },
    );
  }
}

enum UserRole { owner, accountant, viewer, unknown }

UserRole parseRole(String? raw) {
  if (raw == null) return UserRole.unknown;
  final r = raw.toUpperCase();

  if (r.contains("OWNER")) return UserRole.owner;
  if (r.contains("ACCOUNTANT")) return UserRole.accountant;
  if (r.contains("VIEWER")) return UserRole.viewer;
  return UserRole.unknown;
}

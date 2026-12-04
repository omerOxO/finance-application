import 'dart:typed_data';

Future<String> getAppDatabasePath(String dbName) async {
  return '/drift/db/$dbName';
}

Future<String?> backupDatabaseFile(String dbName, int from) async {
  // On web, data is stored in browser IndexedDB; file-level backups are skipped.
  return null;
}

Future<void> deleteBackupFileIfExists(String? backupPath) async {}

Future<DateTime?> getDatabaseLastModified(String dbName) async {
  return null;
}

Future<int?> getDatabaseSize(String dbName) async {
  return null;
}

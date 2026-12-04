import 'dart:io';
import 'dart:typed_data';

import 'package:finapp/core/utils/logger.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';

Future<String> getAppDatabasePath(String dbName) async {
  return p.join((await getApplicationDocumentsDirectory()).path, dbName);
}

Future<String?> backupDatabaseFile(String dbName, int from) async {
  try {
    final dbPath = await getAppDatabasePath(dbName);
    final dbFile = File(dbPath);

    if (!(await dbFile.exists())) {
      return null;
    }

    final backupFile = File(
      p.join(
        p.dirname(dbFile.path),
        '${p.basenameWithoutExtension(dbFile.path)}.pre_migration_v$from.db',
      ),
    );

    if (await backupFile.exists()) {
      await backupFile.delete();
    }

    await dbFile.copy(backupFile.path);
    Logger.printDebug('Pre-migration backup created at ${backupFile.path}');
    return backupFile.path;
  } catch (e) {
    Logger.printDebug('Failed to create pre-migration backup: $e');
    return null;
  }
}

Future<void> deleteBackupFileIfExists(String? backupPath) async {
  if (backupPath == null) return;
  try {
    final file = File(backupPath);
    if (await file.exists()) {
      await file.delete();
    }
  } catch (_) {}
}

Future<DateTime?> getDatabaseLastModified(String dbName) async {
  try {
    final dbPath = await getAppDatabasePath(dbName);
    final file = File(dbPath);
    if (await file.exists()) {
      return (await file.stat()).modified;
    }
  } catch (_) {}
  return null;
}

Future<int?> getDatabaseSize(String dbName) async {
  try {
    final dbPath = await getAppDatabasePath(dbName);
    final file = File(dbPath);
    if (await file.exists()) {
      return (await file.stat()).size;
    }
  } catch (_) {}
  return null;
}

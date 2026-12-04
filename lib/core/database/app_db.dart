import 'package:drift/drift.dart';
import 'package:flutter/foundation.dart' show visibleForTesting;
import 'package:flutter/services.dart' show rootBundle;
import 'package:finapp/core/database/connection/connection.dart'
    as db_connection;
import 'package:finapp/core/database/connection/db_storage.dart' as db_storage;
import 'package:finapp/core/database/services/app-data/app_data_service.dart';
import 'package:finapp/core/database/services/category/category_service.dart';
import 'package:finapp/core/database/services/currency/currency_service.dart';
import 'package:finapp/core/database/services/taxonomy/taxonomy_service.dart';
import 'package:finapp/core/database/services/user-setting/user_setting_service.dart';
import 'package:finapp/core/database/sql/initial/seed.dart';
import 'package:finapp/core/database/utils/converters/custom_enum_converter.dart';
import 'package:finapp/core/database/utils/converters/date_converters.dart';
import 'package:finapp/core/database/utils/converters/list_converters.dart';
import 'package:finapp/core/models/account/account.dart';
import 'package:finapp/core/models/asset/asset.dart';
import 'package:finapp/core/models/asset/asset_type.enum.dart';
import 'package:finapp/core/models/asset/security_type.enum.dart';
import 'package:finapp/core/models/budget/budget.dart';
import 'package:finapp/core/models/category/category.dart';
import 'package:finapp/core/models/date-utils/periodicity.dart';
import 'package:finapp/core/models/debt/debt.dart';
import 'package:finapp/core/models/debt/debt_direction.enum.dart';
import 'package:finapp/core/models/exchange-rate/exchange_rate.dart';
import 'package:finapp/core/models/filters/saved_filter.dart';
import 'package:finapp/core/models/goal/goal.dart';
import 'package:finapp/core/models/goal/goal_type.enum.dart';
import 'package:finapp/core/models/transaction/transaction.dart';
import 'package:finapp/core/models/transaction/transaction_status.enum.dart';
import 'package:finapp/core/models/transaction/transaction_type.enum.dart';
import 'package:finapp/core/utils/logger.dart';

part 'app_db.g.dart';

@DriftDatabase(
  include: {'sql/initial/tables.drift', 'sql/queries/select-full-data.drift'},
)
class AppDB extends _$AppDB {
  AppDB._({
    required this.dbName,
    required this.inMemory,
    required this.logStatements,
  }) : super(
         db_connection.connect(
           dbName,
           logStatements: logStatements,
           inMemory: inMemory,
         ),
       );

  /// Overridable with `--dart-define=FINAPP_DB_NAME=...` so tools (e.g. the
  /// store screenshots script) never touch the user's real database.
  static final AppDB instance = AppDB._(
    dbName: const String.fromEnvironment(
      'FINAPP_DB_NAME',
      defaultValue: 'database.db',
    ),
    inMemory: false,
    logStatements: false,
  );

  /// Creates an isolated database backed by [executor] (typically
  /// `NativeDatabase.memory()`) for unit tests. Test databases skip the seeding
  /// and migration logic in [migration]; only [onCreate] runs, so the schema is
  /// created empty and foreign keys are left disabled.
  @visibleForTesting
  AppDB.forTesting(super.executor)
    : dbName = 'test.db',
      inMemory = true,
      logStatements = false;

  final String dbName;
  final bool inMemory;
  final bool logStatements;

  /// Get the path to the app user DB
  Future<String> get databasePath async =>
      db_storage.getAppDatabasePath(dbName);

  /// Returns the database size in bytes
  Future<int?> getDatabaseSize() async => db_storage.getDatabaseSize(dbName);

  /// Returns the last modified date of the database
  Future<DateTime?> getDatabaseLastModified() async =>
      db_storage.getDatabaseLastModified(dbName);

  Future<void> migrateDB(int from, int to) async {
    Logger.printDebug('Executing migrations from previous version [$from]...');

    await UserSettingService.instance.initializeGlobalStateMap();
    await AppDataService.instance.initializeGlobalStateMap();

    // Create a pre-migration backup if on a file-backed platform
    final backupPath = await db_storage.backupDatabaseFile(dbName, from);

    for (var i = from + 1; i <= to; i++) {
      Logger.printDebug('Migrating database to v$i...');

      final String initialSQL = await rootBundle.loadString(
        'assets/sql/migrations/v$i.sql',
      );

      // `PRAGMA foreign_keys` is a silent no-op inside a transaction, so we
      // strip any FK pragmas from the file and manage that state ourselves
      // around the transaction below.
      final statements = splitSQLStatements(initialSQL)
          .where(
            (s) => !RegExp(
              r'^\s*PRAGMA\s+foreign_keys',
              caseSensitive: false,
            ).hasMatch(s),
          )
          .toList();

      // FK enforcement must be toggled OUTSIDE the transaction.
      await customStatement('PRAGMA foreign_keys = OFF');

      try {
        // Apply the whole version atomically: every statement, the integrity
        // check and the version bump commit together, or the transaction
        // rolls all of them back. This guarantees the DB can never be left in
        // a partially-migrated ("middle") state.
        await transaction(() async {
          for (final sqlStatement in statements) {
            //Logger.printDebug(
            //  'Running migration statement: ${sqlStatement.substring(0, sqlStatement.length > 30 ? 30 : sqlStatement.length)}...',
            // );
            await customStatement(sqlStatement);
          }

          // Verify the FK-off table rebuilds left no dangling references.
          // Running this inside the transaction means a violation rolls the
          // whole version back instead of committing a corrupt schema.
          final fkViolations = await customSelect(
            'PRAGMA foreign_key_check',
          ).get();

          if (fkViolations.isNotEmpty) {
            throw StateError(
              '${fkViolations.length} foreign key violation(s) detected '
              'after migrating to v$i.',
            );
          }

          // Bump the stored version in the SAME transaction as the schema
          // changes, so version and schema are always consistent.
          await AppDataService.instance.setItem(
            AppDataKey.dbVersion,
            i.toStringAsFixed(0),
          );
        });
      } catch (e, stackTrace) {
        // The failing version has been rolled back, so the DB is still at the
        // last fully-applied version. Stop here instead of running later
        // migrations on top of a version that never completed.
        Logger.printDebug('ERROR migrating database to v$i: $e');

        throw MigrationFailedException(
          targetVersion: i,
          cause: e,
          stackTrace: stackTrace,
          backupPath: backupPath,
        );
      } finally {
        // Re-enable FK enforcement after the transaction, whatever happened.
        await customStatement('PRAGMA foreign_keys = ON');
      }
    }

    // Clean up the backup file if the migration was successful
    await db_storage.deleteBackupFileIfExists(backupPath);

    Logger.printDebug('Migration completed!');
  }

  @override
  int get schemaVersion => 14;

  @override
  MigrationStrategy get migration {
    return MigrationStrategy(
      beforeOpen: (details) async {
        // Test databases are created empty (schema only) and skip all seeding,
        // versioning and migration logic.
        if (inMemory) return;

        Logger.printDebug(
          'DB found! Version ${details.versionNow} (previous was ${details.versionBefore}). Path to DB -> ${await databasePath}',
        );

        if (details.wasCreated) {
          Logger.printDebug('Executing seeders... Populating the database...');

          try {
            final initialDbSeedersStatements = [
              settingsInitialSeedSQL,
              appDataInitialSeedSQL(schemaVersion),
            ];

            for (final sqlStatement in initialDbSeedersStatements) {
              await customStatement(sqlStatement);
            }

            await CategoryService.instance.initializeCategories();
            await CurrencyService.instance.initializeCurrencies();

            Logger.printDebug('Initial data correctly inserted!');
          } catch (e) {
            Logger.printDebug('ERROR: $e');
            throw Exception(e);
          }
        }

        await customStatement('PRAGMA foreign_keys = ON');

        final dbVersion = int.parse(
          (await AppDataService.instance
              .getAppDataItem(AppDataKey.dbVersion)
              .first)!,
        );

        if (dbVersion < schemaVersion) {
          await migrateDB(dbVersion, schemaVersion);
        }

        // Seed the built-in classification taxonomies when missing. This
        // single call covers both fresh installs and databases that just
        // gained the taxonomy tables via a migration (it no-ops otherwise).
        await TaxonomyService.instance.ensureSeeded();

        Logger.printDebug('DB Opened!');
      },
      onCreate: (m) async {
        Logger.printDebug('Creating database tables...');

        // Create all tables from `sql/initial/tables.drift`. We have also the schema in SQLite format in the assets folder
        await m.createAll();

        Logger.printDebug('Database tables created!');
      },
      onUpgrade: (m, from, to) {
        // The migration (if applied) is already done when the DB is opened. For instance, we have nothing to do here.
        return Future(() => null);
      },
    );
  }
}

/// Thrown when a database migration could not be completed.
///
/// When this is raised the database is left at the last version that was
/// applied successfully (the failing version is always rolled back), so the
/// user's data stays consistent. Callers should surface a controlled error to
/// the user instead of letting it crash the app silently.
class MigrationFailedException implements Exception {
  MigrationFailedException({
    required this.targetVersion,
    required this.cause,
    this.stackTrace,
    this.backupPath,
  });

  /// The version the migration was trying to reach when it failed.
  final int targetVersion;

  /// The underlying error that caused the migration to fail.
  final Object cause;

  final StackTrace? stackTrace;

  /// Path to the pre-migration backup kept on disk, if one was created.
  final String? backupPath;

  @override
  String toString() =>
      'MigrationFailedException: failed to migrate the database to '
      'v$targetVersion. The database was left at the last successfully '
      'applied version.'
      '${backupPath != null ? ' A backup was kept at $backupPath.' : ''} '
      'Cause: $cause';
}

DatabaseConnection openConnection(String dbName, {bool logStatements = false}) {
  return db_connection.connect(dbName, logStatements: logStatements);
}

/// Splits a string containing multiple SQL statements into a list of individual statements.
///
/// This function takes a string of SQL commands separated by semicolons and
/// splits them into individual statements.
///
/// Example:
/// ```dart
/// String sql = "CREATE TABLE users (id INT); INSERT INTO users (id) VALUES (1);";
/// List<String> statements = splitSQLStatements(sql);
/// Logger.printDebug(statements); // Output: ["CREATE TABLE users (id INT)", "INSERT INTO users (id) VALUES (1)"]
/// ```
///
/// [sqliteStr] - The input string containing multiple SQL statements.
///
/// Returns a list of individual SQL statements.
List<String> splitSQLStatements(String sqliteStr) {
  return sqliteStr
      .split(RegExp(r';\s'))
      .map((e) => e.trim())
      .where((e) => e.isNotEmpty)
      .toList();
}

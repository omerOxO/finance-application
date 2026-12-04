import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show Clipboard, ClipboardData;
import 'package:intl/intl.dart';
import 'package:finapp/app/layout/page_framework.dart';
import 'package:finapp/app/settings/pages/backup/export_page.dart';
import 'package:finapp/app/settings/pages/backup/import_csv.page.dart';
import 'package:finapp/core/database/app_db.dart';
import 'package:finapp/core/database/backup/backup_database_service.dart';
import 'package:finapp/core/extensions/numbers.extensions.dart';
import 'package:finapp/core/presentation/helpers/snackbar.dart';
import 'package:finapp/core/presentation/widgets/confirm_dialog.dart';
import 'package:finapp/core/routes/destinations.dart';
import 'package:finapp/core/routes/route_utils.dart';
import 'package:finapp/core/utils/unique_app_widgets_keys.dart';
import 'package:finapp/i18n/generated/translations.g.dart';

import '../../widgets/settings_list_utils.dart';

class BackupSettingsPage extends StatefulWidget {
  const BackupSettingsPage({super.key});

  @override
  State<BackupSettingsPage> createState() => _BackupSettingsPageState();
}

class _BackupSettingsPageState extends State<BackupSettingsPage> {
  @override
  Widget build(BuildContext context) {
    final t = Translations.of(context);

    return PageFramework(
      title: t.more.data.display,
      body: SingleChildScrollView(
        padding: const EdgeInsets.only(top: 0),
        child: ListTileTheme(
          data: getSettingListTileStyle(context),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              createListSeparator(context, t.backup.import.title),
              ListTile(
                title: Text(t.backup.import.restore_backup),
                subtitle: Text(t.backup.import.restore_backup_descr),
                minVerticalPadding: 16,
                onTap: () {
                  confirmDialog(
                    context,
                    icon: Icons.warning_rounded,
                    dialogTitle: t.backup.import.restore_backup_warn_title,
                    contentParagraphs: [
                      Text(t.backup.import.restore_backup_warn_description),
                    ],
                  ).then((value) {
                    if (value == null || !value) {
                      return;
                    }

                    BackupDatabaseService()
                        .importDatabase()
                        .then((value) {
                          if (!value) {
                            RouteUtils.popRoute();

                            FinAppSnackbar.info(
                              SnackbarParams(t.backup.no_file_selected),
                            );

                            return;
                          }

                          RouteUtils.popAllRoutesExceptFirst();

                          tabsPageKey.currentState!.changePage(
                            AppMenuDestinationsID.dashboard,
                          );

                          FinAppSnackbar.success(
                            SnackbarParams(t.backup.import.success),
                          );
                        })
                        .catchError((err) {
                          RouteUtils.popRoute();

                          if (err is MigrationFailedException) {
                            FinAppSnackbar.error(
                              SnackbarParams(
                                "Failed to migrate the database to version ${err.targetVersion}",
                                message:
                                    "A backup was kept at ${err.backupPath}",
                                duration: const Duration(seconds: 8),
                                actions: [
                                  FinAppSnackbarAction(
                                    label: "Copy full error",
                                    onPressed: () {
                                      Clipboard.setData(
                                        ClipboardData(
                                          text: err.cause.toString(),
                                        ),
                                      );
                                    },
                                  ),
                                ],
                              ),
                            );
                          } else {
                            FinAppSnackbar.error(
                              SnackbarParams.fromError(err),
                            );
                          }
                        });
                  });
                },
              ),
              ListTile(
                title: Text(t.backup.import.manual_import.title),
                subtitle: Text(t.backup.import.manual_import.descr),
                minVerticalPadding: 16,
                onTap: () {
                  RouteUtils.pushRoute(const ImportCSVPage());
                },
              ),
              createListSeparator(context, t.backup.export.title_short),
              ListTile(
                title: Text(t.backup.export.title),
                subtitle: Text(t.backup.export.description),
                minVerticalPadding: 16,
                onTap: () {
                  RouteUtils.pushRoute(const ExportDataPage());
                },
              ),
              createListSeparator(context, t.backup.about.title),
              ListTile(
                title: Text(t.backup.about.modify_date),
                trailing: FutureBuilder<DateTime?>(
                  future: AppDB.instance.getDatabaseLastModified(),
                  builder: (context, snapshot) {
                    final date = snapshot.data;

                    if (date == null) {
                      return const Text('----');
                    }

                    return Text(DateFormat.yMMMd().add_Hm().format(date));
                  },
                ),
              ),
              ListTile(
                title: Text(t.backup.about.size),
                trailing: FutureBuilder<int?>(
                  future: AppDB.instance.getDatabaseSize(),
                  builder: (context, snapshot) {
                    final size = snapshot.data;

                    if (size == null) {
                      return const Text('----');
                    }

                    return Text(size.readableFileSize());
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

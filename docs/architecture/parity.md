# FinApp — Flutter vs Web Feature Parity

This document tracks feature parity between the offline-first Flutter app (Android/Windows) and the Web companion (`website/client`).

## Feature Parity Matrix

| Feature | Flutter App | Web (`website/client`) | Notes |
| --- | --- | --- | --- |
| Accounts & Balances | Yes | Yes | Local SQLite (Drift) on Flutter; IndexedDB / web storage on Web |
| Transactions (Income / Expense / Transfer) | Yes | Yes | Core CRUD supported on both |
| Categories & Subcategories | Yes | Yes | Seeded defaults + custom categories |
| Budgets | Yes | Yes | Period tracking and limits |
| Goals & Debts | Yes | Partial / Planned | Full support in Flutter |
| Statistics & Charts | Yes | Yes | `fl_chart` on Flutter; web charts on Web |
| Multi-currency & Exchange Rates | Yes | Partial | Offline rates in Flutter |
| Offline-first & PWA | Native offline | PWA (`vite-plugin-pwa`) | Auto-update service worker configured |
| Backup & Restore (`.db` / JSON / CSV) | Yes | Deferred (v1) | See v1 Import/Export decision below |

## v1 Import / Export Decision

For **v1**, full binary SQLite backup/restore and cross-platform CSV/JSON import/export remain exclusive to the **Flutter** app (`lib/core/database/backup/backup_database_service.dart`).

- **Rationale**: The Flutter app uses Drift/SQLite with schema migrations and binary database snapshots, whereas the Web client uses browser-local storage. Building a lossless bidirectional sync/import format between the two in v1 would add significant complexity without a shared backend.
- **Future**: A unified JSON/CSV export-import bridge may be added in a later release once the web storage schema stabilizes.

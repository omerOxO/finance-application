<div align="center">
  <img src="assets/resources/appIcon.png" alt="App Icon" width="100" height="100">

  <h1 align="center">FinApp</h1>

  <p align="center">
    An open-source, offline-first personal finance application built with Flutter.
  </p>
</div>

## About

FinApp is a local-first personal finance manager for tracking accounts, transactions, budgets, debts, goals, and investments.

## Tech Stack

- **Framework**: Flutter & Dart
- **Database**: Local SQLite via Drift
- **i18n**: Slang
- **Charts**: `fl_chart`

## Running Locally

```bash
flutter pub get
dart run build_runner build --delete-conflicting-outputs
dart run slang
flutter run
```

## License & Attribution

Licensed under the **GPL-3.0** License. See [LICENSE](LICENSE) for details.

Based on [Monekin](https://github.com/enrique-lozano/Monekin) by Enrique Lozano, GPL-3.0.

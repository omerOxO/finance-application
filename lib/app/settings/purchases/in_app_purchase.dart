// Gives the option to override in tests.
import 'package:flutter/foundation.dart';
import 'package:in_app_purchase/in_app_purchase.dart';

class IAPConnection {
  static InAppPurchase? _instance;

  /// Overwrite the deafult method to check if the platform is supported
  static Future<bool> isAvailable() async {
    try {
      if (kIsWeb) return false;
      final instanceAv = await _instance?.isAvailable();

      return instanceAv != null &&
          instanceAv == true &&
          (defaultTargetPlatform == TargetPlatform.iOS ||
              defaultTargetPlatform == TargetPlatform.android);
    } catch (e) {
      return Future.value(false);
    }
  }

  static set instance(InAppPurchase value) {
    _instance = value;
  }

  static InAppPurchase get instance {
    _instance ??= InAppPurchase.instance;
    return _instance!;
  }
}

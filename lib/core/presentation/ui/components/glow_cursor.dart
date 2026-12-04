import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

/// Desktop/web-only subtle pointer glow overlay. Disabled on mobile and when reduced motion is enabled.
class GlowCursor extends StatefulWidget {
  const GlowCursor({
    super.key,
    required this.child,
    this.glowColor = const Color(0xFF6366F1),
    this.radius = 160,
  });

  final Widget child;
  final Color glowColor;
  final double radius;

  @override
  State<GlowCursor> createState() => _GlowCursorState();
}

class _GlowCursorState extends State<GlowCursor> {
  Offset? _pointer;

  bool get _isDesktopOrWeb =>
      kIsWeb ||
      defaultTargetPlatform == TargetPlatform.windows ||
      defaultTargetPlatform == TargetPlatform.macOS ||
      defaultTargetPlatform == TargetPlatform.linux;

  @override
  Widget build(BuildContext context) {
    final reduceMotion = MediaQuery.disableAnimationsOf(context);
    if (!_isDesktopOrWeb || reduceMotion) {
      return widget.child;
    }

    return MouseRegion(
      opaque: false,
      onHover: (event) => setState(() => _pointer = event.localPosition),
      onExit: (_) => setState(() => _pointer = null),
      child: Stack(
        children: [
          widget.child,
          if (_pointer != null)
            Positioned(
              left: _pointer!.dx - widget.radius,
              top: _pointer!.dy - widget.radius,
              child: IgnorePointer(
                child: Container(
                  width: widget.radius * 2,
                  height: widget.radius * 2,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    gradient: RadialGradient(
                      colors: [
                        widget.glowColor.withValues(alpha: 0.14),
                        widget.glowColor.withValues(alpha: 0),
                      ],
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

import 'package:flutter/material.dart';

/// A primary button with a pointer-tracking spotlight circle and subtle tap scale.
class SpotlightButton extends StatefulWidget {
  const SpotlightButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.backgroundColor,
    this.spotlightColor,
    this.foregroundColor,
    this.width,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final Color? backgroundColor;
  final Color? spotlightColor;
  final Color? foregroundColor;
  final double? width;

  @override
  State<SpotlightButton> createState() => _SpotlightButtonState();
}

class _SpotlightButtonState extends State<SpotlightButton> {
  double _spotlightX = 0.5;
  bool _isHovered = false;
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    final reduceMotion = MediaQuery.disableAnimationsOf(context);
    final bg = widget.backgroundColor ?? const Color(0xFF0A0A0A);
    final fg = widget.foregroundColor ?? Colors.white;
    final spot = widget.spotlightColor ?? const Color(0xFFA5B4FC);

    return MouseRegion(
      cursor: widget.onPressed != null
          ? SystemMouseCursors.click
          : SystemMouseCursors.basic,
      onEnter: (_) => setState(() => _isHovered = true),
      onExit: (_) => setState(() {
        _isHovered = false;
        _spotlightX = 0.5;
      }),
      onHover: (event) {
        if (reduceMotion) return;
        final box = context.findRenderObject() as RenderBox?;
        if (box == null || box.size.width == 0) return;
        setState(() {
          _spotlightX = (event.localPosition.dx / box.size.width).clamp(0.0, 1.0);
        });
      },
      child: GestureDetector(
        onTapDown: widget.onPressed != null
            ? (_) => setState(() => _isPressed = true)
            : null,
        onTapUp: (_) => setState(() => _isPressed = false),
        onTapCancel: () => setState(() => _isPressed = false),
        onTap: widget.onPressed,
        child: AnimatedScale(
          scale: _isPressed && !reduceMotion ? 0.985 : 1.0,
          duration: const Duration(milliseconds: 120),
          child: Container(
            width: widget.width,
            constraints: const BoxConstraints(minHeight: 48),
            decoration: BoxDecoration(
              color: bg,
              borderRadius: BorderRadius.circular(10),
              border: Border.all(
                color: _isHovered
                    ? spot.withValues(alpha: 0.5)
                    : const Color(0xFF262626),
              ),
            ),
            clipBehavior: Clip.antiAlias,
            child: Stack(
              alignment: Alignment.center,
              children: [
                if (!reduceMotion)
                  AnimatedAlign(
                    duration: const Duration(milliseconds: 220),
                    curve: Curves.easeOut,
                    alignment: Alignment(_spotlightX * 2 - 1, 0),
                    child: AnimatedOpacity(
                      duration: const Duration(milliseconds: 200),
                      opacity: _isHovered ? 0.22 : 0.0,
                      child: Container(
                        width: 120,
                        height: 120,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          gradient: RadialGradient(
                            colors: [
                              spot,
                              spot.withValues(alpha: 0),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 20,
                    vertical: 12,
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      if (widget.icon != null) ...[
                        Icon(widget.icon, size: 18, color: fg),
                        const SizedBox(width: 8),
                      ],
                      Text(
                        widget.label,
                        style: TextStyle(
                          color: fg,
                          fontSize: 15,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

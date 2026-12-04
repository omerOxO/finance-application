import 'package:flutter/material.dart';

/// Bold onboarding/landing marquee text that shifts horizontally on scroll/animation.
class VelocityText extends StatefulWidget {
  const VelocityText({
    super.key,
    this.text = 'TRACK EVERY CENT. OWN YOUR FUTURE.',
    this.fontSize = 36,
  });

  final String text;
  final double fontSize;

  @override
  State<VelocityText> createState() => _VelocityTextState();
}

class _VelocityTextState extends State<VelocityText>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 14),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final reduceMotion = MediaQuery.disableAnimationsOf(context);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final color = isDark ? const Color(0xFFFAFAFA) : const Color(0xFF0A0A0A);

    if (reduceMotion) {
      return Text(
        widget.text,
        style: TextStyle(
          fontSize: widget.fontSize,
          fontWeight: FontWeight.w900,
          letterSpacing: -1,
          color: color,
        ),
        maxLines: 2,
        overflow: TextOverflow.ellipsis,
      );
    }

    return ClipRect(
      child: AnimatedBuilder(
        animation: _controller,
        builder: (context, child) {
          return FractionalTranslation(
            translation: Offset(-_controller.value, 0),
            child: child,
          );
        },
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            _buildText(color),
            const SizedBox(width: 48),
            _buildText(color),
          ],
        ),
      ),
    );
  }

  Widget _buildText(Color color) {
    return Text(
      widget.text,
      style: TextStyle(
        fontSize: widget.fontSize,
        fontWeight: FontWeight.w900,
        letterSpacing: -1,
        color: color,
      ),
      maxLines: 1,
      softWrap: false,
    );
  }
}

import 'package:flutter/material.dart';

/// App title / splash / empty-state headline with letter-by-letter reveal.
class TechText extends StatefulWidget {
  const TechText({
    super.key,
    required this.text,
    this.fontSize = 42,
    this.fontWeight = FontWeight.w700,
    this.color,
  });

  final String text;
  final double fontSize;
  final FontWeight fontWeight;
  final Color? color;

  @override
  State<TechText> createState() => _TechTextState();
}

class _TechTextState extends State<TechText>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 900),
    )..forward();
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
    final textColor =
        widget.color ?? (isDark ? Colors.white : const Color(0xFF0A0A0A));

    if (reduceMotion) {
      return Text(
        widget.text,
        style: TextStyle(
          fontSize: widget.fontSize,
          fontWeight: widget.fontWeight,
          letterSpacing: -0.05 * widget.fontSize,
          color: textColor,
        ),
      );
    }

    final chars = widget.text.split('');
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, _) {
        return Wrap(
          alignment: WrapAlignment.center,
          children: [
            for (int i = 0; i < chars.length; i++)
              _AnimatedLetter(
                char: chars[i],
                progress: ((_controller.value * chars.length) - i)
                    .clamp(0.0, 1.0),
                fontSize: widget.fontSize,
                fontWeight: widget.fontWeight,
                color: textColor,
              ),
          ],
        );
      },
    );
  }
}

class _AnimatedLetter extends StatelessWidget {
  const _AnimatedLetter({
    required this.char,
    required this.progress,
    required this.fontSize,
    required this.fontWeight,
    required this.color,
  });

  final String char;
  final double progress;
  final double fontSize;
  final FontWeight fontWeight;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Opacity(
      opacity: progress,
      child: Transform.translate(
        offset: Offset(0, (1 - progress) * 10),
        child: Text(
          char,
          style: TextStyle(
            fontSize: fontSize,
            fontWeight: fontWeight,
            letterSpacing: -0.05 * fontSize,
            color: color,
          ),
        ),
      ),
    );
  }
}

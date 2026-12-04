import 'dart:math' as math;

import 'package:flutter/material.dart';

/// Lightweight, pausable plasma/crystal orb background for splash or onboarding.
class CrystalizedBall extends StatefulWidget {
  const CrystalizedBall({
    super.key,
    this.size = 240,
    this.color = const Color(0xFF8138FF),
    this.paused = false,
  });

  final double size;
  final Color color;
  final bool paused;

  @override
  State<CrystalizedBall> createState() => _CrystalizedBallState();
}

class _CrystalizedBallState extends State<CrystalizedBall>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 8),
    );
    if (!widget.paused) {
      _controller.repeat();
    }
  }

  @override
  void didUpdateWidget(CrystalizedBall oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.paused && _controller.isAnimating) {
      _controller.stop();
    } else if (!widget.paused && !_controller.isAnimating) {
      _controller.repeat();
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final reduceMotion = MediaQuery.disableAnimationsOf(context);
    return SizedBox(
      width: widget.size,
      height: widget.size,
      child: AnimatedBuilder(
        animation: _controller,
        builder: (context, _) {
          return CustomPaint(
            painter: _CrystalBallPainter(
              phase: reduceMotion ? 0.0 : _controller.value * 2 * math.pi,
              color: widget.color,
            ),
          );
        },
      ),
    );
  }
}

class _CrystalBallPainter extends CustomPainter {
  _CrystalBallPainter({required this.phase, required this.color});

  final double phase;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = size.shortestSide / 2;

    final glowPaint = Paint()
      ..shader = RadialGradient(
        colors: [
          color.withValues(alpha: 0.45),
          const Color(0xFF6366F1).withValues(alpha: 0.18),
          Colors.transparent,
        ],
      ).createShader(Rect.fromCircle(center: center, radius: radius));

    canvas.drawCircle(center, radius, glowPaint);

    final strandPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..color = color.withValues(alpha: 0.55);

    for (int i = 0; i < 6; i++) {
      final angle = phase + (i * math.pi / 3);
      final offset = Offset(
        math.cos(angle) * radius * 0.16,
        math.sin(angle) * radius * 0.16,
      );
      canvas.drawCircle(center + offset, radius * 0.52, strandPaint);
    }
  }

  @override
  bool shouldRepaint(_CrystalBallPainter oldDelegate) =>
      oldDelegate.phase != phase || oldDelegate.color != color;
}

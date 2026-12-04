import 'package:flutter/material.dart';

/// A bank/credit-card style container with 3D pointer tilt and holographic foil glare.
class HoloCard extends StatefulWidget {
  const HoloCard({
    super.key,
    required this.child,
    this.width = 320,
    this.height = 190,
    this.borderRadius = 14,
    this.foilColor = const Color(0xFFE2E6EC),
    this.baseGradient = const [Color(0xFF171717), Color(0xFF0A0A0A)],
    this.onTap,
  });

  final Widget child;
  final double width;
  final double height;
  final double borderRadius;
  final Color foilColor;
  final List<Color> baseGradient;
  final VoidCallback? onTap;

  @override
  State<HoloCard> createState() => _HoloCardState();
}

class _HoloCardState extends State<HoloCard> {
  Offset _normalized = Offset.zero; // -1..1
  bool _hovered = false;

  @override
  Widget build(BuildContext context) {
    final reduceMotion = MediaQuery.disableAnimationsOf(context);
    final tiltX = _hovered && !reduceMotion ? -_normalized.dy * 0.18 : 0.0;
    final tiltY = _hovered && !reduceMotion ? _normalized.dx * 0.18 : 0.0;
    final scale = _hovered && !reduceMotion ? 1.03 : 1.0;

    return MouseRegion(
      cursor: widget.onTap != null
          ? SystemMouseCursors.click
          : SystemMouseCursors.basic,
      onEnter: (_) => setState(() => _hovered = true),
      onExit: (_) => setState(() {
        _hovered = false;
        _normalized = Offset.zero;
      }),
      onHover: (event) {
        if (reduceMotion) return;
        final nx = ((event.localPosition.dx / widget.width) * 2 - 1)
            .clamp(-1.0, 1.0);
        final ny = ((event.localPosition.dy / widget.height) * 2 - 1)
            .clamp(-1.0, 1.0);
        setState(() => _normalized = Offset(nx, ny));
      },
      child: GestureDetector(
        onTap: widget.onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 180),
          curve: Curves.easeOut,
          width: widget.width,
          height: widget.height,
          transformAlignment: Alignment.center,
          transform: Matrix4.identity()
            ..setEntry(3, 2, 0.001)
            ..rotateX(tiltX)
            ..rotateY(tiltY)
            ..scaleByDouble(scale, scale, 1.0, 1.0),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(widget.borderRadius),
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: widget.baseGradient,
            ),
            border: Border.all(
              color: _hovered
                  ? const Color(0xFFA5B4FC).withValues(alpha: 0.6)
                  : const Color(0xFF262626),
            ),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.35),
                blurRadius: _hovered ? 22 : 12,
                offset: const Offset(0, 8),
              ),
            ],
          ),
          clipBehavior: Clip.antiAlias,
          child: Stack(
            children: [
              if (_hovered && !reduceMotion)
                Positioned.fill(
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      gradient: RadialGradient(
                        center: Alignment(_normalized.dx, _normalized.dy),
                        radius: 0.85,
                        colors: [
                          widget.foilColor.withValues(alpha: 0.22),
                          const Color(0xFFA5B4FC).withValues(alpha: 0.08),
                          Colors.transparent,
                        ],
                      ),
                    ),
                  ),
                ),
              Padding(
                padding: const EdgeInsets.all(20),
                child: widget.child,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

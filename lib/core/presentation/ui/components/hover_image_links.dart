import 'package:flutter/material.dart';

/// Item for [HoverImageLinks].
class HoverImageLinkItem {
  const HoverImageLinkItem({
    required this.heading,
    required this.subheading,
    required this.onTap,
    this.accentGradient = const [Color(0xFF312E81), Color(0xFF0A0A0A)],
  });

  final String heading;
  final String subheading;
  final VoidCallback onTap;
  final List<Color> accentGradient;
}

/// Large list-style navigation rows with animated heading shift and trailing arrow.
class HoverImageLinks extends StatelessWidget {
  const HoverImageLinks({
    super.key,
    required this.items,
  });

  final List<HoverImageLinkItem> items;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        for (final item in items) _HoverLinkRow(item: item),
      ],
    );
  }
}

class _HoverLinkRow extends StatefulWidget {
  const _HoverLinkRow({required this.item});

  final HoverImageLinkItem item;

  @override
  State<_HoverLinkRow> createState() => _HoverLinkRowState();
}

class _HoverLinkRowState extends State<_HoverLinkRow> {
  bool _hovered = false;

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final reduceMotion = MediaQuery.disableAnimationsOf(context);
    final baseColor =
        isDark ? const Color(0xFF737373) : const Color(0xFF525252);
    final activeColor =
        isDark ? const Color(0xFFFAFAFA) : const Color(0xFF0A0A0A);
    final borderColor = _hovered
        ? activeColor
        : (isDark ? const Color(0xFF262626) : const Color(0xFFE5E5E5));

    return MouseRegion(
      cursor: SystemMouseCursors.click,
      onEnter: (_) => setState(() => _hovered = true),
      onExit: (_) => setState(() => _hovered = false),
      child: GestureDetector(
        onTapDown: (_) => setState(() => _hovered = true),
        onTapUp: (_) => setState(() => _hovered = false),
        onTapCancel: () => setState(() => _hovered = false),
        onTap: widget.item.onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 250),
          padding: const EdgeInsets.symmetric(vertical: 20, horizontal: 8),
          decoration: BoxDecoration(
            border: Border(
              bottom: BorderSide(color: borderColor, width: 1.5),
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    AnimatedSlide(
                      offset: _hovered && !reduceMotion
                          ? const Offset(0.02, 0)
                          : Offset.zero,
                      duration: const Duration(milliseconds: 250),
                      curve: Curves.easeOut,
                      child: Text(
                        widget.item.heading,
                        style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.w700,
                          color: _hovered ? activeColor : baseColor,
                        ),
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      widget.item.subheading,
                      style: TextStyle(
                        fontSize: 13,
                        color: _hovered ? activeColor : baseColor,
                      ),
                    ),
                  ],
                ),
              ),
              AnimatedOpacity(
                opacity: _hovered ? 1.0 : 0.35,
                duration: const Duration(milliseconds: 200),
                child: AnimatedSlide(
                  offset: _hovered && !reduceMotion
                      ? Offset.zero
                      : const Offset(-0.15, 0),
                  duration: const Duration(milliseconds: 250),
                  child: Icon(
                    Icons.arrow_forward_rounded,
                    size: 28,
                    color: _hovered ? activeColor : baseColor,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

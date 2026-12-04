import 'package:flutter/material.dart';

/// Data model for a single card in [OutlineCards].
class OutlineCardItem {
  const OutlineCardItem({
    required this.title,
    required this.value,
    this.subtitle,
    this.gradientColors = const [Color(0xFF1E1B4B), Color(0xFF0A0A0A)],
    this.onTap,
  });

  final String title;
  final String value;
  final String? subtitle;
  final List<Color> gradientColors;
  final VoidCallback? onTap;
}

/// A row/wrap of summary cards where a single outline glides between cards on hover/focus.
class OutlineCards extends StatefulWidget {
  const OutlineCards({
    super.key,
    required this.items,
  });

  final List<OutlineCardItem> items;

  @override
  State<OutlineCards> createState() => _OutlineCardsState();
}

class _OutlineCardsState extends State<OutlineCards> {
  int? _activeIndex;

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final outlineColor =
        isDark ? const Color(0xFFA5B4FC) : const Color(0xFF171717);
    final reduceMotion = MediaQuery.disableAnimationsOf(context);

    return LayoutBuilder(
      builder: (context, constraints) {
        final count = widget.items.length;
        if (count == 0) return const SizedBox.shrink();
        const gap = 16.0;
        final cardWidth = (constraints.maxWidth - gap * (count - 1)) / count;
        const cardHeight = 132.0;

        return SizedBox(
          height: cardHeight + 12,
          child: Stack(
            children: [
              if (_activeIndex != null)
                AnimatedPositioned(
                  duration: reduceMotion
                      ? Duration.zero
                      : const Duration(milliseconds: 300),
                  curve: const Cubic(0.22, 0.9, 0.3, 1),
                  left: _activeIndex! * (cardWidth + gap),
                  top: 0,
                  width: cardWidth,
                  height: cardHeight + 12,
                  child: IgnorePointer(
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: outlineColor, width: 1.5),
                      ),
                    ),
                  ),
                ),
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 6),
                child: Row(
                  children: [
                    for (int i = 0; i < count; i++) ...[
                      if (i > 0) const SizedBox(width: gap),
                      SizedBox(
                        width: cardWidth,
                        height: cardHeight,
                        child: MouseRegion(
                          cursor: widget.items[i].onTap != null
                              ? SystemMouseCursors.click
                              : SystemMouseCursors.basic,
                          onEnter: (_) => setState(() => _activeIndex = i),
                          onExit: (_) => setState(() => _activeIndex = null),
                          child: GestureDetector(
                            onTap: () {
                              setState(() => _activeIndex = i);
                              widget.items[i].onTap?.call();
                            },
                            child: Container(
                              padding: const EdgeInsets.all(16),
                              decoration: BoxDecoration(
                                borderRadius: BorderRadius.circular(10),
                                gradient: LinearGradient(
                                  begin: Alignment.topLeft,
                                  end: Alignment.bottomRight,
                                  colors: widget.items[i].gradientColors,
                                ),
                                border: Border.all(
                                  color: isDark
                                      ? const Color(0xFF262626)
                                      : const Color(0xFFE5E5E5),
                                ),
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(
                                    widget.items[i].title,
                                    style: const TextStyle(
                                      color: Color(0xFFA3A3A3),
                                      fontSize: 13,
                                      fontWeight: FontWeight.w500,
                                    ),
                                  ),
                                  Text(
                                    widget.items[i].value,
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 22,
                                      fontWeight: FontWeight.w700,
                                    ),
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                  if (widget.items[i].subtitle != null)
                                    Text(
                                      widget.items[i].subtitle!,
                                      style: const TextStyle(
                                        color: Color(0xFFA5B4FC),
                                        fontSize: 12,
                                      ),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

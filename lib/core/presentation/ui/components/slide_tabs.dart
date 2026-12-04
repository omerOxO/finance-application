import 'package:flutter/material.dart';

/// A pill-shaped tab switcher with a gliding active indicator.
class SlideTabs<T> extends StatelessWidget {
  const SlideTabs({
    super.key,
    required this.items,
    required this.selected,
    required this.onChanged,
    required this.labelBuilder,
  });

  final List<T> items;
  final T selected;
  final ValueChanged<T> onChanged;
  final String Function(T item) labelBuilder;

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final selectedIndex = items.indexOf(selected).clamp(0, items.length - 1);
    final reduceMotion = MediaQuery.disableAnimationsOf(context);

    final borderColor =
        isDark ? const Color(0xFF262626) : const Color(0xFF171717);
    final bgColor = isDark ? const Color(0xFF0A0A0A) : Colors.white;
    final pillColor =
        isDark ? const Color(0xFFA5B4FC) : const Color(0xFF171717);
    final selectedTextColor =
        isDark ? const Color(0xFF0A0A0A) : Colors.white;
    final unselectedTextColor =
        isDark ? const Color(0xFFA3A3A3) : const Color(0xFF525252);

    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: bgColor,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: borderColor, width: 1.5),
      ),
      child: LayoutBuilder(
        builder: (context, constraints) {
          final tabWidth = constraints.maxWidth / items.length;
          return Stack(
            children: [
              AnimatedPositioned(
                duration: reduceMotion
                    ? Duration.zero
                    : const Duration(milliseconds: 250),
                curve: Curves.easeInOut,
                left: selectedIndex * tabWidth,
                top: 0,
                bottom: 0,
                width: tabWidth,
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: pillColor,
                    borderRadius: BorderRadius.circular(999),
                  ),
                ),
              ),
              Row(
                children: [
                  for (final item in items)
                    Expanded(
                      child: GestureDetector(
                        behavior: HitTestBehavior.opaque,
                        onTap: () => onChanged(item),
                        child: Padding(
                          padding: const EdgeInsets.symmetric(
                            vertical: 8,
                            horizontal: 12,
                          ),
                          child: Center(
                            child: AnimatedDefaultTextStyle(
                              duration: const Duration(milliseconds: 200),
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w600,
                                color: item == selected
                                    ? selectedTextColor
                                    : unselectedTextColor,
                              ),
                              child: Text(
                                labelBuilder(item),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ],
          );
        },
      ),
    );
  }
}

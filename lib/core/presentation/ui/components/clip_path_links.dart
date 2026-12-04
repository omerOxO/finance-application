import 'package:flutter/material.dart';

/// Item for [ClipPathLinks].
class ClipPathLinkItem {
  const ClipPathLinkItem({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;
}

/// Grid of quick-action tiles with direction-aware hover/press fill.
class ClipPathLinks extends StatelessWidget {
  const ClipPathLinks({
    super.key,
    required this.items,
    this.crossAxisCount = 3,
  });

  final List<ClipPathLinkItem> items;
  final int crossAxisCount;

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final borderColor =
        isDark ? const Color(0xFF262626) : const Color(0xFF171717);

    return Container(
      decoration: BoxDecoration(
        border: Border.all(color: borderColor),
        borderRadius: BorderRadius.circular(12),
      ),
      clipBehavior: Clip.antiAlias,
      child: GridView.builder(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: crossAxisCount,
          childAspectRatio: 1.4,
        ),
        itemCount: items.length,
        itemBuilder: (context, index) {
          return _ClipLinkTile(
            item: items[index],
            borderColor: borderColor,
            isDark: isDark,
          );
        },
      ),
    );
  }
}

class _ClipLinkTile extends StatefulWidget {
  const _ClipLinkTile({
    required this.item,
    required this.borderColor,
    required this.isDark,
  });

  final ClipPathLinkItem item;
  final Color borderColor;
  final bool isDark;

  @override
  State<_ClipLinkTile> createState() => _ClipLinkTileState();
}

class _ClipLinkTileState extends State<_ClipLinkTile> {
  bool _active = false;

  @override
  Widget build(BuildContext context) {
    final reduceMotion = MediaQuery.disableAnimationsOf(context);
    final fillColor =
        widget.isDark ? const Color(0xFFA5B4FC) : const Color(0xFF171717);
    final activeFg =
        widget.isDark ? const Color(0xFF0A0A0A) : Colors.white;
    final inactiveFg =
        widget.isDark ? const Color(0xFFE5E5E5) : const Color(0xFF171717);

    return MouseRegion(
      cursor: SystemMouseCursors.click,
      onEnter: (_) => setState(() => _active = true),
      onExit: (_) => setState(() => _active = false),
      child: GestureDetector(
        onTapDown: (_) => setState(() => _active = true),
        onTapUp: (_) => setState(() => _active = false),
        onTapCancel: () => setState(() => _active = false),
        onTap: widget.item.onTap,
        child: DecoratedBox(
          decoration: BoxDecoration(
            border: Border.all(color: widget.borderColor, width: 0.5),
          ),
          child: Stack(
            children: [
              AnimatedPositioned(
                duration: reduceMotion
                    ? Duration.zero
                    : const Duration(milliseconds: 220),
                curve: Curves.easeInOut,
                left: 0,
                right: 0,
                bottom: 0,
                top: _active ? 0 : 200,
                child: ColoredBox(color: fillColor),
              ),
              Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      widget.item.icon,
                      size: 26,
                      color: _active ? activeFg : inactiveFg,
                    ),
                    const SizedBox(height: 6),
                    Text(
                      widget.item.label,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: _active ? activeFg : inactiveFg,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
